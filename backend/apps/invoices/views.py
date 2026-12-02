"""Invoice views — mirrors Node.js /api/invoices/* endpoints."""
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.db.models import Q, Sum, Count, Value
from django.db.models.functions import Coalesce
from django.utils import timezone

from .models import Invoice, Payment
from .serializers import InvoiceSerializer, PaymentSerializer
from apps.core.middleware import audit_log


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def invoice_list(request):
    """GET /api/invoices — list with filters + summary. POST — create."""
    if request.method == 'GET':
        queryset = Invoice.objects.select_related('contract', 'vendor').all()
        s = request.query_params.get('status')
        contract_id = request.query_params.get('contract_id')
        vendor_id = request.query_params.get('vendor_id')
        search = request.query_params.get('search')
        page = int(request.query_params.get('page', 1))
        limit = int(request.query_params.get('limit', 25))

        if s:
            queryset = queryset.filter(status=s)
        if contract_id:
            queryset = queryset.filter(contract_id=contract_id)
        if vendor_id:
            queryset = queryset.filter(vendor_id=vendor_id)
        if search:
            queryset = queryset.filter(Q(invoice_number__icontains=search) | Q(description__icontains=search))

        total = queryset.count()
        offset = (page - 1) * limit
        invoices = queryset[offset:offset + limit]

        # Financial summary
        all_inv = Invoice.objects.all()
        summary = {
            'totalAmount': all_inv.aggregate(t=Coalesce(Sum('total_amount'), Value(0.0)))['t'],
            'pendingAmount': all_inv.filter(status__in=['pending', 'under_review']).aggregate(t=Coalesce(Sum('total_amount'), Value(0.0)))['t'],
            'approvedAmount': all_inv.filter(status='approved').aggregate(t=Coalesce(Sum('total_amount'), Value(0.0)))['t'],
            'paidAmount': all_inv.filter(status='paid').aggregate(t=Coalesce(Sum('total_amount'), Value(0.0)))['t'],
            'overdueCount': all_inv.filter(status='overdue').count(),
        }

        return Response({
            'invoices': InvoiceSerializer(invoices, many=True).data,
            'summary': summary,
            'pagination': {
                'page': page, 'limit': limit, 'total': total,
                'pages': (total + limit - 1) // limit if limit else 1,
            }
        })

    # POST — create invoice
    data = request.data
    invoice_number = data.get('invoice_number')
    amount = data.get('amount')
    issue_date = data.get('issue_date')
    due_date = data.get('due_date')

    if not invoice_number or not amount or not issue_date or not due_date:
        return Response({'error': 'Invoice number, amount, issue date, and due date are required'},
                        status=status.HTTP_400_BAD_REQUEST)

    if Invoice.objects.filter(invoice_number=invoice_number).exists():
        return Response({'error': 'Invoice number already exists'}, status=status.HTTP_409_CONFLICT)

    amt = float(amount)
    tax = float(data.get('tax_amount', 0))
    total_amount = amt + tax

    invoice = Invoice.objects.create(
        invoice_number=invoice_number,
        contract_id=data.get('contract_id'),
        vendor_id=data.get('vendor_id'),
        amount=amt, tax_amount=tax, total_amount=total_amount,
        issue_date=issue_date, due_date=due_date,
        description=data.get('description'),
        line_items=data.get('line_items'),
        notes=data.get('notes'),
    )
    audit_log(request, 'CREATE', 'invoice', str(invoice.id), None,
              {'invoice_number': invoice_number, 'total_amount': total_amount},
              f'Created invoice {invoice_number}')
    return Response(InvoiceSerializer(invoice).data, status=status.HTTP_201_CREATED)


@api_view(['GET', 'PUT'])
@permission_classes([IsAuthenticated])
def invoice_detail(request, pk):
    """GET/PUT /api/invoices/:id"""
    try:
        invoice = Invoice.objects.select_related('contract', 'vendor', 'approved_by').get(pk=pk)
    except Invoice.DoesNotExist:
        return Response({'error': 'Invoice not found'}, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        data = InvoiceSerializer(invoice).data
        payments = Payment.objects.filter(invoice=invoice).order_by('-created_at')
        data['payments'] = PaymentSerializer(payments, many=True).data
        return Response(data)

    # PUT — update
    d = request.data
    old = InvoiceSerializer(invoice).data
    for field in ['contract_id', 'vendor_id', 'issue_date', 'due_date', 'status',
                   'description', 'line_items', 'notes']:
        if field in d:
            if field == 'contract_id':
                invoice.contract_id = d[field]
            elif field == 'vendor_id':
                invoice.vendor_id = d[field]
            else:
                setattr(invoice, field, d[field])

    if 'amount' in d or 'tax_amount' in d:
        invoice.amount = float(d.get('amount', invoice.amount))
        invoice.tax_amount = float(d.get('tax_amount', invoice.tax_amount))
        invoice.total_amount = invoice.amount + invoice.tax_amount

    invoice.save()
    audit_log(request, 'UPDATE', 'invoice', str(pk), old, d, f'Updated invoice {invoice.invoice_number}')
    invoice.refresh_from_db()
    return Response(InvoiceSerializer(invoice).data)


@api_view(['PUT'])
@permission_classes([IsAuthenticated])
def invoice_approve(request, pk):
    """PUT /api/invoices/:id/approve"""
    try:
        invoice = Invoice.objects.get(pk=pk)
    except Invoice.DoesNotExist:
        return Response({'error': 'Invoice not found'}, status=status.HTTP_404_NOT_FOUND)

    action = request.data.get('action', 'approve')
    new_status = 'rejected' if action == 'reject' else 'approved'

    old_status = invoice.status
    invoice.status = new_status
    invoice.approved_by = request.user
    invoice.approved_date = timezone.now()
    invoice.save()

    audit_action = 'REJECT' if action == 'reject' else 'APPROVE'
    audit_log(request, audit_action, 'invoice', str(pk),
              {'status': old_status}, {'status': new_status},
              f'{"Rejected" if action == "reject" else "Approved"} invoice {invoice.invoice_number}')

    return Response(InvoiceSerializer(invoice).data)


@api_view(['PUT'])
@permission_classes([IsAuthenticated])
def invoice_pay(request, pk):
    """PUT /api/invoices/:id/pay"""
    try:
        invoice = Invoice.objects.get(pk=pk)
    except Invoice.DoesNotExist:
        return Response({'error': 'Invoice not found'}, status=status.HTTP_404_NOT_FOUND)

    if invoice.status != 'approved':
        return Response({'error': 'Invoice must be approved before payment'}, status=status.HTTP_400_BAD_REQUEST)

    payment_method = request.data.get('payment_method', 'ach')
    reference_number = request.data.get('reference_number')
    notes = request.data.get('notes')

    Payment.objects.create(
        invoice=invoice,
        amount=invoice.total_amount,
        payment_date=timezone.now(),
        payment_method=payment_method,
        reference_number=reference_number,
        status='completed',
        processed_by=request.user,
        notes=notes,
    )

    invoice.status = 'paid'
    invoice.paid_date = timezone.now().date()
    invoice.payment_method = payment_method
    invoice.reference_number = reference_number
    invoice.save()

    audit_log(request, 'STATUS_CHANGE', 'invoice', str(pk),
              {'status': 'approved'}, {'status': 'paid'},
              f'Payment processed for invoice {invoice.invoice_number}')

    return Response(InvoiceSerializer(invoice).data)

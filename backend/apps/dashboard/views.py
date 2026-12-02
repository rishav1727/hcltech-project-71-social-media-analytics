"""Dashboard views — mirrors Node.js /api/dashboard/* endpoints."""
from datetime import timedelta
from django.utils import timezone
from django.db.models import Count, Sum, Avg, Value
from django.db.models.functions import Coalesce, TruncMonth
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.contracts.models import Contract
from apps.vendors.models import Vendor
from apps.invoices.models import Invoice
from apps.procurement.models import ProcurementPlan
from apps.core.models import AuditLog


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def dashboard_stats(request):
    """GET /api/dashboard/stats — comprehensive aggregated statistics."""
    now = timezone.now()
    twelve_months_ago = now - timedelta(days=365)

    # Contracts stats
    contracts_total = Contract.objects.count()
    contracts_active = Contract.objects.filter(status='active').count()
    contracts_draft = Contract.objects.filter(status='draft').count()
    contracts_pending = Contract.objects.filter(status='pending_approval').count()
    contracts_completed = Contract.objects.filter(status='completed').count()
    contracts_total_val = Contract.objects.aggregate(t=Coalesce(Sum('value'), Value(0.0)))['t']
    contracts_active_val = Contract.objects.filter(status='active').aggregate(t=Coalesce(Sum('value'), Value(0.0)))['t']

    # Vendors stats
    vendors_total = Vendor.objects.count()
    vendors_active = Vendor.objects.filter(status='active').count()
    vendors_avg_rating = Vendor.objects.filter(rating__gt=0).aggregate(a=Coalesce(Avg('rating'), Value(0.0)))['a']

    # Invoices stats
    invoices_total = Invoice.objects.count()
    invoices_pending = Invoice.objects.filter(status__in=['pending', 'under_review']).count()
    invoices_approved = Invoice.objects.filter(status='approved').count()
    invoices_paid = Invoice.objects.filter(status='paid').count()
    invoices_overdue = Invoice.objects.filter(status='overdue').count()
    invoices_total_amt = Invoice.objects.aggregate(t=Coalesce(Sum('total_amount'), Value(0.0)))['t']
    invoices_pending_amt = Invoice.objects.filter(status__in=['pending', 'under_review']).aggregate(t=Coalesce(Sum('total_amount'), Value(0.0)))['t']
    invoices_paid_amt = Invoice.objects.filter(status='paid').aggregate(t=Coalesce(Sum('total_amount'), Value(0.0)))['t']

    # Procurement stats
    proc_total = ProcurementPlan.objects.count()
    proc_active = ProcurementPlan.objects.filter(status__in=['active', 'approved']).count()
    proc_total_budget = ProcurementPlan.objects.aggregate(t=Coalesce(Sum('total_budget'), Value(0.0)))['t']
    proc_allocated = ProcurementPlan.objects.aggregate(t=Coalesce(Sum('allocated_amount'), Value(0.0)))['t']

    # Breakdown queries
    contracts_by_status = list(
        Contract.objects.values('status')
        .annotate(count=Count('id'), value=Coalesce(Sum('value'), Value(0.0)))
    )

    contracts_by_type = list(
        Contract.objects.values('contract_type')
        .annotate(count=Count('id'))
    )

    contracts_by_priority = list(
        Contract.objects.values('priority')
        .annotate(count=Count('id'))
    )

    # Monthly values (last 12 months)
    monthly_contracts = (
        Contract.objects.filter(created_at__gte=twelve_months_ago)
        .annotate(month=TruncMonth('created_at'))
        .values('month')
        .annotate(count=Count('id'), value=Coalesce(Sum('value'), Value(0.0)))
        .order_by('month')
    )
    monthly_values_data = [
        {
            'month': item['month'].strftime('%Y-%m') if item['month'] else '',
            'count': item['count'],
            'value': item['value'],
        }
        for item in monthly_contracts
    ]

    # Monthly payments (last 12 months)
    monthly_payments = (
        Invoice.objects.filter(paid_date__isnull=False, paid_date__gte=twelve_months_ago.date())
        .annotate(month=TruncMonth('paid_date'))
        .values('month')
        .annotate(count=Count('id'), amount=Coalesce(Sum('total_amount'), Value(0.0)))
        .order_by('month')
    )
    monthly_payments_data = [
        {
            'month': item['month'].strftime('%Y-%m') if item['month'] else '',
            'count': item['count'],
            'amount': item['amount'],
        }
        for item in monthly_payments
    ]

    # Top vendors by total contract value
    top_vendors = (
        Vendor.objects.annotate(
            contract_count=Count('contracts'),
            total_value=Coalesce(Sum('contracts__value'), Value(0.0))
        )
        .order_by('-total_value')[:5]
    )
    top_vendors_data = [
        {
            'company_name': v.company_name,
            'rating': v.rating,
            'contract_count': v.contract_count,
            'total_value': v.total_value,
        }
        for v in top_vendors
    ]

    return Response({
        'contracts': {
            'total': contracts_total,
            'active': contracts_active,
            'draft': contracts_draft,
            'pending': contracts_pending,
            'completed': contracts_completed,
            'totalValue': contracts_total_val,
            'activeValue': contracts_active_val,
        },
        'vendors': {
            'total': vendors_total,
            'active': vendors_active,
            'avgRating': round(vendors_avg_rating, 2),
        },
        'invoices': {
            'total': invoices_total,
            'pending': invoices_pending,
            'approved': invoices_approved,
            'paid': invoices_paid,
            'overdue': invoices_overdue,
            'totalAmount': invoices_total_amt,
            'pendingAmount': invoices_pending_amt,
            'paidAmount': invoices_paid_amt,
        },
        'procurement': {
            'total': proc_total,
            'active': proc_active,
            'totalBudget': proc_total_budget,
            'allocated': proc_allocated,
        },
        'contractsByStatus': contracts_by_status,
        'contractsByType': contracts_by_type,
        'monthlyValues': monthly_values_data,
        'monthlyPayments': monthly_payments_data,
        'topVendors': top_vendors_data,
        'contractsByPriority': contracts_by_priority,
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def dashboard_activity(request):
    """GET /api/dashboard/activity — latest 20 audit events."""
    logs = AuditLog.objects.select_related('user').all()[:20]
    data = [
        {
            'id': str(log.id),
            'user_id': str(log.user.id) if log.user else None,
            'username': log.username,
            'user_name': log.user.full_name if log.user else log.username,
            'action': log.action,
            'entity_type': log.entity_type,
            'entity_id': log.entity_id,
            'old_value': log.old_value,
            'new_value': log.new_value,
            'description': log.description,
            'ip_address': log.ip_address,
            'timestamp': log.timestamp.isoformat(),
        }
        for log in logs
    ]
    return Response(data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def dashboard_audit(request):
    """GET /api/dashboard/audit — filterable audit trail."""
    queryset = AuditLog.objects.select_related('user').all()

    entity_type = request.query_params.get('entity_type')
    action = request.query_params.get('action')
    user_id = request.query_params.get('user_id')
    page = int(request.query_params.get('page', 1))
    limit = int(request.query_params.get('limit', 50))

    if entity_type:
        queryset = queryset.filter(entity_type=entity_type)
    if action:
        queryset = queryset.filter(action=action)
    if user_id:
        queryset = queryset.filter(user_id=user_id)

    offset = (page - 1) * limit
    logs = queryset[offset:offset + limit]

    data = [
        {
            'id': str(log.id),
            'user_id': str(log.user.id) if log.user else None,
            'username': log.username,
            'user_name': log.user.full_name if log.user else log.username,
            'action': log.action,
            'entity_type': log.entity_type,
            'entity_id': log.entity_id,
            'old_value': log.old_value,
            'new_value': log.new_value,
            'description': log.description,
            'ip_address': log.ip_address,
            'timestamp': log.timestamp.isoformat(),
        }
        for log in logs
    ]
    return Response(data)

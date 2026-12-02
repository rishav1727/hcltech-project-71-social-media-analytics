"""Contract views — mirrors Node.js /api/contracts/* endpoints."""
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.db.models import Q, Count, Sum, Value
from django.db.models.functions import Coalesce

from .models import Contract
from .serializers import ContractSerializer
from apps.core.middleware import audit_log


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def contract_list(request):
    """GET /api/contracts — list with filters. POST — create."""
    if request.method == 'GET':
        queryset = Contract.objects.select_related('vendor', 'assigned_to').all()
        s = request.query_params.get('status')
        vendor_id = request.query_params.get('vendor_id')
        contract_type = request.query_params.get('contract_type')
        priority = request.query_params.get('priority')
        search = request.query_params.get('search')
        page = int(request.query_params.get('page', 1))
        limit = int(request.query_params.get('limit', 25))

        if s:
            queryset = queryset.filter(status=s)
        if vendor_id:
            queryset = queryset.filter(vendor_id=vendor_id)
        if contract_type:
            queryset = queryset.filter(contract_type=contract_type)
        if priority:
            queryset = queryset.filter(priority=priority)
        if search:
            queryset = queryset.filter(Q(contract_number__icontains=search) | Q(title__icontains=search))

        total = queryset.count()
        offset = (page - 1) * limit
        contracts = queryset[offset:offset + limit]

        return Response({
            'contracts': ContractSerializer(contracts, many=True).data,
            'pagination': {
                'page': page, 'limit': limit, 'total': total,
                'pages': (total + limit - 1) // limit if limit else 1,
            }
        })

    # POST — create contract
    data = request.data
    contract_number = data.get('contract_number')
    title = data.get('title')

    if not contract_number or not title:
        return Response({'error': 'Contract number and title are required'}, status=status.HTTP_400_BAD_REQUEST)

    if Contract.objects.filter(contract_number=contract_number).exists():
        return Response({'error': 'Contract number already exists'}, status=status.HTTP_409_CONFLICT)

    contract = Contract.objects.create(
        contract_number=contract_number, title=title,
        description=data.get('description'),
        vendor_id=data.get('vendor_id'),
        contract_type=data.get('contract_type', 'firm_fixed_price'),
        status=data.get('status', 'draft'),
        value=data.get('value', 0),
        funded_amount=data.get('funded_amount', 0),
        start_date=data.get('start_date') or None,
        end_date=data.get('end_date') or None,
        pop_start=data.get('pop_start') or None,
        pop_end=data.get('pop_end') or None,
        priority=data.get('priority', 'medium'),
        classification=data.get('classification', 'unclassified'),
        funding_source=data.get('funding_source'),
        program_office=data.get('program_office'),
        contracting_officer=data.get('contracting_officer'),
        assigned_to=request.user,
        naics_code=data.get('naics_code'),
        psc_code=data.get('psc_code'),
        set_aside=data.get('set_aside'),
        notes=data.get('notes'),
    )
    audit_log(request, 'CREATE', 'contract', str(contract.id), None,
              {'contract_number': contract_number, 'title': title},
              f'Created contract {contract_number}')
    return Response(ContractSerializer(contract).data, status=status.HTTP_201_CREATED)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def contract_stats(request):
    """GET /api/contracts/stats/summary — Dashboard statistics."""
    qs = Contract.objects.all()
    stats = {
        'total': qs.count(),
        'active': qs.filter(status='active').count(),
        'draft': qs.filter(status='draft').count(),
        'pending': qs.filter(status='pending_approval').count(),
        'completed': qs.filter(status='completed').count(),
        'totalValue': qs.aggregate(total=Coalesce(Sum('value'), Value(0.0)))['total'],
        'activeValue': qs.filter(status='active').aggregate(total=Coalesce(Sum('value'), Value(0.0)))['total'],
        'byStatus': list(qs.values('status').annotate(count=Count('id'), value=Coalesce(Sum('value'), Value(0.0)))),
        'byType': list(qs.values('contract_type').annotate(count=Count('id'))),
        'byPriority': list(qs.values('priority').annotate(count=Count('id'))),
        'recentContracts': ContractSerializer(
            qs.select_related('vendor').order_by('-created_at')[:5], many=True
        ).data,
    }
    return Response(stats)


@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([IsAuthenticated])
def contract_detail(request, pk):
    """GET/PUT/DELETE /api/contracts/:id"""
    try:
        contract = Contract.objects.select_related('vendor', 'assigned_to').get(pk=pk)
    except Contract.DoesNotExist:
        return Response({'error': 'Contract not found'}, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        data = ContractSerializer(contract).data
        from apps.invoices.serializers import InvoiceSerializer
        from apps.invoices.models import Invoice
        invoices = Invoice.objects.filter(contract=contract).order_by('-created_at')
        data['invoices'] = InvoiceSerializer(invoices, many=True).data
        return Response(data)

    if request.method == 'PUT':
        d = request.data
        old = ContractSerializer(contract).data
        for field in ['title', 'description', 'vendor_id', 'contract_type', 'status', 'value',
                       'funded_amount', 'start_date', 'end_date', 'pop_start', 'pop_end',
                       'priority', 'classification', 'funding_source', 'program_office',
                       'contracting_officer', 'naics_code', 'psc_code', 'set_aside', 'notes']:
            if field in d:
                val = d[field]
                if field in ('start_date', 'end_date', 'pop_start', 'pop_end') and val == '':
                    val = None
                if field == 'vendor_id':
                    contract.vendor_id = val
                else:
                    setattr(contract, field, val)
        contract.save()
        audit_log(request, 'UPDATE', 'contract', str(contract.id), old, d,
                  f'Updated contract {contract.contract_number}')
        contract.refresh_from_db()
        return Response(ContractSerializer(contract).data)

    # DELETE
    old = ContractSerializer(contract).data
    contract.delete()
    audit_log(request, 'DELETE', 'contract', str(pk), old, None,
              f'Deleted contract {old["contract_number"]}')
    return Response({'message': 'Contract deleted successfully'})

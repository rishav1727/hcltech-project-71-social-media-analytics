"""Vendor views — mirrors Node.js /api/vendors/* endpoints."""
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.db.models import Q, Count

from .models import Vendor, VendorEvaluation
from .serializers import VendorSerializer, VendorDetailSerializer, VendorEvaluationSerializer, VendorEvaluationCreateSerializer
from apps.contracts.models import Contract
from apps.core.middleware import audit_log


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def vendor_list(request):
    """GET /api/vendors — list with filters. POST — create."""
    if request.method == 'GET':
        queryset = Vendor.objects.all()
        s = request.query_params.get('status')
        classification = request.query_params.get('classification')
        search = request.query_params.get('search')
        page = int(request.query_params.get('page', 1))
        limit = int(request.query_params.get('limit', 25))

        if s:
            queryset = queryset.filter(status=s)
        if classification:
            queryset = queryset.filter(classification=classification)
        if search:
            queryset = queryset.filter(
                Q(company_name__icontains=search) |
                Q(vendor_code__icontains=search) |
                Q(cage_code__icontains=search)
            )

        total = queryset.count()
        offset = (page - 1) * limit
        vendors = queryset[offset:offset + limit]

        return Response({
            'vendors': VendorSerializer(vendors, many=True).data,
            'pagination': {
                'page': page, 'limit': limit, 'total': total,
                'pages': (total + limit - 1) // limit if limit else 1,
            }
        })

    # POST — create vendor
    data = request.data
    vendor_code = data.get('vendor_code')
    company_name = data.get('company_name')

    if not vendor_code or not company_name:
        return Response({'error': 'Vendor code and company name are required'}, status=status.HTTP_400_BAD_REQUEST)

    if Vendor.objects.filter(vendor_code=vendor_code).exists():
        return Response({'error': 'Vendor code already exists'}, status=status.HTTP_409_CONFLICT)

    vendor = Vendor.objects.create(
        vendor_code=vendor_code, company_name=company_name,
        contact_name=data.get('contact_name'), email=data.get('email'),
        phone=data.get('phone'), address=data.get('address'),
        city=data.get('city'), state=data.get('state'),
        zip_code=data.get('zip_code'), cage_code=data.get('cage_code'),
        duns_number=data.get('duns_number'),
        classification=data.get('classification', 'small_business'),
        capabilities=data.get('capabilities'), notes=data.get('notes'),
    )
    audit_log(request, 'CREATE', 'vendor', str(vendor.id), None,
              {'vendor_code': vendor_code, 'company_name': company_name},
              f'Created vendor {company_name}')
    return Response(VendorSerializer(vendor).data, status=status.HTTP_201_CREATED)


@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([IsAuthenticated])
def vendor_detail(request, pk):
    """GET/PUT/DELETE /api/vendors/:id"""
    try:
        vendor = Vendor.objects.get(pk=pk)
    except Vendor.DoesNotExist:
        return Response({'error': 'Vendor not found'}, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        data = VendorSerializer(vendor).data
        from apps.contracts.serializers import ContractSerializer
        contracts = Contract.objects.filter(vendor=vendor).order_by('-created_at')
        evaluations = VendorEvaluation.objects.filter(vendor=vendor).order_by('-created_at')
        data['contracts'] = ContractSerializer(contracts, many=True).data
        data['evaluations'] = VendorEvaluationSerializer(evaluations, many=True).data
        return Response(data)

    if request.method == 'PUT':
        d = request.data
        old = VendorSerializer(vendor).data
        for field in ['company_name', 'contact_name', 'email', 'phone', 'address', 'city',
                       'state', 'zip_code', 'cage_code', 'duns_number', 'classification',
                       'status', 'capabilities', 'notes']:
            if field in d:
                setattr(vendor, field, d[field])
        vendor.save()
        audit_log(request, 'UPDATE', 'vendor', str(vendor.id), old, d, f'Updated vendor {vendor.company_name}')
        return Response(VendorSerializer(vendor).data)

    # DELETE
    contract_count = Contract.objects.filter(vendor=vendor).count()
    if contract_count > 0:
        return Response({'error': 'Cannot delete vendor with active contracts'}, status=status.HTTP_400_BAD_REQUEST)
    old = VendorSerializer(vendor).data
    vendor.delete()
    audit_log(request, 'DELETE', 'vendor', str(pk), old, None, f'Deleted vendor {old["company_name"]}')
    return Response({'message': 'Vendor deleted successfully'})


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def vendor_evaluate(request, pk):
    """POST /api/vendors/:id/evaluate"""
    try:
        vendor = Vendor.objects.get(pk=pk)
    except Vendor.DoesNotExist:
        return Response({'error': 'Vendor not found'}, status=status.HTTP_404_NOT_FOUND)

    serializer = VendorEvaluationCreateSerializer(data=request.data)
    if not serializer.is_valid():
        return Response({'error': 'Invalid evaluation data'}, status=status.HTTP_400_BAD_REQUEST)

    d = serializer.validated_data
    overall = (d.get('technical_score', 0) + d.get('cost_score', 0) +
               d.get('schedule_score', 0) + d.get('quality_score', 0) +
               d.get('management_score', 0)) / 5

    contract = None
    if d.get('contract_id'):
        try:
            contract = Contract.objects.get(pk=d['contract_id'])
        except Contract.DoesNotExist:
            pass

    evaluation = VendorEvaluation.objects.create(
        vendor=vendor, contract=contract, evaluator=request.user,
        evaluation_period=d.get('evaluation_period'),
        technical_score=d.get('technical_score', 0),
        cost_score=d.get('cost_score', 0),
        schedule_score=d.get('schedule_score', 0),
        quality_score=d.get('quality_score', 0),
        management_score=d.get('management_score', 0),
        overall_score=overall,
        strengths=d.get('strengths'), weaknesses=d.get('weaknesses'),
        comments=d.get('comments'), recommendation=d.get('recommendation'),
    )

    # Update vendor avg rating
    from django.db.models import Avg
    avg = VendorEvaluation.objects.filter(vendor=vendor).aggregate(avg=Avg('overall_score'))['avg'] or 0
    vendor.rating = avg
    vendor.past_performance_score = avg
    vendor.save()

    audit_log(request, 'CREATE', 'evaluation', str(evaluation.id), None,
              {'vendor_id': str(pk), 'overall_score': overall},
              f'Evaluated vendor {vendor.company_name}')

    return Response({'id': str(evaluation.id), 'overall_score': overall,
                     'message': 'Evaluation submitted successfully'}, status=status.HTTP_201_CREATED)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def vendor_evaluations(request, pk):
    """GET /api/vendors/:id/evaluations"""
    evaluations = VendorEvaluation.objects.filter(vendor_id=pk).order_by('-created_at')
    return Response(VendorEvaluationSerializer(evaluations, many=True).data)

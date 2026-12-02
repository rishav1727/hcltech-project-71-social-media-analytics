"""Procurement views — mirrors Node.js /api/procurement/* endpoints."""
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.db.models import Q, Sum, Value, Count
from django.db.models.functions import Coalesce
from django.utils import timezone

from .models import ProcurementPlan
from .serializers import ProcurementPlanSerializer
from apps.core.middleware import audit_log


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def plan_list(request):
    """GET /api/procurement — list with filters & budget summary. POST — create."""
    if request.method == 'GET':
        queryset = ProcurementPlan.objects.select_related('approver').all()
        status_param = request.query_params.get('status')
        fiscal_year = request.query_params.get('fiscal_year')
        priority = request.query_params.get('priority')
        search = request.query_params.get('search')
        page = int(request.query_params.get('page', 1))
        limit = int(request.query_params.get('limit', 25))

        if status_param:
            queryset = queryset.filter(status=status_param)
        if fiscal_year:
            queryset = queryset.filter(fiscal_year=int(fiscal_year))
        if priority:
            queryset = queryset.filter(priority=priority)
        if search:
            queryset = queryset.filter(Q(plan_number__icontains=search) | Q(title__icontains=search))

        total = queryset.count()
        offset = (page - 1) * limit
        plans = queryset[offset:offset + limit]

        # Overall summary calculations
        all_plans = ProcurementPlan.objects.all()
        summary_agg = all_plans.aggregate(
            total_budget=Coalesce(Sum('total_budget'), Value(0.0)),
            total_allocated=Coalesce(Sum('allocated_amount'), Value(0.0)),
            total_spent=Coalesce(Sum('spent_amount'), Value(0.0)),
        )
        active_count = all_plans.filter(status__in=['active', 'approved']).count()

        summary = {
            'totalBudget': summary_agg['total_budget'],
            'totalAllocated': summary_agg['total_allocated'],
            'totalSpent': summary_agg['total_spent'],
            'activePlans': active_count,
        }

        return Response({
            'plans': ProcurementPlanSerializer(plans, many=True).data,
            'summary': summary,
            'pagination': {
                'page': page,
                'limit': limit,
                'total': total,
                'pages': (total + limit - 1) // limit if limit else 1,
            }
        })

    # POST — create plan
    data = request.data
    plan_number = data.get('plan_number')
    title = data.get('title')
    fiscal_year = data.get('fiscal_year')

    if not plan_number or not title or not fiscal_year:
        return Response(
            {'error': 'Plan number, title, and fiscal year are required'},
            status=status.HTTP_400_BAD_REQUEST
        )

    if ProcurementPlan.objects.filter(plan_number=plan_number).exists():
        return Response(
            {'error': 'Plan number already exists'},
            status=status.HTTP_409_CONFLICT
        )

    plan = ProcurementPlan.objects.create(
        plan_number=plan_number,
        title=title,
        description=data.get('description') or None,
        fiscal_year=int(fiscal_year),
        department=data.get('department') or None,
        total_budget=float(data.get('total_budget') or 0),
        priority=data.get('priority', 'medium'),
        acquisition_method=data.get('acquisition_method') or None,
        justification=data.get('justification') or None,
        milestones=data.get('milestones') or None,
        target_award_date=data.get('target_award_date') or None,
    )

    audit_log(
        request, 'CREATE', 'procurement_plan', plan.id,
        None, {'plan_number': plan.plan_number, 'title': plan.title},
        f'Created procurement plan {plan.plan_number}'
    )

    return Response(ProcurementPlanSerializer(plan).data, status=status.HTTP_201_CREATED)


@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([IsAuthenticated])
def plan_detail(request, pk):
    """GET /api/procurement/:id, PUT, DELETE."""
    try:
        plan = ProcurementPlan.objects.select_related('approver').get(pk=pk)
    except ProcurementPlan.DoesNotExist:
        return Response({'error': 'Procurement plan not found'}, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        return Response(ProcurementPlanSerializer(plan).data)

    if request.method == 'PUT':
        old_data = ProcurementPlanSerializer(plan).data
        data = request.data

        plan.title = data.get('title', plan.title)
        if 'description' in data:
            plan.description = data['description']
        if 'fiscal_year' in data and data['fiscal_year']:
            plan.fiscal_year = int(data['fiscal_year'])
        if 'department' in data:
            plan.department = data['department']
        if 'total_budget' in data and data['total_budget'] is not None:
            plan.total_budget = float(data['total_budget'])
        if 'allocated_amount' in data and data['allocated_amount'] is not None:
            plan.allocated_amount = float(data['allocated_amount'])
        if 'spent_amount' in data and data['spent_amount'] is not None:
            plan.spent_amount = float(data['spent_amount'])
        if 'status' in data and data['status']:
            plan.status = data['status']
        if 'priority' in data and data['priority']:
            plan.priority = data['priority']
        if 'acquisition_method' in data:
            plan.acquisition_method = data['acquisition_method']
        if 'justification' in data:
            plan.justification = data['justification']
        if 'milestones' in data:
            plan.milestones = data['milestones']
        if 'target_award_date' in data:
            plan.target_award_date = data['target_award_date'] or None

        plan.save()

        audit_log(
            request, 'UPDATE', 'procurement_plan', plan.id,
            old_data, data,
            f'Updated procurement plan {plan.plan_number}'
        )
        return Response(ProcurementPlanSerializer(plan).data)

    if request.method == 'DELETE':
        old_data = ProcurementPlanSerializer(plan).data
        plan_num = plan.plan_number
        plan_id = plan.id
        plan.delete()

        audit_log(
            request, 'DELETE', 'procurement_plan', plan_id,
            old_data, None,
            f'Deleted procurement plan {plan_num}'
        )
        return Response({'message': 'Procurement plan deleted successfully'})


@api_view(['PUT'])
@permission_classes([IsAuthenticated])
def plan_approve(request, pk):
    """PUT /api/procurement/:id/approve — approve or reject plan."""
    try:
        plan = ProcurementPlan.objects.get(pk=pk)
    except ProcurementPlan.DoesNotExist:
        return Response({'error': 'Procurement plan not found'}, status=status.HTTP_404_NOT_FOUND)

    action = request.data.get('action')
    old_status = plan.status
    new_status = 'cancelled' if action == 'reject' else 'approved'

    plan.status = new_status
    plan.approver = request.user
    plan.approved_date = timezone.now()
    plan.save()

    audit_log(
        request, 'REJECT' if action == 'reject' else 'APPROVE',
        'procurement_plan', plan.id,
        {'status': old_status}, {'status': new_status},
        f"{'Rejected' if action == 'reject' else 'Approved'} procurement plan {plan.plan_number}"
    )

    return Response(ProcurementPlanSerializer(plan).data)

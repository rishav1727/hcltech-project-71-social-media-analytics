"""Procurement serializers."""
from rest_framework import serializers
from .models import ProcurementPlan


class ProcurementPlanSerializer(serializers.ModelSerializer):
    approver_name = serializers.CharField(source='approver.full_name', read_only=True, default=None)

    class Meta:
        model = ProcurementPlan
        fields = '__all__'

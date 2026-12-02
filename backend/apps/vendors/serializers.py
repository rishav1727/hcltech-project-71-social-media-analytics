"""Vendor serializers."""
from rest_framework import serializers
from .models import Vendor, VendorEvaluation


class VendorEvaluationSerializer(serializers.ModelSerializer):
    evaluator_name = serializers.CharField(source='evaluator.full_name', read_only=True, default=None)

    class Meta:
        model = VendorEvaluation
        fields = '__all__'


class VendorSerializer(serializers.ModelSerializer):
    class Meta:
        model = Vendor
        fields = '__all__'


class VendorDetailSerializer(serializers.ModelSerializer):
    evaluations = VendorEvaluationSerializer(many=True, read_only=True)

    class Meta:
        model = Vendor
        fields = '__all__'


class VendorEvaluationCreateSerializer(serializers.Serializer):
    contract_id = serializers.UUIDField(required=False, allow_null=True)
    evaluation_period = serializers.CharField(required=False, allow_null=True)
    technical_score = serializers.FloatField(default=0)
    cost_score = serializers.FloatField(default=0)
    schedule_score = serializers.FloatField(default=0)
    quality_score = serializers.FloatField(default=0)
    management_score = serializers.FloatField(default=0)
    strengths = serializers.CharField(required=False, allow_null=True, allow_blank=True)
    weaknesses = serializers.CharField(required=False, allow_null=True, allow_blank=True)
    comments = serializers.CharField(required=False, allow_null=True, allow_blank=True)
    recommendation = serializers.CharField(required=False, allow_null=True, allow_blank=True)

"""Contract serializers."""
from rest_framework import serializers
from .models import Contract


class ContractSerializer(serializers.ModelSerializer):
    vendor_name = serializers.CharField(source='vendor.company_name', read_only=True, default=None)
    assigned_to_name = serializers.CharField(source='assigned_to.full_name', read_only=True, default=None)
    vendor_code = serializers.CharField(source='vendor.vendor_code', read_only=True, default=None)

    class Meta:
        model = Contract
        fields = '__all__'

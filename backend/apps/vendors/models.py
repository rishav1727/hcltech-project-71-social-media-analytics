"""Vendor and VendorEvaluation models — mirrors Node.js vendors/vendor_evaluations tables."""
import uuid
from django.db import models
from django.conf import settings
from apps.core.models import TimeStampedModel


class Vendor(TimeStampedModel):
    CLASSIFICATION_CHOICES = [
        ('large_business', 'Large Business'),
        ('small_business', 'Small Business'),
        ('small_disadvantaged', 'Small Disadvantaged Business'),
        ('woman_owned', 'Woman-Owned Small Business'),
        ('veteran_owned', 'Veteran-Owned Small Business'),
        ('8a', '8(a) Program'),
        ('hubzone', 'HUBZone'),
    ]
    STATUS_CHOICES = [
        ('active', 'Active'),
        ('inactive', 'Inactive'),
        ('suspended', 'Suspended'),
        ('debarred', 'Debarred'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    vendor_code = models.CharField(max_length=50, unique=True)
    company_name = models.CharField(max_length=255)
    contact_name = models.CharField(max_length=255, null=True, blank=True)
    email = models.EmailField(null=True, blank=True)
    phone = models.CharField(max_length=50, null=True, blank=True)
    address = models.TextField(null=True, blank=True)
    city = models.CharField(max_length=100, null=True, blank=True)
    state = models.CharField(max_length=50, null=True, blank=True)
    zip_code = models.CharField(max_length=20, null=True, blank=True)
    cage_code = models.CharField(max_length=20, null=True, blank=True)
    duns_number = models.CharField(max_length=20, null=True, blank=True)
    classification = models.CharField(max_length=30, choices=CLASSIFICATION_CHOICES, default='small_business')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='active')
    rating = models.FloatField(default=0)
    past_performance_score = models.FloatField(default=0)
    capabilities = models.TextField(null=True, blank=True)
    notes = models.TextField(null=True, blank=True)

    class Meta:
        db_table = 'vendors'
        ordering = ['company_name']

    def __str__(self):
        return f"{self.vendor_code} — {self.company_name}"


class VendorEvaluation(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    vendor = models.ForeignKey(Vendor, on_delete=models.CASCADE, related_name='evaluations')
    contract = models.ForeignKey(
        'contracts.Contract', on_delete=models.SET_NULL,
        null=True, blank=True, related_name='vendor_evaluations'
    )
    evaluator = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL,
        null=True, blank=True, related_name='evaluations_given'
    )
    evaluation_period = models.CharField(max_length=100, null=True, blank=True)
    technical_score = models.FloatField(default=0)
    cost_score = models.FloatField(default=0)
    schedule_score = models.FloatField(default=0)
    quality_score = models.FloatField(default=0)
    management_score = models.FloatField(default=0)
    overall_score = models.FloatField(default=0)
    strengths = models.TextField(null=True, blank=True)
    weaknesses = models.TextField(null=True, blank=True)
    comments = models.TextField(null=True, blank=True)
    recommendation = models.CharField(max_length=50, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'vendor_evaluations'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['vendor']),
        ]

    def __str__(self):
        return f"Evaluation of {self.vendor.company_name} — {self.overall_score}"

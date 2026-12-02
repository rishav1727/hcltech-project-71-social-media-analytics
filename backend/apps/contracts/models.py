"""Contract model — mirrors Node.js contracts table exactly."""
import uuid
from django.db import models
from django.conf import settings
from apps.core.models import TimeStampedModel


class Contract(TimeStampedModel):
    TYPE_CHOICES = [
        ('firm_fixed_price', 'Firm Fixed Price'),
        ('cost_plus_fixed_fee', 'Cost Plus Fixed Fee'),
        ('cost_plus_incentive', 'Cost Plus Incentive'),
        ('time_and_materials', 'Time and Materials'),
        ('indefinite_delivery', 'Indefinite Delivery'),
        ('labor_hour', 'Labor Hour'),
    ]
    STATUS_CHOICES = [
        ('draft', 'Draft'),
        ('pending_approval', 'Pending Approval'),
        ('active', 'Active'),
        ('modified', 'Modified'),
        ('expiring', 'Expiring'),
        ('completed', 'Completed'),
        ('closed_out', 'Closed Out'),
        ('cancelled', 'Cancelled'),
        ('suspended', 'Suspended'),
    ]
    PRIORITY_CHOICES = [
        ('low', 'Low'), ('medium', 'Medium'),
        ('high', 'High'), ('critical', 'Critical'),
    ]
    CLASSIFICATION_CHOICES = [
        ('unclassified', 'Unclassified'), ('cui', 'CUI'),
        ('confidential', 'Confidential'), ('secret', 'Secret'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    contract_number = models.CharField(max_length=100, unique=True)
    title = models.CharField(max_length=500)
    description = models.TextField(null=True, blank=True)
    vendor = models.ForeignKey(
        'vendors.Vendor', on_delete=models.SET_NULL,
        null=True, blank=True, related_name='contracts'
    )
    contract_type = models.CharField(max_length=30, choices=TYPE_CHOICES, default='firm_fixed_price')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='draft')
    value = models.FloatField(default=0)
    funded_amount = models.FloatField(default=0)
    start_date = models.DateField(null=True, blank=True)
    end_date = models.DateField(null=True, blank=True)
    pop_start = models.DateField(null=True, blank=True)
    pop_end = models.DateField(null=True, blank=True)
    priority = models.CharField(max_length=10, choices=PRIORITY_CHOICES, default='medium')
    classification = models.CharField(max_length=20, choices=CLASSIFICATION_CHOICES, default='unclassified')
    funding_source = models.CharField(max_length=255, null=True, blank=True)
    program_office = models.CharField(max_length=255, null=True, blank=True)
    contracting_officer = models.CharField(max_length=255, null=True, blank=True)
    assigned_to = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL,
        null=True, blank=True, related_name='assigned_contracts'
    )
    naics_code = models.CharField(max_length=20, null=True, blank=True)
    psc_code = models.CharField(max_length=20, null=True, blank=True)
    set_aside = models.CharField(max_length=100, null=True, blank=True)
    notes = models.TextField(null=True, blank=True)

    class Meta:
        db_table = 'contracts'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['status']),
            models.Index(fields=['vendor']),
        ]

    def __str__(self):
        return f"{self.contract_number} — {self.title}"

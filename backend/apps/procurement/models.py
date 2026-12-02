"""ProcurementPlan model — mirrors Node.js procurement_plans table."""
import uuid
from django.db import models
from django.conf import settings
from apps.core.models import TimeStampedModel


class ProcurementPlan(TimeStampedModel):
    STATUS_CHOICES = [
        ('draft', 'Draft'),
        ('submitted', 'Submitted'),
        ('under_review', 'Under Review'),
        ('approved', 'Approved'),
        ('active', 'Active'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
    ]
    PRIORITY_CHOICES = [
        ('low', 'Low'),
        ('medium', 'Medium'),
        ('high', 'High'),
        ('critical', 'Critical'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    plan_number = models.CharField(max_length=100, unique=True)
    title = models.CharField(max_length=500)
    description = models.TextField(null=True, blank=True)
    fiscal_year = models.IntegerField()
    department = models.CharField(max_length=255, null=True, blank=True)
    total_budget = models.FloatField(default=0)
    allocated_amount = models.FloatField(default=0)
    spent_amount = models.FloatField(default=0)
    status = models.CharField(max_length=30, choices=STATUS_CHOICES, default='draft')
    priority = models.CharField(max_length=20, choices=PRIORITY_CHOICES, default='medium')
    acquisition_method = models.CharField(max_length=255, null=True, blank=True)
    justification = models.TextField(null=True, blank=True)
    milestones = models.JSONField(null=True, blank=True)
    approver = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL,
        null=True, blank=True, related_name='approved_procurement_plans'
    )
    approved_date = models.DateTimeField(null=True, blank=True)
    target_award_date = models.DateField(null=True, blank=True)

    class Meta:
        db_table = 'procurement_plans'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['status']),
            models.Index(fields=['fiscal_year']),
        ]

    def __str__(self):
        return f"{self.plan_number} — {self.title}"

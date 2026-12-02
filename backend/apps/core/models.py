"""Core models — AuditLog shared across all apps."""
import uuid
from django.db import models
from django.conf import settings


class AuditLog(models.Model):
    """Tracks all data mutations for compliance — mirrors Node.js audit_logs table."""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL,
        null=True, blank=True, related_name='audit_logs'
    )
    username = models.CharField(max_length=150, default='system')
    action = models.CharField(max_length=50)  # CREATE, UPDATE, DELETE, LOGIN, APPROVE, REJECT, STATUS_CHANGE
    entity_type = models.CharField(max_length=50)  # contract, vendor, invoice, etc.
    entity_id = models.CharField(max_length=255, null=True, blank=True)
    old_value = models.TextField(null=True, blank=True)
    new_value = models.TextField(null=True, blank=True)
    description = models.TextField(null=True, blank=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'audit_logs'
        ordering = ['-timestamp']
        indexes = [
            models.Index(fields=['entity_type', 'entity_id']),
            models.Index(fields=['-timestamp']),
        ]

    def __str__(self):
        return f"{self.action} {self.entity_type} by {self.username} at {self.timestamp}"


class TimeStampedModel(models.Model):
    """Abstract base for created_at/updated_at fields."""
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True

"""Custom User model — extends AbstractUser with role and department fields."""
import uuid
from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    """Mirrors the Node.js users table with role-based access control."""

    ROLE_CHOICES = [
        ('admin', 'Admin'),
        ('contract_officer', 'Contract Officer'),
        ('finance_officer', 'Finance Officer'),
        ('procurement_officer', 'Procurement Officer'),
        ('viewer', 'Viewer'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    role = models.CharField(max_length=30, choices=ROLE_CHOICES, default='viewer')
    department = models.CharField(max_length=255, null=True, blank=True)
    full_name = models.CharField(max_length=255)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = 'users'

    def __str__(self):
        return f"{self.full_name} ({self.role})"

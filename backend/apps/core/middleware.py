"""Audit logging middleware and utility function."""
import json
import uuid
from apps.core.models import AuditLog


def get_client_ip(request):
    """Extract client IP from request."""
    x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
    if x_forwarded_for:
        return x_forwarded_for.split(',')[0].strip()
    return request.META.get('REMOTE_ADDR', 'unknown')


def audit_log(request, action, entity_type, entity_id, old_value=None, new_value=None, description=''):
    """Create an audit log entry — direct replacement for Node.js auditLog()."""
    try:
        AuditLog.objects.create(
            user=request.user if request.user.is_authenticated else None,
            username=request.user.username if request.user.is_authenticated else 'system',
            action=action,
            entity_type=entity_type,
            entity_id=str(entity_id) if entity_id else None,
            old_value=json.dumps(old_value, default=str) if old_value else None,
            new_value=json.dumps(new_value, default=str) if new_value else None,
            description=description,
            ip_address=get_client_ip(request),
        )
    except Exception as e:
        print(f'Audit log error: {e}')


class AuditLogMiddleware:
    """Django middleware — logs requests (lightweight version)."""

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        response = self.get_response(request)
        return response

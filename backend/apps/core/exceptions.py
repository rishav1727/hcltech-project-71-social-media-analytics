"""Custom exception handler for DRF — matches Node.js error format."""
from rest_framework.views import exception_handler


def custom_exception_handler(exc, context):
    response = exception_handler(exc, context)
    if response is not None:
        # Normalize to { "error": "message" } format matching Node.js API
        detail = response.data
        if isinstance(detail, dict) and 'detail' in detail:
            response.data = {'error': str(detail['detail'])}
        elif isinstance(detail, list):
            response.data = {'error': str(detail[0]) if detail else 'An error occurred'}
    return response

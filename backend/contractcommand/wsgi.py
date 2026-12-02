"""WSGI config for ContractCommand project."""
import os
from django.core.wsgi import get_wsgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'contractcommand.settings')
application = get_wsgi_application()

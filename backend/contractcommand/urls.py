"""ContractCommand URL Configuration"""
from django.contrib import admin
from django.urls import path, include, re_path
from django.conf import settings
from django.views.static import serve
from django.views.generic import TemplateView
import os


urlpatterns = [
    path('admin/', admin.site.urls),

    # API Routes — match the Node.js API structure exactly
    path('api/auth/', include('apps.accounts.urls')),
    path('api/contracts/', include('apps.contracts.urls')),
    path('api/vendors/', include('apps.vendors.urls')),
    path('api/invoices/', include('apps.invoices.urls')),
    path('api/procurement/', include('apps.procurement.urls')),
    path('api/dashboard/', include('apps.dashboard.urls')),
]

# Serve the SPA frontend from public/ directory
if settings.DEBUG:
    from django.views.static import serve as static_serve

    def serve_spa(request, path=''):
        """Serve the SPA index.html for all non-API routes."""
        public_dir = os.path.join(settings.BASE_DIR.parent, 'public')

        # Try to serve static files (css, js, etc.)
        file_path = os.path.join(public_dir, path)
        if path and os.path.isfile(file_path):
            return static_serve(request, path, document_root=public_dir)

        # Fallback to index.html for SPA routing
        return static_serve(request, 'index.html', document_root=public_dir)

    urlpatterns += [
        re_path(r'^(?P<path>css/.*)$', serve_spa),
        re_path(r'^(?P<path>js/.*)$', serve_spa),
        re_path(r'^(?P<path>.*)$', serve_spa),
    ]

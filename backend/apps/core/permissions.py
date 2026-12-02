"""RBAC Permission classes — matches Node.js authorizeRoles() middleware."""
from rest_framework.permissions import BasePermission


class IsAdmin(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'admin'


class IsContractOfficer(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role in ('admin', 'contract_officer')


class IsFinanceOfficer(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role in ('admin', 'finance_officer')


class IsProcurementOfficer(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role in ('admin', 'procurement_officer')


class CanManageContracts(BasePermission):
    """Admin and Contract Officers can CRUD contracts."""
    def has_permission(self, request, view):
        if request.method in ('GET', 'HEAD', 'OPTIONS'):
            return request.user.is_authenticated
        return request.user.is_authenticated and request.user.role in ('admin', 'contract_officer')


class CanManageVendors(BasePermission):
    """Admin and Procurement Officers can CRUD vendors."""
    def has_permission(self, request, view):
        if request.method in ('GET', 'HEAD', 'OPTIONS'):
            return request.user.is_authenticated
        return request.user.is_authenticated and request.user.role in ('admin', 'procurement_officer')


class CanManageInvoices(BasePermission):
    """Admin and Finance Officers can CRUD invoices."""
    def has_permission(self, request, view):
        if request.method in ('GET', 'HEAD', 'OPTIONS'):
            return request.user.is_authenticated
        return request.user.is_authenticated and request.user.role in ('admin', 'finance_officer')


class CanManageProcurement(BasePermission):
    """Admin and Procurement Officers can CRUD procurement plans."""
    def has_permission(self, request, view):
        if request.method in ('GET', 'HEAD', 'OPTIONS'):
            return request.user.is_authenticated
        return request.user.is_authenticated and request.user.role in ('admin', 'procurement_officer')

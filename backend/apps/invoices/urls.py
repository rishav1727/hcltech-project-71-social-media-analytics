from django.urls import path
from . import views

urlpatterns = [
    path('', views.invoice_list, name='invoice-list'),
    path('<uuid:pk>', views.invoice_detail, name='invoice-detail'),
    path('<uuid:pk>/approve', views.invoice_approve, name='invoice-approve'),
    path('<uuid:pk>/pay', views.invoice_pay, name='invoice-pay'),
]

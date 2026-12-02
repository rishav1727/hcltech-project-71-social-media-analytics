from django.urls import path
from . import views

urlpatterns = [
    path('', views.vendor_list, name='vendor-list'),
    path('<uuid:pk>', views.vendor_detail, name='vendor-detail'),
    path('<uuid:pk>/evaluate', views.vendor_evaluate, name='vendor-evaluate'),
    path('<uuid:pk>/evaluations', views.vendor_evaluations, name='vendor-evaluations'),
]

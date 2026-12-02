from django.urls import path
from . import views

urlpatterns = [
    path('', views.contract_list, name='contract-list'),
    path('stats/summary', views.contract_stats, name='contract-stats'),
    path('<uuid:pk>', views.contract_detail, name='contract-detail'),
]

from django.urls import path
from . import views

urlpatterns = [
    path('', views.plan_list, name='procurement-list'),
    path('<uuid:pk>', views.plan_detail, name='procurement-detail'),
    path('<uuid:pk>/approve', views.plan_approve, name='procurement-approve'),
]

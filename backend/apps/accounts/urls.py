"""Auth URL routing — matches /api/auth/* endpoints."""
from django.urls import path
from . import views

urlpatterns = [
    path('register', views.register, name='auth-register'),
    path('login', views.login, name='auth-login'),
    path('me', views.me, name='auth-me'),
    path('profile', views.me, name='auth-profile'),
]

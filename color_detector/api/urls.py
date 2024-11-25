# api/urls.py
from django.urls import path
from .detectColor import detect_color

urlpatterns = [
    path('detect_color/', detect_color, name='detect_color'),
]

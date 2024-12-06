# api/urls.py
from django.urls import path
from .detectColor import detect_color
from .compareColors import compare_color

urlpatterns = [
    path('detect_color/', detect_color, name='detect_color'),
    path('compare_color/', compare_color, name='compare_color'),
]

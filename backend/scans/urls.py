from django.urls import path

from . import views

urlpatterns = [
    path("health", views.health, name="health"),
    path("scans", views.create_scan, name="create-scan"),
    path("scans/<uuid:scan_id>", views.get_scan, name="get-scan"),
]

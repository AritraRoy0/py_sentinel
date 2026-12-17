from datetime import timedelta

from django.core.management.base import BaseCommand
from django.utils import timezone

from scans.models import Scan

RETENTION = timedelta(days=30)


class Command(BaseCommand):
    help = "Delete scans older than 30 days, with their files, dependencies and findings (NFR-12)."

    def handle(self, *args, **options):
        cutoff = timezone.now() - RETENTION
        deleted_count, deleted_by_table = Scan.objects.filter(created_at__lt=cutoff).delete()
        scans_deleted = deleted_by_table.get("scans.Scan", 0)
        self.stdout.write(self.style.SUCCESS(f"Deleted {scans_deleted} scans ({deleted_count} rows in total)."))

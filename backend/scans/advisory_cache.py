"""Keeps OSV.dev advisory records in the ADVISORY table (data store D2)."""

from datetime import timedelta

from django.utils import timezone
from django.utils.dateparse import parse_datetime

from .models import Advisory
from .osv_client import parse_advisory

# Advisories are updated now and then, so a cached copy is trusted for one day
MAX_AGE = timedelta(days=1)


class DatabaseAdvisoryCache:
    """Works like the dictionary the OSV client expects, but reads and writes the database."""

    def get(self, advisory_id: str, default=None):
        row = Advisory.objects.filter(advisory_id=advisory_id).first()
        if row is None or row.cached_at < timezone.now() - MAX_AGE:
            return default
        return row.record

    def __contains__(self, advisory_id: str) -> bool:
        return self.get(advisory_id) is not None

    def __setitem__(self, advisory_id: str, record: dict) -> None:
        advisory = parse_advisory(record)
        published = parse_datetime(advisory.published_at) if advisory.published_at else None
        Advisory.objects.update_or_create(
            advisory_id=advisory_id,
            defaults={
                "summary": advisory.summary,
                "severity": advisory.severity,
                "details_url": advisory.details_url[:255],
                "published_at": published,
                "record": record,
            },
        )

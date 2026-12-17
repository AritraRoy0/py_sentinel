from datetime import timedelta

import pytest
from django.core.management import call_command
from django.db import IntegrityError
from django.db.models import RestrictedError
from django.utils import timezone

from scans.advisory_cache import DatabaseAdvisoryCache
from scans.catalog import sync_rule_catalog
from scans.models import (
    Advisory,
    CodeFinding,
    Cwe,
    Dependency,
    DependencyVulnerability,
    Rule,
    Scan,
    SourceFile,
)
from tests.test_osv_client import GHSA_RECORD

pytestmark = pytest.mark.django_db


def make_scan_with_everything():
    """One scan with a requirements file, a Python file, a vulnerable dependency and a code finding."""
    sync_rule_catalog()
    scan = Scan.objects.create(dep_check_status="complete", duration_ms=1200)

    req = SourceFile.objects.create(
        scan=scan, filename="requirements.txt", file_kind="requirements", size_bytes=40, parse_status="parsed"
    )
    dep = Dependency.objects.create(file=req, package_name="requests", version_spec="==2.30.0", line_number=1)
    DatabaseAdvisoryCache()["GHSA-j8r2-6x86-q33q"] = GHSA_RECORD
    DependencyVulnerability.objects.create(
        dependency=dep, advisory_id="GHSA-j8r2-6x86-q33q", fixed_version="2.31.0"
    )

    app = SourceFile.objects.create(
        scan=scan, filename="app.py", file_kind="python", size_bytes=900, parse_status="parsed"
    )
    CodeFinding.objects.create(file=app, rule_id="PS101", line_number=12, code_snippet="eval(x)")
    return scan


def test_rule_catalog_matches_rule_files():
    count = sync_rule_catalog()

    assert count == 10
    assert Rule.objects.count() == 10
    assert Rule.objects.get(rule_id="PS102").cwe.cwe_id == "CWE-78"
    # PS102 and PS103 share one CWE row, as in the 3NF design
    assert Cwe.objects.get(cwe_id="CWE-78").rules.count() == 2


def test_sync_is_safe_to_run_twice():
    sync_rule_catalog()
    sync_rule_catalog()

    assert Rule.objects.count() == 10


def test_scan_id_is_a_random_uuid():
    first = Scan.objects.create(dep_check_status="complete", duration_ms=0)
    second = Scan.objects.create(dep_check_status="complete", duration_ms=0)

    assert first.scan_id != second.scan_id
    assert len(str(first.scan_id)) == 36


def test_deleting_a_scan_deletes_everything_under_it():
    scan = make_scan_with_everything()

    scan.delete()

    assert SourceFile.objects.count() == 0
    assert Dependency.objects.count() == 0
    assert DependencyVulnerability.objects.count() == 0
    assert CodeFinding.objects.count() == 0
    # Shared reference data stays
    assert Advisory.objects.count() == 1
    assert Rule.objects.count() == 10


def test_advisory_in_use_cannot_be_deleted():
    make_scan_with_everything()

    with pytest.raises(RestrictedError):
        Advisory.objects.get(advisory_id="GHSA-j8r2-6x86-q33q").delete()


def test_rule_with_findings_cannot_be_deleted():
    make_scan_with_everything()

    with pytest.raises(RestrictedError):
        Rule.objects.get(rule_id="PS101").delete()


def test_one_dependency_per_line():
    scan = Scan.objects.create(dep_check_status="complete", duration_ms=0)
    req = SourceFile.objects.create(
        scan=scan, filename="requirements.txt", file_kind="requirements", size_bytes=10, parse_status="parsed"
    )
    Dependency.objects.create(file=req, package_name="a", line_number=1)

    with pytest.raises(IntegrityError):
        Dependency.objects.create(file=req, package_name="b", line_number=1)


def test_database_rejects_invalid_status():
    with pytest.raises(IntegrityError):
        Scan.objects.create(dep_check_status="finished", duration_ms=0)


def test_advisory_cache_round_trip():
    cache = DatabaseAdvisoryCache()

    assert cache.get("GHSA-j8r2-6x86-q33q") is None
    cache["GHSA-j8r2-6x86-q33q"] = GHSA_RECORD

    assert "GHSA-j8r2-6x86-q33q" in cache
    assert cache.get("GHSA-j8r2-6x86-q33q") == GHSA_RECORD
    row = Advisory.objects.get(advisory_id="GHSA-j8r2-6x86-q33q")
    assert row.severity == "Medium"
    assert row.published_at.year == 2023


def test_advisory_cache_ignores_old_copies():
    cache = DatabaseAdvisoryCache()
    cache["GHSA-j8r2-6x86-q33q"] = GHSA_RECORD
    Advisory.objects.update(cached_at=timezone.now() - timedelta(days=2))

    assert cache.get("GHSA-j8r2-6x86-q33q") is None


def test_delete_old_scans_command():
    old = make_scan_with_everything()
    Scan.objects.filter(pk=old.pk).update(created_at=timezone.now() - timedelta(days=31))
    recent = Scan.objects.create(dep_check_status="complete", duration_ms=0)

    call_command("delete_old_scans")

    assert list(Scan.objects.all()) == [recent]
    assert SourceFile.objects.count() == 0

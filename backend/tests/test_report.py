import uuid
from datetime import timedelta

import pytest
from django.core.files.uploadedfile import SimpleUploadedFile
from django.utils import timezone

from scans import services
from scans.catalog import sync_rule_catalog
from scans.models import Scan
from scans.osv_client import OSV_BATCH_URL, check_dependencies
from tests.test_osv_client import GHSA_RECORD, FakeSession, vuln_url

pytestmark = pytest.mark.django_db

SECOND_REQUESTS_RECORD = {
    "id": "GHSA-9wx4-h78v-vm56",
    "summary": "Requests Session object does not verify requests after making first request with verify=False",
    "database_specific": {"severity": "MODERATE"},
    "affected": [
        {
            "package": {"name": "requests", "ecosystem": "PyPI"},
            "ranges": [{"type": "ECOSYSTEM", "events": [{"introduced": "0"}, {"fixed": "2.32.0"}]}],
        }
    ],
}

APP_SOURCE = b"""import hashlib
import subprocess

subprocess.run(cmd, shell=True)
digest = hashlib.md5(data).hexdigest()
"""


@pytest.fixture
def scan_id(client, monkeypatch):
    """Upload a small project and return the new scan's ID."""
    sync_rule_catalog()
    session = FakeSession(
        {
            ("POST", OSV_BATCH_URL): [
                {"results": [{"vulns": [{"id": "GHSA-j8r2-6x86-q33q"}, {"id": "GHSA-9wx4-h78v-vm56"}]}]}
            ],
            ("GET", vuln_url("GHSA-j8r2-6x86-q33q")): [GHSA_RECORD],
            ("GET", vuln_url("GHSA-9wx4-h78v-vm56")): [SECOND_REQUESTS_RECORD],
        }
    )
    monkeypatch.setattr(
        services,
        "check_dependencies",
        lambda dependencies, cache: check_dependencies(dependencies, session=session, cache=cache),
    )
    response = client.post(
        "/api/scans",
        {
            "files": [
                SimpleUploadedFile("requirements.txt", b"requests==2.30.0\nflask>=2.0\n"),
                SimpleUploadedFile("app.py", APP_SOURCE),
                SimpleUploadedFile("old.py", b"print 'hello'\n"),
            ]
        },
        format="multipart",
    )
    return response.json()["scan_id"]


def get_report(client, scan_id):
    response = client.get(f"/api/scans/{scan_id}")
    assert response.status_code == 200
    return response.json()


def test_report_has_counts_and_totals(client, scan_id):
    report = get_report(client, scan_id)

    assert report["scan_id"] == scan_id
    assert report["dependency_check"] == "complete"
    assert report["counts"] == {"Critical": 0, "High": 1, "Medium": 3, "Low": 0, "Unknown": 0}
    assert report["total"] == 4


def test_findings_are_sorted_by_severity_then_file_then_line(client, scan_id):
    findings = get_report(client, scan_id)["findings"]

    order = [(f["severity"], f["file"], f["line"]) for f in findings]
    assert order == [
        ("High", "app.py", 4),
        ("Medium", "app.py", 5),
        ("Medium", "requirements.txt", 1),
        ("Medium", "requirements.txt", 1),
    ]


def test_code_finding_has_three_part_explanation(client, scan_id):
    finding = get_report(client, scan_id)["findings"][0]

    assert finding["type"] == "code"
    assert finding["rule_id"] == "PS102"
    assert finding["cwe_id"] == "CWE-78"
    assert finding["code"] == "subprocess.run(cmd, shell=True)"
    assert finding["what"] and finding["why"] and finding["fix"]


def test_dependency_finding_explains_the_fix(client, scan_id):
    findings = get_report(client, scan_id)["findings"]
    dependency = next(f for f in findings if f.get("advisory_id") == "GHSA-j8r2-6x86-q33q")

    assert dependency["package"] == "requests"
    assert dependency["version"] == "2.30.0"
    assert dependency["fix"] == "Upgrade requests to 2.31.0 or later."
    assert dependency["advisory_url"] == "https://osv.dev/vulnerability/GHSA-j8r2-6x86-q33q"
    assert dependency["what"].startswith("requests 2.30.0 has a known vulnerability:")


def test_one_upgrade_per_package_fixes_everything(client, scan_id):
    upgrades = get_report(client, scan_id)["upgrades"]

    assert upgrades == [
        {
            "package": "requests",
            "current_version": "2.30.0",
            "recommended_version": "2.32.0",
            "vulnerabilities": 2,
            "without_fix": 0,
        }
    ]


def test_unpinned_and_unscanned_files_are_listed(client, scan_id):
    report = get_report(client, scan_id)

    assert report["unpinned"] == [{"package": "flask", "version_spec": ">=2.0", "line": 2}]
    old = next(f for f in report["files"] if f["name"] == "old.py")
    assert old["scanned"] is False
    assert old["error_line"] == 1


def test_report_loads_in_a_fixed_number_of_queries(client, scan_id, django_assert_max_num_queries):
    with django_assert_max_num_queries(8):
        client.get(f"/api/scans/{scan_id}")


def test_unknown_scan_returns_404(client):
    response = client.get(f"/api/scans/{uuid.uuid4()}")

    assert response.status_code == 404
    assert "expired" in response.json()["error"]


def test_expired_scan_returns_404(client, scan_id):
    Scan.objects.filter(scan_id=scan_id).update(created_at=timezone.now() - timedelta(days=31))

    response = client.get(f"/api/scans/{scan_id}")

    assert response.status_code == 404


def test_malformed_id_returns_404(client):
    response = client.get("/api/scans/1")

    assert response.status_code == 404

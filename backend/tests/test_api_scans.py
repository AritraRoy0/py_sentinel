import pytest
import requests
from django.core.files.uploadedfile import SimpleUploadedFile

from scans import services
from scans.catalog import sync_rule_catalog
from scans.models import CodeFinding, Dependency, DependencyVulnerability, Scan, SourceFile
from scans.osv_client import OSV_BATCH_URL, check_dependencies
from tests.test_osv_client import GHSA_RECORD, FakeSession, vuln_url

pytestmark = pytest.mark.django_db

APP_SOURCE = b"""import subprocess

SECRET_MARKER = 1  # a unique line that must never be stored
subprocess.run(cmd, shell=True)
"""


@pytest.fixture(autouse=True)
def rule_catalog():
    sync_rule_catalog()


def use_fake_osv(monkeypatch, routes):
    """Make the scan service talk to a fake OSV.dev instead of the real one."""
    session = FakeSession(routes)
    monkeypatch.setattr(
        services,
        "check_dependencies",
        lambda dependencies, cache: check_dependencies(dependencies, session=session, cache=cache),
    )


def post_files(client, *files):
    return client.post("/api/scans", {"files": list(files)}, format="multipart")


def test_full_scan_is_saved(client, monkeypatch):
    use_fake_osv(
        monkeypatch,
        {
            ("POST", OSV_BATCH_URL): [{"results": [{"vulns": [{"id": "GHSA-j8r2-6x86-q33q"}]}, {}]}],
            ("GET", vuln_url("GHSA-j8r2-6x86-q33q")): [GHSA_RECORD],
        },
    )

    response = post_files(
        client,
        SimpleUploadedFile("requirements.txt", b"requests==2.30.0\nflask==3.1.2\nnumpy>=1.0\n"),
        SimpleUploadedFile("app.py", APP_SOURCE),
    )

    assert response.status_code == 201
    scan = Scan.objects.get(scan_id=response.json()["scan_id"])
    assert scan.dep_check_status == "complete"
    assert scan.files.count() == 2
    assert Dependency.objects.count() == 3
    vulnerability = DependencyVulnerability.objects.get()
    assert vulnerability.dependency.package_name == "requests"
    assert vulnerability.fixed_version == "2.31.0"
    finding = CodeFinding.objects.get()
    assert finding.rule_id == "PS102"
    assert finding.line_number == 4


def test_invalid_upload_returns_400_and_saves_nothing(client):
    response = post_files(client, SimpleUploadedFile("notes.docx", b"hello"))

    assert response.status_code == 400
    assert response.json()["errors"][0]["file_name"] == "notes.docx"
    assert Scan.objects.count() == 0


def test_osv_outage_still_saves_code_findings(client, monkeypatch):
    use_fake_osv(
        monkeypatch,
        {("POST", OSV_BATCH_URL): [requests.ConnectionError("down"), requests.ConnectionError("down")]},
    )

    response = post_files(
        client,
        SimpleUploadedFile("requirements.txt", b"requests==2.30.0\n"),
        SimpleUploadedFile("app.py", APP_SOURCE),
    )

    assert response.status_code == 201
    scan = Scan.objects.get()
    assert scan.dep_check_status == "unavailable"
    assert CodeFinding.objects.count() == 1


def test_python_only_upload(client):
    response = post_files(client, SimpleUploadedFile("app.py", APP_SOURCE))

    assert response.status_code == 201
    assert Scan.objects.get().dep_check_status == "not_requested"


def test_file_with_syntax_error_is_recorded(client):
    response = post_files(
        client,
        SimpleUploadedFile("broken.py", b"def oops(:\n"),
        SimpleUploadedFile("app.py", APP_SOURCE),
    )

    assert response.status_code == 201
    broken = SourceFile.objects.get(filename="broken.py")
    assert broken.parse_status == "syntax_error"
    assert broken.error_line == 1
    assert CodeFinding.objects.count() == 1


def test_uploaded_source_is_not_stored(client):
    post_files(client, SimpleUploadedFile("app.py", APP_SOURCE))

    stored_text = " ".join(CodeFinding.objects.values_list("code_snippet", flat=True))
    assert "SECRET_MARKER" not in stored_text
    assert not hasattr(SourceFile, "content")


def test_get_is_not_allowed_on_scan_list(client):
    response = client.get("/api/scans")

    assert response.status_code == 405

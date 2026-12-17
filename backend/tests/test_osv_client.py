import requests

from scans.osv_client import (
    OSV_BATCH_URL,
    OSV_VULN_URL,
    check_dependencies,
    find_fixed_version,
    parse_advisory,
)
from scans.requirements_parser import parse_requirements

# Trimmed copies of real OSV.dev records for requests 2.3.0 to 2.30.0
GHSA_RECORD = {
    "id": "GHSA-j8r2-6x86-q33q",
    "summary": "Unintended leak of Proxy-Authorization header in requests",
    "aliases": ["CVE-2023-32681", "PYSEC-2023-74"],
    "published": "2023-05-22T20:36:32Z",
    "database_specific": {"severity": "MODERATE"},
    "affected": [
        {
            "package": {"name": "requests", "ecosystem": "PyPI"},
            "ranges": [{"type": "ECOSYSTEM", "events": [{"introduced": "2.3.0"}, {"fixed": "2.31.0"}]}],
        }
    ],
}

PYSEC_RECORD = {
    "id": "PYSEC-2023-74",
    "details": "Requests is a HTTP library. Since Requests 2.3.0, Requests has been leaking...",
    "aliases": ["CVE-2023-32681", "GHSA-j8r2-6x86-q33q"],
    "affected": GHSA_RECORD["affected"],
}


class FakeResponse:
    def __init__(self, data, status_code=200):
        self.data = data
        self.status_code = status_code

    def raise_for_status(self):
        if self.status_code >= 400:
            raise requests.HTTPError(f"HTTP {self.status_code}")

    def json(self):
        return self.data


class FakeSession:
    """Stands in for requests.Session so tests never touch the network.

    routes maps (method, url) to a list of outcomes, used in order:
    a dict becomes a JSON response, an exception is raised.
    """

    def __init__(self, routes):
        self.routes = routes
        self.calls = []

    def request(self, method, url, timeout=None, **kwargs):
        self.calls.append((method, url, kwargs))
        outcome = self.routes[(method, url)].pop(0)
        if isinstance(outcome, Exception):
            raise outcome
        return FakeResponse(outcome)


def vuln_url(advisory_id):
    return OSV_VULN_URL.format(id=advisory_id)


def test_finds_vulnerability_with_severity_and_fix():
    session = FakeSession(
        {
            ("POST", OSV_BATCH_URL): [{"results": [{"vulns": [{"id": "GHSA-j8r2-6x86-q33q"}]}]}],
            ("GET", vuln_url("GHSA-j8r2-6x86-q33q")): [GHSA_RECORD],
        }
    )

    result = check_dependencies(parse_requirements("requests==2.30.0"), session=session)

    assert result.status == "complete"
    assert len(result.findings) == 1
    finding = result.findings[0]
    assert finding.advisory.advisory_id == "GHSA-j8r2-6x86-q33q"
    assert finding.advisory.severity == "Medium"
    assert finding.fixed_version == "2.31.0"
    assert finding.advisory.details_url == "https://osv.dev/vulnerability/GHSA-j8r2-6x86-q33q"


def test_same_vulnerability_under_two_ids_is_reported_once():
    session = FakeSession(
        {
            ("POST", OSV_BATCH_URL): [
                {"results": [{"vulns": [{"id": "PYSEC-2023-74"}, {"id": "GHSA-j8r2-6x86-q33q"}]}]}
            ],
            ("GET", vuln_url("GHSA-j8r2-6x86-q33q")): [GHSA_RECORD],
            ("GET", vuln_url("PYSEC-2023-74")): [PYSEC_RECORD],
        }
    )

    result = check_dependencies(parse_requirements("requests==2.30.0"), session=session)

    assert [f.advisory.advisory_id for f in result.findings] == ["GHSA-j8r2-6x86-q33q"]



def test_package_with_no_vulnerabilities():
    session = FakeSession({("POST", OSV_BATCH_URL): [{"results": [{}]}]})

    result = check_dependencies(parse_requirements("requests==2.32.3"), session=session)

    assert result.status == "complete"
    assert result.findings == []


def test_unpinned_packages_are_not_sent():
    session = FakeSession({})

    result = check_dependencies(parse_requirements("requests>=2.0\nflask"), session=session)

    assert session.calls == []
    assert result.status == "complete"


def test_batch_query_contains_name_ecosystem_and_version():
    session = FakeSession({("POST", OSV_BATCH_URL): [{"results": [{}]}]})

    check_dependencies(parse_requirements("Django==5.2.20"), session=session)

    _, _, kwargs = session.calls[0]
    assert kwargs["json"] == {
        "queries": [{"package": {"name": "django", "ecosystem": "PyPI"}, "version": "5.2.20"}]
    }


def test_retries_once_after_a_failure():
    session = FakeSession(
        {
            ("POST", OSV_BATCH_URL): [requests.Timeout("too slow"), {"results": [{}]}],
        }
    )

    result = check_dependencies(parse_requirements("requests==2.32.3"), session=session)

    assert result.status == "complete"
    assert len(session.calls) == 2


def test_two_failures_mark_the_check_unavailable():
    session = FakeSession(
        {
            ("POST", OSV_BATCH_URL): [requests.ConnectionError("down"), requests.Timeout("too slow")],
        }
    )

    result = check_dependencies(parse_requirements("requests==2.30.0"), session=session)

    assert result.status == "unavailable"
    assert result.findings == []


def test_failed_advisory_fetch_keeps_other_findings():
    flask_record = {
        "id": "GHSA-m2qf-hxjv-5gpq",
        "summary": "Flask session cookie disclosure",
        "database_specific": {"severity": "HIGH"},
        "affected": [
            {
                "package": {"name": "flask", "ecosystem": "PyPI"},
                "ranges": [{"type": "ECOSYSTEM", "events": [{"introduced": "0"}, {"fixed": "2.2.5"}]}],
            }
        ],
    }
    session = FakeSession(
        {
            ("POST", OSV_BATCH_URL): [
                {"results": [{"vulns": [{"id": "GHSA-j8r2-6x86-q33q"}]}, {"vulns": [{"id": "GHSA-m2qf-hxjv-5gpq"}]}]}
            ],
            ("GET", vuln_url("GHSA-j8r2-6x86-q33q")): [requests.Timeout("slow"), requests.Timeout("slow")],
            ("GET", vuln_url("GHSA-m2qf-hxjv-5gpq")): [flask_record],
        }
    )

    result = check_dependencies(parse_requirements("requests==2.30.0\nflask==2.2.0"), session=session)

    assert result.status == "unavailable"
    assert [f.advisory.advisory_id for f in result.findings] == ["GHSA-m2qf-hxjv-5gpq"]
    assert result.findings[0].advisory.severity == "High"


def test_cache_prevents_fetching_the_same_advisory_twice():
    cache = {}
    batch = {"results": [{"vulns": [{"id": "GHSA-j8r2-6x86-q33q"}]}]}
    session = FakeSession(
        {
            ("POST", OSV_BATCH_URL): [batch, batch],
            ("GET", vuln_url("GHSA-j8r2-6x86-q33q")): [GHSA_RECORD],
        }
    )
    dependencies = parse_requirements("requests==2.30.0")

    check_dependencies(dependencies, session=session, cache=cache)
    check_dependencies(dependencies, session=session, cache=cache)

    gets = [call for call in session.calls if call[0] == "GET"]
    assert len(gets) == 1


def test_fixed_version_is_lowest_fix_above_pinned_version():
    record = {
        "id": "GHSA-test",
        "affected": [
            {
                "package": {"name": "Django", "ecosystem": "PyPI"},
                "ranges": [
                    {"type": "ECOSYSTEM", "events": [{"introduced": "3.2"}, {"fixed": "3.2.25"}]},
                    {"type": "ECOSYSTEM", "events": [{"introduced": "4.2"}, {"fixed": "4.2.11"}]},
                    {"type": "ECOSYSTEM", "events": [{"introduced": "0"}, {"fixed": "2.2.28"}]},
                ],
            }
        ],
    }
    dependency = parse_requirements("django==3.2.0")[0]

    assert find_fixed_version(record, dependency) == "3.2.25"


def test_missing_severity_and_summary():
    advisory = parse_advisory({"id": "PYSEC-2099-1", "details": "First line.\nMore text."})

    assert advisory.severity == "Unknown"
    assert advisory.summary == "First line."
    
def test_advisories_are_downloaded_in_parallel():
    import threading
    import time

    active = 0
    most_active = 0
    lock = threading.Lock()

    class SlowSession(FakeSession):
        def request(self, method, url, timeout=None, **kwargs):
            nonlocal active, most_active
            if method == "GET":
                with lock:
                    active += 1
                    most_active = max(most_active, active)
                time.sleep(0.05)
                with lock:
                    active -= 1
            return super().request(method, url, timeout=timeout, **kwargs)

    ids = [f"GHSA-test-{n}" for n in range(6)]
    routes = {("POST", OSV_BATCH_URL): [{"results": [{"vulns": [{"id": i} for i in ids]}]}]}
    for i in ids:
        routes[("GET", vuln_url(i))] = [{"id": i, "summary": "test"}]

    result = check_dependencies(parse_requirements("requests==2.30.0"), session=SlowSession(routes))

    assert len(result.findings) == 6
    assert most_active > 1
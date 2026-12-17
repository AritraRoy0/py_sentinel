"""Procedure 4: look up known vulnerabilities for pinned dependencies on OSV.dev."""

from dataclasses import dataclass

import requests
from concurrent.futures import ThreadPoolExecutor
from packaging.version import InvalidVersion, Version

from .requirements_parser import Dependency, normalize_name

OSV_BATCH_URL = "https://api.osv.dev/v1/querybatch"
OSV_VULN_URL = "https://api.osv.dev/v1/vulns/{id}"
OSV_PAGE_URL = "https://osv.dev/vulnerability/{id}"

TIMEOUT_SECONDS = 5

MAX_PARALLEL_REQUESTS = 8

# GitHub advisories label severity with these words; map them to PySentinel's levels
SEVERITY_LABELS = {
    "CRITICAL": "Critical",
    "HIGH": "High",
    "MODERATE": "Medium",
    "MEDIUM": "Medium",
    "LOW": "Low",
}


class OsvUnavailable(Exception):
    """OSV.dev did not give a usable answer, even after one retry."""


@dataclass
class Advisory:
    advisory_id: str
    aliases: list[str]
    summary: str
    severity: str
    details_url: str
    published_at: str | None


@dataclass
class DependencyFinding:
    dependency: Dependency
    advisory: Advisory
    fixed_version: str | None


@dataclass
class DependencyCheckResult:
    findings: list[DependencyFinding]
    status: str  # "complete" or "unavailable"


def request_json(session, method: str, url: str, **kwargs) -> dict:
    """Send one request with a 5-second limit, retry once on failure (NFR-6)."""
    last_error = None
    for _attempt in range(2):
        try:
            response = session.request(method, url, timeout=TIMEOUT_SECONDS, **kwargs)
            response.raise_for_status()
            return response.json()
        except requests.RequestException as error:
            last_error = error
    raise OsvUnavailable(f"{method} {url} failed: {last_error}")


def parse_advisory(record: dict) -> Advisory:
    advisory_id = record["id"]

    summary = record.get("summary") or ""
    if not summary:
        details = (record.get("details") or "").strip()
        summary = details.splitlines()[0][:200] if details else "No summary provided."

    label = str((record.get("database_specific") or {}).get("severity", "")).upper()

    return Advisory(
        advisory_id=advisory_id,
        aliases=record.get("aliases", []),
        summary=summary,
        severity=SEVERITY_LABELS.get(label, "Unknown"),
        details_url=OSV_PAGE_URL.format(id=advisory_id),
        published_at=record.get("published"),
    )


def find_fixed_version(record: dict, dependency: Dependency) -> str | None:
    """Lowest "fixed" version for this package that is higher than the pinned version."""
    try:
        current = Version(dependency.pinned_version)
    except InvalidVersion:
        return None

    candidates = []
    for affected in record.get("affected", []):
        package = affected.get("package", {})
        if package.get("ecosystem") != "PyPI":
            continue
        if normalize_name(package.get("name", "")) != dependency.name:
            continue

        for version_range in affected.get("ranges", []):
            if version_range.get("type") != "ECOSYSTEM":
                continue
            for event in version_range.get("events", []):
                if "fixed" not in event:
                    continue
                try:
                    fixed = Version(event["fixed"])
                except InvalidVersion:
                    continue
                if fixed > current:
                    candidates.append(fixed)

    return str(min(candidates)) if candidates else None

def fetch_advisories(session, advisory_ids) -> dict:
    """Download several advisory records at the same time.

    Returns {advisory_id: record}, with None for any record that could not be fetched.
    """

    def fetch_one(advisory_id):
        try:
            return advisory_id, request_json(session, "GET", OSV_VULN_URL.format(id=advisory_id))
        except OsvUnavailable:
            return advisory_id, None

    with ThreadPoolExecutor(max_workers=MAX_PARALLEL_REQUESTS) as pool:
        return dict(pool.map(fetch_one, advisory_ids))
    
    
def check_dependencies(dependencies, session=None, cache=None) -> DependencyCheckResult:
    session = session or requests.Session()
    cache = {} if cache is None else cache

    pinned = [d for d in dependencies if d.pinned_version is not None]
    if not pinned:
        return DependencyCheckResult(findings=[], status="complete")

    queries = [
        {"package": {"name": d.name, "ecosystem": "PyPI"}, "version": d.pinned_version}
        for d in pinned
    ]
    try:
        batch = request_json(session, "POST", OSV_BATCH_URL, json={"queries": queries})
    except OsvUnavailable:
        return DependencyCheckResult(findings=[], status="unavailable")

    results = batch.get("results", [])
    if len(results) != len(pinned):
        return DependencyCheckResult(findings=[], status="unavailable")

    findings = []
    
        # Download every advisory not already in the cache, in parallel
    all_ids = {v["id"] for result in results for v in result.get("vulns", [])}
    missing = sorted(i for i in all_ids if i not in cache)
    for advisory_id, record in fetch_advisories(session, missing).items():
        if record is not None:
            cache[advisory_id] = record
            
    status = "complete"

    # Results come back in the same order as the queries
    for dependency, result in zip(pinned, results):
        # GitHub (GHSA) records carry a severity label, so look at them first
        ids = sorted((v["id"] for v in result.get("vulns", [])), key=lambda i: not i.startswith("GHSA-"))
        seen = set()

        for advisory_id in ids:
            if advisory_id in seen:
                continue  # already reported under another ID

            record = cache.get(advisory_id)
            if record is None:
                status = "unavailable"  # this advisory could not be downloaded
                continue

            advisory = parse_advisory(record)
            names = {advisory.advisory_id, *advisory.aliases}
            if names & seen:
                continue
            seen |= names

            findings.append(
                DependencyFinding(
                    dependency=dependency,
                    advisory=advisory,
                    fixed_version=find_fixed_version(record, dependency),
                )
            )

    return DependencyCheckResult(findings=findings, status=status)
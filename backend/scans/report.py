"""Procedure 6: turn one saved scan into the report the front end shows (FR-9, FR-10)."""

from datetime import timedelta

from django.utils import timezone
from packaging.version import InvalidVersion, Version

from .models import Scan
from .requirements_parser import pinned_version_from_spec

SEVERITY_ORDER = ["Critical", "High", "Medium", "Low", "Unknown"]
RETENTION = timedelta(days=30)

DEPENDENCY_WHY = (
    "Attackers look for software with published vulnerabilities, because the details of how to "
    "exploit them are often public. Any part of your project that uses this package may be exposed "
    "until you upgrade."
)


def load_scan(scan_id) -> Scan | None:
    """Fetch a scan and everything under it in a few queries, or None if missing or expired."""
    scan = (
        Scan.objects.filter(scan_id=scan_id, created_at__gte=timezone.now() - RETENTION)
        .prefetch_related(
            "files__code_findings__rule__cwe",
            "files__dependencies__vulnerabilities__advisory",
        )
        .first()
    )
    return scan


def code_finding_entry(source_file, finding) -> dict:
    rule = finding.rule
    return {
        "type": "code",
        "severity": rule.severity,
        "title": rule.name,
        "file": source_file.filename,
        "line": finding.line_number,
        "code": finding.code_snippet,
        "rule_id": rule.rule_id,
        "cwe_id": rule.cwe.cwe_id,
        "cwe_name": rule.cwe.name,
        "what": rule.what_text,
        "why": rule.why_text,
        "fix": rule.fix_text,
    }


def dependency_finding_entry(source_file, dependency, match) -> dict:
    advisory = match.advisory
    version = pinned_version_from_spec(dependency.version_spec)
    if match.fixed_version:
        fix = f"Upgrade {dependency.package_name} to {match.fixed_version} or later."
    else:
        fix = "No fixed version is listed. Read the advisory for a workaround."
    return {
        "type": "dependency",
        "severity": advisory.severity,
        "title": advisory.summary,
        "file": source_file.filename,
        "line": dependency.line_number,
        "package": dependency.package_name,
        "version": version,
        "advisory_id": advisory.advisory_id,
        "advisory_url": advisory.details_url,
        "fixed_version": match.fixed_version,
        "what": f"{dependency.package_name} {version} has a known vulnerability: {advisory.summary}",
        "why": DEPENDENCY_WHY,
        "fix": fix,
    }


def version_key(text: str):
    """Sort key that compares versions the way pip does, falling back to text."""
    try:
        return (0, Version(text))
    except InvalidVersion:
        return (1, text)


def upgrade_entry(dependency, matches) -> dict:
    """One line per vulnerable package: the single upgrade that fixes everything fixable."""
    fixed_versions = [m.fixed_version for m in matches if m.fixed_version]
    return {
        "package": dependency.package_name,
        "current_version": pinned_version_from_spec(dependency.version_spec),
        "recommended_version": max(fixed_versions, key=version_key) if fixed_versions else None,
        "vulnerabilities": len(matches),
        "without_fix": len(matches) - len(fixed_versions),
    }


def build_report(scan: Scan) -> dict:
    findings = []
    unpinned = []
    upgrades = []
    files = []

    for source_file in scan.files.all():
        files.append(
            {
                "name": source_file.filename,
                "kind": source_file.file_kind,
                "scanned": source_file.parse_status == "parsed",
                "error_line": source_file.error_line,
            }
        )

        for finding in source_file.code_findings.all():
            findings.append(code_finding_entry(source_file, finding))

        for dependency in source_file.dependencies.all():
            if pinned_version_from_spec(dependency.version_spec) is None:
                unpinned.append(
                    {
                        "package": dependency.package_name,
                        "version_spec": dependency.version_spec,
                        "line": dependency.line_number,
                    }
                )
            matches = list(dependency.vulnerabilities.all())
            for match in matches:
                findings.append(dependency_finding_entry(source_file, dependency, match))
            if matches:
                upgrades.append(upgrade_entry(dependency, matches))

    findings.sort(key=lambda f: (SEVERITY_ORDER.index(f["severity"]), f["file"], f["line"]))
    counts = {level: 0 for level in SEVERITY_ORDER}
    for finding in findings:
        counts[finding["severity"]] += 1

    return {
        "scan_id": str(scan.scan_id),
        "created_at": scan.created_at.isoformat(),
        "expires_at": (scan.created_at + RETENTION).isoformat(),
        "duration_ms": scan.duration_ms,
        "dependency_check": scan.dep_check_status,
        "counts": counts,
        "total": len(findings),
        "findings": findings,
        "upgrades": sorted(upgrades, key=lambda u: u["package"]),
        "unpinned": unpinned,
        "files": files,
    }

"""Procedure 1: run both checks on a validated upload and save the results."""

import time

from django.db import transaction

from .advisory_cache import DatabaseAdvisoryCache
from .models import CodeFinding, Dependency, DependencyVulnerability, Scan, SourceFile
from .osv_client import check_dependencies
from .requirements_parser import parse_requirements
from .scanner import scan_python_file
from .validation import REQUIREMENTS_NAME, TextFile


def run_scan(files: list[TextFile]) -> Scan:
    started = time.perf_counter()

    requirements = next((f for f in files if f.name == REQUIREMENTS_NAME), None)
    python_files = [f for f in files if f.name.endswith(".py")]

    # 1. Dependency check (talks to OSV.dev, so it runs before the database transaction)
    dependencies = []
    dependency_findings = []
    if requirements is None:
        dep_status = Scan.DependencyCheck.NOT_REQUESTED
    else:
        dependencies = parse_requirements(requirements.text)
        result = check_dependencies(dependencies, cache=DatabaseAdvisoryCache())
        dependency_findings = result.findings
        dep_status = result.status

    # 2. Code scan
    code_results = [scan_python_file(f.name, f.text) for f in python_files]

    # 3. Save everything, or nothing if any part fails
    with transaction.atomic():
        scan = Scan.objects.create(dep_check_status=dep_status, duration_ms=0)

        if requirements is not None:
            requirements_row = SourceFile.objects.create(
                scan=scan,
                filename=requirements.name,
                file_kind=SourceFile.Kind.REQUIREMENTS,
                size_bytes=requirements.size,
                parse_status=SourceFile.ParseStatus.PARSED,
            )
            rows_by_line = {}
            for dependency in dependencies:
                rows_by_line[dependency.line_number] = Dependency.objects.create(
                    file=requirements_row,
                    package_name=dependency.name,
                    version_spec=dependency.version_spec[:100],
                    line_number=dependency.line_number,
                )
            DependencyVulnerability.objects.bulk_create(
                DependencyVulnerability(
                    dependency=rows_by_line[finding.dependency.line_number],
                    advisory_id=finding.advisory.advisory_id,
                    fixed_version=finding.fixed_version,
                )
                for finding in dependency_findings
            )

        for upload, result in zip(python_files, code_results):
            file_row = SourceFile.objects.create(
                scan=scan,
                filename=upload.name,
                file_kind=SourceFile.Kind.PYTHON,
                size_bytes=upload.size,
                parse_status=SourceFile.ParseStatus.PARSED if result.parsed else SourceFile.ParseStatus.SYNTAX_ERROR,
                error_line=result.error_line,
            )
            CodeFinding.objects.bulk_create(
                CodeFinding(
                    file=file_row,
                    rule_id=finding.rule_id,
                    line_number=finding.line_number,
                    code_snippet=finding.code_snippet,
                )
                for finding in result.findings
            )

        scan.duration_ms = round((time.perf_counter() - started) * 1000)
        scan.save(update_fields=["duration_ms"])

    # The uploaded text goes out of scope here and is never stored (NFR-4)
    return scan

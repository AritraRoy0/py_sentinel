"""The eight tables from Milestone 2B, Section 2.3."""

import uuid

from django.db import models
from django.db.models import Q

SEVERITIES = ["Critical", "High", "Medium", "Low"]


class Scan(models.Model):
    class DependencyCheck(models.TextChoices):
        COMPLETE = "complete"
        UNAVAILABLE = "unavailable"
        NOT_REQUESTED = "not_requested"

    scan_id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    created_at = models.DateTimeField(auto_now_add=True)
    dep_check_status = models.CharField(max_length=13, choices=DependencyCheck.choices)
    duration_ms = models.PositiveIntegerField()

    class Meta:
        db_table = "scan"
        constraints = [
            models.CheckConstraint(
                condition=Q(dep_check_status__in=["complete", "unavailable", "not_requested"]),
                name="scan_dep_check_status_valid",
            ),
        ]


class SourceFile(models.Model):
    class Kind(models.TextChoices):
        REQUIREMENTS = "requirements"
        PYTHON = "python"

    class ParseStatus(models.TextChoices):
        PARSED = "parsed"
        SYNTAX_ERROR = "syntax_error"

    file_id = models.BigAutoField(primary_key=True)
    scan = models.ForeignKey(Scan, on_delete=models.CASCADE, related_name="files")
    filename = models.CharField(max_length=255)
    file_kind = models.CharField(max_length=12, choices=Kind.choices)
    size_bytes = models.PositiveIntegerField()
    parse_status = models.CharField(max_length=12, choices=ParseStatus.choices)
    error_line = models.PositiveIntegerField(null=True, blank=True)

    class Meta:
        db_table = "source_file"
        constraints = [
            models.CheckConstraint(
                condition=Q(file_kind__in=["requirements", "python"]), name="source_file_kind_valid"
            ),
            models.CheckConstraint(
                condition=Q(parse_status__in=["parsed", "syntax_error"]), name="source_file_parse_status_valid"
            ),
            models.CheckConstraint(condition=Q(size_bytes__lte=512000), name="source_file_size_limit"),
        ]


class Dependency(models.Model):
    dependency_id = models.BigAutoField(primary_key=True)
    file = models.ForeignKey(SourceFile, on_delete=models.CASCADE, related_name="dependencies")
    package_name = models.CharField(max_length=255)
    version_spec = models.CharField(max_length=100, blank=True, default="")
    line_number = models.PositiveIntegerField()

    class Meta:
        db_table = "dependency"
        constraints = [
            models.UniqueConstraint(fields=["file", "line_number"], name="dependency_one_per_line"),
        ]


class Advisory(models.Model):
    advisory_id = models.CharField(max_length=64, primary_key=True)
    summary = models.TextField()
    severity = models.CharField(max_length=8, choices=[(s, s) for s in SEVERITIES + ["Unknown"]])
    details_url = models.CharField(max_length=255)
    published_at = models.DateTimeField(null=True, blank=True)
    cached_at = models.DateTimeField(auto_now=True)
    # The full OSV record, needed to work out the fixed version for any pinned version
    record = models.JSONField()

    class Meta:
        db_table = "advisory"
        constraints = [
            models.CheckConstraint(
                condition=Q(severity__in=SEVERITIES + ["Unknown"]), name="advisory_severity_valid"
            ),
        ]


class DependencyVulnerability(models.Model):
    pk = models.CompositePrimaryKey("dependency", "advisory")
    dependency = models.ForeignKey(Dependency, on_delete=models.CASCADE, related_name="vulnerabilities")
    advisory = models.ForeignKey(Advisory, on_delete=models.RESTRICT, related_name="matches")
    fixed_version = models.CharField(max_length=64, null=True, blank=True)

    class Meta:
        db_table = "dependency_vulnerability"


class Cwe(models.Model):
    cwe_id = models.CharField(max_length=10, primary_key=True)
    name = models.CharField(max_length=200)

    class Meta:
        db_table = "cwe"


class Rule(models.Model):
    rule_id = models.CharField(max_length=5, primary_key=True)
    cwe = models.ForeignKey(Cwe, on_delete=models.RESTRICT, related_name="rules")
    name = models.CharField(max_length=100)
    severity = models.CharField(max_length=8, choices=[(s, s) for s in SEVERITIES])
    what_text = models.TextField()
    why_text = models.TextField()
    fix_text = models.TextField()

    class Meta:
        db_table = "rule"
        constraints = [
            models.CheckConstraint(condition=Q(severity__in=SEVERITIES), name="rule_severity_valid"),
        ]


class CodeFinding(models.Model):
    finding_id = models.BigAutoField(primary_key=True)
    file = models.ForeignKey(SourceFile, on_delete=models.CASCADE, related_name="code_findings")
    rule = models.ForeignKey(Rule, on_delete=models.RESTRICT, related_name="findings")
    line_number = models.PositiveIntegerField()
    code_snippet = models.CharField(max_length=500)

    class Meta:
        db_table = "code_finding"

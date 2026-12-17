"""Exports the rule catalog for the front end's public rule pages (FR-16).

The rule files in scans/rules/ stay the single source of truth: the front end reads a JSON copy
written by `python manage.py export_rules`, and tests/test_rule_export.py fails if that copy is
out of date.
"""

import importlib
import json
import pkgutil
from pathlib import Path

from django.conf import settings

from . import rules as rules_package

FRONTEND_CATALOG = Path(settings.BASE_DIR).parent / "frontend" / "lib" / "rules.json"


def rule_catalog() -> list[dict]:
    entries = []
    for module_info in pkgutil.iter_modules(rules_package.__path__):
        if not module_info.name.startswith("ps"):
            continue
        rule = importlib.import_module(f"{rules_package.__name__}.{module_info.name}").RULE
        entries.append(
            {
                "rule_id": rule.rule_id,
                # ps101_eval_exec -> ps101-eval-exec, a readable address for /rules/<slug>
                "slug": module_info.name.replace("_", "-"),
                "name": rule.name,
                "cwe_id": rule.cwe_id,
                "cwe_name": rule.cwe_name,
                "severity": rule.severity,
                "what": rule.what,
                "why": rule.why,
                "fix": rule.fix,
                "example": rule.example,
                "safe_example": rule.safe_example,
                "limitations": rule.limitations,
            }
        )
    return sorted(entries, key=lambda entry: entry["rule_id"])


def catalog_json() -> str:
    return json.dumps(rule_catalog(), indent=2, ensure_ascii=False) + "\n"

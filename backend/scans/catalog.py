"""Copies the rule definitions in scans/rules/ into the CWE and RULE tables."""

from .models import Cwe, Rule
from .rules import ALL_RULES


def sync_rule_catalog() -> int:
    """Create or update one CWE row and one RULE row per rule. Returns the number of rules."""
    for rule in ALL_RULES:
        cwe, _ = Cwe.objects.update_or_create(
            cwe_id=rule.cwe_id,
            defaults={"name": rule.cwe_name},
        )
        Rule.objects.update_or_create(
            rule_id=rule.rule_id,
            defaults={
                "cwe": cwe,
                "name": rule.name,
                "severity": rule.severity,
                "what_text": rule.what,
                "why_text": rule.why,
                "fix_text": rule.fix,
            },
        )
    return len(ALL_RULES)

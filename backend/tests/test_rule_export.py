import json

import pytest

from scans.rule_export import FRONTEND_CATALOG, catalog_json, rule_catalog
from scans.rules import ALL_RULES
from tests.helpers import rule_hits


@pytest.mark.parametrize("rule", ALL_RULES, ids=lambda rule: rule.rule_id)
def test_example_triggers_its_rule(rule):
    assert rule.example, f"{rule.rule_id} needs an example for its rule page"
    assert rule.rule_id in rule_hits(rule.example)


@pytest.mark.parametrize("rule", ALL_RULES, ids=lambda rule: rule.rule_id)
def test_safe_example_triggers_no_rule(rule):
    assert rule.safe_example, f"{rule.rule_id} needs a safe example for its rule page"
    assert rule_hits(rule.safe_example) == []


def test_every_rule_states_its_limitations():
    for rule in ALL_RULES:
        assert rule.limitations, f"{rule.rule_id} needs its limitations written down"


def test_catalog_has_readable_unique_slugs():
    slugs = [entry["slug"] for entry in rule_catalog()]

    assert slugs[0] == "ps101-eval-exec"
    assert len(set(slugs)) == len(ALL_RULES)


def test_frontend_copy_is_up_to_date():
    if not FRONTEND_CATALOG.exists():
        pytest.skip("frontend/ is not checked out next to backend/")

    on_disk = json.loads(FRONTEND_CATALOG.read_text(encoding="utf-8"))

    assert on_disk == json.loads(catalog_json()), "Run: python manage.py export_rules"

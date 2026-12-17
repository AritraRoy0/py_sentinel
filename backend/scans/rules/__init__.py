"""Finds every rule module in this folder, so adding a rule never changes the scanner (NFR-11)."""

import importlib
import pkgutil

from .base import Rule


def load_rules() -> list[Rule]:
    rules = []
    for module_info in pkgutil.iter_modules(__path__):
        if module_info.name.startswith("ps"):
            module = importlib.import_module(f"{__name__}.{module_info.name}")
            rules.append(module.RULE)
    return sorted(rules, key=lambda rule: rule.rule_id)


ALL_RULES = load_rules()
RULES_BY_ID = {rule.rule_id: rule for rule in ALL_RULES}
"""Shared pieces for every rule: the Rule record and helpers for reading syntax trees."""

import ast
from collections.abc import Callable
from dataclasses import dataclass


class Context:
    """Facts about one file that rules need, worked out once before the rules run."""

    def __init__(self, tree: ast.AST):
        # Maps a name used in this file to the real dotted name it stands for,
        # e.g. "sp" -> "subprocess" or "run" -> "subprocess.run"
        self.aliases: dict[str, str] = {}

        for node in ast.walk(tree):
            if isinstance(node, ast.Import):
                # import subprocess as sp
                for alias in node.names:
                    if alias.asname:
                        self.aliases[alias.asname] = alias.name
            elif isinstance(node, ast.ImportFrom) and node.module and node.level == 0:
                # from subprocess import run   /   from subprocess import run as r
                for alias in node.names:
                    self.aliases[alias.asname or alias.name] = f"{node.module}.{alias.name}"

    def full_name(self, node: ast.AST) -> str | None:
        """Dotted name of an expression such as subprocess.run, with aliases resolved.

        Returns None for anything that is not a plain name or a chain of attributes,
        such as a call result or a subscript.
        """
        parts = []
        while isinstance(node, ast.Attribute):
            parts.append(node.attr)
            node = node.value
        if not isinstance(node, ast.Name):
            return None
        parts.append(self.aliases.get(node.id, node.id))
        return ".".join(reversed(parts))


def keyword_value(call: ast.Call, name: str) -> ast.AST | None:
    """The value passed as name=... in a call, or None if it was not passed."""
    for keyword in call.keywords:
        if keyword.arg == name:
            return keyword.value
    return None


def is_true(node: ast.AST | None) -> bool:
    """True only for the literal constant True written in the code."""
    return isinstance(node, ast.Constant) and node.value is True


@dataclass(frozen=True)
class Rule:
    rule_id: str
    name: str
    cwe_id: str
    cwe_name: str
    severity: str
    what: str
    why: str
    fix: str
    matches: Callable[[ast.AST, Context], bool]
    # Shown on the public rule pages (FR-16). tests/test_rule_examples.py proves that
    # example triggers the rule and safe_example triggers no rule at all.
    example: str = ""
    safe_example: str = ""
    limitations: str = ""
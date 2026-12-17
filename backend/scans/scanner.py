"""Procedure 5: parse one Python file into a syntax tree and apply every rule to it.

The code is only parsed, never run (NFR-3).
"""

import ast
from dataclasses import dataclass

from .rules import ALL_RULES
from .rules.base import Context

MAX_SNIPPET_LENGTH = 500


@dataclass
class CodeFinding:
    file_name: str
    line_number: int
    code_snippet: str
    rule_id: str


@dataclass
class FileScanResult:
    file_name: str
    parsed: bool
    findings: list[CodeFinding]
    error_line: int | None


def scan_python_file(file_name: str, source_text: str, rules=None) -> FileScanResult:
    rules = ALL_RULES if rules is None else rules

    try:
        tree = ast.parse(source_text, filename=file_name)
    except (SyntaxError, ValueError) as error:
        # ValueError covers text that cannot be source code at all, such as null bytes
        return FileScanResult(
            file_name=file_name,
            parsed=False,
            findings=[],
            error_line=getattr(error, "lineno", None),
        )

    context = Context(tree)
    lines = source_text.splitlines()
    findings = []

    for node in ast.walk(tree):
        for rule in rules:
            if rule.matches(node, context):
                line_number = node.lineno
                snippet = lines[line_number - 1].strip() if line_number <= len(lines) else ""
                findings.append(
                    CodeFinding(
                        file_name=file_name,
                        line_number=line_number,
                        code_snippet=snippet[:MAX_SNIPPET_LENGTH],
                        rule_id=rule.rule_id,
                    )
                )

    # ast.walk visits nodes level by level, not line by line, so put them in reading order
    findings.sort(key=lambda finding: (finding.line_number, finding.rule_id))
    return FileScanResult(file_name=file_name, parsed=True, findings=findings, error_line=None)
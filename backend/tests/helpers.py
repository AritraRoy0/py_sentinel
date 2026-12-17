import textwrap

from scans.scanner import scan_python_file


def rule_hits(source: str) -> list[str]:
    """Scan a code sample and return the IDs of the rules that matched, in line order."""
    result = scan_python_file("sample.py", textwrap.dedent(source))
    assert result.parsed, f"sample did not parse (line {result.error_line})"
    return [finding.rule_id for finding in result.findings]
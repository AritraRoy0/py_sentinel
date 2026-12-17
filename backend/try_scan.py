import sys
from pathlib import Path

from scans.rules import RULES_BY_ID
from scans.scanner import scan_python_file

path = Path(sys.argv[1] if len(sys.argv) > 1 else "samples/vulnerable_app.py")
result = scan_python_file(path.name, path.read_text(encoding="utf-8"))

if not result.parsed:
    print(f"{path.name} could not be scanned: syntax error on line {result.error_line}")
    sys.exit(1)

print(f"{path.name}: {len(result.findings)} findings")
for finding in result.findings:
    rule = RULES_BY_ID[finding.rule_id]
    print(f"  line {finding.line_number:3}  {rule.rule_id}  {rule.severity:6}  {finding.code_snippet}")

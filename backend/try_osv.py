import time

from scans.osv_client import check_dependencies
from scans.requirements_parser import parse_requirements

start = time.perf_counter()
result = check_dependencies(parse_requirements("requests==2.30.0\nflask==2.2.0\ndjango==4.2.0"))
elapsed = time.perf_counter() - start

print(f"Status: {result.status}, findings: {len(result.findings)}, time: {elapsed:.1f} s")
for f in result.findings:
    print(f"{f.dependency.name:8} {f.advisory.advisory_id:22} {f.advisory.severity:8} fix: {f.fixed_version}")
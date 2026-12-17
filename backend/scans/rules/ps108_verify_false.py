import ast

from .base import Context, Rule, keyword_value

HTTP_LIBRARIES = ("requests.", "httpx.")


def matches(node: ast.AST, context: Context) -> bool:
    if not isinstance(node, ast.Call):
        return False

    name = context.full_name(node.func)
    if name is None or not name.startswith(HTTP_LIBRARIES):
        return False

    verify = keyword_value(node, "verify")
    return isinstance(verify, ast.Constant) and verify.value is False


RULE = Rule(
    rule_id="PS108",
    name="HTTPS request with verify=False",
    cwe_id="CWE-295",
    cwe_name="Improper Certificate Validation",
    severity="High",
    what="This line turns off certificate checking for an HTTPS request (verify=False).",
    why=(
        "The certificate check is what proves you are talking to the real server. Without it, "
        "anyone on the same network can pretend to be that server and read or change the data, "
        "including passwords and tokens."
    ),
    fix=(
        "Remove verify=False. If the server uses a certificate from your own organization, pass "
        'the path to that certificate instead, for example verify="/path/to/company-ca.pem".'
    ),
    matches=matches,
    example="import requests\n\nresponse = requests.get(url, verify=False)",
    safe_example="import requests\n\nresponse = requests.get(url, timeout=10)",
    limitations=(
        "Only calls made directly on the requests or httpx modules are checked. A Session or "
        "Client object created first, as in session.get(url, verify=False), is not flagged."
    ),
)

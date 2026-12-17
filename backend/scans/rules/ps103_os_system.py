import ast

from .base import Context, Rule

SHELL_FUNCTIONS = {"os.system", "os.popen"}


def matches(node: ast.AST, context: Context) -> bool:
    return isinstance(node, ast.Call) and context.full_name(node.func) in SHELL_FUNCTIONS


RULE = Rule(
    rule_id="PS103",
    name="Call to os.system() or os.popen()",
    cwe_id="CWE-78",
    cwe_name="OS Command Injection",
    severity="High",
    what="This line runs a command through the system shell with os.system() or os.popen().",
    why=(
        "Both functions always hand the whole string to a shell. If any part of it comes from a "
        "user, they can add their own commands after characters such as ; or &&."
    ),
    fix=(
        "Use subprocess.run() with the command as a list, for example "
        'subprocess.run(["ping", "-c", "1", host]), and do not set shell=True.'
    ),
    matches=matches,
    example="import os\n\nos.system(\"nslookup \" + host)",
    safe_example="import subprocess\n\nsubprocess.run([\"nslookup\", host], check=True)",
    limitations=(
        "Every call is flagged, even when the command is fixed text with no user input, because "
        "the rule does not track where the text comes from."
    ),
)

import ast

from .base import Context, Rule, is_true, keyword_value

SUBPROCESS_FUNCTIONS = {
    "subprocess.run",
    "subprocess.call",
    "subprocess.Popen",
    "subprocess.check_call",
    "subprocess.check_output",
}


def matches(node: ast.AST, context: Context) -> bool:
    if not isinstance(node, ast.Call):
        return False
    if context.full_name(node.func) not in SUBPROCESS_FUNCTIONS:
        return False
    return is_true(keyword_value(node, "shell"))


RULE = Rule(
    rule_id="PS102",
    name="subprocess call with shell=True",
    cwe_id="CWE-78",
    cwe_name="OS Command Injection",
    severity="High",
    what="This line starts a program through the system shell (shell=True).",
    why=(
        "The shell treats characters such as ; | & and $( ) as commands. If any part of the "
        "command text comes from a user, they can add their own commands, for example to delete "
        "files or read secrets."
    ),
    fix=(
        "Remove shell=True and pass the command as a list, for example "
        'subprocess.run(["ls", "-l", folder]). Each list item is passed to the program as one '
        "argument and is never interpreted by a shell."
    ),
    matches=matches,
    example="import subprocess\n\nsubprocess.run(\"ping -c 1 \" + host, shell=True)",
    safe_example="import subprocess\n\nsubprocess.run([\"ping\", \"-c\", \"1\", host], check=True)",
    limitations=(
        "Only the literal value shell=True is flagged. If shell is set from a variable, the call "
        "is not reported."
    ),
)

import ast

from .base import Context, Rule

DANGEROUS = {"eval", "exec", "builtins.eval", "builtins.exec"}


def matches(node: ast.AST, context: Context) -> bool:
    return isinstance(node, ast.Call) and context.full_name(node.func) in DANGEROUS


RULE = Rule(
    rule_id="PS101",
    name="Call to eval() or exec()",
    cwe_id="CWE-95",
    cwe_name="Eval Injection",
    severity="High",
    what="This line runs a string as Python code with eval() or exec().",
    why=(
        "If any part of that string comes from a user, a file or a network request, an attacker "
        "can make your program run any code they like, with all of your program's permissions."
    ),
    fix=(
        "Avoid running strings as code. To read a number or a list from text, use int(), float() "
        "or json.loads(). To read a Python literal, use ast.literal_eval(), which accepts data "
        "but never runs code."
    ),
    matches=matches,
    example="from flask import request\n\nresult = eval(request.args[\"expr\"])",
    safe_example="import ast\n\nnumbers = ast.literal_eval(text)  # accepts \"[1, 2, 3]\", never runs code",
    limitations=(
        "Only direct calls to eval() and exec() are flagged. Calls made indirectly, for example "
        "through getattr(builtins, \"eval\"), are not detected."
    ),
)

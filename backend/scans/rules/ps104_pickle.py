import ast

from .base import Context, Rule

UNSAFE_LOADERS = {"pickle.load", "pickle.loads", "pickle.Unpickler"}


def matches(node: ast.AST, context: Context) -> bool:
    return isinstance(node, ast.Call) and context.full_name(node.func) in UNSAFE_LOADERS


RULE = Rule(
    rule_id="PS104",
    name="pickle.load() or pickle.loads()",
    cwe_id="CWE-502",
    cwe_name="Deserialization of Untrusted Data",
    severity="High",
    what="This line turns bytes back into Python objects with pickle.",
    why=(
        "A pickle file can tell Python to call any function while it loads, so loading a pickle "
        "from a user, an upload or the network lets whoever made it run code on your machine."
    ),
    fix=(
        "For data from outside your program, use a format that only holds data, such as JSON "
        "(json.loads). Load pickle files only if your own program created them and no one else "
        "could have changed them."
    ),
    matches=matches,
    example="import pickle\n\nobj = pickle.loads(request.data)",
    safe_example="import json\n\nobj = json.loads(request.data)",
    limitations=(
        "Only the standard pickle module is checked. Libraries that use pickle internally, such "
        "as shelve, dill or joblib, are not flagged."
    ),
)

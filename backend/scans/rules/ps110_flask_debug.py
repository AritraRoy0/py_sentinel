import ast

from .base import Context, Rule, is_true, keyword_value


def matches(node: ast.AST, context: Context) -> bool:
    return (
        isinstance(node, ast.Call)
        and isinstance(node.func, ast.Attribute)
        and node.func.attr == "run"
        and is_true(keyword_value(node, "debug"))
    )


RULE = Rule(
    rule_id="PS110",
    name="Flask app.run(debug=True)",
    cwe_id="CWE-489",
    cwe_name="Active Debug Code",
    severity="Medium",
    what="This line starts a Flask app with debug mode turned on.",
    why=(
        "Flask's debugger shows your code and settings when an error happens and includes an "
        "interactive console. If the app is reachable by other people, they may be able to use "
        "that console to run Python code on your server."
    ),
    fix=(
        "Remove debug=True from code that runs in production. For local work, turn it on only "
        'from the command line with flask run --debug, or read it from an environment variable.'
    ),
    matches=matches,
    example="app.run(debug=True)",
    safe_example="import os\n\napp.run(debug=os.environ.get(\"FLASK_DEBUG\") == \"1\")",
    limitations=(
        "Any .run(debug=True) call is flagged, so a different library with a run() method that "
        "takes debug=True would be reported as well."
    ),
)

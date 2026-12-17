import ast

from .base import Context, Rule

EXECUTE_METHODS = {"execute", "executemany", "executescript"}


def is_string_literal(node: ast.AST) -> bool:
    return isinstance(node, ast.Constant) and isinstance(node.value, str)


def concatenated_parts(node: ast.AST) -> list[ast.AST]:
    """Flatten a + b + c into [a, b, c]."""
    if isinstance(node, ast.BinOp) and isinstance(node.op, ast.Add):
        return concatenated_parts(node.left) + concatenated_parts(node.right)
    return [node]


def is_built_string(node: ast.AST) -> bool:
    """True if the text is assembled from pieces at runtime instead of written out in full."""
    # f"SELECT ... {name}"
    if isinstance(node, ast.JoinedStr):
        return any(isinstance(part, ast.FormattedValue) for part in node.values)

    # "SELECT ... '%s'" % name
    if isinstance(node, ast.BinOp) and isinstance(node.op, ast.Mod):
        return is_string_literal(node.left)

    # "SELECT ... " + name
    if isinstance(node, ast.BinOp) and isinstance(node.op, ast.Add):
        parts = concatenated_parts(node)
        has_text = any(is_string_literal(p) or isinstance(p, ast.JoinedStr) for p in parts)
        has_value = any(not is_string_literal(p) for p in parts)
        return has_text and has_value

    # "SELECT ... {}".format(name)
    if isinstance(node, ast.Call) and isinstance(node.func, ast.Attribute) and node.func.attr == "format":
        return is_string_literal(node.func.value)

    return False


def matches(node: ast.AST, context: Context) -> bool:
    if not isinstance(node, ast.Call):
        return False
    if not isinstance(node.func, ast.Attribute) or node.func.attr not in EXECUTE_METHODS:
        return False
    return bool(node.args) and is_built_string(node.args[0])


RULE = Rule(
    rule_id="PS109",
    name="SQL built from strings and passed to execute()",
    cwe_id="CWE-89",
    cwe_name="SQL Injection",
    severity="High",
    what="This line builds an SQL statement by inserting values into the text and then runs it.",
    why=(
        "If a value comes from a user, they can type SQL instead of data, for example "
        "' OR '1'='1, and read, change or delete anything in the database."
    ),
    fix=(
        "Use a parameterized query: put placeholders in the SQL and pass the values separately, "
        'for example cursor.execute("SELECT * FROM users WHERE name = %s", (name,)). '
        "The database driver then treats the values as data, never as SQL. "
        "(sqlite3 uses ? as the placeholder instead of %s.)"
    ),
    matches=matches,
    example="cursor.execute(f\"SELECT * FROM users WHERE name = '{name}'\")",
    safe_example="cursor.execute(\"SELECT * FROM users WHERE name = %s\", (name,))",
    limitations=(
        "The query must be built inside the execute() call. A query built on an earlier line and "
        "passed in as a variable is not detected, because that needs data-flow analysis."
    ),
)

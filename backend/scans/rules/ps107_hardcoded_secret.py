import ast

from .base import Context, Rule

SECRET_WORDS = ("password", "passwd", "pwd", "secret", "api_key", "apikey", "token", "access_key", "private_key")

# Names that mention a secret but hold something else, such as TOKEN_URL
NOT_SECRET_SUFFIXES = ("_url", "_uri", "_path", "_file", "_name", "_type", "_field", "_header", "_env", "_var")


def looks_like_secret_name(name: str) -> bool:
    name = name.lower()
    if name.endswith(NOT_SECRET_SUFFIXES):
        return False
    return any(word in name for word in SECRET_WORDS)


def is_non_empty_string(node: ast.AST | None) -> bool:
    return isinstance(node, ast.Constant) and isinstance(node.value, str) and node.value != ""


def target_name(target: ast.AST) -> str | None:
    if isinstance(target, ast.Name):
        return target.id  # password = "..."
    if isinstance(target, ast.Attribute):
        return target.attr  # self.password = "..."
    return None


def matches(node: ast.AST, context: Context) -> bool:
    # password = "hunter2"   /   API_KEY: str = "abc123"
    if isinstance(node, (ast.Assign, ast.AnnAssign)) and is_non_empty_string(node.value):
        targets = node.targets if isinstance(node, ast.Assign) else [node.target]
        for target in targets:
            name = target_name(target)
            if name is not None and looks_like_secret_name(name):
                return True
        return False

    # connect(user="admin", password="hunter2")
    if isinstance(node, ast.keyword) and node.arg is not None:
        return looks_like_secret_name(node.arg) and is_non_empty_string(node.value)

    return False


RULE = Rule(
    rule_id="PS107",
    name="Hard-coded password, key or token",
    cwe_id="CWE-798",
    cwe_name="Use of Hard-coded Credentials",
    severity="High",
    what="A password, secret key, API key or token is written directly in the code.",
    why=(
        "Anyone who can read the code, including everyone with access to the repository and its "
        "history, can read the secret and use it. Removing it later does not help, because old "
        "commits still contain it."
    ),
    fix=(
        "Read the value from an environment variable, for example "
        'os.environ["API_KEY"], and keep it in a .env file that is listed in .gitignore. '
        "If this secret was ever committed, treat it as leaked and replace it."
    ),
    matches=matches,
    example="API_KEY = \"sk-live-1234567890abcdef\"",
    safe_example="import os\n\nAPI_KEY = os.environ[\"API_KEY\"]",
    limitations=(
        "Only text values assigned to names that look like secrets (password, token, api_key and "
        "similar) are found. A secret stored under an unrelated name, or built from several "
        "pieces, is missed."
    ),
)

import ast

from .base import Context, Rule, keyword_value

LOAD_FUNCTIONS = {"yaml.load", "yaml.load_all"}
ALWAYS_UNSAFE = {"yaml.unsafe_load", "yaml.unsafe_load_all"}
SAFE_LOADERS = {"yaml.SafeLoader", "yaml.CSafeLoader", "yaml.BaseLoader", "yaml.CBaseLoader"}


def matches(node: ast.AST, context: Context) -> bool:
    if not isinstance(node, ast.Call):
        return False

    name = context.full_name(node.func)
    if name in ALWAYS_UNSAFE:
        return True
    if name not in LOAD_FUNCTIONS:
        return False

    # The loader can be passed as Loader=... or as the second positional argument
    loader = keyword_value(node, "Loader")
    if loader is None and len(node.args) > 1:
        loader = node.args[1]

    return loader is None or context.full_name(loader) not in SAFE_LOADERS


RULE = Rule(
    rule_id="PS105",
    name="yaml.load() without a safe loader",
    cwe_id="CWE-502",
    cwe_name="Deserialization of Untrusted Data",
    severity="High",
    what="This line reads YAML with a loader that can create any Python object.",
    why=(
        "YAML tags such as !!python/object can make the full loader build objects and call "
        "functions, so a YAML file from a user can run code on your machine."
    ),
    fix=(
        "Use yaml.safe_load(text), or pass Loader=yaml.SafeLoader. The safe loader only builds "
        "plain data: strings, numbers, lists and dictionaries."
    ),
    matches=matches,
    example="import yaml\n\nconfig = yaml.load(text, Loader=yaml.Loader)",
    safe_example="import yaml\n\nconfig = yaml.safe_load(text)",
    limitations=(
        "A custom loader class that is safe is still flagged, because only PyYAML's own safe "
        "loaders are on the allowlist."
    ),
)

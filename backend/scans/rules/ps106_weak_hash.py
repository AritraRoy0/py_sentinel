import ast

from .base import Context, Rule, keyword_value

WEAK_FUNCTIONS = {"hashlib.md5", "hashlib.sha1"}
WEAK_NAMES = {"md5", "sha1"}


def matches(node: ast.AST, context: Context) -> bool:
    if not isinstance(node, ast.Call):
        return False

    name = context.full_name(node.func)
    if name in WEAK_FUNCTIONS:
        weak = True
    elif name == "hashlib.new" and node.args:
        first = node.args[0]
        weak = isinstance(first, ast.Constant) and str(first.value).lower() in WEAK_NAMES
    else:
        return False

    # usedforsecurity=False says the hash is only a checksum, not protection
    used_for_security = keyword_value(node, "usedforsecurity")
    if isinstance(used_for_security, ast.Constant) and used_for_security.value is False:
        return False

    return weak


RULE = Rule(
    rule_id="PS106",
    name="hashlib.md5() or hashlib.sha1()",
    cwe_id="CWE-327",
    cwe_name="Use of a Broken or Risky Cryptographic Algorithm",
    severity="Medium",
    what="This line uses MD5 or SHA-1, hash functions that are no longer considered secure.",
    why=(
        "Attackers can create two different inputs with the same MD5 or SHA-1 hash, and they can "
        "guess passwords hashed this way very quickly, so these hashes do not protect passwords, "
        "signatures or tokens."
    ),
    fix=(
        "For passwords, use a password hashing function such as hashlib.scrypt() or a library "
        "like argon2-cffi or bcrypt. For other security uses, use hashlib.sha256(). If you only "
        "need a checksum, write hashlib.md5(data, usedforsecurity=False) to say so."
    ),
    matches=matches,
    example="import hashlib\n\ndigest = hashlib.md5(password.encode()).hexdigest()",
    safe_example="import hashlib\nimport os\n\nsalt = os.urandom(16)\nkey = hashlib.scrypt(password.encode(), salt=salt, n=2**14, r=8, p=1)",
    limitations=(
        "MD5 and SHA-1 used only as checksums are flagged too, unless the call says so with "
        "usedforsecurity=False."
    ),
)

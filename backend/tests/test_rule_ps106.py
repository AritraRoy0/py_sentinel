import pytest

from tests.helpers import rule_hits


@pytest.mark.parametrize(
    "source",
    [
        "import hashlib\nhashlib.md5(password.encode()).hexdigest()",
        "import hashlib\nhashlib.sha1(data)",
        "import hashlib\nhashlib.new('md5', data)",
        "import hashlib\nhashlib.new('SHA1')",
        "from hashlib import md5\nmd5(data)",
    ],
)
def test_flags_weak_hashes(source):
    assert "PS106" in rule_hits(source)


@pytest.mark.parametrize(
    "source",
    [
        "import hashlib\nhashlib.sha256(data)",
        "import hashlib\nhashlib.new('sha256', data)",
        "import hashlib\nhashlib.md5(data, usedforsecurity=False)",
        "md5(data)",
    ],
)
def test_ignores_safe_code(source):
    assert "PS106" not in rule_hits(source)

import pytest

from tests.helpers import rule_hits


@pytest.mark.parametrize(
    "source",
    [
        'password = "hunter2"',
        'DB_PASSWORD = "s3cret!"',
        'SECRET_KEY = "django-insecure-abc123"',
        'api_key: str = "sk-live-123"',
        'self.token = "ghp_abcdef"',
        'conn = connect(user="admin", password="hunter2")',
    ],
)
def test_flags_hardcoded_secrets(source):
    assert "PS107" in rule_hits(source)


@pytest.mark.parametrize(
    "source",
    [
        'import os\npassword = os.environ["DB_PASSWORD"]',
        'password = ""',
        'TOKEN_URL = "https://example.com/oauth/token"',
        'PASSWORD_FIELD = "password"',
        'username = "admin"',
        "conn = connect(password=os.environ['DB_PASSWORD'])",
        "max_tokens = 100",
    ],
)
def test_ignores_safe_code(source):
    assert "PS107" not in rule_hits(source)

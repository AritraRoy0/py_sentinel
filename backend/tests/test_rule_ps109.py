import pytest

from tests.helpers import rule_hits


@pytest.mark.parametrize(
    "source",
    [
        "cursor.execute(\"SELECT * FROM users WHERE name = '\" + name + \"'\")",
        "cursor.execute(f\"SELECT * FROM users WHERE id = {user_id}\")",
        "cursor.execute(\"SELECT * FROM users WHERE name = '%s'\" % name)",
        "cursor.execute(\"DELETE FROM posts WHERE id = {}\".format(post_id))",
        "conn.executemany(\"INSERT INTO t VALUES (\" + values + \")\", rows)",
        "db.execute(\"SELECT * FROM \" + \"users WHERE id = \" + user_id)",
    ],
)
def test_flags_sql_built_from_strings(source):
    assert "PS109" in rule_hits(source)


@pytest.mark.parametrize(
    "source",
    [
        'cursor.execute("SELECT * FROM users WHERE name = %s", (name,))',
        'cursor.execute("SELECT * FROM users WHERE name = ?", (name,))',
        'cursor.execute("SELECT * FROM " + "users")',
        'cursor.execute(f"SELECT * FROM users")',
        "cursor.execute(query)",
        'text = "Hello " + name',
    ],
)
def test_ignores_safe_code(source):
    assert "PS109" not in rule_hits(source)

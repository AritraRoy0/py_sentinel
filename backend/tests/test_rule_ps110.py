import pytest

from tests.helpers import rule_hits


@pytest.mark.parametrize(
    "source",
    [
        "app.run(debug=True)",
        "app.run(host='0.0.0.0', port=5000, debug=True)",
    ],
)
def test_flags_debug_mode(source):
    assert "PS110" in rule_hits(source)


@pytest.mark.parametrize(
    "source",
    [
        "app.run()",
        "app.run(debug=False)",
        "import os\napp.run(debug=os.environ.get('FLASK_DEBUG') == '1')",
    ],
)
def test_ignores_safe_code(source):
    assert "PS110" not in rule_hits(source)

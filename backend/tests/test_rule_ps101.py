import pytest

from tests.helpers import rule_hits


@pytest.mark.parametrize(
    "source",
    [
        "eval(user_input)",
        "exec(code)",
        "result = eval(request.args['x'])",
        "import builtins\nbuiltins.eval(text)",
    ],
)
def test_flags_eval_and_exec(source):
    assert rule_hits(source) == ["PS101"]


@pytest.mark.parametrize(
    "source",
    [
        "import ast\nast.literal_eval(text)",
        "evaluate(x)",
        "model.eval()",
        "json.loads(text)",
    ],
)
def test_ignores_safe_code(source):
    assert "PS101" not in rule_hits(source)
import pytest

from tests.helpers import rule_hits


@pytest.mark.parametrize(
    "source",
    [
        "import os\nos.system('ping ' + host)",
        "import os\nos.popen(cmd).read()",
        "from os import system\nsystem(cmd)",
    ],
)
def test_flags_os_shell_functions(source):
    assert "PS103" in rule_hits(source)


@pytest.mark.parametrize(
    "source",
    [
        "import subprocess\nsubprocess.run(['ping', '-c', '1', host])",
        "import os\nos.path.join(a, b)",
        "system(cmd)",
    ],
)
def test_ignores_safe_code(source):
    assert "PS103" not in rule_hits(source)

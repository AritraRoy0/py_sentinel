import pytest

from tests.helpers import rule_hits


@pytest.mark.parametrize(
    "source",
    [
        "import subprocess\nsubprocess.run(cmd, shell=True)",
        "import subprocess\nsubprocess.Popen('ls ' + folder, shell=True)",
        "import subprocess\nsubprocess.check_output(cmd, shell=True, text=True)",
        "import subprocess as sp\nsp.call(cmd, shell=True)",
        "from subprocess import run\nrun(cmd, shell=True)",
        "from subprocess import run as r\nr(cmd, shell=True)",
    ],
)
def test_flags_shell_true(source):
    assert rule_hits(source) == ["PS102"]


@pytest.mark.parametrize(
    "source",
    [
        "import subprocess\nsubprocess.run(['ls', '-l', folder])",
        "import subprocess\nsubprocess.run(cmd, shell=False)",
        "import subprocess\nsubprocess.run(cmd)",
        "run(cmd, shell=True)",
        "other.run(cmd, shell=True)",
    ],
)
def test_ignores_safe_code(source):
    assert "PS102" not in rule_hits(source)
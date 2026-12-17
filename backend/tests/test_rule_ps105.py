import pytest

from tests.helpers import rule_hits


@pytest.mark.parametrize(
    "source",
    [
        "import yaml\nyaml.load(text)",
        "import yaml\nyaml.load(text, Loader=yaml.Loader)",
        "import yaml\nyaml.load(text, Loader=yaml.FullLoader)",
        "import yaml\nyaml.load(text, yaml.UnsafeLoader)",
        "import yaml\nyaml.unsafe_load(text)",
        "from yaml import load\nload(text)",
    ],
)
def test_flags_unsafe_yaml_loading(source):
    assert "PS105" in rule_hits(source)


@pytest.mark.parametrize(
    "source",
    [
        "import yaml\nyaml.safe_load(text)",
        "import yaml\nyaml.load(text, Loader=yaml.SafeLoader)",
        "import yaml\nyaml.load(text, yaml.CSafeLoader)",
        "from yaml import SafeLoader, load\nload(text, Loader=SafeLoader)",
        "import yaml\nyaml.dump(data)",
    ],
)
def test_ignores_safe_code(source):
    assert "PS105" not in rule_hits(source)

import pytest

from tests.helpers import rule_hits


@pytest.mark.parametrize(
    "source",
    [
        "import pickle\ndata = pickle.loads(body)",
        "import pickle\nwith open(path, 'rb') as f:\n    obj = pickle.load(f)",
        "from pickle import loads\nloads(body)",
        "import pickle as pk\npk.Unpickler(f).load()",
    ],
)
def test_flags_pickle_loading(source):
    assert "PS104" in rule_hits(source)


@pytest.mark.parametrize(
    "source",
    [
        "import pickle\nblob = pickle.dumps(obj)",
        "import json\ndata = json.loads(body)",
        "cache.load(key)",
    ],
)
def test_ignores_safe_code(source):
    assert "PS104" not in rule_hits(source)

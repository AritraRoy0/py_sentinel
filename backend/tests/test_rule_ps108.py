import pytest

from tests.helpers import rule_hits


@pytest.mark.parametrize(
    "source",
    [
        "import requests\nrequests.get(url, verify=False)",
        "import requests\nrequests.post(url, json=data, verify=False)",
        "import requests\nrequests.request('GET', url, verify=False)",
        "import httpx\nhttpx.get(url, verify=False)",
        "import requests as r\nr.get(url, verify=False)",
    ],
)
def test_flags_disabled_verification(source):
    assert "PS108" in rule_hits(source)


@pytest.mark.parametrize(
    "source",
    [
        "import requests\nrequests.get(url)",
        "import requests\nrequests.get(url, verify=True)",
        "import requests\nrequests.get(url, verify='/etc/company-ca.pem')",
        "client.get(url, verify=False)",
    ],
)
def test_ignores_safe_code(source):
    assert "PS108" not in rule_hits(source)

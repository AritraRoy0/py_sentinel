from pathlib import Path

import pytest

from scans.requirements_parser import Dependency, normalize_name, parse_requirements


def test_pinned_package():
    deps = parse_requirements("requests==2.31.0")

    assert deps == [
        Dependency(name="requests", version_spec="==2.31.0", pinned_version="2.31.0", line_number=1)
    ]


@pytest.mark.parametrize(
    "line",
    ["requests>=2.0", "requests>=2.0,<3", "requests==2.*", "requests"],
)
def test_unpinned_packages_have_no_pinned_version(line):
    deps = parse_requirements(line)

    assert deps[0].name == "requests"
    assert deps[0].pinned_version is None


def test_skips_comments_blank_lines_and_options():
    text = "\n".join(
        [
            "# a full-line comment",
            "",
            "-r base.txt",
            "--index-url https://example.com/simple",
            "flask==3.0.0  # an inline comment",
        ]
    )

    deps = parse_requirements(text)

    assert len(deps) == 1
    assert deps[0].name == "flask"
    assert deps[0].pinned_version == "3.0.0"
    assert deps[0].line_number == 5


def test_removes_extras_and_environment_markers():
    deps = parse_requirements('requests[security]==2.31.0 ; python_version >= "3.8"')

    assert deps[0].name == "requests"
    assert deps[0].version_spec == "==2.31.0"
    assert deps[0].pinned_version == "2.31.0"


def test_spaces_around_operator():
    deps = parse_requirements("Django == 5.2.20")

    assert deps[0].version_spec == "==5.2.20"
    assert deps[0].pinned_version == "5.2.20"


@pytest.mark.parametrize(
    ("raw", "expected"),
    [("Django", "django"), ("zope.interface", "zope-interface"), ("my__weird-._name", "my-weird-name")],
)
def test_normalize_name(raw, expected):
    assert normalize_name(raw) == expected


def test_ignores_byte_order_mark_from_windows():
    deps = parse_requirements("\ufeffnumpy==1.26.4\r\nscipy==1.11.0\r\n")

    assert [d.name for d in deps] == ["numpy", "scipy"]
    assert deps[1].line_number == 2


def test_parses_own_requirements_file():
    requirements_file = Path(__file__).resolve().parent.parent / "requirements.txt"
    deps = parse_requirements(requirements_file.read_text(encoding="utf-8"))

    names = [d.name for d in deps]
    assert "django" in names
    assert all(d.pinned_version is not None for d in deps)
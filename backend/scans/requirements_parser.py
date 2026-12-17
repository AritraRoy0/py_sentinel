"""Procedure 3: turn the text of a requirements.txt file into a list of dependencies."""

import re
from dataclasses import dataclass

# A "#" at the start of a line, or after a space, starts a comment
COMMENT = re.compile(r"(^|\s)#.*$")

# A package name: starts with a letter or digit, then letters, digits, ".", "-" or "_"
NAME = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._-]*")

# Extras such as [security] right after the name
EXTRAS = re.compile(r"^\s*\[[^\]]*\]")


@dataclass
class Dependency:
    name: str
    version_spec: str
    pinned_version: str | None
    line_number: int


def normalize_name(name: str) -> str:
    """Lowercase the name and turn each run of "-", "_" or "." into one "-"."""
    return re.sub(r"[-_.]+", "-", name).lower()


def pinned_version_from_spec(version_spec: str) -> str | None:
    """The exact version in a spec such as "==2.31.0", or None if the spec allows several versions."""
    if version_spec.startswith("==") and "," not in version_spec and "*" not in version_spec:
        return version_spec[2:]
    return None


def parse_requirements(text: str) -> list[Dependency]:
    dependencies = []

    # A file saved on Windows may start with an invisible byte-order mark
    text = text.removeprefix("\ufeff")

    for line_number, line in enumerate(text.splitlines(), start=1):
        line = COMMENT.sub("", line).strip()

        # Skip blank lines and option lines such as -r other.txt or --index-url
        if not line or line.startswith("-"):
            continue

        # Drop an environment marker such as ; python_version < "3.10"
        line = line.split(";", 1)[0]

        match = NAME.match(line)
        if match is None:
            continue
        rest = line[match.end():]
        rest = EXTRAS.sub("", rest)

        version_spec = rest.replace(" ", "")

        dependencies.append(
            Dependency(
                name=normalize_name(match.group()),
                version_spec=version_spec,
                pinned_version=pinned_version_from_spec(version_spec),
                line_number=line_number,
            )
        )

    return dependencies
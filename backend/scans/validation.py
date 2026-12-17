"""Procedure 2: check an upload before anything else touches it (FR-1, FR-2)."""

import codecs
from dataclasses import dataclass

MAX_PYTHON_FILES = 24
MAX_FILE_BYTES = 500 * 1024          # 500 KB
MAX_TOTAL_BYTES = 4 * 1024 * 1024    # 4 MB
REQUIREMENTS_NAME = "requirements.txt"


@dataclass
class UploadError:
    file_name: str | None  # None when the problem is with the upload as a whole
    message: str


@dataclass
class TextFile:
    name: str
    size: int
    text: str


def clean_name(raw_name: str) -> str:
    """Keep only the file name, dropping any folder path a client might send."""
    return raw_name.replace("\\", "/").rsplit("/", 1)[-1]


def decode_text(data: bytes) -> str | None:
    """Return the file as text, or None if it is not a text file."""
    if data.startswith((codecs.BOM_UTF16_LE, codecs.BOM_UTF16_BE)):
        encoding = "utf-16"       # saved by Windows PowerShell's > redirect
    else:
        encoding = "utf-8-sig"    # UTF-8, with or without a byte-order mark
    try:
        text = data.decode(encoding)
    except UnicodeDecodeError:
        return None
    if "\x00" in text:
        return None
    return text


def validate_upload(uploads) -> tuple[list[UploadError], list[TextFile]]:
    """Check every rule in FR-2. Returns (errors, files); files is only usable if errors is empty."""
    errors = []
    files = []

    if not uploads:
        return [UploadError(None, "Choose at least one file to scan.")], []

    names = [clean_name(upload.name) for upload in uploads]
    if names.count(REQUIREMENTS_NAME) > 1:
        errors.append(UploadError(None, "Upload only one requirements.txt."))
    if sum(name.endswith(".py") for name in names) > MAX_PYTHON_FILES:
        errors.append(UploadError(None, f"Upload at most {MAX_PYTHON_FILES} .py files."))

    total_size = 0
    for upload, name in zip(uploads, names):
        total_size += upload.size

        if name != REQUIREMENTS_NAME and not name.endswith(".py"):
            errors.append(UploadError(name, f"{name} is not a .py or requirements.txt file. Remove it to continue."))
            continue
        if upload.size > MAX_FILE_BYTES:
            errors.append(UploadError(name, f"{name} is larger than 500 KB. Remove it to continue."))
            continue

        text = decode_text(upload.read())
        if text is None:
            errors.append(UploadError(name, f"{name} is not a text file. Remove it to continue."))
            continue

        files.append(TextFile(name=name, size=upload.size, text=text))

    if total_size > MAX_TOTAL_BYTES:
        errors.append(UploadError(None, "The upload is larger than 4 MB in total. Remove some files to continue."))

    return errors, files

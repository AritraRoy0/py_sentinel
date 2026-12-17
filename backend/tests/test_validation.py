import codecs

from django.core.files.uploadedfile import SimpleUploadedFile

from scans.validation import MAX_FILE_BYTES, decode_text, validate_upload


def upload(name, content=b"x = 1\n"):
    return SimpleUploadedFile(name, content)


def messages(errors):
    return [error.message for error in errors]


def test_accepts_requirements_and_python_files():
    errors, files = validate_upload([upload("requirements.txt", b"flask==3.0.0\n"), upload("app.py")])

    assert errors == []
    assert [f.name for f in files] == ["requirements.txt", "app.py"]
    assert files[0].text == "flask==3.0.0\n"


def test_no_files():
    errors, _ = validate_upload([])

    assert messages(errors) == ["Choose at least one file to scan."]


def test_wrong_file_type_names_the_file():
    errors, _ = validate_upload([upload("notes.docx"), upload("app.py")])

    assert errors[0].file_name == "notes.docx"
    assert errors[0].message == "notes.docx is not a .py or requirements.txt file. Remove it to continue."


def test_file_too_large():
    errors, _ = validate_upload([upload("data.py", b"#" * (MAX_FILE_BYTES + 1))])

    assert messages(errors) == ["data.py is larger than 500 KB. Remove it to continue."]


def test_two_requirements_files():
    errors, _ = validate_upload([upload("requirements.txt"), upload("requirements.txt")])

    assert "Upload only one requirements.txt." in messages(errors)


def test_too_many_python_files():
    errors, _ = validate_upload([upload(f"f{n}.py") for n in range(25)])

    assert "Upload at most 24 .py files." in messages(errors)


def test_total_size_limit():
    big = b"#" * (MAX_FILE_BYTES - 10)
    errors, _ = validate_upload([upload(f"f{n}.py", big) for n in range(9)])

    assert "The upload is larger than 4 MB in total. Remove some files to continue." in messages(errors)


def test_binary_file_is_rejected():
    errors, _ = validate_upload([upload("image.py", b"\x89PNG\r\n\x1a\n\x00\x00")])

    assert messages(errors) == ["image.py is not a text file. Remove it to continue."]


def test_folder_path_is_removed_from_name():
    _, files = validate_upload([upload("C:\\Users\\me\\project\\app.py")])

    assert files[0].name == "app.py"


def test_decodes_windows_encodings():
    assert decode_text(codecs.BOM_UTF8 + b"flask==3.0.0") == "flask==3.0.0"
    assert decode_text("flask==3.0.0".encode("utf-16")) == "flask==3.0.0"

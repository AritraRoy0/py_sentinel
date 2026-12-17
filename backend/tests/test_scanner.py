from scans.rules import ALL_RULES, RULES_BY_ID
from scans.scanner import scan_python_file


def test_rules_are_loaded_in_order():
    ids = [rule.rule_id for rule in ALL_RULES]

    assert ids == sorted(ids)
    assert "PS101" in RULES_BY_ID


def test_every_rule_has_complete_explanation():
    for rule in ALL_RULES:
        assert rule.severity in {"Critical", "High", "Medium", "Low"}
        assert rule.cwe_id.startswith("CWE-")
        assert rule.what and rule.why and rule.fix


def test_finding_records_file_line_and_code():
    source = "x = 1\nresult = eval(user_input)\n"

    result = scan_python_file("app.py", source)

    assert result.parsed
    finding = result.findings[0]
    assert finding.file_name == "app.py"
    assert finding.line_number == 2
    assert finding.code_snippet == "result = eval(user_input)"
    assert finding.rule_id == "PS101"


def test_syntax_error_marks_file_not_scanned():
    source = "def broken(:\n    pass\n"

    result = scan_python_file("old_script.py", source)

    assert result.parsed is False
    assert result.error_line == 1
    assert result.findings == []


def test_null_bytes_mark_file_not_scanned():
    result = scan_python_file("binary.py", "x = 1\x00\n")

    assert result.parsed is False


def test_uploaded_code_is_never_run(tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    source = 'open("ran.txt", "w").write("this code was executed")\n'

    scan_python_file("trap.py", source)

    assert not (tmp_path / "ran.txt").exists()


def test_findings_are_in_line_order():
    source = "def f():\n    exec(a)\n\neval(b)\n"

    result = scan_python_file("app.py", source)

    assert [f.line_number for f in result.findings] == [2, 4]
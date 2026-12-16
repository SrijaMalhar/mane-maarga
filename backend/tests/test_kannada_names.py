import json
from pathlib import Path

import pytest

from app.document_ai import compare_case, extract_fields
from app.kannada import compare_names, romanize

FIXTURE = json.loads((Path(__file__).parent / "fixtures" / "kannada_names.json").read_text(encoding="utf-8"))


@pytest.mark.parametrize("kannada,latin", FIXTURE["romanize"])
def test_kannada_script_reads_as_a_record_would_spell_it(kannada, latin):
    assert romanize(kannada) == latin


@pytest.mark.parametrize("document,case,status", FIXTURE["compare"])
def test_names_compare_by_sound_across_scripts(document, case, status):
    assert compare_names(document, case)["status"] == status


def test_a_kannada_land_record_is_read_and_matched_to_an_english_case():
    text = "ಪಹಣಿ\nಖಾತೆದಾರರ ಹೆಸರು: ಲಕ್ಷ್ಮಮ್ಮ\nಗ್ರಾಮ: ಹೊಸಹಳ್ಳಿ\nತಾಲ್ಲೂಕು: ಮಾಗಡಿ\nಸರ್ವೆ ನಂ: ೪೫/೨\n"
    doc_type, fields = extract_fields(text)
    assert doc_type == "land_record"
    assert fields == {"survey_number": "45/2", "village": "ಹೊಸಹಳ್ಳಿ", "taluk": "ಮಾಗಡಿ", "beneficiary_name": "ಲಕ್ಷ್ಮಮ್ಮ"}
    checks = {
        c["field"]: c
        for c in compare_case(fields, {"beneficiary_name": "Laxmamma", "village": "Hosahalli", "taluk": "Magadi"})
    }
    assert {k: c["status"] for k, c in checks.items()} == {
        "beneficiary_name": "match",
        "village": "match",
        "taluk": "match",
    }
    assert checks["beneficiary_name"]["reading"] == "Lakshmamma"


def test_a_different_person_is_still_a_mismatch_needing_review():
    checks = compare_case({"beneficiary_name": "ಶಿವಮ್ಮ"}, {"beneficiary_name": "Lakshmamma"})
    assert checks[0]["status"] == "mismatch" and checks[0]["severity"] == "review"


def test_a_name_spelled_differently_is_flagged_for_a_person_not_passed():
    checks = compare_case(
        {"beneficiary_name": "ಕೆ. ನಾಗರಾಜ್", "village": "ಕುದೂರು"}, {"beneficiary_name": "Nagaraju K", "village": "Kudur"}
    )
    by = {c["field"]: c for c in checks}
    assert by["beneficiary_name"]["status"] == "likely_match" and by["beneficiary_name"]["severity"] == "review"
    assert by["beneficiary_name"]["reading"] == "K. Nagaraj"
    assert by["village"]["status"] == "match"  # ಕುದೂರು is Kudur: the -uru ending is written -ur in English

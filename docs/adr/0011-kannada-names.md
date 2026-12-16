# ADR 0011 — Compare names by sound, across Kannada and English

**Status:** accepted · 16 Dec 2026

## Context
Karnataka land records (RTC, Pahani) are written in Kannada script; case files are typed in English. The document check compared text exactly, so ಲಕ್ಷ್ಮಮ್ಮ against Lakshmamma, or Laxmamma against Lakshmamma, was a mismatch. On MaargaDocBench every same-person spelling variant was flagged (false-alarm rate 1.000), which teaches reviewers to ignore the red pen.

## Decision
`backend/app/kannada.py` (and `frontend/src/lib/kannada.ts`, the same algorithm):

1. **Reads Kannada script into Latin letters** the way an English record would usually spell it (ನಾಗರಾಜು → Nagaraju), including initials written out as letter names (ಕೆ. → K.) and Kannada digits in survey numbers.
2. **Reduces both sides to a sound key**: aspirates and sibilants folded (sh/s, th/t), long vowels shortened, x = ks, w = v, ow = au, -aiah = -ayya, doubled letters collapsed, and Kannada place endings written the English way (ಊರು -uru as -ur, ಪಟ್ಟಣ -pattana as -patna). Words are compared in any order, with spaces ignored (Hosa Halli = Hosahalli).
3. **Says one of three things:** *match* (same key), *likely the same* (an initial on one side is a word on the other, or keys within 80% edit similarity), or *mismatch*. A likely match is marked on the desk and still needs a person; the document is "review required" either way.

The extractor also reads Kannada field labels (ಖಾತೆದಾರರ ಹೆಸರು, ಗ್ರಾಮ, ತಾಲ್ಲೂಕು, ಸರ್ವೆ ನಂ). Both implementations are tested against one list of cases, `backend/tests/fixtures/kannada_names.json`.

## Results (MaargaDocBench, 500 documents, seed 7)
| | Exact | By sound |
|---|---:|---:|
| Mismatch recall | 1.000 | 1.000 |
| Mismatch precision | 0.648 | 0.763 |
| Variants sent to a person | 1.000 | 0.571 |
| Variants called an outright mismatch | 1.000 | 0.000 |
| Kannada-script records, same entity called different | — | 0.000 |
| Kannada-script records, fields read exactly | — | 1.000 |

## Alternatives considered
- **A transliteration library (indic-transliteration, aksharamukha).** Produces scholarly spellings (Lakṣmamma) that still need the folding step; the table here is small enough to read and test.
- **Soundex or Metaphone.** Built for English surnames; they drop vowels that distinguish Kannada names (Shivamma, Shamanna).
- **Passing likely matches automatically.** Two villages can share most of a name; a person confirms.

## Consequences
- Names written very differently (a nickname, a father's name in place of an initial) are still mismatches.
- The benchmark's variants are typed; real scanned Kannada will add OCR errors the matcher was not tuned for.

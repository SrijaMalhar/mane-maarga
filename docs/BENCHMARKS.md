# Benchmarks

Two kinds of numbers: how well the document checks work (MaargaDocBench), and how fast the rules engine answers. Both are reproducible with the commands below.

## Hardware and software

Measured on 30 Nov 2026 on a 2-vCPU Intel Xeon @ 2.30 GHz cloud machine with 7 GB of RAM, Linux, Python 3.13, FastAPI 0.165 and SQLite. No GPU is used anywhere. Expect similar or better numbers on a recent laptop.

## MaargaDocBench v0: document checks

**What it tests.** The generator writes Karnataka land records (RTC) and PMAY-G sanction orders with known values, then plants problems: OCR noise, missing fields, spelling variants of the same person or place, and true mismatches. The real extractor and case comparison (`backend/app/document_ai.py`) read every document and are scored against the planted truth. All names are invented. The same seed always produces the same documents and the same scores.

**Run it.**

```bash
make eval                                                              # 500 documents, seed 7, JSON to backend/benchmarks/results/
python backend/benchmarks/maargadocbench_v0.py --n 2000 --seed 1       # a larger, different set
python backend/benchmarks/maargadocbench_v0.py --via-pdf               # round-trip every document through a PDF first
```

**Results.**

| Set | Documents | Field F1 | Mismatch recall | Mismatch precision | Variants sent to a person | Variants called a mismatch |
|---|---:|---:|---:|---:|---:|---:|
| seed 7 (CI) | 500 | **0.994** | **1.000** | 0.763 | 0.571 | **0.000** |
| seed 1 | 2,000 | 0.994 | 1.000 | 0.766 | 0.597 | 0.000 |
| seed 7, via PDF | 500 | 0.994 | 1.000 | 0.763 | 0.571 | 0.000 |

**Kannada-script land records.** The same land record printed in Kannada (ಖಾತೆದಾರರ ಹೆಸರು, ಗ್ರಾಮ, ತಾಲ್ಲೂಕು, ಸರ್ವೆ ನಂ with Kannada digits; initials written out, as in ಕೆ. ನಾಗರಾಜು), compared with the English case file. Half the records name a different person, village or taluk.

| Set | Records | Fields read exactly | Mismatch recall | Same entity called different | Same entity sent to a person |
|---|---:|---:|---:|---:|---:|
| seed 7 | 250 | **1.000** | **1.000** | **0.000** | 0.000 |
| seed 1 | 1,000 | 1.000 | 1.000 | 0.000 | 0.000 |

Building this track found two gaps in the matcher, both fixed: ತಿಮ್ಮಯ್ಯ (Timmayya) was called a different person from Thimmaiah, and place endings written differently in English (ಕುದೂರು as Kudur, ಚನ್ನಪಟ್ಟಣ as Channapatna) went to a person every time. These are typed records with standard spellings; scans will add OCR errors this does not measure.

Before names were compared by sound ([ADR 0011](adr/0011-kannada-names.md)), precision was 0.648 and every variant was called a mismatch (1.000).

Targets: field F1 ≥ 0.90 and mismatch recall ≥ 0.90. Both hold on every set. Scores were identical across five repeated runs of each set, as they should be for a seeded benchmark.

Per field on seed 7: survey number, village, taluk, beneficiary name and document number all score F1 1.00; **extent** is the weakest at 0.951, because OCR noise in figures such as `0-04` is hard to recover.

**What the numbers mean.**

- **It found a real bug on its first run.** The village on every sanction order was read as "IN", because the pattern matched "GRAM" inside the "GRAMIN" header. Fixing it took field F1 from 0.881 to 0.994, and `tests/test_benchmark.py` now guards it.
- **Spelling variants now go to a person as "likely the same", not as mismatches.** *Kudur* and *Kuduru*, *Lakshmamma* and *Laxmamma*: those that sound the same pass as matches, the rest are marked for a reviewer, and none is called different. Recall stayed at 1.000, so no real mismatch was lost to the looser comparison.
- **These are clean, typed layouts.** Real scanned land records in Kannada script will score lower. Version 1 will add rendered and photographed scans and Kannada-script fields.

**Speed.** A full run is dominated by Python start-up: 0.06 s wall time for 500 documents and 0.12 s for 2,000 (median of five runs each), with a peak of about 21 MB of memory.

## Rules engine latency

The money ladder, the affordability check and the public Karnataka figures, called through the real FastAPI app (`TestClient`, in-process, SQLite, signed in). Each endpoint was called 20 times to warm up, then 500 times measured.

| Endpoint | Mean | p50 | p95 |
|---|---:|---:|---:|
| `POST /api/engine/ladder` | 2.21 ms | 2.11 ms | 2.67 ms |
| `POST /api/engine/affordability` | 2.49 ms | 2.29 ms | 3.31 ms |
| `GET /api/public-data/pmayg/karnataka` | 1.50 ms | 1.38 ms | 2.12 ms |

This includes authentication, validation, the calculation and JSON serialisation, but no network. Over a real network, round-trip time will dominate. Single calls occasionally take tens of milliseconds (a pause in the process), so plan with p95, not the maximum. An earlier run gave the same picture: 2.4–2.5 ms means for the engine, 1.1 ms for the figures.

## Known bottlenecks

- **OCR, not the rules.** On a real scanned document, Tesseract takes seconds per page, against a few milliseconds for every rule and money calculation. It runs only when a document is uploaded, not on every page view.
- **Agent runs** wait on the model provider (Lyzr) for each step. The mock provider used in tests and the demo answers instantly, so it is no guide to live latency.
- **Sign-in throttling is in memory**, so it counts per API process. Running more than one process needs a shared store such as Redis.

## Reproduce the latency numbers

```bash
cd backend
DATABASE_URL=sqlite:////tmp/bench.db MANE_MAARGA_JWT_SECRET="$(python -c 'import secrets; print(secrets.token_urlsafe(48))')" \
  python scripts/bench_engine.py
```

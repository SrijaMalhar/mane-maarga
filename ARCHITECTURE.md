# Architecture (v1)

This describes the code as it is today. Each design change is recorded in `docs/adr/`.

## The rule we build around

**Code decides every rule and every rupee.** Eligibility, the money ladder, the 30% repayment cap and stage costs come from plain Python in `backend/app/engine/`, reading dated JSON rule packs. Language models may choose which tool to call and explain the result; they never compute money or eligibility, and nothing is submitted or paid without the family's approval.

## Folders

```text
backend/
├── app/
│   ├── main.py            app factory: middleware + routers
│   ├── api/               one router per area (85 routes, listed in docs/API.md)
│   │   ├── system.py, auth.py, cases.py, documents.py, finance.py, construction.py
│   │   ├── intelligence.py, audit.py, engine.py, tools.py, agent.py
│   │   ├── approvals.py   requests, the family's link and one-time code, decisions
│   │   ├── progress.py    the family's read-only progress page
│   │   ├── public_log.py  the public record: checkpoint, entries, proofs (no sign-in)
│   │   ├── rings.py       linked cases (operators)
│   │   ├── satellite.py   Sentinel-2 reading of a plot (operators, off without keys)
│   │   ├── speech.py      Kannada voice intake (Bhashini)
│   │   └── public_data.py published PMAY-G figures for Karnataka
│   ├── core/              config, security (tokens, roles, throttle), audit writes, observability
│   ├── engine/            rules.py (loader + JSON-logic), ladder.py, affordability.py, sun.py
│   │   └── rules_data/    schema.json + <STATE>/<scheme>/<year>.json, cited clause by clause
│   ├── approvals/         policy (what is gated, who approves), service (requests), executor (the only code that runs one)
│   ├── channels/          one-time codes (HMAC, 5 minutes, 3 tries) and the outbox (every message, marked simulated)
│   ├── agents/            runtime (PLAN → ACT → CHECK → RECOVER → ASK → DONE), typed tools, citation guard,
│   │                      providers (mock, Lyzr), and the sealed flight recorder
│   ├── document_ai.py     text extraction (pypdf, Tesseract) and field comparison
│   ├── kannada.py         Kannada script to Latin, names compared by sound
│   ├── photo_checks.py    where and when a site photo was taken, reuse, sun and shadow
│   ├── translog.py        RFC 6962 Merkle log, signed checkpoints (ECDSA P-256)
│   ├── rings.py           links between cases, grouped
│   ├── satellite.py       Copernicus Statistical API, NDVI and NDBI before and after
│   ├── models.py, schemas.py
├── alembic/               10 migrations
├── benchmarks/            MaargaDocBench + results/
└── tests/                 208 tests, fixtures shared with the frontend
frontend/
├── src/pages/             one screen per route
├── src/components/        shell, drawings, landing, shared UI
├── src/lib/               API client, language layer, demo API, and browser twins of the backend's
│                          money ladder, sun, photo checks, Merkle proofs, linked cases and name matcher
├── src/test/              67 unit tests (Vitest)
├── e2e/                   11 end-to-end tests (Playwright) on the built demo
└── src/generated/rules/   rule packs synced from the backend (checked in CI)
```

## How a request flows

1. The browser calls the API with a bearer token (`core/security.py`). Roles: admin, operator, viewer. The family needs no account: a link and a one-time code.
2. A router validates input with Pydantic, reads or writes through SQLAlchemy, and writes an audit row for every change (`core/audit.py`).
3. Money and eligibility questions go to `engine/`, which loads the rule pack in force for the date and state.
4. Every response carries a request ID and security headers (`core/observability.py`).

## What is real and what is simulated today

| Part | Status |
|---|---|
| Cases, consent, documents, funding, stages, audit | Real, stored in PostgreSQL |
| Text extraction and field comparison | Real (`pypdf`, Tesseract), Kannada labels read, names compared by sound; scored by MaargaDocBench |
| Money ladder, 30% repayment cap | Real code; first instalment at sanction (cited); the per-stage split is illustrative |
| Eligibility (PMAY-G exclusions) | Real code over cited clauses; two clauses from secondary sources are marked unverified |
| Case checks | Rule-based, deterministic |
| Agent runtime | Real loop, tools and guard; runs on the scripted mock by default, on Lyzr when keys are set |
| Approval gate | Real: agents and staff can only request; money, loans and submissions need the family's one-time code, status changes need an admin; one executor runs each once |
| Site-photo checks, linked cases | Real code over the stored photos and pins |
| Public record | Real: signed Merkle log, verified in the browser |
| Satellite reading | Real calls to Copernicus when keys are set; untested against the live service, uncalibrated |
| SMS and WhatsApp | Written to the outbox and marked simulated; no provider connected |
| Demo mode in the browser | Sample data only, labelled; uses the same rule pack |
| Government portals, banks, payments | Not connected; any future connector will be a labelled simulator first |

## Decisions

- [ADR 0001 — Rules as code](docs/adr/0001-rules-as-code.md)
- [ADR 0002 — Agent runtime](docs/adr/0002-agent-runtime.md)
- [ADR 0003 — Approval gate](docs/adr/0003-approval-gate.md)
- [ADR 0004 — Site-photo checks](docs/adr/0004-site-photo-checks.md)
- [ADR 0005 — One language at a time](docs/adr/0005-one-language-at-a-time.md)
- [ADR 0006 — In-browser demo](docs/adr/0006-in-browser-demo.md)
- [ADR 0007 — Shadow check](docs/adr/0007-shadow-check.md)
- [ADR 0008 — Public transparency log](docs/adr/0008-transparency-log.md)
- [ADR 0009 — Linked cases](docs/adr/0009-linked-cases.md)
- [ADR 0010 — From orbit](docs/adr/0010-from-orbit.md)
- [ADR 0011 — Kannada names](docs/adr/0011-kannada-names.md)

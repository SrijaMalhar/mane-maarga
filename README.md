<div align="center">

<img src="docs/assets/mascot.svg" width="88" alt="The Mane Maarga mascot: a small tiled-roof house with a green door and a sprout on its ridge" />

# Mane Maarga · ಮನೆ ಮಾರ್ಗ

**A case file for rural housing in Karnataka, from the first visit to the keys.**

<img src="docs/assets/tagline.svg" width="760" alt="ಮನೆಗೆ ದಾರಿ, ಬದುಕಿಗೆ ಭರವಸೆ — The path to a home. Hope for a better life." />

<p>
<a href="https://github.com/SrijaMalhar/mane-maarga/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/SrijaMalhar/mane-maarga/actions/workflows/ci.yml/badge.svg?branch=main" /></a>
<a href="https://github.com/SrijaMalhar/mane-maarga/actions/workflows/security.yml"><img alt="Security" src="https://github.com/SrijaMalhar/mane-maarga/actions/workflows/security.yml/badge.svg?branch=main" /></a>
<a href="https://github.com/SrijaMalhar/mane-maarga/releases"><img alt="Release" src="https://img.shields.io/github/v/tag/SrijaMalhar/mane-maarga?label=release&style=flat-square&color=1F3D2F" /></a>
<a href="LICENSE"><img alt="License" src="https://img.shields.io/github/license/SrijaMalhar/mane-maarga?style=flat-square&color=C9A03A" /></a>
<img alt="Python 3.12" src="https://img.shields.io/badge/Python-3.12-B5573A?style=flat-square&logo=python&logoColor=F6F1E7" />
<img alt="Node 20" src="https://img.shields.io/badge/Node-20-1F3D2F?style=flat-square&logo=nodedotjs&logoColor=F6F1E7" />
<img alt="Languages: Kannada and English" src="https://img.shields.io/badge/UI-ಕನ್ನಡ_·_English-4A3426?style=flat-square" />
</p>

[Live preview](https://mane-maarga.vercel.app) · [Getting started](#07--getting-started) · [API](docs/API.md) · [Roadmap](ROADMAP.md)

</div>

---

## Contents

01 [What is this?](#01--what-is-this) · 02 [Why we built it](#02--why-we-built-it) · 03 [See it in action](#03--see-it-in-action) · 04 [Key capabilities](#04--key-capabilities) · 05 [How it works](#05--how-it-works) · 06 [Technology stack](#06--technology-stack) · 07 [Getting started](#07--getting-started) · 08 [Engineering decisions](#08--engineering-decisions) · 09 [Testing and benchmarks](#09--testing-and-benchmarks) · 10 [Security and privacy](#10--security-and-privacy) · 11 [Limitations and roadmap](#11--limitations-and-roadmap) · 12 [Contributing and license](#12--contributing-and-license)

## 01 — What is this?

Mane Maarga helps case workers take rural families in Karnataka from their first PMAY-G housing record to their front door. It keeps documents, money and construction stages in one record that anyone can check, works fully in Kannada or fully in English, and never lets software decide what a person should: every payment, loan and submission waits for the family's own yes.

- **Try it:** open [mane-maarga.vercel.app](https://mane-maarga.vercel.app), choose **Access the platform**, then step in as a **field officer**, a **reviewer** or the **family**. Or follow one family through the guided tour. The demo runs entirely in your browser; nothing leaves the tab.
- **What's real:** Karnataka's PMAY-G figures (Lok Sabha and PIB), the scheme rules (17 cited clauses), the taluks and villages, and the site photos (real village houses, CC BY 2.0). The families are invented, because real beneficiaries' records are private.

## 02 — Why we built it

As on 7 Aug 2025, Karnataka had sanctioned 5,20,862 PMAY-G houses and completed 1,58,520 of them: **30.4%, against 73.4% across India**. That leaves **3,62,342 sanctioned houses not yet finished** ([Lok Sabha Q. 3722](https://eparlib.sansad.in/bitstream/123456789/2995468/1/AU3722_13vkmB.pdf)). A sanction is not a home.

Under PMAY-G, a family in the plains receives ₹1.20 lakh, released in instalments after each construction stage is verified. The bills come due before the instalment arrives, and that timing gap is where families stall. Mane Maarga shows the gap stage by stage, keeps confirmed, proposed and estimated money apart so nothing is counted twice, and takes every rule and rupee from a dated, cited rule pack. [PROBLEM.md](PROBLEM.md) maps each part of the problem to its evidence and the feature that answers it.

## 03 — See it in action

<div align="center">
<img src="docs/assets/tour.gif" width="760" alt="The guided tour: nine illustrated steps from Karnataka's 3,62,342 unfinished houses, through a Kannada home visit, consent, papers checked in red pen, the money ladder with cited amounts, the family's one-time code, site photo checks, the flight recorder, to keys handed over; three steps jump into the live app with the relevant part ringed" />
<br /><sub>The guided tour: one family, nine steps, each with the real rule or figure behind it. <b>Show me in the app</b> opens the real page with that part ringed.</sub>
</div>

<table>
<tr>
<td width="50%" valign="top"><img src="docs/assets/screenshots/photo-checks.png" alt="Site photo review: a new walls photo beside the identical photo already filed for another family; three warnings: 39 km from the plot pin, taken 79 days before upload, the same picture; a reason is required to accept anyway" /><br /><sub><b>A photo sent twice.</b> Another family's old photo, caught by distance, date and fingerprint. A person decides.</sub></td>
<td width="50%" valign="top"><img src="docs/assets/screenshots/family-progress.png" alt="Two family progress pages on phones, in Kannada: Saroja's verified plinth at 25%, and Gowramma's finished house at 100%" /><br /><sub><b>The family watches it go up.</b> A no-login Kannada page with their own house as it stands today.</sub></td>
</tr>
<tr>
<td valign="top"><img src="docs/assets/screenshots/family-approval.png" alt="Three phone screens in Kannada: the loan the family is asked to accept, the one-time code entry, and the confirmation" /><br /><sub><b>The family says yes.</b> In Kannada, on their own phone, with a one-time code.</sub></td>
<td valign="top"><img src="docs/assets/screenshots/flight-recorder.png" alt="Flight recorder after a stored figure was edited: the record changed at step 4; the chain link before that step is broken" /><br /><sub><b>The flight recorder.</b> One edited number breaks the seal at that exact step.</sub></td>
</tr>
</table>

## 04 — Key capabilities

| | What it does | Where to see it |
|---|---|---|
| **Money ladder** | Shows the cash a family must find before each instalment arrives, kept apart from the gap no scheme covers. | Financial planning |
| **Rules with receipts** | Every amount and eligibility rule has a clause ID, Kannada and English text, and its government source. Missing facts give "needs information", never a guess. | Every amount in the app |
| **The family says yes** | Payments, loans, submissions and document sharing wait for the family's one-time code, on a Kannada page that says what, how much and to whom. | Case file → Approvals |
| **Site photo checks** | Each stage is proven by a site photo, checked against the family's plot pin (GPS), its capture time, and every other photo on file. A person decides; accepting a flagged photo needs a written reason. | Construction |
| **Flight recorder** | Every agent step is sealed into a SHA-256 chain, so an edited record is caught at the exact step. Replay runs the reads again to show whether the advice still holds. | Flight recorder |
| **No invented numbers** | The assistant picks tools; code does the arithmetic. An answer with a rupee figure it cannot trace is withheld. | Intelligence → Run the agent |
| **Fully in Kannada, or fully in English** | One switch changes every screen: labels, statuses, stage names, toasts, screen-reader labels, and numbers in Kannada digits (೧೨,೩೪೫). English mode shows no Kannada except the landing page's tagline. The family's pages start in Kannada. | The ಕನ್ನಡ / English switch, top right |
| **A Kannada voice** | Intake questions in everyday spoken Kannada, recorded in a warm human voice; families can answer by talking. | Intelligence, landing page |
| **Red-pen document checks** | Land records are compared with the case field by field; a reviewer decides on every mismatch. | Verification |
| **The family watches it go up** | A no-login page that opens in Kannada (with a switch to English), opened from a QR code, SMS or WhatsApp: a real photo of their own house as it stands today, what is happening now, each stage with its accepted photos, then and now. It refreshes itself, says what is new since the family last looked, and works offline with the last copy. Only verified work, never money or documents. | Construction → For the family |
| **The plot, exactly** | A satellite map of the plot with India Post's DIGIPIN for its 4 m square, the survey number from the land record, and every site photo where it was taken. | Construction → the map |
| **Site visits** | Every pinned plot on one map with what it needs today, and the shortest order to visit them (exact up to 12 plots), handed to Google Maps by two-wheeler. | Construction → Site visits |

<details>
<summary><b>Everything that works today, area by area</b></summary>

| Area | What is built |
|---|---|
| **Beneficiary management** | Case records with village, taluk and phone (last four digits only), a six-stage journey, consent capture and withdrawal, search, filters and village grouping. |
| **Document verification** | PDF/PNG/JPEG upload (10 MB, file signatures checked), authenticated preview, text extraction with `pypdf` and Tesseract (English + Kannada), field-by-field comparison with the case, and a verify / reject / request-correction decision. |
| **Scheme-aware finance** | Funding sources marked proposed, confirmed, received or rejected. Duplicate confirmed scheme references are blocked. A dated PMAY-G Karnataka rule pack drives the **money ladder**, and a **30% repayment cap** counts every existing loan, including the PMAY-G scheme loan. |
| **Construction tracking** | A stage plan costed from the estimate. The page shows one photo: where the family's house stands today. A field officer adds a site photo; a reviewer accepts it or asks for a retake. A stage can only be marked verified once one of its photos is accepted (the API refuses otherwise). Each photo is checked for **where** (EXIF GPS against the case's plot pin: at the plot within 150 m, flagged beyond 1 km), **when** (flagged if taken over 30 days before upload) and **used before** (a 16×16 grey thumbnail compared with every photo on file; catches re-sent and resized copies, not crops). The software never judges a photo; accepting a flagged one needs a written reason. In the demo, each family has its own real photos, and **Problem photo** re-sends another family's to show all three warnings. |
| **Plot map** | Leaflet with satellite and street tiles (swappable with `VITE_SATELLITE_TILES` and `VITE_MAP_TILES`), the plot pin and its DIGIPIN square, the photo-check rings, and each site photo at its GPS position. Moving the pin is warned about and audited, because every photo is checked against it. |
| **Family progress page** | `#/progress/<token>`, one revocable link per case (migration 0008). Consent required; the token is an HMAC of a stored nonce, never the token itself; photos re-encoded without EXIF; visits counted, staff previews not. Refreshes every 30 seconds, keeps an offline copy, wipes it when the link is switched off. |
| **Site visits** | What each pinned plot needs today, from its stages and photos, and the shortest visit order (Held-Karp up to 12 plots, 2-opt beyond), opened in Google Maps in parts that fit its waypoint limit. |
| **Cited rules** | A dated Karnataka PMAY-G rule pack: 17 clauses, each with an ID, English and Kannada text, and its source (PIB, Lok Sabha, CAG). Eligibility and the 8 exclusion rules run in code; a missing fact gives *needs information*, never a guess. `make rules-lint` rejects any clause without a source or Kannada text. See [PROBLEM.md](PROBLEM.md). |
| **Agent runtime** | A PLAN → ACT → CHECK → RECOVER → ASK → DONE loop over 11 typed, audited tools. The model chooses; the server runs the tool. A citation guard withholds any answer whose figures or clauses can't be traced. Runs on a scripted mock with no key, or on Lyzr Agent Studio. |
| **Flight recorder** | Each agent step stores a seal, `sha256(previous seal + step)`, and the run's outcome is sealed last (migration 0005). `GET /api/agent/runs/{id}/recording` re-checks the chain and names the first changed step. `POST …/replay` re-runs read-only tools only, compares field by field and rolls back. |
| **Approval gate** | Six gated actions in a policy file. Agents and staff can only *request* them. Money, loans, submissions and sharing documents need the family's one-time code (stored as an HMAC, 5 minutes, 3 tries); a status change needs an administrator. One executor runs each approved action exactly once, after re-checking the payload hash. Document text reaches the model only as quoted data. |
| **Decision support** | Rule-based checks of documents, finance, construction and blockers, each with its evidence. Also: voice intake in Kannada, English and Telugu through Bhashini (speech recognition and natural Indian voices, female or male; audio never stored), scheme reference links, a budget estimate and follow-up tasks. |
| **Accountability** | JWT sessions with admin, operator and viewer roles, an audit trail of every sensitive action, rate-limited sign-in, and security headers with request IDs. |
| **Accessibility** | A full Kannada/English interface (self-hosted Anek and Tiro Kannada fonts, Kannada line height 1.7), a high-contrast sunlight mode, keyboard navigation and visible focus, status shown by icon and text (never colour alone), reduced-motion support, and phone layouts. |

</details>

## 05 — How it works

```mermaid
flowchart LR
    A[Intake<br/>ನೋಂದಣಿ] --> B[Verification<br/>ಪರಿಶೀಲನೆ]
    B --> C[Housing planning<br/>ಮನೆ ಯೋಜನೆ]
    C --> D[Financial assistance<br/>ಹಣಕಾಸು ನೆರವು]
    D --> E[Construction<br/>ನಿರ್ಮಾಣ]
    E --> F[Home completed<br/>ಮನೆ ಪೂರ್ಣ]
    style A fill:#F6F1E7,stroke:#857D71,color:#23221F
    style B fill:#E3EBDF,stroke:#2E5641,color:#1F3D2F
    style C fill:#F4E9C6,stroke:#C9A03A,color:#4A3426
    style D fill:#F4E9C6,stroke:#C9A03A,color:#4A3426
    style E fill:#F3DED3,stroke:#B5573A,color:#8E3F27
    style F fill:#1F3D2F,stroke:#1F3D2F,color:#F6F1E7
```

**Intake** records the household, with consent. **Verification** checks land and identity documents against the case. **Planning** settles the design and the estimate. **Financial assistance** keeps scheme money, savings, wages and loans apart. **Construction** tracks each stage with evidence. The case file won't move a family forward until consent is recorded, and every stage change is written to the audit trail.

```mermaid
flowchart LR
    UI["React + TS<br/>Kannada / English"] -- "REST · JWT" --> API["FastAPI<br/>cases · documents · audit"]
    API --> ENG["Engine<br/>rule packs · ladder · 30% cap"]
    API --> RT["Agent runtime<br/>tools · citation guard"]
    RT -- "one JSON decision per turn" --> LLM["Mock script or Lyzr"]
    RT --> ENG
    RT --> GATE["Approval requests<br/>(admin decides)"]
    API --> DB[("PostgreSQL")]
    API --> OCR["pypdf + Tesseract"]
```

The engine (`backend/app/engine`) is pure Python with no I/O. It reads dated rule packs at `rules_data/<STATE>/<scheme>/<year>.json`, so a change in scheme rules is a data change with a source citation, not a code change. The model never computes money or eligibility: it picks a tool, the server runs it, and the guard checks the answer. Details: [ARCHITECTURE.md](ARCHITECTURE.md) and the [ADRs](docs/adr/).

## 06 — Technology stack

| Layer | Choices |
|---|---|
| Frontend | React 18, TypeScript 5.7 (strict), Vite 6, Leaflet; self-hosted Anek and Tiro Kannada fonts |
| Backend | FastAPI, Pydantic 2, SQLAlchemy 2, Alembic; pure-Python rules engine with no I/O |
| Data | PostgreSQL 16 (SQLite for tests and quick local runs); dated JSON rule packs per state, scheme and year |
| Documents | pypdf, Tesseract (English and Kannada), Poppler |
| Language and voice | Bhashini speech recognition and synthesis; intake prompts recorded with Indic Parler-TTS (AI4Bharat) |
| Agents | A typed tool layer and PLAN → ACT → CHECK loop; Lyzr Agent Studio or a scripted mock with no key |
| Infrastructure | Docker Compose (dev and prod), Vercel for the preview, GitHub Actions for CI, security scans and Dependabot |
| Quality | pytest, ruff, mypy, ESLint, a style lint for Kannada coverage, CodeQL, pip-audit, npm audit |

## 07 — Getting started

**You'll need:** Docker with Compose, and Git. (Just want to look? `cd frontend && npm install && npm run dev` runs the in-browser demo with Node 20 alone.)

```bash
git clone https://github.com/SrijaMalhar/mane-maarga.git
cd mane-maarga
cp .env.example .env        # optional for local development; edit values before any deployment
docker compose up --build
```

| Service | URL |
|---|---|
| Web app | http://localhost:5173 |
| API | http://localhost:8000 |
| API docs (Swagger) | http://localhost:8000/docs |

On first launch, the app asks you to create the administrator account. To fill an **empty** workspace with synthetic families:

```bash
python3 scripts/seed_demo.py --username demo_admin --password 'choose-a-long-password'
```

<details>
<summary><b>Environment variables</b></summary>

| Variable | Purpose |
|---|---|
| `MANE_MAARGA_JWT_SECRET` | Signs sessions. **Must** be a random string of at least 32 characters outside development. |
| `MANE_MAARGA_JWT_TTL_MINUTES` | Session length (default 60). |
| `CORS_ORIGINS` | The web app's origin(s), comma-separated. |
| `VITE_API_BASE_URL` | The API URL the frontend calls. |
| `MANE_MAARGA_BOOTSTRAP_ENABLED` | Allows first-administrator setup (off by default in production). |
| `MANE_MAARGA_AGENT_PROVIDER` | `mock` (default, no key) or `lyzr`. |
| `MANE_MAARGA_LYZR_API_KEY`, `MANE_MAARGA_LYZR_AGENT_ID` | Lyzr Agent Studio credentials, used only when the provider is `lyzr`. |
| `MANE_MAARGA_SERVICE_TOKEN` | Opens `/api/tools/*` to machine callers; unset keeps them closed. |
| `MANE_MAARGA_BHASHINI_USER_ID`, `MANE_MAARGA_BHASHINI_API_KEY` | Bhashini speech for Kannada voice intake. On Vercel, set `BHASHINI_USER_ID` and `BHASHINI_API_KEY` to turn it on in the live demo. See [docs/voice.md](docs/voice.md). |
</details>

To stop: `docker compose down`. Data stays in Docker volumes; `docker compose down -v` **permanently deletes all records**.

More: [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) (running without Docker, common changes), [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md), [docs/OPERATIONS.md](docs/OPERATIONS.md).

<details>
<summary><b>Project structure</b></summary>

```text
mane-maarga/
├── backend/
│   ├── app/
│   │   ├── main.py              # app factory (≈40 lines)
│   │   ├── api/                 # one router per area, incl. engine, tools, agent
│   │   ├── core/                # config, security, audit, observability
│   │   ├── engine/              # rule packs (cited, dated), eligibility, money ladder, affordability
│   │   ├── agents/              # tools, runtime, providers (mock, Lyzr), citation guard, prompts
│   │   └── document_ai.py       # text extraction and case comparison
│   ├── alembic/                 # migrations
│   ├── benchmarks/              # MaargaDocBench (synthetic document benchmark)
│   ├── scripts/                 # rules_lint.py, agent_demo.py
│   └── tests/                   # 139 tests
├── frontend/
│   ├── src/
│   │   ├── pages/               # Overview, Beneficiaries, CaseFile, Verification, Finance, …
│   │   ├── components/          # Mascot, drawings, Shell, ledger kit (LedgerTable, Stamp, RedPen, InkRung), agent trace
│   │   └── lib/                 # API client, i18n (Kannada/English), formatting
│   ├── public/images/mascot/    # mascot SVGs (exported from the React component)
│   └── scripts/                 # export-mascot, sync-rules, anti-ai-lint
├── scripts/                     # seed_demo.py, backup.sh
├── docs/                        # ADRs, deployment, operations, release checklist, README assets
├── PROBLEM.md                   # problem → evidence → feature → where to see it
├── ARCHITECTURE.md
├── docker-compose.yml
└── docker-compose.prod.yml
```
</details>

## 08 — Engineering decisions

Each decision is recorded with its context, the alternatives and the trade-offs in [`docs/adr/`](docs/adr/):

| | Decision | Why |
|---|---|---|
| [0001](docs/adr/0001-rules-as-code.md) | Rules as code, in dated and cited rule packs | Every rupee and verdict must trace to a government source; a rule change is a data change |
| [0002](docs/adr/0002-agent-runtime.md) | The model picks tools; code does the arithmetic | A model cannot be trusted to compute money or eligibility |
| [0003](docs/adr/0003-approval-gate.md) | A server-side approval gate with one executor | A prompt saying "ask first" can be bypassed; a gate in code cannot |
| [0004](docs/adr/0004-site-photo-checks.md) | Site-photo checks warn, a person decides | Catch reused or distant photos without punishing a phone with location off |
| [0005](docs/adr/0005-one-language-at-a-time.md) | One language at a time, Kannada all the way down | Families should be able to use the whole product in Kannada |
| [0006](docs/adr/0006-in-browser-demo.md) | The hosted demo runs in the browser | One click to try, no running costs, and no real data on a server |

## 09 — Testing and benchmarks

**139 backend tests** cover auth and roles, uploads and extraction, funding rules, the money ladder, affordability, every eligibility exclusion, every agent tool, the agent runtime, family links, photo checks, Bhashini speech and the approval gate (bypass, replay, tampering, expiry). Many of them deliberately try to break a safeguard. CI also runs ruff, mypy, the rule-pack lint, the benchmark, ESLint, a Kannada-coverage style lint and the frontend build on every push. Details: [docs/TESTING.md](docs/TESTING.md).

**MaargaDocBench** is an open, synthetic benchmark for the document checks: Karnataka land records and sanction orders with planted OCR noise, missing fields, spelling variants and true mismatches, read by the real extractor.

| Metric (500 documents, seed 7) | Result | Target |
|---|---|---|
| Field F1 | **0.994** | ≥ 0.90 |
| Mismatch recall | **1.000** | ≥ 0.90 |
| Mismatch precision | 0.648 | — |
| Spelling-variant false-alarm rate (lower is better) | 1.000 | — |

On its first run it caught a real bug (the village on every sanction order was read as "IN"); spelling variants are the known weak spot. The rules engine answers in about 2–3 ms at p95 in-process. Hardware, method and how to reproduce: [docs/BENCHMARKS.md](docs/BENCHMARKS.md).

```bash
make test   # backend tests, then the frontend type check and build
make eval   # MaargaDocBench
```

## 10 — Security and privacy

Mane Maarga works with vulnerable families and public money, so the line between help and decision is part of the design:

- **People decide.** Agents can only create a pending approval request. Payments, loans, submissions and document sharing need the family's own one-time code, and status changes need an administrator. Tests prove that no tool changes status or money, that an agent trying to pay or submit is blocked and logged, and that an approved action runs exactly once.
- **Extraction is unverified until a reviewer confirms it.** Extracted fields are labelled as such, mismatches are flagged, and only a person can mark a document verified.
- **Money rules are transparent.** Proposed funding is never counted as confirmed. Existing loans are liabilities, not funding. The ladder's stage split is marked illustrative until it's checked against the PMAY-G guidelines.
- **Suggestions carry their evidence.** Each recommended action names the documents or figures behind it and the check that produced it.
- **The model explains; code decides.** With Lyzr connected, the model only chooses tools and writes the explanation. A citation guard withholds any answer with a figure not from a tool result or a clause that doesn't exist, and every run is stored step by step. Without keys, a labelled scripted mock runs instead.
- **Sensitive actions are auditable,** and consent can be withdrawn at any time.

| Implemented | Planned |
|---|---|
| JWT sessions (HMAC-SHA256, 60-minute expiry); PBKDF2-SHA256 password hashing | OTP sign-in for field workers |
| Admin, operator and viewer roles enforced on every route | Field-level access by district or taluk |
| Consent records with scope, version, who recorded it and when; withdrawal supported | A legally reviewed consent notice in Kannada |
| Uploads checked for extension, MIME type and file signature; random stored names; 10 MB limit | Encrypted object storage and malware scanning |
| Only the last four phone digits are stored; Extraction never stores Aadhaar numbers | Data-retention and deletion policy |
| Audit log of uploads, verifications, funding, stages, consent, users and analyses | Tamper-evident audit export |
| Secrets from environment variables; production refuses placeholder secrets and wildcard CORS; security headers; rate-limited sign-in | Independent security review |
| Family progress links: consent required, one live link per case, revocable for good; the token is never stored; photos leave without GPS or camera details | Link expiry dates and SMS through a real provider |

> **Prototype status:** this has not had a production security review. Use synthetic records only.

Report vulnerabilities privately as described in [SECURITY.md](SECURITY.md). Every push runs CodeQL and dependency audits for Python and npm.

## 11 — Limitations and roadmap

This is a prototype. The instalment split is illustrative until Karnataka's official schedule is in the rule pack; extraction is tested on generated, typed documents rather than real Kannada scans; spelling variants are flagged every time; the live demo is a mock API in the browser; and the frontend has no automated tests yet.

Next: the official instalment schedule, a Kannada-aware name matcher, Kannada OCR for real land records, frontend tests in CI, and a local voice for the intake questions. The full list, with what is done and what each step means for a family, is in [ROADMAP.md](ROADMAP.md). Changes are recorded in [CHANGELOG.md](CHANGELOG.md).

## 12 — Contributing and license

Contributions are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first: no real people's data, code decides and the model explains, every rule cited, every string in both languages. Please follow the [Code of Conduct](CODE_OF_CONDUCT.md). For help, see [SUPPORT.md](SUPPORT.md); to cite the project or the benchmark, use [CITATION.cff](CITATION.cff).

Released under the [MIT License](LICENSE).

---

<div align="center">

**Every family deserves a safe place to call home.**
<br /><sub>ಪ್ರತಿಯೊಂದು ಕುಟುಂಬಕ್ಕೂ ಒಂದು ಸುರಕ್ಷಿತ ಮನೆ.</sub>

</div>

<div align="center">

<img src="docs/assets/mascot.svg" width="96" alt="The Mane Maarga mascot: a small tiled-roof house with a green door and a sprout on its ridge" />

# Mane Maarga · ಮನೆ ಮಾರ್ಗ

### The case file for rural housing in Karnataka, from the first visit to the keys.

<img src="docs/assets/tagline.svg" width="720" alt="ಮನೆಗೆ ದಾರಿ, ಬದುಕಿಗೆ ಭರವಸೆ — The path to a home. Hope for a better life." />

<p>
<a href="https://github.com/SrijaMalhar/mane-maarga/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/SrijaMalhar/mane-maarga/actions/workflows/ci.yml/badge.svg?branch=main" /></a>
<a href="https://github.com/SrijaMalhar/mane-maarga/actions/workflows/security.yml"><img alt="Security" src="https://github.com/SrijaMalhar/mane-maarga/actions/workflows/security.yml/badge.svg?branch=main" /></a>
<a href="https://github.com/SrijaMalhar/mane-maarga/releases"><img alt="Release" src="https://img.shields.io/github/v/tag/SrijaMalhar/mane-maarga?label=release&style=flat-square&color=1F3D2F" /></a>
<a href="LICENSE"><img alt="License" src="https://img.shields.io/github/license/SrijaMalhar/mane-maarga?style=flat-square&color=C9A03A" /></a>
<img alt="Interface: Kannada and English" src="https://img.shields.io/badge/interface-ಕನ್ನಡ_·_English-4A3426?style=flat-square" />
</p>

**[Live preview](https://mane-maarga.vercel.app)** · [Getting started](#07--getting-started) · [API reference](docs/API.md) · [Architecture](ARCHITECTURE.md) · [Roadmap](ROADMAP.md)

<br />

| 17 | 6 | 11 | 79 | 148 | 0 |
|:---:|:---:|:---:|:---:|:---:|:---:|
| **cited rule clauses**<br /><sub>every rupee has a source</sub> | **gated actions**<br /><sub>wait for the family's yes</sub> | **typed agent tools**<br /><sub>the model picks, code runs</sub> | **API routes**<br /><sub>each with who may call it</sub> | **backend tests**<br /><sub>many try to break a safeguard</sub> | **known vulnerabilities**<br /><sub>audited on every push</sub> |

<br />

<a href="docs/assets/film.mp4"><img src="docs/assets/film.gif" width="860" alt="Two screens, one decision: a short film. A house draws itself, plinth, walls, roof: a sanction is not a home. A ₹70,000 loan is requested on the officer's desk and waits as Pending. A thread carries the code to Lakshmamma's phone, where she reads the loan in Kannada, types her own one-time code and agrees. The thread returns; the desk shows Executed, ran once. Four sealed steps line up below; one figure is changed to ₹7,00,000 and every seal from step one turns red. The family's Kannada page shows their house at 25%." /></a>
<br /><sub><b>Two screens, one decision.</b> One ₹70,000 loan, from the officer's desk to the family's phone and back, sealed at every step. Real screens from the app. <a href="docs/assets/film.mp4">Watch in full quality (MP4, 35 s)</a></sub>

</div>

---

## Contents

1. [What is this?](#01--what-is-this)
2. [Why we built it](#02--why-we-built-it)
3. [See it in action](#03--see-it-in-action)
4. [Key capabilities](#04--key-capabilities)
5. [How it works](#05--how-it-works)
6. [Technology stack](#06--technology-stack)
7. [Getting started](#07--getting-started)
8. [Engineering decisions](#08--engineering-decisions)
9. [Testing and benchmarks](#09--testing-and-benchmarks)
10. [Security and privacy](#10--security-and-privacy)
11. [Limitations and roadmap](#11--limitations-and-roadmap)
12. [Contributing and license](#12--contributing-and-license)

## 01 — What is this?

Mane Maarga is a case-management platform for **PMAY-G**, India's rural housing scheme, built for Karnataka. It follows one family from the first home visit to the day the keys are handed over, and keeps everything that happens in between (documents, money, construction stages, decisions) in a single record that anyone can check.

It is built around one principle: **software assists, people decide.** Amounts and eligibility come from cited government rules run in code, not from a model's guess. Payments, loans and submissions wait for the family's own one-time code on their own phone. Every site photo, document check and agent step is recorded so it can be audited later.

### Who it is for

| | Their job | What Mane Maarga gives them |
|---|---|---|
| **Field officer** | Visits the family, records the household, photographs each stage | Kannada voice intake, a plot map with DIGIPIN, site-visit routes, photo upload with location checks |
| **Reviewer** | Checks papers and photos before money is released | Field-by-field document comparison in red pen, photo warnings with evidence, a written reason to overrule them |
| **Family** | Owns the house and every decision about it | A no-login page to watch the house go up, and the final say on any loan or payment, in Kannada |
| **Administrator** | Runs the office | Roles, an audit trail, case-status approvals, and a flight recorder for every agent run |

### Try it in a minute

Open **[mane-maarga.vercel.app](https://mane-maarga.vercel.app)**, choose **Access the platform**, and step in as a field officer, a reviewer or the family; or follow one family through the nine-step guided tour. The demo runs entirely in your browser with nine invented families, Karnataka's real figures, the real rule pack and real taluks and villages. Nothing you type leaves the tab.

## 02 — Why we built it

As on 7 Aug 2025, Karnataka had sanctioned **5,20,862** PMAY-G houses and completed **1,58,520**: **30.4%, against 73.4% across India.** That leaves **3,62,342 sanctioned houses not yet finished** ([Lok Sabha Unstarred Question 3722](https://eparlib.sansad.in/bitstream/123456789/2995468/1/AU3722_13vkmB.pdf)). A sanction is not a home.

Houses stall in the same three places, and each has a specific answer in the product:

| Where houses stall | What actually happens | How Mane Maarga answers it |
|---|---|---|
| **Papers that do not match** | The land record names one village, the case file another, and nobody notices until a payment is refused months later. | Documents are read on upload and compared with the case field by field; every mismatch is marked for a reviewer to decide. |
| **Money that arrives after the work** | A family in the plains receives ₹1,20,000, but in instalments released *after* each stage is verified. The plinth must be paid for before any money arrives. | The money ladder shows the cash needed before each instalment, apart from the gap the scheme never covers, with a 30% repayment cap on any loan. |
| **Forms a family cannot read** | Decisions about their own house are written in English, for an office, and signed on someone's word. | The whole product works in Kannada, numerals included; loans and payments are explained in plain Kannada and need the family's own code. |

Every figure and rule above comes from a dated, cited source. [PROBLEM.md](PROBLEM.md) maps each part of the problem to its evidence and to the feature that answers it.

## 03 — See it in action

The film at the top tells the product's central idea in four beats. Each beat is a real screen, and each safeguard it shows is enforced in code and covered by a test.

| Beat | What you see | What makes it true |
|---|---|---|
| **1 · The officer can ask** | A ₹70,000 loan is requested and waits as *Pending*. | An agent or officer can only *create* a pending approval; it has no route to execute it ([ADR 0003](docs/adr/0003-approval-gate.md)). |
| **2 · Only the family can say yes** | The request reaches Lakshmamma's phone, in Kannada, with a *Listen* button. | Family actions are approved with a one-time code sent to the family's phone: stored as an HMAC, valid 5 minutes, 3 tries. |
| **3 · It runs once** | The desk shows *Executed · ran once*, and the simulated SMS sits in the outbox. | One executor re-hashes the payload, checks expiry and refuses a second run. |
| **4 · An edit shows** | One figure is changed to ₹7,00,000 and every seal from that step turns red. | Each step stores `sha256(previous seal + step)`; the seals in the film are real hashes of the steps shown. |

### On the family's phone

The family never signs in. Everything they see is in Kannada first, readable outdoors, and limited to what is theirs to know.

<table>
<tr>
<td width="62%" valign="top"><img src="docs/assets/screenshots/family-approval.png" alt="Three phone screens in Kannada: the loan the family is asked to accept, the one-time code entry, and the confirmation" /><br /><sub><b>Saying yes.</b> What, how much and to whom, read aloud on request; then the family's own code. No money, loan or application moves without it.</sub></td>
<td width="38%" valign="top"><img src="docs/assets/screenshots/family-progress.png" alt="Two family progress pages on phones, in Kannada: Saroja's verified plinth at 25%, and Gowramma's finished house at 100%" /><br /><sub><b>Watching it go up.</b> Opened from a QR code or SMS: their own house as it stands today, what is new since the last visit, a <i>Sunlight</i> mode for outdoors. No money, documents or phone numbers.</sub></td>
</tr>
</table>

The rest of the product, from the officer's desk to the flight recorder, is one click away in the **[live preview](https://mane-maarga.vercel.app)**; the nine-step guided tour walks through it with the rule or figure behind each step.

## 04 — Key capabilities

### For the family

- **The family says yes.** Payments, loans, instalment requests, portal submissions and document sharing wait for a one-time code on the family's phone, on a page that says in Kannada what, how much and to whom. Staff cannot approve on their behalf.
- **They watch it go up.** A no-login page, opened from a QR code, SMS or WhatsApp, shows a real photo of their house as it stands today, what is happening now and what is new since they last looked. It works offline with the last copy and never shows money, documents or phone numbers.
- **Fully in Kannada.** One switch turns every screen into Kannada: labels, statuses, stage names, messages, screen-reader labels and numerals (₹೧,೨೦,೦೦೦). The family's pages start in Kannada.

### For field officers

- **A conversation, not a form.** Eight intake questions in everyday spoken Kannada, in a recorded human voice; families can answer by talking, through Bhashini speech recognition.
- **The plot, exactly.** A satellite map with India Post's **DIGIPIN** for the plot's 4 m square, the survey number from the land record, and every site photo shown where it was taken.
- **The day's route.** Every pinned plot with what it needs today, and the shortest order to visit them (exact for up to 12 plots), handed to Google Maps.

### For reviewers

- **Red-pen document checks.** Land records and sanction orders are read (pypdf and Tesseract, English and Kannada) and compared with the case field by field. A person verifies, rejects or asks for a correction.
- **Site photos that prove the stage.** Each photo is checked for **where** (GPS against the plot pin), **when** (capture time against upload) and **whether it was used before** (a fingerprint compared with every photo on file). The checks warn; accepting a flagged photo needs a written reason.
- **Shadows that tell the time.** A photo's date can be edited; its shadows cannot. Every photo shows where the sun stood at its claimed time and place, and a daylight photo "taken" after dark is flagged. A reviewer can trace one shadow: its length gives the sun's real height, drawn on the day's sun path with the times the photo actually fits.

### For administrators and auditors

- **Rules with receipts.** 17 clauses in a dated Karnataka rule pack, each with an ID, English and Kannada text and its government source. A missing fact gives *needs information*, never a guess.
- **No invented numbers.** An agent picks from 11 typed tools; code does the arithmetic. A citation guard withholds any answer with a rupee figure or clause it cannot trace.
- **The flight recorder.** Every agent step is sealed into a SHA-256 chain, so an edited record is caught at the exact step; replay re-runs the reads to show whether the advice still holds today.
- **Accountability.** Admin, operator and viewer roles enforced on the server, an audit trail of every sensitive action, rate-limited sign-in, and consent that can be withdrawn.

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

### Architecture

```mermaid
flowchart LR
    subgraph Client["Browser"]
        UI["React + TypeScript<br/>Kannada / English"]
        DEMO["In-browser demo API<br/>(hosted preview)"]
    end
    subgraph Server["FastAPI"]
        API["REST API<br/>79 routes · JWT · roles"]
        ENG["Rules engine<br/>rule packs · ladder · 30% cap"]
        RT["Agent runtime<br/>11 tools · citation guard"]
        GATE["Approval gate<br/>one executor"]
        DOC["Document AI<br/>pypdf · Tesseract"]
        PH["Photo checks<br/>where · when · reused · sun"]
    end
    UI -- "REST" --> API
    UI -. "no API found" .-> DEMO
    API --> ENG & DOC & PH
    API --> RT
    RT -- "one JSON decision per turn" --> LLM["Lyzr or scripted mock"]
    RT --> ENG
    RT -- "request only" --> GATE
    GATE -- "family's code or admin" --> OUT["Simulated outbox<br/>SMS · payment · portal"]
    API --> DB[("PostgreSQL<br/>19 tables")]
    API --> VOICE["Bhashini<br/>speech"]
```

The engine (`backend/app/engine`) is pure Python with no I/O. It reads dated rule packs at `rules_data/<STATE>/<scheme>/<year>.json`, so a change in the scheme's rules is a data change with a source citation, not a code change. The model never computes money or eligibility: it picks a tool, the server runs it, and the guard checks the answer. More in [ARCHITECTURE.md](ARCHITECTURE.md).

### A loan, from request to execution

The most important path in the system: nothing that moves money can run without the family.

```mermaid
sequenceDiagram
    autonumber
    participant O as Officer or agent
    participant API as API
    participant G as Approval gate
    participant F as Family's phone
    participant X as Executor
    O->>API: request accept_loan for ₹70,000
    API->>G: create a pending approval (payload hash, Kannada summary)
    G-->>F: SMS link (simulated outbox)
    F->>G: opens the page, reads it in Kannada, asks for a code
    G-->>F: one-time code (stored as an HMAC, 5 minutes, 3 tries)
    F->>G: enters the code and agrees
    G->>X: approved
    X->>X: re-hash the payload, check expiry, run exactly once
    X-->>API: executed and written to the audit trail
```

### The money ladder, worked through

A family in the plains building a ₹3,00,000 house, with ₹30,000 of their own savings and the ₹70,000 scheme loan. This is the engine's real output (`POST /api/engine/ladder`):

| Stage | Stage cost | Cost so far | Instalment after it | Instalments so far | Cash in hand before the instalment |
|---|---:|---:|---:|---:|---:|
| Plinth | ₹75,000 | ₹75,000 | ₹30,000 | ₹30,000 | ₹0 |
| Lintel | ₹90,000 | ₹1,65,000 | ₹42,000 | ₹72,000 | ₹35,000 |
| Roof | ₹90,000 | ₹2,55,000 | ₹30,000 | ₹1,02,000 | ₹83,000 |
| Finishing and keys | ₹45,000 | ₹3,00,000 | ₹18,000 | ₹1,20,000 | **₹98,000** |

The last column is what a single total hides. Of the ₹98,000 the family needs before the final instalment, **₹80,000 is a true gap** that no scheme money will ever cover, and **₹18,000 is only early**: it comes back as the last instalment. The two need different answers (a gap loan, against bridging the wait), so the product never adds them together. The stage split is marked illustrative until Karnataka's official instalment order is in the rule pack.

### Inside a rule pack

Every amount the engine uses is a clause like this one, with an ID, both languages and the exact place in the official source. `make rules-lint` fails the build if any clause lacks a source, a date or its Kannada text.

```json
{
  "id": "KA-PMAYG-2024-25:AM-02",
  "key": "scheme_loan_max",
  "value": 70000,
  "verified": true,
  "text_en": "Eligible beneficiaries can take an institutional loan of up to Rs 70,000.",
  "text_kn": "ಅರ್ಹ ಫಲಾನುಭವಿಗಳು ಬ್ಯಾಂಕಿನಿಂದ ₹70,000 ವರೆಗೆ ಸಾಲ ಪಡೆಯಬಹುದು.",
  "source": {
    "title": "PIB, Ministry of Rural Development: PMAY-G backgrounder (19 Nov 2024, PRID 2074713)",
    "official": true,
    "locator": "Section: Institutional Loan for Construction",
    "quote": "Loan up to ₹70,000 is available to eligible beneficiaries"
  }
}
```

This is the clause behind the ₹70,000 in the film, and the reference `KA-PMAYG-2024-25:AM-02` that appears on the approval card.

### Inside an agent run

The agent answers in English and Kannada, cites the clauses it used, and is checked before anything reaches a person. Here a model invents a grant (`make demo`, third run, using the scripted provider):

```text
=== Blocked: invented grant · run 3 · BLOCKED ===
 1 ACT     get_case({"case_id": 1}) -> {"case_id": 1, "beneficiary_name": "Lakshmamma K (sample)", ...}
 2 CHECK   citation guard: cites clauses that do not exist: KA-PMAYG-2024-25:AM-77; ₹200000 does not
           come from a tool result or a cited clause
EN: Withheld: the answer stated figures or rules that could not be traced to a tool result or a cited clause.
KN: ತಡೆಹಿಡಿಯಲಾಗಿದೆ: ಉತ್ತರದ ಅಂಕಿ ಅಥವಾ ನಿಯಮಗಳಿಗೆ ಆಧಾರ ಸಿಗಲಿಲ್ಲ.
```

The other two runs show the happy path (four tool calls, a cited answer, a Kannada message drafted but not sent) and a recovery (no cost estimate, so the agent opens a task and asks instead of guessing). Every run is sealed and can be replayed from the flight recorder.

### How a family moves through it

```mermaid
flowchart LR
    A[Intake] --> B[Verification] --> C[Housing planning] --> D[Financial assistance] --> E[Construction] --> F[Home completed]
    style A fill:#F6F1E7,stroke:#857D71,color:#23221F
    style B fill:#E3EBDF,stroke:#2E5641,color:#1F3D2F
    style C fill:#F4E9C6,stroke:#C9A03A,color:#4A3426
    style D fill:#F4E9C6,stroke:#C9A03A,color:#4A3426
    style E fill:#F3DED3,stroke:#B5573A,color:#8E3F27
    style F fill:#1F3D2F,stroke:#1F3D2F,color:#F6F1E7
```

**Intake** records the household, with consent. **Verification** checks land and identity documents against the case. **Planning** settles the design and the estimate. **Financial assistance** keeps scheme money, savings, wages and loans apart. **Construction** tracks each stage with photo evidence. A case cannot move forward until consent is recorded, and every step is written to the audit trail.

### Data model

```mermaid
erDiagram
    CASE ||--o{ CONSENT_RECORD : "consent, scope and version"
    CASE ||--o{ CASE_DOCUMENT : has
    CASE_DOCUMENT ||--o| DOCUMENT_EXTRACTION : "read into"
    CASE ||--o{ FUNDING_SOURCE : "proposed, confirmed, received"
    CASE ||--o{ CONSTRUCTION_STAGE : "built in"
    CONSTRUCTION_STAGE ||--o{ CONSTRUCTION_EVIDENCE : "proven by photos"
    CASE ||--o{ APPROVAL_REQUEST : "gated actions"
    APPROVAL_REQUEST ||--o{ APPROVAL_OTP : "family's code"
    APPROVAL_REQUEST ||--o{ OUTBOX_MESSAGE : "leaves the system"
    CASE ||--o{ AGENT_RUN : "assistant runs"
    AGENT_RUN ||--o{ AGENT_STEP : "sealed steps"
    CASE ||--o{ PROGRESS_LINK : "family's page"
```

Plus users, the audit log, intake sessions, budget plans, recovery tasks and evaluation runs: 19 tables across 9 Alembic migrations.

## 06 — Technology stack

| Layer | Technology | Why this choice |
|---|---|---|
| **Interface** | <img alt="React 18" src="https://img.shields.io/badge/React_18-1F3D2F?style=for-the-badge&logo=react&logoColor=white" /> <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-1F3D2F?style=for-the-badge&logo=typescript&logoColor=white" /> <img alt="Vite 6" src="https://img.shields.io/badge/Vite_6-1F3D2F?style=for-the-badge&logo=vite&logoColor=white" /> | Strict TypeScript across the whole app; Vite builds it into a static site that can be hosted anywhere. |
| **Maps and media** | <img alt="Leaflet" src="https://img.shields.io/badge/Leaflet-2E5641?style=for-the-badge&logo=leaflet&logoColor=white" /> <img alt="OpenStreetMap" src="https://img.shields.io/badge/OpenStreetMap-2E5641?style=for-the-badge&logo=openstreetmap&logoColor=white" /> <img alt="Lucide" src="https://img.shields.io/badge/Lucide-2E5641?style=for-the-badge&logo=lucide&logoColor=white" /> | Open map tiles and an open map library, with no per-view fees; DIGIPIN is computed in the browser. |
| **API** | <img alt="Python 3.12" src="https://img.shields.io/badge/Python_3.12-B5573A?style=for-the-badge&logo=python&logoColor=white" /> <img alt="FastAPI" src="https://img.shields.io/badge/FastAPI-B5573A?style=for-the-badge&logo=fastapi&logoColor=white" /> <img alt="Pydantic 2" src="https://img.shields.io/badge/Pydantic_2-B5573A?style=for-the-badge&logo=pydantic&logoColor=white" /> | Typed request and response models generate the OpenAPI schema that the frontend and the agent tools both rely on. |
| **Data** | <img alt="PostgreSQL 16" src="https://img.shields.io/badge/PostgreSQL_16-4A3426?style=for-the-badge&logo=postgresql&logoColor=white" /> <img alt="SQLAlchemy 2" src="https://img.shields.io/badge/SQLAlchemy_2-4A3426?style=for-the-badge&logo=sqlalchemy&logoColor=white" /> <img alt="SQLite" src="https://img.shields.io/badge/SQLite-4A3426?style=for-the-badge&logo=sqlite&logoColor=white" /> | PostgreSQL in production and SQLite for fast tests; schema changes go through Alembic migrations (8 so far). |
| **Rules engine** | <img alt="Rules as code" src="https://img.shields.io/badge/Rules_as_code-8E3F27?style=for-the-badge&logo=json&logoColor=white" /> <img alt="JSON Schema" src="https://img.shields.io/badge/JSON_Schema-8E3F27?style=for-the-badge&logo=json&logoColor=white" /> | Dated, cited rule packs per state, scheme and year, validated against a schema in CI; evaluated by pure Python with no I/O. |
| **Documents** | <img alt="Tesseract OCR" src="https://img.shields.io/badge/Tesseract_OCR-6B5D4F?style=for-the-badge" /> <img alt="pypdf" src="https://img.shields.io/badge/pypdf-6B5D4F?style=for-the-badge" /> | Runs on the server, so land records never go to a third party; reads English and Kannada. |
| **Voice and AI** | <img alt="Bhashini" src="https://img.shields.io/badge/Bhashini-C9A03A?style=for-the-badge" /> <img alt="AI4Bharat Indic TTS" src="https://img.shields.io/badge/AI4Bharat_Indic_TTS-C9A03A?style=for-the-badge" /> <img alt="Lyzr Agent Studio" src="https://img.shields.io/badge/Lyzr_Agent_Studio-C9A03A?style=for-the-badge" /> | Government Indian-language speech for Kannada voice intake; the agent's model is swappable and optional. |
| **Delivery** | <img alt="Docker" src="https://img.shields.io/badge/Docker-1F3D2F?style=for-the-badge&logo=docker&logoColor=white" /> <img alt="Vercel" src="https://img.shields.io/badge/Vercel-1F3D2F?style=for-the-badge&logo=vercel&logoColor=white" /> <img alt="GitHub Actions" src="https://img.shields.io/badge/GitHub_Actions-1F3D2F?style=for-the-badge&logo=githubactions&logoColor=white" /> | One Compose file for development and one for production; the preview is a static site with an in-browser demo. |
| **Quality and security** | <img alt="pytest" src="https://img.shields.io/badge/pytest-2E5641?style=for-the-badge&logo=pytest&logoColor=white" /> <img alt="Ruff" src="https://img.shields.io/badge/Ruff-2E5641?style=for-the-badge&logo=ruff&logoColor=white" /> <img alt="mypy" src="https://img.shields.io/badge/mypy-2E5641?style=for-the-badge&logo=python&logoColor=white" /> <img alt="ESLint" src="https://img.shields.io/badge/ESLint-2E5641?style=for-the-badge&logo=eslint&logoColor=white" /> <img alt="CodeQL" src="https://img.shields.io/badge/CodeQL-2E5641?style=for-the-badge&logo=github&logoColor=white" /> <img alt="Dependabot" src="https://img.shields.io/badge/Dependabot-2E5641?style=for-the-badge&logo=dependabot&logoColor=white" /> | 139 tests, strict linting and typing, code scanning and dependency audits on every push. |

Every dependency is pinned or ranged in `frontend/package.json` and `backend/requirements.txt`, audited on every push, and kept current by Dependabot with grouped minor and patch updates.

## 07 — Getting started

### Prerequisites

| To | You need |
|---|---|
| Try the in-browser demo locally | Node 20 |
| Run the full stack | Docker with Compose, and Git |
| Work on the backend without Docker | Python 3.12; Tesseract with Kannada data for scanned documents |

### Option A — the demo, with nothing but Node

```bash
git clone https://github.com/SrijaMalhar/mane-maarga.git
cd mane-maarga/frontend
npm install && npm run dev        # http://localhost:5173 → Access the platform → step in
```

### Option B — the full stack

```bash
git clone https://github.com/SrijaMalhar/mane-maarga.git
cd mane-maarga
cp .env.example .env              # optional for local development; edit values before any deployment
docker compose up --build
```

| Service | URL |
|---|---|
| Web app | http://localhost:5173 |
| API | http://localhost:8000 |
| API docs (Swagger) | http://localhost:8000/docs |
| Health and readiness | http://localhost:8000/health · http://localhost:8000/ready |

On first launch, the app asks you to create the administrator account. To fill an **empty** workspace with synthetic families:

```bash
python3 scripts/seed_demo.py --username demo_admin --password 'choose-a-long-password'
```

To stop: `docker compose down`. Data stays in Docker volumes; `docker compose down -v` **permanently deletes all records**.

### Everyday commands

| Command | What it does |
|---|---|
| `make test` | backend tests, then the frontend type check and build |
| `make lint` | ruff, ruff format check and mypy; ESLint |
| `make rules-lint` | validates every rule pack: schema, sources, dates, Kannada text |
| `make eval` | runs MaargaDocBench |
| `make demo` | prints agent traces (happy path, recovery, blocked) with no API key |

### API at a glance

79 routes, each with the roles allowed to call it; the full list is generated from the code into [docs/API.md](docs/API.md) and pinned by a contract test. The ones that carry the design:

| Route | Who may call it | What it does |
|---|---|---|
| `POST /api/engine/ladder` | any signed-in role | Cash needed before each instalment, timing gap and true gap, with clause IDs |
| `POST /api/engine/affordability` | any signed-in role | Checks a gap loan against the 30% repayment cap on averaged income |
| `POST /api/documents/{id}/extract` | operator or admin | Reads a land record or sanction order and compares it with the case |
| `PATCH /api/construction-evidence/{id}/review` | operator or admin | Accepts or rejects a site photo; overruling a warning needs a reason |
| `POST /api/construction-evidence/{id}/shadow` | operator or admin | Compares a shadow traced on the photo with the sun at the claimed time and place |
| `POST /api/cases/{id}/agent/run` | operator or admin | Runs the agent on a case; every step is sealed |
| `POST /api/agent/runs/{id}/replay` | any signed-in role | Re-runs the reads to show whether the advice still holds |
| `POST /api/public/approvals/{token}/otp` | anyone with the link | Sends the family their one-time code |
| `POST /api/public/approvals/{token}/decision` | anyone with the link and the code | The family's yes or no |
| `POST /api/approvals/{id}/execute` | operator or admin | Runs an approved action exactly once, after re-checking its payload |
| `GET /api/public/progress/{token}` | anyone with the link | The family's page: stages and photos, never money or documents |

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
│   └── tests/                   # 148 tests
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

Running without Docker, and how to make common changes safely: [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md). Deploying: [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) and [docs/OPERATIONS.md](docs/OPERATIONS.md).

## 08 — Engineering decisions

Each decision is recorded with its context, the alternatives considered and the trade-offs, in [`docs/adr/`](docs/adr/).

| ADR | Decision | Why | Trade-off accepted |
|---|---|---|---|
| [0001](docs/adr/0001-rules-as-code.md) | Rules as code, in dated and cited packs | Every rupee and verdict must trace to a government source | Rules need a schema and a lint step, not just code |
| [0002](docs/adr/0002-agent-runtime.md) | The model picks tools; code does the arithmetic | A model cannot be trusted with money or eligibility | More steps than a single prompt, and stricter answers |
| [0003](docs/adr/0003-approval-gate.md) | A server-side approval gate with one executor | A prompt that says "ask first" can be bypassed; a gate in code cannot | Every gated action needs a policy entry and an executor path |
| [0004](docs/adr/0004-site-photo-checks.md) | Photo checks warn; a person decides | Catch reused or distant photos without punishing a phone with location off | Reviewers still have to look, with the evidence in front of them |
| [0005](docs/adr/0005-one-language-at-a-time.md) | One language at a time, Kannada all the way down | Families should be able to use the whole product in Kannada | Every new string needs a Kannada version before it can merge |
| [0006](docs/adr/0006-in-browser-demo.md) | The hosted demo runs in the browser | One click to try, no running costs, no real data on a server | The mock must be kept in step with the API |
| [0007](docs/adr/0007-shadow-check.md) | Read the sun from the photo's shadows | A date in a file can be edited; the light in the picture cannot | A person must trace the shadow; overcast photos cannot be checked |

### Kannada all the way down

Most bilingual apps translate labels and stop. Mane Maarga treats Kannada as a full interface:

- **One language at a time.** Every string is written as `tr('English', 'ಕನ್ನಡ')` at the point of use, so a screen is never half translated. Stage names, statuses, roles and people's names have their own Kannada forms.
- **Server text too.** Messages built on the server (warnings, audit lines, agent reasons) are matched by pattern and rendered in Kannada with their figures intact.
- **Numerals.** In Kannada mode, ₹1,20,000 becomes ₹೧,೨೦,೦೦೦, including inside screen-reader labels, tooltips and image descriptions.
- **Enforced.** A style lint (`npm run lint:style`) fails the build on user-facing text without Kannada, and the rule-pack lint does the same for clauses.

### Design language

<img src="docs/assets/palette.svg" width="760" alt="The palette: neeli lime #E5EBEC canvas, neem #1F3D2F for confirmed money and progress, laterite #A5442B as the accent, turmeric #C98F1A for milestones, stamp indigo #3A3F8C for official figures and clause IDs, red pen #C23A2B for corrections only" />

The colours come from the material of the houses themselves: the lime wash with *neeli* (indigo) on village walls, neem green, laterite brick and turmeric. Colour carries meaning, never decoration: indigo is reserved for official figures and clause IDs, red pen for corrections, and confirmed money is always neem. The type is Anek, designed for both Latin and Kannada, with Tiro Kannada for formal Kannada headings and IBM Plex Mono for every figure and ID.

### Built for the field

- **Phones first for families.** The family pages are designed for a small screen, work from the last saved copy when the signal drops, and have a *Sunlight* mode with higher contrast for reading outdoors.
- **Listen, not just read.** Loan and payment pages can be read aloud in Kannada.
- **Accessible by default.** Keyboard-operable tabs and dialogs, visible focus, Kannada screen-reader labels, and reduced motion respected throughout.
- **Nothing to install.** The full demo runs in the browser from one link, with no server and no account.

### Implementation details worth knowing

- **Money ladder.** For each stage, the cash a family must hold *before* its instalment lands is computed from the stage costs, the instalments and the family's own savings and loan, so the peak timing gap shows separately from the total gap.
- **Photo fingerprint.** A 16 × 16 greyscale thumbnail, compared by normalised RMS distance, separates a re-sent photo (about 0.02) from the nearest different photo (about 0.13). A 64-bit perceptual hash was tried first and could not.
- **Sun and shadow.** NOAA's solar position equations, in Python and identically in TypeScript, agree with an independent library to 0.001°. Height over shadow length gives the sun's elevation; it counts as fitting within ±10°, because a shadow seen at an angle measures roughly. Capture times are read as the phone's local clock (its EXIF offset, or India time), since a 5½-hour error would move the sun by 80°.
- **Sealed runs.** Each agent step stores `sha256(previous seal + canonical step)` and the outcome is sealed last, so changing one stored figure breaks the chain at that exact step.
- **Family links.** The link token is an HMAC of a stored nonce and is never stored itself; photos are re-encoded without GPS or camera data on the way out.
- **Visit routing.** Held-Karp gives the exact shortest visit order for up to 12 plots, and 2-opt beyond that.

## 09 — Testing and benchmarks

### Tests

**148 backend tests** run on every push, alongside ruff, mypy, the rule-pack lint, the benchmark, ESLint, a style lint that fails on any user-facing text without Kannada, and the frontend build.

| Area | What the tests try |
|---|---|
| **Approval gate** | an agent paying without approval, running an approved action twice, changing the payload after approval, expired codes, three wrong codes, self-approval |
| **Citation guard and recorder** | an answer with an invented figure or clause; editing one stored step; changing the outcome; a replay that must never re-run a write |
| **Money and rules** | the ladder, the 30% cap with existing loans, every eligibility rule and exclusion, no double-counting of sanctioned money |
| **Family links** | no consent, revoked links, photos stripped of GPS, a token that is never stored, staff previews not counted as visits |
| **API contract** | every route and method fixed in a fixture, so a route cannot appear or vanish unnoticed |

Full strategy, counts by area and known gaps: [docs/TESTING.md](docs/TESTING.md).

### MaargaDocBench

An open, synthetic benchmark for the document checks: Karnataka land records and PMAY-G sanction orders with planted OCR noise, missing fields, spelling variants and true mismatches, read by the real extractor. The same seed always gives the same numbers.

| Metric (500 documents, seed 7) | Result | Target |
|---|---:|---:|
| Field F1 | **0.994** | ≥ 0.90 |
| Mismatch recall | **1.000** | ≥ 0.90 |
| Mismatch precision | 0.648 | — |
| Spelling-variant false-alarm rate (lower is better) | 1.000 | — |

On its first run it caught a real bug: the village on every sanction order was read as "IN", because a pattern matched "GRAM" inside "GRAMIN". Fixing it took field F1 from 0.881 to 0.994. Spelling variants (*Kudur* and *Kuduru*) are the known weak spot, and the next component will be measured against them.

### Performance

| Endpoint (in-process, 500 calls) | p50 | p95 |
|---|---:|---:|
| `POST /api/engine/ladder` | 2.11 ms | 2.67 ms |
| `POST /api/engine/affordability` | 2.29 ms | 3.31 ms |
| `GET /api/public-data/pmayg/karnataka` | 1.38 ms | 2.12 ms |

Hardware, method and how to reproduce every number: [docs/BENCHMARKS.md](docs/BENCHMARKS.md).

### Continuous integration

```mermaid
flowchart TB
    P["push or pull request"] --> CIB & CIF & SEC
    W["every Monday"] --> SEC
    subgraph CIB["CI · backend"]
        direction LR
        B1["ruff · mypy"] --> B2["rule-pack lint"] --> B3["148 tests"] --> B4["MaargaDocBench"]
    end
    subgraph CIF["CI · frontend"]
        direction LR
        F1["ESLint · style lint"] --> F2["rule-pack sync"] --> F3["production build"]
    end
    subgraph SEC["Security"]
        direction LR
        S1["pip-audit"] --> S2["npm audit"] --> S3["CodeQL · Python and TypeScript"]
    end
```

## 10 — Security and privacy

Mane Maarga works with vulnerable families and public money, so the line between help and decision is part of the design.

### Threat model

| Threat | Safeguard | Proven by |
|---|---|---|
| Money moves without the family | Gated actions can only be *requested*; one executor runs them after the family's code, once | `test_agent_cannot_pay_or_submit_without_approval` |
| An approval is replayed or its payload changed | The payload hash is re-checked at execution, and an executed approval cannot run again | `test_tampered_payload_is_refused`, `test_happy_path_family_otp_runs_exactly_once` |
| A model invents a figure or a rule | The citation guard withholds any answer whose numbers or clauses no tool returned | `test_invented_figure_and_clause_are_blocked` |
| Someone quietly edits a record | Agent runs are sealed in a SHA-256 chain; the first changed step is named | `test_editing_a_stored_step_breaks_the_seal_at_that_step` |
| Instructions hidden in an uploaded document | Document text reaches the model only as quoted, untrusted data, and is flagged | `test_injection_guard_wraps_document_text_and_flags_instructions` |
| A reused, back-dated or wrong-site photo releases money | Where, when, reuse and sun checks; a shadow traced on the photo against the sun at the claimed time; overruling needs a written reason | `test_photo_checks.py` |
| A family's location or phone number leaks | Only the last four phone digits are stored; photos lose GPS on the family page; link tokens are never stored | `test_progress.py` |
| The wrong person takes an action | JWT sessions; admin, operator and viewer roles checked on the server | `test_api.py` |

### What is in place, and what is planned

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

### Responsible AI

- **People decide.** Agents can only create a pending approval request; payments, loans, submissions and document sharing need the family's own code, and status changes need an administrator.
- **Extraction is unverified until a reviewer confirms it.** Extracted fields are labelled as such, and only a person can mark a document verified.
- **Money rules are transparent.** Proposed funding is never counted as confirmed; existing loans are liabilities, not funding; the stage split is marked illustrative until the official schedule is in the rule pack.
- **Suggestions carry their evidence.** Each recommended action names the documents or figures behind it and the check that produced it.

> **Prototype status:** no independent security review yet. Use synthetic records only. Report vulnerabilities privately as described in [SECURITY.md](SECURITY.md).

## 11 — Limitations and roadmap

### Known limitations

| Limitation | Impact | Plan |
|---|---|---|
| The instalment split is illustrative | Per-stage ladder amounts are indicative | Cite Karnataka's official PMAY-G instalment order in the rule pack |
| Spelling variants are always flagged | Reviewers see false alarms (precision 0.65) | A Kannada-aware name matcher, measured by MaargaDocBench |
| Extraction is tested on generated, typed documents | Real Kannada scans will score lower | Kannada OCR, and scanned documents in MaargaDocBench v1 |
| The live preview is a mock API in the browser | It can drift from the real API | A hosted API with invented families only |
| No frontend unit or end-to-end tests | UI regressions are caught in review | Unit tests for the money and language layers; end-to-end runs of each role |
| Sign-in throttling is per process | More than one API process needs shared state | Redis-backed throttling |

### Roadmap

| Done | Next | Later |
|---|---|---|
| Full Kannada and English modes, approval gate, flight recorder, photo checks with sun and shadow, family page, security automation | Official instalment schedule, Kannada name matcher, Kannada OCR, frontend tests, a local voice for intake | District-level access, OTP sign-in for staff, encrypted storage, real SMS and payment channels, more states |

The full list, with what each step means for a family: [ROADMAP.md](ROADMAP.md). Every change is recorded in [CHANGELOG.md](CHANGELOG.md).

### Questions people ask

<details>
<summary><b>Is this an official government system?</b></summary>

No. It is an independent prototype built on public PMAY-G rules and figures. It does not connect to AwaasSoft, PFMS or any bank, and it sends no real SMS or payments; outbound messages go to a simulated outbox.
</details>

<details>
<summary><b>What does the AI actually decide?</b></summary>

Nothing. The model chooses which of 11 typed tools to call and writes the explanation. Code computes every amount and eligibility result from the cited rule pack, the citation guard withholds any answer it cannot trace, and money, loans and submissions need the family's own code.
</details>

<details>
<summary><b>Does it work without an AI provider?</b></summary>

Yes. Without a Lyzr key the agent runs on a scripted provider, and every safeguard, test and benchmark works the same. The hosted demo needs no key at all.
</details>

<details>
<summary><b>Can it be used for another state or scheme?</b></summary>

The engine reads rule packs by state, scheme and year (`rules_data/<STATE>/<scheme>/<year>.json`), so a new state is a new cited pack plus its language strings, not a code change. Only Karnataka's PMAY-G pack exists today.
</details>

<details>
<summary><b>Where does the families' data live?</b></summary>

In the demo, only in the browser tab. In a deployment, in your own PostgreSQL. Family pages never show money, documents or phone numbers, photos lose their location data before a family sees them, and only the last four digits of a phone number are stored.
</details>

## 12 — Contributing and license

Contributions are welcome. The short version of the rules in [CONTRIBUTING.md](CONTRIBUTING.md):

1. **No real people's data,** ever: not in code, fixtures, issues or screenshots.
2. **Code decides, the model explains.** Money, eligibility and approvals stay in cited rules and code.
3. **Every rule has a source,** with a clause ID and a date; `make rules-lint` checks it.
4. **Both languages, always.** Every string a person sees needs English and Kannada.

Bugs and ideas: [open an issue](https://github.com/SrijaMalhar/mane-maarga/issues/new/choose). Security problems: [SECURITY.md](SECURITY.md). Help: [SUPPORT.md](SUPPORT.md). Please follow the [Code of Conduct](CODE_OF_CONDUCT.md).

### Acknowledgements

- **Data:** Lok Sabha (Unstarred Question 3722, Aug 2025) and the Press Information Bureau, Ministry of Rural Development, for Karnataka's PMAY-G figures and scheme rules.
- **Language:** [Bhashini](https://bhashini.gov.in) for Indian-language speech, and AI4Bharat's Indic Parler-TTS for the recorded Kannada prompts.
- **Maps:** [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, Esri World Imagery, and India Post's [DIGIPIN](https://github.com/INDIAPOST-gov/digipin).
- **Photos:** village houses in the Konkan by urbzoo, on Wikimedia Commons under [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/); they stand in for the invented families ([credits](frontend/public/demo/families/CREDITS.md)).
- **Type and icons:** the Anek and Tiro Kannada typefaces, and Lucide icons.

### Citation and license

To cite Mane Maarga or MaargaDocBench, use [CITATION.cff](CITATION.cff) (GitHub's **Cite this repository** button). Released under the [MIT License](LICENSE).

---

<div align="center">

<img src="docs/assets/mascot.svg" width="48" alt="" />

**Every family deserves a safe place to call home.**
<br /><sub>ಪ್ರತಿಯೊಂದು ಕುಟುಂಬಕ್ಕೂ ಒಂದು ಸುರಕ್ಷಿತ ಮನೆ.</sub>

</div>

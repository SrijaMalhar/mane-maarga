# API reference

The API is FastAPI. When it runs, the full schema with request and response models is at **`/docs`** (Swagger UI) and **`/openapi.json`**. This page is the map: what exists, who may call it, and the rules that hold across all of it.

## Conventions

- **Base URL:** `http://localhost:8000` locally. All application routes start with `/api`.
- **Auth:** send `Authorization: Bearer <token>` from `POST /api/auth/login`. Tokens are HMAC-SHA256 JWTs that expire after 60 minutes (`MANE_MAARGA_JWT_TTL_MINUTES`).
- **Roles:** `admin` manages people, reads the audit trail and approves case-status changes; `operator` creates and updates cases, documents, funding and stages; `viewer` reads. Every route checks the role on the server; the frontend hiding a button is never the protection.
- **Errors:** `400` a refused approval step (replayed, expired, changed payload or wrong approver), `401` no or expired token, `403` wrong role, `404` not found, `409` a conflict such as a duplicate confirmed funding source or sharing without consent, `422` invalid input, `429` too many sign-in attempts. Bodies are `{"detail": ...}`.
- **Money** is in whole rupees. **Dates** are ISO 8601 in UTC.
- **Audit:** uploads, verifications, funding, stages, consent, users, approvals and analyses are recorded in the audit log with the user and time.
- **Request IDs:** each response has an `X-Request-ID`, also written to the structured request log.

## Things that hold everywhere

- **Gated actions never run from a normal route.** Payments, loans, instalment requests, portal submissions, sharing documents and case-status changes can only be *requested* (`POST /api/cases/{case_id}/approvals`). One executor runs them, once, after the family's one-time code or an administrator's decision, and only if the payload hash still matches. See [ADR 0003](adr/0003-approval-gate.md).
- **Rules engine answers carry their clauses.** `/api/engine/*` responses include the clause IDs and the rule pack they came from; `GET /api/engine/clauses/{clause_id}` returns the cited source.
- **The public log needs no link at all.** `/api/public/log/*` serves a signed, append-only Merkle log of executed approvals and verified stages, with no names or phone numbers; see [ADR 0008](adr/0008-transparency-log.md).
- **Public routes are token links for families.** They show only what the family needs, never money, documents or phone numbers, and stop working when the link is switched off.

## Routes

85 routes, generated from the code. `backend/tests/fixtures/routes_v1.txt` holds the same list, and a test fails if a route is added or removed without updating it.

### Sign-in and people

| Method | Path | Who can call it |
|---|---|---|
| `POST` | `/api/auth/bootstrap` | anyone |
| `POST` | `/api/auth/login` | anyone |
| `GET` | `/api/auth/me` | any signed-in role |
| `GET` | `/api/auth/status` | anyone |
| `GET` | `/api/auth/users` | admin |
| `POST` | `/api/auth/users` | admin |

### Cases and consent

| Method | Path | Who can call it |
|---|---|---|
| `GET` | `/api/cases` | any signed-in role |
| `POST` | `/api/cases` | operator or admin |
| `DELETE` | `/api/cases/{case_id}` | admin |
| `GET` | `/api/cases/{case_id}` | any signed-in role |
| `PATCH` | `/api/cases/{case_id}` | operator or admin |
| `GET` | `/api/cases/{case_id}/consent` | any signed-in role |
| `POST` | `/api/cases/{case_id}/consent` | operator or admin |

### Documents

| Method | Path | Who can call it |
|---|---|---|
| `GET` | `/api/cases/{case_id}/documents` | any signed-in role |
| `POST` | `/api/cases/{case_id}/documents` | operator or admin |
| `GET` | `/api/documents/{document_id}/download` | any signed-in role |
| `POST` | `/api/documents/{document_id}/extract` | operator or admin |
| `GET` | `/api/documents/{document_id}/extraction` | any signed-in role |
| `PATCH` | `/api/documents/{document_id}/verification` | operator or admin |

### Funding and money

| Method | Path | Who can call it |
|---|---|---|
| `GET` | `/api/cases/{case_id}/budget-plan` | any signed-in role |
| `POST` | `/api/cases/{case_id}/budget-plan` | operator or admin |
| `GET` | `/api/cases/{case_id}/finance-summary` | any signed-in role |
| `GET` | `/api/cases/{case_id}/funding` | any signed-in role |
| `POST` | `/api/cases/{case_id}/funding` | operator or admin |
| `GET` | `/api/schemes` | any signed-in role |

### Rules engine

| Method | Path | Who can call it |
|---|---|---|
| `POST` | `/api/engine/affordability` | any signed-in role |
| `GET` | `/api/engine/clauses/{clause_id}` | any signed-in role |
| `POST` | `/api/engine/eligibility` | any signed-in role |
| `POST` | `/api/engine/ladder` | any signed-in role |

### Construction and site photos

| Method | Path | Who can call it |
|---|---|---|
| `GET` | `/api/cases/{case_id}/construction-evidence` | any signed-in role |
| `GET` | `/api/cases/{case_id}/stages` | any signed-in role |
| `POST` | `/api/cases/{case_id}/stages` | operator or admin |
| `POST` | `/api/cases/{case_id}/stages/{stage_id}/evidence` | operator or admin |
| `GET` | `/api/construction-evidence/{evidence_id}/file` | any signed-in role |
| `PATCH` | `/api/construction-evidence/{evidence_id}/review` | operator or admin |
| `POST` | `/api/construction-evidence/{evidence_id}/shadow` | operator or admin |
| `PATCH` | `/api/stages/{stage_id}/status` | operator or admin |

### Approvals (gated actions)

| Method | Path | Who can call it |
|---|---|---|
| `POST` | `/api/approvals/{approval_id}/decide` | admin |
| `POST` | `/api/approvals/{approval_id}/execute` | operator or admin |
| `POST` | `/api/approvals/{approval_id}/link` | operator or admin |
| `GET` | `/api/cases/{case_id}/approvals` | any signed-in role |
| `POST` | `/api/cases/{case_id}/approvals` | operator or admin |
| `GET` | `/api/outbox` | operator or admin |

### Family links (no sign-in, token only)

| Method | Path | Who can call it |
|---|---|---|
| `DELETE` | `/api/cases/{case_id}/progress-link` | operator or admin |
| `GET` | `/api/cases/{case_id}/progress-link` | any signed-in role |
| `POST` | `/api/cases/{case_id}/progress-link` | operator or admin |
| `POST` | `/api/cases/{case_id}/progress-link/sms` | operator or admin |
| `GET` | `/api/public/approvals/{token}` | anyone |
| `POST` | `/api/public/approvals/{token}/decision` | anyone |
| `POST` | `/api/public/approvals/{token}/otp` | anyone |
| `GET` | `/api/public/progress/{token}` | anyone |
| `GET` | `/api/public/progress/{token}/photos/{evidence_id}` | anyone |
| `GET` | `/api/linked-cases` | operator or admin |
| `GET` | `/api/cases/{case_id}/satellite` | operator or admin |
| `GET` | `/api/public/log/checkpoint` | anyone |
| `GET` | `/api/public/log/entries` | anyone |
| `GET` | `/api/public/log/proof/{index}` | anyone |
| `GET` | `/api/public/log/consistency` | anyone |

### Agent runs and the flight recorder

| Method | Path | Who can call it |
|---|---|---|
| `GET` | `/api/agent/runs/{run_id}/recording` | any signed-in role |
| `POST` | `/api/agent/runs/{run_id}/replay` | any signed-in role |
| `GET` | `/api/cases/{case_id}/agent-plan` | any signed-in role |
| `POST` | `/api/cases/{case_id}/agent/run` | operator or admin |
| `GET` | `/api/cases/{case_id}/agent/runs` | any signed-in role |

### Decision support

| Method | Path | Who can call it |
|---|---|---|
| `GET` | `/api/cases/{case_id}/recovery-tasks` | any signed-in role |
| `POST` | `/api/cases/{case_id}/recovery-tasks` | operator or admin |
| `GET` | `/api/intelligence/evaluation/runs` | admin |
| `POST` | `/api/intelligence/evaluation/synthetic` | admin |
| `POST` | `/api/intelligence/intake` | any signed-in role |
| `GET` | `/api/intelligence/intake/{session_token}` | any signed-in role |
| `POST` | `/api/intelligence/intake/{session_token}/message` | any signed-in role |
| `GET` | `/api/intelligence/overview` | any signed-in role |
| `GET` | `/api/intelligence/schemes` | any signed-in role |
| `GET` | `/api/intelligence/state-packs` | any signed-in role |
| `PATCH` | `/api/recovery-tasks/{task_id}` | operator or admin |

### Speech

| Method | Path | Who can call it |
|---|---|---|
| `POST` | `/api/speech/asr` | any signed-in role |
| `GET` | `/api/speech/status` | any signed-in role |
| `POST` | `/api/speech/tts` | any signed-in role |

### Audit

| Method | Path | Who can call it |
|---|---|---|
| `GET` | `/api/audit` | admin |

### Tools for machine callers

| Method | Path | Who can call it |
|---|---|---|
| `GET` | `/api/tools/openapi.json` | `X-Service-Token` |
| `POST` | `/api/tools/{name}` | `X-Service-Token` |

### System and public data

| Method | Path | Who can call it |
|---|---|---|
| `GET` | `/api/public-data/pmayg/karnataka` | anyone |
| `GET` | `/api/system/version` | anyone |
| `GET` | `/health` | anyone |
| `GET` | `/metrics` | anyone |
| `GET` | `/ready` | anyone |

## Examples

Sign in and read cases:

```bash
TOKEN=$(curl -s -X POST localhost:8000/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"username": "demo_admin", "password": "choose-a-long-password"}' | jq -r .access_token)

curl -s localhost:8000/api/cases -H "Authorization: Bearer $TOKEN" | jq '.[0]'
```

The money ladder for a ₹5,00,000 house with ₹20,000 saved and the ₹70,000 scheme loan:

```bash
curl -s -X POST localhost:8000/api/engine/ladder -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"total_cost": 500000, "own_savings": 20000, "scheme_loan": 70000}' | jq '{funding_gap, peak_timing_gap}'
# {"funding_gap": 290000, "peak_timing_gap": 18000}
```

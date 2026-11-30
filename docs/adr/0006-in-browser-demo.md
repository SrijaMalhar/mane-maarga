# ADR 0006 — The hosted demo runs in the browser

**Status:** accepted · 20 Nov 2026

## Context
Judges, reviewers and recruiters need to try the product in one click, with no sign-up. A hosted API with a database costs money, needs care to keep running, and would hold whatever visitors type, which must never be a real family's data.

## Decision
The frontend includes a mock API, `frontend/src/lib/demo.ts`, that answers the same routes the real client calls. It ships with nine invented families at different stages in real Karnataka villages, the real rule packs and real public figures, and runs the same money ladder, approval flow, photo checks and agent trace. State is kept in the visitor's browser (`localStorage`) and can be reset. When no API answers, the explore page offers the demo; a self-hosted install uses the real API.

## Alternatives considered
- **A shared hosted API with seeded data.** Real end-to-end behaviour, but running costs, one visitor's changes affecting the next, and the risk of someone entering real personal data.
- **Screenshots and a video only.** Nothing to click, so nothing to judge.

## Consequences
- The live demo costs nothing to run and keeps no one's data on a server.
- The mock must be kept in step with the API. The route fixture and shared rule packs (`npm run check:rules`) reduce drift, but behaviour can still diverge, so changes to the API should be tried in both.
- Server-only parts (OCR on uploads, Lyzr, Bhashini when keys are absent) are simulated in the demo and labelled as such.

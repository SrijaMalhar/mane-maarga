# Testing

What is tested, how, and what is not. Everything here runs in CI on every push and pull request ([`ci.yml`](../.github/workflows/ci.yml)).

## Run the tests

```bash
make test                                   # backend tests, then frontend type check and build
cd backend && python -m pytest -q           # backend 208 tests; frontend 67 (Vitest) and 12 end-to-end (Playwright), about 15 seconds
cd backend && python -m pytest -q tests/test_approvals.py -k replay   # one area
make lint && make rules-lint && make eval   # the rest of CI's backend job
```

Tests use a throwaway SQLite database and a temporary upload folder created per test (`tests/conftest.py`), so they never touch your data and can run in any order.

## Strategy

**Unit tests** cover the parts that decide money and eligibility, where a wrong answer hurts a family: the money ladder, the 30% repayment cap, every eligibility rule and exclusion in the rule packs, photo checks (distance, capture time, reused picture) and the citation guard.

**API tests** go through the real FastAPI app with `TestClient`: sign-in, roles on every protected area, uploads, extraction, funding, stages, consent, family links and the approval gate. Sign-in is required on protected routes, and role refusals (a viewer writing, an operator doing admin work) are checked for the main areas, not yet for every route.

**Adversarial tests** try to break the safeguards, because these are the promises the product makes:

| The promise | Tests that try to break it |
|---|---|
| No money moves without the family | an agent paying or submitting without approval; an approved action asked to run a second time; the payload changed after approval; an expired code or approval; three wrong codes; an agent approving its own request |
| No unsourced figures | an agent answer with a rupee amount no tool returned, or a clause ID that does not exist, is withheld |
| Records can't be quietly edited | a sealed agent run with one stored figure changed fails verification at that exact step |
| Family links stay private | no consent means no link; a revoked link stops working; photos leave without GPS or camera data; the token is never stored |
| Instructions hidden in documents are ignored | text from uploads is wrapped as untrusted data before an agent sees it |

**Contract test.** `tests/test_routes.py` fails if any API route is added, removed or renamed without updating `tests/fixtures/routes_v1.txt` (`python backend/scripts/dump_routes.py`).

**Rule-pack checks.** `make rules-lint` validates every pack against its schema and fails on a clause with no source, no date, no Kannada text, or a duplicate ID. The frontend's copy is checked against the backend's with `npm run check:rules`.

**Benchmark.** MaargaDocBench runs in CI too; see [BENCHMARKS.md](BENCHMARKS.md).

## By area

| File | Tests | Covers |
|---|---|---|
| `test_api.py` | 39 | auth, roles, cases, consent, documents, extraction, funding, stages, audit |
| `test_tools.py` | 13 | every agent tool: arguments, results, no side effects |
| `test_progress.py` | 12 | family progress links: consent, revocation, privacy of photos |
| `test_approvals.py` | 11 | the approval gate: bypass, replay, tampering, expiry, wrong approver |
| `test_engine.py`, `test_rules.py` | 20 | money ladder, affordability, eligibility, rule packs |
| `test_recorder.py`, `test_runtime.py`, `test_agents.py` | 16 | agent runtime, citation guard, sealing, tamper detection, replay |
| `test_kannada_names.py` | 34 | Kannada script read into Latin letters, names compared by sound against the shared case list, a Kannada RTC read and matched to an English case |
| `test_rings.py` | 9 | linked cases: each kind of link, the weak-link threshold, chaining, and that only reviewers see names |
| `test_satellite.py` | 9 | the Sentinel-2 request, reading responses, changed, unchanged and cloudy readings, staying off without keys |
| `test_translog.py` | 6 | the public log: RFC 6962 test vectors, every proof for every size up to 33, forgeries, signatures, what gets logged and that it holds no names |
| `test_photo_checks.py` | 15 | where, when, reused-picture, light and shadow checks; the sun's position against reference values |
| `test_engine_api.py`, `test_speech.py`, `test_benchmark.py`, `test_routes.py` | 13 | engine endpoints, speech, benchmark regression, route contract |

Counts are test functions; pytest reports 208 because some are parametrised.

## Frontend checks

The frontend has no unit tests yet (it is on the [roadmap](../ROADMAP.md)). What runs instead:

- `tsc -b`: strict TypeScript across the app
- ESLint, including the React hooks rules
- `npm run lint:style`: fails on hype words, emoji, gradients, or a user-facing string with no Kannada
- the production build
- by hand before each release: every page opened in English and in Kannada and checked for text in the wrong language

## Known limitations

- No frontend unit or end-to-end tests in CI yet.
- Wrong-role refusals are tested for the main areas, not route by route.
- Tests run on SQLite; production uses PostgreSQL. Migrations are exercised by Docker Compose, not by the test suite.
- OCR is tested on generated documents, not real scanned Kannada land records, so real-world extraction will be weaker than the benchmark suggests.
- Bhashini and Lyzr are tested against mocks; their live APIs are not called in CI.


## Frontend tests (Vitest, `npm test`)

67 tests in `frontend/src/test`, run in CI: the sun against reference values; the Merkle log against the RFC 6962 vectors, every proof up to 17 leaves, forgeries, signatures and Python-identical JSON; one language at a time and Kannada numerals; Indian rupee grouping; light and shadow checks; DIGIPIN against India Post's own example; the shortest visit order against every permutation; linked cases; the satellite chart; the Kannada name matcher against the same case list as the backend; the money ladder pinned to the backend's numbers, including the first instalment at sanction; and the approval gate in the demo API (staff refused, codes and tries, runs once, logged publicly). Each suite was checked to fail when its code is deliberately broken.

## End-to-end tests (Playwright, `npm run e2e`)

Twelve tests drive the built demo in Chromium, in CI after the build:

- **Roles.** The field officer lands on Saroja's four stages. The reviewer reads a Kannada land record against an English case (the name matches by sound, the village is marked likely the same) and verifies it. The family approves the loan with the code from the simulated SMS, and the approval appears in the public log. A wrong code is refused and nothing reaches the log.
- **Language.** Every staff page in English has no Kannada script. In Kannada, headings are Kannada and no rupee amount uses Western digits.
- **Phones.** At 390 px no page is wider than the screen.
- **Accessibility.** axe finds no WCAG 2 A or AA violation on the landing page and ten main screens, in English and in Kannada.
- **Public log and linked cases.** The checkpoint signature and an inclusion proof verify in the browser, and a forged amount is rejected. Linked cases shows both sample patterns with their reasons.

The first run caught a real bug: the Reviewer entry opened a case with no documents. Setting the entry back to that case makes the reviewer test fail.

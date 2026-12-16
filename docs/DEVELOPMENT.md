# Development

How to run, change and check Mane Maarga on your own machine. For deploying it, see [DEPLOYMENT.md](DEPLOYMENT.md).

## Three ways to run it

| You want to | Run | Needs |
|---|---|---|
| Try the app with no setup | `cd frontend && npm install && npm run dev`, then **Access the platform** | Node 22 |
| Work on the whole stack | `docker compose up --build` | Docker with Compose |
| Work on the backend without Docker | see below | Python 3.12, optionally Tesseract |

### Frontend only (in-browser demo)

```bash
cd frontend
npm install
npm run dev            # http://localhost:5173
```

When no API answers at `VITE_API_BASE_URL` (default `http://localhost:8000`), the explore page offers the demo. The demo is a mock API inside the browser (`src/lib/demo.ts`) with nine invented families, real Karnataka figures and the real rule packs. It keeps its state in `localStorage` for that tab. See [ADR 0006](adr/0006-in-browser-demo.md).

### Full stack with Docker

```bash
cp .env.example .env    # optional locally; required values for any deployment
docker compose up --build
```

API on `:8000` (Swagger at `/docs`), web app on `:5173`, PostgreSQL 16 in a volume. The API container runs `alembic upgrade head` before it starts.

### Backend without Docker

```bash
cd backend
python3.12 -m venv .venv && source .venv/bin/activate
pip install -r requirements-dev.txt
export MANE_MAARGA_JWT_SECRET="$(python -c 'import secrets; print(secrets.token_urlsafe(48))')"
alembic upgrade head                 # SQLite at ./mane_maarga.db unless DATABASE_URL is set
uvicorn app.main:app --reload        # http://localhost:8000/docs
```

Document extraction reads PDFs that have a text layer with pypdf. Images and scanned PDFs need Tesseract with English and Kannada language data (`eng+kan`), plus Poppler for PDFs; without them, extraction returns "OCR engine is unavailable" and the reviewer checks the document by eye.

## Make targets

`make help` lists them. The ones you will use:

| Command | What it does |
|---|---|
| `make lint` | ruff, ruff format check and mypy on the backend; ESLint on the frontend |
| `make test` | backend tests, then the frontend type check and build |
| `make rules-lint` | validates every rule pack: schema, sources, dates, Kannada text, clause IDs |
| `make eval` | runs MaargaDocBench and writes `backend/benchmarks/results/` |
| `make demo` | prints agent traces (happy path, recovery, blocked) with the mock provider |
| `make fmt` | auto-formats the backend |

Frontend checks not covered by make:

```bash
cd frontend
npm run lint:style     # no hype words, emoji or gradients; every user-facing string in Kannada
npm run check:rules    # the frontend's copy of the rule packs matches the backend
npm run sync:rules     # copy them over after changing a rule pack
```

## Common changes

**A rule or an amount.** Edit the pack in `backend/app/engine/rules_data/`, give the clause an ID, an official source and an effective date, then run `make rules-lint`, `cd frontend && npm run sync:rules`, and the tests. See [ADR 0001](adr/0001-rules-as-code.md).

**An API route.** Add it to the right router in `backend/app/api/`, protect it with `Admin`, `Operator` or `Authenticated`, add tests, then run `python backend/scripts/dump_routes.py` so the route fixture matches. Update [API.md](API.md).

**A database model.** Change `backend/app/models.py`, then `cd backend && alembic revision -m "what changed"` and write the upgrade and downgrade by hand. Migrations are numbered `0001_…` onward.

**Text on screen.** Write it as a pair: `tr('English', 'ಕನ್ನಡ')` from `src/lib/lang.ts`. Statuses and roles go through `human()`, stage names through `stage()`, and sentences that arrive as data go in the phrase table in `lang.ts`. In Kannada a safety net converts any digits and demo names that slip through; don't rely on it for new text. See [ADR 0005](adr/0005-one-language-at-a-time.md).

**A gated action** (anything that moves money or leaves the system). Add it to `backend/app/policies/gated_actions.yaml` and to the executor in `backend/app/approvals/`. Never call it from a normal route. See [ADR 0003](adr/0003-approval-gate.md).

## Environment variables

The full list with explanations is in [`.env.example`](../.env.example) and the README. The ones that matter while developing:

| Variable | Default | Purpose |
|---|---|---|
| `DATABASE_URL` | `sqlite:///./mane_maarga.db` | Use PostgreSQL in production |
| `MANE_MAARGA_JWT_SECRET` | none | Required; at least 32 random characters outside development |
| `MANE_MAARGA_AGENT_PROVIDER` | `mock` | `lyzr` to use Lyzr Agent Studio |
| `VITE_API_BASE_URL` | `http://localhost:8000` | Where the frontend looks for the API |

## Tooling notes

- Python formatting and linting is ruff (120 columns); typing is mypy. Frontend linting is ESLint with the React hooks rules.
- `pre-commit install` runs ruff, ESLint and basic file checks before each commit.
- `.editorconfig` sets indentation and line endings; `.gitattributes` keeps line endings LF and images binary.

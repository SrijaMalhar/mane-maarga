# Contributing to Mane Maarga

Thank you for helping. Mane Maarga handles records about families and public money, so a few rules come before style preferences.

## Ground rules

- **No real people's data.** Never commit, paste into an issue, or attach a real family's name, phone number, Aadhaar number, land record or photo. Use the synthetic families in `scripts/seed_demo.py` and the in-browser demo.
- **Code decides, the model explains.** Eligibility, money and approvals live in code and rule packs, with a cited source. A change that lets a model decide any of these will not be merged.
- **Every rule has a source.** A new or changed rule in `backend/app/engine/rules_data/` needs a clause ID, the official source and its date. `make rules-lint` checks this.
- **Both languages, always.** Every string a person sees needs English and Kannada. In the frontend, write `tr('English', 'ಕನ್ನಡ')`; `npm run lint:style` fails on missing Kannada.

## Set up

```bash
git clone https://github.com/SrijaMalhar/mane-maarga.git
cd mane-maarga
docker compose up --build          # API on :8000, web app on :5173
pip install pre-commit && pre-commit install   # optional: lint on every commit
```

Frontend only, with the in-browser demo and no backend:

```bash
cd frontend && npm install && npm run dev
```

More detail, including running the backend without Docker, is in [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md).

## Before you open a pull request

Run what CI runs:

```bash
make lint          # ruff, ruff format --check, mypy, ESLint
make rules-lint    # rule packs: schema, sources, Kannada, clause IDs
make test          # backend tests and the frontend build
make eval          # MaargaDocBench
cd frontend && npm run lint:style && npm run check:rules
```

- Add or update tests for behaviour you change. Money, eligibility and approval code needs a test for the failure case, not only the happy path.
- If you add, remove or rename an API route, run `python backend/scripts/dump_routes.py` to update the route fixture, and say why in the pull request.
- If you change a database model, add an Alembic migration.
- Add a line to `CHANGELOG.md` for anything a user would notice.
- For a decision that is hard to reverse (a new dependency, a storage change, a new external service), add a short record in `docs/adr/`.

## Commits and pull requests

- Small commits, each one building and passing tests, with a message that says what changed and why.
- One topic per pull request. Fill in the template; screenshots in both languages for UI changes.

## Reporting problems

- Bugs and ideas: [open an issue](https://github.com/SrijaMalhar/mane-maarga/issues/new/choose).
- Security problems: **do not open a public issue.** Follow [SECURITY.md](SECURITY.md).

By contributing you agree that your work is released under the [MIT License](LICENSE) and that you will follow the [Code of Conduct](CODE_OF_CONDUCT.md).

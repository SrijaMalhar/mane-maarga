"""Write every API route as "METHOD /path", sorted, to the fixture tests/test_routes.py checks.

Run after adding, removing or renaming a route, and say why in the pull request:

    python scripts/dump_routes.py            # rewrite tests/fixtures/routes_v1.txt
    python scripts/dump_routes.py --check    # exit 1 if the fixture is out of date
"""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.main import app  # noqa: E402

FIXTURE = Path(__file__).resolve().parents[1] / "tests" / "fixtures" / "routes_v1.txt"


def routes() -> str:
    spec = app.openapi()
    return "\n".join(sorted(f"{method.upper()} {path}" for path, ops in spec["paths"].items() for method in ops))


if __name__ == "__main__":
    current = routes()
    if "--check" in sys.argv:
        same = FIXTURE.read_text().strip() == current
        print("Route fixture is up to date." if same else "Route fixture is out of date: run scripts/dump_routes.py")
        sys.exit(0 if same else 1)
    FIXTURE.write_text(current + "\n")
    print(f"Wrote {len(current.splitlines())} routes to tests/fixtures/{FIXTURE.name}")

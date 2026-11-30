"""Latency of the rules engine endpoints through the real app, in-process. See docs/BENCHMARKS.md.

DATABASE_URL=sqlite:////tmp/bench.db MANE_MAARGA_JWT_SECRET=<32+ chars> python scripts/bench_engine.py
"""

import io
import logging
import statistics
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
logging.disable(logging.CRITICAL)

from fastapi.testclient import TestClient  # noqa: E402

from app.database import Base, engine  # noqa: E402
from app.main import app  # noqa: E402

WARMUP, RUNS = 20, 500


def main() -> None:
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    quiet, real = io.StringIO(), sys.stdout
    sys.stdout = quiet  # the request log prints one line per call
    with TestClient(app) as c:
        boot = {"username": "benchadmin", "email": "bench@example.test", "password": "Bench-password-123456"}
        c.headers["Authorization"] = "Bearer " + c.post("/api/auth/bootstrap", json=boot).json()["access_token"]
        calls = {
            "POST /api/engine/ladder": lambda: c.post(
                "/api/engine/ladder", json={"total_cost": 500000, "own_savings": 20000, "scheme_loan": 70000}
            ),
            "POST /api/engine/affordability": lambda: c.post(
                "/api/engine/affordability",
                json={
                    "monthly_income": [10000] * 12,
                    "existing_loans": [{"name": "loan", "principal": 70000, "rate_pa": 0.07, "months": 60}],
                    "requested": 150000,
                    "rate_pa": 0.12,
                    "months": 60,
                },
            ),
            "GET /api/public-data/pmayg/karnataka": lambda: c.get("/api/public-data/pmayg/karnataka"),
        }
        lines = []
        for name, call in calls.items():
            for _ in range(WARMUP):
                assert call().status_code == 200
            ms = []
            for _ in range(RUNS):
                start = time.perf_counter()
                call()
                ms.append((time.perf_counter() - start) * 1000)
            ms.sort()
            p50, p95 = ms[len(ms) // 2 - 1], ms[int(len(ms) * 0.95) - 1]
            lines.append(f"{name}: mean {statistics.mean(ms):.2f} ms, p50 {p50:.2f} ms, p95 {p95:.2f} ms")
    sys.stdout = real
    print("\n".join(lines))
    Base.metadata.drop_all(bind=engine)


if __name__ == "__main__":
    main()

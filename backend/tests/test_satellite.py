"""From orbit: the request we send, the response we read, the reading we give, and staying off without keys."""

import json
from datetime import date

from app import satellite as sat
from tests.test_photo_checks import BIDADI


def _item(day, ndvi, ndbi, n=16, missing=0):
    return {
        "interval": {"from": f"{day}T00:00:00Z", "to": f"{day}T23:59:59Z"},
        "outputs": {
            "indices": {
                "bands": {
                    "ndvi": {"stats": {"mean": ndvi, "sampleCount": n, "noDataCount": missing}},
                    "ndbi": {"stats": {"mean": ndbi, "sampleCount": n, "noDataCount": missing}},
                }
            }
        },
    }


def test_the_square_is_forty_metres_around_the_pin():
    w, s, e, n = sat.bbox(*BIDADI)
    assert abs((n - s) * 111_320 - 40) < 0.5 and s < BIDADI[0] < n and w < BIDADI[1] < e


def test_the_request_masks_clouds_and_asks_for_ten_day_means():
    r = sat.stats_request(*BIDADI, date(2026, 6, 1), date(2026, 12, 1))
    assert r["input"]["data"][0]["type"] == "sentinel-2-l2a"
    assert r["aggregation"]["aggregationInterval"]["of"] == "P10D"
    assert "SCL" in r["aggregation"]["evalscript"] and "B11" in r["aggregation"]["evalscript"]


def test_cloudy_and_empty_intervals_are_read_correctly():
    rows = sat.parse(
        {
            "data": [
                _item("2026-06-01", 0.5, -0.2),
                _item("2026-06-11", 0.4, -0.1, missing=12),
                {"interval": {"from": "x", "to": "y"}, "outputs": {}},
            ]
        }
    )
    assert [r["valid"] for r in rows] == [1.0, 0.25] and rows[0]["ndvi"] == 0.5


def test_a_cleared_and_built_plot_reads_as_changed():
    series = sat.parse(
        {
            "data": [
                _item("2026-05-01", 0.55, -0.25),
                _item("2026-05-21", 0.52, -0.22),
                _item("2026-10-01", 0.31, -0.08),
                _item("2026-10-21", 0.30, -0.05),
                _item("2026-11-10", 0.28, -0.04),
            ]
        }
    )
    r = sat.assess(series, date(2026, 6, 15))
    assert r["state"] == "changed" and r["ndbi_change"] > 0.1 and r["ndvi_change"] < -0.1


def test_a_plot_that_never_changed_reads_as_unchanged():
    series = sat.parse(
        {
            "data": [
                _item("2026-05-01", 0.55, -0.25),
                _item("2026-05-21", 0.54, -0.24),
                _item("2026-10-01", 0.55, -0.25),
                _item("2026-10-21", 0.545, -0.245),
            ]
        }
    )
    assert sat.assess(series, date(2026, 6, 15))["state"] == "unchanged"


def test_too_many_clouds_is_unclear_not_a_guess():
    series = sat.parse(
        {
            "data": [
                _item("2026-05-01", 0.55, -0.25),
                _item("2026-10-01", 0.3, -0.05, missing=10),
                _item("2026-10-21", 0.3, -0.05),
            ]
        }
    )
    r = sat.assess(series, date(2026, 6, 15))
    assert r["state"] == "unclear" and r["reason"] == "too_few_clear_passes"


def test_fetch_gets_a_token_then_the_statistics(monkeypatch):
    monkeypatch.setenv("MANE_MAARGA_CDSE_CLIENT_ID", "id")
    monkeypatch.setenv("MANE_MAARGA_CDSE_CLIENT_SECRET", "secret")
    calls = []

    def post(url, headers, body):
        calls.append((url, headers))
        return {"access_token": "t"} if url == sat.TOKEN_URL else {"data": [_item("2026-05-01", 0.5, -0.2)]}

    rows = sat.fetch(*BIDADI, date(2026, 5, 1), date(2026, 6, 1), post=post)
    assert (
        [u for u, _ in calls] == [sat.TOKEN_URL, sat.STATS_URL]
        and calls[1][1]["Authorization"] == "Bearer t"
        and len(rows) == 1
    )


def test_the_route_says_it_is_off_without_keys(client):
    cid = client.post(
        "/api/cases",
        json={
            "beneficiary_name": "Orbit Test (sample)",
            "village": "Bidadi",
            "taluk": "Ramanagara",
            "plot_lat": BIDADI[0],
            "plot_lon": BIDADI[1],
        },
    ).json()["id"]
    r = client.get(f"/api/cases/{cid}/satellite").json()
    assert r["configured"] is False and r["state"] == "off"


def test_the_route_reads_the_plot_when_switched_on(client, monkeypatch):
    monkeypatch.setenv("MANE_MAARGA_CDSE_CLIENT_ID", "id")
    monkeypatch.setenv("MANE_MAARGA_CDSE_CLIENT_SECRET", "secret")
    monkeypatch.setattr(
        sat,
        "fetch",
        lambda *a, **k: sat.parse(
            {
                "data": [
                    _item("2020-01-01", 0.55, -0.25),
                    _item("2020-01-21", 0.54, -0.24),
                    _item("2099-01-01", 0.3, -0.05),
                    _item("2099-01-21", 0.3, -0.04),
                ]
            }
        ),
    )
    cid = client.post(
        "/api/cases",
        json={
            "beneficiary_name": "Orbit Test (sample)",
            "village": "Bidadi",
            "taluk": "Ramanagara",
            "plot_lat": BIDADI[0],
            "plot_lon": BIDADI[1],
        },
    ).json()["id"]
    r = client.get(f"/api/cases/{cid}/satellite").json()
    assert r["configured"] and r["state"] == "changed" and json.dumps(r)

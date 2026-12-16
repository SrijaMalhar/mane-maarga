"""From orbit: did the ground at the plot change after sanction? Sentinel-2, via the Copernicus Data Space.

Two indices over a small square around the plot pin, every ten days, clouds masked out:
- NDVI = (NIR - red) / (NIR + red): green cover. Clearing a plot and building on it lowers it.
- NDBI = (SWIR - NIR) / (SWIR + NIR): built-up surface. Concrete, brick and sheet roofs raise it.

The honest limit: Sentinel-2 pixels are 10 m (red, NIR) and 20 m (SWIR). A 25 sq m house is smaller than one
SWIR pixel, so this sees "ground cleared and something hard appeared", not "a roof of this size at this stage".
It is supporting evidence for a reviewer, never a verdict, and the thresholds below are not yet calibrated
against houses whose stages are known.

Needs a free Copernicus Data Space account: MANE_MAARGA_CDSE_CLIENT_ID and MANE_MAARGA_CDSE_CLIENT_SECRET
(an OAuth client). Without them the check says it is switched off. The HTTP calls are not exercised by the
tests, which use recorded-shape responses; check them against the live service before relying on this.
"""

from __future__ import annotations

import json
import math
import statistics
import urllib.parse
import urllib.request
from collections.abc import Callable
from datetime import date, timedelta
from typing import Any

from .core.config import env

TOKEN_URL = "https://identity.dataspace.copernicus.eu/auth/realms/CDSE/protocol/openid-connect/token"
STATS_URL = "https://sh.dataspace.copernicus.eu/api/v1/statistics"
HALF_SIDE_M = 20.0  # a 40 m square around the pin: the plot and its edges
MIN_VALID = 0.6  # an interval counts when at least 60% of its pixels are cloud-free
CHANGE = 0.05  # NDBI up and NDVI down by at least this much: something changed
STEADY = 0.02  # both within this: nothing changed

# Sentinel Hub evalscript: NDVI and NDBI, with clouds, shadows and snow masked by the scene classification layer.
EVALSCRIPT = """//VERSION=3
function setup() {
  return { input: [{ bands: ["B04", "B08", "B11", "SCL", "dataMask"] }],
           output: [{ id: "indices", bands: ["ndvi", "ndbi"] }, { id: "dataMask", bands: 1 }] };
}
function evaluatePixel(s) {
  const cloud = [3, 8, 9, 10, 11].includes(s.SCL);
  const ndvi = (s.B08 - s.B04) / (s.B08 + s.B04);
  const ndbi = (s.B11 - s.B08) / (s.B11 + s.B08);
  return { indices: [ndvi, ndbi], dataMask: [s.dataMask && !cloud ? 1 : 0] };
}"""


def configured() -> bool:
    return bool(env("CDSE_CLIENT_ID") and env("CDSE_CLIENT_SECRET"))


def bbox(lat: float, lon: float, half_m: float = HALF_SIDE_M) -> list[float]:
    dlat = half_m / 111_320
    dlon = half_m / (111_320 * math.cos(math.radians(lat)))
    return [round(lon - dlon, 6), round(lat - dlat, 6), round(lon + dlon, 6), round(lat + dlat, 6)]


def stats_request(lat: float, lon: float, start: date, end: date) -> dict[str, Any]:
    return {
        "input": {
            "bounds": {"bbox": bbox(lat, lon), "properties": {"crs": "http://www.opengis.net/def/crs/EPSG/0/4326"}},
            "data": [{"type": "sentinel-2-l2a", "dataFilter": {"maxCloudCoverage": 60}}],
        },
        "aggregation": {
            "timeRange": {"from": f"{start.isoformat()}T00:00:00Z", "to": f"{end.isoformat()}T23:59:59Z"},
            "aggregationInterval": {"of": "P10D"},
            "evalscript": EVALSCRIPT,
            "resx": 10,
            "resy": 10,
        },
        "calculations": {"default": {}},
    }


def parse(response: dict[str, Any]) -> list[dict[str, Any]]:
    """One row per ten-day interval that has data: its dates, mean NDVI and NDBI, and the cloud-free share."""
    out = []
    for item in response.get("data", []):
        bands = item.get("outputs", {}).get("indices", {}).get("bands", {})
        nd, nb = bands.get("ndvi", {}).get("stats", {}), bands.get("ndbi", {}).get("stats", {})
        n, missing = nd.get("sampleCount", 0), nd.get("noDataCount", 0)
        if not n or nd.get("mean") is None or nb.get("mean") is None:
            continue
        out.append(
            {
                "from": item["interval"]["from"][:10],
                "to": item["interval"]["to"][:10],
                "ndvi": round(float(nd["mean"]), 4),
                "ndbi": round(float(nb["mean"]), 4),
                "valid": round((n - missing) / n, 2),
            }
        )
    return out


def assess(series: list[dict[str, Any]], sanctioned: date) -> dict[str, Any]:
    """Before sanction against the last three clear passes. A reading, with its numbers, never a verdict."""
    clear = [r for r in series if r["valid"] >= MIN_VALID]
    before = [r for r in clear if date.fromisoformat(r["to"]) <= sanctioned]
    after = [r for r in clear if date.fromisoformat(r["from"]) > sanctioned][-3:]
    out: dict[str, Any] = {"clear_passes": len(clear), "before": len(before), "after": len(after), "series": series}
    if len(before) < 2 or len(after) < 2:
        return {**out, "state": "unclear", "reason": "too_few_clear_passes"}
    d_ndvi = statistics.median(r["ndvi"] for r in after) - statistics.median(r["ndvi"] for r in before)
    d_ndbi = statistics.median(r["ndbi"] for r in after) - statistics.median(r["ndbi"] for r in before)
    out.update(ndvi_change=round(d_ndvi, 3), ndbi_change=round(d_ndbi, 3))
    if d_ndbi >= CHANGE and d_ndvi <= -CHANGE:
        return {**out, "state": "changed", "reason": "cleared_and_built_up"}
    if abs(d_ndbi) < STEADY and abs(d_ndvi) < STEADY:
        return {**out, "state": "unchanged", "reason": "no_change_seen"}
    return {**out, "state": "unclear", "reason": "mixed_signal"}


Post = Callable[[str, dict[str, str], bytes], dict[str, Any]]


def _post(url: str, headers: dict[str, str], body: bytes) -> dict[str, Any]:
    req = urllib.request.Request(url, data=body, headers=headers, method="POST")
    with urllib.request.urlopen(req, timeout=30) as resp:  # noqa: S310 (fixed https URLs)
        return json.loads(resp.read())


def fetch(lat: float, lon: float, start: date, end: date, post: Post = _post) -> list[dict[str, Any]]:
    form = urllib.parse.urlencode(
        {
            "grant_type": "client_credentials",
            "client_id": env("CDSE_CLIENT_ID"),
            "client_secret": env("CDSE_CLIENT_SECRET"),
        }
    ).encode()
    token = post(TOKEN_URL, {"Content-Type": "application/x-www-form-urlencoded"}, form)["access_token"]
    body = json.dumps(stats_request(lat, lon, start, end)).encode()
    return parse(post(STATS_URL, {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}, body))


def window(sanctioned: date, today: date) -> tuple[date, date]:
    """From four months before sanction, to see the plot as it was, until today."""
    return sanctioned - timedelta(days=120), today

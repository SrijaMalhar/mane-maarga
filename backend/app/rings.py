"""Linked cases: patterns no single case shows, found by joining cases into a graph of shared evidence.

Each link says exactly why two cases are joined, with the photos or pins behind it:
- same_picture   one site photo filed for two families (fingerprint distance under SAME_PICTURE)
- same_plot      two families pinned to one plot (pins within SAME_PLOT_M)
- taken_at_other a photo for one family taken at another family's plot
- impossible_trip one officer's photos for two families, too far apart for the time between them
- shared_phone   the same last four phone digits in the same village (weak on its own)

Cases joined by links form a group; a group is reported when its links weigh at least REPORT_AT, so a
weak link alone never accuses anyone. Groups are leads for a reviewer, never findings: every link can
have an innocent reason (neighbours sharing a phone, an officer correcting a mis-filed photo).
Pure functions, no I/O. Pairwise, which is fine for a taluk; a district would index by location first.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from itertools import combinations

from .photo_checks import SAME_PICTURE, distance_m, picture_distance

SAME_PLOT_M = 15.0
AT_PLOT_M = 30.0  # a photo this close to another family's pin was taken at their plot
OWN_PLOT_FAR_M = 200.0  # ...and this far from its own family's pin
MAX_KMH = 80.0  # faster than a two-wheeler or jeep can manage between villages
MIN_TRIP_KM = 2.0
WEIGHT = {"same_picture": 3, "same_plot": 3, "taken_at_other": 2, "impossible_trip": 2, "shared_phone": 1}
REPORT_AT = 3


@dataclass
class Link:
    a: int
    b: int
    kind: str
    detail: dict
    photos: list[int] = field(default_factory=list)


def _pin(c: dict) -> tuple[float, float] | None:
    return (
        (float(c["plot_lat"]), float(c["plot_lon"]))
        if c.get("plot_lat") is not None and c.get("plot_lon") is not None
        else None
    )


def _where(p: dict, cases: dict[int, dict]) -> tuple[float, float] | None:
    if p.get("gps_lat") is not None and p.get("gps_lon") is not None:
        return (float(p["gps_lat"]), float(p["gps_lon"]))
    return _pin(cases.get(p["case_id"], {}))


def links(cases: list[dict], photos: list[dict]) -> list[Link]:
    by_id = {c["id"]: c for c in cases}
    out: list[Link] = []
    for x, y in combinations(cases, 2):
        px, py = _pin(x), _pin(y)
        if px and py and (d := distance_m(*px, *py)) <= SAME_PLOT_M:
            out.append(Link(x["id"], y["id"], "same_plot", {"metres": round(d, 1)}))
        if (
            x.get("phone_last4")
            and x.get("phone_last4") == y.get("phone_last4")
            and (x.get("village") or "").lower() == (y.get("village") or "").lower()
        ):
            out.append(Link(x["id"], y["id"], "shared_phone", {"last4": x["phone_last4"], "village": x.get("village")}))
    for p, q in combinations(photos, 2):
        if p["case_id"] == q["case_id"]:
            continue
        a, b = sorted((p["case_id"], q["case_id"]))
        if (
            p.get("fingerprint")
            and q.get("fingerprint")
            and (pd := picture_distance(p["fingerprint"], q["fingerprint"])) < SAME_PICTURE
        ):
            out.append(Link(a, b, "same_picture", {"distance": round(pd, 3)}, [p["id"], q["id"]]))
        if (
            p.get("uploaded_by")
            and p.get("uploaded_by") == q.get("uploaded_by")
            and p.get("taken_at")
            and q.get("taken_at")
        ):
            wp, wq = _where(p, by_id), _where(q, by_id)
            if wp and wq:
                km = distance_m(*wp, *wq) / 1000
                hours = abs((p["taken_at"] - q["taken_at"]).total_seconds()) / 3600
                if km >= MIN_TRIP_KM and (hours == 0 or km / hours > MAX_KMH):
                    out.append(
                        Link(
                            a,
                            b,
                            "impossible_trip",
                            {
                                "km": round(km, 1),
                                "minutes": round(hours * 60),
                                "kmh": None if hours == 0 else round(km / hours),
                                "by": p["uploaded_by"],
                            },
                            [p["id"], q["id"]],
                        )
                    )
    for p in photos:  # taken at someone else's plot
        own = _pin(by_id.get(p["case_id"], {}))
        if p.get("gps_lat") is None or p.get("gps_lon") is None:
            continue
        at = (float(p["gps_lat"]), float(p["gps_lon"]))
        if own and distance_m(*at, *own) < OWN_PLOT_FAR_M:
            continue
        for c in cases:
            pin = _pin(c)
            if c["id"] != p["case_id"] and pin and (d := distance_m(*at, *pin)) <= AT_PLOT_M:
                a, b = sorted((p["case_id"], c["id"]))
                out.append(
                    Link(
                        a,
                        b,
                        "taken_at_other",
                        {"photo_case": p["case_id"], "plot_of": c["id"], "metres": round(d, 1)},
                        [p["id"]],
                    )
                )
    return out


def find_groups(cases: list[dict], photos: list[dict]) -> list[dict]:
    """Connected groups of linked cases, strongest first, with every link that joins them."""
    ls = links(cases, photos)
    parent: dict[int, int] = {}

    def find(i: int) -> int:
        parent.setdefault(i, i)
        while parent[i] != i:
            parent[i] = parent[parent[i]]
            i = parent[i]
        return i

    for link in ls:
        parent[find(link.a)] = find(link.b)
    groups: dict[int, list[Link]] = {}
    for link in ls:
        groups.setdefault(find(link.a), []).append(link)
    out = []
    for members in groups.values():
        strength = sum(WEIGHT[x.kind] for x in members)
        if strength < REPORT_AT:
            continue
        ids = sorted({i for x in members for i in (x.a, x.b)})
        out.append(
            {
                "key": "-".join(map(str, ids)),
                "cases": ids,
                "strength": strength,
                "kinds": sorted({x.kind for x in members}),
                "links": [
                    {
                        "a": x.a,
                        "b": x.b,
                        "kind": x.kind,
                        "weight": WEIGHT[x.kind],
                        "detail": x.detail,
                        "photos": x.photos,
                    }
                    for x in members
                ],
            }
        )
    return sorted(out, key=lambda g: (-g["strength"], g["cases"]))

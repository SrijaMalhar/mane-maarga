"""Site photo checks: distance from the plot, capture time, and the same picture used twice."""

import io
from datetime import UTC, datetime, timedelta

from PIL import Image, ImageDraw

from app.engine.sun import IST, solar_position, times_at_elevation
from app.photo_checks import SAME_PICTURE, distance_m, picture_distance, read_photo

BIDADI = (12.7960, 77.3905)


def daylight(days_ago: int = 0) -> datetime:
    """11 am in India on a recent day that has already happened: the light check stays quiet."""
    t = datetime.now(IST).replace(hour=11, minute=0, second=0, microsecond=0) - timedelta(days=days_ago)
    if t > datetime.now(IST):
        t -= timedelta(days=1)
    return t.astimezone(UTC)


def jpeg(seed: int, lat: float | None = None, lon: float | None = None, taken: datetime | None = None) -> bytes:
    im = Image.new("RGB", (320, 240), (140, 180, 220))
    d = ImageDraw.Draw(im)
    for i in range(6):  # a different picture per seed
        x = (seed * 53 + i * 47) % 280
        d.rectangle([x, 120 + i * 15, x + 40, 240], fill=((seed * 40 + i * 30) % 255, 90, 60))
    exif = Image.Exif()
    if lat is not None and lon is not None:

        def dms(v: float):
            v = abs(v)
            d_, m = int(v), int((v % 1) * 60)
            return (float(d_), float(m), round(((v % 1) * 60 - m) * 60, 2))

        exif[0x8825] = {1: "N" if lat >= 0 else "S", 2: dms(lat), 3: "E" if lon >= 0 else "W", 4: dms(lon)}
    if taken:
        exif[0x0132] = taken.astimezone(IST).strftime("%Y:%m:%d %H:%M:%S")  # a phone in India writes local time
    buf = io.BytesIO()
    im.save(buf, "JPEG", exif=exif, quality=90)
    return buf.getvalue()


def setup_stage(client, plot=BIDADI, name="Saroja B"):
    body = {"beneficiary_name": name, "village": "Bidadi", "taluk": "Ramanagara", "estimated_cost": 340000}
    if plot:
        body |= {"plot_lat": plot[0], "plot_lon": plot[1]}
    cid = client.post("/api/cases", json=body).json()["id"]
    sid = client.post(
        f"/api/cases/{cid}/stages", json={"stage_code": "plinth", "stage_name": "Plinth", "planned_cost": 85000}
    ).json()["id"]
    return cid, sid


def upload(client, cid, sid, content, name="site.jpg"):
    r = client.post(f"/api/cases/{cid}/stages/{sid}/evidence", files={"file": (name, content, "image/jpeg")})
    assert r.status_code == 201, r.text
    return r.json()


def test_read_photo_gets_gps_time_and_fingerprint():
    t = datetime(2026, 11, 25, 10, 42, tzinfo=UTC)
    meta = read_photo(jpeg(1, 12.7962, 77.3907, t))
    assert meta["taken_at"] == t and len(meta["fingerprint"]) == 512
    assert distance_m(*BIDADI, meta["gps_lat"], meta["gps_lon"]) < 40


def test_a_fresh_photo_at_the_plot_has_no_warnings(client):
    cid, sid = setup_stage(client)
    ev = upload(client, cid, sid, jpeg(2, 12.7962, 77.3907, daylight()))
    c = ev["checks"]
    assert c["flags"] == [] and c["where"]["state"] == "at_plot" and c["where"]["distance_m"] < 150
    assert c["when"]["state"] == "fresh" and c["reused"]["state"] == "unique"
    ok = client.patch(f"/api/construction-evidence/{ev['id']}/review", json={"status": "accepted"})
    assert ok.status_code == 200


def test_far_and_old_photos_are_flagged(client):
    cid, sid = setup_stage(client)
    kudur = (13.0490, 77.1470)  # about 38 km from the plot
    ev = upload(client, cid, sid, jpeg(3, *kudur, daylight(90)))
    c = ev["checks"]
    assert set(c["flags"]) == {"where", "when"}
    assert c["where"]["state"] == "far" and c["where"]["distance_m"] > 30000
    assert c["when"]["state"] == "stale" and c["when"]["days_before_upload"] > 80


def test_the_same_picture_for_two_families_is_caught_on_both(client):
    cid1, sid1 = setup_stage(client, name="Gowramma")
    cid2, sid2 = setup_stage(client, name="Saroja B")
    now = daylight()
    first = upload(client, cid1, sid1, jpeg(4, 12.7962, 77.3907, now))
    again = upload(client, cid2, sid2, jpeg(4, 12.7962, 77.3907, now), name="walls-new.jpg")
    assert again["checks"]["reused"]["state"] == "reused"
    m = again["checks"]["reused"]["matches"][0]
    assert m["evidence_id"] == first["id"] and m["who"] == "Gowramma" and m["same_case"] is False
    listed = client.get(f"/api/cases/{cid1}/construction-evidence").json()
    assert "reused" in listed[0]["checks"]["flags"]  # the earlier photo now shows the warning too
    blocked = client.patch(f"/api/construction-evidence/{again['id']}/review", json={"status": "accepted"})
    assert blocked.status_code == 422 and "reused" in blocked.json()["detail"]


def test_without_a_plot_pin_location_is_not_flagged(client):
    cid, sid = setup_stage(client, plot=None)
    ev = upload(client, cid, sid, jpeg(5, 12.7962, 77.3907, daylight()))
    assert ev["checks"]["where"]["state"] == "no_plot" and "where" not in ev["checks"]["flags"]


def test_a_resized_recompressed_copy_is_the_same_picture_but_another_photo_is_not():
    original = jpeg(6)
    im = Image.open(io.BytesIO(original)).resize((200, 150))
    buf = io.BytesIO()
    im.save(buf, "JPEG", quality=40)
    fp = read_photo(original)["fingerprint"]
    assert picture_distance(fp, read_photo(buf.getvalue())["fingerprint"]) < SAME_PICTURE
    assert picture_distance(fp, read_photo(jpeg(7))["fingerprint"]) > SAME_PICTURE * 2


# ---------- the sun: light and shadow checks ----------


def test_sun_position_matches_reference_values():
    """Checked against an independent implementation (astral) to three decimals."""
    cases = [
        ((12.9716, 77.5946, datetime(2026, 3, 20, 12, 10, tzinfo=IST)), (76.227, 161.731)),
        ((12.942, 77.215, datetime(2026, 12, 21, 8, 0, tzinfo=IST)), (16.995, 119.799)),
        ((15.3, 75.1, datetime(2026, 6, 21, 16, 30, tzinfo=IST)), (33.516, 288.266)),
    ]
    for (lat, lon, at), (el, az) in cases:
        got = solar_position(lat, lon, at)
        assert abs(got[0] - el) < 0.01 and abs(got[1] - az) < 0.01


def test_the_sun_reaches_a_height_twice_a_day():
    morning, afternoon = times_at_elevation(12.942, 77.215, datetime(2026, 12, 21).date(), 20)
    assert morning.startswith("08:1") and afternoon.startswith("16:2")


def test_capture_time_is_read_as_india_time_unless_the_photo_says_otherwise():
    t = datetime(2026, 11, 25, 10, 42, tzinfo=UTC)
    assert read_photo(jpeg(1, *BIDADI, t))["taken_at"] == t  # 16:12 on the phone's clock in India
    im = Image.new("RGB", (64, 64), (120, 120, 120))
    exif = Image.Exif()
    exif[0x0132] = "2026:11:25 10:42:00"
    exif[0x8769] = {0x9003: "2026:11:25 10:42:00", 0x9011: "+00:00"}
    buf = io.BytesIO()
    im.save(buf, "JPEG", exif=exif)
    assert read_photo(buf.getvalue())["taken_at"] == t


def test_a_daylight_photo_claimed_after_dark_is_flagged(client):
    cid, sid = setup_stage(client)
    night = datetime.now(IST).replace(hour=21, minute=40, second=0, microsecond=0) - timedelta(days=1)
    ev = upload(client, cid, sid, jpeg(5, *BIDADI, night))
    light = ev["checks"]["light"]
    assert light["state"] == "dark_but_bright" and light["sun_elevation"] < -6 and "light" in ev["checks"]["flags"]
    assert client.patch(f"/api/construction-evidence/{ev['id']}/review", json={"status": "accepted"}).status_code == 422


def test_a_daytime_photo_has_the_sun_up_and_no_light_warning(client):
    cid, sid = setup_stage(client)
    noon = datetime.now(IST).replace(hour=12, minute=30, second=0, microsecond=0) - timedelta(days=1)
    light = upload(client, cid, sid, jpeg(6, *BIDADI, noon))["checks"]["light"]
    assert light["state"] == "day" and light["sun_elevation"] > 40 and not light["flag"]


def _shadow(client, ev_id, height, length):
    base = [400.0, 600.0]
    return client.post(
        f"/api/construction-evidence/{ev_id}/shadow",
        json={"top": [400.0, 600.0 - height], "base": base, "tip": [400.0 + length, 600.0]},
    )


def test_a_shadow_that_matches_the_claimed_time_fits(client):
    import math

    cid, sid = setup_stage(client)
    at = datetime(2026, 12, 21, 8, 0, tzinfo=IST)
    ev = upload(client, cid, sid, jpeg(7, *BIDADI, at))
    expected = solar_position(*BIDADI, at)[0]
    r = _shadow(client, ev["id"], 100, 100 / math.tan(math.radians(expected + 3)))
    assert r.status_code == 200
    body = r.json()
    assert body["state"] == "fits" and abs(body["difference"]) <= 10 and len(body["fits_at"]) == 2
    assert "shadow" not in client.get(f"/api/cases/{cid}/construction-evidence").json()[0]["checks"]["flags"]


def test_a_shadow_from_another_time_of_day_does_not_fit_and_needs_a_reason(client):
    cid, sid = setup_stage(client)
    at = datetime(2026, 12, 21, 8, 0, tzinfo=IST)  # sun about 17 degrees up
    ev = upload(client, cid, sid, jpeg(8, *BIDADI, at))
    body = _shadow(client, ev["id"], 100, 40).json()  # a short shadow: the sun about 68 degrees up
    assert body["state"] == "does_not_fit" and body["reason"] == "wrong_height" and body["measured_elevation"] > 60
    assert body["fits_at"] == []  # the sun never gets that high on 21 December in Bidadi
    checks = client.get(f"/api/cases/{cid}/construction-evidence").json()[0]["checks"]
    assert "shadow" in checks["flags"] and checks["shadow"]["state"] == "does_not_fit"
    assert client.patch(f"/api/construction-evidence/{ev['id']}/review", json={"status": "accepted"}).status_code == 422
    assert any(a["action"] == "construction_evidence_shadow_measured" for a in client.get("/api/audit").json())


def test_a_shadow_cannot_be_checked_without_a_time_or_with_marks_too_close(client):
    cid, sid = setup_stage(client)
    ev = upload(client, cid, sid, jpeg(9, *BIDADI))  # no capture time
    first = _shadow(client, ev["id"], 100, 120).json()
    assert first["state"] == "cannot_check" and first["reason"] == "no_time"
    ev2 = upload(client, cid, sid, jpeg(10, *BIDADI, datetime(2026, 12, 21, 9, 0, tzinfo=IST)))
    assert _shadow(client, ev2["id"], 3, 2).json()["reason"] == "too_small"


def test_only_staff_who_review_can_measure_a_shadow(client):
    cid, sid = setup_stage(client)
    ev = upload(client, cid, sid, jpeg(11, *BIDADI, datetime(2026, 12, 21, 9, 0, tzinfo=IST)))
    client.post(
        "/api/auth/users",
        json={
            "username": "viewer1",
            "email": "viewer@example.test",
            "password": "Viewer-secure-password-123",
            "role": "viewer",
        },
    )
    token = client.post(
        "/api/auth/login", json={"username": "viewer1", "password": "Viewer-secure-password-123"}
    ).json()["access_token"]
    old = client.headers["Authorization"]
    client.headers["Authorization"] = f"Bearer {token}"
    assert _shadow(client, ev["id"], 100, 100).status_code == 403
    client.headers["Authorization"] = old

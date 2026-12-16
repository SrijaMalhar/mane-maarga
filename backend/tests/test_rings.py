"""Linked cases: each kind of link, the threshold that keeps weak links quiet, and the route's access."""

from datetime import UTC, datetime, timedelta

from app.rings import REPORT_AT, find_groups, links
from tests.test_photo_checks import BIDADI, daylight, jpeg, setup_stage, upload

KUDUR = (13.049, 77.147)
FP_A = "10" * 256
FP_B = "f0" * 128 + "10" * 128


def case(i, pin, village="Kudur", phone=""):
    return {"id": i, "plot_lat": pin[0], "plot_lon": pin[1], "village": village, "phone_last4": phone}


def photo(i, case_id, fp=None, at=None, by="officer_a", when=None):
    return {
        "id": i,
        "case_id": case_id,
        "fingerprint": fp,
        "gps_lat": at[0] if at else None,
        "gps_lon": at[1] if at else None,
        "taken_at": when,
        "uploaded_by": by,
    }


def kinds(cs, ps):
    return sorted(link.kind for link in links(cs, ps))


def test_one_picture_filed_for_two_families_is_a_strong_link():
    cs = [case(1, KUDUR), case(2, (13.06, 77.16))]
    ps = [photo(10, 1, FP_A), photo(11, 2, FP_A)]
    (g,) = find_groups(cs, ps)
    assert g["cases"] == [1, 2] and g["kinds"] == ["same_picture"] and g["links"][0]["photos"] == [10, 11]


def test_different_pictures_are_not_linked():
    assert kinds([case(1, KUDUR), case(2, (13.06, 77.16))], [photo(10, 1, FP_A), photo(11, 2, FP_B)]) == []


def test_two_families_on_one_plot():
    cs = [case(1, KUDUR), case(2, (KUDUR[0] + 0.00005, KUDUR[1]))]  # about 5 m apart
    assert kinds(cs, []) == ["same_plot"]


def test_a_photo_taken_at_another_familys_plot():
    cs = [case(1, KUDUR), case(2, (13.06, 77.16))]
    assert kinds(cs, [photo(10, 2, at=(KUDUR[0] + 0.0001, KUDUR[1]))]) == ["taken_at_other"]


def test_one_officer_cannot_be_38_km_away_in_12_minutes():
    t = datetime(2026, 12, 15, 3, 0, tzinfo=UTC)
    cs = [case(1, BIDADI, "Bidadi"), case(2, KUDUR)]
    ps = [photo(10, 1, at=BIDADI, when=t), photo(11, 2, at=KUDUR, when=t + timedelta(minutes=12))]
    (link,) = links(cs, ps)
    assert link.kind == "impossible_trip" and link.detail["km"] > 30 and link.detail["kmh"] > 150


def test_the_same_trip_over_two_hours_is_fine():
    t = datetime(2026, 12, 15, 3, 0, tzinfo=UTC)
    cs = [case(1, BIDADI, "Bidadi"), case(2, KUDUR)]
    assert kinds(cs, [photo(10, 1, at=BIDADI, when=t), photo(11, 2, at=KUDUR, when=t + timedelta(hours=2))]) == []


def test_a_shared_phone_alone_accuses_no_one_but_strengthens_other_links():
    cs = [case(1, KUDUR, phone="7310"), case(2, (13.06, 77.16), phone="7310")]
    assert kinds(cs, []) == ["shared_phone"] and find_groups(cs, []) == []
    cs[1]["plot_lat"], cs[1]["plot_lon"] = KUDUR[0] + 0.00005, KUDUR[1]
    (g,) = find_groups(cs, [])
    assert g["strength"] == 4 >= REPORT_AT and g["kinds"] == ["same_plot", "shared_phone"]


def test_links_chain_into_one_group_strongest_first():
    t = datetime(2026, 12, 15, 3, 0, tzinfo=UTC)
    cs = [
        case(1, BIDADI, "Bidadi"),
        case(2, KUDUR),
        case(3, (13.07, 77.17)),
        case(4, (12.5, 77.0), "Far"),
        case(5, (12.5, 77.00005), "Far"),
    ]
    ps = [
        photo(10, 1, at=BIDADI, when=t),
        photo(11, 2, FP_A, at=KUDUR, when=t + timedelta(minutes=12)),
        photo(12, 3, FP_A),
    ]
    groups = find_groups(cs, ps)
    assert [g["cases"] for g in groups] == [[1, 2, 3], [4, 5]]
    assert groups[0]["strength"] > groups[1]["strength"]


def test_the_route_finds_a_reused_photo_and_is_for_reviewers_only(client):
    a, sa = setup_stage(client)
    b, sb = setup_stage(client)
    upload(client, a, sa, jpeg(31, *BIDADI, daylight()))
    upload(client, b, sb, jpeg(31, *BIDADI, daylight()))  # the same picture, filed for another family
    groups = client.get("/api/linked-cases").json()
    g = next(g for g in groups if set(g["cases"]) == {a, b})
    assert "same_picture" in g["kinds"] and g["names"][str(a)]
    client.post(
        "/api/auth/users",
        json={
            "username": "viewer2",
            "email": "v2@example.test",
            "password": "Viewer-secure-password-123",
            "role": "viewer",
        },
    )
    token = client.post(
        "/api/auth/login", json={"username": "viewer2", "password": "Viewer-secure-password-123"}
    ).json()["access_token"]
    old = client.headers["Authorization"]
    client.headers["Authorization"] = f"Bearer {token}"
    assert client.get("/api/linked-cases").status_code == 403
    client.headers["Authorization"] = old

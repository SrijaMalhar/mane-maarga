"""The public transparency log: RFC 6962 tree, proofs, signed checkpoints, and what gets logged."""

import json
import random

from app import translog as t
from tests.test_approvals import case_id, latest_code, request  # noqa: F401  (case_id is a fixture)
from tests.test_photo_checks import BIDADI, daylight, jpeg, setup_stage, upload

RFC6962 = [
    b"",
    b"\x00",
    b"\x10",
    b"\x20\x21",
    b"\x30\x31",
    b"\x40\x41\x42\x43",
    bytes(range(0x50, 0x58)),
    bytes(range(0x60, 0x70)),
]
ROOTS = [
    "6e340b9cffb37a989ca544e6bb780a2c78901d3fb33738768511a30617afa01d",
    "fac54203e7cc696cf0dfcb42c92a1d9dbaf70ad9e621f4bd8d98662f00e3c125",
    "aeb6bcfe274b70a14fb067a5e5578264db0fa9b51af5e0ba159158f329e06e77",
    "d37ee418976dd95753c1c73862b9398fa2a2cf9b4ff0fdfe8b30cd95209614b7",
    "4e3bbb1f7b478dcfe71fb631631519a3bca12c9aefca1612bfce4c13a86264d4",
    "76e67dadbcdf1e10e1b74ddc608abd2f98dfb16fbce75277b5232a127f2087ef",
    "ddb89be403809e325750d3d263cd78929c2942b7942a34b77e122c9594a74c8c",
    "5dc9da79a70659a9ad559cb701ded9a2ab9d823aad2f4960cfe370eff4604328",
]


def test_roots_match_the_rfc_6962_test_vectors():
    leaves = [t.leaf_hash(d) for d in RFC6962]
    assert [t.root(leaves[:n]).hex() for n in range(1, 9)] == ROOTS
    assert t.root([]).hex() == "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"


def test_every_proof_verifies_and_every_forgery_fails():
    leaves = [t.leaf_hash(f"entry {i}".encode()) for i in range(33)]
    rnd = random.Random(7)
    for n in range(1, 34):
        r = t.root(leaves[:n])
        for i in range(n):
            path = t.inclusion_path(i, leaves[:n])
            assert t.verify_inclusion(leaves[i], i, n, path, r)
            assert not t.verify_inclusion(t.leaf_hash(b"forged"), i, n, path, r)
        for m in range(n + 1):
            assert t.verify_consistency(m, n, t.root(leaves[:m]), r, t.consistency_proof(m, leaves[:n]))
            if 0 < m < n:  # rewrite one old entry: no proof can make the histories agree
                edited = list(leaves[:n])
                edited[rnd.randrange(m)] = t.leaf_hash(b"edited")
                assert not t.verify_consistency(
                    m, n, t.root(leaves[:m]), t.root(edited), t.consistency_proof(m, edited)
                )


def test_checkpoints_are_signed_and_a_changed_checkpoint_fails():
    body = {"origin": t.ORIGIN, "size": 3, "root": "ab" * 32, "timestamp": "2026-12-16T00:00:00+00:00"}
    sig = t.sign(body)
    assert len(__import__("base64").b64decode(sig)) == 64  # raw r||s, what WebCrypto verifies
    assert t.verify_signature(body, sig)
    assert not t.verify_signature({**body, "size": 4}, sig)


def _approve_loan(client, cid):
    body, token = request(
        client, cid, "accept_loan", {"lender": "Kunigal PACS", "amount_inr": 70000, "rate_pa": 0.06, "months": 60}
    )
    client.post(f"/api/public/approvals/{token}/otp")
    r = client.post(f"/api/public/approvals/{token}/decision", json={"decision": "approve", "code": latest_code(cid)})
    assert r.json()["status"] == "executed"
    return body["id"]


def test_an_executed_loan_is_logged_without_names_and_anyone_can_verify_it(client, case_id):  # noqa: F811
    _approve_loan(client, case_id)
    headers = client.headers.pop("Authorization")  # the public log needs no sign-in
    try:
        cp = client.get("/api/public/log/checkpoint").json()
        assert cp["size"] == 1 and t.verify_signature(
            {k: cp[k] for k in ("origin", "size", "root", "timestamp")}, cp["signature"]
        )
        entry = client.get("/api/public/log/entries").json()[0]
        e = entry["entry"]
        assert e["kind"] == "approval_executed" and e["action"] == "accept_loan" and e["amount"] == 70000
        assert e["approved_by"] == "family" and e["taluk"] == "Kunigal" and e["case"].startswith("case-")
        assert "Lakshmamma" not in entry["body"] and "4321" not in entry["body"]  # no name, no phone
        assert t.leaf_hash(entry["body"].encode()).hex() == entry["leaf_hash"]
        proof = client.get("/api/public/log/proof/0").json()
        assert t.verify_inclusion(
            bytes.fromhex(proof["leaf_hash"]),
            0,
            proof["size"],
            [bytes.fromhex(h) for h in proof["path"]],
            bytes.fromhex(cp["root"]),
        )
    finally:
        client.headers["Authorization"] = headers


def test_the_log_only_grows_and_old_checkpoints_stay_provable(client, case_id):  # noqa: F811
    _approve_loan(client, case_id)
    old = client.get("/api/public/log/checkpoint").json()
    cid, sid = setup_stage(client)
    ev = upload(client, cid, sid, jpeg(21, *BIDADI, daylight()))
    client.patch(f"/api/construction-evidence/{ev['id']}/review", json={"status": "accepted"})
    assert client.patch(f"/api/stages/{sid}/status", json={"status": "verified"}).status_code == 200
    new = client.get("/api/public/log/checkpoint").json()
    assert new["size"] == old["size"] + 1
    stage = client.get("/api/public/log/entries").json()[-1]["entry"]
    assert stage["kind"] == "stage_verified" and stage["stage"]
    c = client.get(f"/api/public/log/consistency?first={old['size']}&second={new['size']}").json()
    assert t.verify_consistency(
        old["size"],
        new["size"],
        bytes.fromhex(old["root"]),
        bytes.fromhex(new["root"]),
        [bytes.fromhex(h) for h in c["proof"]],
    )
    # Marking it verified again does not log it twice.
    client.patch(f"/api/stages/{sid}/status", json={"status": "verified"})
    assert client.get("/api/public/log/checkpoint").json()["size"] == new["size"]


def test_out_of_range_proofs_are_refused(client):
    assert client.get("/api/public/log/proof/5").status_code == 404
    assert client.get("/api/public/log/consistency?first=2&second=1").status_code == 404
    assert json.loads(json.dumps(client.get("/api/public/log/checkpoint").json()))["size"] == 0

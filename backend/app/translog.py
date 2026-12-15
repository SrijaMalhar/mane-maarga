"""A public, append-only record of what was approved and verified: a Merkle tree log, as in Certificate Transparency.

Every executed approval and every verified construction stage adds one entry. Entries carry no names or phone
numbers: the kind of event, the taluk, the amount, the clause, the time, a pseudonymous case reference, and a hash
that commits to the full internal record. The tree's root is published in a checkpoint signed with ECDSA P-256.

Anyone can then check, without trusting the office:
- inclusion: this entry is in the tree the signed checkpoint describes;
- consistency: today's tree is yesterday's tree with entries added at the end, nothing edited or removed.

Hashing follows RFC 6962 (leaves 0x00 || data, nodes 0x01 || left || right); verification follows RFC 9162 2.1.3-4.
"""

from __future__ import annotations

import base64
import hashlib
import hmac
import json
from datetime import UTC, datetime
from typing import Any

from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.hazmat.primitives.asymmetric.utils import decode_dss_signature, encode_dss_signature
from sqlalchemy.orm import Session

from .core.config import JWT_SECRET, env
from .models import Case, TransparencyEntry

ORIGIN = "mane-maarga/log/v1"


# ---------- the tree (RFC 6962 section 2.1) ----------


def _h(b: bytes) -> bytes:
    return hashlib.sha256(b).digest()


def leaf_hash(data: bytes) -> bytes:
    return _h(b"\x00" + data)


def node_hash(left: bytes, right: bytes) -> bytes:
    return _h(b"\x01" + left + right)


def _split(n: int) -> int:
    """The largest power of two smaller than n."""
    k = 1
    while k * 2 < n:
        k *= 2
    return k


def root(leaves: list[bytes]) -> bytes:
    """MTH: the Merkle tree hash of a list of leaf hashes."""
    n = len(leaves)
    if n == 0:
        return _h(b"")
    if n == 1:
        return leaves[0]
    k = _split(n)
    return node_hash(root(leaves[:k]), root(leaves[k:]))


def inclusion_path(index: int, leaves: list[bytes]) -> list[bytes]:
    """PATH(m, D[n]): the sibling hashes from a leaf up to the root."""
    n = len(leaves)
    if not 0 <= index < n:
        raise ValueError("index out of range")
    if n == 1:
        return []
    k = _split(n)
    if index < k:
        return inclusion_path(index, leaves[:k]) + [root(leaves[k:])]
    return inclusion_path(index - k, leaves[k:]) + [root(leaves[:k])]


def consistency_proof(first: int, leaves: list[bytes]) -> list[bytes]:
    """PROOF(m, D[n]): what proves the first m entries are unchanged in the tree of n."""
    n = len(leaves)
    if not 0 <= first <= n:
        raise ValueError("size out of range")
    if first in (0, n):
        return []

    def sub(m: int, d: list[bytes], whole: bool) -> list[bytes]:
        size = len(d)
        if m == size:
            return [] if whole else [root(d)]
        k = _split(size)
        if m <= k:
            return sub(m, d[:k], whole) + [root(d[k:])]
        return sub(m - k, d[k:], False) + [root(d[:k])]

    return sub(first, leaves, True)


def verify_inclusion(leaf: bytes, index: int, size: int, path: list[bytes], expected_root: bytes) -> bool:
    if not 0 <= index < size:
        return False
    fn, sn, r = index, size - 1, leaf
    for p in path:
        if sn == 0:
            return False
        if fn & 1 or fn == sn:
            r = node_hash(p, r)
            if not fn & 1:
                while not fn & 1 and fn != 0:
                    fn >>= 1
                    sn >>= 1
        else:
            r = node_hash(r, p)
        fn >>= 1
        sn >>= 1
    return sn == 0 and r == expected_root


def verify_consistency(size1: int, size2: int, root1: bytes, root2: bytes, proof: list[bytes]) -> bool:
    if size1 < 0 or size2 < size1:
        return False
    if size1 == size2:
        return not proof and root1 == root2
    if size1 == 0:
        return not proof
    if not proof:
        return False
    if size1 & (size1 - 1) == 0:  # a power of two: the old root is the first node
        proof = [root1, *proof]
    fn, sn = size1 - 1, size2 - 1
    while fn & 1:
        fn >>= 1
        sn >>= 1
    fr = sr = proof[0]
    for c in proof[1:]:
        if sn == 0:
            return False
        if fn & 1 or fn == sn:
            fr = node_hash(c, fr)
            sr = node_hash(c, sr)
            if not fn & 1:
                while not fn & 1 and fn != 0:
                    fn >>= 1
                    sn >>= 1
        else:
            sr = node_hash(sr, c)
        fn >>= 1
        sn >>= 1
    return fr == root1 and sr == root2 and sn == 0


# ---------- the signing key ----------


def _key() -> ec.EllipticCurvePrivateKey:
    """MANE_MAARGA_LOG_SIGNING_KEY (a PEM P-256 private key) if set; otherwise derived from the server secret,
    so a deployment keeps one key across restarts without another secret to manage."""
    pem = env("LOG_SIGNING_KEY")
    if pem:
        k = serialization.load_pem_private_key(pem.encode(), password=None)
        if not isinstance(k, ec.EllipticCurvePrivateKey):
            raise RuntimeError("MANE_MAARGA_LOG_SIGNING_KEY must be an EC P-256 private key")
        return k
    order = 0xFFFFFFFF00000000FFFFFFFFFFFFFFFFBCE6FAADA7179E84F3B9CAC2FC632551
    scalar = (
        int.from_bytes(hmac.new(JWT_SECRET, b"transparency-log-signing-key", hashlib.sha256).digest()) % (order - 1) + 1
    )
    return ec.derive_private_key(scalar, ec.SECP256R1())


def public_key_b64() -> str:
    """SubjectPublicKeyInfo, DER, base64: what a browser's crypto.subtle.importKey('spki', ...) takes."""
    der = _key().public_key().public_bytes(serialization.Encoding.DER, serialization.PublicFormat.SubjectPublicKeyInfo)
    return base64.b64encode(der).decode()


def canonical(obj: dict[str, Any]) -> bytes:
    return json.dumps(obj, sort_keys=True, separators=(",", ":"), ensure_ascii=False).encode()


def sign(body: dict[str, Any]) -> str:
    """ECDSA P-256 over SHA-256, as raw r||s (64 bytes), base64: the form WebCrypto verifies."""
    der = _key().sign(canonical(body), ec.ECDSA(hashes.SHA256()))
    r, s = decode_dss_signature(der)
    return base64.b64encode(r.to_bytes(32, "big") + s.to_bytes(32, "big")).decode()


def verify_signature(body: dict[str, Any], signature_b64: str) -> bool:
    raw = base64.b64decode(signature_b64)
    der = encode_dss_signature(int.from_bytes(raw[:32], "big"), int.from_bytes(raw[32:], "big"))
    try:
        _key().public_key().verify(der, canonical(body), ec.ECDSA(hashes.SHA256()))
        return True
    except Exception:
        return False


# ---------- the log ----------


def case_ref(case_id: int) -> str:
    """A pseudonym that is stable for a case but says nothing about who the family is."""
    return "case-" + hmac.new(JWT_SECRET, f"case:{case_id}".encode(), hashlib.sha256).hexdigest()[:10]


def append(
    db: Session, kind: str, case: Case | None, fields: dict[str, Any], record: dict[str, Any]
) -> TransparencyEntry:
    """Add one entry. `record` is the full internal record; only its hash is published."""
    index = db.query(TransparencyEntry).count()
    body = {
        "index": index,
        "kind": kind,
        "case": case_ref(case.id) if case else None,
        "taluk": case.taluk if case else None,
        "at": datetime.now(UTC).replace(microsecond=0).isoformat(),
        "record": hashlib.sha256(canonical(record)).hexdigest(),
        **fields,
    }
    data = canonical(body)
    entry = TransparencyEntry(index=index, kind=kind, body_json=data.decode(), leaf_hash=leaf_hash(data).hex())
    db.add(entry)
    db.flush()
    return entry


def leaves(db: Session, size: int | None = None) -> list[bytes]:
    q = db.query(TransparencyEntry.leaf_hash).order_by(TransparencyEntry.index)
    if size is not None:
        q = q.limit(size)
    return [bytes.fromhex(h) for (h,) in q.all()]


def checkpoint(db: Session) -> dict[str, Any]:
    ls = leaves(db)
    body = {
        "origin": ORIGIN,
        "size": len(ls),
        "root": root(ls).hex(),
        "timestamp": datetime.now(UTC).replace(microsecond=0).isoformat(),
    }
    return {
        **body,
        "signature": sign(body),
        "public_key": public_key_b64(),
        "algorithm": "ECDSA P-256 SHA-256, raw r||s",
    }

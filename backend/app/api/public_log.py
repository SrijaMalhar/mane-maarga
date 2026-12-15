"""The public transparency log: no sign-in, no names. See app/translog.py."""

import json

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from .. import translog
from ..database import get_db
from ..models import TransparencyEntry

router = APIRouter(tags=["public log"])


@router.get("/api/public/log/checkpoint")
def log_checkpoint(db: Session = Depends(get_db)):
    """The tree's size and root, signed. The public key comes with it; pin it once and check every checkpoint."""
    return translog.checkpoint(db)


@router.get("/api/public/log/entries")
def log_entries(start: int = Query(0, ge=0), limit: int = Query(100, ge=1, le=500), db: Session = Depends(get_db)):
    rows = (
        db.query(TransparencyEntry)
        .filter(TransparencyEntry.index >= start)
        .order_by(TransparencyEntry.index)
        .limit(limit)
        .all()
    )
    return [
        {"index": r.index, "leaf_hash": r.leaf_hash, "body": r.body_json, "entry": json.loads(r.body_json)}
        for r in rows
    ]


@router.get("/api/public/log/proof/{index}")
def log_inclusion(index: int, size: int | None = Query(None, ge=1), db: Session = Depends(get_db)):
    """The audit path for one entry, in the tree of `size` entries (default: the whole log)."""
    ls = translog.leaves(db)
    n = size or len(ls)
    if n > len(ls) or not 0 <= index < n:
        raise HTTPException(status_code=404, detail="No such entry in a tree of that size")
    return {
        "index": index,
        "size": n,
        "leaf_hash": ls[index].hex(),
        "path": [h.hex() for h in translog.inclusion_path(index, ls[:n])],
        "root": translog.root(ls[:n]).hex(),
    }


@router.get("/api/public/log/consistency")
def log_consistency(first: int = Query(..., ge=0), second: int = Query(..., ge=0), db: Session = Depends(get_db)):
    """Proves the tree of `first` entries is the start of the tree of `second`: nothing edited, nothing removed."""
    ls = translog.leaves(db)
    if first > second or second > len(ls):
        raise HTTPException(status_code=404, detail="Sizes out of range")
    return {
        "first": first,
        "second": second,
        "proof": [h.hex() for h in translog.consistency_proof(first, ls[:second])],
        "first_root": translog.root(ls[:first]).hex(),
        "second_root": translog.root(ls[:second]).hex(),
    }

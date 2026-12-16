"""Linked cases (app/rings.py): read-only leads for reviewers."""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..core.security import Operator
from ..database import get_db
from ..models import Case, ConstructionEvidence
from ..photo_checks import _aware
from ..rings import find_groups

router = APIRouter(tags=["linked cases"])


@router.get("/api/linked-cases")
def linked_cases(user: Operator, db: Session = Depends(get_db)):
    """Operators and admins only: the groups name families. Groups of cases joined by shared photos, plots, phones or impossible trips, with the evidence for each link."""
    cases = [
        {
            "id": c.id,
            "plot_lat": c.plot_lat,
            "plot_lon": c.plot_lon,
            "phone_last4": c.phone_last4,
            "village": c.village,
            "beneficiary_name": c.beneficiary_name,
        }
        for c in db.query(Case).all()
    ]
    photos = [
        {
            "id": e.id,
            "case_id": e.case_id,
            "fingerprint": e.fingerprint,
            "gps_lat": e.gps_lat,
            "gps_lon": e.gps_lon,
            "taken_at": _aware(e.taken_at),
            "uploaded_by": e.uploaded_by,
        }
        for e in db.query(ConstructionEvidence).all()
    ]
    names = {c["id"]: c["beneficiary_name"] for c in cases}
    groups = find_groups(cases, photos)
    for g in groups:
        g["names"] = {str(i): names.get(i) for i in g["cases"]}
    return groups

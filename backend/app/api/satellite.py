"""From orbit (app/satellite.py): a supporting reading on whether the ground at the plot changed after sanction."""

from datetime import UTC, date, datetime

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from .. import satellite
from ..core.security import Operator
from ..database import get_db
from ..models import Case

router = APIRouter(tags=["satellite"])


@router.get("/api/cases/{case_id}/satellite")
def plot_from_orbit(case_id: int, user: Operator, db: Session = Depends(get_db)):
    case = db.get(Case, case_id)
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")
    if not satellite.configured():
        return {
            "configured": False,
            "state": "off",
            "reason": "Add a Copernicus Data Space account (MANE_MAARGA_CDSE_CLIENT_ID and _SECRET) to switch this on.",
        }
    if case.plot_lat is None or case.plot_lon is None:
        return {"configured": True, "state": "unclear", "reason": "no_plot_pin"}
    # No sanction date is recorded on a case yet; the date the case was opened stands in for it.
    sanctioned = case.created_at.date() if isinstance(case.created_at, datetime) else datetime.now(UTC).date()
    start, end = satellite.window(sanctioned, date.today())
    try:
        series = satellite.fetch(float(case.plot_lat), float(case.plot_lon), start, end)
    except Exception as e:  # the service is outside our control; say so instead of failing the page
        raise HTTPException(status_code=502, detail=f"The satellite service did not answer: {type(e).__name__}") from e
    return {
        "configured": True,
        "from": start.isoformat(),
        "to": end.isoformat(),
        "since": sanctioned.isoformat(),
        **satellite.assess(series, sanctioned),
    }

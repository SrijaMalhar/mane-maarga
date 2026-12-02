"""Where the sun is in the sky, for a place and a moment (NOAA's solar position equations).

Pure functions, no I/O. Accurate to well under 0.1 degree between 1950 and 2050, which is far finer than a
shadow measured on a phone photo. Used by the photo checks: a shadow's length gives the sun's height, and
the sun's height at the claimed time says whether the photo could have been taken then.

Elevation is degrees above the horizon (negative after sunset). Azimuth is degrees clockwise from north.
"""

from __future__ import annotations

import math
from datetime import UTC, date, datetime, time, timedelta, timezone

IST = timezone(timedelta(hours=5, minutes=30))  # every plot is in Karnataka
_r, _d = math.radians, math.degrees


def solar_position(lat: float, lon: float, when: datetime) -> tuple[float, float]:
    """(elevation, azimuth) in degrees for a timezone-aware moment."""
    if when.tzinfo is None:
        raise ValueError("when must be timezone-aware")
    u = when.astimezone(UTC)
    jd = u.timestamp() / 86400 + 2440587.5
    t = (jd - 2451545.0) / 36525
    l0 = (280.46646 + t * (36000.76983 + t * 0.0003032)) % 360
    m = 357.52911 + t * (35999.05029 - 0.0001537 * t)
    e = 0.016708634 - t * (0.000042037 + 0.0000001267 * t)
    c = (
        math.sin(_r(m)) * (1.914602 - t * (0.004817 + 0.000014 * t))
        + math.sin(_r(2 * m)) * (0.019993 - 0.000101 * t)
        + math.sin(_r(3 * m)) * 0.000289
    )
    omega = 125.04 - 1934.136 * t
    lam = l0 + c - 0.00569 - 0.00478 * math.sin(_r(omega))
    eps0 = 23 + (26 + (21.448 - t * (46.815 + t * (0.00059 - t * 0.001813))) / 60) / 60
    eps = eps0 + 0.00256 * math.cos(_r(omega))
    decl = math.asin(math.sin(_r(eps)) * math.sin(_r(lam)))
    y = math.tan(_r(eps / 2)) ** 2
    eot = 4 * _d(
        y * math.sin(2 * _r(l0))
        - 2 * e * math.sin(_r(m))
        + 4 * e * y * math.sin(_r(m)) * math.cos(2 * _r(l0))
        - 0.5 * y * y * math.sin(4 * _r(l0))
        - 1.25 * e * e * math.sin(2 * _r(m))
    )
    minutes = u.hour * 60 + u.minute + u.second / 60
    ha = ((minutes + eot + 4 * lon) % 1440) / 4 - 180
    phi = _r(lat)
    cos_zen = math.sin(phi) * math.sin(decl) + math.cos(phi) * math.cos(decl) * math.cos(_r(ha))
    elevation = 90 - _d(math.acos(max(-1.0, min(1.0, cos_zen))))
    azimuth = (
        _d(math.atan2(math.sin(_r(ha)), math.cos(_r(ha)) * math.sin(phi) - math.tan(decl) * math.cos(phi))) + 180
    ) % 360
    return round(elevation, 3), round(azimuth, 3)


def day_path(lat: float, lon: float, day: date, step_min: int = 10, tz: timezone = IST) -> list[dict]:
    """The sun's elevation and azimuth through one local day."""
    start = datetime.combine(day, time(0, 0), tz)
    out = []
    for k in range(0, 24 * 60, step_min):
        at = start + timedelta(minutes=k)
        el, az = solar_position(lat, lon, at)
        out.append({"minute": k, "elevation": el, "azimuth": az})
    return out


def times_at_elevation(lat: float, lon: float, day: date, elevation: float, tz: timezone = IST) -> list[str]:
    """Local clock times (HH:MM) on that day when the sun stands at this height: morning and afternoon."""
    start = datetime.combine(day, time(0, 0), tz)
    prev = None
    out: list[str] = []
    for k in range(0, 24 * 60 + 1, 2):
        el = solar_position(lat, lon, start + timedelta(minutes=k))[0] - elevation
        if prev is not None and (prev[1] < 0) != (el < 0):
            k0, e0 = prev
            km = k0 + (k - k0) * (-e0 / (el - e0))  # straight line between the two samples
            out.append(f"{int(km // 60) % 24:02d}:{int(km % 60):02d}")
        prev = (k, el)
    return out

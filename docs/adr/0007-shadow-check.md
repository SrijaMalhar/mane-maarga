# ADR 0007 — Read the sun from the photo's shadows

**Status:** accepted · 2 Dec 2026

## Context
The where and when checks ([ADR 0004](0004-site-photo-checks.md)) read the photo's EXIF data. EXIF is easy to change: an old photo can be given today's date, and many phones strip GPS altogether. What a file cannot easily change is the light in the picture. At a known place and moment the sun stands at a known height and direction, and every upright thing casts a shadow whose length follows from that height.

## Decision
Two checks, in `backend/app/photo_checks.py`, built on `backend/app/engine/sun.py` (NOAA's solar position equations, pure functions, mirrored in `frontend/src/lib/sun.ts` for the in-browser demo):
- **Light, on every photo.** The sun's elevation and direction at the claimed time and the plot pin (or the photo's GPS) are shown in plain words. If the sun was more than 6° below the horizon (civil twilight over) and the photo's mean grey level is at least 100, a level night photos stay well below, the photo is flagged: it claims a time after dark but shows daylight.
- **Shadow, on request.** A reviewer marks three points on the photo: the top of something upright, where it meets the ground, and the tip of its shadow. Height over shadow length gives the sun's elevation. It is compared with the elevation at the claimed time; within ±10° fits. The result also lists the times that day when the sun stood at the measured height, and is drawn on the day's sun path. The result is kept on the photo, written to the audit trail, and a shadow that does not fit becomes a warning that needs a written reason to overrule.

Capture times are read as the phone's own clock: with the photo's `OffsetTimeOriginal` when present, otherwise as India time, since every plot is in Karnataka. Reading them as UTC, as before, would put the sun about 80° away from where it was.

## Alternatives considered
- **Detect shadows automatically.** Shadows in village photos fall across rough ground, leaf litter and brickwork; an automatic detector would be wrong often and impossible to explain. Three taps by a person are quick and leave a record anyone can check.
- **Use the shadow's direction too.** Direction needs the camera's compass heading, which few phones record reliably. Elevation needs no heading.
- **A tight tolerance.** A shadow seen at an angle, or on sloping ground, shortens or stretches. ±10° keeps false alarms down while still catching a midday claim on a morning photo.

## Consequences
- A back-dated photo now has to fake the light, not just the date.
- Overcast photos, indoor photos and photos with no clear upright cannot be measured; the check says so rather than guessing.
- The sun maths is checked against an independent library to 0.001°, and the TypeScript and Python versions give identical results.

# ADR 0010 — Sentinel-2 as supporting evidence that a plot was built on

**Status:** accepted · 16 Dec 2026

## Context
Every stage check so far depends on photos someone took. A family's house that was paid for but never built ("ghost houses") can pass if the photos are borrowed or staged. An independent view of the plot, one nobody on the ground controls, would catch the crudest cases.

## Decision
`backend/app/satellite.py` asks the Copernicus Data Space Statistical API for ten-day means of two Sentinel-2 indices over a 40 m square around the plot pin, with clouds, shadows and snow masked by the scene classification layer: NDVI (green cover) and NDBI (built-up surface). It compares the passes before the case opened with the last three clear passes. NDBI up and NDVI down by at least 0.05 reads as *changed*; both within 0.02 as *unchanged*; anything else, or fewer than two clear passes on either side, as *unclear*. The plot tab shows the reading, the two lines over time and the caveat.

It needs a free Copernicus Data Space OAuth client (`MANE_MAARGA_CDSE_CLIENT_ID`, `_SECRET`); without it, and in the demo, the panel says it is off rather than showing anything.

## Alternatives considered
- **Very high resolution imagery.** Would show the roof itself, but is paid and licensed per use.
- **Reading the raw image tiles (rasterio, GDAL).** Heavy dependencies for four numbers per pass; the Statistical API does the masking and averaging server-side.
- **Making it a gate.** A 25 sq m house is smaller than one 20 m SWIR pixel. The signal is "the ground changed", not "the stage is done", so it stays supporting evidence.

## Consequences
- Not calibrated: the thresholds should be tuned against houses whose stages are known before anyone relies on the reading.
- The HTTP calls were not exercised against the live service when this was written; the tests use responses in the service's documented shape.
- No case records its sanction date yet; the date the case was opened stands in for it.

# ADR 0009 — Linked cases: patterns across cases, shown as leads

**Status:** accepted · 16 Dec 2026

## Context
Every check so far looks at one case at a time. The frauds that actually drain housing schemes are rarely visible that way: one photo filed for two families, two families claiming one plot, an officer "visiting" two villages faster than any road allows. Each case looks fine on its own; the pattern is between them.

## Decision
`backend/app/rings.py` (mirrored in `frontend/src/lib/rings.ts` for the demo) joins cases into a graph. Each link has a kind, a weight and the evidence behind it:

| Link | Weight | Evidence |
|---|---|---|
| Same picture | 3 | Photo fingerprints closer than the reuse threshold (ADR 0004) |
| Same plot | 3 | Plot pins within 15 m |
| Photo from another plot | 2 | A photo within 30 m of another family's pin and over 200 m from its own |
| Impossible trip | 2 | One officer's photos for two families, over 2 km apart, faster than 80 km/h |
| Shared phone digits | 1 | The same last four digits in the same village |

Connected cases form a group; a group is shown when its links weigh at least 3, so a weak link alone (neighbours sharing a phone) never shows anyone. The page `#/linked`, for operators and admins because it names families, draws each group as a small graph and writes every link out as a sentence with its photo IDs.

## Alternatives considered
- **A risk score per family.** A single number hides why, and invites acting on the number. A sentence per link can be checked in a minute.
- **Community detection (Louvain and similar).** Useful at district scale; at a taluk's size, connected components of explained links are exact and easier to trust.
- **Blocking payments on a link.** Every link has innocent explanations (a mis-filed photo, a joint family on one plot, a shared phone). Leads go to a person; nothing here blocks money or changes a case.

## Consequences
- Comparisons are pairwise: fine for a taluk, a district would index photos and pins by location first.
- The kinds of evidence are limited to what the product records; bank accounts and mason names would add stronger links if they were captured.
- The demo plants two clearly sample patterns so the page has something to show.

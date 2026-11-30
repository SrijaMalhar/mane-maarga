# ADR 0004 — Site-photo checks the reviewer can see

**Status:** accepted · 26 Nov 2026

## Context
Each construction stage releases money once a site photo proves the work is done. The cheapest fraud is a photo of the wrong house, an old photo, or the same photo filed for two families. Reviewers in a taluk office see dozens of photos a day and cannot catch these by eye. At the same time, a photo with missing data is often innocent: a phone with location switched off, or an officer uploading later from the office.

## Decision
Three checks run on every upload, in `backend/app/photo_checks.py`, and the reviewer sees each result in plain words:
- **Where.** The EXIF GPS position is compared with the plot pin: within 150 m is at the plot, up to 1 km is nearby, beyond that is far.
- **When.** The capture time is compared with the upload time: more than 30 days earlier is flagged, and a time in the future is flagged.
- **Used before.** A 16 × 16 greyscale thumbnail is stored as 512 hex characters, and the normalised RMS distance to every other photo on file is computed. Below 0.06 is treated as the same picture, and the reviewer sees the earlier photo beside the new one.

The checks warn; they never accept or reject. Accepting a photo that has warnings requires a written reason, which goes into the audit trail. Photos leave the system for the family's page with GPS and camera details removed.

## Alternatives considered
- **Reject automatically on any warning.** Punishes officers whose phones have location off, and moves the decision from a person to a rule that cannot see context.
- **A 64-bit perceptual hash (dHash).** Tried first. It did not separate different photos of similar village houses well enough. The 16 × 16 thumbnail gives about 0.02 for a re-upload and about 0.13 for the nearest different photo, a much wider margin.
- **A machine-learning image model.** Heavier, harder to explain to a reviewer, and unnecessary for catching exact and near-exact reuse.

## Consequences
- Reviewers get a reason to look closer, with evidence, instead of a score.
- The comparison is linear in the number of photos on file. That is fine for a taluk; a state-wide deployment would need an index.
- A photo edited heavily enough (cropped, mirrored) can pass the reuse check. It still has to pass where and when.

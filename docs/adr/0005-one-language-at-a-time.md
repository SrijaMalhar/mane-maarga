# ADR 0005 — One language at a time, Kannada all the way down

**Status:** accepted · 29 Nov 2026

## Context
The interface first showed Kannada and English side by side. That doubled the text on every screen and still left gaps: numbers, dates, statuses, stage names, toasts and screen-reader labels stayed in English in Kannada mode. Families and field staff who read Kannada should be able to use the whole product in Kannada; others should see clean English.

## Decision
- The chosen language lives in `frontend/src/lib/lang.ts`, outside React, so formatters and data tables can read it. Every component re-renders when it changes.
- Text in code is written as a pair, `tr('English', 'ಕನ್ನಡ')`, which accepts plain strings or JSX. Statuses, roles and tool names go through one table (`human()`); construction stages through `stage()`.
- Sentences that arrive as data (engine warnings, the scheme catalogue, audit lines) have no pair in code. A phrase table translates them whole, and a few patterns translate sentences with a number or a name inside.
- In Kannada, money, dates, counts and distances use Kannada numerals, and a small safety net converts any remaining 0–9 and known demo names in text and in `aria-label`, `title` and `alt`. Inputs, code and product names keep their characters.
- English mode shows no Kannada, with one exception on purpose: the landing page keeps the tagline ಮನೆಗೆ ದಾರಿ, ಬದುಕಿಗೆ ಭರವಸೆ.
- The family's pages start in Kannada unless the phone already chose English, and have the language switch.

## Alternatives considered
- **An i18n library with key files** (i18next, FormatJS). Standard, but keys hide the text from whoever reads the component, and with two languages the pair is easier to keep complete. The style lint fails on any user-facing string without Kannada.
- **Machine translation at run time.** No network in the demo, uncertain quality for official terms, and no review.

## Consequences
- Every new string needs a Kannada version before it can merge.
- Kannada mode was verified by opening every page in both languages and listing any line in the wrong script; the check is a manual release step, not yet automated in CI.
- Labels built once at module load would freeze in one language, so they are written as functions.

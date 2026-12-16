# Roadmap

Where Mane Maarga is, what comes next, and what it cannot do yet. The [changelog](CHANGELOG.md) has the detail of each step.

## Done

In the order they were built.

| Milestone | What it means for a family |
|---|---|
| Case files, consent, roles and audit | Nothing happens to their record without consent, and every change has a name and a time |
| Rules as code, with sources | Every rupee and every eligibility rule traces to an official clause, in Kannada and English |
| Money ladder and 30% repayment cap | They see the cash needed before each instalment, not just the total gap |
| Document checks and MaargaDocBench | A land record that names the wrong village is caught before a payment is refused |
| Agent runtime and citation guard | The assistant drafts next steps but cannot state a figure it did not look up |
| Kannada voice intake (Bhashini, recorded prompts) | The first visit is a conversation in Kannada, not a form |
| Approval gate with the family's one-time code | No loan, payment or submission moves without their yes, on their own phone |
| Flight recorder (sealed, replayable agent runs) | Anyone can check what the assistant did, and an edited record is caught |
| Site-photo checks (where, when, reused) | A stage counts only on a real, recent photo of their own plot |
| Plot map, DIGIPIN and the family progress page | They and their relatives can watch the house go up, without signing in |
| Full Kannada and English modes | The whole product works in Kannada, numerals included |
| Open-source groundwork | Contributing guide, security policy, issue forms, Dependabot, CodeQL, API and testing docs |
| Sun and shadow checks on site photos | A photo claiming 9 am that shows noon shadows is caught |
| Public, signed record (RFC 6962 Merkle log) | Anyone can check that an approval or a verified stage was not quietly changed |
| First instalment at sanction, cited | They are shown the money they hold before building starts, as the framework requires |
| Linked cases | One photo or one plot used for two families shows up as a pattern, with its reasons |
| Satellite reading of the plot (Sentinel-2) | An independent view, nobody on the ground controls, of whether the plot was built on |
| Names compared by sound across Kannada and English | A Kannada land record is not refused because the case file spells the name in English |
| Frontend unit and end-to-end tests in CI | Each role's journey, in both languages, is checked on every change |

## Next

1. **Put it in front of one field officer and one family,** using the [10-minute session](docs/FIELD-FEEDBACK.md), and fix what they find first.
2. **Karnataka's stage-wise instalment amounts.** The timing is cited (first instalment at sanction, at least three); the split of ₹1,20,000 across stages stays illustrative until the RGRHCL order can be cited.
3. **Kannada OCR for real land records.** Scanned and photographed RTCs in Kannada script, added to MaargaDocBench v1 first so improvement can be measured.
4. **Calibrate the satellite reading** on houses whose stages are known, before anyone leans on it.
5. **A local voice.** Re-record the intake questions with a speaker from the area, such as an ASHA worker ([how](docs/voice.md)).
6. **A hosted API for the live preview,** with seeded, invented families only.

## Later

- Field-level access by district or taluk, and OTP sign-in for field workers
- Encrypted object storage, malware scanning of uploads, retention and deletion policies
- Real SMS and payment channels behind the approval gate, in place of the simulated outbox
- More states, starting with the rule pack format already in place

## Known limitations

- **A prototype.** No independent security review; use synthetic records only.
- **Not yet used by field staff or families.** The [field session](docs/FIELD-FEEDBACK.md) is how that starts.
- **The per-stage instalment amounts are illustrative** until Karnataka's order is in the rule pack.
- **Extraction is tested on generated, typed documents.** Real scans in Kannada will score lower than the benchmark.
- **Names written very differently** (a nickname, a father's name in place of an initial) are still mismatches.
- **The satellite reading is uncalibrated** and supporting evidence only; a house is smaller than one pixel.
- **The live demo is a mock API in the browser.** It mirrors the real API's behaviour, and the end-to-end tests run against it, but it can drift from the server.
- **Sign-in throttling is per process,** so more than one API process needs a shared store such as Redis.

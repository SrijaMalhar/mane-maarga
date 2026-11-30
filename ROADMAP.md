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

## Next

1. **The official instalment schedule.** Replace the illustrative stage split with Karnataka's PMAY-G instalment order, cited like every other rule.
2. **A Kannada-aware name matcher.** Treat *Kudur* and *Kuduru*, or *Lakshmamma* and *Laxmamma*, as the same. Measured by MaargaDocBench's variant false-alarm rate, now 1.0.
3. **Kannada OCR for real land records.** Scanned and photographed RTCs in Kannada script, added to MaargaDocBench v1 first so improvement can be measured.
4. **Frontend tests in CI.** Unit tests for the money and language layers, and end-to-end runs of the three roles in both languages.
5. **A local voice.** Re-record the intake questions with a speaker from the area, such as an ASHA worker ([how](docs/voice.md)).
6. **A hosted API for the live preview,** with seeded, invented families only.

## Later

- Field-level access by district or taluk, and OTP sign-in for field workers
- Encrypted object storage, malware scanning of uploads, retention and deletion policies
- Real SMS and payment channels behind the approval gate, in place of the simulated outbox
- More states, starting with the rule pack format already in place

## Known limitations

- **A prototype.** No independent security review; use synthetic records only.
- **The instalment split is illustrative** until the official schedule is in the rule pack.
- **Extraction is tested on generated, typed documents.** Real scans in Kannada will score lower than the benchmark.
- **Spelling variants are flagged as mismatches every time** (precision 0.65), so reviewers see false alarms until the name matcher lands.
- **The live demo is a mock API in the browser.** It mirrors the real API's behaviour but can drift from it.
- **No frontend tests yet;** the frontend is checked by type checking, linting, the build and manual runs in both languages.
- **Sign-in throttling is per process,** so more than one API process needs a shared store such as Redis.

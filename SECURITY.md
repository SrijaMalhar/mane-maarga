# Security policy

Mane Maarga is a **prototype**. It has not had an independent security review, and it must only be used with synthetic records.

## Supported versions

Only the latest commit on `main` (deployed at [mane-maarga.vercel.app](https://mane-maarga.vercel.app)) receives fixes.

## Reporting a vulnerability

Please **do not** open a public issue.

1. Use GitHub's private reporting: [Report a vulnerability](https://github.com/SrijaMalhar/mane-maarga/security/advisories/new).
2. If that is not available to you, email **srijamalhar@gmail.com** with the subject `Mane Maarga security`.

Include what you found, how to reproduce it, and what an attacker could do with it. Please do not access, change or delete data that is not yours while testing, and never test with real people's records.

You can expect an acknowledgement within 7 days and an update on a fix within 30 days. With your permission, you will be credited in the changelog.

## In scope

- Authentication, sessions and role checks on API routes
- The approval gate: anything that lets a payment, loan, submission or status change run without the family's or an administrator's approval, run twice, or run with a changed payload
- Leaks of personal data: phone numbers, documents, photo location data, family progress links
- Upload handling, and the citation guard that stops unsourced figures reaching users

## Already known

These are listed in the README's security table as planned, not bugs: OTP sign-in for field workers, district-level access control, encrypted object storage, malware scanning of uploads, retention policies and link expiry.

## How the project checks itself

Every push runs ruff, mypy, 139 backend tests (including approval-gate bypass, replay, tampering and expiry), dependency audits for Python and npm, and CodeQL code scanning. Dependabot opens weekly update pull requests.

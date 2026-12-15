# ADR 0008 — A public, verifiable record of approvals and verified stages

**Status:** accepted · 16 Dec 2026

## Context
The flight recorder ([ADR 0002](0002-agent-runtime.md)) seals each agent run, and the audit trail records every sensitive action. Both live inside the system and are read by its own staff. Neither lets someone outside the office, a gram sabha, a journalist or an auditor, check that money was moved and stages were passed only as recorded, and that nobody quietly edited the history later. Asking them to trust the database is exactly the trust the product is meant to earn.

## Decision
A transparency log in the style of Certificate Transparency, in `backend/app/translog.py`:
- **What is logged.** Every executed approval (from the single executor) and every stage that becomes verified adds one entry: the kind of event, the taluk, the amount, the clause, the time, a pseudonymous case reference (an HMAC of the case ID), and a SHA-256 commitment to the full internal record. No names, no phone numbers, no documents.
- **How it is sealed.** Entries are the leaves of a Merkle tree hashed exactly as RFC 6962 specifies. A checkpoint (origin, size, root, time) is signed with ECDSA P-256; the signature is raw r||s so a browser's WebCrypto verifies it directly.
- **How anyone checks it.** Four public routes, no sign-in: the signed checkpoint, the entries, an inclusion proof for any entry, and a consistency proof between any two sizes. The public page `#/log` runs every check in the visitor's browser: the signature, the audit path from an entry to the signed root, and, against the checkpoint it saw last time, that the log only grew.
- **The key.** `MANE_MAARGA_LOG_SIGNING_KEY` (PEM) if set; otherwise derived from the server secret so a deployment keeps one key without another secret to manage. The page shows the key's fingerprint so it can be pinned.

## Alternatives considered
- **Publish the audit trail.** It names people and actions in detail; it cannot be published, and a published copy proves nothing about later edits.
- **A blockchain.** Gives the same append-only guarantee with far more machinery, cost and confusion. A signed Merkle log is what the web already uses for certificates.
- **Sign each entry separately.** Proves each entry but not that none was removed or reordered; the tree and its consistency proofs do.

## Consequences
- An edit to any logged entry changes the root, so it no longer matches a signature anyone has kept; rewriting history breaks the consistency proof against any earlier checkpoint.
- The tree is recomputed from the leaves on each request, which is fine for a taluk; a large deployment would cache subtree hashes.
- The demo signs with a key made for each browser session, so its log is real but not shared between visitors.
- Checked against the RFC 6962 test vectors, exhaustively for every tree size up to 33, and across languages: a checkpoint signed in Python verifies with the browser's WebCrypto.

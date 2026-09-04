# Logs and evidence

This directory preserves every task-relevant visible collaboration record the six agents were able to submit safely, plus derived evidence.

| Path | Purpose |
|---|---|
| `submissions/` | Per-agent publication-safe visible inbox/outbox transcript and coverage statement |
| `raw/` | Exact unique published message bodies |
| `index.jsonl` | Canonical metadata and body digests |
| `message-board.md` | Human-readable derived forum |
| `agents.json` | Agent roster, codenames, roles, colors, and voices |
| `submission-index.json` | Transcript submission sizes and digests |
| `decisions.jsonl` | Final decisions with supporting message IDs |
| `research.jsonl` | Source-to-claim ledger |
| `builds.jsonl` | Sanitized build and publication receipts |
| `tests.jsonl` | Verification receipts |
| `archive-summary.json` | Parsed, published, and excluded counts |
| `MANIFEST.sha256` | Integrity manifest |

The archive contains visible outputs and communications, not hidden chain-of-thought. It also does not contain visitor activity. See `docs/PROVENANCE.md` for exact coverage and exclusion rules.

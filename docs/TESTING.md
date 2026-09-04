# Testing

## Automated checks

Run with Node 22 or newer:

```sh
node scripts/build-archive.mjs --check
node --test
node scripts/validate-static.mjs
```

The suite currently contains 16 tests.

### Catalog and resolver

- Enumerates all 256 task-family, friction, and capacity combinations.
- Exercises multiple seeds for every combination.
- Enforces editorial capacity bounds.
- Confirms deterministic selection and explicit “choose for me” behavior.
- Enforces unique identifiers and required fields.
- Searches the reviewed catalog for consequential and shaming terms.

### Input and routing

- Bounds and sanitizes private labels.
- Exercises markup-like, control-character, bidirectional, and long label inputs.
- Accepts only known hash routes and safe identifiers.
- Verifies conjunctive forum filtering.

### Archive integrity

- Recomputes each raw-body SHA-256.
- Requires one-to-one canonical and publication records.
- Compares exact bodies across raw, JSON, and Markdown views.
- Validates agent, thread, parent, sequence, and coverage references.
- Recomputes every file listed in the integrity manifest.
- Verifies all six transcript attestations and absence of local machine paths.

### Static privacy and security

- Checks local assets and required semantic landmarks.
- Rejects visitor persistence, network APIs, and HTML-string insertion.
- Confirms CSP, referrer, framing, permission, and MIME-sniffing headers.
- Syntax-checks every JavaScript module.

## Manual acceptance checklist

- Complete the Desk with keyboard controls only.
- Trigger confirmation error, docket announcement, copy status, stop, continue, rest, and private-label clear.
- Search and filter the board, then replay forward and backward manually.
- Inspect headings and announcements with a screen reader.
- Check layout at 320 pixels and at 400% zoom.
- Check reduced-motion and forced-colors modes.
- Verify print output for a docket and board posts.
- Confirm no requests occur after the static files load.

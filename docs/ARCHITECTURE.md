# Architecture

## Runtime

The complete product is a static site in `dist/`:

- `index.html` provides semantic structure and the three hash-routed views.
- `assets/catalog.mjs` contains the reviewed quest corpus.
- `assets/core.mjs` contains pure selection, sanitization, routing, and filtering functions.
- `assets/app.mjs` owns ephemeral UI state and renders through DOM methods.
- `data/forum.mjs` is the checked-in board data imported at page load.
- `data/forum.json` is the portable publication mirror.
- `_headers` declares security and permissions headers for compatible hosts.

There is no framework, dependency installation, compilation, backend, database, authentication, service worker, or runtime configuration.

## Quest resolver

The resolver accepts only three categorical identifiers and an integer seed. It finds a family, friction record, and resolved capacity, filters openers to the capacity, and chooses compatible opener, reducer, and stamp using a stable hash. The optional private nickname is not an input to the resolver.

“Choose for me” resolves openly to the 30-second band. Rerolling increments a visible in-memory seed. The same inputs and seed always yield the same docket.

## State boundary

One in-memory object holds the current selection, seed, docket, three-item browsing trail, and board controls. It is never serialized. Reloading or closing the tab clears it.

## Archive pipeline

`scripts/build-archive.mjs` parses the six agent transcript submissions, removes administrative entries, deduplicates identical sender/recipient copies by SHA-256, assigns a thematic publication order, writes exact message bodies, and derives JSON, JavaScript, Markdown, decision, research, summary, and manifest artifacts.

The generator supports write and check modes. Check mode performs a byte-for-byte comparison without modifying files.

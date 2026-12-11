# Senate Judiciary written witness testimony

The fifth RatCheck edition contained ten House Science Committee publications, five GovInfo hearing listings and three Bluesky actions in the current statement ledger. The upstream explorer separately displayed 1,011 historical social records. The hearing listing identifies a proceeding but does not establish who said particular words. None of the 18 current statement records linked an individual Senate witness to a submitted document. [Congress sources and limitations](../congress/README.md) · [Bluesky source audit](../statements/README.md)

On December 11, 2026, the collector retrieved eight committee-linked PDFs at two hearings. Six yielded an excerpt with a physical PDF page number. Stuart Russell’s file contains damaged character mappings in its text layer. Neither that file nor Lindsey Isaacs’s file yielded a sentence passing the published selection rules. Each retains its document citation and checksum. The Senate’s witness cards supply the author attribution. The hearing date and the retrieval timestamp are separate fields. The public record here establishes submission of written testimony. Oral delivery, member endorsement, the intended target and policy stance require separate evidence. [Replayable evidence batch](seed.json)

| Hearing date | Senate Judiciary hearing | Submitted documents | Excerpts |
|---|---|---:|---:|
| 2023-07-25 | [Oversight of A.I.: Principles for Regulation](https://www.judiciary.senate.gov/committee-activity/hearings/oversight-of-ai-principles-for-regulation) | 3 | 2 |
| 2026-09-23 | [Always Watching: Flock’s Nationwide AI Surveillance Network](https://www.judiciary.senate.gov/committee-activity/hearings/always-watching-flocks-nationwide-ai-surveillance-network) | 5 | 4 |

For example, the committee links Dario Amodei to his written testimony at the July 2023 hearing. On PDF page 5, the submission reads “Second, we recommend a ‘testing and auditing regime’ for new and more powerful models.” The ledger preserves the original quotation marks, PDF checksum, page, and committee attribution URL. [Official written testimony](https://www.judiciary.senate.gov/download/2023-07-26-testimony-amodei) · [Hearing and witness roster](https://www.judiciary.senate.gov/committee-activity/hearings/oversight-of-ai-principles-for-regulation)

## Collection and replay

The collector checks the first visible Senate Judiciary hearings index page and the reviewed July 2023 hearing. It filters visible hearing titles for specific AI and semiconductor terms. Each poll follows up to two additional matched hearing links in publisher order, with up to 12 document requests. It accepts only a unique named witness card with a single committee-hosted “Download Testimony” link. Ambiguous cards, unavailable attachments and capped collection are recorded as source gaps. A private date-indexed, checksummed cache preserves fetched inputs and resumes interrupted polls. Unchanged documents and attribution are suppressed as redundant revisions. Framing text, attachments, and submitted prose are treated as untrusted data. [Committee index](https://www.judiciary.senate.gov/committee-activity/hearings) · [Collector and selection rules](../../ratcheck/communications.py)

Poppler extracts text from the official PDF. In the first ten physical pages the collector prefers the first readable sentence matching an explicit recommendation phrase. It falls back to the first eligible governance sentence. The excerpt must have 9–45 words, satisfy the source-text checks and end with sentence punctuation. Line breaks and spacing are normalized. The PDF page and bytes remain the authority for context. Search results capture only the publisher’s accessible index, linked attachments and legible text. Page limits, language, document scans, title matching and changing index contents affect recall. Older hearings outside the watchlist, alternative witness-card formats, oral exchanges, video and transcripts need additional collection. Historical removals and edits after a hearing leaves the index can go unobserved. Use the witness’s original PDF when evaluating claims or positions. The sample is unsuitable for a comparison of witnesses’ or members’ speech frequencies. [Collector](../../ratcheck/communications.py) · [Historical batch](seed.json)

Run against a local ledger. The public endpoint needs no credential. Each uncached request has a one-second pause. A 403, 429 or 503 ends that poll. Fetch and redirect hosts are limited to the Committee. The cache stores full public source bytes outside Git.

```sh
python -m ratcheck.communications --db var/ledger.sqlite --archive var/private-judiciary
```

Replay the saved primary inputs into a clean ledger. Supply the date of the matching cache index. With the December 11 cache, this reconstructs the entire eight-record batch byte for byte. Researchers without the cache can inspect each official hearing roster and hash the PDF served by its attachment link. Dynamic hearing-page HTML may subsequently differ even when its witness cards still agree.

```sh
python -m ratcheck.communications --db var/replay.sqlite --archive var/private-judiciary \
  --day 2026-12-11 --replay --output var/testimony-replay.json
cmp research/communications/seed.json var/testimony-replay.json
```

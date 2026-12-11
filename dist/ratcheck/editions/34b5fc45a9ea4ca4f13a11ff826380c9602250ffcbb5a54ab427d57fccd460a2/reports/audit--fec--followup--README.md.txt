# Supplemental FEC filing audit, edition 1

On December 11, 2026, RatCheck completed whole-file SHA-256 checks for **14 more filings** spanning 234,789,719 bytes. These were previously above the first audit’s size budget. The checks locate nine more frozen employee lines and 52 more matched employee replay lines on Schedule A or Form 6. One further replay pointer lands on another schedule. The earlier audit and published historical sample retain their original versions. [Supplemental evidence and resumable checkpoints](edition-01.ndjson) · [First audit](../README.md)

| Measure | Original audit | Added in this edition | Across both editions |
| --- | ---: | ---: | ---: |
| Whole electronic reports read | 1,015 | 14 | 1,029 |
| Frozen employee gift lines located | 1,246 | 9 | 1,255 of 1,317 |
| Frozen date, amount and filer matches | 1,222 | 9 | 1,231 |
| Employee replay lines located on Schedule A or Form 6 | 2,395 | 52 | 2,447 of 4,548 |
| Replay date, amount and filer matches | 2,376 | 51 | 2,427 |

Of the 123 originally size-limited filings, 109 still require a completed whole-document audit. This includes two partially read files. Their saved ranges establish which bytes were checked. Supplemental totals use completed documents only. The overlapping upstream tables have separate denominators. Neither line matches nor filing checksums establish actual employment, the source of funds in an earmark, or the disposition of later amendments.

Each completed filing has an evidence record with ID `whole_report`, source URL, full SHA-256, byte and line counts, and row dispositions. Search those records inside the NDJSON batches. A row disposition identifies the upstream table and row, FEC transaction ID, actual physical line when uniquely located, and the checks performed. Duplicated transaction IDs are flagged. An independent single-stream Python hashlib pass returned identical digests for filings 1561124, 1746037 and 1829586. [Example filing](https://docquery.fec.gov/dcdev/posted/1561124.fec)

## Run or resume

Use Python 3.11+ with OpenSSL libcrypto on Linux. Weekly collection runs this adapter via the main observatory workflow. The default successful read allowance is 128 MiB per ISO week. Set the nonsecret environment variable `RATCHECK_FEC_AUDIT_MIB` or pass `--budget-mib` to override it. Replaying the portable ledger restores prior checkpoints. The adapter imports this supplemental edition idempotently before undertaking additional work.

```sh
python -m audit.fec.followup.run --db ./audit-work.sqlite --budget-mib 0
python -m audit.fec.followup.run --db ./audit-work.sqlite --budget-mib 128 --week 2026-W51
python -m ratcheck.ledger --db ./audit-work.sqlite release ./supplemental-release
python -m unittest discover -s tests -p 'test_fec_large_audit.py'
```

A network read requests at most eight MiB. Every continuation requires the same strong HTTP ETag, the expected byte interval and an identity-encoded response. The parser stops at a complete physical line. To resume a cumulative hash, the ledger stores eight OpenSSL SHA-256 chaining words at the preceding 64-byte boundary, plus numeric offsets and counts. The next request rereads the short overlap directly from the source. No pending source bytes, donor text, or partial line are persisted. An on-start test checks the platform’s OpenSSL continuation against hashlib. Changed validators and incomplete responses leave the last committed checkpoint intact. A failed or interrupted request may transfer bytes again on retry.

For each range, `document_sha256` applies only to the HTTP response at the specified first and last byte. The final `whole_report` record contains the cumulative SHA-256 of the entire original FEC document. Source sizes measured from FEC headers prioritize a queue of small filings with frozen employee references before larger files. [Queue and measured sizes](report-sizes.json)

[Supplemental edition 2](EDITION-02.md) continues from these checkpoints and provides cumulative coverage along with independent checks of selected conduit receipt lines.

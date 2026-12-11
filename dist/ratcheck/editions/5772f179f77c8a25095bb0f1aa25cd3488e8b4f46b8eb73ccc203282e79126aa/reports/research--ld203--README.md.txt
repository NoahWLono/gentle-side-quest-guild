# Federal lobbying contribution reports

The bounded replication read seven federal LD-203 reports and retained four reported contribution lines. RatCheck compared the contributor, payee, transaction date and amount on each line with the same ordinal in the agency’s printable filing. All four comparisons agreed. LD-203 records can overlap FEC records and amended reports. The ledger keeps these lines as non-additive disclosures. [Ledger batch](seed.json) · [URL-level document receipts](coverage.json)

| Reported contributor | Payee as filed | Date | Amount | Filed context |
| --- | --- | --- | ---: | --- |
| Anthropic | Trump Vance Inaugural Committee, Inc. | January 8, 2025 | $50,000 | Organisation filer, contributor SELF. [Printable filing](https://lda.gov/filings/public/contribution/e75b2cf0-9ad9-460e-b7b0-4d9d4a00fa06/print/) |
| Nvidia Corporation | Trump Vance Inaugural Committee, Inc. | January 13, 2025 | $1,000,000 | Organisation filer, contributor SELF. [Printable filing](https://lda.gov/filings/public/contribution/00b99182-92df-40e2-a195-e5e7e9a8c341/print/) |
| Jed Nicholas Bhuta | Pete Aguilar for Congress | March 21, 2023 | $2,250 | Lobbyist filer, contributor SELF. [Printable filing](https://lda.gov/filings/public/contribution/9d59897f-3b63-4925-a25a-04c00cca62b8/print/) |
| Don Nickles | Scalise Leadership PAC | June 7, 2023 | $2,000 | Lobbyist filer, contributor SELF. [Printable filing](https://lda.gov/filings/public/contribution/947097dc-834c-4c7b-8387-116febca7d2a/print/) |

The inaugural committee entries describe corporate activity with an inaugural committee. The other two items are a deliberately selected validation pair, one per upstream table. Both payee, date and amount triples agree with those in the upstream extracts. Neither report assigns its lobbyist’s personal contribution to a client. No line in this audit assigns a payment to a member on the basis of the honoree field.

Bhuta appears in Tower 19’s first-quarter 2023 report for “Aquia Group on behalf of Anthropic, PBC.” Nickles appears in The Nickles Group’s Nvidia **registration**. Its second-quarter 2023 activity report names another lobbyist. The latter observation matters if an analysis requires the contributor to appear on a quarterly activity report. A registration can support the upstream’s broader “client filing” wording. [Tower 19 activity report](https://lda.gov/filings/public/filing/5db34ca2-7ffb-415d-8052-f58363d4dc50/print/) · [Nickles Group registration](https://lda.gov/filings/public/filing/048420b9-a40d-4c9b-80bc-82a58ea9c1ed/print/) · [Nickles Group activity report](https://lda.gov/filings/public/filing/b38b0142-c4e3-4853-a3bf-a1269e162459/print/)

Good Ventures Foundation’s IRS returns ending in June of 2020 through 2025 explicitly identify Open Philanthropy Action Fund, a 501(c)(4), with the relationship description “COMMON CONTROL.” These are six fiscal-period observations. Arnold & Porter’s first-half 2021 LD-2s name that exact action fund as its client. The firm’s own midyear LD-203 reported 20 items across its activities. RatCheck retains the report header, filing count and supporting registrations. It assigns none of those 20 items to the action fund. The selection makes no finding about which institution paid for any later political activity. The second half lacked a qualifying substantive quarterly or amendment report under this selector. [IRS return locators, exact XML checksums and date intervals](ea-scope.json) · [First-quarter client filing](https://lda.gov/filings/public/filing/a2c540cf-38e6-4bf7-9563-d487a27729c6/print/) · [Registrant LD-203](https://lda.gov/filings/public/contribution/d841bc2b-41f5-4922-8f52-c81beb1bdfc8/print/)

## Reproduce and refresh

```sh
python -m ratcheck.ld203 --seed --output /tmp/ld203.json --coverage /tmp/ld203-receipts.json
python -m ratcheck.ld203 --seed --replay-day 2026-12-11 --output /tmp/ld203-offline.json
python -m ratcheck.ld203 --since-year 2025 --year 2026 --output /tmp/rolling-ld203.json --db /tmp/ratcheck.sqlite
python research/ld203/check_scope.py --irs-cache .ratcheck/irs
python -m unittest discover -s tests -p test_ld203.py
```

The official filing-level API and separate printable views are public without credentials. The command spaces uncached requests at least 4.2 seconds apart, honors an access or rate block by stopping new requests and stores raw receipts outside Git. A replay requires that day’s cache of original responses under `.ratcheck/ld203`. A separate read of the cited IRS XML validates institutional scope. The bundled sanitized seed can be ingested directly into the ledger without this cache. Raw forms include contact fields and should not be uploaded to the dashboard. [Official API documentation](https://lda.gov/api/redoc/v1/)

The scoped organization selectors use exact LDA registrant IDs, annual and half-year windows, and matching LD-2 client identities. The live adapter checks Anthropic and Nvidia as organization filers. It checks Arnold & Porter as a third-party registrant in periods where the named client’s institutional evidence covers the full half-year. Named-lobbyist rows currently cover the two independently checked baseline examples. The selectors do not exhaust lobbyists, intermediaries or other EA institutions. Each organization query is bounded to one page of 25 reports. The adapter records a coverage limitation if that would truncate results. A no-contributions flag applies to the individual report on which it appears. Amendment families and other data sources require separate reconciliation.

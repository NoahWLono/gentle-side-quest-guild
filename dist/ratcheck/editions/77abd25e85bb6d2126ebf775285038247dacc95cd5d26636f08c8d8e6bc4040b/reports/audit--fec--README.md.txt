# Independent FEC reconciliation

RatCheck retrieved 1,015 original electronic filings from the FEC on December 11, 2026. All 102 AnthroPAC entries in the frozen source match the filed dates, amounts and committee identifiers. Employee verification is partial. Two replay entries classified as Nvidia employee money identify a different employer on the actual receipt.

The baseline is commit `21b28d83765dc225e925a9ecd3c5376c863866f4`. The [row-level reconciliation](results/lines.tsv) points to the corresponding TSV row including its header, the filing and transaction ID, and the one-based physical line of the source file. The [document register](results/source-documents.ndjson) records each retrieval status, URL and, for accepted document bytes, SHA-256 digest. No donor names or addresses are included in these new outputs. [Counts and crosswalk checksums](results/summary.json)

## PAC disbursements

| Frozen subset | Lines | Amount as counted |
| --- | ---: | ---: |
| Positive contributions | 98 | $231,750 |
| Voids | 2 | −$6,000 |
| Returns reported by recipients | 2 | −$5,000 |
| Net in this frozen subset | 102 | $220,750 |

For the two recipient reports the refund appears as a positive disbursement by the recipient to AnthroPAC. Reversing its sign reconciles the frozen table. Of the 102 rows, 88 carry a candidate ID in the upstream data. Each matches the ID on the PAC's own filing and the FEC's 2026 authorized candidate–committee linkage. Across all 102 entries, 89 recipient committees link to the named member via an authorized committee ID and the public Bioguide/FEC crosswalk. The remaining 13 entries concern leadership or joint fundraising committees. Assigning their entire receipts to a member's personal or campaign income would overstate what was disclosed. [FEC filing examples](https://docquery.fec.gov/dcdev/posted/1999114.fec) · [Recipient refund report](https://docquery.fec.gov/dcdev/posted/2025376.fec) · [Candidate–committee linkages](https://www.fec.gov/campaign-finance-data/candidate-committee-linkage-file-description/)

The live collector covers all AnthroPAC non-memo Schedule B line 23 disbursements in the F3X reports indexed for committee C00946111. The initial run spanned eight F3X filings and produced 120 lines, including payees outside the frozen member roster and activity after the earlier cutoff. These figures describe different populations. The collector includes signed reversals. A full net flow also requires recipient-reported refunds and a reciprocal reconciliation. [OpenFEC committee filing index](https://www.fec.gov/data/filings/?data_type=processed&committee_id=C00946111) · [Initial live observation](../../research/fec/seed.json)

## Employee receipts and attribution

| Frozen source | Baseline rows | Located Schedule A or Form 6 lines | Exact filed date, amount and filer |
| --- | ---: | ---: | ---: |
| Frozen Anthropic employee gifts | 1,317 | 1,246 | 1,222 |
| Matched employee replay, both companies | 4,548 | 2,395 | 2,376 |

These tables overlap. Adding their row counts would count some transactions twice. A matching name, amount, committee and date establishes the reported line. Employer fields are self-reported, and member mappings require their own evidence. A matching filing can be followed by an amendment.

* In the frozen Anthropic table, all 1,246 located lines also matched donor name and employer string after punctuation and case normalization. The 24 date/amount/filer differences include 18 shared allocations and six conduits. For example, frozen row 751 dates a $3,500 share to July 13. The cited Schedule A line records August 6. A study of temporal ordering must distinguish gift date and allocation date. [Allocation filing](https://docquery.fec.gov/dcdev/posted/2026655.fec)
* For the matched replay, 2,395 located employee lines matched the reported employer string and 2,392 matched the donor name under the comparison rule. The FEC employer field on two $100 Nvidia-labeled lines says WWEDRIVEU. The occupation says NVIDIA SHUTTLE BUS DRIVER. A direct-employer analysis should exclude both pending contrary employment evidence. Another frozen replay entry labels the employer NVIDIA (CONTRACTOR), and its cited filing exceeded the size cutoff. Separate treatment of contractors affects attribution. [FEC filing 1511619, transactions SA11A.1563303 and SA11A.1563200](https://docquery.fec.gov/dcdev/posted/1511619.fec)
* Across the replay, 53 of 4,548 employer strings fall outside a conservative exact company/legal-name match. Reasons include spelling variants, subsidiary names, multiple organizations, swapped occupation and employer fields, and explicit contractor language. This flags review candidates. It does not imply 53 incorrect attributions.
* Of 31 frozen employee entries without an electronic donor filing number, 16 could be joined uniquely to an alternate replay pointer using committee, member, name, date and amount. Fourteen of those yielded located lines and two referenced oversize reports. Fifteen remain without a resolved pointer. Eight have a filing image link but no employer-as-filed in the frozen table. They total $41,500. The alternate OpenFEC search encountered HTTP 429 after six unsuccessful exact lookups. Remaining API lookups were deferred. [Pointer recovery results](alternate-pointers.json)
* The four archived [FEC linkage ZIP files](reference) map authorized committees to candidates in the transaction's two-year filing cycle. Combined with [the public identity crosswalk](../../research/congress/identities.json), this supported the member/committee association on 3,337 replay entries and 774 frozen employee entries. Other structures, including joint fundraisers and leadership PACs, require separate allocation evidence. These crosswalk counts are independent of successful receipt retrieval.

The 12 MiB per-filing retrieval budget excluded 123 of 1,138 distinct referenced electronic filings, including large conduit reports. FEC Content-Length values for these 123 reports total 166,054,841,004 bytes. The largest is 10,510,030,875 bytes. To extend the audit, increase the streaming collector’s per-file budget with `--max-mib` and save the new results in a separate directory. Thus 2,138 replay rows and 56 frozen employee rows reference reports beyond the budget. Fifteen other replay rows locate an electronic line on another schedule, including return disbursements. The automated direct receipt checks leave these for reconciliation. The audit did not reconstruct unitemized receipts, every downstream allocation, every latest amendment or the LD-203 lobbyist population. Completeness of everyone included or excluded remains unverified. [FEC electronic filing formats](https://www.fec.gov/help-candidates-and-committees/filing-reports/electronic-filing/)

## Published personal-receipt sample

The [historical sample](../../research/fec/employee-seed.json) comprises 636 positive, direct, itemized Schedule A line 11(a)(i) receipts. The source lines produce 185 Anthropic filing/day/committee subtotals across 84 mapped members, and 332 Nvidia subtotals across 53 mapped members. A subtotal combines only the eligible individuals reporting the same company in one committee's filing on one day. The selection requires exact date, amount, name, employer and committee checks, a strict company-name match, a linked authorized committee, an individual payer, and a unique transaction reference within the committee in the frozen replay. Memo records, back-references, notices and shared allocations are excluded. Each subtotal lists its source line numbers, original transaction IDs and cents. The source group is a display label for individual payers. It establishes no corporate authorization of their activity.

The source status is partial. Published amounts represent the observed positive receipts in this audit sample. Estimates of total fundraising, net contributions, relative company influence or party differences require a separately designed analysis with refunds, amendment chains, missingness, time windows and comparable coverage. The opened filings favor smaller committees and direct reports. No recipient's lack of a sampled record is evidence of zero receipts. FEC individual contributor information is subject to statutory use restrictions. [FEC guidance on the sale or use of contributor information](https://www.fec.gov/updates/sale-or-use-contributor-information/)

## Replay

Run from the repository root with Python 3.11 or later. The private cache is resumable and contains sensitive raw filings. The four FEC linkage ZIP files are small public candidate/committee crosswalks. The report records their checksums. Use the corresponding frozen version of the identity crosswalk when replaying this commit.

```sh
python audit/fec/fetch.py /tmp/ratcheck-primary-fec --alternate-pointers audit/fec/alternate-pointers.json
python audit/fec/reconcile.py /tmp/ratcheck-primary-fec audit/fec/reference /tmp/ratcheck-results --alternate-pointers audit/fec/alternate-pointers.json
cmp audit/fec/results/lines.tsv /tmp/ratcheck-results/lines.tsv
python audit/fec/publish_receipts.py /tmp/ratcheck-primary-fec /tmp/ratcheck-results /tmp/ratcheck-employees.json
python -m ratcheck.ledger --db /tmp/ratcheck-evidence.sqlite ingest /tmp/ratcheck-employees.json
python -m unittest discover -s tests -p test_fec.py
```

New fetches have new retrieval timestamps. Compare source hashes and line IDs to the saved register. To investigate the remaining pointers afresh, run `python audit/fec/recover.py /tmp/candidate-pointers.json`. The optional FEC_API_KEY increases the documented OpenFEC request allowance. The code stops API lookups on a service block and keeps original evidence pointers.

For an independent filing check, download the register's source URL, hash the original bytes with SHA-256, and split records on LF and fields on the byte 0x1c. Preserve LF when counting physical lines. For Schedule A and B, the filing committee, transaction ID, date and amount are in zero-based fields 1, 2, 19 and 20. For Schedule B the recipient committee is in field 24. The audit reports a transaction-ID collision or missing ID as unresolved.


## Ongoing employee discovery

Run `python -m ratcheck.fec_employees --db /path/to/ledger.sqlite` to advance two independent cursors for each employer. One checks FEC load dates through the prior UTC day for newly processed and amended disclosures. The other backfills receipt dates in 31-day windows beginning January 1, 2020. Each invocation processes at most one 100-row page per employer and lane. Exact matches accept the company name or its legal suffix in the reported employer field. A company name appearing only in the occupation field does not qualify for discovery.

The collector stores a disclosure lead per company, filing, committee and receipt date. It records FEC item IDs and cents and omits donor names and addresses. It retains the URL and SHA-256 for each response page plus the original electronic filing URL. Leads accumulate across paginated results with duplicate sub-IDs suppressed across both search lanes. Each filing version remains distinct for audit and may overlap another version. Separate gross-positive and negative discovery subtotals describe the items retrieved. Conduit duplication, memo status, refunds, changing committee mappings and amended or deleted receipts need resolution before an item enters the financial ledger. Both streams report partial coverage. A failed API page leaves the last successful cursor intact.

`FEC_API_KEY` is optional and must be stored as a secret. The free public DEMO_KEY is subject to shared throttling. An observed HTTP 401, 403, 429 or 503 ends further API calls for that run. Tests exercise pagination, amendment separation, privacy projection and retries. A public OpenFEC response confirmed the item parser. The shared API rate limit prevented live validation of the full multi-page discovery job. [Official OpenFEC Schedule A resource](https://api.open.fec.gov/developers/#/receipts/get_schedules_schedule_a_)

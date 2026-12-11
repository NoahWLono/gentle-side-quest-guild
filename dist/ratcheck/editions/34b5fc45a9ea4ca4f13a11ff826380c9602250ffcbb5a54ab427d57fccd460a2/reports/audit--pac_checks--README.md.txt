# AnthroPAC independent expenditures and recipient campaign receipts

RatCheck checked the FEC's 2026 cycle bulk independent-expenditure file and campaign-reported Schedule A receipts on December 11, 2026. AnthroPAC's original Form 1 identifies committee C00946111, filing date April 3, 2026, and connected organization Anthropic PBC. The check begins with that registration. The monitored committee ID is exact. A separate institutional basis would be required to add a committee connected to Nvidia or to an EA-affiliated organization. Coverage for other committees remains open. [Original Form 1](https://docquery.fec.gov/dcdev/posted/1957481.fec)

## Independent expenditures

Of 51,966 filing-version rows in the downloaded 2026 FEC bulk file, **zero identified C00946111 in the spender ID column**. This bounds the result to that file, identifier and retrieval. The file can contain 24/48-hour notices and retained earlier amendment versions. A candidate named on Schedule E is the target of support or opposition. The candidate does not thereby receive the reported payment. The collector preserves the direction, candidate ID, filed and dissemination dates, amendment, reported amount and source. It does not sum filing versions. [FEC data](https://www.fec.gov/files/bulk-downloads/2026/independent_expenditure_2026.csv) · [FEC file description and duplication caveat](https://www.fec.gov/campaign-finance-data/independent-expenditures-file-description/)

## Recipient reports

The OpenFEC Schedule A search by contributor ID and cycle returned 74 rows. Of these, 57 were associated with House or Senate principal campaign committees in the search response. An independent join to the cycle's FEC Candidate–Committee Linkage file retained only authorized House or Senate committees. Requiring nonmemo line 11C left **53 eligible campaign receipts**. Three excluded campaign rows were memoed line 12 and one was memoed line 11C. The other 17 rows fell outside the congressional campaign committee scope. [OpenFEC search](https://api.open.fec.gov/v1/schedules/schedule_a/?contributor_id=C00946111&two_year_transaction_period=2026&per_page=100&sort=contribution_receipt_date) · [2026 candidate–committee linkage](https://www.fec.gov/files/bulk-downloads/2026/ccl26.zip)

**All 53 eligible rows** matched the original filing's contributor committee ID, transaction ID, date and amount across 49 filings. The [receipt ledger](receipts.ndjson) records the original filing and physical line, source SHA-256, reporting and contributor committee IDs, date, cents, cycle-linked candidate IDs and discovery provenance. Compare the campaign's Form 3 Schedule A with the PAC's Schedule B for reconciliation. Do not sum the two views. This check does not certify a complete current net contribution total, a politician's receipt of money personally, or the absence of refunds. Each version of a filing remains historical evidence. [Coverage and checksums](coverage.json)

The live OpenFEC search succeeded at 03:24 UTC. A repeat request encountered HTTP 429. The independent filing check reused the saved successful search response, matched the candidate and committee IDs against the FEC's 2026 CCL and separately downloaded the original electronic filings. Raw API responses with additional disclosure fields are excluded from this repository.

## Reproduce

```sh
python -m ratcheck.fec_pac_checks --db var/ledger.sqlite --cycle 2026
python -m ratcheck.ledger --db var/ledger.sqlite release var/releases/pac-checks
```

A free OpenFEC key can be supplied via `FEC_API_KEY`. The public DEMO_KEY fallback can be rate-limited. Use `--batch-dir DIR` for portable per-source batches. A limited or failed source becomes an explicit coverage entry. A complete bulk census and each successfully checked recipient filing commit independently. Subsequent runs can reuse already checked filings when their search and CCL inputs are unchanged. The CLI defaults to the current election cycle and accepts earlier even cycles from the committee's 2026 registration onward. Schedule A results are recipient-side, non-additive observations. Scope excludes private donor information and any assumptions about why a candidate acted.

The compact filing-checks.ndjson.gz archive retains the 52 original ingestion batches, including their source timestamps and checkpoints. Replaying it restores the registration, the 53 recipient-side observations, and the scope of the empty independent-expenditure search. Repeated replay preserves the same evidence history. The recipient-side rows are classified as disclosures so that the separately reported PAC disbursements keep their own denominator.

The [campaign/PAC cross-view report](CROSSVIEW.md) compares all 53 campaign receipts with 120 PAC Schedule B entries and retains competing matches, stop payments and unpaired records. [Machine-readable comparison](crossview.json)

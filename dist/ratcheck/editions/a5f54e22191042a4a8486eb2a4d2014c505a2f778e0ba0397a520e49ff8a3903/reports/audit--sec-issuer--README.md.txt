# Anthropic’s SEC issuer identity

Anthropic identifies its U.S. contracting entity as **Anthropic, PBC**. Amazon’s annual report for 2025 independently describes “investments in convertible notes from Anthropic, PBC.” A search of SEC Form D issuer tables and EDGAR filing indexes found **zero exact matches** for this corporate name from January 1, 2020 through the available December 10, 2026 index. The audit assigns no SEC issuer CIK or Form D accession to the operating company. [Anthropic commercial terms](https://www.anthropic.com/legal/commercial-terms) · [Amazon Form 10-K, accession 0001018724-26-000004](https://www.sec.gov/Archives/edgar/data/1018724/000101872426000004/amzn-20251231.htm)

## Search coverage

| SEC source | Window | Records searched | Distinct candidate CIKs | Exact or bare names |
| --- | --- | ---: | ---: | ---: |
| Quarterly Form D issuer tables | 2020 Q1 through 2026 Q3 | 389,238 issuer rows | 80 | 0 |
| Quarterly EDGAR master indexes, forms D and D/A | Jan. 1, 2020 through Dec. 10, 2026 | 402,200 filing-index rows | 83 | 0 |

The 27 structured archives contain 382,504 primary and 6,734 other issuer rows. The search covered the filed entity name and all six issuer and EDGAR previous-name columns. It located 104 candidate rows across 101 accessions. The SEC posts these tables quarterly. Some late filings enter the following quarter’s archive. [SEC Form D datasets and posting schedule](https://www.sec.gov/data-research/sec-markets-data/form-d-data-sets)

The separately generated master-index search examined 28 quarterly files. It read 255,064 Form D rows and 147,136 amendment rows and located 106 candidate rows across 103 distinct accessions. The latest index identified December 10, 2026 as its last day of data. Its fourth-quarter rows identify the indexed filer by company name. The fourth-quarter structured table with historical names was pending. [EDGAR master indexes](https://www.sec.gov/Archives/edgar/full-index/) · [Fourth-quarter index](https://www.sec.gov/Archives/edgar/full-index/2026/QTR4/master.gz)

For an exact match, the checker applies Unicode normalization and case folding, removes punctuation and spacing, and accepts “Anthropic PBC” or “Anthropic Public Benefit Corporation.” It also checks the bare name “Anthropic” separately. The broader candidate count includes names containing “Anthropic” with no immediately preceding English letter, including names ending in a series number. Each source has its own reporting universe and coverage dates. Candidate counts overlap across the two searches. [Checker](check.py) · [Dated receipt and source hashes](receipt.json)

## One company name that needs a separate identity

The Form D for **ANTHROPIC SPV**, accession 0002154504-26-000001, was filed November 9, 2026. Its as-filed primary issuer CIK is 0002154504, its entity type is “Limited Liability Company,” and its industry group is “Pooled Investment Fund.” The issuer and industry fields establish the vehicle’s identity. Its name alone supplies no evidence of which securities it actually held, an investment by any individual, or a payment to an officeholder. [Original Form D XML](https://www.sec.gov/Archives/edgar/data/2154504/000215450426000001/primary_doc.xml) · [Complete SEC submission](https://www.sec.gov/Archives/edgar/data/2154504/0002154504-26-000001.txt)

The searches can miss a filing under an unknown legal alias or an unidentified affiliate. Other exemptions and transactions outside Form D have separate reporting rules. The confirmed corporate name and Amazon’s description of its investment remain independent of the Form D search. No financing total, founder or employee activity, political expenditure or claim about an absence of fundraising follows from the zero matches.

## Reproduce

Run the following from the repository root with Python 3.11 or later. An empty cache requires approximately 190 MiB of public source downloads. The checker spaces its requests and stops on an access or network error. Keep the original bytes outside the repository. The committed receipt contains source URLs and SHA-256 hashes, aggregate counts, two corporate-name excerpts and selected fields of one vehicle filing. Addresses, signatures, contact details, related-person schedules and investor identities are omitted.

```sh
python3 -I audit/sec-issuer/check.py /tmp/ratcheck-sec-edgar --fetch-missing
python3 -I audit/sec-issuer/check.py /tmp/ratcheck-sec-edgar
```

The second command works offline from the populated cache. SEC indexes, the dataset directory and corporate terms can subsequently change. A different hash stops exact reproduction and identifies the affected source. To retain a new comparison receipt using a fresh cache, supply `--write <new-path>`. The checker fixes the search window to this edition and refuses to overwrite an existing receipt.

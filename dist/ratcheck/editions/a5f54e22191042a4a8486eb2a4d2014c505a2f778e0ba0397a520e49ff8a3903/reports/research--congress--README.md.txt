# Congressional evidence

The December 11, 2026 collection contains 538 members on dated primary rosters, including delegates and the Resident Commissioner. The House Clerk published its list December 3 and Senate Legislative Information System published its list December 10. There are 264 historical profiles from the community crosswalk and one additional person for whom the crosswalk's term end lies in the future despite absence from the official House roster. Each person's record states the date and source. See [members](members.json), [identity crosswalk](identities.json), [audit](../../audit/congress/roster-2026-12-11.json) and [resource-level fetch receipts](coverage.json).

Congressional coverage from 2020 starts with nine selected bills and their actions, versions, amendments and cosponsor histories. Nine associated roll calls include 2,554 recorded member choices. The bill identifier combines Congress, bill type and number. Each roll retains the chamber's actual question and its corresponding bill actions. A motion to proceed, cloture vote, amendment vote and final passage each document a different decision. Some versions of an omnibus bill can have different subjects. Research on a specific provision requires identifying the version and amendment then before the chamber. Document versions link to the official text. [Bills](bills.json) · [Roll calls](votes.json) · [Reviewed starting watchlist](../../taxonomy/bill-watch.json)

The initial collection has ten House Science Committee publications and five GovInfo hearing listings. Six items have an explicit speaker or letter-author credit supported by the source text. Senate, individual press offices, newsletters and other committee feeds require additional sources. The committee publications are records of what the publisher said. Allegations and questions embedded in them require independent evidence. Several House feed dates have day numbers above 31. The collector keeps the as-filed string and, when available, verifies the publication date against the linked page. A hearing listing date is its feed publication date. [Publications](statements.json) · [Attribution decisions](../../taxonomy/statement-credits.json)

The later legislative supplement recovered four additional amendment rolls, linked 22 version documents to their source hashes, and reconciled 3,614 member choices against official chamber records. [Legislative recheck](../congress-legislation/README.md)

## Collection

Run from repository root using Python 3.11 or newer.

```sh
python -m ratcheck.congress --batch-dir /tmp/congress-batches
python -m unittest discover -s tests -p test_congress.py
python audit/congress/check_roster.py
```

The collector uses standard-library HTTPS requests with a finite timeout and byte limit. New legislative collections compress original documents by SHA-256 under `.ratcheck/congress-v2/raw`. The initial collector used `.ratcheck/congress/raw`. The per-day receipt index assigns URLs to the retrieved bytes and timestamps. A same-day retry reuses completed fetches. The index and source objects can be archived together outside Git. Replay against a new empty output directory for the initial snapshot. For later snapshots, begin with the prior snapshot and its pending bill queue. To reproduce the original nine-roll extraction exactly, use the collector at commit `ba5292d` with its initial cache. The current collector also requests amendment rolls and individual version documents.

```sh
python -m ratcheck.congress --cache .ratcheck/congress --replay-day 2026-12-11 --output /tmp/congress-replay
```

Each JSON evidence export has stable identifiers and source receipts. The optional batch directory supplies input for the RatCheck ledger and should be fresh for each run. Store one dated snapshot for each successful release. `coverage.json` reports individual fetch outcomes. A blocked refresh preserves previously published records and timestamps. Coverage status counts successful network/parsing operations. Population completeness requires a separate review.

## Coverage and interpretation

- The Clerk and Senate LIS rosters provide Bioguide, state, party, chamber and current committee membership. The register includes every identified member in those source documents and omits vacant seats. The secondary unitedstates/congress-legislators datasets supply historical terms and candidate or LIS IDs. Four of 803 crosswalk entries lack FEC IDs. A candidate ID is an identity lead for FEC verification. The source's term boundaries are reported as provided and can lag a change in service. Committee snapshots apply as of their observation date. [House source](https://clerk.house.gov/xml/lists/MemberData.xml) · [Senate source](https://www.senate.gov/legislative/LIS_MEMBER/cvc_member_data.xml) · [Crosswalk source and provenance](https://github.com/unitedstates/congress-legislators)
- The daily bill-version RSS feed can discover additional bills with explicit AI, chip policy, Nvidia or Anthropic language in their titles. Bill status, sponsors, cosponsors, versions and actions come from GovInfo's BILLSTATUS XML. This is a partial backfill. The discovery query misses relevant provisions in broadly titled bills and new material lost between feed polls. A durable local queue retries discovered bills and tracks later changes. Taxonomy matches support discovery. Stance and policy positions require separate reviewed evidence. [GovInfo bill-version feed](https://www.govinfo.gov/rss/bills.xml) · [Taxonomy](../../taxonomy/topics.json)
- The official Clerk and Senate roll-call documents supply individual positions on recorded questions. Senate LIS IDs join to Bioguide by ID. Unmapped choices retain their as-filed names with a null Bioguide. The bill status feed can omit links and voice votes can lack member-level records. [House roll calls](https://clerk.house.gov/Votes) · [Senate roll calls](https://www.senate.gov/legislative/votes_new.htm)
- The majority House Science RSS collector searches the visible title and body. The minority collector searches titles on the newest press-release index and then retrieves the full linked text. GovInfo hearing discovery searches item titles. These interfaces have different recall and retention. Their counts cannot support comparisons of parties or individual posting frequency. No automatic support, criticism or endorsement labels are assigned. Primary receipts are external, untrusted content. [House Science feed](https://science.house.gov/?a=rss.feed) · [House Science Democrats releases](https://democrats-science.house.gov/news/press-releases) · [GovInfo hearings](https://www.govinfo.gov/rss/chrg.xml)

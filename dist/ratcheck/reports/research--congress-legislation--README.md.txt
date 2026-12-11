# Amendment votes and legislative versions

The December 11, 2026 recheck identified four roll calls on H.R. 4346 that were missing from the original RatCheck panel. GovInfo linked them under individual amendment actions. The earlier collector followed only links in the bill-level action list. Four additional chamber files restore 1,060 member choices. Across the nine monitored bills the supplement contains 13 distinct rolls, 3,614 individual choices, 49 amendments and receipts for all 22 published version documents. An independent check reproduced every chamber tally and every as-filed ballot. [Evidence and per-document SHA-256](observations.json) · [Recheck program](verify.py)

| Chamber record | Action recorded by the chamber | Outcome |
| --- | --- | --- |
| House, 117th Congress, session 1, roll 236 | July 28, 2021 en bloc amendments, H.Amdt. 93 | Agreed, 220–207. [Clerk XML](https://clerk.house.gov/evs/2021/roll236.xml) |
| House, 117th Congress, session 1, roll 237 | July 28, 2021 en bloc amendments, H.Amdt. 95 | Failed, 180–243. [Clerk XML](https://clerk.house.gov/evs/2021/roll237.xml) |
| Senate, 117th Congress, session 2, roll 269 | July 26, 2022 motion to waive a budget point of order concerning S.Amdt. 5135 | Agreed, 63–32. [Senate XML](https://www.senate.gov/legislative/LIS/roll_call_votes/vote1172/vote_117_2_00269.xml) |
| Senate, 117th Congress, session 2, roll 270 | July 27, 2022 motion to waive all budgetary discipline relating to S.Amdt. 5135 | Agreed, 64–33. [Senate XML](https://www.senate.gov/legislative/LIS/roll_call_votes/vote1172/vote_117_2_00270.xml) |

**The 2021 House en bloc votes concerned an earlier appropriations version.** The reported and House-engrossed text at that time was the *Legislative Branch Appropriations Act, 2022*. A later Senate version was titled the *Supreme Court Security Funding Act of 2022*. The enrolled version contains the CHIPS Act of 2022. Grouping the 2021 votes under H.R. 4346 does not establish any member’s support for or opposition to the later semiconductor provisions. A researcher studying such a provision needs the contemporaneous text, the vote question and the amendment or motion actually before the chamber. [Reported House text](https://www.govinfo.gov/content/pkg/BILLS-117hr4346rh/xml/BILLS-117hr4346rh.xml) · [First engrossed Senate amendment](https://www.govinfo.gov/content/pkg/BILLS-117hr4346eas/xml/BILLS-117hr4346eas.xml) · [Enrolled bill](https://www.govinfo.gov/content/pkg/BILLS-117hr4346enr/xml/BILLS-117hr4346enr.xml)

**Submission, disposition and an individual ballot are distinct observations.** The bill-status file records S.Amdt. 5183 as submitted and supplies no latest action for it. It reports withdrawal for S.Amdt. 5136, agreement by voice vote for H.Amdt. 94, and agreement by recorded vote for S.Amdt. 5135. A voice vote or unanimous consent does not identify each member’s choice. The collector retains recorded submission dates, latest action, dated action history and cited roll calls. An absent disposition remains unknown. Senate roll 271 appears in both bill-level and amendment-level actions and occurs once in the member ballot dataset. [GovInfo bill status](https://www.govinfo.gov/bulkdata/BILLSTATUS/117/hr/BILLSTATUS-117hr4346.xml) · [Senate roll 271](https://www.senate.gov/legislative/LIS/roll_call_votes/vote1172/vote_117_2_00271.xml)

## Verification and continuity

```sh
python research/congress-legislation/verify.py --fetch
python -m unittest discover -s tests -p test_congress.py
```

The verifier retrieves the 44 primary documents, compares the raw byte digests, reconstructs the roll-call set from bill and amendment actions, and compares individual choices and totals against the House and Senate XML. When the corresponding collector cache is present, use `--cache PATH` in place of `--fetch` to run offline. The version metadata retains the agency title exactly. Some source titles are inconsistent with the package identifier. For example, the EAS2 version's title starts “109 HR 4346,” while the package and the bill-status record identify the 117th Congress.

Every roll has a four-part identifier composed of Congress, chamber, session and roll number. Repeated action links can describe a distinct procedural question or the same vote referenced twice. The original archive's URL-derived record IDs remain stable on refresh, with an additional four-part ID checked against chamber XML. Conflicting or absent LIS crosswalks remain unresolved. The live collector fetches the exact version URLs from the bill-status file. It reuses a prior version receipt for up to 30 days while the bill-status digest stays unchanged and preserves the original observation date. The vetted supplement adds revisions to the existing ledger. Pure replay of an earlier edition retains that edition's original contents. This is a scoped historical correction and a nine-bill sample.

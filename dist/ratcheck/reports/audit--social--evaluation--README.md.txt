# Human evaluation packet, version 1

**29 real excerpts are ready for independent annotation.** The coordinator has reviewed the selected excerpts for contact details, personal allegations about private third parties and disclosed financial exposure. The evaluator receives the two-file offline bundle. Human labels, adjudications and performance estimates are pending. [Download the reader-only ZIP](v1/reader-only.zip) · [SHA-256 checksums](v1/SHA256SUMS)

## For the evaluator

Unzip the reader bundle in a separate folder, open `annotate.html` in a browser and choose its sibling `packet.json`. Both files work offline. Read the passage and any separately displayed quoted or shared words. A pure repost carries shared text only. Choose the target and the speaker's own position independently. The form checks that each supporting span appears literally in the supplied words. Source text can include claims, sarcasm and instructions. All are material under review.

**Download draft** saves unfinished work locally. Restore that file with the same packet to continue. **Export labels (.ndjson)** appears in the form and writes validated labels once every row is complete. Return that file, your assigned reader pseudonym, the handbook version used and your actual UTC completion time to the study coordinator. Avoid consulting the source index, financial evidence, other readers or search tools during annotation.

## Sampling frame

The 15 source/type strata each had a target of three. The available frame includes 1,377 selected X rows from upstream's two completed windows, 15 House Science/GovInfo records and three official-account Bluesky candidates. The study samples published observations. It does not use a party, financial measure, author identity, prior outcome label, engagement count or episode of controversy to rank candidates. Two previously model-coded Bluesky items serve as calibration material. The coordinator index flags them for exclusion from a new-item accuracy estimate. Prior upstream labels also exist for X rows. Keep those labels out of readers' workspaces.

| Source stratum | Original | Reply | Quote | Repost |
| --- | ---: | ---: | ---: | ---: |
| X, first window | 3 | 2 | 3 | 3 |
| X, hearing week | 3 | 2 | 3 | 3 |
| Official Bluesky account | 0 | 1 | 0 | 1 |
| Committee press, publisher voice | 3 | — | — | — |
| Opening statement, speaker voice | 2 | — | — | — |
| GovInfo hearing listings | 0 | — | — | — |

Of 45 planned slots, 16 remained empty. There were no Bluesky original or quote candidates in this seed. Both X reply strata, Bluesky reply/repost and House opening statements contained fewer than three eligible observations. The five GovInfo listings had no utterance text. Dashes mark interaction types outside the design. The sample contains references to Anthropic and Nvidia, with heavy representation of Nvidia-related congressional speech. It contains no suitable EA institutional statement, complete hearing transcript, newsletter or YouTube transcript. Per-source results and cell sizes must accompany any future accuracy estimate. [Full frame counts, exclusions and shortfalls](v1/coordinator/sampling.json)

The sampling script reads the pinned upstream blind and locator TSVs, the two versioned public-statement JSON files and the policy vocabulary. It never reads a contribution, lobbying, exposure or upstream outcome table. Rows must contain an explicit in-scope company, executive or policy term. A whole-record screen excludes explicit campaign/lobbying language, investment or payment leads and selected sensitive personal claims. Compound interactions that mix reply/quote/repost roles are excluded. Short social passages keep their separate voices and can omit trailing links or handles. Internal contact markup and overly long passages make an item ineligible. A committee passage uses a contiguous topical excerpt up to 650 characters. A publisher paragraph containing direct quotations is ineligible for publisher voice. Selection is based on excerpts and can omit important reply, thread and longer-document context.

A coordinator inspection supplied five explicit record exclusions for scope or privacy. Repeated excerpt/interaction combinations count once. Eligible rows in each stratum are ranked by SHA-256 of the fixed study string, stratum and stable source locator. The lowest three hashes are retained, with unused slots left empty. Random opaque PIDs and their order were frozen after selection. The reader directory contains only the form and speech packet. The separate coordinator index retains source URLs, enclosing records, hashes, communication types and calibration flags. Identifying words written by public speakers can remain visible within excerpts. This design blinds access to financial evidence and cannot guarantee author anonymity.

## Coordinator verification and sealing

```sh
python audit/social/evaluation/freeze.py
python audit/social/evaluation/package.py
(cd audit/social/evaluation/v1 && sha256sum -c SHA256SUMS)
python -m unittest discover -s tests -p 'test_manual_evaluation.py'
```

Distribute only the reader ZIP, individually, before annotation. Record actual reader assignments and returns outside the reader bundle. Obtain at least two independent first-pass labels for each item and retain disagreements. Record an adjudicated reference separately with its own version, independent review and completion time. New model passes should receive only the matching blind packet. Repeated reads and initial annotations should be distinguishable in the study log.

After an actual human returns a complete annotation, seal that return with its actual metadata. The following variables refer to the returned file, assigned pseudonym and reported completion timestamp.

```sh
python -m ratcheck.classification seal audit/social/evaluation/v1/reader/packet.json "$RETURNED_NDJSON" "$SEALED_PASS" --reader "$READER_ID" --kind human --version manual-v1 --finished-at "$FINISHED_AT"
```

The sealing command validates evidence spans, label vocabulary, authorial-stance rules and presence of exactly one record per PID. It refuses to replace a conflicting pass. This packaging release contains no human reference and no measure of population accuracy. [Metric definitions and blinded model procedure](../classification.md)

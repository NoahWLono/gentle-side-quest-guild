# Independent audit of the post collection

The released post tables support an audit of joins, selected text and reader agreement. Strict account coverage varies considerably between windows. On a deterministic sample, the original platform independently confirms all 16 tested status URLs, publisher handles and saved text prefixes. That check cannot establish that a member reposted a status on a particular date.

## Coverage and identity

| Count | First window | Hearing week |
| --- | ---: | ---: |
| Saved observations | 42,642 | 8,872 |
| Members with at least one saved observation | 524 | 486 |
| Members with both passes finished on every register handle | 166 | 472 |
| Members with an official handle marked finished | 302 | 516 |
| Rows retaining text | 2,109 | 954 |
| Reposts | 9,550 | 1,785 |

Both windows start with 533 historical members. The first-window analysis uses all 533. The hearing-week analysis uses 528 after applying the original target-account and alias rules. The register contains 955 collected, 36 unreachable and 13 rejected member-handle pairs. Missing coverage can change the probability of observing at least one relevant post. The nine first-window members with no saved posts are particularly sensitive to this assumption. Rows for 40,533 and 7,918 posts respectively lack public text, preventing an independent full-corpus estimate of topic-screen recall. For 140 and 43 reposts respectively the source labels time using position between posts. The remaining repost rows use the original post being in-window. Neither method measures the member's exact repost time.

Every saved Bioguide joins the historical membership table. No nonempty platform account ID appears against multiple Bioguides in the register. Two hearing-week observations use `@SenKevinHern_` under H001082, outside the exact released register pairs. The X embed for status 2128240712596472062 identified that handle as “Senator Kevin Hern”; a contemporaneous official link or stable platform ID is still needed for an independently verified crosswalk. Ten hearing-week alias rulings cover nine renamed handles and one reassigned handle through a distinct companion account. The member's public name alone cannot establish that the current owner of a previous handle was its historical owner.

## Independent source check

Two retained-text records per window and per type (original, quote, reply, repost) were selected by ascending SHA-256 of a fixed prefix and status ID. X's public oEmbed service returned HTTP 200 in all 16 cases. In every case the source author handle matched the handle in the saved URL and the normalized leading 40 characters of saved text appeared in the embed. Normalization lowercases text and retains alphanumeric words. For a repost these checks identify the original publisher. They do not independently confirm the sharing action. Records were drawn from the released retained-text subset, so sampling does not cover removed statuses outside that subset.

Read the per-record primary links, UTC retrieval times, response digests and outcomes in [the source sample](embeds-2026-12-11.json). The collector discards embed HTML after parsing plain text. A live response can change over time.

## Classification

Of the 273 first-window selected posts both readers coded critical or hostile, 97 were pure reposts; 269 also received such a label from reader C. The codebook assigns the shared text's position to those posts. An estimate involving all 273 is sensitive to interpreting a recorded share as behavior distinct from an authored criticism. Comparing A and B's target labels separately yielded 122 disagreements among the 567 posts they both deemed in scope. These discrepancies can matter when attributing a statement to a particular company, executive, government office or policy.

Across batches P/E/F/G, 1,377 selected rows had a one-to-one match to all three readers and the released key. This is a pre-cohort count. Two positive classifications failed a literal evidence-span check (reader B/E0061 and reader A/F0108). In each instance, punctuation around a phrase was omitted. This check alone does not reverse either stance label. Three first-window text/quoted-text fields differed from the original-text SHA-256 when recomputed from the retained strings. All three contain omission markers consistent with upstream's documented privacy edits. No private content was recovered.

The original A, B and C passes provide comparisons between readers; independence and expert human accuracy cannot be measured from agreement alone. The new blinded pipeline has a separate human-reference mode and withholds performance estimates pending independent annotations. See [the annotation protocol](classification.md).

## Unfinished X windows

The upstream baseline month ran from 2026-09-26 05:00 UTC to 2026-10-27 05:00 UTC. The post-hearing window runs from 2026-12-05 00:44:10 UTC until 2026-12-12 06:00 UTC. On December 11 the latter was still open. The official full-archive API returned HTTP 401 to a credential-free probe. The successful embed checks require known status IDs and cannot enumerate every historical timeline or sharing action. These windows remain uncollected. Preserve the original plan, operating window, account rules, repost treatment and blinding when authorized historical collection becomes available. Bluesky is an independently measured channel with separate coverage.

## Repeat the checks

```sh
python audit/social/recount.py > /tmp/ratcheck-post-counts.json
diff -u audit/social/counts.json /tmp/ratcheck-post-counts.json
python audit/social/check_embeds.py /tmp/new-x-source-sample.json
python -m unittest discover -s tests -p 'test_bluesky.py'
python -m unittest discover -s tests -p 'test_classification.py'
```

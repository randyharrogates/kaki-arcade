Synthetic claims only. Each new diagnostic occurs exactly once; base-manifest.json deliberately has a wrong count and one absent base id. No source was fetched. See scripts/facts.test.ts for exact locations and levels.

Round 2 adds `dataset-unknown` on question `dataset`, `fact-object-type` on fact
`object-type`, and `fact-id-bad` on the deliberately malformed orphan id `Bad ID`.
Existing synthetic objects now match their declared relation types. The exact assertion
remains one occurrence per diagnostic, now 15 errors and 2 warnings.

R-28 round 3 disk fixtures: `base-link-bad` rejects an unknown fact link;
`base-link-double` rejects a question with both a link and an explicit factId;
`base-link-post-base` rejects a link on an existing post-base original question.
Each has its own on-disk base-links.json and is exercised through buildFromDisk.

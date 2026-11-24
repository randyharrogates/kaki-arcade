Synthetic claims only. Each new diagnostic occurs exactly once; base-manifest.json deliberately has a wrong count and one absent base id. No source was fetched. See scripts/facts.test.ts for exact locations and levels.

Round 2 adds `dataset-unknown` on question `dataset`, `fact-object-type` on fact
`object-type`, and `fact-id-bad` on the deliberately malformed orphan id `Bad ID`.
Existing synthetic objects now match their declared relation types. The exact assertion
remains one occurrence per diagnostic, now 15 errors and 2 warnings.

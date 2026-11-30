# TT-04 · High-target clue scoring

## Close-out

The TT-01 local scorer awards 90 and 95 using both dictionary rank and calibrated strength. Each dealt secret has at least two verified legal reference clues for the chosen target. The worker scores every clue against the full dictionary. At 90 and 95 all 594 secrets qualify. At 100, 592 qualify. The scan passed for all 1,782 authored clues. Reference clues also act as model inputs, so this measures reachability, not discoverability.

The rules suite and mounted TV suite passed 40 tests in total. TypeScript, changed-file ESLint and the design lint passed. The independent review requested rank-boundary tests and reference-clue normalization and legality checks. Both were added.

Review: clean

## Requests

Keep this candidate available for comparison with direct model judging. Integration and the paired-device X-54 acceptance run are pending the model choice.

## Gemma-only replacement

The Mac and future game server use the same Gemma 3 4B Ollama endpoint. The readiness request loads the model. Gemma classifies the relationship, then scores within the category. An unrelated judgment receives 1. Invalid, timed-out or unavailable model responses leave the clue unscored. The setter can retry after recovery with the pre-request clock restored. The embedding worker and dictionary rank calculation have been removed.

Targeted middleware, rules and conformance tests passed (43). TypeScript, ESLint and design lint passed. Live Mac readiness and scoring returned 200, and both returned 503 with an unreachable inference endpoint. The previous full-bank reachability measurements above apply only to the retired model. Deployment and paired-device acceptance remain pending.

Review: clean for the Gemma backend and outage handling.

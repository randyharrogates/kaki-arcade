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

## Full-range Gemma prompt comparison

Every valid category now proceeds to the same numeric prompt and schema, allowing any integer from 1 through 100. Missing Gemma or an invalid response still fails the request. The classifier retains the original prompt. In a paired Mac run with 10 new secrets and 10 legal clues per secret, the example-guided variant appended six illustrations (typewriter with ink ribbon or keys strike paper, skunk with forest floor or walking stink bomb, sofa with couch or tidal wave). Each arm used the identical numeric prompt and alternated run order across clues. Both produced 29/40 strong clues at 90+. Among 40 associations or plausible alternatives, 7 reached 90+ without examples and 9 with them. The 20 unrelated controls all stayed below 90 in both arms. Expected clue types are author judgments. Both variants used nine unique scores. See `uat/evidence/TT-04-clue-scoring/prompt-comparison/matrix.csv`.

Review: clean for removing category limits. The verified outgoing schema is identical for every category. Targeted tests passed (47), along with TypeScript, ESLint and design lint.

## Direct semantic similarity

Each submitted clue now receives one Gemma 3 4B semantic similarity judgment. The prompt describes all five requested ranges and covers figurative meaning, similes and exact descriptions. The score is the integer returned by Gemma. Earlier two-call benchmarks above apply to the previous prompt.

Live endpoint checks for umbrella returned 5 for “tax rebate”, 65 for “raincoat” and 76 for “collapsible rain cover”. With Ollama unreachable, readiness and scoring returned 503. All 53 targeted tests, TypeScript, ESLint and design lint passed. The live checks cover three clues, not full-bank target reachability.

Review: clean

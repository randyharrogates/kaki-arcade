# R-29 — Sampling and the error bound, round 1

Requirement: RZ-029. Built on the committed R-24/R-25/R-26 tools in the supplied
R-24 worktree. No git command, install, dependency change, browser test or
`pnpm verify` was run. No existing test or assertion was changed.

## Built

- `content/rabakz/scripts/facts/sampling.ts`: FNV-derived seed with a small
  Mulberry32 PRNG and Fisher–Yates shuffle; accepted batch questions only, stable
  initial id order, no replacement and no `Math.random`. Oversized requests take
  all accepted questions. JSON and Markdown include the question/options/key,
  labelled s/p/o, all sources/quotes and verdicts, with blank marks/notes.
- `scripts/facts/review-io.ts`: write-once sample evidence; validates all marks,
  membership, uniqueness and unchanged sampled content before appending anything.
  Human verdicts use intake's `facts/verdicts/<batch>.jsonl` and candidate ids
  (question-id fallback). Existing bytes are preserved, including a missing final
  newline. Duplicate human reviews are refused, preventing inflated sample counts.
- `scripts/facts/review-cli.ts`: sample, record-review and bound entry points;
  `--bank` selects fixture banks. Batch ids are path-safe slugs.
- Exact one-sided 95% Clopper–Pearson bound by bisection on the binomial CDF,
  evaluated in log space; zero-error case uses `-expm1(log(.05)/n)`. Tests pin
  0/30 = 0.0950338528553042, 0/60 = 0.0487029133100975,
  0/100 = 0.0295130496070399 and 1/30 = 0.148596068659113.
- `scripts/facts/review.test.ts`: fixture intake through sampling, marking,
  recording and bound; deterministic draws, unique samples, refusal cases,
  correct/wrong outcomes and the 30-distinct-review acceptance boundary.
- `package.json`: three new facts scripts; README section “Sampling and the error
  bound”. No dependency was added.

## Fixture command evidence

Evidence: `content/rabakz/.r29-logs/`; the complete accepted fixture bank is
`.r29-logs/fixture-bank`. `evidence-runner.ts.txt` records the fixture setup and
command invocations. The existing synthetic R-26 `accepted` candidate entered a
**test copy** through the real intake I/O using recorded HTTP and orthogonal fake
embeddings. Intake accepted 1, with no report errors. No real batch was added.

Commands below use `--bank <fixture-bank>`:

```text
facts:sample r26-fixture --n 30 --seed 123
{"batch":"r26-fixture","sampled":1,"accepted":1,"message":"All accepted questions taken."}

facts:record-review <fixture-bank>/review/r26-fixture.sample.json --reviewer "Fixture reviewer"
{"recorded":1}

facts:bound r26-fixture
{"batch":"r26-fixture","sampled":1,"wrong":0,"upper95":0.95,
 "rule":"At least 30 sampled; any wrong means the whole batch goes back.",
 "outcome":"insufficient sample"}
```

All commands exited 0. The fixture mark is demonstration data, not a person's real
review. The small census deliberately remains insufficient. JSON/Markdown sheets,
appended verdicts and `review/r26-fixture.bound.json` are available in that copy.

## Checks

Every check's log records starting `uptime` (one-minute load below 8), command and
exit code. `test-files.txt` is the explicit non-empty list: new review test,
existing src/stats, src/validate, src/build and scripts/build tests. Vitest used
`PLAYWRIGHT_BROWSERS_PATH=/nonexistent VITEST_MAX_WORKERS=2` and
`--exclude '**/*.dom.test.ts'` throughout.

| Check | Final exit | Evidence |
|---|---|---|
| Targeted Vitest, 5 files / 129 tests | 0 | vitest-complete.log |
| `pnpm exec tsc -b tsconfig.build.json` | 0 | tsc-build-complete.log |
| `pnpm exec tsc -b` | 0 | tsc-complete.log |
| ESLint, all six added/changed TS files | 0 | eslint-complete.log |
| Real-bank fresh build | 0 | real-build.log |
| Required sorted per-file hash | 0 | bank-hash.log |
| Fixture intake and command examples | 0 | evidence.log and *-example.log |

The first targeted run exited 1 because the new conflict test used a many-valued
relation; its synthetic test relation now explicitly declares single-valued
semantics. An initial ESLint run exited 1 on new-code typing/style issues, fixed
before final checks. All existing assertions stayed at full strength.

Real bank: **2,734 questions, 0 errors, 35 existing warnings; no new warnings**.
Fresh build: `/tmp/claude-502-r24/r29-r30-bank`. Aggregate SHA-256:
`49ded74f93c6e20cdad83951ed8756046bcbb6e7b08add5c378923bcdde215dc`.

## Close-out and Requests

Implementation and prescribed fast checks complete; integrator review pending.
Logs remain in the requested folder for the integrator to move. No commit was made,
as explicitly instructed. RZ-029 still requires an actual person for a real batch.

Decisions for the integrator to log:

1. Preserve generated sample sheets rather than overwrite them; refuse duplicate
   human-review records rather than count a second review as another sample.
2. Record the bound in `review/<batch>.bound.json`, leaving intake's report intact.
   Empty batches are refused; a census below 30 passes when every accepted question is read and none is wrong (D-514/D-515), reporting the census instead of a bound.
3. Use candidate ids in appended verdicts, matching committed intake and D-512.
   Do not alter unrelated legacy decision/code differences: D-502 mentions a
   missing-base-fact warning, while committed validation deliberately emits none
   for an unmapped base question. This round follows that code. D-510's parent-map
   wording is already corrected by D-511; relation type lists remain unchanged.


## Round 2

RZ-029; D-514/D-515. Backups of every changed/deleted existing file are in
`/tmp/claude-502-r2930-r2-pre/` (also copied to the security brief's backup folder).

- Bound counts exactly one human-review row per seeded sheet question via
  `sampleQuestion`; unrelated queue verdicts and handwritten passes without that field
  do not count. Unsure is wrong. Changed accepted counts and empty batches are refused.
- Clean censuses below 30 report `census: all n read, none wrong`, with no statistical
  bound. Non-census samples below 30 still fail the sampling rule. Decision 2 above
  now follows D-514/D-515.
- Sampling uses code-point ordering; the seed `seed` pins all 30 drawn ids on the
  51-question test graph. Sheet rows omit neighbours; recording compares only question,
  fact, sources and verdicts. Names are trimmed, plain, and distinct from writer/models.
- Markdown has one line per verdict and prefixes every quote line with `>`.
- Deleted the 109-file fixture-bank evidence copy; tests create and remove temporary
  banks. Prior narrative examples above are historical, superseded by this round.

Assertion changes: both authorised assertions changed under D-515: line 77's
census-below-30 expectation now requires a passing census and null bound; lines
125–128's empty-batch assertion was changed by the integrator to expect refusal.
A separate non-census test preserves minimum-size coverage. Every assertion remains
at full strength; the earlier empty-batch conflict is resolved.

Validation logs: `content/rabakz/.r29-logs/round2/`. Both TypeScript commands and
ESLint on every changed TypeScript file exit 0. The real bank has 0 errors, its
35 existing warnings and no new warnings. Aggregate SHA-256:
`49ded74f93c6e20cdad83951ed8756046bcbb6e7b08add5c378923bcdde215dc` (exit 0).
Offline fixture dry-run exits 0: 2 accepted, 12 review, 3 rejected; all 24 source/fact
files are unchanged. Tests use the explicit non-empty file list, worker cap 2 and
browser exclusion; all check commands start with one-minute load below 8.
Final test results are recorded in `round2/tests.log`.

Close-out: implementation ready for independent review.
No git, install, pnpm verify, dependency or tracker edits. No new decisions requested.

## Round 3

RZ-027–029; D-517. Every changed existing file was backed up under
`/tmp/claude-502-r2930-r3-pre/` before editing. R-27's three concurrent files
were left untouched.

Recording refuses only an existing matching `sampleQuestion`, and reviewer names
are compared with the writer and non-human-review models. Regression coverage
records a Randy queue pass before sampling, refuses the entailment model, records
the sample as Randy and requires exactly one counted row and a clean census.

Wikidata claims/search use manual redirects and reject every 3xx without reading
its body. Present non-array properties and entries lacking usable mainsnak values
produce `wikidata-fetch`; absent properties remain no claim. Source-page reports
unparseable Locations with the raw value. A loopback HTTP server tests Node's real
manual fetch, status and Location through source-page, with no followed request.
README documents redirects, finalUrl, fetchedSources and audit refusal reasons.

Checks and individual exit codes: `content/rabakz/.r29-logs/round3/`. The explicit
non-empty test list includes review, source-page, intake, resolve, CLI, validate,
src/build and scripts/build. Checks wait for one-minute load below 8; Vitest uses
worker cap 2 and excludes browser tests. TypeScript build/full checks, ESLint on
all nine changed TS files and a fresh real-bank build/hash are recorded there.
Required bank hash: `49ded74f93c6e20cdad83951ed8756046bcbb6e7b08add5c378923bcdde215dc`.
No existing assertion was weakened. No git, install, dependency changes or
pnpm verify. Close-out: integrator review pending; no new decision requested.

Validation result: the complete explicit run has 189 passing tests; the sole failure
is the real Node loopback test because this sandbox refuses `listen` with
`EPERM: operation not permitted 127.0.0.1`. The test remains enabled and unchanged
for the integrator to run outside the sandbox. `tests.log` preserves that failure;
`tests-sandbox-supported.log` records the passing run excluding only that named
loopback test. Both TypeScript checks and changed-file ESLint exit 0. Real bank:
2,734 questions, 0 errors, 35 existing warnings, no new warnings; aggregate hash
matches the required value above (build/hash exits 0).

Review: clean (Claude reviewer, Opus, 2026-11-24, re-review of round 2; round 3 must-fixes checked by the integrator). Open: the loopback redirect test in source-page.test.ts could not run on 2026-11-24 because a long-running workerd (apps/signal wrangler dev) held ~18,000 sockets and every loopback connect failed with EADDRNOTAVAIL; a direct Node check before that showed fetch with redirect:manual returns the 302 and its Location without following. Re-run it in the final check.
Resolved 2026-11-24 22:1x: after the stale workerd was stopped, source-page.test.ts passed 8/8 including the real loopback 302 test (uat/evidence/R-29-sampling/loopback-rerun-2026-11-24.log).

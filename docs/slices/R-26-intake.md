# R-26 — Rabakz question intake

Requirement IDs: **RZ-027, RZ-028, RZ-029, RZ-036** (Story R3).

## What was built

`content/rabakz/scripts/facts/intake.ts` defines the candidate format, shape checking,
line-by-line verdict validation, readable HTML text extraction, literal quote matching,
current Wikidata claim selection, canonical entity resolution and deterministic gates.
The gates take observations, validation context, date and hash function as arguments;
they read no filesystem, clock or network and make no LLM calls. They reuse `checkFact`,
`coverage`, `similar`, the existing entity decoder, build fact checks, entity cap and
D-534/D-535 thresholds. Each applicable gate runs even when another gate fails. Unusable
input envelopes report their shape faults; recoverable envelope and question faults
continue through the dependent gates safely.

`intake-io.ts` loads the selected bank, fetches through R-25's file-backed polite limiter,
caches pages by URL SHA-256, computes bank/batch similarity and stages the accepted additions.
It preflights the complete prospective bank with the existing pure builder before writing.
Question files receive a formatting-preserving append splice; existing question objects,
existing JSONL prefixes and all registry configuration/manifest bytes stay unchanged.
Facts record sources/quotes, approved tiers, fetched dates, extracted-text hashes,
checkedAt, volatile dates when needed, and the batch verdict reference. New entity ids are
canonicalised through existing labels and aliases without editing any existing entity.

`intake-cli.ts` supplies `--today` (default date read only here), `--bank`, `--batch`,
`--dry-run` and hidden `--http-fixtures`. The package registers `facts:intake`.
Dry-run simulates the same accepted additions but persists only fetched pages; limiter
state is temporary and no embedding-cache index is updated. The fixture transport has an
explicit URL/status/file map and refuses unrecorded requests without contacting a network.
Non-dry alternate-bank cache/limiter files stay under that bank.

`src/schema.ts` and `src/validate.ts` permit and preserve optional
`authoring.candidateId`, a slug, alongside batch and writer. The batch/candidateId pair
makes acceptance idempotent. Existing unknown-field checks remain strict; no metadata
enters the generated game format. No existing test assertion was edited or weakened.

`intake.test.ts` covers the recorded Wikipedia quote interruption, exact case/accent/
ellipsis behaviour, rank/end-time claim selection, all fixture outcomes, independent
verdicts and malformed lines, cumulative faults, aliases/inverse true distractors,
variants, caps, formatting and ids, dry-run writes, malformed input and CLI errors.
The accepting test uses a complete temporary bank copy with **non-empty, deliberately
spaced existing JSONL records**, proves literal question-prefix and JSONL-prefix
preservation, compares every registry configuration/manifest file byte for byte, runs
`buildFromDisk` with **zero errors**, then reruns and proves **zero additions** and
unchanged question/fact/entity text.

The README documents the command, example format, seven gates, report outcomes and review
file. `fixtures/intake/` contains the synthetic batch and verdicts. The same synthetic
verdict file is in `content/rabakz/verdicts/r26-fixture.jsonl` so the evidence CLI uses its
normal verdict path against the default bank. These records explicitly describe gate
fixtures, not editorial judgements for a real submission. The new HTTP route map and
synthetic HTML are labelled synthetic; the integrator's authentic recordings are unchanged.

## Fixture outcomes

Final real-MiniLM CLI dry-run against the real bank: **2 accepted, 12 review, 3 rejected**.
The temporary-copy tests obtain the same outcomes using deterministic injected vectors,
while independently asserting the intended reason for each candidate.

| Candidate | Expected | Obtained | Required gate demonstrated |
|---|---|---|---|
| accepted | accepted | accepted | All gates pass |
| repeat | rejected | rejected | Same fact (`exists`) |
| capital-seed | accepted | accepted | Seed for inverse/conflict/distractor exercises |
| inverse-repeat | rejected | rejected | `inverse-exists` |
| conflict | review | review | Conflicting graph object |
| near-verbatim | rejected | rejected | Cosine reject |
| answer-leak | review | review | Answer-leak above floor and below cosine review band |
| quote-not-found | review | review | Literal source quote absent |
| domain-not-listed | review | review | Unapproved domain |
| single-tier-two | review | review | No second organisation |
| fetch-failure | review | review | Recorded Britannica 403 |
| wrong-option | review | review | Wrong option is a true object |
| wikidata-mismatch | review | review | Melbourne is not current preferred capital |
| missing-verdict | review | review | Required independent verdict absent |
| same-writer | review | review | Writer cannot verify itself |
| unsure | review | review | Unsure fails |
| structure | review | review | Existing question validation fails |

The final answer-leak candidate is “The Latin word aurum gave which metal its symbol Au?”
(answer Gold). Against `sci-0003` it scores **0.7972**, above D-535's **0.70** floor but
below cosine review **0.80**. It therefore demonstrates answer-leak specifically rather
than a cosine-only review or reject. Thresholds and every existing assertion stayed intact.
The authentic Wikipedia recording separately proves “Canberra is the capital city of
Australia” fails (pronunciation intervenes), while the exact longer quoted substring passes.

## Dry-run evidence (D-530)

Logs and machine-readable evidence: `content/rabakz/.r26-logs/` (integrator to retain/move).
The command, starting uptime, complete JSON report and exit code are recorded:

```sh
pnpm --filter @kaki/content-rabakz facts:intake fixtures/intake/candidates.json \
  --batch r26-fixture --today 2026-11-24 --dry-run --http-fixtures fixtures/http
```

`bank-files-before.json` and `bank-files-after.json` list SHA-256 for **all 23 files** under
`src/questions/` and `facts/`. `bank-unchanged.json` records `unchanged: true` and an empty
changed-file list. This is the requested status-equivalent proof without invoking git.
The CLI used the real offline MiniLM, real bank and normal root verdict directory, with
HTTP served only from fixtures. No new real question, fact or entity was written.

Real bank build: **2,734 questions, 16 chunks, 74 pictures, 0 errors, 35 existing warnings**;
**no new warnings**. Fresh output: `/tmp/claude-502-r24/r26-round1-bank`.
Hash command inside that output: `find . -type f | sort | xargs shasum -a 256 | shasum -a 256`.
Expected and obtained aggregate SHA-256:
**`49ded74f93c6e20cdad83951ed8756046bcbb6e7b08add5c378923bcdde215dc`**.

## Checks and exit codes

Each check began only after an uptime reading with one-minute load **under 8**. Initial
implementation work proceeded while load was above the limit; the check runner waited.
`test-files.txt` is the explicit non-empty four-file list, checked before launching:
`intake.test.ts`, `src/validate.test.ts`, `src/build.test.ts`, `scripts/build.test.ts`
(all beneath content/rabakz). Vitest used `PLAYWRIGHT_BROWSERS_PATH=/nonexistent`,
`VITEST_MAX_WORKERS=2` and `--exclude '**/*.dom.test.ts'`.

| Final check | Exit | Result |
|---|---|---|
| Targeted Vitest | 0 | **126 tests**, four files |
| `pnpm exec tsc -b tsconfig.build.json` | 0 | Passed |
| `pnpm exec tsc -b` | 0 | Passed after build typecheck |
| ESLint on all six changed TypeScript files | 0 | Passed |
| Real-bank build | 0 | 0 errors; existing 35 warnings |
| Sorted per-file bank hash | 0 | Exact baseline match |
| Fixture CLI dry-run | 0 | Expected outcomes; 23 bank file hashes unchanged |

`exits.txt` retains every attempt. The first build typecheck exited 2 for an optional-path
narrowing and a missing test type import; both were fixed. The first lint run exited 1 for
runtime-input narrowing/style findings; these were fixed without disabling rules.
Subsequent targeted runs passed; additions to the tests cover inverse aliases and a
malformed-envelope/source case found during inspection. No TypeScript changed after the
final checks reported above.

## Close-out

RZ-027: sourced/date-stamped facts and build-preflight acceptance implemented.
RZ-028: graph, inverse, whole-bank/batch similarity, variants and reuse gates implemented.
RZ-029: deterministic source and independent-verdict gates implemented; human sampling and
error bounds remain the later issues in Story R3. RZ-036: append-only preservation,
idempotence and unchanged real-bank evidence proved.

Review: pending independent integrator review. No issue-branch UAT was run. No git,
install, dependency addition, pnpm verify, push, deployment, shared tracker edit or real
bank content edit was performed. The integrator commits and handles integration.

## Requests and decisions for the integrator to log

- Use `question: candidateId` in intake verdicts before final question ids are assigned.
- Store optional candidateId in authoring for idempotence, keeping metadata out of chunks.
- Invalid verdict lines/unknown candidate ids are report errors and prevent batch acceptance;
  fail/unsure records cannot be hidden by adding another passing record.
- Preflight the complete staged bank before any acceptance writes. A build error sends
  staged accepts to review rather than writing a bank that fails the existing checks.
- A dry-run keeps only fetched pages; its limiter state is temporary and embedding indexes
  are read without updating them. Fixture HTTP routing is explicit and fails closed.
- R-25's committed `explain` loader reads `facts/verdicts/`; R-26 uses the root
  `verdicts/<batch>.jsonl` path explicitly requested here. R-25 is left unchanged. The README
  states each command's current path; any later unification belongs to the integrator.
- Follow committed objectType lists/valueKind compatibility, not a parent type map (D-536).
  No other carry-over wording difference required an R-26 workaround or a hard-constraint stop.

## Round 2

D-537 and the independent review supersede the round-1 descriptions above wherever
this section differs. Existing files were copied, before editing or deletion, to
`/tmp/claude-502-r26-r2-pre/`, retaining their repository-relative paths.

| Review item | Change | Regression/evidence |
|---|---|---|
| 1 | Removed root fixture verdict directory and unapproved-domain page cache. Hidden `--verdicts` requires fixture HTTP. | Fixture evidence reads `fixtures/intake/verdicts/r26-fixture.jsonl`; bank-file hashes before/after. |
| 2 | Intake, test copies and README use `facts/verdicts/<batch>.jsonl`. Loader retains batch provenance separately without changing verdict records. Explain matches question id or candidate id only in the fact's batch. | Existing loader equality assertion retained; graph test exercises both keys and other batches. |
| 3 | Own category prefix, excluding pictures; six missing-category prefixes in `facts/id-prefixes.json`; reserve all bank and manifest ids. | Music acceptance on real-layout copy, `mus-0001`, collision skip, build with zero errors. |
| S1 | Different explicit ids sharing a label fault rather than replace. | Georgia country/state test. |
| S2 | Write entities, facts, questions in that order. Recover a same-batch orphan fact after interrupted writes. | Failure injected after facts; rerun completes question without another fact, then builds. |
| S3 | Similarity bank grows only after an acceptance. | Rejected fixture candidates never occur as synthetic comparison records; rerun evidence. |
| S4 | Approved-domain check precedes all source fetching. | Fetch spy never sees unapproved.example; source-domain fault remains. |
| S5 | Intake-specific extractor; generated HTML5 named-entity data from Python's WHATWG-derived standard-library table, one decoding pass, spaces for D-538 block/break tags and no insertion for inline tags, unclosed active content discarded. | Named/numeric/nested entities, unclosed script/style, inline boundaries; OTDB function and test file unchanged. |
| S6 | Inspect accepted question, first key, provenance, complete fact evidence and review contents. Hash every questions/facts file in dry-run; full byte equality for untouched RZ-036 files. | Corroboration both ways, missing/error Wikidata claims, invalid candidateId validate test, stronger existing output assertions. |
| S7 | Separate missing/fail/unsure/same-model verdict reasons; human-review fail/unsure blocks. Unknown candidate verdicts stop the whole batch. | Reason-specific tests and explicit whole-batch rejection reason. |
| S8 | Attribute preflight errors to candidate question/candidate id or fact id, remove only those staged additions, then rebuild remaining additions. | Injected preflight errors separately by question and fact; other candidate accepted; final build passes. |
| S9 | Dry-run shares real bank rate limiter; use bankVectors read-only mode rather than copied cache logic. | Dry-run limiter-folder assertion and full bank-file hash equality. |
| S10 | Singapore date default, id first, non-original source preserved and faulted, graph duplicates suppressed, canonicalisation separated from fetch errors. | UTC-day-boundary CLI test; accepted-output key assertion; existing malformed-source test; Georgia fault attribution; fixture faults. |

Round-2 logs: `content/rabakz/.r26-logs/round2/`. Checks wait for one-minute load below
8; explicit test list also includes `scripts/facts.test.ts` and `scripts/otdb-map.test.ts`.
No existing assertion was removed or weakened. No git, install or pnpm verify commands
are authorised or used. Check results and new dry-run evidence will be recorded below.

### Round 2 check results

All commands below started after an `uptime` reading with one-minute load below 8;
`round2/load.log` records the wait and each start. Implementation proceeded while the
machine was busy. The first targeted run began at **6.79**. Test environment:
`PLAYWRIGHT_BROWSERS_PATH=/nonexistent VITEST_MAX_WORKERS=2`, explicit non-empty list in
`round2/test-files.txt`, and `--exclude '**/*.dom.test.ts'`.

| Check | Final exit | Result |
|---|---|---|
| Explicit nine-file Vitest list | 0 | 246 tests passed, including facts.test.ts and unchanged otdb-map.test.ts. |
| Intake after lint-only assertion cleanup | 0 | 24 tests passed. |
| `pnpm exec tsc -b tsconfig.build.json` | 0 | Passed. |
| `pnpm exec tsc -b` | 0 | Passed. |
| ESLint on every round-1/round-2 changed TypeScript file | 0 | Passed; list in changed-ts.txt. |
| Real-bank build | 0 | 2,734 questions, 16 chunks, 74 pictures; 0 errors, 35 existing warnings, no new warnings. |
| Sorted per-file output hash | 0 | Exact required baseline match. |
| Real offline MiniLM fixture CLI dry-run | 0 | 2 accepted, 12 review, 3 rejected; no report errors. |

Fresh build output: `/tmp/claude-502-r24/r26-round2-bank`.
Expected and obtained hash:
`49ded74f93c6e20cdad83951ed8756046bcbb6e7b08add5c378923bcdde215dc`.

Fresh evidence command (from the content package):

```sh
pnpm facts:intake fixtures/intake/candidates.json --batch r26-fixture \
  --today 2026-11-24 --dry-run --http-fixtures fixtures/http \
  --verdicts fixtures/intake/verdicts/r26-fixture.jsonl
```

`round2/bank-files-before.json` and `bank-files-after.json` hash all **24 files** beneath
`src/questions/` and `facts/`; `bank-unchanged.json` records `unchanged: true` and no
changed files. `dry-run-report.log` is the complete new report, and
`fixture-outcomes.json` extracts every candidate's outcome and faults. Similarity contains
only real bank ids and earlier accepted question ids: rejected candidates no longer flag
one another. There is no unapproved.example page-cache entry after the evidence run.
The fixture verdicts are absent from the real bank; their only source is fixtures/intake/.

`exits.txt` retains every attempt. Two initial Vitest attempts exposed an incorrectly
constructed new corroboration test: the fixture supplied a corroboration pass and used
Britannica, which the committed list makes tier 1. The final test removes that verdict
and uses Wikipedia plus BBC, both tier 2; no assertion was weakened. The first build
typecheck found a redundant optional source property, and initial lint found unnecessary
conditions and matcher typing in new assertions. All were corrected. The final intake
rerun covers the assertion cleanup; no TypeScript changed after the final checks.

### Round 2 Close-out and Requests

All ten review groups are addressed for RZ-027, RZ-028, RZ-029 and RZ-036. The real bank
remains unchanged and builds at the required hash with zero errors. No dependencies,
existing OTDB assertions, shared trackers or decision files changed. No git, install,
pnpm verify, push, deployment or issue-branch UAT was run. Review remains pending the
integrator's independent review; there are no new decisions requested beyond D-537.

## Round 3

RZ-027, RZ-028, RZ-029 and RZ-036; D-538. Before editing, all seven changed
files were copied with their relative paths into `/tmp/claude-502-r26-r3-pre/`.
Rounds 1 and 2 remain uncommitted; no git, install or `pnpm verify` was run.

- `scripts/facts/intake.ts`: D-538 block/break tags insert a space; inline tags
  insert nothing. Unapproved sources stop at `source-domain` without a fetch fault.
- `scripts/facts/graph.ts`: no fact or no fact verdict batch falls back to verdict
  rows keyed by the question id. Batch-scoped candidate lookup stays scoped.
- `scripts/facts/intake-io.ts`: after preflight removes blamed candidates, accepted
  survivors are evaluated afresh in order against the remaining graph, with their
  question ids, facts, entities and additions rebuilt. Only unattributed preflight
  errors and verdict-file errors reach `report.errors`; charged errors stay in review.
- `intake.test.ts` and `graph.test.ts`: full recorded Canberra sentence through its
  final full stop, apostrophe adjacency, table/paragraph boundaries, verdict fallbacks,
  no duplicate fetch fault, and A introducing `kaki:x` then B reusing it. Both reach
  preflight; after A is blamed, B receives `entity-unknown` with the exact existing
  reason `subject or object entity is undeclared`; the CLI returns 0 and errors is empty.
- README gate 2 and the S5 row above now describe D-538 extraction correctly.

The **only existing assertion changed** is the specifically authorised inline-tag
expectation: `<span>one</span><em>two</em>` now expects `onetwo`, replacing `one two`.
Every other existing assertion and timeout remains at full strength.

Evidence and every check attempt are under `content/rabakz/.r26-logs/round3/`.
`load.log` records the one-minute load below 8 before each check. Vitest uses the
explicit non-empty list in `test-files.txt`, `VITEST_MAX_WORKERS=2`,
`PLAYWRIGHT_BROWSERS_PATH=/nonexistent` and `--exclude '**/*.dom.test.ts'`.
Initial attempts caught new-test fixture issues, strict optional-property typing and
an unnecessary conditional; one attempt also hit the unchanged five-second timeout.
No thresholds or existing assertions were weakened to resolve them.

Real offline MiniLM dry-run: **2 accepted, 12 review, 3 rejected**, unchanged from
round 2. `comparison.json` shows all reason counts unchanged except `source-fetch`
**2 → 1**, removing the unapproved-domain duplicate. Report errors remain empty.
All 24 question/fact file hashes are unchanged (`bank-unchanged.json`).

Real bank: **0 errors, 35 existing warnings; no new warnings**. Fresh output is
`/tmp/claude-502-r24/r26-round3-bank`. The sorted per-file SHA-256 aggregate matches:
`49ded74f93c6e20cdad83951ed8756046bcbb6e7b08add5c378923bcdde215dc`.

Final checks after the last TypeScript edit:

| Check | Exit | Result |
|---|---|---|
| Explicit eight-file Vitest run (`vitest-complete.log`) | 0 | 8 files, 234 tests passed |
| `pnpm exec tsc -b tsconfig.build.json` | 0 | `tsc-build-complete.log` |
| `pnpm exec tsc -b` | 0 | `tsc-complete.log` |
| ESLint on all five changed TypeScript files | 0 | `eslint-complete.log` |
| Real-bank build | 0 | 0 errors, 35 warnings, matching aggregate hash |
| Offline fixture CLI dry-run | 0 | Unchanged outcomes; one duplicate reason removed |

### Round 3 Close-out and Requests

All five round-3 items are addressed. No new decision is requested beyond D-538.
Integrator review remains pending; logs are left in the requested round-3 folder.

Review: clean (Claude reviewer, Opus, 2026-11-24, round 2 re-review; round 3 N1–N5 checked by the integrator: real Wikipedia lead extracts with no space before punctuation; only the authorised span/em assertion changed)


## Round 4 (security)

RZ-027–029, RZ-036. Changed/deleted existing files were backed up before editing
in `/tmp/claude-502-r2930-r2-pre/` and `/tmp/claude-502-r26-r4-pre/`.

`source-page.ts` is the single redirect-safe source-page function used by intake
and audit refetch. Requests use manual redirects; every hop passes through the
polite limiter. Only HTTPS targets approved for the same organisation and same or
better tier are followed, with at most three hops. Refused redirects name the target
in a source-fetch reason. Intake persists `finalUrl` beside the original source;
audit reports changed final URLs beside their original URLs without editing facts.

The Wikidata gate fails closed for error bodies, non-objects and missing/non-object
claims. Well-formed claims lacking the property remain no fault. Existing recorded
Q408/P36 selection and mismatch assertions are preserved. Tests cover all five
requested redirect cases, tier regression, hop limiting, malformed/error/no-claim
bodies, recorded claims and intake/audit integration with final URL evidence.

Logs: `content/rabakz/.r26-logs/round4/`; shared check logs are linked from checks.txt.
Offline real-MiniLM fixture dry-run exits 0 with unchanged 2 accepted, 12 review,
3 rejected and no report errors. All 24 source/fact hashes are unchanged; compact
outcomes and the hash comparison are saved there. TypeScript build/full checks,
ESLint and real-bank build exit 0. Bank: 0 errors, 35 existing warnings, no new
warnings; aggregate hash
`49ded74f93c6e20cdad83951ed8756046bcbb6e7b08add5c378923bcdde215dc`.
Final explicit tests include intake and CLI tests after the last code edit; exact
counts and exit are in `.r29-logs/round2/tests.log`. All checks start below load 8,
with the prescribed workers/browser exclusion for Vitest.

Close-out: security changes ready for independent review. No existing intake
assertion changed. Requests: the combined R-29 empty-batch assertion conflict
is documented in its Round 2 section. No git, install or pnpm verify commands used.

Round 3 follow-up (items 3–6, D-542): manual Wikidata claims/search redirects fail
closed; malformed present claim values are wikidata-fetch faults; Node real-fetch
loopback coverage checks exposed 302/Location without following; unparseable source
Locations name the raw target in source-fetch refusals. Backups and final check logs
are in `/tmp/claude-502-r2930-r3-pre/` and `content/rabakz/.r29-logs/round3/`.
The earlier R-29 empty-batch assertion conflict was resolved by the integrator under D-540.
Loopback test execution is blocked here by `listen EPERM ... 127.0.0.1`; the enabled
test is left for the integrator. All other 189 tests pass; final logs distinguish
the full run from the passing sandbox-supported run. Bank hash matches, 0 errors.

Round 4 (security) review: clean with R-29/R-30 (same reviewer, 2026-11-24).

## RZ-027 acceptance on merged main

Review: clean. Codex independently checked the build rejections for a missing fact, unquoted source and missing validity dates. The R-26 round-four fixture admitted two candidates, referred twelve and rejected three without changing the bank. The merged build reproduces all 2,734 original questions and their digest. No in-house additions have entered the bank since the cutoff. The first real batch will still require its RZ-029 checks and human sample.

## RZ-028 acceptance under D-558

Review: clean. Independent review checked whole-bank semantic comparison including OTDB, the 3,736,011-pair calibration, exact and inverse fixture rejections, and the review path for close matches. Randy confirmed that duplicate enforcement applies to new additions. All trusted questions and their original bytes remain in the bank. The first live batch still requires its own RZ-029 review.

# R-25 — Fact-graph search CLI

Requirement: RZ-028. Built on R-24 in the supplied worktree; review and integration remain
with Claude. No git command, install, dependency change, `pnpm verify`, live HTTP request,
model download or LLM call was made. The package manifest changed only to register scripts.

## Built

- `scripts/facts/similarity.ts`: extracted the existing content-word, overlap and reverse
  question matcher verbatim, including its thresholds and option-set preparation.
  `otdb-map.ts` imports it and retains compatibility exports. **otdb-map.test.ts is unchanged.**
- `scripts/facts/graph.ts`: coverage, alias/label/id canonicalisation, direct and inverse
  existence/conflict checks, deterministic distractors and explanations with neighbours.
  Direct and inverse representations both contribute question ids. Many-valued relations
  skip conflicts on that side; literal values use `optionKey` without entity resolution.
- `scripts/facts/resolve.ts`: local matches first, then injected English Wikidata search.
  The fetch wrapper queues concurrent calls per domain, spaces request starts by at least
  1,000 ms, and sends `KakiArcadeRabakzTools/0.1`. Unit tests use the HTTP response snapshot
  in `fixtures/http/wikidata-canberra.json`; clocks and waiting are injected for rate tests.
- `scripts/facts/embeddings.ts`: Embedder interface, text hashing, incremental bank vector
  cache, cosine ranking and named starting thresholds (reject 0.90, review 0.80).
  The overlap/reverse matcher can promote a lower cosine to review.
- `scripts/facts/embed-minilm.ts`: dynamic Transformers import, local fp32 MiniLM,
  mean pooling and normalisation. `env.cacheDir` is `.facts-cache/models/` and
  `env.allowRemoteModels=false`. The cached model loaded successfully offline: 384 dimensions.
- `scripts/facts/calibrate.ts`: each unordered bank pair once, ≥0.75 prompt pairs,
  20 histogram bins spanning [-1,1], and cumulative known-overlap/reverse counts at
  0.75, 0.80 and 0.90. The CLI writes the JSON report. Real calibration and threshold
  selection belong to the integrator; no final calibration judgement is claimed here.
- `scripts/facts/load.ts` and `scripts/facts.ts`: disk boundary and seven subcommands,
  JSON or two-column readable output, success 0 and invalid usage 2. Question sources
  inherit `defaultSource`. Optional verdict files live under `facts/verdicts/`, consistent
  with plan §4's registry location. Missing verdict folders are valid; malformed JSONL
  reports the physical line number, including blank lines.
- Unit tests for matching, each graph query, HTTP resolution/rate limiting, vector-cache
  invalidation, ranking, calibration, CLI arguments/output, source inheritance and verdict
  loading. The import-graph checks now inspect every non-test src module plus build and
  Vite entry points and reject authoring/Transformers imports, preserving the original
  runtime import-graph assertions.
- Carried fixes: `Relation.valueKind` independently declares text/year/number values;
  `objectType` can be a list; `located-in` accepts place/city/country. The validator uses
  an entity Map and `runBuild` reads the registry once. No new diagnostic codes, no fixture
  assertion weakened, and no new bad-facts code case required.
- `scripts/register.ts` now applies extensionless `.ts` resolution only to TypeScript
  callers. Otherwise the pre-existing hook rewrote a dependency's CommonJS `./process`
  to `./process.ts`, preventing Transformers from loading. A subprocess regression test
  proves both TS resolution and ordinary CommonJS resolution. This is necessary for the
  requested real CLI implementation, not a dependency change.
- README documents all commands, cache locations, offline behaviour and thresholds.

## Command evidence

Full command arguments, output and exit codes are in
`content/rabakz/.r25-logs/examples.json`; model output is in `similar-real.json` and
`model-smoke.log`. The real bank has 2,734 questions but **no entities or facts yet**;
R-28 supplies those mappings. Empty graph results are expected, not evidence of a complete
back-fill. Graph success behaviour is proved using synthetic unit fixtures.

Examples below use `node --import ./content/rabakz/scripts/register.ts
content/rabakz/scripts/facts.ts <arguments>` from the repository root, or the equivalent
registered `pnpm facts:<command>` script from the package. Injected example dependencies
are recorded in `.r25-logs/examples.mjs`.

1. `coverage --category arts-and-literature --entity-type city --json` (real bank, exit 0):
   `{"category":"arts-and-literature","questionCount":192,"facts":[],"entities":[],"gaps":[]}`.
   Optional `--seeds <file>` accepts a JSON array of entity records; unused seed nodes join gaps.
2. `check-fact Australia capital Canberra --json` (real bank, exit 0):
   `{"status":"new","facts":[],"questions":[]}`. The real graph is empty; similarity still
   detects the existing OTDB question. Fixture queries prove aliases resolve to Wikidata
   ids, inverse matches/conflicts and all referring question ids.
3. `explain otdb-02cf85bdbca8 --json` (real bank, exit 0): returns the question
   “Who is the author of the series \"Malazan Book of the Fallen\"?”, answer Steven Erikson,
   inherited dataset provenance, `fact:null`, and empty sources, verdicts and neighbours.
4. `distractors fact-000123 --json` (real bank, exit 2): `Unknown fact: fact-000123`, followed
   by usage. No valid fact id exists in this bank yet. The synthetic Australia/Canberra
   fixture excludes Canberra and the independently stored inverse Sydney fact and returns
   only `kaki:perth` with `n=1`; CLI success on an injected entity fact is also covered.
5. `similar "What is the capital of Australia?" --options "Canberra,Sydney,Perth,Darwin"
   --k 3 --json` (real bank, deterministic fake embedder, exit 0):

   | Question id | Cosine | Overlap | Verdict |
   |---|---:|---:|---|
   | otdb-176a046763af | 1 | 1 | reject |
   | otdb-234f79447890 | 0.857143 | 0.333333 | review |
   | otdb-46b4c512bccc | 0.857143 | 0.333333 | review |

   Fake scores demonstrate plumbing only. The **real cached MiniLM** also ran successfully:
   the exact question scored 0.9999999999999356 / overlap 1 / reject; the next results were
   “Which of the following is NOT a capital city?” (0.652917 / 0.25 / ok) and
   “Broome is a town in which state of Australia?” (0.480170 / 0.2 / ok).
6. `resolve Canberra --json` (injected recorded HTTP fixture, exit 0):
   `{"source":"wikidata","entities":[{"id":"wd:Q3114","label":"Canberra","description":"capital of Australia"}]}`.
   Local alias matches make zero fetches. No live Wikidata request was made.
7. `calibrate --out <report.json> --json`: CLI integration test uses an injected one-question
   bank and fake embedder, exit 0; report has `total:0`, `pairs:[]`, 20 empty histogram bins
   and zero counts at all three thresholds. A separate three-question calibration unit
   fixture has three pairs, one known duplicate, and counts `[1,1,1]`. The integrator runs
   `pnpm facts:calibrate --out .facts-cache/calibration.json --json` with the real model.

The first supplied option is the proposed correct answer for the candidate embedding;
without options only the prompt is embedded. Bank vectors always use the keyed answer.
Text keys are SHA-256 of `promptKey(prompt) + "\n" + optionKey(answer)`. Model ids in cache
filenames are URL encoded (so the slash does not create directories).

## Checks

Logs: `content/rabakz/.r25-logs/`. Exit-code summary: `check-results.json`.
Every required check was started after `uptime` showed the 1-minute load below 8.
The real-model example temporarily raised load above 8; further required checks waited
until it fell below 8. No browser tests or whole-package/workspace test glob ran.

The non-empty explicit initial test list was:

```text
content/rabakz/scripts/facts.test.ts
content/rabakz/scripts/otdb-map.test.ts
content/rabakz/scripts/facts/similarity.test.ts
content/rabakz/scripts/facts/graph.test.ts
content/rabakz/scripts/facts/resolve.test.ts
content/rabakz/scripts/facts/embeddings.test.ts
content/rabakz/scripts/facts/cli.test.ts
content/rabakz/scripts/register.test.ts
content/rabakz/src/validate.test.ts
content/rabakz/src/build.test.ts
content/rabakz/scripts/build.test.ts
```

Vitest used `PLAYWRIGHT_BROWSERS_PATH=/nonexistent VITEST_MAX_WORKERS=2 pnpm exec vitest run
<explicit files> --exclude '**/*.dom.test.ts'`. After later graph and loader additions,
follow-ups used only those changed tests plus the three mandatory build/validation tests.

| Check | Exit | Evidence/result |
|---|---:|---|
| Explicit 11-file Vitest run | 0 | `vitest.log`: 207 tests passed |
| Graph follow-up + mandatory tests | 0 | `vitest-graph-final.log`: 122 tests passed; two additional graph cases also pass in `vitest-final.log` |
| Final loader/CLI follow-up + mandatory tests | 0 | `vitest-cli-final.log`: 119 tests passed |
| `pnpm exec tsc -b tsconfig.build.json` | 0 | `tsc-build.log` |
| `pnpm exec tsc -b` | 0 | `tsc.log` |
| ESLint, explicit list of all 20 changed/new TS files | 0 | `eslint.log` |
| Real bank build | 0 | `bank-build.log`: 2,734 questions, 16 chunks, 74 pictures, **0 errors, 35 warnings** |
| Sorted file SHA-256 aggregate | 0 | `bank-hash.log`: matches required baseline |
| Offline fp32 MiniLM smoke / real similarity | 0 / 0 | 384 dimensions; exact bank question rejected |

Build command:
`pnpm --filter @kaki/content-rabakz build -- --out /tmp/claude-502-r24/r25-20261124-1727`.
From that folder: `find . -type f | sort | xargs shasum -a 256 | shasum -a 256`.

**Hash: `49ded74f93c6e20cdad83951ed8756046bcbb6e7b08add5c378923bcdde215dc`.**

No new warnings. All 35 are the existing bank warnings. Initial development checks found
legacy fixture text typing, an exact-optional-property test error, lint issues and a newly
added verdict-line-number test failure; these were corrected without weakening assertions.
The model first exposed the CommonJS hook problem and then the absence of quantised
weights; the scoped hook and explicit cached fp32 weights resolved both offline.

## Close-out

Implementation and scoped fast checks complete. No UI or branch UAT applies. No commit,
push or shared tracker/decision edits were made. Review is pending with the integrator;
RZ-028 is not marked done by this slice note.

## Requests and decisions for the integrator to log

- A: use optional `valueKind` independently of entity `objectType`. Retain legacy value-kind
  objectType declarations for compatibility, including R-24's synthetic text fixture.
  New text-valued relations can declare `valueKind:"text"` with a declared entity objectType
  (for example `other`). Existing `fact-object-type` remains the mismatch diagnostic.
- B: choose explicit objectType lists rather than a type hierarchy. `located-in` accepts
  `["place","city","country"]`; no general subtype inference or new code is introduced.
- C: use the entity Map in pure validation and share the single readInput registry within
  runBuild. Facts are reread for each separate build, so changes cannot be masked by a
  process-global registry cache.
- Candidate `--options` uses its first value as the proposed correct answer. Without it,
  similarity is a prompt-only query. Documented rather than silently guessing an answer.
- Keep the 0.90/0.80 cosine and original 0.5/0.3 overlap thresholds unchanged pending real
  calibration. Run the real calibration report and decide any adjustment under D-345.
- Use the already provisioned fp32 model with downloads disabled, and URL encode the model
  name in vector-cache filenames. No dependency or lockfile edits were needed.
- Scope the existing TS resolution hook to TS callers; preserve dependency CommonJS
  resolution. Regression coverage is in `scripts/register.test.ts`.
- Store optional verdict JSONL under `facts/verdicts/`, following plan §4. Facts, entities and
  question data were not fabricated to populate the real-bank command demonstrations.

## Round 2

RZ-028; applies D-509. This section supersedes round 1’s threshold, option/answer,
HTTP-fixture and exit-code descriptions above. Before editing, every existing file touched
was copied, preserving its relative path, to `/tmp/claude-502-r25-r2-pre/` (including the
removed hand-made fixture). New source: `scripts/facts/thresholds.ts`. No git, install,
`pnpm verify`, dependency changes, live HTTP, model loading or shared tracker edits.

| Review item | Change | Test/evidence |
|---|---|---|
| 1 — D-509 | All similarity thresholds in `facts/thresholds.ts`: reject ≥0.95, review ≥0.80, unchanged overlap thresholds; one-way whole-word answer-leak with minimum folded length 3 reviews. Similarity rows expose the `answer-leak` signal. | `embeddings.test.ts`: all three named Raffles/1819, Au/Gold and Vatican/Italy pairs review with answer-leak at cosine 0; existing ranking/overlap assertions retained. |
| 2 — no hidden flags | `similar` returns `{verdict,matches}`; verdict examines the whole bank and matches include every flagged row beyond `k`. | `embeddings.test.ts`: five-row fixture at `k=4`, fifth-row overlap match retained, overall review. Existing reject and ranked-row assertions migrated to `matches`. |
| 3 — shared rate limit | Domain timestamp file in `.facts-cache/ratelimit/<domain>`, `wx` exclusive lock, stale recovery after 30 s, timestamp written before request start. Resolve accepts several names. | `resolve.test.ts`: independent limiter instances concurrently share one directory and start at 0/1000/2000; persisted timestamp, stale lock, lock removal and multi-name tests. Clock/sleep injected, no real rate-limit waits in tests. |
| 4 — valueKind | `Relation.objectType` optional when valueKind supplied; loader permits and validates this shape; entities on valueKind relations yield `fact-object-type`. | `facts.test.ts`: caption `{valueKind:'text'}` with entity object errors, and loader accepts the omitted objectType. Existing literal and legacy-type assertions preserved. |
| 5 — tallest-building | Restored objectType `place`. | Existing `facts.test.ts` volatile-fact cases remain unchanged and pass with place objects. |
| 6 — unknown relation | `checkFact` throws `Unknown relation`. | `graph.test.ts` unknown relation and CLI runtime error tests. |
| 7 — bare separator | CLI skips bare `--`, including before command. | `cli.test.ts` coverage with leading separator. |
| 8 — explicit answer/options | Repeatable `--option TEXT`; `--answer TEXT` required with options; no first-option inference. README examples updated. | `cli.test.ts`: missing answer gives usage; Washington, D.C. option plus explicit Ottawa embeds Ottawa. |
| 9 — exit codes | Only `UsageError` returns 2 with usage. Runtime errors return 1, sanitised to one line without usage. | `cli.test.ts`: missing arguments remain 2; unknown ids/relation, network/model failures and ambiguous entities are 1. |
| 10 — index | One lazy key-to-entities index per Graph, cached in WeakMap; canonicalisation no longer scans entities per fact; ambiguity includes sorted candidate ids. | Existing direct/inverse/conflict/distractor tests plus ambiguous-id checks in `graph.test.ts` and `cli.test.ts`; index construction and query loops inspected. |
| 11 — duplicate nodes | Distractors exclude label/alias keys belonging to every forbidden object, including inverse claims. | `graph.test.ts`: duplicate node aliased Canberra excluded; original inverse Sydney exclusion retained. |
| 12 — folded names | Entity lookup/index uses promptKey to fold Latin accents and apostrophe styles. Literal values retain optionKey. | `graph.test.ts`: Cote d'Ivoire resolves Côte d’Ivoire; existing literal-text test unchanged. |
| 13 — vector cache | Write only when missing texts were embedded; unique temporary sibling file followed by rename. | `embeddings.test.ts`: unchanged cache mtime and no temporary siblings; existing model/text invalidation assertions retained. |
| 14 — calibration | Header policy includes D-509 bands and answer-leak minimum. Pairs include every sameQuestion or answer-leak match at any score and all scores ≥0.75 (thus all ≥0.80), with cosine and both flags. | `embeddings.test.ts`: flagged pair at cosine 0 listed with both flags and policy; original histogram/count assertions retained. |
| 15 — recorded HTTP | Removed `wikidata-canberra.json`; use integrator’s two recorded responses. Every candidate has label/description and exactLabel/exactAlias flags. `exactMatches` prefers exact labels over aliases and never selects the first hit. | `resolve.test.ts`: all 7 Canberra candidates, exact request URL and User-Agent; both chwee kueh candidates retained, Q997361 exact label preferred over Q5162437’s alias. CLI fixture migrated. |
| 16 — small items | Shared `ENTITY_CAP=3` in pure facts module and graph coverage; replaced localeCompare with deterministic code-point comparisons for new tool ids. | Existing overuse/coverage/deterministic ordering tests retained. Earlier `vitest-final.log` failure documented below. |

Round 1’s `content/rabakz/.r25-logs/vitest-final.log` failed (exit 1): malformed verdict
JSONL after a blank line reported line 1 instead of physical line 2. `load.ts` now splits
physical lines before skipping blanks; the full-strength `batch.jsonl:2: malformed verdict`
assertion remains. The later round-1 `vitest-cli-final.log` passed, as does round 2.

Round-2 checks use explicit non-empty file lists, browser exclusion,
`PLAYWRIGHT_BROWSERS_PATH=/nonexistent VITEST_MAX_WORKERS=2`, and start only after the
1-minute load is below 8. Full commands, starting uptime, outputs and exit codes are in
`content/rabakz/.r25-logs/round2/`; `results.jsonl` records every check exit.

### Decisions for the integrator to log

- Apply D-509’s 0.95/0.80 bands and answer-leak, preserving the original OTDB overlap/reverse rules.
- A (round 1, corrected here): valueKind independently declares a literal relation;
  objectType is optional and entity objects are rejected even if objectType is supplied.
  Preserve legacy literal objectType declarations for R-24 compatibility.
- B (round 1): explicit objectType lists instead of a general subtype hierarchy;
  located-in retains `[place,city,country]`. Tallest-building is restored to place.
- C (round 1): pure validator entity Map and one shared registry read within runBuild;
  separate builds reread files. No process-global build registry cache.
- Keep round 1’s `register.ts` scoping to TypeScript callers, preserving CommonJS dependency
  resolution; `register.test.ts` remains unchanged and passed the round-2 initial explicit run.
- Replace the first-option answer convention with explicit `--answer` and repeatable
  `--option`. Similarity output becomes `{verdict,matches}` so k cannot hide a refusal.
- For HTTP resolution, retain all candidates and mark both exact label and alias matches.
  Prefer exact labels in `exactMatches`; never silently pick a candidate. This matters
  because Serabi’s real response also contains the alias “Chwee kueh”.
- File-backed rate-limit state lives in `.facts-cache/ratelimit`; injected time and directory
  let independent caller tests exercise the same filesystem locking without real waits.
- Retain round 1’s offline cached fp32 model, URL-encoded cache filenames and optional
  `facts/verdicts/` location. No model calibration rerun was required to apply the integrator’s
  already recorded D-509 calibration.

### Round-2 check results

| Check | Exit | Result/log |
|---|---:|---|
| Initial explicit 11-file Vitest | 0 | 218 tests, `vitest.log`; includes unchanged OTDB matcher and register-hook regressions. |
| Updated 8-file Vitest | 0 | 171 tests, `vitest-final.log`; added cache/stale-lock/calibration checks. |
| Added-assertions 7-file Vitest | 0 | 143 tests, `vitest-added-assertions.log`; explicit answer, runtime failures and strengthened folded-name/HTTP assertions. |
| Final affected 8-file Vitest after lint fixes | 0 | 172 tests, `vitest-lint-fix.log`; includes the three mandatory validation/build files. |
| Build typecheck | 0 | `tsc-build-lint-fix.log` (earlier build typechecks also 0). |
| ESLint on every changed/new TS file | 0 | `eslint-final.log`. Initial `eslint.log` exited 1 for strict typing/async helper rules; fixed without disabling rules or dropping assertions. |
| Real-bank build | 0 | `bank-build.log`: 2,734 questions, 16 chunks, 74 pictures, **0 errors, 35 existing warnings; no new warnings**. |
| Sorted aggregate SHA-256 | 0 | `bank-hash.log`; exact required hash below. |

Bank output: `/tmp/claude-502-r24/r25-round2-20261124`.
Hash: **`49ded74f93c6e20cdad83951ed8756046bcbb6e7b08add5c378923bcdde215dc`**.
The final lint fixes preserve emitted data and diagnostic text; the limiter releases the
file lock before invoking HTTP, keeping the lock scoped to request-start accounting.

The reject fixture uses 0.96: Float32 storage of a nominal unit-vector component 0.95
produces an actual cosine of 0.9499999991371346, below D-509’s exact boundary. The reject
assertion remains mandatory; no numerical tolerance was added to the production threshold.

Final `pnpm exec tsc -b`: **exit 0**, `tsc-lint-fix.log` (earlier full typecheck runs
also exited 0). Every required check is now passing. Starting uptime and exact commands
are recorded per check; load pauses were honoured throughout.

### Round-2 close-out and requests

All 16 review items are implemented and covered by the mapped checks. Existing assertions
remain at full strength, with output-shape/recorded-fixture migrations described above.
No bank questions, base manifest, shared trackers, decisions, lockfile or dependencies changed.
No commit, push, browser UAT or whole-workspace test run was made. Integrator review remains
pending; please record the decisions listed in this Round 2 section. `changed-files.json`
in the round-2 logs records backup hashes, current hashes, the deleted fixture and the new
threshold module.

## Round 3

RZ-028, D-510 follow-up: answer-leak contributes a review signal only at cosine
≥0.70 (`ANSWER_LEAK_MIN_COSINE`). Calibration retains raw whole-word leaks and
counts them in four bands: below 0.70, [0.70, 0.80), [0.80, 0.90), and ≥0.90.
Its policy also records the floor. Restored the reverse-pair minimum comment and
corrected the comment describing `answerLeak`.

The per-domain limiter clamps request spacing waits to 1,000 ms and treats future
or non-finite persisted request times as now. Each lock contains a random UUID;
stale locks are renamed to a unique pathname before deletion, and release checks
ownership before deleting. Multi-name resolution uses a sequential plain loop.
Readable `similar` output has one tabular row per match with id, three-decimal
cosine, overlap, signals and verdict; JSON retains its report shape.

Files changed: `scripts/facts/{thresholds,similarity,embeddings,calibrate,resolve}.ts`,
`scripts/facts.ts`, `scripts/facts/{embeddings,resolve,cli}.test.ts` (all under
`content/rabakz/`), and this slice note. Every pre-existing changed file was copied
with its relative path to `/tmp/claude-502-r25-r3-pre/` before editing.

Regression coverage includes the three D-509 pairs at 0.851/0.796/0.907, a leak
at 0.65 returning ok, Rome/Romeo whole-word exclusion, Au minimum length,
0.92 review and ≥0.95 rejection without other signals, and every calibration band.
The nominal 0.95 fixture rounds its Float32 component upwards to stay above the
exact production boundary; no production tolerance was added. Existing D-509
zero-cosine expectations were migrated to the real cosines required by D-510,
with explicit score assertions. Other assertions remain intact.
Limiter tests inject clock and sleep (no real waits), cover future/non-finite
timestamps, stale-lock contention, ownership-preserving release and sequential names.
CLI tests assert the complete readable table as well as the existing JSON result.

### Round-3 checks

Logs: `content/rabakz/.r25-logs/round3/`. Each check records its command, starting
`uptime` with one-minute load below 8 and exit code. Vitest uses an explicit,
non-empty eight-file list, `VITEST_MAX_WORKERS=2`,
`PLAYWRIGHT_BROWSERS_PATH=/nonexistent` and `--exclude '**/*.dom.test.ts'`.
The list includes similarity, embeddings, resolve, otdb-map, CLI, validate, src/build
and scripts/build tests. The final run after the last code edit passed all 197 tests.

Real bank: 2,734 questions, 0 errors, the existing 35 warnings, no new warnings.
Output: `/tmp/claude-502-r24/r25-round3-bank`.
Sorted per-file SHA-256 aggregate: **`49ded74f93c6e20cdad83951ed8756046bcbb6e7b08add5c378923bcdde215dc`**
(matches the required bank hash); build and hash exited 0.
Final exit codes: targeted Vitest **0**, `tsc -b tsconfig.build.json` **0**,
`tsc -b` **0**, ESLint on all nine changed TypeScript files **0**, real-bank
build **0**, bank hash **0**. No TypeScript file changed after these final tests.
The initial lint run flagged `no-unsafe-finally`; release cleanup was moved to a
helper, preserving its error behaviour, before the final checks.

### Round-3 close-out and requests

No git, install, pnpm verify, browser tests, dependency or bank-content changes.
Integrator review remains pending. No further decisions requested beyond D-510.

Review: clean (Claude reviewer, Opus, 2026-11-24, round 2; round 3 follow-ups A–E and D-510 checked by the integrator)

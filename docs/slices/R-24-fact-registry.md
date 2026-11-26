# R-24 — Fact registry and build checks

Goal: provide the committed fact graph and deterministic build checks for RZ-027, RZ-028
and RZ-036, following plan §§4/6.1 as amended by D-525–D-530. This covers the registry and
build checks only; authoring, verification verdicts, similarity search and real light facts
remain for later issues. No question source file was edited.

## What was built

| File | Change |
|---|---|
| `content/rabakz/facts/types.json` | The twelve controlled types from plan §4.1. |
| `content/rabakz/facts/relations.json` | Seven seed relations, with reciprocal inverses, object types, Wikidata properties, volatility and explicit `manyValued`. |
| `content/rabakz/facts/entities.jsonl` | Empty, ready for R-28. |
| `content/rabakz/facts/facts.jsonl` | Empty, ready for R-28. |
| `content/rabakz/facts/sources.json` | Tier 1/2 approval rules, optional path prefixes and government-agency wildcard. Official bodies/universities are explicitly seeded. |
| `content/rabakz/facts/base-manifest.json` | Sorted 2,734 base ids, count and digest. |
| `content/rabakz/src/facts.ts` | Types, restricted HTTPS/domain matching, canonical inverse edge keys, calendar-date validation and pure whole-bank diagnostics. Hashing is injected, as in the existing pure builder. |
| `content/rabakz/src/schema.ts` | Optional `factId`, `variantOf` and `authoring: {batch, writer}` on `SourceQuestion` only. |
| `content/rabakz/src/validate.ts` | Metadata shape validation and preservation in validated source questions; diagnostic rule union extended. |
| `content/rabakz/src/build.ts` | Passes validated source questions to fact checks before accepting an output. Generated question/index/chunk shapes and format remain unchanged. |
| `content/rabakz/scripts/facts-io.ts` | Checked JSON/JSONL loader; malformed lines and duplicate ids report the file and line. Types and reciprocal relation declarations are checked too. |
| `content/rabakz/scripts/base-manifest.ts` | Re-runnable generator; exclusive create unless `--force`, duplicate question ids refused. |
| `content/rabakz/scripts/io.ts` | Required registry input on disk builds; default package facts path and `--facts <folder>` CLI option. Stats inherit the checks. |
| `content/rabakz/scripts/vite-bank.ts` | Supplies the registry to Vite's direct pure-builder call as well. |
| `content/rabakz/scripts/build.test.ts` | Migrates synthetic banks to explicit fixture manifests; all previous assertions retained, including exact bad-bank counts and messages. Tests intentionally replacing/removing fixture ids update their synthetic manifest. |
| `content/rabakz/scripts/facts.test.ts` | Exact fixture diagnostics, pinned base digest, source/domain checks, base/new rules, volatile dates, inverse variants, malformed lines, generator protection, output identity with metadata and runtime import-graph separation. |
| `content/rabakz/README.md` | Fact registry files, fields, codes, base rules and usage. |

Fixture files:

- `content/rabakz/fixtures/bad-facts/README.md` and `questions/checks.json` describe and
  exercise synthetic claims only. Its `facts/types.json`, `relations.json`, `sources.json`,
  `entities.jsonl`, `facts.jsonl` and `base-manifest.json` trip each new diagnostic exactly
  once, at a tested location and severity (12 errors, 2 warnings).
- `content/rabakz/fixtures/build-facts/` contains `types.json`, `relations.json`, `sources.json`,
  empty `entities.jsonl` and `facts.jsonl`, and an empty `base-manifest.json`. It is copied by
  the existing build-test helper, which supplies that test bank's trusted ids.
- `content/rabakz/fixtures/bad-bank-facts/` contains the same six files with a manifest of
  the valid question ids in the existing bad-bank fixture. The bad-bank files themselves are
  unchanged; its original 36-error / 2-warning assertions remain exact.

`src/index.ts`, `src/select.ts` and `src/session.ts` were not edited. A TypeScript AST walk
checks their transitive imports/exports, type imports and dynamic imports cannot reach the
fact modules. The pure `buildBank` API retains an optional registry input for existing
standalone source-snippet callers; every disk build and Vite whole-bank build supplies it.

## Diagnostics and base rules

| Code | Level |
|---|---|
| `base-missing` | Error: a manifest id is absent from the validated bank. |
| `base-manifest-bad` | Error: count, sorted/unique ids or SHA-256 disagree. |
| `fact-missing` | Error: a new `original` question has no `factId`. |
| `fact-unknown` | Error: undeclared `factId`; also used for malformed `factId` shape. |
| `fact-variant-bad` | Error: malformed, missing, self or different-edge variant target. |
| `entity-unknown` | Error: subject/entity object undeclared. |
| `relation-unknown` | Error: predicate undeclared. |
| `fact-unsourced` | Error: missing/invalid source evidence or required source/check dates. |
| `fact-tier` | Error: claimed tier disagrees, or no tier 1 and fewer than two independent approved tier 2 domains. |
| `fact-volatile` | Error: required calendar dates absent/invalid or `recheckBy` precedes `asOf`. No current date is read. |
| `fact-repeat` | Error when a new question participates; warning when both are base. Canonical edges catch inverse and separately named equivalent facts. A direct deliberate variant pair is allowed. |
| `fact-conflict` | Error unless both facts are base facts, when warning. Skipped for `manyValued` relations. |
| `entity-overuse` | Warning: more than three distinct question ids use a subject or entity object in one category. |
| `fact-orphan` | Warning: no question uses the fact. |

Metadata shape failures for `authoring` use the additional error code `authoring`.

Base membership comes solely from the committed manifest, never an author-supplied flag.
A base fact has at least one referring question and every referring question is base. It
may have no sources and no dates; supplied sources must still have an approved URL, a quote
and the proper tier. New originals need facts; dataset questions do not. Unused facts are
not base and still need source evidence. A new question on an otherwise base fact removes
its source/date exemption. Missing base ids fail under RZ-036.

The manifest digest is SHA-256 of sorted ids joined by `"\n"`, without a final newline:
`1a58c5be165c4cc283bbeb2f28855f79e951e6863faf184627ffc351f24f81f6`.
The count and this literal digest are pinned independently in a test.

## Evidence and checks

Logs are in `content/rabakz/.r24-logs/`, **not for commit**; the integrator moves them.
`test-files.txt` records the non-empty explicit test list, `changed-ts.txt` records all ten
changed TypeScript files and `exits.txt` records every check attempt. Each command was gated
by `uptime` with the one-minute load below 8; the measured load is the first line of each log.
No whole-package/workspace test glob, `pnpm verify`, install, node_modules link or git command
was run. No dependency was added.

| Check/log | Exit | Result |
|---|---|---|
| `tsc-build.log` | 2 | Initial ES-only library check found browser `URL` unavailable; replaced it with a pure restricted HTTPS parser. |
| `tsc-build-r2.log` | 0 | Build typecheck after parser change. |
| `vitest.log` | 1 | Two legacy fixture setups needed manifest updates when they replaced ids; assertions unchanged. |
| `eslint.log` | 1 | Corrected caught-error cause, type-import style, optional-chain and control-regexp findings. |
| `vitest-r2.log` | 0 | 129 tests, four explicit files. |
| `eslint-r2.log` | 1 | Replaced string spread in ASCII control checking with direct iteration. |
| `tsc-build-r3.log` | 0 | Build typecheck. |
| `vitest-r3.log` | 0 | 131 tests, five explicit files, including Vite bank output. |
| `tsc-build-final.log` | 0 | `pnpm exec tsc -b tsconfig.build.json`. |
| `tsc-final.log` | 0 | `pnpm exec tsc -b`, after the build typecheck. |
| `eslint-final.log` | 0 | `pnpm exec eslint` on every changed `.ts` file. |
| `real-build.log` | 0 | Real bank: 2,734 questions, 16 chunks, 74 pictures; 0 errors, 35 existing warnings. **New warnings: none.** |
| `bank-hash.log` | 0 | Byte hash matches the integrator's baseline exactly. |
| `vitest-final.log` | 0 | 131 tests passed across five explicit files after the final conflict-lookup change. |

The test command uses `PLAYWRIGHT_BROWSERS_PATH=/nonexistent VITEST_MAX_WORKERS=2` and
`pnpm exec vitest run`, with these explicit paths and `--exclude '**/*.dom.test.ts'`:
`content/rabakz/scripts/facts.test.ts`, `content/rabakz/src/validate.test.ts`,
`content/rabakz/src/build.test.ts`, `content/rabakz/scripts/build.test.ts`,
`content/rabakz/scripts/vite-bank.test.ts`.

Fresh real-bank output: `/tmp/claude-502-r24/r24-round1-fact-registry`, built with
`pnpm --filter @kaki/content-rabakz build -- --out <that folder>`. Hash command inside it:
`find . -type f | sort | xargs shasum -a 256 | shasum -a 256`.

Expected and actual aggregate SHA-256:
`49ded74f93c6e20cdad83951ed8756046bcbb6e7b08add5c378923bcdde215dc`.

## Close-out

RZ-027: registry, shape validation and deterministic evidence checks implemented; intake and
real fact content remain later work. RZ-028: exact/inverse repeats, variants, conflicts and
reuse checks implemented; similarity intake remains later work. RZ-036: committed manifest,
pinned digest and missing-id protection implemented. Evidence is the logs above and tests
in `scripts/facts.test.ts` plus the unchanged-strength build/validator assertions.

Review: pending independent integrator review. No issue-branch UAT was run (D-475); this
slice changes no UI. The integrator commits, moves logs and handles integration.

## Requests and uncertainties

No out-of-lane change is needed. Source approval uses an explicit suffix table covering the
approved seed domains, rather than a downloaded/public-suffix dependency. New approved
multi-label suffixes must extend that table and its tests. The registry cannot prove a
quoted sentence entails an answer; agent verdicts belong to later intake work. Seed official
body/university approvals cover specific domains, not every body or university implicitly.

## Decisions for the integrator to log

- Store source approvals as `{domain, tier, pathPrefix?}` entries; use specific rules ahead
  of agency wildcards, with explicit official-body/university seeds and an offline suffix table.
- Treat deliberate inverse-edge variants as the same fact; reject self and unrelated targets.
- Count both subject and entity object reuse once per question per category, with cap three.
- Base facts may omit source/date evidence; supplied quotes, approval and tiers still validate.
  Unused facts receive no base exemption, including when a conflict involves an unused fact.
- Keep registry input optional for pure source-snippet builder callers while requiring it in
  disk and Vite whole-bank builds; inject hashing to keep the validator pure and ES-only.
- Keep bad-bank itself unchanged and migrate test-only manifests beside it; retain every
  existing assertion at full strength, updating synthetic manifests only when a test replaces ids.

## Round 2

RZ-027, RZ-028, RZ-036; review changes under D-531 and D-532. This section supersedes
round 1's optional pure-builder input and partial base-source exemption descriptions.
All existing files changed in this round were backed up before their first edit under
`/tmp/claude-502-r24-r2-pre/`, preserving repository-relative paths. New files are the
four `datasets.json` lists (real, bad-facts, build-facts and bad-bank-facts) and
`scripts/vite-config.test.ts`. No question-bank source or manifest was changed.

| Review item | Change | Proof |
|---|---|---|
| 1. Plain Node Vite loading | `vite-bank.ts` dynamically imports facts-io alongside tools inside the same registerHooks window. | New Node-only `scripts/vite-config.test.ts` launches plain Node, calls Vite `loadConfigFromFile` on `apps/web/vite.config.ts`, invokes the bank-index load and asserts format 1 and 2,734 questions. Round 1's static extensionless facts-io import fails before plugin creation in this subprocess, as in the supplied reproduction. Existing `vite-bank.test.ts` still checks all picture/chunk hashes. |
| 2. Base exemption | Base facts skip all source, tier and volatile checks, including supplied sources. | `facts.test.ts`: Wikipedia-only and empty-quote base facts yield no diagnostics; adding one new referring question raises fact-tier and, for the empty quote, fact-unsourced. Existing volatile tests retain exact assertions. |
| 3. Inverse conflicts | Index both written and inverse claims; apply manyValued to each side independently; deduplicate a conflicting fact pair. | `facts.test.ts`: Australia/capital/Canberra versus Sydney/capital-of/Australia errors in both registry orders. Existing base warning/new error and manyValued assertions still pass. |
| 4. Dataset provenance | Add approved `datasets.json` lists, load them into FactsRegistry and require the approved dataset name plus id prefix for post-base questions. | `facts.test.ts`: approved Open Trivia Database with otdb- passes; wrong prefix or unknown name raises dataset-unknown. bad-facts has one exact dataset-unknown error. |
| 5. Organisation independence | Every source approval has org; both BBC domains use bbc. Tier-2 corroboration counts orgs. | `facts.test.ts`: bbc.com plus bbc.co.uk raises only fact-tier; existing independent-source and forged-tier assertions pass. |
| 6. Values and object types | Repeat/conflict keys use optionKey(value), ignoring kind; fact-object-type checks entity type or value kind against objectType. Synthetic fixture objects migrated to matching types. | `facts.test.ts`: normalised year/number values repeat without conflicting and still raise object-type; wrong entity type errors; bad-facts has exactly one fact-object-type. |
| 7. Required facts | BuildInput.facts is required. buildBank also refuses missing facts at runtime. Separate exported buildSnippet is used only by standalone tests; disk, stats and Vite retain buildBank. | `facts.test.ts`: compile-time @ts-expect-error and runtime throw for omitted facts. build/select/stats and metadata tests use buildSnippet with every prior assertion retained. |
| 8. Real manifest count | runBuild refuses a count other than 2,734 when the resolved facts directory is the real package directory. | `facts.test.ts`: mocked self-consistent reduced manifest is refused before building; original literal count/hash pin is retained. |
| 9. Runtime graph | AST traversal rejects non-relative tools/vite package imports and build/facts module specifiers; resolved graph also rejects build.ts as well as facts modules. | Existing `facts.test.ts` transitive graph test still covers index, select and session, including static, type, export and dynamic imports. |
| 10. Loader, ids, usage | Shape errors name failed fields, JSONL ignores whitespace-only lines, fact ids use SLUG_PATTERN, and CLI usage comment includes --facts. | `facts.test.ts`: lone newline and whitespace-only JSONL pass; invalid aliases names field and line; malformed JSON and duplicate-id assertions retained. bad-facts has one fact-id-bad on the malformed orphan id. |

All three new error codes (`dataset-unknown`, `fact-object-type`, `fact-id-bad`) appear
in bad-facts, its exact diagnostic test and the README codes table. The fixture now has
15 errors and 2 warnings, one occurrence per code. The original bad-bank assertions are
unchanged. Required build/validator tests remain on the explicit list.

Logs: `content/rabakz/.r24-logs/round2/` (not for commit). `test-files.txt` is the explicit
non-empty eight-file list: facts, vite-bank, vite-config, select, stats, validate, src/build
and scripts/build tests. The command refuses an empty list and uses
`PLAYWRIGHT_BROWSERS_PATH=/nonexistent VITEST_MAX_WORKERS=2` and
`--exclude '**/*.dom.test.ts'`. `changed-ts.txt` lists all eleven changed TypeScript files.
Every check began after an uptime reading below 8; observed starting one-minute loads were
4.48–7.48. No pnpm verify, git command, install, browser test, dependency addition or
out-of-lane edit was made.

| Check | Exit | Result |
|---|---|---|
| vitest.log | 1 | Two fixture migrations needed correction: volatile object reference and malformed orphan id. Exact assertions retained. |
| vitest-final.log | 0 | 212 tests, eight explicit files. |
| vitest-final2.log | 0 | 214 tests, including runtime/type contract and entity object-type assertions. |
| tsc-build.log / tsc-build-final.log / tsc-build-final2.log | 0 | Build TypeScript checks. |
| tsc.log / tsc-final.log / tsc-final2.log | 0 | Full TypeScript project checks after build checks. |
| eslint.log / eslint-final.log | 1 | Removed redundant trusted conditions and made the runtime missing-input guard's partial-input check explicit. |
| eslint-final2.log / eslint-final3.log | 0 | All eleven changed TypeScript files. |
| real-build.log | 0 | 2,734 questions, 16 chunks, 74 pictures; 0 errors, 35 existing warnings; no new bank warnings. |
| bank-hash.log | 0 | Exact baseline match. |

Fresh output: `/tmp/claude-502-r24/r24-round2-fact-registry`, built with
`pnpm --filter @kaki/content-rabakz build -- --out <folder>`. Hash command from that folder:
`find . -type f | sort | xargs shasum -a 256 | shasum -a 256`.
Aggregate SHA-256: `49ded74f93c6e20cdad83951ed8756046bcbb6e7b08add5c378923bcdde215dc`.
The Vite subprocess emits a non-failing advisory about web config's existing extensionless
atlas-assets import and a future native-loader default; the requested current config load
and bank index both pass. That web file is outside this lane.

### Close-out

All ten review items implemented and covered by the checks above. Review: pending independent
integrator review. Work remains uncommitted as requested; no issue-branch UAT was run.

### Requests

No new decision is needed: D-531/D-532 decide the policy changes. Integrator to review the
round 2 diff, move logs, and commit. No additional uncertainty affects this slice.

Review: clean (Claude reviewer, Opus, 2026-11-24, round 2; should-fix A/B/C carried into R-25)

## Post-merge base preservation, 26 November 2026

The fact-graph build on main reproduced the original generated bank hash.
The 2,734 sorted IDs independently match the manifest and its SHA-256, and
the Git tree for all source question files is identical to that at the base
commit. No prompt, option or answer was edited. The build's negative tests
reject a missing ID, a modified count and a modified manifest digest. The
standing base-correction policy requires a recorded human decision. The
R-13 browser captures in `docs/slices/C-111.md` display pictures with the
same content hashes produced by this build. Evidence is in
`uat/evidence/R-24-fact-registry/post-merge-1126/bank-check.json`.

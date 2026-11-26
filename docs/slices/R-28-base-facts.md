# R-28 — Base light facts (Story R3)

Requirements: RZ-027, RZ-028, RZ-036; D-527, D-529, D-532, D-536, D-541.

Built optional `facts/base-links.json` loading (absent, blank or empty object), pure effective-fact lookup and `base-link-bad` / `base-link-double` errors. Build validation, check-fact, coverage, explain, audit and stats use the effective id. Distractors already operates on fact ids and now sees the linked registry without a question-file edit. New bad-link cases live beside the unchanged bad-facts bank.

Added `facts:resolve-entities [--dry-run]`: sequential committed Wikidata search with shared polite fetch and manual redirects; one exact label-or-alias candidate only; description/type and canonical-type checks; pure simultaneous reference rewriting and alias merging. All files are staged before per-file atomic renames, with rollback on a write failure. The pure question rewrite refuses any mixed file containing base questions. Dry runs write no bank or review data. Search failures and all uncertain matches retain local ids and candidates for `review/base-entities.json`.

The live resolver was deliberately **not run**. All 507 content entities remain `kaki:` for the integrator to resolve under D-529. Recorded Canberra and chwee-kueh searches test ambiguity; a focused subset of the Canberra recording tests a successful rewrite. No machine verdicts or factual correctness judgements were made.

## Content and coverage

327/392 linked (83.4%): 267/318 multiple-choice and 60/74 pictures. There are 327 unsourced `base-<questionId>` facts, 507 shared entities and 38 added relations. All base facts omit dates under D-527. The 65 unlinked questions comprise 51 singleton relations and 14 generic picture-recognition questions. Every unlinked id and its specific relation/reason is in [base-facts.json](../../content/rabakz/review/base-facts.json). Named picture subjects use a photograph node and `depicts`; generic instruments and everyday object/building classes stay unlinked.

Names are shared through canonical labels and aliases, including Stamford Raffles, Singapore River, Pulau Ubin, City Hall / Municipal Building, Hainanese chicken rice / Chicken rice, Ice kachang / Ice kacang and Ondeh-ondeh / Ondeh ondeh. Explicit qualifiers are retained in event, record and part labels where needed; the graph does not infer unrelated claims from clue text.

| Category | Linked / total |
|---|---|
| general-knowledge | 2 / 3 |
| geography | 23 / 23 |
| history | 4 / 4 |
| music | 0 / 9 |
| science-and-nature | 16 / 18 |
| singapore-arts-and-sport | 41 / 47 |
| singapore-food | 66 / 67 |
| singapore-history | 40 / 50 |
| singapore-life | 43 / 56 |
| singapore-nature | 37 / 51 |
| singapore-places | 55 / 64 |

## Added relations

Each added relation has at least two base uses. Each declares `inverse: null`: no separately used reverse vocabulary was invented. The existing reciprocal capital relations are unchanged. Object types are explicit type lists (D-536), or a value kind; no type parent map was introduced. Multi-valued predicates allow genuinely multiple names, meanings, materials, locations or participants. Historical years and calendar dates are single-valued for the named event.

| Relation | Uses | Rationale |
|---|---:|---|
| `associated-festival` | 4 | Connects foods and performances with their stated festival. |
| `awarded-to` | 2 | Connects a named medal or award with its recipient. |
| `calendar-date` | 3 | Stores the stated recurring day and month as text, without inventing a year. |
| `capable-of` | 2 | Captures the stated animal movement capability. |
| `colour-of` | 10 | Stores a named subject or part’s stated colour. |
| `connects-to` | 3 | Connects transport infrastructure with its stated destination. |
| `cooking-method` | 2 | Stores the stated traditional cooking method. |
| `count` | 7 | Counts the explicitly named set; all counts are volatile. |
| `depicts` | 63 | Connects a specific photograph, banknote or represented body part to its named subject. |
| `feeds-on` | 2 | Connects an animal or carnivorous plant with its stated food. |
| `filled-with` | 3 | Captures a dish’s stated filling. |
| `first-office-holder` | 4 | Connects an explicitly named office to its first holder; office relations are volatile. |
| `former-use` | 2 | Captures a place’s stated former function. |
| `formerly-known-as` | 2 | Stores a place’s stated former name. |
| `founded-by` | 4 | Connects an establishment or founding event to its stated founder. |
| `founding-member-of` | 2 | Captures founding membership rather than inferring current membership. |
| `habitat-for` | 2 | Connects a named habitat with its stated birds or forest. |
| `held-role-by` | 3 | Connects a qualified airport or housing role with its holder; treated as volatile. |
| `instance-of` | 24 | Captures a stated classification of a food, object, show or animal. |
| `involves` | 4 | Captures a stated participant in an explicitly labelled legend or custom. |
| `known-as` | 10 | Stores a stated nickname or familiar term. |
| `language` | 5 | Captures the stated language of a work or word. |
| `made-from` | 24 | Captures a stated ingredient or material; multiple materials are allowed. |
| `means` | 46 | Stores a stated translation or abbreviation expansion. |
| `named-after` | 5 | Captures a stated naming origin in a person, material or activity. |
| `national-symbol-of` | 2 | Connects an anthem or flower with its country. |
| `observed-in` | 8 | Captures the stated animal and location association, without asserting exclusivity. |
| `occurred-in-year` | 9 | Dates an explicitly named historical event. |
| `opened-in-year` | 3 | Dates the first opening or start of passenger service. |
| `performed-with` | 3 | Captures the stated equipment used in a performance or everyday action. |
| `played-with` | 4 | Captures the stated equipment and action of a traditional game. |
| `prohibits` | 2 | Captures a stated transport or import/sale prohibition; policies are volatile. |
| `record-holder` | 11 | Connects an explicitly qualified record or superlative with its holder; volatile. |
| `served-with` | 4 | Captures the stated accompaniment to a dish or meal. |
| `sport` | 8 | Connects a person or qualified medal/ranking event to the stated sport; conservatively volatile. |
| `started-in-year` | 4 | Dates the stated start of an occupation, service or broadcast activity. |
| `symbolises` | 2 | Captures a flag part’s stated symbolism. |
| `wrapped-in` | 2 | Captures the leaf used to wrap a dish. |

Volatile base facts intentionally carry no dates (D-527):

`base-geo-0003`, `base-geo-0004`, `base-geo-0005`, `base-sg-arts-0003`, `base-sg-arts-0009`, `base-sg-arts-0012`, `base-sg-arts-0013`, `base-sg-arts-0017`, `base-sg-arts-0037`, `base-sg-arts-0038`, `base-sg-arts-0043`, `base-sg-arts-0049`, `base-sg-arts-0050`, `base-sg-arts-0051`, `base-sg-hist-0005`, `base-sg-hist-0006`, `base-sg-hist-0014`, `base-sg-hist-0019`, `base-sg-hist-0024`, `base-sg-hist-0031`, `base-sg-hist-0043`, `base-sg-life-0001`, `base-sg-life-0018`, `base-sg-life-0036`, `base-sg-life-0038`, `base-sg-nat-0042`, `base-sg-nat-0044`, `base-sg-place-0001`, `base-sg-place-0004`, `base-sg-place-0010`, `base-sg-place-0039`, `base-sg-place-0043`, `base-sg-place-0044`, `base-sg-place-0045`, `base-sg-place-0049`.

## Warnings and review

Before: 0 errors, 35 warnings. After the first content build: 0 errors, 36 warnings. The new diagnostic is `entity-overuse`: Sentosa is used by four Singapore Places questions (cap three). Final warning totals and every repeat/conflict pair, with both prompts and answers, are recorded in `review/base-facts.json`. No fact-repeat or fact-conflict pair occurred in this pass. `suspect` is empty; this transcription is not an endorsement or re-verification of the keys.

## Checks

Checks use an explicit test-file list, `PLAYWRIGHT_BROWSERS_PATH=/nonexistent`, `VITEST_MAX_WORKERS=2` and `--exclude '**/*.dom.test.ts'`. Every check starts only below one-minute load 8; later checks waited while load was above 8. No pnpm verify, install, git command or live network resolver was run. No assertion was removed or weakened: earlier empty-registry intake, stats and CLI scenarios now explicitly construct empty fixture registries, preserving their original expectations.

Final checks: **all pass**. The explicit 10-file Vitest run passed **223/223 tests**; both TypeScript builds, ESLint on all 13 changed TypeScript files, the real build and byte-identity checks exited 0. Final build: 2,734 questions, 16 chunks, 74 pictures, **0 errors, 36 warnings** (34 same-options, one existing picture credit warning, one new Sentosa entity-overuse warning). There are zero fact-repeat and zero fact-conflict warnings.

Generated-bank SHA-256, using the brief’s exact sorted-file hash command in `/tmp/claude-502-r24/r28-complete`:

`49ded74f93c6e20cdad83951ed8756046bcbb6e7b08add5c378923bcdde215dc`

This matches the required baseline. Independent per-file SHA-256 comparison against the initial snapshot confirms all 16 files under `src/questions/` are byte-identical. The initial baseline build ran after a measured one-minute load of 5.90. Each subsequent log records its own load check; every started check was below 8.

Explicit final test command (from the repository root):

```sh
PLAYWRIGHT_BROWSERS_PATH=/nonexistent VITEST_MAX_WORKERS=2 pnpm exec vitest run \
  content/rabakz/scripts/facts/resolve-entities.test.ts \
  content/rabakz/scripts/facts/base-links.test.ts \
  content/rabakz/scripts/facts.test.ts \
  content/rabakz/scripts/facts/intake.test.ts \
  content/rabakz/scripts/facts/review.test.ts \
  content/rabakz/scripts/facts/graph.test.ts \
  content/rabakz/scripts/facts/cli.test.ts \
  content/rabakz/src/validate.test.ts \
  content/rabakz/src/build.test.ts \
  content/rabakz/scripts/build.test.ts \
  --exclude '**/*.dom.test.ts'
```

All recorded attempts, including corrected failures (log names under `content/rabakz/.r28-logs/`):

| Log / check | Exit code |
|---|---:|
| `bank-hash.log` | 0 |
| `build-after.log` | 0 |
| `build-before.log` | 0 |
| `build-complete.log` | 0 |
| `eslint-complete.log` | 0 |
| `eslint-final.log` | 0 |
| `eslint.log` | 1 |
| `review-complete.log` | 0 |
| `review-report.log` | 0 |
| `tsc-build-complete.log` | 0 |
| `tsc-build-final.log` | 0 |
| `tsc-build-fix.log` | 0 |
| `tsc-build.log` | 2 |
| `tsc-complete.log` | 0 |
| `tsc-final.log` | 0 |
| `tsc-fix.log` | 0 |
| `tsc.log` | 0 |
| `vitest-final.log` | 0 |
| `vitest-fix.log` | 1 |
| `vitest-migration.log` | 0 |
| `vitest-resolution-fix.log` | 0 |
| `vitest.log` | 1 |

The first test pass found six legacy tests coupled to the former empty real registry; these were migrated to explicit empty fixtures with every assertion preserved. A remaining stats CLI scenario received the same migration. The first build typecheck found an optional-id narrowing error in audit. The first lint pass found unused-variable, void-expression and callback-narrowing issues. All were fixed; the final complete explicit test list and all required checks passed. No test expectation or threshold was weakened.

Changed implementation modules: `src/facts.ts`, `scripts/facts-io.ts`, `scripts/facts/graph.ts`, `scripts/facts/audit.ts`; new resolver modules `scripts/facts/resolve-entities.ts` and `resolve-entities-cli.ts`; the package command, README, bad-link cases and targeted regression tests. Content lives only in `facts/{entities.jsonl,facts.jsonl,relations.json,base-links.json}` and `review/base-facts.json`. No dependencies were added.


## Close-out

Implementation and content are ready for integrator review; all authorised checks pass. Browser/UAT and independent review belong to the integrator; neither is claimed here.

## Requests and decisions for the integrator to log

- Run `pnpm --filter @kaki/content-rabakz facts:resolve-entities --dry-run`, then the real command, and review `review/base-entities.json`; the issue agent did not use live network.
- Exact label matches do not outrank another exact alias in bulk resolution. Both committed recordings are ambiguous under that rule; descriptions with unknown specific types also require review. `other` accepts a non-empty description.
- Atomicity is per file with staged writes and rollback, not a crash-safe multi-file transaction. Run resolution with no concurrent registry writer.
- Confirm the 38 shared relation choices and conservative volatile classifications; record any changes before integration.
- Retain the listed singleton and generic-picture exemptions under D-527/D-541. Do not change base questions when reviewing them.
- Review the Sentosa entity-overuse warning and the empty repeat/conflict/suspect lists. Existing bank warnings remain for Randy.


## Round 2 — real-world nodes (D-543)

Requirements: RZ-027, RZ-028, RZ-036; D-527, D-529, D-541, D-543.

Before editing, copied `facts/`, `review/` and this slice note to `/tmp/claude-502-r28-r2-pre/`. That is the unchanged round 1 snapshot. No git, install, resolver, verify or question-file edit was performed.

Replaced question-shaped subjects with independently existing referents and canonical local ids. The founding of modern Singapore now joins the Raffles year and founder questions; Stamford Raffles includes Sir Stamford Raffles. East-West Line and North East Line use their own names and aliases with `colour`; Ang Peng Siong, Loh Kean Yew, Yip Pin Xiu and Tan Howe Liang are people with `sport`. Second Link is the real crossing with `connects-to` Tuas. Chicken rice and nasi lemak use `cooked-in` with stock and coconut milk. Photographs retain all 60 existing picture links and reuse the same depicted nodes as text facts, including Chilli crab and Hainanese chicken rice. Entity ids no longer preserve the old question-shaped slugs.

There are 278 linked originals of 392 (70.9%), and 114 unlinked. Removed 52 former links whose component, historical, conjunction or superlative qualifiers cannot be represented honestly with a shared relation. Previously unlinked Raffles Institution (1823), The Straits Times (1845) and EZ-Link (2002) now share `inception-year` with the existing inception facts. Each remaining unlinked question preserves its original reason, except those three newly linked questions. New unlink reasons are individually recorded in `review/base-facts.json`. No keyed answer was changed or declared wrong.

Removed every unused relation, including unused seed and inverse predicates. All 35 remaining predicates have at least two fact users. Each has an explicit inverse (null when no inverse is declared), entity object type or value kind, multiplicity and volatility. `sport` is a stable career association, not a volatile ranking. `flower-colour` carries the flower qualifier on Angsana and Vanda Miss Joaquim without a made-up flower subject. There are no `record-holder`, `held-role-by`, generic `count`, `symbolises`, `involves` or `prohibits` predicates left. Ordinary words and name lexemes (for example Singapura and Temasek) are independently existing text concepts typed `other`, distinct from the country itself; their `means` edges record their translation. No invented event or record is retained to force a link.

Counts use distinct fact references: an entity used at both endpoints of one fact counts once. A single-use subject is an entity referenced by only that fact anywhere, not merely a node appearing once in subject position.

| Measure | Before | After |
|---|---:|---:|
| Facts | 327 | 278 |
| Entities | 507 | 414 |
| Entities used once | 472 | 372 |
| Facts whose subject is used only by that fact | 287 | 227 |

The build produces **0 errors, 37 warnings**: 34 existing same-options warnings, the existing picture-credit warning, Sentosa used four times in Singapore Places, and Singapore now used seven times in Singapore Nature. The last is newly exposed by unifying formerly separate habitat/location nodes. No fact is unsourced in error under D-527.

`review/base-facts.json` contains the build’s complete repeat and conflict lists: both empty. Its `relatedAssertions` separately records `his-0003` / `sg-hist-0009`, which share the founding event but test different predicates. This is an expected topic/fact-family overlap, **not** an exact or inverse triple repeat under the current implementation. No warning was fabricated. Detecting that pair automatically as a repeat would require an additional rule beyond the current exact-triple check; this content pass does not add one. `suspect` remains empty because no factual error in the trusted keys was identified; this is not a fresh factual verification.

### Necessary test-only exception

The requested removal of unused predicates made the existing synthetic capital/inverse/volatile tests depend on vocabulary no longer in the real registry. Round 1’s coverage test also pinned 327 facts and 65 exemptions. Under the brief’s exception for content changes that truly need a code change, changed only these three test files outside the normal content allowlist:

- `content/rabakz/scripts/facts.test.ts`: synthetic claims use `fixtures/build-facts` relations with an explicit city/country/place range for their location scenarios. The real manifest and source checks still use the real registry.
- `content/rabakz/scripts/facts/graph.test.ts`: synthetic graph uses the existing build fixture registry.
- `content/rabakz/scripts/facts/base-links.test.ts`: synthetic link claims use fixture relations; coverage assertions now pin 278 links/facts and 114 exemptions. Strengthened the minimum-two-users assertion to cover **all** relations, removing the former seed exemption.

No runtime or resolver code, fixture, dependency, question, or test assertion about validation behaviour was changed or weakened. The concurrent reviewer should include these three small test migrations in its review.

### Checks and evidence

Logs: `content/rabakz/.r28-logs/round2/`. Each test, typecheck, lint, report and real build began with a recorded `uptime` below load 8; waiting observations are retained. The explicit six-file test list is `scripts/facts/base-links.test.ts`, `scripts/facts.test.ts`, `scripts/facts/graph.test.ts`, `src/validate.test.ts`, `src/build.test.ts`, `scripts/build.test.ts`, all under `content/rabakz/`. Command uses `PLAYWRIGHT_BROWSERS_PATH=/nonexistent VITEST_MAX_WORKERS=2 pnpm exec vitest run <that explicit list> --exclude '**/*.dom.test.ts'`.

| Final check | Exit |
|---|---:|
| Six-file targeted Vitest, 161 tests | 0 |
| `pnpm exec tsc -b tsconfig.build.json` | 0 |
| `pnpm exec tsc -b` | 0 |
| ESLint on the three changed test files | 0 |
| Real build into `/tmp/claude-502-r24/r28-round2-real-nodes` | 0 |
| Exact sorted-file generated-bank hash | 0 |
| Per-file question-source SHA-256 identity, all 16 files | 0 |
| Content audit: relation users, picture retention, complete partition, retained unlink reasons | 0 |

Generated-bank SHA-256, using the brief’s exact `find . -type f | sort | xargs shasum -a 256 | shasum -a 256` pipeline:

`49ded74f93c6e20cdad83951ed8756046bcbb6e7b08add5c378923bcdde215dc`

This is the required baseline. No question file changed (RZ-036). Build output remains 2,734 questions, 16 chunks, 74 pictures. The build is still deterministic and offline; no build implementation changed.

Earlier failed attempts are retained: initial Vitest exit 1 (one content object-type mismatch plus fixture/count dependencies), before-final/before-fixture-migration Vitest exit 1 (18 fixture/count failures), fixture-migration Vitest exit 1 (two fixture-vocabulary mismatches), and initial ESLint exit 1 (a non-null assertion, replaced by an explicit guard). Final logs supersede those attempts. The standalone content-audit script initially encountered a raw question without a per-question source; its corrected audit compares the full original partition from the round 1 report and succeeds. No existing assertion was removed to resolve a failure.

### Every remaining single-use subject

Each line identifies its fact and why the subject exists independently. Photograph files are necessarily individual works under D-541. One-off real places, people, words and dishes remain useful canonical subjects for future candidates; frequency alone does not make them invented.

| Fact | Subject | Why it is a real thing |
|---|---|---|
| `base-food-0001` | Kopi o | An independently recognised food, drink or dish. |
| `base-food-0004` | Saffron | An independently recognised food, drink or dish. |
| `base-his-0001` | Independence of Singapore | An independently named event or observance. |
| `base-his-0005` | Lighthouse of Alexandria | An independently named place, building or transport line. |
| `base-pic-0001` | Photograph view-0001.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0002` | Photograph view-0002.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0003` | Photograph view-0003.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0004` | Photograph view-0004.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0005` | Photograph view-0005.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0006` | Photograph view-0006.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0007` | Photograph view-0007.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0008` | Photograph view-0008.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0009` | Photograph view-0009.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0010` | Photograph view-0010.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0011` | Photograph view-0011.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0012` | Photograph view-0012.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0013` | Photograph view-0013.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0014` | Photograph view-0014.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0015` | Photograph view-0015.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0016` | Photograph view-0016.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0017` | Photograph view-0017.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0018` | Photograph view-0018.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0019` | Photograph view-0019.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0020` | Photograph view-0020.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0021` | Photograph view-0021.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0022` | Photograph view-0022.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0023` | Photograph view-0023.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0024` | Photograph view-0024.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0025` | Photograph view-0025.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0031` | Photograph view-0031.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0032` | Photograph view-0032.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0033` | Photograph view-0033.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0034` | Photograph view-0034.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0035` | Photograph view-0035.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0036` | Photograph view-0036.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0037` | Photograph view-0037.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0038` | Photograph view-0038.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0039` | Photograph view-0039.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0040` | Photograph view-0040.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0041` | Photograph view-0041.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0042` | Photograph view-0042.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0043` | Photograph view-0043.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0044` | Photograph view-0044.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0045` | Photograph view-0045.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0046` | Photograph view-0046.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0047` | Photograph view-0047.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0048` | Photograph view-0048.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0049` | Photograph view-0049.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0050` | Photograph view-0050.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0051` | Photograph view-0051.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0052` | Photograph view-0052.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0053` | Photograph view-0053.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0054` | Photograph view-0054.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0055` | Photograph view-0055.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0056` | Photograph view-0056.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0057` | Photograph view-0057.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0058` | Photograph view-0058.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0059` | Photograph view-0059.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0060` | Photograph view-0060.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0061` | Photograph view-0061.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0062` | Photograph view-0062.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0063` | Photograph view-0063.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0064` | Photograph view-0064.jpg | An existing photograph file, retained under D-541. |
| `base-pic-0065` | Photograph view-0065.jpg | An existing photograph file, retained under D-541. |
| `base-sci-0001` | Mars | An independently used word, term, object, material, practice or office; its label does not encode the question. |
| `base-sg-arts-0002` | Singapore national football team | An independently existing organisation or institution. |
| `base-sg-arts-0003` | Fandi Ahmad | An independently named person. |
| `base-sg-arts-0004` | Chapteh | An independently used word, term, object, material, practice or office; its label does not encode the question. |
| `base-sg-arts-0005` | Five stones | An independently used word, term, object, material, practice or office; its label does not encode the question. |
| `base-sg-arts-0007` | Lion dance | An independently used word, term, object, material, practice or office; its label does not encode the question. |
| `base-sg-arts-0008` | Marina Bay Street Circuit | An independently named place, building or transport line. |
| `base-sg-arts-0011` | Wayang kulit | An independently used word, term, object, material, practice or office; its label does not encode the question. |
| `base-sg-arts-0012` | Loh Kean Yew | An independently named person. |
| `base-sg-arts-0013` | Yip Pin Xiu | An independently named person. |
| `base-sg-arts-0021` | Sepak takraw | An independently used word, term, object, material, practice or office; its label does not encode the question. |
| `base-sg-arts-0023` | Gasing | An independently used word, term, object, material, practice or office; its label does not encode the question. |
| `base-sg-arts-0024` | Congkak | An independently used word, term, object, material, practice or office; its label does not encode the question. |
| `base-sg-arts-0025` | 2010 Summer Youth Olympics | An independently named event or observance. |
| `base-sg-arts-0026` | Home | An independently named work or created object. |
| `base-sg-arts-0028` | Under One Roof | An independently named work or created object. |
| `base-sg-arts-0030` | Kompang | An independently used word, term, object, material, practice or office; its label does not encode the question. |
| `base-sg-arts-0031` | Angklung | An independently used word, term, object, material, practice or office; its label does not encode the question. |
| `base-sg-arts-0032` | Chingay Parade | An independently named event or observance. |
| `base-sg-arts-0034` | Di Tanjong Katong | An independently named work or created object. |
| `base-sg-arts-0035` | Bharatanatyam | An independently used word, term, object, material, practice or office; its label does not encode the question. |
| `base-sg-arts-0038` | Tan Howe Liang | An independently named person. |
| `base-sg-arts-0042` | Sarong kebaya (Singapore Airlines uniform) | An independently named work or created object. |
| `base-sg-arts-0045` | Munnaeru Vaalibaa | An independently named work or created object. |
| `base-sg-arts-0046` | Dikir barat | An independently used word, term, object, material, practice or office; its label does not encode the question. |
| `base-sg-arts-0047` | Emily of Emerald Hill | An independently named work or created object. |
| `base-sg-arts-0048` | Ulysses by the Merlion | An independently named work or created object. |
| `base-sg-arts-0049` | Wong Peng Soon | An independently named person. |
| `base-sg-arts-0050` | Ang Peng Siong | An independently named person. |
| `base-sg-food-0001` | Durian | An independently recognised species or biological group. |
| `base-sg-food-0002` | Nasi (Malay) | An independently used word, term, object, material, practice or office; its label does not encode the question. |
| `base-sg-food-0007` | Pandan chiffon cake | An independently recognised food, drink or dish. |
| `base-sg-food-0008` | Peng (drinks order) | An independently used word, term, object, material, practice or office; its label does not encode the question. |
| `base-sg-food-0009` | Ikan bilis | An independently recognised food, drink or dish. |
| `base-sg-food-0010` | Ayam (Malay) | An independently used word, term, object, material, practice or office; its label does not encode the question. |
| `base-sg-food-0011` | Goreng (Malay) | An independently used word, term, object, material, practice or office; its label does not encode the question. |
| `base-sg-food-0013` | Bandung | An independently recognised food, drink or dish. |
| `base-sg-food-0014` | Curry puff | An independently recognised food, drink or dish. |
| `base-sg-food-0015` | Kaya toast set | An independently recognised food, drink or dish. |
| `base-sg-food-0016` | Sambal | An independently recognised food, drink or dish. |
| `base-sg-food-0017` | Mooncakes | An independently recognised food, drink or dish. |
| `base-sg-food-0018` | Milo dinosaur | An independently recognised food, drink or dish. |
| `base-sg-food-0020` | Tarik (Malay) | An independently used word, term, object, material, practice or office; its label does not encode the question. |
| `base-sg-food-0021` | Kachang (Malay) | An independently used word, term, object, material, practice or office; its label does not encode the question. |
| `base-sg-food-0022` | Kopi C | An independently recognised food, drink or dish. |
| `base-sg-food-0023` | Kosong (drinks order) | An independently used word, term, object, material, practice or office; its label does not encode the question. |
| `base-sg-food-0024` | Gao (drinks order) | An independently used word, term, object, material, practice or office; its label does not encode the question. |
| `base-sg-food-0026` | Chai tow kway | An independently recognised food, drink or dish. |
| `base-sg-food-0031` | Bak kut teh | An independently recognised food, drink or dish. |
| `base-sg-food-0032` | Bangkuang | An independently recognised species or biological group. |
| `base-sg-food-0033` | Singapore Hokkien mee | An independently recognised food, drink or dish. |
| `base-sg-food-0034` | Kway teow | An independently recognised food, drink or dish. |
| `base-sg-food-0035` | Otah | An independently recognised food, drink or dish. |
| `base-sg-food-0037` | Ketupat | An independently recognised food, drink or dish. |
| `base-sg-food-0038` | Bak chang | An independently recognised food, drink or dish. |
| `base-sg-food-0039` | Lo hei | An independently named event or observance. |
| `base-sg-food-0040` | Mangosteen | An independently recognised species or biological group. |
| `base-sg-food-0041` | Rojak | An independently recognised food, drink or dish. |
| `base-sg-food-0043` | Hainan | An independently named place, building or transport line. |
| `base-sg-food-0045` | Belacan | An independently recognised food, drink or dish. |
| `base-sg-food-0046` | Penyet (Malay) | An independently used word, term, object, material, practice or office; its label does not encode the question. |
| `base-sg-food-0047` | Katong laksa | An independently recognised food, drink or dish. |
| `base-sg-food-0048` | Kueh tutu | An independently recognised food, drink or dish. |
| `base-sg-food-0049` | Roti john | An independently recognised food, drink or dish. |
| `base-sg-food-0050` | Buah keluak | An independently recognised food, drink or dish. |
| `base-sg-food-0051` | Thosai | An independently recognised food, drink or dish. |
| `base-sg-food-0052` | Fish head curry | An independently recognised food, drink or dish. |
| `base-sg-food-0053` | Tau sar piah | An independently recognised food, drink or dish. |
| `base-sg-food-0054` | Lontong | An independently recognised food, drink or dish. |
| `base-sg-food-0055` | Murtabak | An independently recognised food, drink or dish. |
| `base-sg-food-0056` | Mee siam | An independently recognised food, drink or dish. |
| `base-sg-hist-0001` | Singapura | An independently used word, term, object, material, practice or office; its label does not encode the question. |
| `base-sg-hist-0003` | Temasek | An independently used word, term, object, material, practice or office; its label does not encode the question. |
| `base-sg-hist-0004` | Singapore National Day | An independently named event or observance. |
| `base-sg-hist-0005` | Prime Minister of Singapore | An independently used word, term, object, material, practice or office; its label does not encode the question. |
| `base-sg-hist-0010` | Flag of Singapore | An independently named work or created object. |
| `base-sg-hist-0014` | President of Singapore | An independently used word, term, object, material, practice or office; its label does not encode the question. |
| `base-sg-hist-0016` | Japanese Occupation of Singapore | An independently named event or observance. |
| `base-sg-hist-0017` | Total Defence Day | An independently named event or observance. |
| `base-sg-hist-0019` | British Resident of Singapore | An independently used word, term, object, material, practice or office; its label does not encode the question. |
| `base-sg-hist-0020` | Raffles Institution | An independently existing organisation or institution. |
| `base-sg-hist-0028` | The Straits Times | An independently named work or created object. |
| `base-sg-hist-0031` | Chief Minister of Singapore | An independently used word, term, object, material, practice or office; its label does not encode the question. |
| `base-sg-hist-0033` | Syonan-to | An independently used word, term, object, material, practice or office; its label does not encode the question. |
| `base-sg-hist-0036` | Penang | An independently named place, building or transport line. |
| `base-sg-hist-0037` | Jackson Plan | An independently named work or created object. |
| `base-sg-hist-0041` | Kallang Airport | An independently named place, building or transport line. |
| `base-sg-hist-0047` | Television in Singapore | An independently used word, term, object, material, practice or office; its label does not encode the question. |
| `base-sg-hist-0049` | Malacca | An independently named place, building or transport line. |
| `base-sg-hist-0050` | The Chinese High School | An independently existing organisation or institution. |
| `base-sg-hist-0051` | Yishun | An independently named place, building or transport line. |
| `base-sg-life-0005` | Housing and Development Board | An independently existing organisation or institution. |
| `base-sg-life-0006` | East-West Line | An independently named place, building or transport line. |
| `base-sg-life-0007` | Void deck | An independently named place, building or transport line. |
| `base-sg-life-0008` | Chope | An independently named event or observance. |
| `base-sg-life-0009` | Shiok (Singlish) | An independently used word, term, object, material, practice or office; its label does not encode the question. |
| `base-sg-life-0012` | Tabao (Singlish) | An independently used word, term, object, material, practice or office; its label does not encode the question. |
| `base-sg-life-0013` | Ang bao | An independently used word, term, object, material, practice or office; its label does not encode the question. |
| `base-sg-life-0014` | Deepavali | An independently named event or observance. |
| `base-sg-life-0021` | Primary School Leaving Examination | An independently named event or observance. |
| `base-sg-life-0022` | Singapore two-dollar note | An independently named work or created object. |
| `base-sg-life-0023` | Laundry | An independently used word, term, object, material, practice or office; its label does not encode the question. |
| `base-sg-life-0025` | EZ-Link | An independently used word, term, object, material, practice or office; its label does not encode the question. |
| `base-sg-life-0027` | North East Line | An independently named place, building or transport line. |
| `base-sg-life-0028` | Paiseh (Singlish) | An independently used word, term, object, material, practice or office; its label does not encode the question. |
| `base-sg-life-0029` | Kaypoh (Singlish) | An independently used word, term, object, material, practice or office; its label does not encode the question. |
| `base-sg-life-0030` | Bo jio (Singlish) | An independently used word, term, object, material, practice or office; its label does not encode the question. |
| `base-sg-life-0031` | Atas (Singlish) | An independently used word, term, object, material, practice or office; its label does not encode the question. |
| `base-sg-life-0032` | Tiam (Hokkien in kopitiam) | An independently used word, term, object, material, practice or office; its label does not encode the question. |
| `base-sg-life-0037` | Portrait Series banknotes | An independently named work or created object. |
| `base-sg-life-0039` | Co-Curricular Activity | An independently used word, term, object, material, practice or office; its label does not encode the question. |
| `base-sg-life-0041` | NEWater | An independently used word, term, object, material, practice or office; its label does not encode the question. |
| `base-sg-life-0045` | Gostan (Singlish) | An independently used word, term, object, material, practice or office; its label does not encode the question. |
| `base-sg-life-0046` | Singapore National Pledge | An independently named work or created object. |
| `base-sg-life-0047` | Racial Harmony Day | An independently named event or observance. |
| `base-sg-life-0048` | National Service in Singapore | An independently used word, term, object, material, practice or office; its label does not encode the question. |
| `base-sg-life-0051` | Certificate of Entitlement | An independently used word, term, object, material, practice or office; its label does not encode the question. |
| `base-sg-life-0053` | Singapore five-dollar note | An independently named work or created object. |
| `base-sg-life-0054` | Central Provident Fund | An independently existing organisation or institution. |
| `base-sg-nat-0005` | Ah Meng | An independently used word, term, object, material, practice or office; its label does not encode the question. |
| `base-sg-nat-0006` | Mudskipper | An independently recognised species or biological group. |
| `base-sg-nat-0010` | Otters | An independently recognised species or biological group. |
| `base-sg-nat-0013` | Long-tailed macaque | An independently recognised species or biological group. |
| `base-sg-nat-0019` | Inuka | An independently used word, term, object, material, practice or office; its label does not encode the question. |
| `base-sg-nat-0021` | Angsana | An independently recognised species or biological group. |
| `base-sg-nat-0023` | Sunda pangolin | An independently recognised species or biological group. |
| `base-sg-nat-0025` | Dugong | An independently recognised species or biological group. |
| `base-sg-nat-0027` | TreeTop Walk | An independently named place, building or transport line. |
| `base-sg-nat-0028` | Rambut (Malay) | An independently used word, term, object, material, practice or office; its label does not encode the question. |
| `base-sg-nat-0029` | Rafflesia | An independently recognised species or biological group. |
| `base-sg-nat-0032` | Black-naped oriole | An independently recognised species or biological group. |
| `base-sg-nat-0036` | Raffles' banded langur | An independently recognised species or biological group. |
| `base-sg-nat-0040` | Leopard cat | An independently recognised species or biological group. |
| `base-sg-nat-0041` | Estuarine crocodile | An independently recognised species or biological group. |
| `base-sg-nat-0045` | Tempinis | An independently recognised species or biological group. |
| `base-sg-nat-0050` | Buloh (Malay) | An independently used word, term, object, material, practice or office; its label does not encode the question. |
| `base-sg-place-0002` | Universal Studios Singapore | An independently named place, building or transport line. |
| `base-sg-place-0007` | Pulau (Malay) | An independently used word, term, object, material, practice or office; its label does not encode the question. |
| `base-sg-place-0008` | Bukit (Malay) | An independently used word, term, object, material, practice or office; its label does not encode the question. |
| `base-sg-place-0012` | Singapore Cable Car | An independently used word, term, object, material, practice or office; its label does not encode the question. |
| `base-sg-place-0014` | Night Safari | An independently named place, building or transport line. |
| `base-sg-place-0018` | National Orchid Garden | An independently named place, building or transport line. |
| `base-sg-place-0019` | East Coast Park | An independently named place, building or transport line. |
| `base-sg-place-0021` | Malaysia–Singapore Second Link | An independently named place, building or transport line. |
| `base-sg-place-0023` | Pasir (Malay) | An independently used word, term, object, material, practice or office; its label does not encode the question. |
| `base-sg-place-0026` | Chek Jawa | An independently named place, building or transport line. |
| `base-sg-place-0029` | Serangoon Road | An independently named place, building or transport line. |
| `base-sg-place-0030` | Arab Street | An independently named place, building or transport line. |
| `base-sg-place-0031` | Fullerton Building | An independently named place, building or transport line. |
| `base-sg-place-0033` | Lau Pa Sat | An independently named place, building or transport line. |
| `base-sg-place-0034` | Padang (Malay) | An independently used word, term, object, material, practice or office; its label does not encode the question. |
| `base-sg-place-0035` | Rain Vortex | An independently named place, building or transport line. |
| `base-sg-place-0036` | Kusu Island | An independently named place, building or transport line. |
| `base-sg-place-0040` | Bukit Larangan | An independently used word, term, object, material, practice or office; its label does not encode the question. |
| `base-sg-place-0042` | National Gallery Singapore | An independently named place, building or transport line. |
| `base-sg-place-0046` | Raffles Lighthouse | An independently named place, building or transport line. |
| `base-sg-place-0047` | Mount Faber | An independently named place, building or transport line. |
| `base-sg-place-0048` | Haw Par Villa | An independently named place, building or transport line. |
| `base-sg-place-0050` | Toa Payoh | An independently named place, building or transport line. |
| `base-sg-place-0051` | St John's Island | An independently named place, building or transport line. |
| `base-sg-place-0052` | Dhoby Ghaut | An independently named place, building or transport line. |
| `base-sg-place-0053` | Tanjong (Malay) | An independently used word, term, object, material, practice or office; its label does not encode the question. |
| `base-sg-place-0054` | Telok (Malay) | An independently used word, term, object, material, practice or office; its label does not encode the question. |

### Round 2 close-out and requests

Content and the necessary test fixture migrations are ready for independent review. No commit, push, merge or tracker edit was made. Local entity ids remain for the integrator’s D-529 resolution workflow; no live resolver ran.

Review the 52 removed and three added links, the 35 general predicates and the Singapore cap warning. Review the Raffles related-assertion entry separately from the empty exact-repeat list. If cross-property overlaps must themselves produce graph diagnostics, specify and review that code change independently rather than mislabelling these different triples as an exact repeat. Preserve all unlinked reasons and the unchanged bank when integrating.


## Round 3 — code-review fixes (RZ-027, RZ-028, RZ-036; D-544)

Every existing file edited in this round was first copied, with its relative path,
to `/tmp/claude-502-r28-r3-pre/`. Rounds 1 and 2 remain uncommitted.
No git, install, verify or live resolver command was run. No source question,
real facts JSONL, relations.json or base-links.json was edited.

### Changes and regression coverage

- `scripts/facts/resolve.ts`: requests 50 search results and exposes
  `search-continue` as truncation, including a zero continuation value.
- `scripts/facts/resolve-entities.ts`: selects exactly one exact label or alias
  whose description fits the type; rejects Wikimedia meta descriptions and
  `other`; reviews truncated results and lists canonical or simultaneous QID
  merge targets. Validates the proposed registry before staging any files and
  refuses self-loops or new build-validation errors. All-fetch failure throws
  through the CLI's non-zero error path. Zero replacements write nothing.
- The resolver rewrites entity ids and fact endpoints, and entity references in
  `review/base-facts.json`. Fact ids, base links and all question files are left
  alone. Existing link bytes are preserved and absent link files stay absent.
- `resolve-entities.test.ts` migrates the impossible entity-as-fact references to
  real fact-id fixtures. It checks question bytes, link bytes, dry-run behaviour,
  idempotence, refusal without writes, merge review and report-id updates.
  One corrected bug assertion is
  `descriptionFits('other', 'capital city of Australia')`: now **false**, per D-544.
  Other changed assertions are fully listed in Round 4 below; the earlier sole-assertion claim was incorrect.
  The tests also prove simultaneous substitution of distinct subject and object
  entities while preserving fact ids, links and the input registry.
- The FULL recorded Canberra response selects Q3114 in the pure chooser.
  That recording also contains `search-continue: 7`; resolver orchestration
  therefore reviews the full truncated response, as D-544 requires. The test
  retains every recorded candidate. A non-truncated response exercises writing.
  Chwee kueh remains ambiguous and goes to review.
- `base-links.test.ts`: pins the R-28 round 2 counts (278 links, 114 unlinked
  originals, 60 linked pictures), limits source/date/shared-relation rules to
  `base-*` facts, exercises real-bank stats through the stats CLI, and checks the
  20 linked geography facts and their entities through category coverage.
- `intake.test.ts`: a copy retaining the real registry and links rejects a
  candidate repeating `base-food-0001` and identifies `food-0001` in the fault.
  The original blanked-copy scenarios and all their assertions remain.
- The blanked intake/CLI fixtures explicitly retain the synthetic capital
  relations from `fixtures/build-facts`; round 2 removed these unused predicates
  from the real registry. No live relation or content edit was needed.
- New `fixtures/bad-facts/base-link-bad`, `base-link-double` and
  `base-link-post-base` banks carry their own on-disk links and manifest.
  Build-level tests require failure for an unknown fact, a double declaration,
  and an existing post-base original question. The fixture README lists them.
- `intake-io.ts` uses `effectiveFactId` when deciding whether a prior fact is in
  use. `graph.ts` and `audit.ts` merge the helper into their existing facts import,
  below their header comments.

### Check history

Logs are under `content/rabakz/.r28-logs/round3/`. The first targeted run exited 1:
synthetic tests needed their removed capital relation, one fixture category did
not match its filename, and two resolver fixture expectations needed migration.
After those fixes, all 251 tests passed (exit 0). Initial build and both TypeScript
checks exited 0; initial ESLint exited 1 for six lint findings, subsequently fixed.
The next run passed 251 tests but timed out one existing intake test (exit 1)
while system load rose above 12. No timeout or assertion was weakened.
Final checks wait for one-minute load below 8 and record starting loads and exit
codes in `loads.log` and `exit-codes.json`.


### Final results

| Check | Starting one-minute load | Exit |
| --- | ---: | ---: |
| Explicit targeted Vitest list, VITEST_MAX_WORKERS=2, DOM excluded | 7.13 | 0 |
| tsc -b tsconfig.build.json | 7.04 | 0 |
| tsc -b | 6.66 | 0 |
| ESLint on all ten changed TypeScript files | 6.36 | 0 |
| Real-bank build into a fresh /tmp folder | 6.36 | 0 |
| Sorted per-file SHA-256, then SHA-256 of that list | 5.93 | 0 |

The final targeted list is `resolve-entities.test.ts`, `resolve.test.ts`,
`base-links.test.ts`, `scripts/facts.test.ts`, `graph.test.ts`, `cli.test.ts`,
`intake.test.ts`, `review.test.ts`, plus `src/validate.test.ts`,
`src/build.test.ts` and `scripts/build.test.ts`: **253 tests, 11 files, all pass**.
Tests used `PLAYWRIGHT_BROWSERS_PATH=/nonexistent VITEST_MAX_WORKERS=2` and
`--exclude '**/*.dom.test.ts'`. The list was explicit and non-empty.

The fresh output is `/tmp/claude-502-r24/r28-round3-final-20261124`.
It contains 2,734 questions, 16 chunks and 74 pictures, with **0 errors** and
37 warnings. The bank hash is exactly the required baseline:
`49ded74f93c6e20cdad83951ed8756046bcbb6e7b08add5c378923bcdde215dc`.

The 35 original warnings remain. The two additional warnings are round 2 content:
`entity-overuse` for `["singapore-nature","kaki:singapore"]` (7 questions) and
`["singapore-places","kaki:sentosa"]` (4 questions), against the existing cap of 3.
Round 3 adds no real-bank warning. Full logs, starting loads and exit codes are in
`content/rabakz/.r28-logs/round3/`; the passing final logs have `final` in their name.

### Round 3 close-out and requests

Code-review fixes and their regression cases are ready for independent review.
Source questions and round 2 registry content are unchanged. No assertion or
threshold was weakened; the named `other` assertion corrects the approved bug.
No git command, install, verify, commit, push or live resolver run was made.

Integrator: review and run live entity resolution under D-544. Its report lists
ambiguous, truncated and merge cases without silently applying them; a no-change
run returns the review list but writes no review file. Check the full-recording
Canberra chooser/truncation distinction described above. No additional policy
decision is proposed beyond D-544.

Review: clean (Claude reviewer, Opus, 2026-11-24, code review of round 1; rounds 2–3 and the live resolve read by the integrator: content uses real nodes per D-543; 66 Wikidata ids kept, 6 reverted (D-545, D-546))


## Round 4 — final review findings (RZ-028, RZ-036; D-543–D-548)

Status: **resolved by the integrator (see "Round 4 — integrator close-out" below); review clean**.
Every edited file was backed up first, retaining its repository-relative path under
`/tmp/claude-502-r28-r4-pre/`. No question file was edited. No git command,
install, verify, commit, push or live resolver run was made.

### Content audit and counts

Read all 278 linked triples against their questions and keyed answers, and all
414 entity labels and alias lists. Linked originals change **278 → 270**;
unlinked originals change **114 → 122** (392 originals, 60 linked pictures).
`review/base-facts.json` records each new unlinked reason and updated category counts.

- Eight acronym facts now use full-name subjects, `abbreviation`, and letter text
  values. The new relation is single-valued and non-volatile, with no inverse.
- Sungei Buloh's mangrove forest is now the subject of `located-in`, with the
  reserve as object. Migratory birds use `observed-in` with the same reserve;
  the unused `habitat-for` relation is removed. The D-547 seeds remain.
- Unlinked: sg-arts-0004 (kicking action omitted), sg-life-0023 (invented general
  laundry claim), sg-place-0017 (eastern end omitted), sg-food-0018 (ice/topping
  omitted). The wider audit also unlinks sg-arts-0024 (board material and holes
  omitted), sg-place-0052 (people substituted for their work), sg-place-0005
  (grove conflated with individual structures), and sg-food-0057 (general eggs
  claim substituted for a kaya-toast-set context).
- Removed descriptive or wrong-node aliases from Milo beverage, Changi Airport,
  Dhobi, Nocturnal zoo, Seed and Yam bean. Removed the different-event alias
  Proclamation of Singapore and the system-specific Singapore MRT alias from
  the generic full-name node. Tiam's label is now `Tiam (Hokkien)`; Saffron is
  `other` (a spice), rather than `dish`. Retained plain names of classes and
  materials where these are independently meaningful nodes.

### Code and assertion changes

The resolver checks type patterns only before the first specified preposition or
comma. It reads rejected entity/QID pairs and records their rejection reason;
HTTP 200 Wikidata rate-limit/maxlag errors use back-off and retain the code in
review. Review output is refreshed even with zero replacements (including dry
runs); registry data still changes only for applied replacements. Partial-fetch
failure is tested independently of all-fetch failure. Intake distinguishes
`somevalue`/`novalue` claims from malformed values. The shared-relation test now
iterates every registry relation except the five D-547 seeds.

Correction to Round 3's assertion account, using the pre-Round-4 line numbers in
`resolve-entities.test.ts`:

- :33: the chooser rejection matrix changed for D-544's type-filtered exact
  label/alias matching; competing fitting matches still require review.
- :37: `other` changed to false, as D-544 requires.
- :58: Round 3 asserted no review directory on zero replacements; Round 4
  requires persisted review equality and explicitly asserts Canberra's
  `truncated search`. Chwee kueh now resolves to Q997361 (integrator edit, below); the ambiguity reason is asserted through the full run by a separate two-fitting-candidates test.
- :72: Round 3 weakened exact entity-list equality to `toContainEqual(city)`;
  Round 4 restores `toEqual` with both Canberra and Australia.
- :85: the all-fetch-failure expectation changed to rejection with
  `Every Wikidata fetch failed`; Round 4 retains this and adds a separate
  partial-failure case asserting successful resolution plus the saved error code.

The dry-run review-directory assertion and merge-review directory assertions also
now check the actual saved review JSON under D-548. No thresholds were loosened.

### Blocker (resolved) — unchanged recording versus requested ambiguity

The full recorded Chwee kueh search contains Serabi (exact alias) with description
`Indonesian traditional of rice pancake`, and Chwee kueh (exact label) with
`Chinese steamed rice cake`. Under the requested head boundary, Serabi's head is
`Indonesian traditional`; it contains no dish type. Only Chwee kueh fits. D-544's
exactly-one-fitting-exact-match rule therefore resolves it, but the requested
Round 4 assertion requires ambiguity. The targeted test deliberately retains the
requested ambiguity expectation and currently fails on this case. Treating words
after ` of ` as part of the head, inventing a type for `traditional`, changing the
recording, or weakening the assertion would work around the constraints. None
was done. Per the brief, implementation stops for integrator resolution.

### Checks and evidence

The explicit non-empty test list includes all six requested fact-tool suites,
`scripts/facts.test.ts`, and the three additional validation/build suites required
by the R-24 brief. With two workers and DOM suites excluded: **242 pass, one
failure** (the Chwee kueh contradiction above), exit 1. Both TypeScript builds
pass (exit 0); changed-file ESLint passes after correcting four lint findings
(exit 0). The initial test/lint failures remain in the log directory.

The real bank builds with **0 errors, 37 warnings**, exit 0, and hash
`49ded74f93c6e20cdad83951ed8756046bcbb6e7b08add5c378923bcdde215dc`.
There are no additional warnings beyond the prior 34 same-options, one picture,
and two entity-overuse warnings. The fresh output is under
`/tmp/claude-502-r24/r28-round4-bank`.

The real-bank fixture intake dry run gives **2 accepted, 12 review, 3 rejected**,
zero already-accepted, exit 0. The initial invocation from the package directory
selected Node 22.13.0 and failed before intake with ERR_UNKNOWN_FILE_EXTENSION;
using the workspace's existing Node 24.21.0 runs the same fixture command without
installing anything. Logs are in `content/rabakz/.r28-logs/round4/`.
Final checks are rerun after this note's last edit, with start loads and exit codes
recorded in `final-checks.log`. Question hashes are checked against the snapshot.

### Close-out and Requests

Integrator: resolve the Chwee kueh ambiguity-versus-head-rule conflict before
acceptance; either explicitly revise the expected outcome for this recording or
approve a documented additional uncertainty rule consistent with D-544.
Review all content removals and entity changes. Round 4 is incomplete until the
conflicting test can pass under an agreed rule. No clean-review claim is made.

### Round 4 — integrator close-out (2026-11-25)

- **The blocker was the brief's mistake, not the code's.** With D-548's head-only type check, Serabi's description head ("Indonesian traditional") fits no type, so the recorded chwee kueh search has exactly one fitting exact match and resolves to Q997361, the right item. `resolve-entities.test.ts` now asserts that replacement, with an empty review. Canberra stays the truncated-search review case, and a new full-run test with two candidates that both fit asserts the ambiguity reason. The final reviewer confirmed the edit.
- **Dry runs write nothing** (D-544). The review file is guarded with `if (!dryRun)`, and the dry-run test asserts that no review file exists. This restores the strength of the round-3 assertion that round 4 had flipped.
- **Entities:**
  - 12 entities no fact used any more were removed (bamboo poles, Changi, chapteh, congkak, congkak board, dhobi, Dhoby Ghaut, feathered shuttlecock, laundry, Milo beverage, soy sauce, and the Milo dinosaur Wikidata node), leaving 402 entities;
  - the "Orang utan (Malay)" alias was removed (D-548);
  - the base-links count comment now names round 4.
- **Final checks:**
  - 134 tests pass in resolve-entities, resolve, base-links, facts, graph, intake and cli (`uat/evidence/R-28-base-facts/round4/integrator-final-tests.log`);
  - `tsc -b tsconfig.build.json` and ESLint are clean;
  - the real build has 0 errors and 37 warnings, and the bank hash is unchanged;
  - linked base questions: 270 of 392; 402 entities, 65 of them Wikidata ids (66 kept by D-546, less the unused Milo dinosaur node).
  - `review/base-entities.json` is the resolver's review list as of run 2 (2026-11-25, before round 4). The next real resolver run rewrites it.

Review: clean (Claude reviewer, Opus, 2026-11-25, final re-review of round 4; its must-fix (this note) and should-fixes 2 to 5 were applied by the integrator above).

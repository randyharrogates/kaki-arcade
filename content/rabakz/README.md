# @kaki/content-rabakz

The Rabakz question bank: source files, the validator and build script, and the loader a match
uses. Design notes and how the limits were derived: `docs/slices/R-10-question-schema.md`.

## Adding questions

One file per category in `src/questions/<category>.json`. The file name is the category id.

```json
{
  "category": "geography",
  "title": "Geography",
  "questions": [
    {
      "id": "geo-0001",
      "type": "multiple-choice",
      "prompt": "What is the capital city of Australia?",
      "options": ["Sydney", "Canberra", "Melbourne", "Perth"],
      "answer": "Canberra",
      "difficulty": "easy",
      "region": "general",
      "source": { "kind": "original", "note": "Where the fact can be checked." }
    }
  ]
}
```

- `type`: `multiple-choice` (4 options), `true-false` (options exactly `["True", "False"]`) or
  `picture` (4 options and a `picture`).
- `answer` is the exact text of the one correct option.
- `difficulty`: `easy`, `medium`, `hard`. `region`: `general`, `singapore`.
- `id` is stable and unique across the bank; never reuse or change one that has shipped.
- `source`: `{ "kind": "original", "note": "…" }` for a question written here, or
  `{ "kind": "dataset", "dataset": "…", "licence": "…", "url": "https://…" }`. A file may give a
  `defaultSource` once, beside `title`, instead of repeating it on every question. A dataset
  source may carry a `notice` (12 to 240 characters): what its licence makes us say beside the
  credit. It is copied into the `credits` of `index.json` for the credits page.
- `picture`: `{ "file", "alt", "credit", "licence", "sourceUrl" }`. The file goes in `pictures/`:
  a real JPEG, PNG or WebP of at most 150,000 bytes, with a lower-case hyphenated name. Licence
  is written `Public domain`, `CC0 1.0`, `CC BY 4.0` or `CC BY-SA 4.0` (versions 1.0, 2.0, 2.5,
  3.0, 4.0). The alt text, the credit and the file name must not contain the answer.
- Limits: prompt 8 to 120 characters with no unbroken word over 30; option at most 40 with no
  unbroken word over 15; title 24. An emoji counts as two characters.
- Text is plain English text: Latin (and Greek) letters only, ordinary spaces, one line. No
  HTML entities (`&amp;`, `&#39;`; "AT&T" and "R&B" are fine), no `<` directly before a letter,
  no joined emoji.
- The same prompt with the same options twice is an error. The same prompt with different
  options is allowed.
- `blocklist.txt` holds the all-ages word list, one term per line.

### Option order

Write the options in any order. This package stores them in source order and never shuffles
them. The game rules (R-01) shuffle the four options of a multiple-choice or picture question
with the match seed; a true-or-false question always shows True, then False. So where the
correct option sits in a four-option source question does not matter, but the balance of True
and False answers does: the build warns when one of them is 70% or more of 20 or more
true-or-false questions, and `stats` prints both balances.

## Commands

| Command | Does |
|---|---|
| `pnpm --filter @kaki/content-rabakz build` | Validates everything and writes `generated/`: one chunk per category (`<category>.<hash>.json`), `index.json`, and `pictures/` in use. Fails, writing nothing, on any error. |
| `… build -- --strict` | Also fails on warnings. |
| `… build -- --out <folder>` | Writes elsewhere. The folder must be new, empty, or an earlier build's output; only that build's own files (`<category>.<hash>.json`, `index.json`, `pictures/<picture>`) are replaced, and a `pictures` entry that is a link is refused. `--sources`, `--pictures` and `--blocklist` point the build at another bank (see `fixtures/bad-bank/`). |
| `pnpm --filter @kaki/content-rabakz stats` | Counts against the launch sizes of RZ-024, answer balance and picture sizes. `-- --check` exits 1 while short. |

`generated/` is git-ignored. `pnpm test` validates the bank on every `pnpm verify`.

## Fetching picture candidates (R-13)

Run `node --import ./content/rabakz/scripts/register.ts content/rabakz/scripts/fetch-pictures.ts
--out /tmp/photo-review --candidates 3 --only pic-0002,pic-0076` from the repository root
(on one line). Use a fresh staging folder. `--candidates N` accepts a positive integer and
saves up to N distinct Commons files per spec, numbered `view-0002-1.jpg`, `-2.jpg`, etc.
The default is one candidate with the unnumbered spec filename. Every saved candidate is
listed separately in `fetch-report.json`; repeated results across searches are skipped.
Technical acceptance checks format, licence and size; a person must still review identity,
clarity, readable answer text and attribution. Searches are unverified suggestions.
`--dry-run` prints searches without network access or writes.

Every built picture adds its author (`dataset`), licence, Commons page (`url`) and filename
(`notice`) to `generated/index.json` credits. ShareAlike pictures also carry a notice that
the resized photograph is offered under the same licence. Original identification questions
keep their original source notes; the photograph's licence applies to the photograph.

## Using the bank in a game

```ts
import {
  checkChunks, chunksNeeded, picturesMissing, poolSize, selectQuestions, toPublicQuestion,
} from '@kaki/content-rabakz';
```

1. Fetch `index.json`. `poolSize(index, settings)` tells a setup screen whether a length can be
   played: a length it allows never fails later.
2. Fetch the files of `chunksNeeded(index, settings)`. For each, pass the parsed JSON **and the
   SHA-256 of the fetched bytes in lower-case hex** (`crypto.subtle.digest`); `checkChunks` says
   when all are loaded and match the index.
3. `selectQuestions({ index, settings, chunks, random, recentlyUsed })` returns the match's
   questions and its `pictures`. Load every picture (`picturesMissing` empty) before the first
   question. Nothing is fetched after that (RZ-020).

**A `Question` holds its answer (`correct`). It stays in the host's simulation.** Only
`toPublicQuestion(question)` — a `PublicQuestion`: the same without `correct`, and with only
the picture's `file`, `alt` and `credit` (a source address usually names the subject) — may be
put in a public view or sent to a phone before the reveal.

Build-time tools (validator, builder, stats) are exported from `@kaki/content-rabakz/tools`.

## The Open Trivia Database import (R-11)

The general-knowledge questions (ids starting `otdb-`) come from the
[Open Trivia Database](https://opentdb.com), licensed CC BY-SA 4.0. They are adapted (selected,
screened for an all-ages audience, regrouped into our categories and tidied), and the adapted
questions are offered under the same licence: see `CREDITS.md`. Do not edit an `otdb-` question
by hand; the next import would undo it. Use the hand lists below and run the import.

| Command | Does |
|---|---|
| `pnpm --filter @kaki/content-rabakz import:otdb` | Downloads every verified multiple-choice question into `.otdb-cache/` (git-ignored, resumable), then rewrites the `otdb-` questions in `src/questions/<category>.json`. Hand-written questions in those files are kept. Files named `singapore-*.json` are never read or written. |
| `… import:otdb -- --offline` | Uses the cache as it is: for changing a filter or a hand list without downloading again. |
| `… -- --dry-run` | Writes no question file. |
| `… -- --report <file> --sample <file> [--seed <n>]` | Writes the import report (fetched, dropped per rule, kept per category and difficulty, spelling fixes, hand lists) and a seeded read-through sample of 60. |

The download takes 20 to 30 minutes: one request every 5.5 seconds (the API allows one per 5
seconds), about 100 pages of 50, and some short requests at the end of each category, because
the API's counts include true-or-false questions that are not asked for. A stopped download
carries on where it left off. **To download afresh, delete `.otdb-cache/`**; the cache is never
refreshed on its own. A cache made before D-049 may hold true-or-false questions; they are
dropped.

If the API cannot be reached, or the download is incomplete, the import stops and writes
nothing. It never makes a question up.

What the import drops, in order (`scripts/otdb-map.ts`):

1. Anything that is not a four-option multiple-choice question of a known difficulty.
   Rabakz has no true-or-false questions (D-049): the import asks for `type=multiple` only.
2. What the screen in `scripts/otdb-screen.ts` rejects: one dataset category left out whole,
   alcohol, tobacco, drugs, violence, adult themes, titles made for adults, wording that dates
   ("currently", "as of 2016"), records and counts that change ("has the most", "is the only",
   "owned by"), internet fads, questions that need a sound or a picture, options that depend on
   their order ("All of the above"), and misspellings with no safe fix.
3. What the validator rejects, `blocklist.txt` included. The rules are not loosened to fit.
4. A correct option given away by its length (the validator's `length-giveaway` warning).
5. Ids listed in `otdb-removed.txt`.
6. Duplicates, near-duplicates (the same answer and mostly the same words) and the reverse of
   a question already kept.
7. Questions over their category's cap (`CATEGORY_CAPS`). General knowledge, geography,
   history and science and nature keep everything that passes; every other category keeps at
   most 240, a third from each difficulty where it has them. Games, comics and anime are one
   category under one cap, which takes easy and medium questions and the best-known names
   first. In sport, questions only a follower of the North American leagues could answer are
   at most a tenth of the category. These are audience choices for a family room in Singapore,
   set at the review of R-11; the constants carry the reasoning.

Misspellings with one clear fix are corrected (`SPELLING_FIXES`), after the id is made, and every
fix is listed in the import report.

Two lists are kept by hand. Each line is an id, a reason, and after ` ## ` the question's
prompt, so the question can be found again if the dataset edits it and its id changes.

| File | Holds |
|---|---|
| `otdb-removed.txt` | Questions a person read and took out: wrong, likely to date, ambiguous, unsuitable, given away, or unanswerable outside one country. Only what no pattern can catch; a fault that is a pattern belongs in the screen. |
| `otdb-allowed.txt` | Questions a person read and cleared, which the word screen would otherwise drop (the god of wine, the alcohol functional group). The validator and every later rule still apply. |

The import **stops and writes nothing** if an id in either list is not in the download, and it
names removal entries that an earlier rule already covers.

`blocklist.txt` fails the build for the whole bank, so it holds only words that are wrong in any
question. Judgements that depend on the dataset live in the screen.

Dataset categories map to ours as listed in `CATEGORY_MAP` (`scripts/otdb-map.ts`).

## Fact registry

`facts/types.json` controls entity types; `relations.json` declares each relation's inverse,
object type, Wikidata property, volatility and `manyValued` flag. `entities.jsonl` holds
`{id, label, aliases, type}` nodes (`wd:Q…` or `kaki:…`); `facts.jsonl` holds edges
`{id, s, p, o, sources, checkedAt, asOf?, recheckBy?, verdicts?}`. An object is `{entity}` or
`{value, kind}` (`year`, `number`, `text`). A source records `url`, `quote`, `tier`, `fetchedAt`
and the fetched text's `sha256`. The build reads no clock and makes no network requests.

`sources.json` approves HTTPS registrable domains, optionally scoped by `pathPrefix`.
Agency pages use `*.gov.sg`; official bodies and universities are explicitly listed and can
be extended by review. Specific rules take precedence over wildcard rules. Tier 1 suffices;
tier 2 needs another approved source from a different organisation. Claimed tiers must
match the approved list. Source dates are calendar dates (`YYYY-MM-DD`); volatile facts need
ordered `asOf` and `recheckBy` dates. No build-time judgement of whether a quote supports a
claim is attempted: that belongs to intake.

Source questions may carry `factId`, `variantOf` (another question testing the same fact or
its inverse) and `authoring: {batch, writer}`. These fields never enter generated questions,
chunks or the index; `BANK_FORMAT` remains 1. The registry is build-only and is outside the
runtime import graph.

RZ-036 / D-502 protect the base bank through `facts/base-manifest.json`: sorted ids, count and
SHA-256 of ids joined by `"\n"` with no final newline. To generate it from the current source
files, run `node --import ./content/rabakz/scripts/register.ts
content/rabakz/scripts/base-manifest.ts` from the repository root (on one line). It refuses an
existing file unless `--force` is explicit. The real manifest's 2,734 ids and digest are pinned
in a test: regenerating it is not approval to change the trusted base.

The build checks the following codes (also exercised by `pnpm test`):

- Errors: `base-missing`, `base-manifest-bad`, `fact-missing`, `fact-unknown`,
  `fact-variant-bad`, `entity-unknown`, `relation-unknown`, `fact-unsourced`, `fact-tier`,
  `fact-volatile`.
- `fact-repeat` and `fact-conflict`: errors if a new question is involved; warnings if every
  question involved is base. Conflicts are skipped for `manyValued` relations.
- Warnings: `entity-overuse` (more than three questions per entity per category), `fact-orphan`.

A base question is one whose id is in the manifest. It needs no `factId`; a new `original`
question does. A base fact has at least one referring question and **all** its referring
questions are base. It is entirely exempt from `fact-unsourced`, `fact-tier` and `fact-volatile`. An unused fact has no base exemption. Base ids must remain present.

`build -- --facts <folder>` selects another registry and manifest; the default is this
package's `facts/`. Fixture banks supply their own registry. Every disk build enforces these
checks, including stats and Vite's bank build. Callers validating standalone
source snippets use `buildSnippet`; `BuildInput.facts` is required for whole-bank callers.

D-506/D-507 additions:

| Code | Level | Rule |
|---|---|---|
| `dataset-unknown` | error | A post-base dataset question must name an approved dataset and carry its id prefix. |
| `fact-object-type` | error | The object entity type or value kind must match the relation's objectType. |
| `fact-id-bad` | error | The fact id must match SLUG_PATTERN. |

`datasets.json` contains approved dataset names and id prefixes. Source entries carry an
`org`; two tier-2 sources must represent different organisations (both BBC domains count
as one). Base facts are entirely exempt from source, tier and volatile-date checks.
Conflicts check each relation and its inverse independently of that side's manyValued
setting. Value comparisons use the normalised value and ignore kind; object typing is
checked separately. Whole-bank builders require facts; `buildSnippet` is for isolated
source tests only.

## Fact-graph tools

Authoring tools implement RZ-028. Run from this package using `pnpm facts:<command>`;
append `--json` for machine-readable output. They never run in the build or Vite.
Base originals have light graph mappings through `base-links.json`; explanations return
`fact: null` for questions listed as unlinked in `review/base-facts.json`. Similarity searches every question,
including OTDB, independently of graph coverage.

| Command | Example | Result |
|---|---|---|
| coverage | `pnpm facts:coverage --category geography --entity-type city` | Used facts, entity question counts against cap 3, and unused entities. Optional `--seeds entities.json` adds a JSON array of `{id,label,aliases,type}` nodes to the gaps. |
| resolve | `pnpm facts:resolve "Canberra"` | Local ids, labels and aliases first; otherwise English Wikidata search. Requests use `KakiArcadeRabakzTools/0.1` and start at most once a second per domain. |
| check-fact | `pnpm facts:check-fact Australia capital Canberra` | `exists`, `inverse-exists`, `conflict` or `new`, plus fact and question ids. Labels and aliases canonicalise to entity ids; ambiguous names fail. |
| similar | `pnpm facts:similar "Capital of Australia?" --answer "Canberra" --option "Canberra" --option "Sydney" --option "Perth" --option "Darwin" --k 5` | Overall verdict across the whole bank plus ranked matches with cosine, overlap and answer-leak. All flagged matches are included regardless of `k`. An explicit `--answer` is required with repeatable `--option` values; commas remain part of an option. Without an answer the query embeds the prompt alone. |
| explain | `pnpm facts:explain otdb-02cf85bdbca8` | Question, mapped fact, source quotes, available batch verdicts from `facts/verdicts/*.jsonl` and neighbouring facts. Unknown ids fail. |
| distractors | `pnpm facts:distractors fact-000123 --n 6` | Deterministically sorted entities of the answer's exact type, excluding every true object on either direction of the relation. Requires a mapped entity-valued fact. |
| calibrate | `pnpm facts:calibrate --out .facts-cache/calibration.json` | Every unordered bank pair; every overlap/reverse or answer-leak pair with its cosine, plus prompts for scores ≥0.75 (including all ≥0.80), cosine histogram and counts of the current bank's overlap/reverse matches at 0.75, 0.80 and 0.95. Writes the report as JSON. |

Starting thresholds are named constants in `scripts/facts/thresholds.ts` (D-509): cosine **≥0.95
rejects**; **≥0.80 reviews**; a shared overlap/reverse match or answer-leak (a normalised answer of at least 3 characters in the other prompt as whole words) also reviews; other pairs are
`ok`. The shared OTDB check retains its thresholds: same answer with Jaccard overlap ≥0.5,
or ≥0.3 with the same option set, plus reverse-answer matching. The cosine bands and answer-leak follow the integrator’s real-bank calibration in D-509.

MiniLM is loaded only on an explicit similarity or calibration command through dynamic
`import()`. It uses `Xenova/all-MiniLM-L6-v2`, fp32 weights, mean pooling and unit normalisation, with
remote model downloads disabled. Provision it once per worktree with `pnpm facts:fetch-model`, the only command allowed to download (D-524); it fills `.facts-cache/models/` and checks an offline load.
Bank vectors live in `.facts-cache/embeddings.<URL-encoded-model>.json`, keyed by SHA-256 of
`promptKey(prompt) + "\n" + optionKey(answer)`. Unchanged text reuses its vector. Unit tests
use deterministic fake embeddings and recorded HTTP fixtures; they never download models
or contact Wikidata. No LLM calls are made.

Relations may declare `valueKind: "year" | "number" | "text"` independently of their entity
`objectType`. `objectType` accepts a single type or a list; `located-in` accepts place, city
and country. Legacy value-kind `objectType` declarations remain supported. A mismatched
value still raises `fact-object-type`; no new diagnostic code is introduced.

Resolve accepts several names and returns every HTTP candidate with label, description and exact-label/alias flags. Exact label matches take precedence over alias matches in `exactMatches`; no first-hit selection is made. Domain request timestamps and exclusive locks live in `.facts-cache/ratelimit/` (stale locks expire after 30 seconds). Runtime errors exit 1 without usage; argument errors exit 2 with usage.

## Intake

`pnpm facts:intake candidates.json --batch batch-2026-11-24-a --today 2026-11-24`
adds independently verified originals (RZ-027–029, RZ-036). Add `--dry-run` to print the
same decisions without writing the bank or review queue. `--bank <dir>` selects another
content/rabakz-shaped folder, with `src/questions/`, `facts/` (including `facts/verdicts/`) and `review/`.
The default is this package. Only the CLI reads today's date; tests supply it explicitly.
No LLM is called. MiniLM uses the existing offline model and similarity thresholds,
including the **0.70 cosine floor** for answer-leak (D-510).

The input is an array. Each candidate has a batch-unique slug `candidateId`, a `question`
with the SourceQuestion fields except id (and the target `category`), an `authoring`
record, a proposed `fact`, optional new `entities`, and quoted `sources`. `asOf` and
`recheckBy` belong inside `fact` for volatile relations. For a deliberate variant add
`variantOf` (an existing question id on the same fact) and a non-empty `variantReason`.
For example (illustrative only; this is not a verified submission):

```json
[{
  "candidateId": "australian-capital",
  "question": {
    "category": "geography", "type": "multiple-choice",
    "prompt": "What is the capital of Australia?",
    "options": ["Canberra", "Sydney", "Perth", "Darwin"], "answer": "Canberra",
    "region": "general", "difficulty": "easy",
    "source": {"kind": "original", "note": "Check: Wikipedia and independent corroboration."}
  },
  "authoring": {"batch": "batch-2026-11-24-a", "writer": "writer-model"},
  "fact": {"s": "wd:Q408", "p": "capital", "o": {"entity": "wd:Q3114"}},
  "entities": [
    {"id": "wd:Q408", "label": "Australia", "aliases": [], "type": "country"},
    {"id": "wd:Q3114", "label": "Canberra", "aliases": [], "type": "city"}
  ],
  "sources": [{"url": "https://en.wikipedia.org/wiki/Canberra",
    "quote": "is the capital city of Australia and the largest population centre in the Australian Capital Territory"}]
}]
```

This example needs a second organisation and independent verdicts before acceptance;
it may also repeat a bank question. An object can instead be `{ "value": "1965",
"kind": "year" }` (`year`, `number` or `text`). Entity labels and aliases resolve through
the existing graph; intake never edits an existing entity to add aliases.

The gates run in order, collecting all applicable faults:

1. Existing question structure, lengths, all-ages rules and picture validation.
2. Approved domains, polite file-backed fetching, readable text and literal quote matching.
   Scripts, styles and noscript are removed; block and break tags become spaces, inline tags disappear, HTML5 entities decode once and
   whitespace collapsed. Only whitespace and straight/curly quotes normalise for matching.
   Tier 2 needs another organisation; HTTP and network failures fail the gate.
3. Canonical graph repeats/inverses, conflicts, whole-bank (including OTDB) and batch
   similarity, entity cap and correct-answer cap (three in the category).
4. True graph objects, including inverse subjects and aliases, cannot be wrong options.
5. Wikidata preferred claims, or normal claims without P582 when no preferred claims exist.
   Deprecated claims never count. A mismatch goes to review; missing claims do not fail.
6. `facts/verdicts/<batch>.jsonl`, validated line by line. `question` names the `candidateId`.
   Entailment, distractors and blind-solve need independent passes; all-tier-2 sources also
   need corroboration. `unsure` fails. Each record follows plan §4.6: `question`, `check`,
   `model`, `verdict`, `reason`, `at`. Unknown candidate ids are report errors.
7. Append new entities, sourced/dated facts, then accepted questions; record all other
   candidates and faults in `review/<batch>.json`. The printed JSON report gives counts,
   reasons and per-candidate outcomes. Graph repeats/inverses and cosine rejects are
   `rejected`; other faults are `review`. Both appear in the review file.

Question ids continue the category's own numeric sequence, excluding `pic-`; categories without in-house ids use `facts/id-prefixes.json`. Ids are checked against the entire bank and base manifest; fact ids continue `fact-NNNNNN`.
Existing question objects and JSONL records are preserved literally. Accepted questions
carry `factId` and `authoring: {batch, writer, candidateId}`; the batch/candidate pair makes
reruns idempotent (`already-accepted`). Metadata stays out of generated game chunks.
Dry runs share the real `.facts-cache/ratelimit/` folder. Apart from limiter timestamps, fetched pages are the sole persistent dry-run writes, under `.facts-cache/pages/<sha256(url)>`;
no embedding index is written. Source evidence stores the supplied date and SHA-256 of
extracted text. The hidden `--http-fixtures <dir>` option uses `intake-routes.json` to map
exact URLs to recorded status/body files and refuses unrecorded requests; it never uses
live network. Hidden `--verdicts <file>` is allowed only beside `--http-fixtures`, for fixture evidence outside the real bank. `fixtures/intake/` includes explicitly synthetic source material and test
verdicts; none of it is authorised as real question-bank content (D-505).

## Sampling and the error bound

RZ-029 review commands use the same `--bank <dir>` layout as intake. No real batch is
added on this branch (D-505); exercise these commands against a fixture copy.

- `pnpm facts:sample <batch> --n 30 --seed <seed>` samples only questions with that
  `authoring.batch`, without replacement, using a seeded PRNG. It writes
  `review/<batch>.sample.json` and a readable `.md`: prompt, options, keyed answer,
  labelled fact, every quoted source and verdict. If n exceeds the accepted count,
  all are taken and the command says so. Existing sheets are preserved; choose the
  seed and sample size before generating the sheet.
- Mark every JSON row's `mark` as `correct` or `wrong` and optionally fill in `note`.
  `pnpm facts:record-review <sheet.json> --reviewer <name>` refuses unmarked rows,
  altered sample evidence and duplicate reviews. It appends `human-review` verdicts
  to `facts/verdicts/<batch>.jsonl`, keyed by the accepted question's candidate id
  (question id fallback), without rewriting any existing line.
- `pnpm facts:bound <batch>` prints sampled and wrong counts, the exact one-sided
  95% Clopper–Pearson upper error bound, and the rule: **at least 30 sampled or every accepted question if fewer; any
  wrong sends the whole batch back**. It records `review/<batch>.bound.json`.
  Zero wrong out of 30, 60 and 100 gives approximately 9.503%, 4.870% and 2.951%.
  A batch with no accepted questions is refused. A clean census below 30 passes as "census: all n read, none wrong", without a statistical bound. Counts come only from one recorded verdict per seeded sheet row; unsure counts as wrong, and a changed accepted count is refused.

Review is a person's judgement; these tools do not supply marks or approve a real batch.
The `.md` is for reading; record the marks in the JSON sheet.

## Audit

`pnpm facts:audit --today YYYY-MM-DD` writes `review/audit-<date>.json` with facts
past `recheckBy`, questions on conflicting facts (including inverse conflicts), and
base-against-base repeat/conflict warnings for Randy. It never edits questions,
facts or verdicts (RZ-036). `--refetch` additionally checks each source URL using
intake's polite fetch and readable-text/quote matching; HTTP failures, network
failures and missing quotes are listed. No fetch occurs without `--refetch`.
The hidden `--http-fixtures <dir>` uses intake's recorded URL routes and fails
closed on an unrecorded URL. Tests use recordings, injected responses and a local HTTP redirect server.

`pnpm stats --today YYYY-MM-DD` retains its existing report and appends distinct
facts per category, questions with/without `factId`, facts with a tier-1 source,
base/post-base questions and volatile facts due in the next 90 days (both dates
inclusive; overdue facts appear in audit). Zero facts yields a 0/0, 0.0% share.
Both commands accept `--bank <dir>`; only CLI wrappers default today's date, using
Asia/Singapore. Build behaviour and generated bank formats are unchanged.

All source-page, Wikidata claims and Wikidata search requests use manual redirects.
Wikidata follows no redirects: every 3xx is a fetch/search fault. Source pages follow
at most three HTTPS redirects, each approved for the original organisation and the
same or better tier, with polite spacing at every hop. Missing, malformed or refused
Locations produce a source-fetch reason. Intake preserves the original URL and stores
`finalUrl` when a redirect changes it. Audit exposes these pairs in `fetchedSources`.
Audit refuses unapproved URLs with `source-domain` before fetching; sources without a
stored quote report `no quote recorded` rather than claim a successful quote match.
Present malformed Wikidata claim properties are fetch faults; absent properties mean
no claim. A sample recording is unique by `sampleQuestion`; queue human reviews do
not block it. Reviewer names must differ from the writer and machine verdict models,
but may match earlier human-review names (D-517).

## Base light facts (R-28; D-502, D-504, D-516)

`facts/base-links.json` is an optional object mapping a manifest question id to an existing
fact id. An absent file, blank file or `{}` means no links. `base-link-bad` is an error for an id outside
the manifest or a non-string/unknown fact; `base-link-double` is an error when a linked
question also declares `factId`. Build checks and graph reports use a link exactly as they
use `factId`, including base exemptions and inverse/variant checks. Links and facts never
enter chunks. Base question files remain byte-for-byte unchanged.

Base originals have unsourced light triples transcribed from their keyed assertions. They
are not new verification verdicts. Each linked fact is `base-<questionId>`. Relations added
for this back-fill require at least two base questions; singleton relations and generic
picture recognition remain unlinked. Named dishes, taxa, places and astronomical bodies
in pictures use a photograph node with `depicts`. `review/base-facts.json` records coverage,
unlinked reasons and every base repeat/conflict with both prompts and answers for Randy.

`pnpm facts:resolve-entities [--dry-run]` searches Wikidata for every `kaki:` node using the
committed resolver and shared polite fetch. It deliberately bypasses local name matches.
Only one exact label-or-alias candidate with a compatible description is accepted; label
matches do not override another exact alias. Unknown descriptions or specific types without a safe description match require
review; `other` accepts any non-empty description. Ambiguous, unmatched, conflicting-type and failed searches retain their local ids;
`review/base-entities.json` records every candidate and the reason. Existing canonical
nodes merge compatible aliases. The pure rewrite updates entity references in facts and
links, and matching post-base question factIds; a file containing base questions is never
rewritten. All replacements are staged first, then atomically renamed per file, with
rollback on a write failure. This is not a crash-safe multi-file database transaction.
A dry run prints the same decisions without bank/review writes (the shared rate limiter
still records request starts). This command uses the network only when explicitly run;
tests use committed search recordings. The R-28 content stays `kaki:` until the integrator
runs resolution; builds remain offline and deterministic.

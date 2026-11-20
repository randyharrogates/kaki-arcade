# R-13 — Picture questions, final

Requirements: RZ-002, RZ-024; attribution RZ-021 and free licences RZ-025.
Decisions: D-042, D-315. Branch: `issue/R-13-picture-questions`.

## Final state

The bank contains **74 picture questions**, 14 above the 60 required by RZ-024.
Round 2 added 47, round 3 added seven and round 4 added 20. Each has four distinct
options, an answer, difficulty, region, original source note and full picture metadata.
The 74 retained specs match the 74 questions. Dropped pic-0067 (concert harp): no
acceptable photograph was found in three fetches. The ERP gantry (pic-0029) had already
been replaced by drainage canal (pic-0076) because its label revealed the answer.

The integrator looked at every candidate, including all 60 in the final round, and chose
one photograph per retained spec. The rejection reasons supplied with the review are
preserved below. The final report supplies 20 picks, not individual verdicts for the other
40 final-round candidates; no additional per-candidate reasons have been invented.

| Rejected spec | Integrator's reason |
|---|---|
| pic-0002 | wrong subject: Gardens by the Bay domes, not Marina Bay Sands; search for the three towers with the SkyPark |
| pic-0006 | unclear subject: may not be Henderson Waves; need the wave-shaped wooden ribs |
| pic-0009 | answer readable: RAFFLES HOTEL lettering on the facade; need a view where the name is not legible |
| pic-0054 | wrong subject: a zebra-patterned seashell, not a zebra |
| pic-0056 | likely a king penguin, not an emperor; pick a clearly identified emperor penguin (Antarctic, ice) or change the answer |
| pic-0011 | shows minced meat with cucumber, not chicken rice |
| pic-0015 | French toast, not kaya toast |
| pic-0019 | looks like roti or murtabak, not popiah |
| pic-0020 | a man carrying fried balls; not ondeh ondeh, and a person is the subject |
| pic-0021 | a map, not a photo of an otter |
| pic-0022 | bird barely visible in leaves |
| pic-0024 | abstract black-and-white close-up |
| pic-0029 | ERP is readable on the gantry |
| pic-0033 | only a wall edge; need a clear view of the wall along a ridge |
| pic-0038 | an art installation of hands, not the pyramids |
| pic-0039 | a sign reading 14 Incas, not Machu Picchu |
| pic-0040 | tourists only; need the Treasury facade |
| pic-0041 | ambiguous ruin; need the five towers or the main facade |
| pic-0045 | crowd silhouette, no stones |
| pic-0061 | a pine forest, not the plant |
| pic-0066 | an old family photograph |
| pic-0067 | a clarinet player; harp only partly visible |
| pic-0068 | a bass trumpet; need a standard B-flat trumpet |
| pic-0070 | a person's face is the subject |
| pic-0072 | a square piano, not a grand |
| pic-0073 | a cartoon print |
| pic-0051 | rate-limited, not fetched |
| pic-0074 | rate-limited, not fetched |

| Final disposition | Reason or review note |
|---|---|
| pic-0067 | No acceptable concert harp photo in three fetches; spec dropped. |
| pic-0009 | RAFFLES HOTEL lettering on the pediment is not legible at 640 px; integrator accepted it. |
| pic-0070 | Chanson Freres brand name on the grille is not the answer; integrator accepted it. |

## Import and attribution

Moved the 20 selected round 4 files byte for byte from `staging-review/round4/` to
`pictures/` under their neutral spec filenames. The piano remains PNG; the other 19
are JPEGs. Staging remains untracked. Inspected all 20 selections in a local contact sheet.
Questions use the four options in their specs, including the clue correction below. Alt text describes visible features without
naming the answer; updated the swimming mammal, resting bear and cut sweets descriptions
to match these photographs. Credits strip HTML, addresses and boilerplate. Preserved the
required `Photo: © Copyright Steinway & Sons` attribution; credited Timothy A. Gonsalves,
Terence and the unknown author whose image was released by Smithsonian explicitly.

`CREDITS.md` lists all 74 photographs with author, exact licence/version, licence link and
Commons page. Its ShareAlike notice covers every CC BY-SA thumbnail. The existing builder
also writes a separate attribution and ShareAlike notice per photograph to the generated
index. Source URLs can contain answers and remain withheld before reveal. Original
identification questions retain their original source notes; no schema or contract changed.

Reviewed all 74 option sets for length and wording clues: options are subject names,
without explanatory prose, answer-only qualifications, grammar clues or repeated prompt
answers. Retained pic-0022's corrected comparable bird names. The first test run flagged pic-0021's
long answer against short generic distractors; replaced Beaver, Mongoose and Civet with
Eurasian beaver, Indian grey mongoose and Asian palm civet in both spec and question.
Updated the fetch-tool test's spec-count assertion from 75 to 74 after dropping the harp. The scoped validation checks
the bank for the existing length-giveaway rule as well as duplicate options and answer leaks.

## Adding more later

Add a new unique spec id and neutral filename to `picture-specs.json`, with the category,
prompt, four plausible options, answer, difficulty, answer-free alt hint and short searches.
The optional fetch tool and its CLI are documented in `content/rabakz/README.md`; run it
outside the production pictures directory. A human must inspect every candidate for the
correct subject, clarity, readable answers and complete free-licence attribution. Move only
approved files into `pictures/`, add the question and `CREDITS.md` row, then run scoped tests,
build, typecheck and stats. No fetch or staged batch is outstanding for this slice.

## Validation

Checks run sequentially in the requested order, each with a 900-second timeout and
`VITEST_MAX_WORKERS=2`. No whole-repo Vitest or verify run. None timed out.

1. `pnpm exec vitest run content/rabakz games/rabakz`: **635 passed**, 30 files.
   Initial run: 633 passed, two failed (pic-0021 length clue and the old 75-spec assertion);
   both corrected before the final passing run.
2. `pnpm --filter @kaki/content-rabakz build -- --out /tmp/r13-build4`: passed;
   **2,734 questions, 16 chunks, 74 pictures, zero errors**, 34 existing same-options
   warnings on text questions. No picture length-giveaway warnings.
3. `pnpm exec tsc -b tsconfig.build.json`: passed.
4. `pnpm --filter @kaki/content-rabakz stats`: passed; all three RZ-024 launch sizes met.

Additional read-only checks: all 74 spec ids/options match the bank; all 20 imported file
sizes, source URLs and licences match the reviewed picks. `git diff --check` passed.

Full stats counts (excluding repeated warning details):

```text
$ node --import ./scripts/register.ts scripts/stats.ts
Rabakz question bank

Category                         easy     medium       hard    general  singapore    picture      total
arts-and-literature                56         85         51        192          0          0        192
film-and-tv                       107         79         54        240          0          0        240
games-comics-and-anime            106         54         77        237          0          0        237
general-knowledge                 134         99         40        272          1          0        273
geography                          96        119         60        273          2         20        275
history                            74        148         83        302          3          0        305
music                              96         91         62        249          0          9        249
science-and-nature                105        133         87        325          0         15        325
singapore-arts-and-sport            9         23         15          0         47          0         47
singapore-food                     29         22         16          0         67         10         67
singapore-history                  10         17         23          0         50          0         50
singapore-life                     27         21          8          0         56          5         56
singapore-nature                   17         19         15          0         51          5         51
singapore-places                   27         19         18          0         64         10         64
sport                              42         44         17        103          0          0        103
technology                         60         85         55        200          0          0        200
All                               995       1058        681       2393        341         74       2734

By type: multiple choice 2660, true or false 0, picture 74
Written for Kaki Arcade: 392. From datasets: 2342.
  Open Trivia Database (CC BY-SA 4.0): 2342
  Diego Delso (CC BY-SA 4.0): 1
  Basile Morin (CC BY-SA 4.0): 1
  Inkwina (CC BY-SA 3.0): 1
  Uwe Aranas (CC BY-SA 3.0): 1
  Mike Peel (CC BY-SA 4.0): 1
  Johan Jönsson (Julle) (CC BY-SA 4.0): 1
  Mustang Joe (CC0 1.0): 1
  Diego Delso (CC BY-SA 4.0): 1
  Diego Delso (CC BY-SA 4.0): 1
  Basile Morin (CC BY-SA 4.0): 1
  Takeaway (CC BY-SA 3.0): 1
  JaventheAlderick (CC BY-SA 4.0): 1
  PattayaPatrol (CC BY-SA 4.0): 1
  Jpatokal (CC BY-SA 3.0): 1
  Deoma12 (CC BY-SA 4.0): 1
  Dekcuf (CC BY-SA 2.0): 1
  Orderinchaos (CC BY-SA 4.0): 1
  Exdintary (CC BY-SA 4.0): 1
  ProjectManhattan (CC0 1.0): 1
  ProjectManhattan (CC BY-SA 3.0): 1
  Timothy A. Gonsalves (CC BY-SA 4.0): 1
  Rohitjahnavi (CC BY-SA 4.0): 1
  Andrew Thomas (CC BY-SA 2.0): 1
  Carlos Delgado (CC BY-SA 4.0): 1
  Lip Kee (CC BY-SA 2.0): 1
  ProjectManhattan (CC BY-SA 3.0): 1
  Basile Morin (CC BY-SA 4.0): 1
  Terence Ong (CC BY 2.5): 1
  Yuqiao (CC BY 4.0): 1
  Getfunky Paris (CC BY 2.0): 1
  Matthew T Rader (CC BY-SA 4.0): 1
  Velatrix (CC0 1.0): 1
  BennyG3255 (CC BY-SA 4.0): 1
  Ank Kumar (CC BY-SA 4.0): 1
  MHoser (CC BY-SA 4.0): 1
  William Warby (CC BY 2.0): 1
  Morhaf Kamal Aljanee (CC BY-SA 3.0): 1
  Diego Delso (CC BY-SA 4.0): 1
  Dosseman (CC BY-SA 4.0): 1
  Jakub Hałun (CC BY-SA 4.0): 1
  Romain Guy (CC0 1.0): 1
  Dietmar Rabich (CC BY-SA 4.0): 1
  Tuxyso (CC BY-SA 3.0): 1
  Sumit Surai (CC BY-SA 4.0): 1
  Diliff (CC BY-SA 3.0): 1
  Frank Schulenburg (CC BY-SA 4.0): 1
  Donatas Dabravolskas (CC BY-SA 4.0): 1
  Giles Laurent (CC BY-SA 4.0): 1
  Sergei Gussev (CC BY 2.0): 1
  Gzen92 (CC BY-SA 4.0): 1
  Mathias Appel (CC0 1.0): 1
  Byrdyak (CC BY-SA 4.0): 1
  Dietmar Rabich (CC BY-SA 4.0): 1
  Timothy Akolamazima (CC BY-SA 4.0): 1
  Christopher Michel (CC BY 2.0): 1
  Giles Laurent (CC BY-SA 4.0): 1
  M.S Dulan De Silva (CC BY-SA 4.0): 1
  Diego Delso (CC BY-SA 4.0): 1
  George Chernilevsky (CC BY 4.0): 1
  Isiwal (CC BY-SA 4.0): 1
  geoff mckay (CC BY 2.0): 1
  NASA / JPL-Caltech / SSI / Cornell (Public domain): 1
  NASA, ESA, J. Nichols (Public domain): 1
  NASA (Public domain): 1
  Unknown author; released by Smithsonian (CC0 1.0): 1
  Yamaha Corporation (CC BY-SA 4.0): 1
  Jonathanischoice (CC BY 4.0): 1
  Uberprutser (CC BY-SA 3.0): 1
  TR001 (CC BY-SA 3.0): 1
  Photo: © Copyright Steinway & Sons (CC BY-SA 3.0): 1
  William Murphy (CC BY-SA 2.0): 1
  Naveed.yzi (CC BY-SA 4.0): 1
  Glenn Francis (CC BY-SA 4.0): 1
  Terence (CC BY 2.5): 1

True-or-false answers: True 0, False 0 (shown in the fixed order True, False)
Four-option answers by source position: 2494 / 77 / 90 / 73 (not a fault: the game shuffles these)
Pictures: 74 file(s), 6450257 bytes, largest 149709

Launch sizes (RZ-024)
  Questions in total     2734 of 1500  met
  Singapore pack          341 of 200   met
  Picture questions        74 of 60    met

All chunks together: 755869 bytes uncompressed, 38% of the 2 MB match budget (RZ-020) before pictures.
Every launch size is met.

Warnings: 34 (existing same-options warnings on text questions)
```

## Close-out

Final round implementation ready for integrator review. Changes are confined to
`content/rabakz/` and this slice note. No network, installs, dependencies or commits.

## Requests

Integrator: review and integrate the final picture bank. No further photographs are needed
to meet RZ-024. No pending fetch work.

## Round 5 UAT — RZ-002, RZ-021, RZ-024

Added `uat/slices/R-13-picture-questions.mjs`. Run with two isolated phone contexts,
real room pairing, WebRTC, the phone game picker and the normal default Rabakz settings.
There is no picture-only setting. The script uses the production content selector to
search seeds 1–100,000 for three distinct photographs within the first five questions,
then applies R-06's existing host-only `Uint32Array(1)` seed override. It clears the
Rabakz recent-question record and records the seed, selected questions and shipped
picture count in `picture-selection.json`. R-08/R-19's routed read-only session observer
checks that the real match follows that selection; no question or transport is replaced.
No product code or new fixture was added.

For three different pictures it captures the TV at 1920 × 1080, with four options,
and the leader phone while the simulation stays on the same question. It requires an
actual visible `img`, a matching image URL, `complete`, positive `naturalWidth` and
`naturalHeight`, and the expected alt description. A placeholder or broken image fails.
It answers each photographed question correctly through the phone, waits for the host's
acknowledgement, checks the revealed answer and awarded score, and captures the photo
reveal on TV and phone. Text questions are allowed to time out unanswered (awkward path).

The observer records the resource timeline immediately after asset readiness and before
the runner starts. Every selected picture must have completed loading by that boundary.
The TV and both phones log image/picture requests; any such request during the observed
play interval fails, even if served from cache. `picture-preload.json` records the
boundary and resource entries; `picture-network.json` is written even on failure.
After the third reveal, a separate page opens `/credits`. For each shown photograph,
the script requires the actual source link and its enclosing credit entry's author and
licence, then captures that part of the credits page.

Slice-script pitfalls handled:

- **Paused clock:** setup runs with a live clock; install the host clock once, pause only
  after the first question mounts, and pump it while awaiting simulation acknowledgements
  and real WebRTC delivery. Resume in `finally`. Reduced motion keeps stills settled.
- **Absent attributes:** unrevealed state requires an absent `data-reveal`, rather than
  querying `data-reveal="false"`; outgoing inert blocks and phone ghosts are excluded.
- **Dropped taps:** wait for this question's four phone option labels, send one answer,
  and advance the host clock until the reveal acknowledges it. No blind repeat taps or
  clock reinstall that would move the receive limiter backwards.
- **Remembered seats:** each phone uses `newPhone()`'s fresh isolated context, joins
  explicitly under its own name and waits for seating; no restored tab or reused identity.

The outer step calling `createRoom()` explicitly has a **120-second timeout**, above
80 seconds as requested. The current checkout's `docs/UAT.md` does not yet contain the
new timeout paragraph or named pitfall list; the script follows this round's explicit
instructions and the established R-08/R-19/R-06 patterns.

### Validation and known blockers

Checks executed sequentially with `VITEST_MAX_WORKERS=2`:

1. `node --check uat/slices/R-13-picture-questions.mjs`: passed.
2. `pnpm exec tsc -b tsconfig.build.json`: passed.

No browser, UAT, install or commit was run. Automated acceptance and visual review remain
with the integrator. Inspection found existing product blockers that this UAT deliberately
fails rather than bypasses: `loadSessionAssets` in `apps/web/src/session-loading.ts`
throws for non-empty declared assets; `games/rabakz/host/Screen.tsx` renders a neutral
picture placeholder; and `apps/web/src/pages/legal-copy.ts` has no picture credits.
These require product implementation outside this round's authorised paths. A dev-only
seam cannot supply player-visible photographs, real preloading or public credits as
valid evidence. The script is ready to exercise those behaviours once implemented.

Integrator command (ports supplied for this worktree):

```sh
KAKI_PORT_WEB=5750 KAKI_PORT_SIGNAL=5751 KAKI_PORT_UAT=5752 pnpm uat -- R-13-picture-questions --phones 2 --out round1
```

Evidence will be generated under `uat/evidence/R-13-picture-questions/round1/`.
Open every TV/phone/credits capture before recording acceptance. No trackers, contracts,
lockfile or pre-existing untracked staging files were changed.

## Round 6b — Player-visible photographs

Requirements: RZ-002, RZ-020, RZ-021, RZ-024; PERF-022. This round explicitly authorises
`vite-bank.ts` delivery after round 6 stopped at that boundary. No platform interface,
shared tracker, lockfile, or dependency was changed. No commit or browser run.

- `content/rabakz/scripts/vite-bank.ts` reads the real photograph bytes and validates their
  signatures and sizes through the existing builder. It serves photographs in development
  and emits the same bytes in production at `/rabakz/pictures/<sha256-prefix>/<filename>`.
  Keeping the neutral basename makes the existing UAT URL checks work unchanged. Category
  chunks retain their existing structure and selection logic; picture paths are rewritten
  before recomputing chunk hashes, filenames and byte counts in the built manifest.
- `apps/web/src/session-loading.ts` resolves generic image declarations using the browser's
  image fetch and `decode()`, retaining decoded Image objects for reuse by the renderer.
  Concurrent/repeated declarations share readiness. A rejection evicts that cache entry so
  the existing failed-loading/Start retry path can try again. The existing asset await gates
  the runner and loading screen, just as data preparation does; no picture fetch starts in
  the renderer or simulation.
- Rabakz `assets()` already named every selected picture and remains unchanged. Its new
  regression test checks exactly the match's photos, including questions late in the match.
  `games/rabakz/host/Screen.tsx`, `view-model.ts` and `screen.css` render the real photo with
  its alt text, contain it without cropping, and show its credit beneath at tokenised 21 px.
  The existing textured panel supplies letterboxing. Fit geometry and motion stay intact.
  There is no added animation, canvas or per-frame work: the browser composites an `<img>`.
- `content/rabakz/src/build.ts`/`schema.ts` add a photograph identity and licence URL to the
  credits shape. `apps/web/src/pages/legal-copy.ts` builds all photo credits from the built
  index: author, linked licence, source page, adaptation notice and CC BY-SA ShareAlike.
  The TV legal page now scrolls, so credits beyond the first screen remain accessible;
  existing phone stacking and typography remain in use.
- Phone behaviour was checked in `games/rabakz/src/rules/views.ts`: four labelled shape/face
  answer controls plus the leader's Skip; score before answering, lock state after answering,
  and result/points/streak on reveal. There is no picture block or picture request on phones.

### Integrator browser checks

Run `apps/web/src/rabakz-picture.dom.test.ts` for loaded image, alt text, contain sizing,
21 px credit and fit under both motion preferences. Existing `rabakz-host.dom.test.ts`,
`pages/legal.dom.test.ts` (updated to require scrolling credits on TV) remain relevant for
regression coverage. Run the `R-13-picture-questions` UAT with the assigned
5750/5751/5752 ports and visually inspect its TV, phone and credit captures. Browser/UAT
acceptance, no in-play network evidence, visual credit fit and hardware performance remain
with the integrator, as requested; they have not been claimed from unit tests.

### Transfer and picture-count bounds

Measured from the emitted bank, real image bytes and the production selector, with the
normal seeded RNG. All 16 uncompressed category chunks total **758,089 bytes** (hashed
URLs included); all 74 photographs total 6,450,257 bytes, but only selected photographs
are loaded for a match. These are conservative uncompressed transfer bounds, not browser
wire measurements or a claim that every photograph downloads for every match.

| Match length | Mean, seeds 1–1,000 | Largest in those seeds | Most pictures in those seeds | Picture-heavy seed 42, all plain questions recent |
| --- | ---: | ---: | ---: | ---: |
| 10 | 778,405 B | 1,044,770 B | 2 | 1,598,127 B / 10 photos |
| 30 | 824,670 B | 1,194,158 B | 5 | 1,975,116 B / 14 photos |
| 50 | 871,123 B | 1,331,417 B | 6 | 1,963,963 B / 15 photos |

The hard worst case is **2,000,000 bytes**, enforced before adding each new picture by
`selectQuestions`; an over-budget picture is skipped. There is **no arbitrary ten-picture
cap**: the 150,000-byte source-file cap is an upper size, and smaller photos allow more.
The default ten-question match can have at most ten photos. With all categories loaded,
only eight 150,000-byte photos are guaranteed to fit; sorting actual bank photos by size
proves an upper bound of 24 for longer all-category matches. Enumerating all 65,535 category
subsets, charging their real chunk bytes and taking their smallest photos first, gives a
bank-wide conservative upper bound of **31 photos** (also bounded by match length). This
relaxes difficulty/region quotas, so it is an upper bound, not a claim of attainable
selection. Its tightest subset is geography, science-and-nature and Singapore food, life,
nature and places; its 31 smallest photos plus chunks are 1,995,092 bytes. No selector
budget or question-count setting was changed.

### Checks

Run sequentially with `VITEST_MAX_WORKERS=2`, each well below the 15-minute ceiling:

1. Scoped Vitest with `--maxWorkers=2` and the requested DOM/layout-fixtures/team-polish
   exclusions: **1,268 passed, 92 files**, 37.46 seconds in the final run. Includes resolver
   readiness/deduplication/no-later-fetch and failure/retry, exact Rabakz assets, all-bank
   credits, all 74 emitted images, real byte counts and rewritten chunk hashes. An initial
   attribution assertion needed the new fields; the delivery test's five-second default
   was raised to 30 seconds after a timeout. The final run passed without timeouts.
2. `pnpm exec tsc -b tsconfig.build.json`: passed. Fixed the app's declaration import and
   the new test's missing `teams` context before the final run.
3. ESLint on all 16 changed/new TypeScript/TSX/JavaScript files, including the two unrun DOM tests:
   passed, zero warnings. Initial non-null assertions were replaced by checked lookups.
4. `pnpm lint:design`: passed, **588 files scanned**.

`git diff --check` also passed. No full-repo Vitest, verify, UAT, browser, dependency install
or commit was run. Production size measurement uses Vite's build API with `write: false`;
no generated production files were written into the repository.

### Production shell and performance

Two sequential production builds used the same Vite production config and minifier, in
memory. Initial entry plus static imports/CSS: **339,140 raw / 103,385 gzip bytes**,
**+375 raw / +150 gzip**. All deployed shell files (including lazy routes, bank data,
credit/download data, excluding manifest-declared round atlases and round photographs):
**3,430,575 raw / 997,555 gzip bytes**, **+37,839 raw / +5,680 gzip**; the shell is below
PERF-022's 1,500,000-byte limit. Picture binaries are charged to RZ-020 per selected match.

Baseline qualification: literal HEAD cannot build because its empty picture map rejects
the bank. For an apples-to-apples code comparison, the baseline uses HEAD's loader, host,
legal copy/CSS and Vite plugin, with only its validation input populated from the same real
picture files. The new photograph identity/licence-URL fields are removed from baseline
index/download credits. This is a **buildable baseline comparison**, not a claim that HEAD
itself produced a valid production bundle. Temporary measurement files were removed.

No simulation or per-frame renderer work was added. The image uses browser decoding before
play and ordinary `<img>` compositing in the existing media box. Hardware PERF-001/040 and
visual checks were not run because browsers are prohibited in this round.

The UAT runtime change is a shared pathname normaliser used at its three existing
picture URL comparisons: accept both neutral filenames and the new root-relative hashed
paths without constructing a double slash. Exact image identity, decoded readiness,
preplay resource boundary and zero in-play image requests remain required. `node --check`
passes. Explicit `unknown` variables also bridge dynamically imported and browser-owned
values, fixing pre-existing unsafe-assignment lint findings when this changed script is
included in ESLint. These annotations do not change assertions or runtime behaviour. The
script has not been executed here.

### Round 6b Close-out and Requests

Implementation and requested non-browser checks are complete. Integrator: run
`apps/web/src/rabakz-picture.dom.test.ts`, `apps/web/src/rabakz-host.dom.test.ts`,
`apps/web/src/pages/legal.dom.test.ts`, and the two-phone slice UAT; inspect every capture
and resource log before acceptance. No photos, source questions or staging-review files
were changed in this round.

One out-of-lane tooling request: `tools/check_budgets.mjs` currently excludes only round
atlases from the deployed-shell calculation. It will charge all 74 emitted round photos
(6.45 MB raw) to PERF-022, despite their being declared and loaded per match. The integrator
must extend that classification to the content-hashed bank photographs, validating their
manifest references as it does atlas references, while retaining their RZ-020 per-match
charge. The measurement above excludes them explicitly; the unmodified whole build-budget
scanner is **not claimed to pass**. No budget threshold was loosened and no tooling file
outside this round's authorised paths was edited.

## Round 6c — Build-budget photograph classification

Requirement IDs: RZ-002, RZ-020, PERF-022.

Blocked on a mismatch between the brief and the current build output. The brief asks the
scanner to read the bank's generated manifest from the build output. In
`content/rabakz/scripts/vite-bank.ts`, `generateBundle` emits only
`rabakz/questions.json` and the photograph binaries. The generated bank index, including
`categories[].pictures[].file`, is embedded in the virtual bank modules rather than
emitted as a JSON manifest. The downloadable `questions.json` includes only Open Trivia
DB questions and credits; its credits retain source photograph names, not the rewritten
content-hashed output paths. Vite's own manifest is not the bank index.

### Round 6c Close-out and Requests

No scanner or test changes were made. No checks, production build, budget scanner,
browsers, installs or commits were run. Existing untracked staging-review content was
left untouched. The 1,500,000-byte PERF-022 threshold remains unchanged.

Request: authorise a narrow change to `content/rabakz/scripts/vite-bank.ts` to emit the
already-generated bank index (for example, `rabakz/index.json`), or identify an existing
emitted manifest containing the complete rewritten photograph paths. Then the scanner
can validate each listed path against the build's files, exclude only those photographs
from the shell, report their raw/gzip totals and run the four requested checks in order.

## Round 6c — Authorised photograph classification (round 6d execution)

Requirement IDs: RZ-002, RZ-020, PERF-022. The integrator authorised the build-only
manifest requested above. `vite-bank.ts` now emits `assets/rabakz-pictures.json`, listing
all emitted photographs by hashed output-relative path and raw bytes. No runtime code
loads this manifest. Its 5,073 raw bytes count against the shell.

The deployment scanner validates each named photograph's path inside the output, presence
in the walked build files and exact byte count. Only those photographs are excluded from
`shellGzip`; unnamed images and the manifest still count. Round atlas handling and the
1,500,000-byte threshold remain unchanged. Photographs are reported separately for RZ-020;
the report describes the whole bank inventory, not the bytes selected for a particular match.

### Checks

Run one at a time with `VITEST_MAX_WORKERS=2`, all below 15 minutes:

1. Vitest on `tools/check_budgets.test.ts` and `content/rabakz/scripts/vite-bank.test.ts`:
   **40 passed, 2 files**, 10.92 seconds. Covers named exclusion, unnamed image and manifest
   counting, missing/escaping paths, and exact manifest coverage of all 74 emitted photos.
2. `pnpm exec tsc -b tsconfig.build.json`: passed.
3. ESLint on the four changed code/test files: passed, zero warnings after adding the
   photograph set's string type annotation.
4. `node tools/check_budgets.mjs`: production web build and budget checks passed:

```text
PERF-022 host: 2717716 bytes raw, 788751 bytes gzip / 1500000
PERF-020 controller (shared entry): 802710 bytes raw, 165292 bytes gzip / 300000
Deployment total (including round atlases and photographs): 14889243 bytes raw, 12403097 bytes gzip
PERF-022 deploy shell excluding round atlases and photographs: 998893 bytes gzip / 1500000
Rabakz round photographs (RZ-020, per match): 74 files, 6450257 bytes raw, 6412960 gzip
```

### Round 6c Close-out and Requests

The full scanner exited zero, including `PERF-023/024 passed: 12 atlases; manifest
463570 bytes`. `git diff --check` passed.

Authorised scanner classification is implemented. No browsers, installs or commits were
run. No trackers, budgets, contracts or lockfile were edited. Existing staging-review
content and the prior stopped-round note were preserved. Integrator review remains due;
no additional tooling authorisation is requested.

## Round 6e — Network-observed preload proof

Requirements: RZ-002, RZ-024. The preload assertion now uses the existing TV network
observer's `requestfinished` records. Each record stores `finishedAt` using Node's
monotonic `performance.now()`; the `r13PlayBoundary` binding records its boundary on
that same clock before allowing runner assignment. Every selected photograph must have
an observed TV request that finished strictly before that boundary. Missing or late
finishes fail. The existing TV/phone in-play request assertions remain, with an additional
assertion at the preload check. All question, image, answer, score and credits steps remain.

`picture-preload.json` now records the Node boundary, each selected picture's requests,
finish timestamps and signed finish offsets from the boundary (negative means before).
The browser resource timeline is retained only under `timelineDiagnostic`.
`picture-network.json` retains its failure-path write and now includes finish timestamps.

The empty timeline is explained by `h.host.clock.install()` before Start: the installed
Playwright 1.64.0 implementation replaces `performance` and implements
`getEntriesByType` as a function returning `[]` (confirmed in the installed
`playwright-core/lib/coreBundle.js`). Its `performance.now()` is also the emulated clock,
which explains the small start value. The routed `session-adapter.ts` seam executes in
the TV host page's window, in the `/host` document opened by `createRoom()`, after asset
readiness and before runner assignment. No reload or different document is needed to
explain the empty entries. The Node observer clock is unaffected by the host clock.

### Round 6e Close-out and Requests

`node --check uat/slices/R-13-picture-questions.mjs`, scoped ESLint and
`pnpm exec tsc -b tsconfig.build.json` all passed. Read `docs/UAT.md`; no browser or UAT
was run, and no commit was made. Only the authorised script and this slice note changed.
Integrator: rerun the two-phone picture UAT and inspect its captures and updated preload
and network evidence before acceptance.

## Round 7 — Review 1 fixes

Requirements: RZ-002, RZ-021, RZ-024, RZ-025; existing RZ-020 transfer budget.
Implements the integrator's supplied D-316 rulings. No trackers, contracts, lockfile,
dependencies, commits, network or browser runs. Existing `staging-review/` is untouched.

1. **Reveal-only attribution.** `games/rabakz/src/rules/views.ts` exposes credit and licence
   only in reveal, scoreboard and over, matching `correct`. The generic content public
   question also withholds credit. The TV renders `Photo: <credit> · <licence>` only when
   supplied, retaining the existing style; its single bounded grid column and ellipsis
   prevent long attribution from widening the panel. Source URLs remain public on `/credits`
   and in downloadable credits; only the game's public view withholds them. Full attribution
   is preserved there. The content helper reviews unique answer words and the known indirect
   Paris/Eiffel Tower clue. The raw pic-0031 attribution fails that review; the pre-reveal
   public representation passes because its credit is absent. This stays a **warning**, not
   a build error: pic-0031 is listed in the build/stats report for continued visibility.
   Unit tests cover absence before reveal and presence in every revealed phase. The written,
   **unrun** DOM test covers open/reveal visibility, a 120-character credit's ellipsis,
   containment and both motion preferences.
2. **Picture quota and placement.** `content/rabakz/src/select.ts` reserves up to two picture
   questions from the pool after difficulty, category and region filters, falling back to
   as many as exist. Fresh pictures take precedence over recent pictures, and the existing
   difficulty/region mixes are honoured where feasible. The remaining selection and shuffle
   remain seeded. Pictures are spaced through the match, never first or adjacent; the
   maximum of half the match follows from that spacing requirement. No-picture categories
   or regions need no quota. Tests cover all nine match settings, zero/one-picture pools,
   determinism, transfer budget and a five-picture ten-question match. The default budget is
   unchanged; a caller's tighter custom budget still takes precedence over taking an image.
3. **Difficulty grades.** All 74 pictures were reconsidered against their actual distractors:
   **42 easy, 22 medium, 10 hard** (previously 73/0/1). Medium means recognisable but regional
   or specialised; hard means close knowledge or plausible visual confusion. Per-question
   reasons follow below. The whole bank now has 964 easy, 1,080 medium and 690 hard questions.
4. **Credits headings.** `/credits` heads each entry `Photograph by <author>`. The generated
   notice says `Resized thumbnail.` and preserves its licence/ShareAlike statement, without
   repeating a filename. The all-74-photos test identifies individual entries by source URL
   as well as heading, since an author may supply several photographs.
5. **Decoded cache.** `apps/web/src/session-loading.ts` clears the cache when the next match
   is prepared and prunes it to that match's declared assets at loading (including an empty
   match). It retains deduplication/retry. A stale rejected decode cannot evict a replacement
   promise. The new cache test loads successive disjoint and empty asset sets and proves
   old images are decoded again rather than retained indefinitely.
6. **Cleanups.** Removed the unused `pictureLabel`. The builder still groups photograph
   attribution by file, but increments its question total on every use. A two-question,
   one-file regression test requires a credit count of two.
7. **Measurement and checks.** The table below replaces the earlier Round 6b observations;
   those figures describe the old selector, before this quota and regrade.

### Round 7 transfer and picture counts

Re-ran the production Vite bank plugin (hashed photograph URLs), selector and normal sfc32
RNG. All categories, mixed regions, no recent questions; seeds 1–1,000 independently for
**each** length/difficulty pair. Each sampled selection was also checked for its quota and
spacing. Mean bytes are rounded; totals are conservative uncompressed chunk-plus-selected-
image bytes, not measured network transfer. The last column repeats the prior stress case:
seed 42 with every plain question marked recent, shown as bytes / picture questions.

| Length | Difficulty | Picture questions, min–max | Mean bytes | Largest bytes | Picture-heavy seed 42 |
| --- | --- | ---: | ---: | ---: | ---: |
| 10 | Easy | 2–3 | 929,732 | 1,160,463 | 1,161,671 / 5 |
| 10 | Mixed | 2–3 | 931,319 | 1,116,471 | 1,112,928 / 5 |
| 10 | Hard | 2–2 | 925,352 | 1,052,977 | 1,157,596 / 5 |
| 30 | Easy | 2–6 | 945,017 | 1,350,640 | 1,972,076 / 14 |
| 30 | Mixed | 2–5 | 937,615 | 1,234,093 | 1,964,007 / 15 |
| 30 | Hard | 2–4 | 925,799 | 1,093,851 | 1,596,972 / 10 |
| 50 | Easy | 2–8 | 983,288 | 1,408,178 | 1,972,076 / 14 |
| 50 | Mixed | 2–6 | 950,081 | 1,362,400 | 1,964,007 / 15 |
| 50 | Hard | 2–4 | 927,371 | 1,109,189 | 1,596,972 / 10 |

All 16 chunks now total **758,133 B**. Two source-cap photographs add at most **300,000 B**
(2 × 150,000), for **1,058,133 B** including all chunks. The actual two largest distinct bank
photos add **297,997 B**, giving **1,056,130 B**. Extra selected images remain charged before
acceptance; the hard per-match ceiling stays **2,000,000 B**. Picture questions that share a
file charge that image once. Actual photo inventory is unchanged: 74 files / 6,450,257 B.

### Round 7 grading reasons (amended in Round 8)

| Question | Answer | Grade | Reason |
| --- | --- | --- | --- |
| pic-0001 | Merlion | easy | The lion head and fish body identify the Merlion; the other options are buildings or a wheel. |
| pic-0002 | Marina Bay Sands | easy | Three hotel towers joined by a roof deck distinguish Marina Bay Sands from the other hotels. |
| pic-0003 | Esplanade | hard | Similar cultural buildings require local landmark knowledge. |
| pic-0004 | Singapore Flyer | easy | The large observation wheel separates the Flyer from gardens and bridges. |
| pic-0005 | Jewel Changi | medium | Cloud Forest also has an indoor waterfall under glass; the circular roof opening the water falls through is Jewel's, and players must notice it. |
| pic-0006 | Henderson Waves | medium | Regional pedestrian landmark. |
| pic-0007 | Supertree Grove | easy | The tall artificial tree structures distinguish Supertree Grove from the listed parks. |
| pic-0008 | Helix Bridge | medium | Regional bridge design. |
| pic-0009 | Raffles Hotel | medium | Regional hotel architecture. |
| pic-0010 | ArtScience Museum | medium | Regional cultural landmark. |
| pic-0011 | Chicken rice | medium | Pale chicken and plain rice must be distinguished from other rice meals, including nasi lemak and fried rice. |
| pic-0012 | Laksa | medium | Regional noodle dish. |
| pic-0013 | Satay | easy | Meat threaded on skewers separates satay from wrapped fish, rolls and mixed salad. |
| pic-0014 | Roti prata | medium | Regional flatbread identification. |
| pic-0015 | Kaya toast | easy | The thin toast sandwich and accompanying breakfast distinguish kaya toast from the other bread dishes. |
| pic-0016 | Chilli crab | hard | Crab sauces can look alike in a photograph. |
| pic-0017 | Ice kacang | easy | The mound of coloured shaved ice with toppings separates ice kacang from pudding and ice cream. |
| pic-0018 | Nasi lemak | medium | Regional rice dish. |
| pic-0019 | Popiah | medium | Regional fresh roll. |
| pic-0020 | Ondeh ondeh | hard | Similar regional sweets require close food knowledge. |
| pic-0021 | Smooth-coated otter | hard | Species identification requires close regional wildlife knowledge. |
| pic-0022 | Oriental pied hornbill | hard | Identifying the hornbill species requires close bird knowledge. |
| pic-0023 | Common mynah | hard | Similar dark birds require close species knowledge. |
| pic-0024 | Water monitor | medium | Regional reptile identification. |
| pic-0025 | Red junglefowl | hard | Junglefowl and domestic-looking birds can be confused. |
| pic-0026 | HDB flats | easy | Repeated high-rise residential blocks distinguish HDB flats from low-rise houses and warehouses. |
| pic-0027 | Shophouses | easy | Narrow adjoining facades with ground-floor shops distinguish shophouses from towers and factories. |
| pic-0028 | Trishaw | medium | Regional transport vocabulary. |
| pic-0030 | Void deck | medium | Regional housing feature. |
| pic-0031 | Eiffel Tower | easy | The tapering lattice tower and broad arched base distinguish the Eiffel Tower from the other towers. |
| pic-0032 | Taj Mahal | easy | The white central dome and four minarets distinguish the Taj Mahal from the other Indian buildings. |
| pic-0033 | Great Wall of China | easy | The brick watchtowers along a wall that climbs a steep mountain ridge are the Great Wall's; Hadrian's Wall is low stone without towers, and the other options are city walls. |
| pic-0034 | Sydney Opera House | easy | The cluster of white sail-shaped shells identifies Sydney Opera House among the other venues. |
| pic-0035 | Colosseum | easy | The oval tiered arcade separates the Colosseum from temples and the Roman Forum. |
| pic-0036 | Leaning Tower of Pisa | easy | The visibly leaning cylindrical bell tower distinguishes Pisa from the other towers. |
| pic-0037 | Statue of Liberty | easy | The raised torch and crown distinguish Liberty from the other statues. |
| pic-0038 | Pyramids of Giza | easy | The large stone pyramids in open desert distinguish Giza from the other archaeological sites. |
| pic-0039 | Machu Picchu | medium | Recognisable but specialised archaeological site. |
| pic-0040 | Petra | medium | Recognisable but specialised archaeological site. |
| pic-0041 | Angkor Wat | hard | Similar temple complexes require close architectural knowledge. |
| pic-0042 | Mount Fuji | easy | The isolated snow-capped symmetrical cone is the familiar view of Fuji among these mountain options. |
| pic-0043 | Uluru | medium | Recognisable regional rock formation. |
| pic-0044 | Grand Canyon | medium | Recognisable but specialised canyon landscape. |
| pic-0045 | Stonehenge | medium | Recognisable prehistoric monument. |
| pic-0046 | Tower Bridge | medium | Naming Tower Bridge requires resolving the common London Bridge mix-up, despite its visible twin towers. |
| pic-0047 | Golden Gate Bridge | easy | The red suspension towers distinguish Golden Gate from the stone, bascule and arch bridges listed. |
| pic-0048 | Christ the Redeemer | easy | The monumental figure with arms extended sideways identifies Christ the Redeemer among these statues. |
| pic-0049 | Santorini | medium | Regional island architecture. |
| pic-0050 | Burj Khalifa | easy | The very slender stepped spire distinguishes Burj Khalifa from the other skyscrapers. |
| pic-0051 | Giant panda | easy | Black eye patches and white fur distinguish the giant panda from the other bears. |
| pic-0052 | Red panda | medium | Less familiar animal identification. |
| pic-0053 | Giraffe | easy | The very long neck and spotted coat distinguish the giraffe from the other hoofed animals. |
| pic-0054 | Zebra | easy | The full-body black-and-white stripes distinguish the zebra from the other equids and okapi. |
| pic-0055 | African elephant | easy | The trunk and broad ears distinguish the elephant; no other elephant species is offered. |
| pic-0056 | Emperor penguin | hard | Similar penguin species require close visual knowledge. |
| pic-0057 | Flamingo | easy | Pink plumage and the curved bill separate the flamingo from the other long-legged birds. |
| pic-0058 | Peacock | easy | The spread eye-spotted tail distinguishes the peacock from the other large birds. |
| pic-0059 | Clownfish | easy | Orange colouring with broad white bands distinguishes the clownfish from the other reef fish. |
| pic-0060 | Sunflower | easy | The large dark central disc surrounded by yellow petals separates the sunflower from the other flowers. |
| pic-0061 | Venus flytrap | medium | Specialised carnivorous plant. |
| pic-0062 | Pitcher plant | medium | Specialised carnivorous plant. |
| pic-0063 | Saturn | easy | The prominent ring system distinguishes Saturn from the other planet images implied by these options. |
| pic-0064 | Jupiter | easy | The broad cloud bands and Great Red Spot distinguish Jupiter from the other planets listed. |
| pic-0065 | Moon | easy | The familiar grey cratered lunar disc distinguishes the Moon from the listed planets. |
| pic-0066 | Violin | easy | The small bowed wooden instrument with a chin rest distinguishes the violin from larger strings and mandolin. |
| pic-0068 | Trumpet | easy | The compact brass instrument with three valves distinguishes the trumpet from slide and coiled instruments. |
| pic-0069 | Trombone | easy | The long extending slide distinguishes the trombone from the three valved brass alternatives. |
| pic-0070 | Accordion | medium | Similar free-reed instruments require some familiarity. |
| pic-0071 | Saxophone | easy | The curved brass body with keys distinguishes the saxophone from the straight woodwind alternatives. |
| pic-0072 | Grand piano | medium | A horizontal keyboard case must be distinguished from a harpsichord as well as upright piano and celesta. |
| pic-0073 | Bagpipes | easy | The air bag and multiple projecting pipes distinguish bagpipes from single pipes and panpipes. |
| pic-0074 | Tabla | medium | Regional percussion instrument. |
| pic-0075 | Guzheng | hard | Similar Chinese plucked instruments require close knowledge. |
| pic-0076 | Drainage canal | easy | The narrow concrete-lined channel distinguishes a drainage canal from a reservoir, pool and marina. |

### Round 7 checks

Run **one at a time**, `VITEST_MAX_WORKERS=2`, below the 15-minute limit. The final five
checks ran in the requested order; DOM/browser tests were excluded from Vitest.

1. Scoped Vitest on content/rabakz, games/rabakz, and touched app unit-test files:
   **671 passed, 35 files**, 45.30 s (45.67 s including wrapper). Earlier runs exposed old
   expectations for public credits, filename headings and photo-free default matches;
   those assertions now reflect the authorised behaviour.
2. `pnpm --filter @kaki/content-rabakz build -- --out /tmp/r13-build`: **passed**, 0.96 s;
   2,734 questions / 16 chunks / 74 pictures, zero errors, **35 warnings**, including the
   non-blocking pic-0031 attribution review. The other warnings are pre-existing content
   review items.
3. `pnpm exec tsc -b tsconfig.build.json`: **passed**, 19.23 s.
4. ESLint on every changed/new TS/TSX file, including the unrun DOM test: **passed**, 7.79 s,
   zero warnings. Initial lint found three numeric template interpolations in new tests;
   those now explicitly use `String`.
5. `pnpm --filter @kaki/content-rabakz stats`: **passed**, 0.66 s; 74 picture questions,
   2,734 total; 35 non-blocking warnings.

The separate 9,000-selection byte/count measurement passed in 7.08 s. `git diff --check`
passed. No full verify, browser, UAT, install, network, commit or push was run.

### Round 7 Close-out and Requests

Requested implementation and non-browser checks are complete. Integrator: run the written
`apps/web/src/rabakz-picture.dom.test.ts` and inspect the reveal credit/long-credit fit.
Browser/UAT acceptance remains unclaimed. The integrator owns decision logging and trackers
under the supplied brief. No additional implementation approval is requested.

## Round 8 — Review 2 fixes

Requirement IDs: RZ-002, RZ-015, RZ-021, RZ-024. Review:
`../_briefs/R-13.review2.md`; D-320 (amended) was read from local `main`.
The Round 8 brief overrides the usual commit/full-verify/UAT steps: no commits,
network, installs or browser runs; only the five requested checks, sequentially.

1. **Fresh pictures only (RZ-002, RZ-015).** The quota considers fresh pictures
   exclusively, relaxing the mix within that fresh pool if needed. Recent pictures
   remain eligible through the ordinary oldest-first fallback after fresh questions
   are exhausted. Tests cover one fresh picture with many recent pictures while text
   remains, two successive Hard + Music matches with a one-picture pool, and eventual
   recent-picture reuse after fresh questions run out.
2. **Stable reveal (RZ-021, RZ-024).** An empty, aria-hidden credit row reserves a
   fixed 34 px token height throughout the question. The same row holds the credit
   at reveal, with a fast ease-out opacity entrance; reduced motion removes it.
   `games/rabakz/host/picture.dom.test.ts` compares the image rectangle before and
   after reveal at 1920 × 1080 and 1280 × 720, with both motion preferences.
   This DOM test is written and type-checked, **not run**, as requested.
3. **Single attribution prefix (RZ-024).** The TV renders the supplied credit
   followed by ` · <licence>`, with no added prefix. The DOM fixture uses pic-0072's
   exact `Photo: © Copyright Steinway & Sons` credit and checks the complete string.
4. **Seeded positions (RZ-002).** Each picture receives a seeded offset within its
   band, bounded by the preceding picture and the space needed for later pictures.
   Question one stays text and pictures never touch. Across 1,000 seeds for each
   supported match length (10, 30, 50), the two-picture test covers every index from
   1 through count−1 and checks determinism and spacing. A further 1,000-seed
   picture-heavy test checks spacing when selection approaches its half-match cap.
5. **Grades (RZ-021).** The Round 7 table above is amended with individual reasons
   for every easy picture. Chicken rice (pic-0011), Tower Bridge (pic-0046) and grand
   piano (pic-0072) move to medium: distinguishing the rice meals, the London Bridge
   name confusion and the harpsichord alternative each need more than broad subject
   recognition. Their question JSON changes only `difficulty`.

Current picture grades: **39 easy / 25 medium / 10 hard = 74**.
Current whole-bank grades: **961 easy / 1,083 medium / 690 hard = 2,734**.
Round 7's check and transfer tables remain historical; the grading table is explicitly
marked as amended in this round.

### Round 8 checks

All requested commands use `VITEST_MAX_WORKERS=2`, run one at a time and have a
900-second subprocess deadline. DOM tests and browser tests are excluded from Vitest.

1. **Vitest passed:** 32 files, 655 tests, 24.12 s. Command:
   `pnpm exec vitest run content/rabakz games/rabakz --exclude '**/*.dom.test.ts' --exclude '**/*browser*' --maxWorkers 2`.
   The first run exposed an invalid 20-question test setting; corrected to the supported
   30-question length before this passing run.
2. **Content build passed:**
   `pnpm --filter @kaki/content-rabakz build -- --out /tmp/r13-build`;
   2,734 questions, 16 chunks, 74 pictures, zero errors, 35 existing warnings.
3. **TypeScript passed:** `pnpm exec tsc -b tsconfig.build.json`, including the new
   DOM test. Initial checks caught Vite resolution and callback typing in that test;
   it now resolves the web app's existing Vite installation through `createRequire`
   and a small fixture-bundle interface. Checked again after the lint fixes.
4. **ESLint passed:** changed files plus the new DOM test, using `--no-warn-ignored`
   for files outside ESLint's configured types. Initial runs caught the duration
   string conversion and fixture typing/style issues; all corrected, no suppressions.
5. **Stats passed:** `pnpm --filter @kaki/content-rabakz stats`; counts as above,
   every launch size met, zero errors and the same 35 existing warnings (34
   same-options warnings and pic-0031's pre-reveal attribution notice).

No check reached its 15-minute deadline. No DOM/browser test, UAT, performance run,
full `pnpm verify`, installation, network operation or commit was performed.

### Round 8 Close-out and Requests

All five review findings are addressed in the permitted paths. The amended D-320
ruling resolves the former quota/recency conflict. Integrator review and the unrun
DOM assertions remain for Claude, followed by the batch UAT required by D-318.
The pre-existing untracked `content/rabakz/staging-review/` directory was left alone.

## Review 3 (integrator)

- pic-0005 (Jewel Changi) is regraded medium: Cloud Forest also has an indoor waterfall under glass. pic-0033's reason is corrected: Hadrian's Wall is rural too, so the difference is the watchtowers and the steep climb. Picture grades are now 38 easy, 26 medium and 10 hard.

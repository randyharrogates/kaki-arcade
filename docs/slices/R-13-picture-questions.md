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

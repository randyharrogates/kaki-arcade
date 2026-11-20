# R-13 — Picture questions, round 3

Requirements: RZ-002, RZ-024; attribution RZ-021 and free licences RZ-025.
Decisions: D-042, D-315. Branch: `issue/R-13-picture-questions`.

## Implementation

Imported all 47 integrator-approved photos from `staging-review/`, retaining that folder
unchanged and untracked. Images are copied byte for byte under the neutral spec filenames.
Question ids retain the spec ids (`pic-0001`, etc.), which satisfy the bank's slug rule.
Each question has four distinct options, an answer, difficulty, region, original source note
and complete picture metadata. Added counts: Singapore places 7, food 6, nature 2, life 4;
geography 14, science and nature 11, music 3.

Acted on every review note: pic-0003 is hard and describes the close-up roof shades;
pic-0008 excludes Marina Bay Sands; pic-0055 excludes Asian elephant and uses three distinct
other animal distractors. Credits are author names, at most 80 characters; machine-generated
attribution boilerplate and locations were removed. Commons source URLs retain their original
titles, including answers: these URLs are allowed by the README and withheld before reveal.

`CREDITS.md` lists all 47 files, authors, exact licences with versioned links and Commons pages.
The builder adds one credit entry per photograph, using existing credit fields (`dataset` for
the author, `url` for the Commons page, and filename plus thumbnail/ShareAlike notice in
`notice`). No schema or contract changed. Original question source notes remain original.
Tests cover generated picture credits and retain the OTDB attribution assertions independently
of the new photo credits.

All 28 rejected specs have narrower searches based on the review reasons. The second search
repeats the subject with `filetype:bitmap`; neither search has been tried on the network.
ERP gantry is replaced by drainage canal (new id pic-0076, file stem view-0076), in Singapore
life: the readable ERP label would reveal the answer. Other subjects retain their ids.

| Rejected/replacement id | Primary search |
|---|---|
| pic-0002 | Marina Bay Sands hotel three towers SkyPark |
| pic-0006 | Henderson Waves bridge wooden ribs Singapore |
| pic-0009 | Raffles Hotel Singapore courtyard veranda no sign |
| pic-0011 | Hainanese chicken rice sliced chicken rice plate |
| pic-0015 | Kaya toast butter coconut jam sandwich |
| pic-0019 | Popiah fresh spring rolls sliced filling |
| pic-0020 | Ondeh ondeh green coconut balls dessert |
| pic-0021 | Smooth coated otter Lutrogale perspicillata animal portrait |
| pic-0022 | Oriental pied hornbill Anthracoceros albirostris perched bird |
| pic-0024 | Asian water monitor Varanus salvator full body lizard |
| pic-0029 → pic-0076 | Singapore concrete drainage canal residential park |
| pic-0033 | Great Wall China ridge panoramic watchtowers |
| pic-0038 | Pyramids Giza Egypt desert three pyramids |
| pic-0039 | Machu Picchu Peru terraces ruins panorama |
| pic-0040 | Treasury Al-Khazneh Petra facade |
| pic-0041 | Angkor Wat Cambodia five towers reflection facade |
| pic-0045 | Stonehenge standing stones circle daylight |
| pic-0051 | Giant panda Ailuropoda melanoleuca bamboo animal |
| pic-0054 | Plains zebra Equus quagga full body animal |
| pic-0056 | Emperor penguin Aptenodytes forsteri Antarctica ice adult |
| pic-0061 | Dionaea muscipula Venus flytrap open traps plant |
| pic-0066 | Violin instrument isolated four strings bow |
| pic-0067 | Concert harp instrument triangular frame strings |
| pic-0068 | B flat trumpet instrument three piston valves |
| pic-0070 | Accordion instrument bellows keyboard isolated |
| pic-0072 | Grand piano instrument open lid full view |
| pic-0073 | Great Highland bagpipes instrument photograph |
| pic-0074 | Tabla pair drums dayan bayan instruments |

`fetch-pictures.ts --candidates N` saves up to N distinct candidates, with numbered stems
when N > 1; the default keeps the original unnumbered naming. Search results are deduplicated
across searches, all saved candidates appear in the report, and a later download error retains
earlier saved candidates in the report. Technical eligibility still requires human visual
review. Mocked tests cover multiple results, deduplication, exhaustion, limit, invalid values,
CLI files/report and partial download failure. No network calls were made.

## Validation

Checks ran one at a time, in the requested order, with `VITEST_MAX_WORKERS=2` and a
900-second timeout. No check reached its timeout.

1. `pnpm exec vitest run content/rabakz games/rabakz`: **634 passed, 1 failed**, 30 files
   (29 passed). All content tests passed. The failure is
   `games/rabakz/src/rules/shuffle.test.ts:48`: source-position shuffle balance is
   0.2393148148148148, below the strict 0.24 lower bound. That test reads the expanded real
   bank; neither the test nor game code was changed because both are outside scope.
2. `pnpm --filter @kaki/content-rabakz build -- --out /tmp/r13-build`: passed,
   2,707 questions, 16 chunks, 47 pictures, zero errors and 34 same-options warnings
   on existing text questions. All 47 generated picture credits were additionally compared
   with the reviewed report; source URLs/licences and required ShareAlike notices match.
3. `pnpm exec tsc -b tsconfig.build.json`: passed.
4. ESLint on all six changed TypeScript files: passed after replacing the literal licence
   regular-expression test with `includes()` as requested by the lint rule.
5. `pnpm --filter @kaki/content-rabakz stats`: passed (without `--check`), reporting the
   expected 13-picture launch shortfall. Output below, excluding the repeated warning details.

The first test run caught a duplicate elephant distractor and old assertions assuming no photo
credits. These were corrected; output-folder protection still verifies refusal without writes
and now accepts the more specific pictures-source protection diagnostic. Fetch tests cover
all saved report entries even if a later download fails. The final bank was also checked to
contain exactly the 47 approved ids and byte-identical copies of all approved images.

```text
$ node --import ./scripts/register.ts scripts/stats.ts
Rabakz question bank

Category                         easy     medium       hard    general  singapore    picture      total
arts-and-literature                56         85         51        192          0          0        192
film-and-tv                       107         79         54        240          0          0        240
games-comics-and-anime            106         54         77        237          0          0        237
general-knowledge                 134         99         40        272          1          0        273
geography                          90        119         60        267          2         14        269
history                            74        148         83        302          3          0        305
music                              90         91         62        243          0          3        243
science-and-nature                101        133         87        321          0         11        321
singapore-arts-and-sport            9         23         15          0         47          0         47
singapore-food                     25         22         16          0         63          6         63
singapore-history                  10         17         23          0         50          0         50
singapore-life                     26         21          8          0         55          4         55
singapore-nature                   14         19         15          0         48          2         48
singapore-places                   24         19         18          0         61          7         61
sport                              42         44         17        103          0          0        103
technology                         60         85         55        200          0          0        200
All                               968       1058        681       2377        330         47       2707

By type: multiple choice 2660, true or false 0, picture 47
Written for Kaki Arcade: 365. From datasets: 2342.
  Open Trivia Database (CC BY-SA 4.0): 2342
  Diego Delso (CC BY-SA 4.0): 1
  Inkwina (CC BY-SA 3.0): 1
  Uwe Aranas (CC BY-SA 3.0): 1
  Mike Peel (CC BY-SA 4.0): 1
  Mustang Joe (CC0 1.0): 1
  Diego Delso (CC BY-SA 4.0): 1
  Basile Morin (CC BY-SA 4.0): 1
  JaventheAlderick (CC BY-SA 4.0): 1
  PattayaPatrol (CC BY-SA 4.0): 1
  Jpatokal (CC BY-SA 3.0): 1
  Dekcuf (CC BY-SA 2.0): 1
  Orderinchaos (CC BY-SA 4.0): 1
  Exdintary (CC BY-SA 4.0): 1
  Andrew Thomas (CC BY-SA 2.0): 1
  Lip Kee (CC BY-SA 2.0): 1
  ProjectManhattan (CC BY-SA 3.0): 1
  Basile Morin (CC BY-SA 4.0): 1
  Terence Ong (CC BY 2.5): 1
  Yuqiao (CC BY 4.0): 1
  Getfunky Paris (CC BY 2.0): 1
  Matthew T Rader (CC BY-SA 4.0): 1
  BennyG3255 (CC BY-SA 4.0): 1
  Ank Kumar (CC BY-SA 4.0): 1
  MHoser (CC BY-SA 4.0): 1
  William Warby (CC BY 2.0): 1
  Romain Guy (CC0 1.0): 1
  Dietmar Rabich (CC BY-SA 4.0): 1
  Tuxyso (CC BY-SA 3.0): 1
  Diliff (CC BY-SA 3.0): 1
  Frank Schulenburg (CC BY-SA 4.0): 1
  Donatas Dabravolskas (CC BY-SA 4.0): 1
  Giles Laurent (CC BY-SA 4.0): 1
  Sergei Gussev (CC BY 2.0): 1
  Mathias Appel (CC0 1.0): 1
  Byrdyak (CC BY-SA 4.0): 1
  Timothy Akolamazima (CC BY-SA 4.0): 1
  Giles Laurent (CC BY-SA 4.0): 1
  M.S Dulan De Silva (CC BY-SA 4.0): 1
  Diego Delso (CC BY-SA 4.0): 1
  George Chernilevsky (CC BY 4.0): 1
  geoff mckay (CC BY 2.0): 1
  NASA / JPL-Caltech / SSI / Cornell (Public domain): 1
  NASA, ESA, J. Nichols (Public domain): 1
  NASA (Public domain): 1
  Jonathanischoice (CC BY 4.0): 1
  TR001 (CC BY-SA 3.0): 1
  Glenn Francis (CC BY-SA 4.0): 1

True-or-false answers: True 0, False 0 (shown in the fixed order True, False)
Four-option answers by source position: 2467 / 77 / 90 / 73 (not a fault: the game shuffles these)
Pictures: 47 file(s), 4419330 bytes, largest 149709

Launch sizes (RZ-024)
  Questions in total     2707 of 1500  met
  Singapore pack          330 of 200   met
  Picture questions        47 of 60    short by 13

All chunks together: 742944 bytes uncompressed, 37% of the 2 MB match budget (RZ-020) before pictures.
The bank is not yet at launch size.
Warnings: 34 (same-options; all on existing text questions)
```

## Round 2 close-out (historical)

Round 2 implementation is ready for integrator review; 47/60 picture questions are present,
13 short of RZ-024 until replacements are approved. No dependencies, shared trackers,
contracts, lockfile, commits or network operations. Staging is retained for the integrator.

## Round 2 requests (historical)

Integrator: fetch replacement candidates on a networked machine with `--candidates 3`, review
the images and attribution, then return approved selections. Investigate the existing game
shuffle test's deterministic balance threshold; it is outside this issue's permitted paths.


## Round 3 implementation

Requirements: RZ-024, RZ-002, RZ-021, RZ-025. Added the seven integrator-selected
round 3 photographs: pic-0011, pic-0022, pic-0038, pic-0040, pic-0054, pic-0073
and pic-0074. Moved the selected JPEGs byte for byte to their neutral spec filenames
under `pictures/`; `staging-review/` remains untracked. Inspected all seven selected
images locally. Each question uses answer-free alt text, a plain author credit, the
reviewed licence and Commons source URL. Added all seven rows to `CREDITS.md`.
The fetched answer-leak flags concern source metadata; source URLs remain withheld
before reveal under the existing pipeline.

The first scoped test run caught a length-giveaway warning for pic-0022. Its distractors
are now Toco toucan, White-throated kingfisher and Common mynah, in both the spec and
question bank. The correct answer remains Oriental pied hornbill.

All 21 still-needed specs retain their subjects, ids, categories, four options and answers.
Replaced each over-specific search list with two or three searches of two or three words.
No searches were executed; these are prepared for the integrator's next fetch and review.

| Spec id | New searches |
|---|---|
| pic-0002 | Marina Bay Sands; Marina Bay hotel |
| pic-0006 | Henderson Waves; Henderson Waves Singapore |
| pic-0009 | Raffles Hotel; Raffles Hotel Singapore |
| pic-0015 | Kaya toast; Kaya toast Singapore |
| pic-0019 | Popiah Singapore; Popiah rolls |
| pic-0020 | Ondeh ondeh; Onde onde |
| pic-0021 | Smooth-coated otter; Lutrogale perspicillata |
| pic-0024 | Water monitor; Varanus salvator |
| pic-0076 | Singapore canal; Singapore drainage canal; Alexandra canal Singapore |
| pic-0033 | Great Wall; Great Wall China |
| pic-0039 | Machu Picchu; Machu Picchu Peru |
| pic-0041 | Angkor Wat; Angkor Wat Cambodia |
| pic-0045 | Stonehenge monument; Stonehenge Wiltshire |
| pic-0051 | Giant panda; Panda bear |
| pic-0056 | Emperor penguin; Aptenodytes forsteri |
| pic-0061 | Venus flytrap; Dionaea muscipula |
| pic-0066 | Violin instrument; Violin bow |
| pic-0067 | Concert harp; Pedal harp |
| pic-0068 | Trumpet instrument; Trumpet brass |
| pic-0070 | Accordion instrument; Piano accordion |
| pic-0072 | Grand piano; Grand piano open |

## Round 3 validation

Checks ran one at a time in the requested order, with `VITEST_MAX_WORKERS=2` and
900-second limits. None timed out. No whole-repo Vitest or verify run was made.

1. `pnpm exec vitest run content/rabakz games/rabakz`: **635 passed**, 30 files.
   First run: 634 passed, one failed on the pic-0022 length giveaway; fixed above.
   The previous round's shuffle-balance failure does not reproduce with this bank.
2. `pnpm --filter @kaki/content-rabakz build -- --out /tmp/r13-build3`: passed;
   2,714 questions, 16 chunks, **54 pictures**, zero errors, 34 existing same-options
   warnings on text questions.
3. `pnpm exec tsc -b tsconfig.build.json`: passed.
4. ESLint on changed `.ts` files: not applicable; no TypeScript files changed.
5. `pnpm --filter @kaki/content-rabakz stats`: passed; **54 picture questions**, six
   short of the 60 required by RZ-024. The 21 revised specs await fetch and visual review.

## Close-out

Round 3 is ready for integrator review: all seven chosen photos are imported with credits,
and all 21 remaining specs have short searches. Changes stay within `content/rabakz/`
and this slice note. No network, installs, dependencies or commits. Staging remains untracked.

## Requests

Integrator: fetch the 21 revised specs, review the candidates and return approved picks.
At least six more approved photos are needed to meet RZ-024.

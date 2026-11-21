# A-12 round 1 — Original music composer and style samples

Goal: provide three reproducible original style loops for Randy's D-300 choice.
Requirements: PP-034, RZ-035 and TR-063, partially covered by composition tooling
and samples; playback and the full per-game/per-venue set remain future work.
PERF-023 governs eventual round loading and the combined 8,000,000-byte asset budget.

## Delivered files

- `tools/music/compose.py`: dependency-free Python 3 synthesis, validation, WAV
  writing, system ffmpeg encoding and byte/duration reporting.
- `tools/music/test_compose.py`: unittest signal, WAV determinism and validation checks.
- `assets/src/music/sample-a-kopitiam.json`: warm FM keys, walking bass, brushed
  noise and a sparse metallic answer; 84 BPM, 12 bars, C major / A minor.
- `assets/src/music/sample-b-arcade.json`: light odd-harmonic chip lead, clean
  bass, claps and kick; 120 BPM, 16 bars, C major.
- `assets/src/music/sample-c-gamelan.json`: inharmonic metallophone ostinato and
  answering pentatonic hook, bass and light percussion; 100 BPM, 16 bars,
  D major pentatonic. This uses a synthetic timbre, not a sampled traditional ensemble.

All notes, arrangements and synthesis are newly authored for this brief, with no
quoted melody, existing game reference, sample library or downloaded audio.
The JSON scores and renderer are the reproducible sources; `assets/dist/music/`
is generated and intentionally left available for the integrator.

## Score format (version 1)

Each JSON object declares `version`, `title`, `tempo` (quarter notes/minute),
`key` (descriptive metadata), `bars` (4/4), integer `seed`, and `instruments`.
Each instrument declares `voice`, `gain` (0..1), `pan` (-1 left to +1 right),
`patterns` (named lists of events) and `arrangement` (one pattern name per bar).
An event is `[beat, MIDI_note, duration_in_beats, velocity]`. Beat zero starts
the bar; fractional beats are allowed. Notes may release beyond the bar.
Drum voices ignore MIDI pitch. The key field documents the composition; it does
not transpose notes or constrain them automatically.

Voices: `keys` (decaying electric-piano FM), `bass` (plucked sine/harmonic),
`chip` (band-limited odd harmonics), `metal` (decaying inharmonic partials),
`brush` (low-pass seeded noise), `clap` (high-pass seeded noise bursts), and
`kick` (decaying swept sine). Smooth attacks and releases suppress note clicks.
A fixed local random seed and stable event traversal make the PCM deterministic;
noise hits are cached along with tonal voices. Cross-machine Python/libm versions
can change floating-point rounding; byte identity is tested within one environment.
Compressed-container byte identity is not promised across ffmpeg versions.

The renderer circularly adds release tails back into the beginning, preserving the
full bar length. It removes DC, softly saturates the mix, and scales towards
-16 dBFS stereo RMS (an approximation, not measured integrated LUFS), constrained
by a -1.1 dBFS sample peak ceiling. It emits 48 kHz stereo 16-bit PCM WAV into a
system temporary directory, then removes the WAV when encoding finishes.
System ffmpeg encodes libopus/WebM and AAC/M4A, both requested at 96 kbit/s;
variable bitrate and container overhead make actual sizes differ.

## Commands and measured outputs

From the repository root:

```sh
python3 -m unittest discover tools/music
python3 tools/music/compose.py assets/src/music/sample-a-kopitiam.json
python3 tools/music/compose.py --all
```

The two requested checks ran sequentially, each with an outer 600-second timeout;
neither timed out. Unittest: **3 tests passed**, 26.858 s test time, 27.12 s wall
time. Full render: **passed**, 20.81 s composer time, **20.93 s wall time** including
all six encodes on this machine. No install, commit or `pnpm verify` was run,
as explicitly requested for this round.

| Sample | Duration (PCM loop) | Generated path | Bytes |
|---|---:|---|---:|
| A — Kopitiam lo-fi | 34.285708 s | `assets/dist/music/sample-a-kopitiam.webm` | 486,679 |
| A — Kopitiam lo-fi | 34.285708 s | `assets/dist/music/sample-a-kopitiam.m4a` | 433,458 |
| B — Arcade bright | 32.000000 s | `assets/dist/music/sample-b-arcade.webm` | 488,510 |
| B — Arcade bright | 32.000000 s | `assets/dist/music/sample-b-arcade.m4a` | 427,955 |
| C — Gamelan pop | 38.400000 s | `assets/dist/music/sample-c-gamelan.webm` | 629,723 |
| C — Gamelan pop | 38.400000 s | `assets/dist/music/sample-c-gamelan.m4a` | 494,803 |

Duration above is the intended loop frame count, rather than container padding.
Tests render all three complete scores and require 32..48 seconds, RMS between
-18 and -15.5 dBFS, peaks below -1 dBFS, and a first-to-last sample jump below
0.01 full scale on both channels (-40 dBFS). A shorter polyphonic/noisy score
is rendered repeatedly, including WAV headers, for byte identity. Invalid
schema, tempo, events, arrangement, gain, pan and voice cases are rejected.

## Later wiring plan — no wiring implemented

After Randy chooses a style, compose the final Ali Bomb and Rabakz loops and
one loop per Wok Kaki venue. Select one supported encoding per track, load and
decode it before round readiness, then create an AudioBufferSource with `loop = true`.
Schedule and connect it via `Sound.play(cue, 'music')` using the cue's supplied time
and output, so the existing saved Music level controls it. The current structural
`SoundContext` has no buffer-source/decode ports: the later integration must add
the required browser adapter/port support, rather than bypass the music bus.
Retain source handles for pause/resume offset, round transitions and teardown;
stop and disconnect on round exit. No fetching or decoding during play.

Include the selected codec's bytes alongside every other round asset in the
PERF-023 accounting, not both alternatives or all three audition samples. The
largest current encoding is 629,723 bytes; this is not proof that an entire round
fits. Check the final round total against 8,000,000 bytes before shipping.
Verify decoded Opus and Safari AAC loop duration/codec priming on target browsers;
the automated seam gate here covers the source PCM, not browser codec trimming.

## Close-out

PP-034, RZ-035, TR-063 (D-300 sample stage): renderer, score sources and tests
above are delivered. Both requested checks passed; generated audition files
remain in `assets/dist/music/`. No game or platform files, shared trackers,
lockfile or dependencies were changed. Automated results establish signal
properties, not musical approval; listening and Randy's choice remain pending.

Listening UAT for the integrator: audition each complete sample, repeat at least
three times across its boundary, compare on TV speakers at a consistent Music
level, and ask Randy which style suits each game before producing the full set.

## Requests

Randy's style choice and listening review; subsequent per-game/per-venue composition
and wiring slice, including browser decode/loop checks and complete round budgets.
No changes outside this round's lane are requested for the composer itself.

# A-12 round 2 / 2b — Approved tracks in the console

Requirements: PLAT-036, RZ-035, PP-034, TR-063; D-300, D-303, D-314.
The round 1 paths and future-work statements above are historical: the approved
scores now use the production `music-*` names. Their notes are unchanged.

## What the partial round 2 commit delivered

`23fe6d0` promoted the three scores, added build-time rendering/packing for WebM
Opus and M4A AAC, hash/size manifest entries and conservative round accounting.
It added a DOM-free platform buffer-loop player on the Music bus, one-second
equal-power crossfades, mute/slider handling and one-third pause ducking. Game
metadata declares A for Rabakz and B/C for Ali Bomb and Wok Kaki. The console
preloads/decodes before Start completes, selects menu A and match tracks, and
stores the next rotation index per game in the room snapshot. It also supplied
player/rotation/metadata tests and an initial real-room UAT script.

## What round 2b added

- Production publication of both hashed music codecs beside the built manifest;
  previously the publication plugin emitted only pictures. A publication test
  checks both codecs and rejects a path escaping the output directory.
- Kept TV gesture listeners armed when a preload-created AudioContext is already
  running. Sound status and both music/effects playback still require the TV's
  gesture. Remembered pause ducking before player creation; disposed adapters
  no longer start another preload. The development player hook is available
  before unlock as well as during playback.
- Adapter tests for preload silence, first-gesture playback, cached decode/fetch,
  immediate Music mute/restore, pause state and silent missing-track warnings.
  Tests exercise the host's actual Start/results/Play again hand-off and saved
  rotation, and the native equal-power curve/voice-cleanup path.
- Inline UAT handling while F-11 helpers are absent: cleared host sessionStorage,
  asserted silence before a trusted TV gesture, waited for unique controls through
  crossfades, used the current Back to game picker label and the final-screen
  Continue hand-off, and retried Ready against the phone's acknowledgement.
  This script deliberately uses the real clock: audio and Web Animations keep
  advancing and no paused-clock `waitFor` can deadlock host progress. Track state
  is read from the hook, never inferred from elapsed audio time. Named harness
  steps retain the six required A/A/A/B/C/B states in `music-tracks.json`.

## Rendered sizes and transfer accounting

Generated by `python3 tools/assets/pipeline.py --music`; no generated file was
hand-edited. Both codecs are published; the browser fetches only its supported
codec. Per-round accounting conservatively charges the larger codec per track,
including menu A and both B/C alternatives for either rotating game.

| Track | PCM duration | WebM bytes | M4A bytes |
|---|---:|---:|---:|
| music-a-kopitiam | 34.285708 s | 486,679 | 433,458 |
| music-b-arcade | 32.000000 s | 488,510 | 427,955 |
| music-c-gamelan | 38.400000 s | 629,723 | 494,803 |

Manifest: **464,972 bytes**. The following totals include that manifest, all
currently packed round art/data and the conservative music allowance. All are
below PERF-023's 8,000,000-byte limit; the pipeline also passed PERF-024.

| Packed round | Full bytes | Half bytes |
|---|---:|---:|
| Ali Bomb | 2,985,344 | 2,305,626 |
| Wok Kaki (shared round) | 4,614,838 | 3,198,904 |
| Kopitiam first shift | 4,713,488 | 3,240,674 |
| Zi char test kitchen | 4,756,010 | 3,257,912 |
| Rabakz (music and manifest only) | 951,651 | 951,651 |
| Empty/menu | 951,651 | 951,651 |

Rabakz question-bank/picture transfers are handled by its separate content loader
and are not represented by its new music-only manifest round. These figures
cover the existing packed manifest, not future art that has not been packed.
Raw entries, hashes and totals are saved in
`uat/evidence/A-12-music/checks/music-budget.json`.

## Checks

All requested checks run sequentially under an outer 600-second limit, with
`VITEST_MAX_WORKERS=2`; Vitest also uses `--maxWorkers=2` and the requested DOM,
layout-fixture and team-polish exclusions. Results are recorded below at close-out.
Logs: `uat/evidence/A-12-music/checks/`. No browsers, UAT, perf, full workspace
verify, installs or commits were run in this round, as instructed by the brief.

## Integrator commands and remaining acceptance

From this worktree, run the DOM regressions, real-room UAT and real-console
Ali Bomb performance capture **one at a time**:

```sh
export KAKI_PORT_WEB=6550 KAKI_PORT_SIGNAL=6551 KAKI_PORT_UAT=6552
VITEST_MAX_WORKERS=2 pnpm exec vitest run apps/web/src/sound-unlock.dom.test.ts apps/web/src/pause-panel.dom.test.ts apps/web/src/host-peek-poker.dom.test.ts --maxWorkers=2
pnpm uat -- A-12-music --phones 1 --out round-2b
pnpm perf -- controller
pnpm perf -- peek-poker-console --phones 8 --build production --host-browser chrome --slice A-12-music --out perf-peek-poker-r2b
```

The named DOM tests cover same-document TV unlock, shared pause/volume controls,
and the console's Starting → playing hand-off with no fetch/decode during play.
The UAT adds the actual music track sequence across all three games. Open every
screenshot before accepting; listen to loop wraps and crossfades on Chrome and
Safari, including AAC priming, pause/resume and slider zero/restore. Fake-context
unit tests establish scheduling, not audible codec seams or speaker quality.
Production Chrome perf requires the existing quiet-machine/display-rate guards.
The current Rabakz/Wok Kaki renderer scenarios are dev-fixture diagnostics and
do not exercise console music; they cannot establish music performance acceptance.

## Close-out — round 2b

Implementation and automated-check status are recorded below. Browser/audio UAT,
visual review, performance acceptance and independent review remain with Claude,
as required by the brief. Shared trackers and contracts were not edited.

## Requests — round 2b

1. **Closed by 994050ee — Foundation/build-budget lane:** update `tools/check_budgets.mjs` and its tests
   before production perf/full verify. `deployBundleSize` currently subtracts only
   manifest-named WebP atlases from the deployed shell total; it will count all six
   newly published music codecs against PERF-022 (2,879,729 gzip bytes for
   music alone, above the 1,500,000-byte shell limit). Validate music manifest paths,
   retain every codec in deployed output, charge the larger menu-A encoding once
   to the shell, and exclude B/C and the unused A alternative from shell transfer
   accounting. Keep all round music charged to PERF-023 by the pipeline. This file
   is outside the round's listed paths, so it is left for the integrator under
   PLAN §5's outside-lane request rule; no budget threshold should change.
2. **Closed by 994050ee — Foundation/asset-manifest contract owner:** expose the optional `music` map and
   round `music` lists in `tools/assets/manifest.d.ts` if consumers need typed
   access. Runtime adapters use a local structural type; that shared contract was
   not edited in this round.
3. Run the commands above, review their evidence, and check audible decoded loops
   on supported TV browsers. Rabakz/Wok Kaki need a real-console audio perf run
   when their corresponding console scenarios are available.

### Final automated results (round 2b)

| Check | Result | Wall time |
|---|---|---:|
| Vitest platform/web/assets, required exclusions, two workers | 119 files passed; 1,782 tests passed, 1 skipped | 134.43 s |
| Final music/host/publication regression run (after fixes) | 5 files, 51 tests passed | 3.93 s |
| `python3 -m unittest` from tools/music | 3 tests passed | 29.15 s |
| Pipeline `--music`, system ffmpeg, manifest/round validation | PERF-023/024 passed, 12 atlases | 20.30 s |
| `pnpm exec tsc -b tsconfig.build.json` (final tree, including UAT) | Passed | 36.26 s |
| ESLint on every changed TS/TSX/MJS file from rounds 2 and 2b | Passed, zero warnings | 5.12 s |
| Design lint | Passed | See check-results.txt |

No check reached its 600-second limit. Initial lint findings were corrected and
rerun; the final focused tests cover the player/adapter changes after those fixes.
Successful raw outputs are preserved in
`uat/evidence/A-12-music/checks/check-results.txt` (the individual `.log` files are
also retained locally). `git diff --check` passed.


# A-12 round 3 — Shell transfer accounting

Commit 994050ee closed round 2b requests 1 and 2: codec publication remains
complete, the shell charges menu A once, and the manifest contract exposes music.
PERF-022 gzip bytes: before 3,851,623; after 1,452,146; without music 968,988;
menu A 483,158. The remaining 47,854-byte headroom needs integrator tracking.
Evidence: `uat/evidence/A-12-music/checks/round3-shell.json`.

# A-12 round 4 — Review 1 fixes

Requirements: PLAT-036, RZ-035, PP-034, TR-063 (music), PERF-022/023; D-314.
Assigned findings 2, 4, 5, 6, 7, 9, 11 and 13: explicit PCM loop timing,
codec fallback, shared manifest/retry cache, optional music fault isolation,
metadata-derived track lists and missing-score errors, updated evidence/docs/names.
The composer signal suite now runs through Vitest and therefore `pnpm verify`.
No DOM/browser tests or full verify are authorised in this round.

## Close-out — round 4

Automated results and exact PCM loop measurements are saved in
`uat/evidence/A-12-music/checks/round4-results.txt`. Requested Vitest coverage passed
across the broad run and corrected pipeline rerun (141 files, 2,090 tests passed,
1 skipped); final focused regressions passed 51 tests in 15.76 s, including the
composer wrapper in 15.574 s. Standalone Python: 3 tests, 11.711 s; typecheck:
9.03 s; ESLint: 4.64 s, zero warnings. PCM frame counts at 48 kHz are
1,645,714 / 1,536,000 / 1,843,200, with matching explicit loop ends.
Browser listening and codec trimming validation remain pending with the integrator.
No commits, installs, network operations or shared tracker edits in this round.

## Requests — round 4

Integrator owns review items 1, 3, 8, 10 and 12, and the shared manifest contract's
new `frames` and `rate` fields (emitted on each codec entry). Keep browser/audio UAT
pending until the batch run and listening review.

# A-12 Round 5 — Review 2 fixes

Requirements: PLAT-036, RZ-035, PP-034, TR-063 (music), PERF-022/023; D-314.

- Replaced the nonexistent Rabakz `.rz-host` wait with R-08's `.rz-question`.
  Selection waits for Game settings and checks Teams off before Start. Ali Bomb
  waits for P-12's `.pp-table[data-phase="memorise"]`, including Play again.
  Wok Kaki waits for its visible cook picker, uses T-10's acknowledged Ready
  helper with the visible first tutorial step as its transition acknowledgement,
  then skips and waits for the hidden tutorial, public phase `play`, and canvas.
  The planned record remains A (lobby after TV gesture) → A (Rabakz) → A (picker)
  → B (Ali Bomb) → C (Play again) → B (Wok Kaki).
- Added named `MUSIC_PRELOAD_TIMEOUT_MS = 5000` in host-sound. Each cached preload
  races that deadline, warns once on timeout, releases its pending entry and
  manifest cache for retry, and ignores the expired attempt's late result.
  Fake-timer tests drive the real host Start gate through stalled manifest fetch,
  track fetch and decode, check `playing`, then retry and reject late playback.
- Added a TypeScript comparison of actual GameMeta music against pipeline TRACKS
  and attached round lists, including configured rounds and a venue fixture.
  The Python metadata reader accepts either quote style and whitespace, and fails
  with the meta path for unparseable music declarations instead of skipping them.
- The composer exposes RATE and frames(score); rendering and packing share that
  frame calculation. Music validation rejects missing/non-positive/non-integer
  frames/rate (including booleans). Tests cover helper/render agreement and invalid
  timing. Dropped the adapter cast after the integrator's contract update.
- Raised the composer child/test deadlines to 180/193 seconds for loaded verify;
  its assertion uses process exit status, preserving the full-score signal checks.

## Close-out — Round 5

The UAT script is **unrun since round 5**; batch execution belongs to D-318.
Deleted the failed `uat/evidence/A-12-music/round3/` folder. No listening, browser,
DOM or UAT acceptance is claimed. No installs, network, commits, contract changes,
shared tracker edits or generated asset writes were performed.

Checks ran one at a time, each bounded at 900 seconds, with
`VITEST_MAX_WORKERS=2` and `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`.
Logs: `uat/evidence/A-12-music/checks/round5/`.

- Broad Vitest, excluding every DOM test and browser-related test file: 137 files
  passed, 1 failed; 2,033 tests passed, 1 failed, 1 skipped (95.99 s).
  The failure is `test_step_icons.test_packed_pixels_and_round_budgets`: it reads
  the existing generated manifest, whose music entries lack required PCM timing.
  The new positive-integer validation correctly rejects that stale artifact.
- Focused host/composer regressions: 2 files, 11 tests passed (17.91 s).
- Python composer: 4 tests passed (12.006 s); Python music pipeline: 5 passed.
- Typecheck passed after relocating the metadata test into the app test project.
- ESLint passed with zero warnings; UAT script `node --check` passed.
- Final reruns after the last edits: host music 10 tests passed (0.667 s);
  Python pipeline music 5 passed (0.060 s); typecheck, ESLint (zero warnings)
  and script syntax all passed. See `final-regressions.log`. No check timed out.
  `git diff --check` passed.

## Requests — Round 5

Integrator: repack assets with current music timing on main, then rerun the broad
asset acceptance check. `assets/dist` and the unrelated step-icon test are outside
this round's permitted paths. Run and review the fixed UAT in the D-318 batch,
including audible codec seams and the A/A/A/B/C/B record. PERF-022 headroom and
browser acceptance remain the previously recorded integrator responsibilities.

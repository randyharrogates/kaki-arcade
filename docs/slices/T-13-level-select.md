# T-13 — Wok Kaki level select, rounds 1–2

## Goal and requirements

Build D-343 option A for TR-054 and DATA-002: eight selectable co-op kitchens with
host-saved best stars, controlled by the leader's floating stick, Circle and Cross.
TR-050 supplies the existing catalogue; this slice changes no level rules or thresholds.

## Behaviour and implementation

- The host registry starts the level-selection module after Wok Kaki setup. The development
  `?level=` route still starts its explicit `createRound({ levelId })` directly.
- The TV uses the chosen 4 × 2 board: fixed 1920 × 1080, 55 px safe margin, catalogue order,
  name, venue, thumbnail, saved stars, chooser and footer copy. Only UI tokens are used.
  A separate outline moves with the 233 ms ease-in-out token; reduced motion removes it.
- Movement matches the board's linear wrap: left from 0 → 7, right from 3 → 4,
  vertical moves add/subtract four modulo eight. The dominant stick axis wins (ties vertical),
  below 0.5 is neutral. One move per deflection; neutral or a changed direction rearms it.
- Only the current, seated, connected leader's frame is accepted. Audience-filtered existing
  stick and face-button controls provide Choose and Back. Other phones receive the waiting
  copy; saved-star records and thumbnails are never sent to phones.
- Circle uses `createRound({ levelId })`. An app-local registered hand-off prepares that
  selected module with the existing Start/asset/readiness gate before any selected-round
  simulation step. Its imperative screen receives a fresh mount identity. Cross uses an
  app-local picker event hint to return to the existing Wok Kaki setup with seats retained.
  No GameModule, protocol, platform, netcode or controller-kit contract changed.
- Selection loads only the eight thumbnails. Once chosen, only that kitchen's assets load,
  before its cook picker/tutorial/play. The selector does not preload all eight full bakes.
  The original attempt to preload all eight exceeded the classified transfer budget by
  87,616 bytes and was replaced, without changing thresholds.
- The existing host-device store owns `kaki.host-device.game.tabao-rush.progress-v1` through
  the registry's validated record schema. Completed play saves max(previous, earned stars).
  Quit/unfinished play cannot earn stars; tutorial resets preserve the record. Missing,
  invalid or unavailable records initialise to zero. Existing unreadable-store protection
  prevents writes for that match. No new storage mechanism was added.

## Thumbnail generation and budgets

Run `python3 tools/assets/pipeline.py` to generate thumbnails during the normal pack.
The existing music attachment stage calls the thumbnail helper with its packed output
directory; `PackedMusic` carries that directory without serialising it into the manifest.
Catalogue IDs come from manifest `levelBackgrounds`, excluding the test kitchen.
Both `pipeline.py` and `export_levels.mjs` match main byte for byte, preserving all
declared level-render input fingerprints. The round 1 `--level-select` mode is removed.
The eight full packed bakes are centre-cropped with Lanczos to 416 × 234 and 208 × 117,
then encoded WebP quality 80 with the pinned encoder. Hashed atlas records and a normal
set integrate the outputs into `assets/dist/manifest.json`. `assets/dist` stays generated
and ignored. No Blender, image generation, installs or network were used.

| Measurement | Full | Half |
|---|---:|---:|
| Eight thumbnail transfer bytes | 61,130 | 22,560 |
| Eight thumbnail decoded RGBA bytes (PERF-024) | 3,115,008 | 778,752 |
| Largest selectable round packed transfer bytes | 4,353,698 | 2,818,662 |
| Largest selectable round packed decoded bytes (PERF-024) | 68,911,856 | 19,490,492 |

The largest selectable round is zi-char-toast-shift; its figures include all thumbnails.
The manifest is 507,935 bytes. The pipeline's PERF-023/024 validation passes. Packed decoded
figures exclude renderer-generated surfaces; runtime GPU/frame measurements remain batch UAT.

In round 1, the **single** `pnpm run build` attempt failed before PERF-022/023 output at
`Unclassified round: level-select`. This was corrected by using the existing classified
`tabao-rush` preload group for the selector. The build was not repeated, as requested.
The final selected-round hand-off code therefore has no production rebuild in this round.

A clearly labelled diagnostic used a temporary copy of that build's JS and the corrected
pipeline-generated manifest, calling the existing classification and enforcement helpers
without rebuilding or changing the real build output. It passed these budgets:

- PERF-022 shell: **840,744 bytes gzip / 1,500,000**.
- PERF-022 privacy/credits: 737,749 each; TV help: 729,174 bytes gzip.
- PERF-023 Wok Kaki: **6,970,656 bytes gzip / 8,000,000**, largest zi-char-toast-shift.
- Other diagnostic game totals: Ali Bomb 4,046,685; Rabakz 7,541,508 bytes gzip.

These are diagnostic figures using the earlier JS, **not a passing final build**.
Evidence: `uat/evidence/T-13-level-select/build.txt`, `budget-diagnostic-initial.txt`
and `budget-diagnostic.txt`.

## Checks

D-344 targeted checks ran sequentially with `VITEST_MAX_WORKERS=2`,
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false` and a 600-second command timeout.
No check reached that timeout. No DOM/browser test, full suite, full verify or Blender ran.

- Non-DOM Vitest: 82 distinct tests passed across `level-select.test.ts`,
  `game-registry.test.ts`, `session-storage.test.ts`, `host.test.ts` and
  `session-adapter.test.ts`. Targeted reruns followed actual additions/corrections, including
  the selected-round asset gate. Final hand-off run: 36 tests passed in two files.
- `pnpm exec tsc -b tsconfig.build.json`: passed after corrections.
- ESLint on changed/new script files: passed after corrections.
- Design lint: passed; final result recorded in `design-lint.txt`.
- `pnpm run build`: one attempt, failed as described above. Not repeated.
- `git diff --check`: passed.
- `apps/web/src/tabao-level-select.dom.test.ts` was written and typechecked, **not run**.

## Batch UAT list — not run

Use KAKI_PORT_WEB=6290, KAKI_PORT_SIGNAL=6291, KAKI_PORT_UAT=6292.
Save screenshots under `uat/evidence/T-13-level-select/` and inspect them before sign-off.

1. TV at 1920 × 1080, light: choose Wok Kaki co-op and Start. Capture all eight cards,
   zero stars on a fresh host, chooser, footer, full safe margin and no scrolling/clipping.
   Move through all eight highlights; verify the board's wrap and 233 ms movement.
2. Leader phone at 844 × 390: capture floating stick, You choose the level, Watch the TV,
   selected level name, Circle Choose and Cross Back. Hold the stick; verify one movement
   until neutral or direction change. Cross returns to game setup with seats preserved.
3. Leader phone at 390 × 844: capture its responsive/orientation behaviour; check targets,
   names, hints and the same selection controls remain reachable without scrolling.
4. Non-leader phone: capture “<leader> is choosing the level”; attempts to choose/back must
   not change the TV. Transfer leadership and confirm only the new leader can choose.
5. Choose each level, confirm its cook picker and then its actual kitchen. On a cold cache,
   confirm kitchen preparation finishes before any play. Confirm `?level=` still works.
6. Finish a selected co-op round with stars. Return and start again: only that level's best
   stars appear. Reload the host; verify persistence. Finish with fewer stars: best remains.
   Clear/disable local storage and repeat selection: zero stars and usable controls.
7. Reduced motion: capture initial and changed highlights; verify immediate state change,
   no outline transition, and the same Circle/Cross behaviour.
8. Run the written DOM test and batch runtime frame/GPU checks through the integrator's
   normal batch process. No visual or runtime performance pass is claimed by this slice.

## Files outside games/tabao-rush

| File | Why it is necessary |
|---|---|
| apps/web/src/game-registry.ts | Opt into selector; keep dev direct rounds; register existing host record codec and selected-round/back hooks. |
| apps/web/src/session-adapter.ts | Generic registered round preparation hand-off and app-local return-to-setup hint, with readiness gating. |
| apps/web/src/host.ts | Handle the generic hint by reopening existing setup with the same seats. |
| apps/web/src/browser.ts | Carry that app-local event type through existing browser dependencies. |
| apps/web/src/game-registry.test.ts | Assert normal selector versus dev direct-round routing. |
| apps/web/src/session-storage.test.ts | Exercise actual existing host store, clearing and unavailable storage. |
| apps/web/src/host.test.ts | Exercise return to setup with retained seats. |
| apps/web/src/session-adapter.test.ts | Exercise selector back and chosen-round asset gating. |
| apps/web/src/tabao-level-select.dom.test.ts | Unrun TV, phone and reduced-motion coverage; located where existing Vite browser-test tooling lives. |
| tools/assets/export_levels.mjs | Restored to main in round 2; no catalogue mode or render-input change. |
| tools/assets/level_select.py | Reproducible crop/encode/manifest and budget accounting. |
| tools/assets/pipeline.py | Restored to main in round 2 to preserve level-render fingerprints. |
| tools/assets/music.py | Existing normal-pack attachment stage invokes thumbnail packing; carries output directory on the packed dictionary. |
| tools/assets/test_level_select.py | Tests normal-pack attachment, both details, membership, accounting and repeat attachment. |
| docs/slices/T-13-level-select.md | Slice record, measurements and pending batch UAT. |
| uat/evidence/T-13-level-select/ | Check logs and explicitly labelled diagnostics, no screenshots. |

The pre-existing untracked `_board/` and `tools/boards/board_level_select.py` were read and
left untouched. No trackers, contracts, lockfile, PRD, design rules or budgets were edited.

## Close-out

Implementation is ready for integrator review; it is not closed. Round 2 targeted checks
and final production build pass. Visual/runtime UAT remains unverified. No commits or pushes.

## Requests

Run the batch UAT list and independent review. Round 2 supplies the passing final
production build; no browser/DOM tests were run in either round.

## Round 2 — packed thumbnails and fresh level bakes

TR-054, PERF-023/024, D-343. Preserved the integrator's plain own-property reads in
`level-progress.ts` and `level-select.ts`.

- Restored `export_levels.mjs` **and** `pipeline.py` byte for byte to main. The latter is
  also a declared extra input of all 13 level jobs. Other declared extra inputs match main.
  No stamps, source bakes or pipeline declarations were edited.
- `level_select.py:13` obtains the eight IDs from packed `levelBackgrounds`, excluding the
  test kitchen. `music.py:34` carries the output directory on `PackedMusic`; the existing
  normal-pack `attach_music` stage invokes thumbnail attachment at `music.py:95`.
  This avoids changing any render-fingerprinted code. Normal JSON serialisation contains
  tracks only, with no output-directory field. No extra command is needed.
- The normal pack generated 16 `level-preview-<id>-<full|half>.<hash>.webp` files.
  Manifest `sets.tabao-rush-level-previews` contains eight atlas IDs; `rounds.tabao-rush`
  preloads them, and every selectable round includes the set for budget accounting.
  Exact filenames and manifest entries: `uat/evidence/T-13-level-select/round2-thumbnails.txt`.
- `--check-stale`: **53 fresh lines; non-fresh lines: none**, including all 13 level jobs.
- Preview totals remain full 61,130 transfer / 3,115,008 decoded bytes; half 22,560 /
  778,752. Largest selectable packed round remains zi-char-toast-shift: full 4,353,698 /
  68,911,856; half 2,818,662 / 19,490,492. Manifest: 507,935 bytes.

All checks ran one at a time with the requested environment and 600-second limits
(900 for the direct pack); none timed out:

| Check | Result | Evidence under uat/evidence/T-13-level-select/ |
|---|---|---|
| Normal pack, no render | Pass; PERF-023/024, 27 atlases | round2-pack.txt |
| Stale scan | Pass; only fresh lines | round2-stale.txt |
| Vitest level-select and levels | 81 tests passed, 2 files; manifest test passes | round2-vitest.txt |
| Python thumbnail attachment | 1 test passed | round2-python.txt |
| Python music pipeline | 5 tests passed | round2-music-tests.txt |
| TypeScript build check | Pass | round2-tsc.txt |
| ESLint on changed/new TypeScript | Pass | round2-eslint.txt |
| Production build, one invocation | Pass, including built-in isolated pack | round2-build.txt |
| git diff --check | Pass | command output |

Final production budget lines (bytes gzip):

- PERF-022 shell: **840,900 / 1,500,000**; without music 357,742.
- PERF-022 /privacy and /credits: **737,907 / 1,500,000** each; /tv-help **729,332 / 1,500,000**.
- PERF-023 tabao-rush: **6,971,033 / 8,000,000**, largest zi-char-toast-shift.
- PERF-023 peek-poker: **4,046,692 / 8,000,000**; rabakz **7,541,510 / 8,000,000**.
- Built-in isolated pack: **PERF-023/024 passed: 27 atlases; manifest 507935 bytes**.

No installs, network, Blender, DOM/browser tests or commits. All asset outputs were written
by the pack. Round 1 diagnostic numbers above are historical; these production results
supersede them. Visual/runtime UAT and independent integrator review remain outstanding.

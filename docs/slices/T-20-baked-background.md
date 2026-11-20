# T-20 — Baked level background

## Goal and scope

TR-051, PERF-024 (OQ-057, D-323): display the selected level's existing baked atlas
frame, retain changing overlays and prepare every texture before Ready. Only host
code/tests and this note change. No generated assets, level data, dependencies,
trackers, commits, network, Blender, DOM tests or browser tests in this round.

## Implementation and acceptance

- `preload` exposes the manifest's level-background records alongside the already
  decoded atlas frames. No additional loading during play.
- `createScreen` prepares each distinct tutorial/round/initial level once. A baked
  record must have its atlas frame; otherwise preparation fails. Only levels without
  a record call `drawKitchen`. The tutorial has no baked record and keeps its fallback.
- The background uses the packed frame texture, full-resolution trim offset and
  `divisor` scale. Atlas-owned textures remain owned/destroyed by assets; only
  generated kitchens are separately destroyed.
- On this branch, station bodies were not drawn from the atlas: panels drew name
  plaques. These redundant static plaques are hidden by station id in `bakedBodies`.
  Changing cues, timers, progress, fire and items retain their existing drawing paths.
- `baked-background.test.ts` checks all 16 level-one station roots, including crates,
  against the actual manifest-selected packed anchors within 2 px at 1920 × 1080.
  The existing 120 px/tile and 60° projection agrees, so cooks, target/tutorial rings,
  items and cues retain their common projection. No runtime anchor fetch is needed.
- Screen unit coverage checks full/half background selection/scaling, hidden static
  plaques and retained cues. Existing fallback/preparation and no-allocation tests
  continue to exercise tutorial transitions and unknown-level rejection.
- C-33 uses the baked sprite's actual board bounds, including its stage transform.
  The inspected source background fills the entire 1920 × 1080 frame. Fallback
  kitchen bounds retain their tile extent and now include tutorial stage translation.

## PERF-024 accounting

The upload list already includes all decoded Wok Kaki atlas frames, including both
baked level backgrounds. `uploadedTextureBytes` deduplicates their physical sources;
using the baked frame adds no second atlas allocation. The unused level-one generated
1920 × 1080 RGBA kitchen is removed: **8,294,400 bytes saved** at either detail.
The tutorial fallback and fixed console backdrop remain prepared before Ready.

For a normal level-one mount, calculated pre-Ready uploaded-source bytes are:

| Detail | Before | After | Saved |
| --- | ---: | ---: | ---: |
| Full | 105,653,864 | 97,359,464 | 8,294,400 |
| Half | 50,245,076 | 41,950,676 | 8,294,400 |

These are source-size calculations, not a browser measurement: current manifest atlas
sources total 73,878,384 / 18,469,596 bytes; the 13-station panel pool is 6,892,280
bytes (canvas height converts 103.92 to 103); generated sources fall from three to
two 8,294,400-byte canvases. As in T-17, the runtime dataset is sampled once before
Ready and does not re-measure later panel changes. Browser PERF-024 acceptance and
quiet-machine PERF-001 remain integrator work.

## Verification

Checks ran one at a time, each below 15 minutes, with
`VITEST_MAX_WORKERS=2 PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`:

- Non-DOM/non-browser Vitest on `games/tabao-rush`: **44 files passed, 1 failed;
  460 tests passed, 1 failed**, 191.88 s. The failure is outside the changed host
  files: `src/controller.test.ts:39` expects a 112.2 px button width and receives
  110 px. Controller code/tests were not changed.
- `pnpm exec tsc -b tsconfig.build.json`: **passed**. Earlier type errors in the
  new tile access and optional background fixture typing were corrected.
- ESLint on all five changed/new TypeScript files: **passed**, zero warnings.
- `pnpm run lint:design`: **passed**.
- Focused final TR-051 Vitest after the type corrections: **3 passed**, covering
  all level-one station anchors and full/half screen selection/plaques/cues.
- `git diff --check`: **passed**.

Logs are under `/tmp/t20-{vitest,tsc,eslint,design,focused}.log` for this round.
No DOM or browser tests ran. The full suite is not green because of the reported
controller sizing assertion; no out-of-scope fix was attempted.

## UAT script

Integrator: mount the real console at full and half detail, Ready through the picker,
inspect level one with 1 and 8 cooks, move to every station and inspect rings, held
items, station items and active cues. Confirm the tutorial still draws its own kitchen
and transition back makes no requests or uploads of new kitchen textures. Check the
room chip against the baked bounds and capture pre-Ready texture byte datasets.

## Close-out

Implementation complete; TypeScript and both lints pass; the full Vitest run has
the out-of-scope controller failure above. No visual game acceptance,
DOM/browser execution or performance acceptance claimed. No commit made.

## Requests

Integrator: run and inspect browser UAT, room-chip placement and full/half texture
reports, then the quiet-machine performance run and independent review. Update
shared trackers only after acceptance. No cross-lane code changes requested.

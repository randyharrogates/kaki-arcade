# C-52 — Picker retarget size, round 1

Goal: preserve every tile's drawn position and size when focus moves twice quickly.
Requirement: PLAT-020; DESIGN §3 overlap states, ease-in-out moves and reduced motion.

Acceptance: capture every drawn rectangle before layout mutation; cancel and replace in
one task; retain existing duration/easing and reduced-motion state changes; no per-frame
jump above the C-09 allowance through cancellation and completion.

Scope: picker animation capture and its component integration. No design/token changes.

## Investigation

The browser path is `ReadyGamePicker` render → Preact attribute/content mutations → its
layout effect → `pickerRects` → cancellation → `pickerLayout` →
`pickerFocusAnimation`. Focus sets grid column/row in `pickerLayout`; the focused tile
spans two rows. `data-expanded=true` additionally makes the tile absolute with inset 0.
Focus keyframes already animate **both width/height and translation**, not translation
alone. Their options come from `expand`: existing slow duration and ease-in-out token.
The content wipe animates clip-path on child roots, not the tile's geometry. No tile CSS
transition was found. The finish/cancel owner guard protects replacement content styles.

Two weaknesses were removed: capture happened after render mutations, and C-48 rebuilt
position from a saved destination plus computed translation instead of reading the actual
rectangle. Width/height were read from computed style. A changed live origin is therefore
lost by the reconstruction even when its animated size is correct. Capture now occurs in
render before mutations, using a batch of getBoundingClientRect reads. The layout effect
consumes that batch before cancelling or setting destination grid positions. Full size and
position go into the existing keyframes. The owner map now only guards cleanup.

C-48's 60 ms test supplied an interpolated computed style and independently interpolated
its captured box afterwards. Its other model moved a single tile and checked only restart
instants. Neither represented an origin that differs from the saved destination or
completion callbacks over an entire timeline.

**Root cause limitation:** the source establishes the ordering/reconstruction weaknesses,
but does not establish why the supplied browser run had those particular jumps at 175 ms
and 427 ms. In particular, the fixed-grid A→B→C timeline alone does not reproduce them.
It would be inaccurate to claim (a), (b), (c) or (d) conclusively explains all four logged
jumps. There is no evidence here that size starts at the wrong value or an old finish
handler clears a replacement. Browser validation is still required before calling C-52
fixed.

## Regression and evidence

`uat/evidence/C-52-picker-retarget-size/` contains the supplied rerun log and command logs.
Before replacing `pickerRects`, the new fake timeline test failed: expected live left
103.9121, received reconstructed left 82.9121 (unit-before.log). After the fix all 18 tests
pass (unit-after.log). The test calls the same capture/layout/keyframe/animation functions
as the component, applies translation **and size** on a fake timeline, moves A→B→C with
60 ms between presses, and samples at 16.7 ms intervals through 1 s. It checks exact
continuity across cancellation, invokes a retired finish callback at 377 ms and completes
the replacement at 437 ms. It checks each coordinate against travel × 2.86 / duration ×
elapsed + 2 px. The fake layout also changes its viewport origin by 21 px before capture;
that deliberate perturbation is what exposes the old reconstruction bug. This is a
regression for that weakness, **not a reproduction of the precise supplied UAT failure**.
The existing reduced-motion test passes; the component retains its zero-duration guard.

Checks, one at a time, with PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false and
VITEST_MAX_WORKERS=2 for unit tests:

- Targeted picker-animation unit tests: 18 passed.
- `pnpm exec tsc -b`: passed.
- `pnpm exec tsc -b tsconfig.build.json`: passed.
- ESLint on the three changed source/test files: passed after fixing test lint findings.
- `pnpm run lint:design`: passed.

No browser/DOM tests, UAT, perf, network, installs or git commands were run. No commit
was made, as explicitly requested. The full verify suite was not run under this brief.

## UAT script (integrator)

Repeat C-09's two real Next presses 60 ms apart; inspect all tile rectangles through 1 s
and the frame strip, including cancellation and both completion times. Repeat with reduced
motion, then expand/collapse a tile. Existing C-09 bounds must remain unchanged.

## Close-out

Implemented a narrower capture correction and verified it without a browser. C-52 remains
open: the precise browser root cause and the required unperturbed model reproducing that
failure have not been demonstrated. Do not treat this round as UAT passed.

## Requests

Integrator: review the capture correction, rerun C-09, and provide runtime geometry and
animation keyframes immediately before/after the failing frames if jumps persist. The
brief prohibits browser investigation in this worktree; no approval is requested here.

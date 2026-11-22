# C-71 — Versus room code yields to team score chips

Requirement IDs: TR-058, PLAT-002, PLAT-034. Related slice: T-25.

Goal: keep both versus team names and scores visible while the room code remains readable.

## Cause

The chips are included in ContentBounds, but indirectly: `rasterContentBounds` measured the enclosing HUD container as one rectangle. It stretches from the top score chips through the bottom order rows and clock, counting the empty space between them as content. All full and compact corners therefore fail, and `adaptiveCorner` unconditionally falls back to compact top-right, over Blue's label.

## Fix

Publish visible raster leaves separately, respecting hidden parents and excluding the existing background and plaque exceptions. After exhausting full and compact corners, try compact placements beside obstacle edges with the UI token `space[21]` as clearance, inside TV safe margins. This lets the code yield into unused space without moving either team chip. Preserve the existing final fallback when no placement fits at all. Apply coordinate changes even when the corner label and compact mode stay the same; retain the existing fade behaviour.

No dependencies, game rules, score-chip positions or shared documents changed.

## Acceptance and tests

- Pure bounds regression verifies individual score-chip and clock boxes, and hidden-parent exclusion.
- Pure placement regression blocks all corners and checks the new compact position against every obstacle.
- `games/tabao-rush/host/room-code-versus.dom.test.ts` exercises the production game screen, ContentBounds registration and RoomCode component. A test-only Vite hook reads actual Pixi score-sprite bounds; the test compares both against the DOM code box and requires `data-fit="fits"`.
- Browser matrix: the three IDs imported from `ARENAS` (`arena-1`, `arena-2`, `arena-3`); 1920×1080, 1280×720, 3840×2160; 2, 3, 4 and 8 players, always assigned alternately to two non-empty teams. Each arena has four spawn points per team. When `KAKI_EVIDENCE_DIR` is set, save one screenshot per arena at 1920×1080 with eight players (`arena-1-1920.png`, `arena-2-1920.png`, `arena-3-1920.png`).

## Verification

Passed sequentially with `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`:

- `VITEST_MAX_WORKERS=2 pnpm exec vitest run games/tabao-rush/host/content-bounds.test.ts apps/web/src/room-code-layout.test.ts`: 22 tests passed.
- `pnpm exec tsc -b`.
- `pnpm exec tsc -b tsconfig.build.json`.
- ESLint on the six changed TypeScript/TSX files with `--max-warnings 0`.
- `pnpm run lint:design`: passed.

## Close-out

Implementation and targeted checks complete. DOM tests, UAT, performance runs and visual acceptance were not run, as instructed. No git commands or commits were made. Evidence summary: `uat/evidence/C-71-versus-room-code-chip/REPORT.md`.

## Requests

Integrator: run `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false VITEST_MAX_WORKERS=2 KAKI_EVIDENCE_DIR=uat/evidence/C-71-versus-room-code-chip/browser pnpm exec vitest run games/tabao-rush/host/room-code-versus.dom.test.ts`, inspect the screenshots and perform the normal review before merging. Include the existing Wok Kaki and generic room-code DOM tests in the integration browser pass. Confirm the chosen code position visually in the reported X-13 match. Shared tracker updates and commit remain with the integrator.

## Round 2 — valid versus fixtures and immediate page errors

The integrator reported that the seven existing room-code / Wok Kaki DOM files passed,
but the new regression stopped before ready with `Unknown round level: arena-1` when
Teams was off. That fixture violated TR-058: versus requires two teams.

Updated only the DOM regression and this note. Removed the Teams-off cases and query
parameter, always enabled Teams in the round context and assigned alternating teams.
The 36 cases cover all three actual, one-based arena IDs, three TV sizes and four
seatings (2, 3, 4, 8). Imported `ARENAS` so the loop follows exactly the existing IDs.
The eight-player case fits each arena's four spawns per team. Both score-chip intersection
assertions and the room-code fit assertion remain. Evidence is limited to one 1920px,
eight-player screenshot per arena when the evidence directory is set.

Registered `page.on('pageerror', …)` before navigation and raced it against the page
checks. A page exception now rejects immediately with its message, arena, width and
player count; the page is closed in `finally`.

Round-2 verification passed with `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false` and
`VITEST_MAX_WORKERS=2`: both `pnpm exec tsc -b` and
`pnpm exec tsc -b tsconfig.build.json`, ESLint on the changed DOM test with
`--max-warnings 0`, and `pnpm run lint:design`.

Close-out: the round-1 production source fix is unchanged. No git commands, DOM tests
or browser runs were performed. The integrator's reported seven-file pass is external
evidence; the corrected 36-case regression and screenshots still need the integrator's
browser run and visual review using the command in Requests above.

## Round 3 — reserve the complete round HUD

The integrator's browser pass confirmed readable chips, but its reported bottom-right
code position would cover future Blue orders. Visible leaves alone cannot reserve
content that arrives later in the round (PLAT-034).

Replaced measurement of order-card, clock/HUD and team-score sprites with explicit
HUD reservations. Versus reserves both five-slot rows: Red x=55–827 and Blue
x=1093–1865, y=881–1025; its clock is x=848–1072, y=923–1025;
both score chips retain their full 377×89 boxes at (55,55) and (1488,55).
Other raster leaves remain measured separately, preserving the empty space between
HUD regions. Tutorial continues to suppress these reservations.

Co-op has the same future-order issue: six 178 px slots with 13 px gaps span
x=55–1188, y=881–1025. Reserve that complete row and all three HUD panels,
using at least their preallocated 377 px widths. A pure regression confirms this
preserves the full top-right code position when it is already clear.

The top band between the score chips is x=432–1488, y=55–144. With the UI
21 px clearance token, a compact 301×89 code fits within x=453–1467.
The fixed-HUD/floor unit fixture chooses (848,55), clearing both chips and every
future slot. Other visible centre elements may select another free location;
production placement and visual acceptance remain for the integrator.

The non-DOM bounds tests check exact full-row, clock and score reservations and
all ten versus order slots computed from orderX and VERSUS_CARD_WIDTH. Extended
the unexecuted DOM regression to require at least 21 scaled pixels of separation
from every reserved slot, alongside its existing real score-chip checks.

Round-3 verification passed with PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false and
VITEST_MAX_WORKERS=2: content-bounds.test.ts and room-code-layout.test.ts (24 tests),
screen.test.ts (26 tests, mocked renderer, no browser), both TypeScript builds
(tsc -b and tsc -b tsconfig.build.json), ESLint on all five changed TypeScript
files with zero warnings, and design lint (747 files).

Close-out: no git commands, DOM tests or browser runs. Updated evidence report.
Requests: integrator rerun the DOM matrix using the command above, inspect the new
stills for top-band placement and clearance, and perform review and shared-tracker
close-out. The earlier browser stills describe the superseded placement.

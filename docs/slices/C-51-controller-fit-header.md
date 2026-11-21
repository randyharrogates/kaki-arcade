# C-51 — Controller fit with a second header line

## Goal and requirements

Keep controller geometry inside the available play box when a phone header gains or loses a line: CTRL-001, CTRL-002, PLAT-006; D-355.

## Acceptance

- Measure the controller container independently of its contents and observe height changes.
- Remote D-pad with Choose/Back, four answers with Skip, and 4 × 4 grid with Lock in fit 667 × 254, 667 × 288 and 844 × 303 engine boxes.
- Exhaust golden-ratio gaps before reducing targets to the 55 px absolute minimum.
- Header-driven geometry changes use existing motion tokens; reduced motion is instant.

## Implementation

The route already observed the play area, but the menu override made its controls wrapper relative and intrinsically sized. Its engine child retained the preceding measured height as an inline size. Explicit 100% width/height and min-height:0 now constrain that wrapper to the play area, including under the relative-position override. The existing ResizeObserver now measures this controller container directly; state updates remain guarded by dimension equality. No polling or animation-frame measurement was added.

Pure packing previously treated the preferred 89 × 68 in-play sizes as irreducible. A 4 × 4 grid therefore exceeded a 254 px box even after gap reduction. Packing now exhausts the existing 13/8/5 gap ladder before trying 55 px targets. Wire contracts and preferred sizes are unchanged. Face labels retain 21 px text, with compact token gaps and proportionate icons. Geometry transitions use duration-fast/ease-in-out and are disabled for held controls and reduced motion.

## Verification

Sequential checks passed:

- Targeted non-DOM tests: header-fit, phone-placement, private-placement and layout-renderer: 85 tests passed. Updated shape-bearing answers and large Lock in regression fixture: 4 tests passed.
- `pnpm exec tsc -b`
- `pnpm exec tsc -b tsconfig.build.json`
- ESLint on changed TypeScript files, zero warnings.
- `pnpm run lint:design`: 739 files scanned.

Commands used PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false and VITEST_MAX_WORKERS=2. No installs, network, git commands, DOM/browser tests, UAT, performance run or full verify.

## UAT handoff

Integrator rerun: 667 × 375 and 844 × 390, selection remote in settings with the second Questions header line, then remove/reinstate that line. Check every direction and Choose/Back. Repeat paused Rabakz after the transition settles, with Players/Leave and the wake band; inspect all four answers and Skip. Check Ali Bomb grid and Lock in, cards and stick layouts, and portrait selection remotes where supported. Capture normal and reduced-motion resizing.

## Out of scope

Shared trackers, game contracts, dependencies, unrelated controller behaviour and browser UAT execution.

## Close-out and Requests

Implementation and requested local checks complete. Browser/visual acceptance remains pending with Claude; this round does not establish whether R-02's settled paused screen reproduces the clipping. Please run the UAT handoff and independent review before merge. No commit was made, as the brief prohibits git commands.

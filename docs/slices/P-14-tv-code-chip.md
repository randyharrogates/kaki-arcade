# P-14 — TV room-code chip

## Goal
Keep Ali Bomb's round heading readable and preserve the bounded TV join-chip crossfade.

## Requirements and acceptance
- PP-005, PLAT-002: the full top-right join chip clears the round heading at 1920×1080 and 1280×720.
- Eight-player reveal content stays inside the TV safe area.
- One live chip remains after the crossfade; an outgoing snapshot may overlap it only until animation completion or the existing duration.base + one-frame fallback (about 250 ms).
- Preserve the existing panel tracks, card grid and golden-ratio results split; use spacing tokens.

## Implementation
`games/peek-poker/host/screen.css` reserves 89 + 55 + 21 board pixels above the right-column content. The heading now begins at y=220, below the full chip's bottom at y=199. Right-column gaps use 21 instead of 34 so all eight reveal hands fit. Grid tracks and results proportions are unchanged. Existing content-bounds measurement continues to report the heading and other visible content to the adaptive corner chooser.

The shell already mounts one RoomCode outside SessionSurface. Per the integrator's review, the faded second chip in the supplied image was a transition frame: the outgoing lobby chip overlaps the incoming game chip. Round 3 restores `apps/web/src/room-code-fade.ts` and `room-code-fade.test.ts` byte for byte from main using the explicitly permitted read-only `git show`. Main's animation completion cleanup and `duration.base + 1000 / 60` timer fallback are preserved exactly. A normal exit uses its own shorter animation; corner moves use main's overlapping crossfade. No fallback timing was changed.

## Validation
Run sequentially, with PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false and VITEST_MAX_WORKERS=2 for unit tests:
- Targeted Vitest: room-code-p14.test.ts and room-code-fade.test.ts — 2 files, 6 tests passed (round 3).
- `pnpm exec tsc -b` — passed.
- ESLint on the three changed TypeScript files, max warnings zero — passed (round 3).
- `pnpm run lint:design` — passed, 735 files.

The non-DOM geometry test checks the production CSS reservation, scales the heading and chip rectangles at both requested sizes and checks the eight-hand vertical extent. The host component test inspects its rendered VNode for one live aside. Main's restored fade tests verify cleanup after repeated moves, stalled animations and outgoing animation completion. The P-14 test explicitly permits two chips before the fallback bound, then requires only the live chip at and after that bound even when `finished` never settles. All four round 3 checks ran one at a time in the requested order.

## UAT script
Integrator batch UAT: seat eight players in Ali Bomb, reach reveal, capture the TV at both sizes, and inspect round heading, all hands, shared cards and join code. Advance through phases and return to the lobby; confirm no faded chip remains. No DOM/browser tests, UAT or perf were run under this brief.

## Close-out
Code: games/peek-poker/host/screen.css retained. Both room-code-fade files restored exactly from main.
Tests: apps/web/src/room-code-p14.test.ts; apps/web/src/room-code-fade.test.ts.
Evidence: uat/evidence/P-14-tv-code-chip/REPORT.md. Supplied failure image inspected; no post-change screenshot generated.
Only the two explicitly permitted read-only `git show main:<path>` commands were used to restore the fade files; no other git commands or commits were performed. Independent review and visual batch UAT remain with the integrator.

## Requests
None. Integrator to record the spacing/transition decision and update shared trackers after review and UAT.

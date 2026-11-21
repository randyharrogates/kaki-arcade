# C-48 — Picker rapid moves

## Goal
Keep picker tiles continuous when the leader moves the highlight again during a move.

## Requirement IDs
PLAT-020; DESIGN §3 and §4.5 motion rules.

## Acceptance
- A retarget starts at the current animated box, independent of changes to the grid base.
- Two Next inputs 60 ms apart produce no sampled coordinate step above 105 px in the pure regression model.
- Existing slow duration and ease-in-out tokens remain in use.
- Reduced motion keeps only the final layout.

## Implementation
Focus animation ownership now retains its destination. Before cancellation, the picker reads each active tile's computed transform, width and height and reconstructs its drawn rectangle against that saved destination. It converts CSS pixels to viewport pixels at the host scale. This avoids including any new layout displacement in the interrupted animation's starting box. Destination measurement and replacement animation still happen in the same layout effect, before paint.

## Verification
Targeted picker-animation unit tests: 17 passed. Includes a fake timeline using the existing ease-in-out curve and duration, interrupted at 60 ms with an already changed grid base; the replacement first frame matches the drawn box, and subsequent 60 Hz samples stay within 105 px. Existing tests cover reduced motion, cancellation, host scaling and clip reversal.

Both `pnpm exec tsc -b` and `pnpm exec tsc -b tsconfig.build.json` passed. ESLint on all three changed source/test files passed with zero warnings. `pnpm lint:design` passed (736 files). Checks ran one at a time with the requested environment settings.

## UAT script
Integrator: rerun C-09's two real Next presses 60 ms apart; inspect the frame strip and continuity measurements, then repeat with reduced motion. Browser, DOM, UAT and performance runs were excluded by this round's brief.

## Out of scope
Picker design, timing changes, content wipe redesign, shared trackers and dependencies.

## Close-out
PLAT-020 code: apps/web/src/picker-animation.ts, apps/web/src/picker-route.tsx.
Test: apps/web/src/picker-animation.test.ts, “PLAT-020 retargets at 60 ms from animated geometry even after the grid base moves”.
Evidence: uat/evidence/C-48-picker-rapid-moves/REPORT.md.
Implementation complete; independent review and real-input UAT remain with the integrator. No git commands or commit, as instructed.

## Requests
None.

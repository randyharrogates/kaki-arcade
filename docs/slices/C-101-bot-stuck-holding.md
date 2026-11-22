# C-101 — Wok Kaki holding progress

Goal: prevent stranded item carriers in the pure bot simulation (TR-053).

Acceptance: reproduce X-13's zi-char-full-house, seed 808, one idle human at its authored spawn and seven bots; sweep seeds 808–817 with and without that human; keep every holding bot's unchanged observable signature within 300 steps. Preserve existing bot suite thresholds and deterministic simulation.

Scope: rules/bots.ts, its regression test and this note. No browser, UAT/performance run, dependencies or git commands. The specific brief overrides the general commit/full-verify workflow.

## Classification

App fault (a). The human starts at (1.5, 1.5), floor tile 16 (width 15), beside station tile 1. The slice sends no gameplay input after Ready/tutorial skip. Tests use the real size/cook picker fixture without the spawn permutation used by bots-every-level. Removing the human removes only its player and cook, retaining all seven bot identities, seats and spawns.

Before the fix, seed 808 with the human first exceeds the watchdog at tick 6636: wok-bot-2 holds cooked kopi, item 36, at approximately (12.5, 1.5), with no task/path while the jobs are toast and chicken rice. Maximum unchanged holding signature is 428 steps across the crew. Without the human, seed 808 first exceeds at tick 2542: wok-bot-7 holds chopped kway teow, item 21, at (1.5, 1.49), with no available processor task; maximum is 381. Thus an idle human blocking the sole route is not the cause. Other seeds expose raw broth waiting for a processor and a filled cup waiting for a toast plate.

The baseline maximum unchanged holding signatures, seeds 808–817 in order:
- Human present: 428, 472, 657, 188, 3421, 594, 178, 376, 260, 412.
- Human absent: 381, 862, 1315, 172, 249, 422, 246, 2015, 613, 338.

## Change

When task/support selection finds no useful work for a carrier for three seconds, in a multi-workspace kitchen, choose the nearest available counter in its kitchen and stage the food there. Existing loose-food/container recovery can retrieve it later, and the freed bot can help complete the blocking recipe/processor work. Dirty plates and extinguishers retain their specialised handling. This uses simulation state only.

The regression runs complete natural rounds across ten seeds, with seven bots in both human configurations. It records per-bot maximum unchanged holding signature and total continuous carrying duration. The signature mirrors the UAT's rounded position, item ID and public station worker/progress/status. The 300-step assertion applies to lack of progress while holding, not time spent productively transporting/preparing an item: the UAT itself does not bound total carrying duration.

## Validation

PASS: all six bots*.test.ts files: 218 passed, one existing expected failure (219 total), 463.81 s. This includes bots-every-level, bots-round2-matrix, bots-team3 and the new full-round regression. Both `tsc -b` and `tsc -b tsconfig.build.json`, changed-file ESLint and design lint pass. No thresholds or existing tests changed.

Final maximum unchanged holding signatures, seeds 808–817:
- Human present: 180, 224, 226, 180, 275, 239, 178, 273, 260, 217.
- Human absent: 191, 185, 232, 172, 249, 180, 178, 181, 180, 292.

Per-bot holding/stall instrumentation for all twenty rounds is retained in C-101.last.txt. The initial broad fallback affected single-counter level-4 scaling; the final fallback is restricted to multi-workspace kitchens, preserving the existing single-counter handoff policy. An earlier exploratory suite encountered timing contention; the final complete targeted run passes the unchanged timing assertions.

## UAT script

Integrator reruns X-13 zi-char-full-house with seed 808 and the unchanged 300-step watchdog. No script change or moving the idle human is needed for the reproduced app fault. Browser evidence/visual review remains with Claude.

## Close-out

TR-053: games/tabao-rush/src/rules/bots.ts; regression games/tabao-rush/src/rules/bots-holding.test.ts. Validation summary: docs/slices/C-101.last.txt. No git operations performed.

## Requests

Integrator review and X-13 browser rerun; update shared trackers after review/integration. No out-of-lane code change requested.

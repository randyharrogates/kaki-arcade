# X-42 — Active Wok Kaki round in the production asset check

PERF-023 requires round assets before play. The full-round C-29d scenario now includes three paired humans and five bot cooks in the first co-op kitchen. The leader uses the real phone stick, Circle and Cross to configure the team. The TV must show all five bot rows ready before the humans take their cooks. The host runs on its natural clock at 1920 × 1080 after the existing dual-viewport captures. A positive co-op score on the visible Results screen confirms that an order was served while the humans were idle.

The script retains the picker and Results screenshots, score text, bot rows and measured viewport. The request JSON records the observation window, observed page count, every same-origin request and every unexpected request. The existing zero-unexpected-request assertion, 1280 switch, dual-size captures, Rabakz and Ali Bomb flows remain in place.

## Close-out

- Changed `uat/slices/C-29d-production-chip.mjs`. The existing C-29d invocation still uses three phone contexts.
- Targeted tests passed for the production entry/plan, request phases and cook picker (44 tests across 3 files). TypeScript project build, changed-file ESLint and design lint passed.
- A rules-only check using the real first kitchen, team-size inputs and three idle humans plus five bots served 11 orders for 988 points at each of seeds 808, 809 and 810. Browser evidence will come from the merge-batch run.
- Independent review and production UAT pending.

## Requests

Integrator to run the existing C-29d production slice on main, inspect the picker and natural Results captures, confirm the positive score, and review the 1920 request log through Results.

Review: clean. Independent reviewer verified production picker actions, ready bot rows, natural Results score, viewports and continuous request observation across all four pages.

Main acceptance remains pending for PERF-023. The largest Wok Kaki level measured 7,390,558 bytes gzip. The scored 1080p round produced zero app requests on four pages in 219.630 seconds. The still shows 988 points with three seconds left. The same score was read from a prepared Results layer with an inert ancestor. The second 720p transition produced zero requests over 13.136 seconds. X-47 must retain observation until foreground Results and address a later Rabakz timer stall. Evidence is in `uat/evidence/C-29d-production-chip/codex-batch19-3p-1126/`.

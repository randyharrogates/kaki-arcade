# X-14 — UAT script repairs, rounds 1–4

Requirements: PLAT-001, PLAT-020/022/023/024/025, CTRL-009, RZ-012/032,
TR-040/041/064 and the existing assertions in each repaired slice.

## Rounds 1–3

Round 1 migrated the 23 scripts listed in `X-14.r1.md` to TV selection under
D-355, added `tools/uat/tv-select.ts` and pure navigation tests, and corrected
C-12's phone-leader hints. Existing screenshot names and phone-count guards
were retained. Reported checks: TypeScript, changed-file ESLint, 80 UAT unit
tests and design lint passed; no browsers ran.

Round 2 migrated P-05, R-15 and T-17; repaired C-24/C-27/R-07 selection routes,
P-03's guarded instrumentation seam, X-10's D-381 scrolling expectation,
X-11's watcher fixture and per-step error assessment, X-12/X-13 clock handling,
and C-07's reveal sampling. R-15 deliberately reported the obsolete eight-player
two-team scenario rather than asserting a false pass. Reported checks:
TypeScript, changed-file ESLint, 80 UAT unit tests and design lint passed.

Round 3 repaired C-12's production-renderer waits, migrated C-21, guarded A-12
against reopening the picker during its exit, and sampled C-07's actual animated
MaskOverlap element. The X-11 evidence discrepancy remained unresolved: the
referenced run recorded five-press failures. Reported checks: TypeScript,
changed-file ESLint, 81 UAT unit tests and design lint passed. No app code,
git operations or browsers were used in these rounds.

This historical summary comes from the prior round reports; those checks were
not rerun wholesale in round 4.

## Round 4

- T-18 (TR-040/041): the renderer dev fixture already put plated item 901 in
  cook 1's hands. Both the base and held fixture faced east, whose packed carry
  frame has `handsInFront: false`. The held fixture now faces south, whose carry
  frame has `handsInFront: true`. A dev-only data attribute derived from the
  cook, plated contents and held-item ownership distinguishes the two states;
  the UAT script asserts both values before the corresponding stills. Existing
  shot names, drink variants, detail levels and 1080p/720p coverage remain.
- X-11 (PLAT-024/CTRL-009): before the keyboard settings shot (batch shot 29),
  wait until every exact `Loading settings…` message is gone and the expanded
  tile's settings rows are visible.
- R-15 (PLAT-025/RZ-012): D-349 and its D-353 refinement allow two teams only
  through four players; five/six get three and seven/eight get four. Run with
  `--phones 8` and `R15_SPLIT=3`, `2`, `4`: respectively four-player 3:1,
  four-player 2:2 with long duplicate names, and eight-player four pairs. These
  replace unavailable 5:3, 7:1 and 4:4 two-team matches. Only the needed phones
  join each run. Assignments use the existing TV marker remote helper; the
  four-team run asserts automatic pairs, four labels/badges and four scoreboard
  chips. Wrong-answer lock-outs, reveal award, streak-3/150-point checks and
  both TV resolutions remain. The winner seat stays eligible in all splits.
- Harness (PLAT-001): `createRoom`/`newRoom` watch only POST 429 responses
  from the pairing origin's `/rooms` endpoint. On the first refusal, stop the
  failed page's reconnect timers by navigating to `about:blank`, wait its
  `Retry-After` (60 seconds if missing/invalid), log the wait and retry the host
  navigation once. Waiting outside the request respects the host fetch timeout.
  Only the endpoint's known resource-load 429 is expected; a repeated refusal
  fails explicitly and other errors remain unexpected. No production limiter or
  environment override changed. Pacing was chosen because it costs time only
  on exhaustion (the create bucket replenishes one token per minute). Room
  creation has a 150-second step deadline; enclosing slice timeouts still
  apply. Each recovered 429 adds the logged wait to run time. Unit coverage
  checks admission waits/logging and the complete refusal → blank page → wait
  → host retry flow with event-emitter doubles, without a DOM or browser.

## Close-out

Round 4 validation, serially with `VITEST_MAX_WORKERS=2` and
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`: `pnpm exec tsc -b`, ESLint on all
changed code files, design lint, and the two changed/new non-DOM unit test files
(`harness.test.ts`, `room-retry.test.ts`: 29 tests) passed. No git, DOM/browser
tests or `pnpm uat` ran. No new screenshot evidence was generated or claimed.

## Requests

Integrator: run and inspect T-18, X-11 and all three R-15 variants above on ports
6840–6842; retain the R-15 `--phones 8` flag. Confirm the south-facing plate's
contents are visible and shot 29 contains settled settings. Exercise enough
room creations to see the pacing log and recovery. Visual acceptance and the
prior X-11 remote-acknowledgement discrepancy remain for integration review.

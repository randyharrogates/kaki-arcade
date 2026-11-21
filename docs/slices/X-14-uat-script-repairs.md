# X-14 — UAT script repairs, rounds 1–5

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

## Round 5

- R-15 (PLAT-025/RZ-012) now runs splits 3:1, 2:2 with long duplicate
  names, and eight-player four pairs sequentially in one `--phones 8` run.
  Each split gets a fresh room; phone contexts are reset and reused, and every
  screenshot is prefixed with its split. `R15_SPLIT` is removed.
- X-11 (PLAT-020/025, CTRL-004/009): phone fullscreen is requested by
  `installPhoneFullscreen` on a trusted landscape control gesture, not by the
  harness's context creation. The shared resize helper awaits fullscreen exit
  before changing the viewport. Its non-DOM test checks ordering and failure
  propagation. All X-11 rotations use it, including reused phones and the TV.
- Settings-row navigation now waits for the requested row, no loading message,
  and settled animations. This extends the round-4 keyboard-only wait to step 02
  and every remote settings selection.
- Fresh rooms explicitly install/resume the host clock and resume reused phone
  clocks; scoreboard traversal pauses the host and uses the existing advancing
  `h.until`. Recovery rebuilds a match when a failed earlier pause step leaves
  the question underneath a pause panel. Scoreboard phase budgets allow 240
  simulated seconds. Simulated 0 ms in the supplied log also occurs on ordinary
  running-clock predicate timeouts: it alone does not establish a paused clock.
  Simultaneous sticks now remain held until both host markers acknowledge them.
- The local keyboard Teams fixture renders through a Vite-served helper using
  the application's Preact instance, avoiding the unversioned dependency URL's
  second hook dispatcher. The watcher snapshot searches the renderer roots for
  the current public view with players and captures plain data before unmount.
  Portrait cook shots wait for the rotation prompt; TV Settings selects its
  actual section. Step 09 retains the existing per-step error isolation, while
  previous errors remain in the aggregate evidence and final failure.
- C-42 remote behaviour is untouched. No app/game code or dependency changed.

## Close-out

Round 4 validation, serially with `VITEST_MAX_WORKERS=2` and
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`: `pnpm exec tsc -b`, ESLint on all
changed code files, design lint, and the two changed/new non-DOM unit test files
(`harness.test.ts`, `room-retry.test.ts`: 29 tests) passed. No git, DOM/browser
tests or `pnpm uat` ran. No new screenshot evidence was generated or claimed.

Round 5 validation, serially with the same environment: `pnpm exec tsc -b`,
ESLint on the changed scripts/helpers/fixture, design lint and the new non-DOM
`tools/uat/viewport.test.ts` (1 test) passed. No git, browser/DOM tests or UAT
ran; runtime and visual acceptance remain with the integrator.

## Requests

Integrator: merge C-42/main before running X-11; this worktree still lacks its
remote fix. Run and inspect X-11 and one `pnpm uat -- R-15-team-chips --phones 8`
invocation on ports 6840–6842. All three R-15 splits are now in that invocation.
Review every still/strip, including portrait prompts and both explicit
presentation fixtures. Prior T-18 and room-admission visual requests remain.

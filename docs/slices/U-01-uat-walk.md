# U-01 — Reliable UAT cook walking (round 1)

## Goal and requirements

Make Wok Kaki's paired-phone route walk reliable for TR-001 evidence in the D-318 batch.
This changes UAT tooling only; it does not establish a game or browser UAT pass.

## Acceptance and implementation

- `tools/uat/walk.ts` shares floor-only cardinal BFS, the arrival rule, distance-scaled
  pointer deflection and a held mouse down/move/up driver.
- Intermediate route centres accept 0.35 tiles of drift. T-17's final standing centre
  accepts 0.2 tiles: it remains in the standing tile, and its distance to the station
  boundary is at most 0.7 tiles, within the game's 0.85 station reach when facing it.
  The existing station-facing nudge loop remains in place.
- Pointer travel inverts the controller kit's exported DEAD_ZONE and stickRadius mapping,
  rather than assuming that a fraction of 89 px produces that fraction of movement.
  Requested movement magnitude is min(1, distance × 1.5); at T-10's 0.12 arrival
  boundary this is 0.18, above the game's 0.12 movement deadzone.
- Each 68 ms movement pulse returns the pointer to its anchor before reading the host;
  snapshot evaluation time therefore does not deliberately extend the pulse. The mouse
  remains down through the route and is released in finally, including on failure.
- T-17-one-level and T-10-tutorial both use the shared driver. T-10 retains its explicit
  tutorial waypoints and 0.12 final tolerance. Search found no other cook-walk copies.
- A route that starts in its goal tile still corrects towards the final standing centre.

## Validation

Checks ran sequentially, with VITEST_MAX_WORKERS=2 and
PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false. All completed well within 15 minutes.

- `pnpm exec vitest run tools/uat/walk.test.ts`: PASS, 4 tests. Covers routing around
  obstacles, row wrapping, unreachable goals, same-tile correction, arrival thresholds,
  the actual controller model at two stick sizes and convergence with delayed pulses.
- `pnpm exec tsc -b tsconfig.build.json`: PASS after correcting the slice import
  extension to the UAT runner's existing .js-to-.ts resolution convention.
- ESLint on tools/uat/walk.ts, tools/uat/walk.test.ts, uat/slices/T-10-tutorial.mjs and
  uat/slices/T-17-one-level.mjs with `--max-warnings 0`: PASS.

No UAT, browser, DOM test, install, network operation or commit was run.

## UAT script and evidence

Integrator: run `pnpm uat -- T-17-one-level` three times with KAKI_PORT_WEB=6980,
KAKI_PORT_SIGNAL=6981 and KAKI_PORT_UAT=6982. Retain and review each run's evidence,
including successful station interactions. Runtime collision/separation behaviour and
transport scheduling remain unverified here, as requested.

## Out of scope

Game code, shared trackers, requirements, contracts, architecture, decisions, lockfile,
assets and full-workspace verification.

## Close-out

Round 1 implementation and requested static/unit checks complete. Browser reliability
awaits the integrator's three runs; TR-001 evidence is not claimed complete.

## Requests

Integrator to run and review the three T-17 UATs, then perform independent review.

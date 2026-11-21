# C-70 — Wok Kaki teams setup, round 1

Requirements: PLAT-025, TR-052, TR-058; T-25.

## Findings

The reported failure has **not been reproduced**, and its cause is not yet fixed.
Before changing production code, a host.test.ts fixture seated four players, selected
Wok Kaki, resolved setup with `{ context: { teams, data: {}, saved: null }, schema:
{ fields: [] } }`, toggled Teams On through selectionKey, opened team assignment and
started. All 59 host tests passed, including that new case. Evidence:
`uat/evidence/C-70-wok-kaki-teams-setup/before-change-host-fixture.log`.
There was no actual exception to print from this reproduction attempt.

The final host integration test instead uses the real session adapter and loadGame
registration, with only assets, display, frames and transport replaced by Node fixtures.
It goes from four seated players through TV Teams On, two balanced teams, team Start,
and the real Wok Kaki level selector with `versus: true`, `levelSelect.teams: true`,
index zero and the three versus arenas. Room team assignments survive Start.
No game source was changed.

## Change

`host.ts` uses `then(success, rejectedSetup)` for setup completion rather than
`then(success).catch(...)`. Only rejection of session.setup produces the existing
settings-load problem. That rejection now logs the original exception with
`Game settings setup failed`. A host follow-up exception remains a rejected promise
and surfaces through the runtime's unhandled-rejection reporting; it is not converted
into a misleading load failure. This avoids catching and relabelling programming errors.

Tests cover the loader rejection and an explicitly injected host presentation exception.
The latter observes the resulting rejection in the test to avoid an unhandled test error;
it is a boundary regression test, **not** a reproduction of the UAT fault.

## Validation

Commands ran sequentially with PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false and
VITEST_MAX_WORKERS=2 for Vitest. Logs are under
`uat/evidence/C-70-wok-kaki-teams-setup/`.

- Requested non-`.dom.` web filename selection: 83 files, 82 passed; 891 tests passed,
  two failed in layout-fixtures.test.ts because Chromium could not launch. That file
  unexpectedly contains browser tests despite its filename. It was not rerun.
  All 61 host tests passed in this run.
- `pnpm exec tsc -b`: passed.
- `pnpm exec tsc -b tsconfig.build.json`: passed.
- ESLint on host.ts and host.test.ts with zero warnings: passed.
- `pnpm run lint:design`: passed, 745 files.
- No games/tabao-rush files changed, so no changed-file game tests required.
- No installs, network, git commands, UAT or performance commands. The requested
  filename filter inadvertently attempted the two browser tests noted above.

## Close-out

Incomplete: the host setup error boundary is corrected and the Node host-to-versus
path is covered, but this is not evidence that the observed browser failure is fixed.
No commit: this round explicitly prohibits git. Shared trackers are unchanged.

## Requests

Integrator: rerun the failing browser path and capture the original console exception.
A session.setup rejection now includes its actual exception; a host follow-up exception
surfaces separately. Supply that evidence for a cause-specific follow-up. Browser UAT
and screenshot review remain with the integrator. Exclude layout-fixtures.test.ts from
future no-browser unit-test runs despite its non-DOM filename.

## Integrator close (2026-11-22)

Browser reproduction (X-13 in this tree, `uat/evidence/X-13-wok-kaki-versus/c70-diag/`) logged the real exception through the
new boundary: `Unknown round level: arena-1` from `createRound` → `roundLevel`. X-13 opens the host with the DEV-only
`?level=arena-1` override; `loadGame` passes it to `createRound({ levelId })` without a mode, and the pre-check looked in
the kitchen catalogue only, so the setup promise rejected. Production (no override) was not affected. Fix: `createRound`
accepts an id from either catalogue when no mode is given; init still compiles by the Teams choice (TR-058). Test:
`games/tabao-rush/src/rules/create-round-arena.test.ts`. Rerun `c70-fix` reached team selection, the arena-1 cook picker
and a 2v2 match (stills 01–03 looked at); it then failed in the old `walk.ts` helper that X-14 r43 already replaces.
Still 03 shows a separate app fault: the room code box covers the Blue team chip's label (C-71).

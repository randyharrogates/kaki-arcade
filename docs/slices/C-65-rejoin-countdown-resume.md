# C-65 — Rejoin countdown Resume

## Goal

Restore the phone countdown state and leader Resume control lost in C-56.

## Requirement IDs

PLAT-035, PLAT-023, PLAT-008, CTRL-001. Regression from C-56 / D-401;
C-29 slice countdown acceptance applies. No new phone choices (D-355).

## Acceptance

- While a player is away, retain the C-56 waiting heading, Carry on without them,
  Players, Leave, player panel and inert controller.
- During 3-2-1, show “Back in 3”, “Back in 2”, “Back in 1”, matching the TV
  (`apps/web/src/pause-panel.tsx`). Remove Carry on without them; show exactly one
  Resume button for the leader and none for other players. No quit control or hint.
- Resume invokes the existing `sessionCommand()` callback, which sends
  `console-resume` while paused. Confirmed against read-only history of C-56
  (`f16e3d1f` and its parent), and current `phone.ts`.
- Crossfade waiting ↔ countdown using the existing Overlap base tempo; reduced
  motion uses the existing UI token helpers' zero duration. Keep controls inert
  until play resumes.

## Implementation and tests

`apps/web/src/phone-route.tsx` distinguishes numeric countdowns from away waits,
updates the veil heading and live announcement, and restores the leader Resume
button. The countdown gets a separate Overlap identity; ticks update its text.
No styles, dependencies, platform contracts or session commands changed.

`apps/web/src/phone-menu.test.ts` renders leader and non-leader waiting → 3 → 2 →
1 → playing trees without DOM/browser APIs. It checks headings, button presence
and absence, Resume callback, controller blocking/unblocking and crossfade props.
The existing C-56 waiting action test also passes.

## Verification

Checks ran sequentially with `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false` and
`VITEST_MAX_WORKERS=2`.

- Web tests: 82 files passed; 1 failed; 880 tests passed, 2 failed (83 files / 882 tests).
  Both failures are existing Chromium launch tests in `layout-fixtures.test.ts`:
  sandbox MachPortRendezvousServer permission denied. The changed render tests pass.
  The requested non-`.dom` list unexpectedly includes this browser-backed file;
  its browser launch was attempted once, not retried. No `.dom.test.ts` ran.
- `pnpm exec tsc -b`: passed.
- `pnpm exec tsc -b tsconfig.build.json`: passed.
- ESLint on both changed source/test files, zero warnings: passed.
- `pnpm run lint:design`: passed.

The list was built with `rg --files` and the requested filename filters (83 files),
respecting the instruction limiting git use to read-only log/show.
Logs and file list: `uat/evidence/C-65-rejoin-countdown-resume/`.
No installs, network, UAT, perf, full verify or git mutations performed.

## UAT script (integrator)

Rerun C-29 rejoin-seat: disconnect Randy during play and capture the leader and
non-leader waiting screens. Rejoin and capture 3-2-1 on both phones: the leader
must have exactly one Resume, and neither phone may show Carry on without them.
Check Resume resumes immediately, and a separate run resumes automatically after
1. Check ordinary and reduced-motion transitions.

## Evidence

Opened both supplied rerun7-1122 screenshots in the X-14 worktree:
`03-phone1-phone-1-waiting.jpg` confirms the intended away-state layout;
`05-phone1-phone-countdown.jpg` confirms stale waiting copy and Carry on while
all seats are Here. These are pre-fix evidence, not a visual pass of this change.
Post-fix browser evidence remains for the integrator under the brief's restrictions.

## Out of scope

TV/session behaviour, new controller choices, shared trackers and unrelated tests.

## Close-out

PLAT-035 / PLAT-023 / PLAT-008 / CTRL-001 implementation:
`apps/web/src/phone-route.tsx`; regression coverage:
`apps/web/src/phone-menu.test.ts`; automated evidence:
`uat/evidence/C-65-rejoin-countdown-resume/c65-tests.log` and adjacent check logs.
Ready for independent review; UAT pending. No commit made per the explicit brief.

## Requests

Integrator: review, run the browser UAT above and record resulting evidence and
tracker updates. Account for the two sandbox-blocked layout fixture tests when
running integration checks.

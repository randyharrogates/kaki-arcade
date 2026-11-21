# C-73 — Phones leave rejoin waiting when the TV resumes

## Goal

Restore every phone's game controller after a rejoin countdown finishes.

## Requirements and acceptance

PLAT-035, PLAT-023, CTRL-001:

- A waiting → 3 → 2 → 1 → resume wire sequence clears `PhoneView.waiting`, returns
  the phase to `playing` (the protocol's play phase), and retains the private game view.
- Both the rejoined seat and phones that stayed connected leave waiting.
- C-65's “Back in N” and leader-only Resume during countdown remain available.
- The rendered waiting panel disappears and enabled game controls return after resume.

## Cause and implementation

Read C-65 (`9887d287`) and inspected all three supplied rerun 8 images under
`../X-14/uat/evidence/C-29-rejoin-seat/rerun8-1122/`: the TV has resumed Question 3,
while Mei and Randy still have the waiting actions and all three seats marked Here.

The host session already calls `publishWaiting(null, null)` before `setPaused(false)`
when the countdown ends. `session-links.ts` sends that snapshot as a `rejoin-waiting`
view. `phone.ts` kept it as `{ message: null, countdown: null }`. Its truthiness
kept `GameController`'s waiting veil and inert controls active even after the room
phase became `playing`. It also explains the blank waiting heading in the images.

`apps/web/src/phone.ts` now normalises the explicit null/null snapshot to
`waiting: undefined`. Active messages and countdowns remain intact. No host change,
UI treatment, protocol change or dependency is needed.

## Regression and verification

Evidence: `uat/evidence/C-73-phone-stuck-waiting/`.

- `before-fix.txt`: the new `phone-private.test.ts` regression fails for both
  `rejoined=true` and `rejoined=false`, receiving the null/null object instead of
  undefined. The other 19 tests pass.
- `after-fix.txt`: 48 tests pass across `phone-private.test.ts`,
  `phone-menu.test.ts` and `session-links.test.ts`. The new regression feeds actual
  host messages through `createPhone`, including countdown 3/2/1 and repeated clear.
  The older reconnect-clear assertion now expects the cleared state. Existing menu
  tests cover “Back in N”, leader Resume dispatch and non-leader restrictions.
- `host-countdown.txt`: existing session test “de-duplicates waits and countdowns
  and resynchronises reconnected phones” passes (one selected test). It verifies
  countdown snapshots and null/null clears for original and reconnected channels.
- `typecheck.txt`: `pnpm exec tsc -b` passed.
- `typecheck-build.txt`: `pnpm exec tsc -b tsconfig.build.json` passed.
- `eslint.txt`: ESLint on all three changed TypeScript files passed, zero warnings.
- `design-lint.txt`: design lint passed.

Commands used `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`; Vitest used
`VITEST_MAX_WORKERS=2`. No DOM tests, UAT, performance run, network, installation or
Git writes were performed. Full verify is left to integration under the brief's
restricted checks.

## DOM test and UAT script (integrator)

Run `apps/web/src/phone-rejoin-resume.dom.test.ts`. It bundles the real `createPhone`
and `GameController`, delivers waiting/countdown/clear/playing messages, and checks
leader and non-leader phone rendering. It asserts “Back in N”, leader-only Resume
and dispatch, then removal of the waiting veil, a visible controller header,
enabled answer buttons, private Score content and non-inert controls. It is written
but deliberately not run in this sandbox.

For real-session UAT, start Rabakz with three phones on the assigned ports
(5270 web, 5271 signal, 5272 UAT). Disconnect phone 2 until the TV pauses, rejoin it
by code, and capture the TV and all phones through 3/2/1 and resumed play. Confirm
all phones regain their private Score and enabled answer buttons at resume. Repeat
with the leader pressing Resume during countdown. Save new visual evidence here;
the supplied failure images establish the defect, not a post-fix UAT pass.

## Out of scope

Game rules, styling, reconnection policy, shared trackers and contracts.

## Close-out

PLAT-035 / PLAT-023 / CTRL-001 implementation:
`apps/web/src/phone.ts`; regression: `apps/web/src/phone-private.test.ts`;
existing C-65 coverage: `apps/web/src/phone-menu.test.ts`;
DOM regression: `apps/web/src/phone-rejoin-resume.dom.test.ts`;
evidence: `uat/evidence/C-73-phone-stuck-waiting/`.

Implementation and permitted automated checks complete. DOM execution, fresh visual
UAT and independent review remain with the integrator. No commit made, per brief.

## Requests

Integrator: run the named DOM test, rerun the three-phone rejoin UAT and review the
result before merge. No scope expansion or dependency request.

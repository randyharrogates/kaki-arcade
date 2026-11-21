# C-57 — Waiting broadcast

## Goal and requirements

Suppress unsolicited rejoin-waiting phone views on ordinary room updates while preserving
waiting, countdown and reconnect behaviour (PLAT-008, PLAT-034; existing PLAT-035 presentation).

## Acceptance

- Normal match room updates send no waiting views.
- Each connected phone receives one view when the wait changes, including countdown values
  and one null clear when the wait ends.
- A joining phone receives an active wait; a reconnect with the same or a new connection ID
  receives the current value, including a clear after the wait ends.
- A null waiting view clears the phone's previous waiting content without changing the
  game's private-view revision.

## Implementation

The session records the last waiting message/countdown per connection ID. A new phone's
implicit state is clear, so ordinary room updates send nothing. Changed wait values are
published once per connected phone. Reconnects explicitly resynchronise the current value,
including null, because an existing phone may have missed a clear while disconnected.
Room sync removes records for superseded or removed connections.

Both publishWaiting and updateRoom use the same sending helper, preventing duplicate sends
when checking disconnects publishes a change during a room update. Transport reconnects
also use this helper with an explicit resynchronisation request.

Inspected apps/web/src/session-links.ts: waiting forwards a rejoin-waiting view directly
without caching it or changing private-view revisions. apps/web/src/host.ts deliberately
ignores the presentation-only waiting session event. Neither requires a production change.
The phone's rejoinWaiting parser returns a valid object for null message/countdown; phone.ts
stores that clear. A non-DOM phone regression verifies it after reconnect.

## Validation

All requested checks passed, sequentially:

- Targeted session and phone-private tests: 2 files, 58 tests.
- pnpm exec tsc -b.
- pnpm exec tsc -b tsconfig.build.json.
- ESLint on the three changed TypeScript files, zero warnings.
- Design lint: 741 files scanned.

Evidence: uat/evidence/C-57-waiting-broadcast/validation.md.
Commands used PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false; tests used VITEST_MAX_WORKERS=2.

## UAT hand-off

Integrator: repeat the P-07 round-1 memorise scenario and inspect phone traffic for absence
of unsolicited null rejoin-waiting views. Disconnect a phone for more than three seconds,
reconnect during the wait/countdown, then reconnect after the clear. Check that waiting
content, 3-2-1 and clear still appear correctly and that private game content remains intact.
Browser UAT and visual evidence were not run in this round, as instructed.

## Close-out

Implementation and targeted validation complete; independent review and batch UAT remain
with Claude. No git commands, commits, installs, network, DOM/browser tests, full verify,
UAT or perf runs were performed. No protected documents, shared trackers or lockfile edited.

## Requests

Claude: review, run the UAT hand-off, update shared trackers and commit/integrate as appropriate.

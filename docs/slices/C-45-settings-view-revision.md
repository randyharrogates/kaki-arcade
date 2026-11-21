# C-45 — Settings view revision fence

## Goal

Keep the lobby settings projection from invalidating the leader's phone remote after a game ends (PLAT-011, CTRL-001; D-355).

## Acceptance

- Sending `console-settings` uses `revisioned=false` and preserves the current game/setup action revision.
- A picker `console-menu` action using that revision is accepted; an older numeric revision is rejected.
- Circle after results → lobby → settings projection → picker preserves the phone revision and passes the channel fence.

## Changes and shell-view audit

`apps/web/src/view-channel.ts` adds `console-settings` to reserved views. No phone or host production behaviour otherwise changes.

Audited `host.ts` view sends and `phone.ts` view handlers, including the related rejoin producers:

| View kind | Phone handling | Revision treatment |
| --- | --- | --- |
| `console-settings` | Returns before recording `gameViewRevision`, for both lobby and settings screens | Newly reserved, sent with `revisioned=false` |
| `room-players` | Handles roster before the game-view branch | Already reserved; unchanged |
| `rejoin-seats` | Handles disconnected seat choices before the game-view branch | Already reserved; unchanged |
| `rejoin-waiting` | Handles waiting/countdown before the game-view branch | Already reserved; unchanged |
| `team-setup` | Records `gameViewRevision` and the setup revision | Remains revisioned; setup actions require the fence |
| `null` view (setup clear/session clear) | Records `gameViewRevision` | Remains revisioned |

`picker-state`, `room` and `layout` are separate message types and do not advance this view channel. No other shell view with the same fault was found.

## Verification

Checks ran sequentially with `VITEST_MAX_WORKERS=2` and `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`:

- `pnpm exec vitest run apps/web/src/view-channel.test.ts apps/web/src/phone.test.ts`: 2 files, 126 tests passed.
- `pnpm exec tsc -b`: passed.
- `pnpm exec eslint apps/web/src/view-channel.ts apps/web/src/view-channel.test.ts apps/web/src/phone.test.ts --max-warnings 0`: passed.
- `pnpm run lint:design`: passed, 732 files scanned.

The channel regression uses wire N=1 and N−1=0, verifies source-revision translation and confirms that the next revisioned view still advances the fence. The non-DOM phone regression feeds real phone messages through the channel and checks Circle's emitted action after results → lobby → picker.

Evidence: `uat/evidence/C-45-settings-view-revision/REPORT.md`.

## UAT script (integrator batch)

Finish a game with a phone leader, return from results to the lobby, open the picker and press Circle to open another game. Confirm the TV responds to navigation and selection. Capture TV and phone evidence during the C-15-console-e2e rerun.

## Out of scope

No UI changes, dependencies, protocol changes, shared tracker changes or broader revision bypasses.

## Close-out

Implementation and all requested local checks passed. No git commands, network, installs, DOM/browser tests, UAT or performance runs were used. Review and batch browser UAT remain with the integrator; this note does not claim visual acceptance or requirement completion.

## Requests

Integrator: review the change and rerun the affected C-15-console-e2e path in the batch; update shared trackers and commit when appropriate. No additional implementation request.

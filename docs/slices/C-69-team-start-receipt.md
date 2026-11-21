# C-69 — Passive team Start receipt, round 1

## Goal and requirements

Let R-08 observe authenticated team Start decisions without rewriting served source (PLAT-025, PLAT-006; X-14 r42, D-405 observation rule).

## Acceptance and implementation

- `apps/web/src/host.ts` emits one passive receipt for each authenticated, current-view `teams-start` action handled on the team assignment screen, including followers.
- Existing refusal priority and behaviour remain: non-leader, fewer than two players, blocked settings, unsupported player count or missing game, invalid teams, otherwise Start.
- The optional observer runs inside `import.meta.env.DEV` and a try/catch. Players are shallow copies of public team setup entries; no room credentials are included.
- Unit coverage exercises accepted leader Start, refused follower Start with no session start, invalid teams with no session start, observer exceptions, DEV disabled, the source guard and a production host build without the hook reference.

## Receipt contract for the R-08 script round

Install `globalThis.__kakiTeamStartReceipt = receipt => { /* record only */ }` before sending team Start. The argument is:

```ts
{
  at: number; // host deps.clock.now(), at the decision
  seq: number; // host-instance observation sequence, starts at 1 when a hook receives a receipt
  actorSeat: number;
  leaderSeat: number | null;
  accepted: boolean;
  reason: 'started' | 'not-leader' | 'too-few-players' |
    'settings-blocked' | 'player-count' | 'invalid-teams';
  teamCount: number; // selected count, default 2
  players: PlayerInfo[]; // copied team setup players, including seat/id/name/colour/team
}
```

`accepted` is true only for `started`, at entry to the existing team confirmation and Start hand-off; it is not an asynchronous session-load completion receipt. Refusal receipts precede the existing return/refusal UI update. Unauthenticated, disconnected, stale-view and non-team-screen messages remain outside this handler's observation boundary. No callback is installed by app code. Production compilation removes the hook reference.

## Validation and evidence

Evidence: `uat/evidence/C-69-team-start-receipt/`.

- Requested 83-file web test selection (enumerated with `rg`, since git is prohibited): 82 files passed; 888 tests passed, two failed in `layout-fixtures.test.ts`. That file launches Chromium despite not having `.dom.` in its name. Its browser launches were denied by the sandbox (`bootstrap_check_in ... Permission denied`). No browser rerun was attempted. This is an outstanding validation limitation, not a receipt test failure.
- Final targeted test, both type-checks, changed-file ESLint and design lint: see Close-out below.
- No UAT/performance run, installs, network command or git command. The R-08 script and shared trackers are untouched.

## UAT hand-off and out of scope

The other worktree owns `uat/slices/R-08-full-match.mjs`. Consume the contract above to assert one accepted leader Start, refused follower Start and explicit refusal reasons. Integrator owns UAT and independent review. No UI changes or gameplay changes are intended.

## Close-out

Implementation complete. Final host unit run: 58/58 passed, including production bundle elimination. Both `pnpm exec tsc -b` and `pnpm exec tsc -b tsconfig.build.json` passed. Changed-file ESLint and design lint passed. The broader selection remains 82/83 files passing due to the browser-backed fixture limitation above. UAT and independent review remain with the integrator. No commit made, as this round explicitly prohibits git.

## Requests

Integrator: update R-08 in its owning worktree, run UAT/review and handle the browser-backed layout fixture check in an authorised environment. No dependency or contract changes requested.

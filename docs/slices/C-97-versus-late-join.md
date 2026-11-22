# C-97 — Versus late join

## Goal and requirements

Seat a mid-round Wok Kaki versus newcomer as a watcher, then admit them to the next round.
Requirements: TR-056, TR-052, TR-053; PLAT-034 late-join compatibility; D-358 ranking.

## Cause

Wok Kaki declared `midGameJoin: true` but did not implement the optional `joinTeam`
hook. `apps/web/src/session-adapter.ts` only allows running team joins when that hook
exists. `packages/platform/src/session/index.ts` also skips an unassigned team seat
until the hook requests a room team assignment. Therefore the newcomer never reached
Wok Kaki's existing watcher admission code. The six cooks (including two bots) were
not exhausting the room's eight human seats.

## Change and acceptance

`games/tabao-rush/src/rules/game.ts` now implements `joinTeam`, choosing the team with
fewer humans and choosing Red on ties. Human counts include watchers already reserved
for the next round and exclude bots. The existing session assigns the room team and
calls the module's join method. Existing versus join logic retains bots, relocates a
bot's simulation seat if necessary and seats the human as a watcher without a cook.
Existing results give watchers zero and rank them by that score (D-358).

`games/tabao-rush/src/late-join-session.test.ts` covers:

- Real module and session, arena-3 with 3v1 humans balanced to 3v3 by two bots:
  fifth phone receives `Watch until the next round`; cooks and bot identities survive.
- Real results function with positive and negative team scores: the watcher receives
  zero and ranks below positive scores or above negative scores.
- Fresh next-round initialisation using retained room team choices and normal team
  reconciliation: the newcomer takes a cook and one remaining bot balances 3v2 to 3v3.
- The same session path in co-op: watcher now, cook next round.
- Successive watcher reservations up to eight humans while both original bots remain;
  the room rejects a ninth human with `room-full`.

No platform rules, contracts, controller copy or co-op implementation changed.

## Validation

- New session regression file: 3 tests passed. Log:
  `uat/evidence/C-97-versus-late-join/session-tests.log`.
- Existing targeted late-join/spectator cases in `rules/versus.test.ts`,
  `rules/versus-bots.test.ts` and `one-level.test.ts`: 4 passed, 79 unrelated cases
  skipped by the name filter (including all of versus.test.ts).
- `pnpm exec tsc -b tsconfig.build.json`: passed.
- `pnpm exec tsc -b tsconfig.json`: passed.
- ESLint on both changed TypeScript files, zero warnings: passed.
- `pnpm run lint:design`: passed (763 files).
- All Vitest invocations used `VITEST_MAX_WORKERS=2` and
  `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`.

The first test draft compared bot order rather than identity and used a non-existent
co-op level ID; both fixture mistakes were corrected. ESLint also caught a redundant
undefined check, which was removed. No separate app fault was found.

## UAT script for the integrator

1. Start arena-3 versus with four humans split 3v1; Ready to obtain 3v3 with two bots.
2. Join phone five mid-round. Capture the phone's watch layout and TV cooks; confirm
   the clock continues and both bots remain.
3. Finish the round. Capture the late phone's zero score and score-based place.
4. Play again and Ready. Capture phone five controlling a cook, with teams balanced
   using one bot. Repeat co-op late join and check the ninth phone is refused.

## Close-out

Cause fixed in `games/tabao-rush/src/rules/game.ts`; automated evidence covers the
requested module/session admission and module results/next-round behaviours.
Browser UAT, DOM tests and visual review remain with the integrator. No git commands,
commit, installs, network, full verify, UAT or performance runs were performed, as
requested. Shared trackers and requirement documents were not edited.

## Requests

Integrator: run the affected adapter DOM coverage and rerun the X-13 late-watcher step;
review the phone and TV captures before closing TR-056.

# T-25 — Wok Kaki versus reachable

## Goal and requirements

Make the existing Wok Kaki team versus mode reachable through the product (TR-052, TR-058, TR-061, PLAT-025), preserving co-op selection and tutorial behaviour (TR-054, TR-055), cook picking (TR-064) and the existing team mid-game admission policy (TR-056).

## Acceptance and implementation

- Metadata declares optional teams, maximum two teams and four players per team; no automatic team threshold. Co-op remains the default at every player count.
- The selector shares one mode-aware catalogue between simulation, controller status and TV: three ARENAS with teams enabled, eight LEVELS otherwise. Existing TV cards, highlight and stick/Circle/Cross controls are reused. Arena cards use existing baked background atlases; co-op thumbnails and saved stars remain unchanged. Versus cards omit co-op stars.
- Circle preserves the session players' team assignments and starts an arena with teams enabled. The app-local round hand-off also recognises arenas and sets the versus option required by createRound's eager validation.
- Existing platform defaultTeamCount/splitTeams cap the count at maxTeams. Existing parameterised platform coverage already exercises maxTeams 2 at all counts; added explicit capacity/uneven-team coverage. Existing session tests also reject overfull teams before init.
- Cook picker already tints portraits by team-red/team-blue (host/cook-picker.ts), and hides the co-op team-size row during versus. No picker changes needed.
- All three arena ids have baked background records and corresponding full/half atlas files. No missing background and no art work required.

## Tutorial finding

A first versus game skips the tutorial, as before. firstInRoom is derived from completed room totals keyed by game id, without separating co-op and versus (apps/web/src/first-in-room.ts; host.ts passes it to setup/start). Completing versus therefore consumes firstInRoom for the next co-op game. Quitting before completion leaves it available. This existing policy is reported, not changed; retaining tutorial eligibility after a completed versus round would require changing the room-level tracking policy.

## Verification

All requested checks passed sequentially: four targeted non-DOM test files, 43 tests; both TypeScript build configurations; ESLint on all seven changed TypeScript files; design lint. Evidence: `uat/evidence/T-25-versus-reachable/checks.txt`.

No git commands, installs, network, DOM/browser tests, UAT, perf or full workspace verify were run, following the issue brief. Protected documents, trackers, contracts, generated assets and lockfile were not edited.

## UAT script for integrator

In a fresh room choose Wok Kaki: verify co-op is the default. Enable teams with 4 players; move to a 3 v 1 split, confirm that the TV offers exactly three arenas, move the highlight and Circle each arena through cook picking into the mirrored kitchens. Check red/blue aprons and score/trim colours, distinct heads and seat markers. Check Cross returns to setup. At 8 players verify exactly two teams, and refuse moving a fifth player onto one side. Turn teams off and check the eight co-op levels/stars. Check a fresh co-op room gets the tutorial and a first versus room skips it. Inspect phone and TV screenshots at the batch gate.

## Close-out

Implementation and permitted checks complete; ready for Claude review and batch visual UAT. No commit made because this brief prohibits git. Arena preview loading reuses three full baked atlases (or half detail), rather than new thumbnail assets; decoded texture accounting includes them. Browser performance and visual presentation remain for the integrator's batch checks.

## Requests

Integrator: review the existing completed-versus/firstInRoom policy above and decide whether a separate follow-up should preserve the tutorial for the first co-op round. Run batch UAT/performance and record shared trackers after review. No missing arena art to request.

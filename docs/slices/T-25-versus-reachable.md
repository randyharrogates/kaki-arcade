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

## Round 2 — team-results conformance (TR-052, PLAT-025)

The narrowed orders conformance test at seed 73 reproduced the failure. Its report identifies `init with 2 players in teams`: “the match is played in teams, so results.teams must list team 0 and team 1, once each” (seven failures across team initialisations). These suites initialise a shared co-op kitchen while retaining the kit's player team assignments. The co-op result branch omitted team rows; the failure was not versus normalisation or player ordering.

The co-op result branch now uses the platform's teamsInUse predicate and includes both teams, tied at place 1 with the shared co-op score, whenever the roster is fully assigned to teams. Player scores and mode remain co-op. Ordinary unassigned co-op and empty rosters omit team rows. Versus results, optional-team metadata, arena selection and round-1 behaviour are unchanged. A focused non-DOM regression covers two/eight assigned players, non-zero shared scores, picker results, an empty end roster and unassigned tutorial results. The conformance kit and thresholds are unchanged; no debug instrumentation was retained.

### Round-2 verification and close-out

Passed sequentially: full orders (38), recipes (29), stations (22), new results (3), and all four round-1 test files (43): 135 tests across eight files. Both TypeScript configurations, ESLint on round-1 files plus game/results, and design lint (742 files) pass. The build type-check initially caught an optional kitchens property in the new test fixture; corrected it, then reran the new tests and both type-checks successfully. Evidence is appended to `uat/evidence/T-25-versus-reachable/checks.txt`.

Round-2 implementation and permitted checks are complete; ready for Claude review. No git commands or commit, DOM/browser tests, UAT/perf, network, installs or full verify were run. Requests remain the integrator review and batch visual/performance checks already recorded above; no new product-policy decision is needed for this fix.

## Round 3 — setup regression fixtures (PLAT-006, PLAT-020, PLAT-025)

The app behaviour is correct; no production code changed. TR-052/TR-058 require reachable versus and TR-061 distinguishes co-op player colours from versus team colours. PLAT-025 requires assignment when team play is chosen. Wok Kaki and Rabakz both declare optional teams: at this fixture's two players, teams default off, their choice screen includes a Teams row, and Start with teams off starts directly without team assignment. Rabakz's automatic threshold of five players does not apply here.

The four re-entry failures counted the Teams row only for index 2. Their Start row now derives from the actual teamsOffered view for every game; all four routes still assert one initial start, loaded fields and focus reset to the first row. The host authority fixture previously expected every setup key (with null viewRev) at the generic menu callback. Optional-team choice screens instead consume keys directly, requiring the current setup revision. The test now runs for all three games, retains generic callback authority checks on settings/picker/results and on Start without a setup view, and checks actual setup state for optional-team games: non-leader keys cannot change it, leader arrows move focus and toggle Teams, Enter toggles, Escape returns, and reselecting with teams off reaches session.start only for the leader. No index is skipped.

### Round-3 verification and close-out

Checks ran one at a time with VITEST_MAX_WORKERS=2 and PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false. Targeted files pass: 91 tests. The requested tracked-file filter returned 83 files (non-empty), rather than about 60: 82 files passed, one failed; 871 tests passed and two failed. Both failures are in layout-fixtures.test.ts, whose filename lacks .dom. but whose tests launch Chromium. Startup was denied by the sandbox (MachPortRendezvousServer bootstrap_check_in: Permission denied). This browser dependency was discovered during the requested filename-filtered run; no browser retry or exemption was attempted. No *.dom.test.ts files were run.

Both pnpm exec tsc -b and pnpm exec tsc -b tsconfig.build.json passed. ESLint on both changed test files and design lint (743 files) passed. ESLint initially found shorthand-void/optional-chain and matcher typing issues in the new test; corrected them and reran ESLint and the targeted tests successfully. No games/tabao-rush files changed, so no game test run was needed. Evidence summary: uat/evidence/T-25-versus-reachable/checks.txt.

Requests: integrator review and the existing batch UAT/performance checks; the two layout fixture browser tests need an authorised browser-capable environment for verification. No production behaviour change or new policy decision is requested. No commits, installs, network, UAT/perf or full verify. The only git invocation was the explicitly requested read-only git ls-files for the test list.

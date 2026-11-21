# C-46 — Clock resync preserves the running match

## Goal

Keep a long host frame and its clock-resync notification from ending a match.

## Requirements

NFR-REL, PLAT-020, PERF-030; RZ-004 regression context from the X-08 soak dry run.

## Acceptance

- Clock-resync and waiting preserve the room phase, picker and active session.
- Paused and results retain their lifecycle behaviour; only picker and error stop and return.
- All six SessionEvent variants are explicit, with a TypeScript never check for future variants.
- roundStarted music handling remains before dispatch, including on waiting notifications.

## Changes and consumer audit

- `apps/web/src/host.ts`: replaced the lifecycle catch-all with an exhaustive switch. Presentation notifications return; picker/error alone enter the existing stop path.
- `apps/web/src/game-setup.test.ts`: added a stop spy to the fixture and regression coverage for clock-resync in playing/paused phases, waiting, pause/resume, results, picker and error. Clear the stop spy after starting because setup/start already stops the previous session.
- Audited `sessionEvent(`, `.type === 'picker'` and `event.type` across `apps/web/src`. `session-adapter.ts` explicitly updates presentation for clock-resync/waiting and forwards events; its results/error branches have no destructive fallback. `browser.ts` forwards the event callback; `host-route.tsx` forwards to host.sessionEvent. No other production SessionEvent/AppSessionEvent consumers had this catch-all pattern, so no other production files needed changes. Keyboard event discriminants are unrelated.

## Validation and evidence

Evidence: `uat/evidence/C-46-resync-ends-match/`.

- `VITEST_MAX_WORKERS=2 PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false pnpm exec vitest run apps/web/src/game-setup.test.ts apps/web/src/host.test.ts`: 88 tests pass. This includes the existing TR-063 prepared-round music rotation test.
- ESLint on both changed TypeScript files: passes with zero warnings.
- Design lint: passes (732 files).
- `pnpm exec tsc -b tsconfig.build.json`: fails at untouched code: `host.ts:95` passes optional teamsOffered to a boolean parameter; `game-setup.test.ts:327` casts an array containing a possibly undefined field directly to SettingsSchema<object>. Full diagnostics are in `typecheck.txt`; no error is reported in the changed lifecycle code or added tests.

## UAT script for integrator

Start a match with eight phones and inject a long frame sufficient to emit clock-resync (at least 100 ms dropped). Confirm the game stays on the TV, phones remain in the round and play resumes. Check the same notification while paused. Finish normally and confirm results, then return to the picker. Browser/UAT/performance runs were expressly excluded from this round.

## Out of scope

Platform timing thresholds, game rules, presentation styling, dependencies, shared trackers and unrelated type errors.

## Close-out

Implemented the C-46 regression fix for NFR-REL / PLAT-020 / PERF-030 in the two code paths above. Targeted tests, changed-file ESLint and design lint pass; workspace typecheck remains blocked by the two untouched errors recorded above. Integrator review and soak UAT remain pending. No git commands or commits were run, as required by the brief; no full verify, DOM/browser tests, installs, network, UAT or performance runs were performed.

## Requests

Integrator: resolve the two untouched type errors, review this change and run the permitted integration/soak checks before closure. Update shared trackers and commit through the lead's normal integration workflow.

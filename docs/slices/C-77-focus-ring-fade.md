# C-77 — Focus ring follows surface opacity

Goal: keep the TV focus ring attached visually to its surface throughout entrance and exit.
Requirement: PLAT-024; DESIGN §3 motion and reduced motion.

Acceptance: the ring is no more opaque than its entering surface; exits follow the
surface's existing shorter timing; settled focus movement keeps its ease-in-out motion.
Reduced motion keeps the state change without adding a fade.

## Implementation

The supplied screenshot was inspected. The pause ring is actually `MenuFocus`'s
`.console-menu-focus`, positioned in viewport coordinates; `TVSelectionFocus` creates
`.tv-selection-focus` in game settings/picker detail and team setup. Both now use
`focusSurfaceOpacity`, multiplying the computed opacity of the target and its ancestors
up to their first shared ancestor with the ring. Shared surface opacity is therefore
not applied twice. No new colours, timings or dependencies are introduced.

`MenuFocus` samples opacity in its existing animation tracking loop before its geometry
short circuit. A render or inert change starts tracking again for exits. If inert clears
browser focus to the body, the follower retains the connected exiting control until its
surface disappears. `TVSelectionFocus` also samples during active ancestor animations.
The existing movement timing, held-input behaviour and reduced-motion guards remain.
Pause uses `duration.base` / `exitDuration('base')`; settings uses the corresponding CSS
tokens; team setup and picker share their surrounding surfaces' opacity. These timings
and the surface animation implementations are unchanged.

## Validation

Passed both `pnpm exec tsc -b` and `pnpm exec tsc -b tsconfig.build.json`, ESLint on all
six changed/new TypeScript files, and `pnpm lint:design` (752 files).
Seven targeted non-DOM files passed: 21 tests. Every Vitest invocation used
`VITEST_MAX_WORKERS=2 PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`.
See `uat/evidence/C-77-focus-ring-fade/REPORT.md` for commands and limitations.

New non-DOM regression: `apps/web/src/focus-surface-opacity.test.ts` covers entrance,
exit, nested opacity, shared ancestors and the fully opaque/reduced-motion state.
The existing TV follower test still covers eased moves, direct input and reduced motion.

## Integrator DOM checks and UAT

Run (with the same Vitest environment variables):

- `apps/web/src/focus-ring-fade.dom.test.ts` (new): opens the real PausePanel with MenuFocus,
  holds its entrance at zero and partial progress, and compares computed ring/panel opacity;
  also samples exit and checks reopening with reduced motion.
- `apps/web/src/game-setup.dom.test.ts` (existing TV selection coverage).
- `apps/web/src/pause-panel.dom.test.ts`.
- `apps/web/src/settings-screen.dom.test.ts`.
- Related existing coverage: `apps/web/src/host-kick-layout.dom.test.ts`,
  `apps/web/src/rejoin-panel.dom.test.ts`, `apps/web/src/sound-unlock.dom.test.ts`.

UAT: open pause over a Rabakz question and capture an entrance/exit frame strip; verify
ring and panel fade together. Move between Resume, Effects, Music and Quit after settling;
check eased movement with no fade. Repeat settings, team setup and picker, then reduced
motion. Save and visually inspect evidence in the slice evidence directory.

## Close-out

Implementation and permitted checks complete. DOM tests, browser UAT and independent
integrator review remain pending. No git commands, installs, network, UAT or performance
runs were used. Shared trackers and protected documents were not edited.

## Requests

Integrator: run the DOM files above, perform the visual checks and record shared tracker
updates after review. Commit/integration remains with the integrator under the brief's
explicit no-git rule.

# C-34 — Console menu controller (round 1)

Requirements: PLAT-023, PLAT-030, CTRL-001; D-348. Disconnect behaviour retains PLAT-035 / D-301 and D-321.

## Built

A game-neutral kit layout supplies a D-pad, Circle (Choose) and Cross (Back). Phone presses use a separate authenticated console action, never the game's input stream. The host forwards accepted keys to the focused TV element as bubbling keyboard events, using the existing keyboard handlers and DOM focus. The sender's leader status remains attached until activation: non-leaders cannot choose Quit, or carry on/back out of a disconnect wait. Any connected player can navigate, adjust either volume and resume an ordinary pause.

The pause sliders consume Left/Right before focus navigation and retain the existing sound service and persistence. The TV waiting panel, room code and countdown remain in place. The phone menu has a light pause scrim below its controls; connection loss still blocks input. The kit retains its own press feedback and target floors. A visual follower of DOM focus moves with duration.base (233 ms), easing.inOut; reduced motion places it immediately. It does not own focus or selection.

Screen coverage:

- Pause: every connected seated phone, including phones with a pending rename draft.
- Console results and final podiums in the results phase: every connected seated phone.
- Picker and start: non-leaders receive the menu; the leader retains the existing phone picker/setup controls. Team assignment keeps its phone choices.
- Settings: the leader retains the existing phone settings controls; other phones receive the menu. Settings projections also reach newly joined phones while open. Menu arrows and TV arrows share the Settings handler and focus the existing row controls.
- Playing: the console menu is absent. Card grids, answer options, cook selection and leader level selection keep their game layouts. Current intermediate scoreboards have no TV buttons; their phone-owned continuation controls remain as supplied by the game.

No game contract, game module, architecture document, tracker or dependency changed.

## Checks

Run sequentially with VITEST_MAX_WORKERS=2 and PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false. Every command completed in seconds, below the 15-minute ceiling.

- Targeted Vitest: all eight files pass (241 tests across their latest runs): menu-controller.test.ts, phone.test.ts, host-keyboard.test.ts, host.test.ts, pause-level.test.ts, settings-screen.test.ts, controller-kit/layout-renderer.test.ts, platform/game/conformance-private.test.ts. Initial obsolete phone expectations were updated for the newly required results controller and non-leader settings projection; subsequent focused runs pass.
- tsc -b tsconfig.build.json: pass.
- ESLint on changed TypeScript/TSX files: pass.
- Design lint: pass.

No DOM/browser tests, installs, network operations or commits were performed. Visual UAT is pending the integrator's batch.

## Batch UAT

1. With a leader and non-leader phone, pause from a phone. On each phone use the D-pad to focus Effects and Music, adjust both with Left/Right, choose Resume with Circle, then pause again and resume with Cross. Reload the TV and confirm both saved levels. Check the phone's light veil and kit press scale.
2. Focus Quit from a non-leader phone and press Circle: remain paused. Choose it from the leader: return to picker.
3. Drop a player long enough for the disconnect pause. Confirm the TV waiting panel, large room code and countdown remain; a non-leader cannot carry on, and the leader can use the menu to carry on without the missing player.
4. From a non-leader phone navigate the picker, select a game and use the start screen. Confirm the leader's existing phone choices remain usable, including setup and teams. Open Settings from the leader, adjust rows from the non-leader menu, and join another phone while Settings is open.
5. At results and final podiums, use a non-leader phone to move focus, continue, play again and return to picker as available. Confirm intermediate phone-owned choices remain intact.
6. Check gameplay card grids, answer options, cook picker and the level select leader view: their controls remain and no console menu appears.
7. Repeat pause, picker and results with reduced motion enabled. Focus changes immediately; presses and state changes remain. Check TV keyboard arrows, Enter, Esc, Tab and Settings alongside phone input.
8. Check the smallest supported landscape phone and a larger phone; rotate to portrait and back. Controls retain kit floors and the existing rotate prompt.

## Close-out

Implementation ready for independent review and batch UAT. No commit, per this round's brief. Automated checks do not claim visual acceptance.

## Requests

Integrator: run and inspect the batch-UAT list, record evidence and update shared trackers at integration. No contract change requested.

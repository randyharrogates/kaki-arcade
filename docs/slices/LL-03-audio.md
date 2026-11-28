# LL-03 · Lift Lobby music, effects and controller UAT

LL-007 covers the original score and handling sounds. This slice also supplies an arcade-entry UAT driver for LL-001, LL-002, LL-003, LL-004 and LL-006.

## Close-out

- Eight arrangements share an original eight-bar theme with electric keys, mallet, plucked and reed variations. The job controls tempo, transposition and percussion. The host synthesizes the notes on the arcade music bus.
- Nine effects cover grip, paired lift, set-down, throw, landing, physical obstruction, delivery, low time and finish. In versus, teams share the music, timer and result cue. Furniture sounds pan 42% toward the corresponding TV pane. Concurrent effects prioritize deliveries and impacts on each side.
- [Listen to the 18 rendered previews](../../design-gate/lift-lobby/audio/index.html). They use the production synthesizer. Regenerate from the checkout with Node 24, Playwright Chromium and ffmpeg using `node tools/music/render-lift-board.ts`. Theatre previews stay outside the web asset bundle.
- All arrangements verified at 24 kHz stereo. The eight-bar loops run 15.00–21.33 seconds with an end-to-start sample difference at or below 0.00001. The loudest music peak was −6.92 dBFS. The example two-team mix peaked at −12.37 dBFS.
- Three focused runtime tests cover frozen/repeated views, eight stage clocks, simultaneous crew sounds, wall collisions and shared clock/result cues. TypeScript, changed-file ESLint and design lint passed.
- The real-controller UAT enters via the game picker, carries and delivers a carton, exits via pause to the same setup, selects all eight jobs, waits for drawn canvases, captures every stage in both modes and races two crews with separate scores. After capturing all sixteen stage and mode combinations, a scored versus job and a scored co-op job each expire on the live simulation clock. A phone continues from each game report to shared results, where the driver checks the co-op delivery summary and team winner.

## Requests

Run LL-01-lift-lobby on main after the merge batch with eight browser profiles, inspect the captured host/controller screens, and listen to the mix on the target TV. Independent review and physical speaker balance remain with the integrator.

Review: clean

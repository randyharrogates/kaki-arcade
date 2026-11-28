# LL-14 · Verify live 3D on the shared screen

LL-003, LL-006, LL-008 and LL-009. The campaign and character-selection scenarios verify every expected arena canvas. The test reads the actual WebGL2 context, checks for depth testing and drawn triangles, then samples a Playwright screenshot taken after browser composition. This catches a blank room that publishes simulation state and draw counters.

## Close-out

Exercise First Flat with the eight selected animals, all eight campaign jobs in co-op and versus, and the separate tilt, throw and stack replays. Record the actual results and visual inspections on main.

The independent review covered the campaign assertions, production performance scenarios and input-driven tilt/throw recorder at 0c68a12f.

Review: clean

## Requests

Run the merged campaign once. Preserve the previous 2.5D evidence as the visual reference for the migration.

# LL-18 · Carrying together

LL-003, LL-004, LL-006, LL-008 and LL-009.

## Close-out

- The first mover faces along the sofa and plants their feet. A pulsing bracket identifies the vacant end, and remains steady under reduced motion. When the partner grips, both straighten under the load. During a switch the outgoing mover opens their gloves, the supporting mover keeps both gloves on their rail, and the replacement takes the weight. The solo dolly slides in on grounded casters with a contrasting deck and tread strips.
- A failed move records its world contact and attempted displacement. The simulation probes that same move until the crew retreats, pivots clear, or the obstacle moves away. A marker identifies the caught corner through an occluding fixture, and both movers brace. The effects bus plays one scrape for the episode. The normal impact counter and stage-challenge rules still run on their existing cadence.
- A catch records incoming velocity before the box stops. The receiver yields in that direction and keeps both hands on the load. A premature reach leaves both palms open while the object continues in flight. First Flat movers backing up with heavy cargo turn their upper bodies to look along the route. Their grips stay on the moving handles. The initiating mover also reaches toward the actual stall latch. A returning seat's TV marker grows briefly, with a static acknowledgement during reduced motion.
- The [interaction board](../../design-gate/lift-lobby/presentation/carrier-board.jpg) uses production WebGL gameplay and physical controller input for all nine panels. It includes a third player joining and replacing seat 2, a held jamb contact and a genuine premature catch with the carton still airborne. The fixed inspection camera gives the crops a consistent scale. The ordinary gameplay camera remains active in the game.
- The original First Flat rehearsal supplies the paired route. The `handoff` and `earlyCatch` continuations in `tools/lift-lobby/handoff.ts` return simulation frames for the two additional interactions. The solo replay walks from spawn via (2.65, 6.10), (2.65, 4.25), (3.44, 4.25), then presses Grip; the board samples 2 and 17 ticks later. Targeted tests cover all eight archived routes, reduced-motion grips, split audio, three-handed exchange, failed catches, one scrape through a ten-tick static brace, and clearing it on retreat.

## Requests

Use LL-17's recorded rejoin tick for both the TV and phone. Preserve LL-19's locked piano check when combining the handle cues. Integrator to record the independent review verdict, then run integrated muted versus, reduced motion and audio UAT on main.

Independent review at cd228db98.

Review: clean

## Integrated checks

All 128 game and replay tests passed. The [eight-controller campaign](../../uat/evidence/LL-01-lift-lobby/round-animations-1129/REPORT.md) exercised every job in both modes. The [muted route replay](../../uat/evidence/LL-19-prop-motion/integrated-campaign/README.md) cleared every job and captured both teams’ receipts. The [returning phone](../../uat/evidence/LL-17-round-presentation/confirmed-return-1129/REPORT.md) recovered seat two, its character and its controls. The reference frame budget and native TV check remain open in [status](../STATUS.md).

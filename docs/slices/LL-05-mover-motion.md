# LL-05 · Articulated moving crew

LL-001, LL-002, LL-003, LL-004, LL-006, LL-007 and LL-008. The eight-seat crew uses original 1.69 m Blender miniatures at the shared 20° azimuth and 40° elevation. All gameplay movement comes from the authoritative simulation and its accepted events.

## Implementation

- The sixteen-bearing sheet contains eight heads and torsos, one directional boot and left/right open and closed work gloves. World-space limbs place the feet from measured distance and track the furniture handles through rotation, backstepping, lifting and lowering. Both grips remain readable across the back-to-front furniture overlap.
- The first heavy grip braces, two movers support the ends, and a sole connected mover rolls the load on a visible dolly. Wheeled loads swivel and roll with their movement. Throw, catch, failed reach, impact, lift transfer and release interrupt the active gesture. Releasing on a lift remembers the original handle while the item moves to the far landing.
- Reduced motion removes optional foot lift and smoothing while preserving the supported height, individual hands, contact shadow and release. The two detail sheets use the same attachment geometry.
- Wall clipping first checks conservative projected bounds for the actual airborne sprite or posed joints. The repeated eight-player Last Lorry diagnostic on the integration host measured full co-op draw p95 at 4.5 ms and full split at 5.3 ms, down from 23.3 and 30.1 ms before this change. Half split measured 2.1 ms. Formal hardware assessment belongs to the integration batch.

## Rendered options and checks

The [rig comparison](../../uat/evidence/LL-05-mover-motion/rig-options.jpg) shows the previous four whole-body poses against the selected articulated carry in the game. Full mover-sheet decode falls from 36.0 to 10.7 MiB. The new gloved hands follow the object while the hips and feet can face or travel in a different direction.

[Normal-speed co-op with stereo game sound](../../uat/evidence/LL-05-mover-motion/coop.mp4) runs the same 626 simulation ticks as [four versus four](../../uat/evidence/LL-05-mover-motion/versus.mp4) and [half detail with reduced motion](../../uat/evidence/LL-05-mover-motion/reduced.mp4). The [input companion](../../uat/evidence/LL-05-mover-motion/input-companion.mp4) follows the two active controllers. The [one-third-speed review](../../uat/evidence/LL-05-mover-motion/contact-replay-third-speed.mp4) and [contact sheet](../../uat/evidence/LL-05-mover-motion/contact-sheet.jpg) show the carton, both sofa grips and set-down. Adjacent JSON files retain per-tick inputs, the active choreographic instruction, projected subject position and the authoritative event log.

The rehearsal starts from First Flat's normal spawns, grabs the carton on tick 93, throws on 125, catches on 130 and places on 203. The pair take the sofa ends on 293 and 319, hit the jamb on 383, then pivot and carry through the opening. The sofa lands on 592 and the second mover releases on 602. The capture uses the same screen and synthesized sounds as play. It does not assess phone latency.

## Reproduction

From the repository root, render with Blender and pack with a Pillow-enabled Python.

```sh
blender -b -P design-gate/lift-lobby/art/crew_atlas.py -- /tmp/lift-lobby-crew
python3 design-gate/lift-lobby/art/crew_pack.py /tmp/lift-lobby-crew apps/web/src/games/lift-lobby/host/art
node tools/lift-lobby/record.ts /tmp/lift-lobby-films
python3 design-gate/lift-lobby/motion/annotate.py /tmp/lift-lobby-films
```

The recorder uses installed Playwright Chromium, Vite and FFmpeg, 1920×1080 at 30 fps, deterministic 60 Hz inputs and the production sound engine in a stereo offline audio context. Browser routes serve the local build directly. It can capture just one layout by appending `coop`, `versus` or `reduced` to its command.

## Close-out

Six focused motion tests passed, including support-foot stability, opposite-end grip during reverse travel in both motion settings, lowering, delivery, solo dolly, partner waiting and a stage-three transfer followed by rotation on the far landing. The full TypeScript project build, ESLint on the changed TypeScript and repository design lint passed in the assembled issue check. The normal, split and reduced renders, actual input companion, pose board, stills and slowed grips were inspected. The merged batch owns full-stack UAT.

Review: clean

The [final co-op, versus and reduced-motion recordings](../../uat/evidence/LL-05-mover-motion/merged-build/) use the merged game and its stereo mix. The input companion and slowed contact replay cover hand placement, shared carrying and release.

## Requests

Integrate with LL-04 room artwork, LL-06 authoritative events and audio, and LL-07 room feedback. Record the rendered rig choice and batch evidence in the shared trackers.

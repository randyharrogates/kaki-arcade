# LL-15 · Follow the crew

LL-001, LL-002, LL-003, LL-006, LL-008 and LL-009.

## Close-out

The TV opens each job with a 24-tick overview, then its cutaway follows the group. The angle stays fixed. A small dead zone keeps short movements and load bob from shifting the floor. A compact crew fills more of the view. As players separate, the camera opens faster than it closes. The lens has finite limits in both directions. The safe frame includes mover feet, heads and seat indicators, the eight corners of held furniture, airborne throws and disconnected movers awaiting rejoin. With no connected movers the view holds its last position.

Co-op uses one tracker. Each versus pane owns its own tracker. Reduced motion holds a stationary overview; changing the preference redraws even a paused room. The recorder reads the actual projection submitted for each frame to place its input annotations.

The [camera board](../../design-gate/lift-lobby/motion/crew-camera.webp) shows the opening shot, the carton carry, the sofa travelling through the doorway, that same instant after enabling reduced motion, and independent four-versus-four play. For the final shot the red crew uses the normal First Flat controller route and the blue crew receives no movement input. Both take part in the live simulation. The moving and stable views use the same meshes, lighting and shadow passes.

## Requests

Include this slice in the main campaign and hardware performance run. Preserve the independent framing of both crews when merging the mover footwork update in the same renderer.

Sixteen focused camera, mesh and replay tests passed. They include an eight-seat spread checked every tick, opposing four-player crews, a raised platform, tilted and airborne cargo, disconnected seats and a replay rewind. TypeScript, changed-file ESLint and design lint passed.

Review: clean

On integrated main, all 109 game and replay tests passed. Eight paired phones entered every job in shared and versus play. The two crew views diverge after the Red delivery, with the Red carrier near the lorry and Blue at its starting area. [Latest campaign](../../uat/evidence/LL-01-lift-lobby/follow-camera-1129/REPORT.md) · [Phone delivery](../../uat/evidence/LL-01-lift-lobby/follow-camera-1129/first-flat-phone-delivery.webm)

The [10-second co-op film](../../uat/evidence/LL-15-crew-camera/playback/coop.mp4) follows the actual carton handoff and paired sofa through the doorway. It includes the original stereo game audio. The [six frames](../../uat/evidence/LL-15-crew-camera/playback/carry-sequence.jpg) show the starting overview, the close carry and the pan toward the loading area.

A [single joined phone](../../uat/evidence/LL-15-crew-camera/solo-delivery-1129/REPORT.md) picked up a carton and earned 100 points at the lorry. The four screenshots show the camera travel from the flat to the loading bed.

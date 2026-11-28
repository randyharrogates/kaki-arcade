# LL-16 · Mover footwork

LL-006 and LL-009. The previous rig already planted alternating boots and shortened a heavy mover’s stride. This change gives the upper body a short directional response when a player starts, turns or stops. A heavy load also makes boots scuff at intervals measured in distance travelled. The eight seats share the same timing and pose limits.

## Close-out

The effects use actual travel between simulation frames. Each viewport owns an eight-seat history and no timers. A disconnect, teleport, seat replacement or timeline jump clears old motion. Hands holding a load and planted boot soles keep their world coordinates. Full detail places two fading dust lobes at the planted heel in a separate depth-tested colour pass. Half detail retains posture and omits particles. Reduced motion preserves the existing grounded rig.

The [before-and-after board](../../design-gate/lift-lobby/presentation/footwork-board.jpg) compares six real, identically cropped WebGL frames. Both rows start one mover at the First Flat entrance, remain stationary through tick 12, hold east for ticks 13–26, turn south for ticks 27–38 and release the stick at tick 39. The columns show ticks 14, 28 and 39. Both rows use the same camera, viewport and production models. The top row uses the scene at `b06e47d6c`. Compare the planted sole, the direction of the shoulder movement and the short dust puff behind the boot.

Four new response tests cover actual support height, planted hands and boots, direction changes, motion sampling, heavy scuffs, half detail, reduced motion, disconnects, teleports and replay rewinds. The ten existing rig tests pass alongside them. TypeScript project build, changed-file ESLint and design lint pass.

Review: clean at `ad000cd8`. The independent reviewer inspected the comparison board, the depth-tested effects pass and both accessibility/detail settings.

## Requests

Integrate the fifth optional GPU render queue alongside LL-15’s camera matrix, and keep the live reduced-motion query connected to both motion systems. Final TV and split-screen UAT belongs to the integrated main build.

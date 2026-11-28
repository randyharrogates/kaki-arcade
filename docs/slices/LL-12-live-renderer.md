# LL-12 · Live 3D rooms and movers

LL-003, LL-006, LL-007, LL-008 and LL-009.

## Close-out

Both layouts render Blender stage, fixture, mover and furniture meshes in WebGL 2. Each pane uses its own depth buffer and camera. The camera projects continuous world geometry, including mover hands and feet, each tilted load and its shadow. An alternate camera can view another face of the same mesh for inspection. The host keeps the established player identifiers, manifests, clock, receipts and stage music.

Crew selection prepares the actual arena canvases and compiles their shaders. The room reuses its static venue shadow, per-model GPU buffers and per-frame instance batches. Loss of graphics context restores the latest requested state, including when a round paused before recovery.

The floor-contact thud and the delivery chord use the physical landing event. During lowering, both gloves follow the load’s three-dimensional handle until its release event. The screen-door finish after delivery preserves the furniture’s dimensions.

The [lighting board](../../design-gate/lift-lobby/art/live-room-lighting.webp) compares constant-bias filtering and receiver-plane correction on the same live frame and camera. The corrected treatment removes diagonal striping from the sofa, paving and lorry roof. Both use nine shadow samples per pixel. The normal host development board produced distinct 1080p co-op and four-versus-four captures with zero WebGL errors.

## Requests

Merge with the LL-11 Blender geometry and LL-13 solid-volume simulation. The integrator owns the full campaign, destination-hardware measurement and independently reviewed UAT capture on main.

The 23 focused tests passed against the physical lowering implementation, including every set-down pose and the exact audio contact time. TypeScript, changed-file ESLint and design lint passed.

Review: clean

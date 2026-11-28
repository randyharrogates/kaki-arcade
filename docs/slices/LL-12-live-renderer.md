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


## Display-sized drawing buffers

The 1080p four-versus-four layout displays each floor at roughly 933 × 525 physical pixels at device-pixel ratio one. Each pane previously rendered 1,440,000 colour pixels, then downsampled them into that space. A 944 × 531 backing store now covers the full pane with its original aspect ratio and multisampling. High-density displays retain up to 1600 × 900 at full detail. The lower-detail cap remains 800 × 450. The crew picker retains the concealed boards’ layout to allocate the final buffers before the first round frame. A resize redraws the last world state, including during a pause.

Unlit seat identifiers and surfaces facing away from the light skip shadow-map reads that contribute zero to their colour. Host status and CSS attributes update when their values change. The integrator owns the repeat hardware measurement.

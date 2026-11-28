# LL-19 · Cargo and stage motion

LL-006 and LL-009. The live Blender models now have separate cushions, carton flap, fan head, dining tabletop, caster assemblies, lorry chassis and tailgate. Hinges and wheel axles use the dimensions of the original furniture.

## Close-out

The [furniture board](../../design-gate/lift-lobby/presentation/cargo-response.webp) and [stage board](../../design-gate/lift-lobby/presentation/stage-response.webp) pair crops from the production WebGL renderer. They show unloaded and responding materials, swivel and slip, the lift sills, the folding counter, the piano lock and the closing gate. Each pair uses the same camera.

Contact speed controls settling strength. A moving table tips toward its struck corner. Grounded casters turn with actual displacement, yaw slowly on wet pavement, recover on dry ground and stop turning when lifted. Each service landing shows the transfer direction or a cross on the blocked receiving sill. The folding leaf carries a moving latch. On refusal, the wedding piano points the crew to an outstanding table. The unlocked piano lights both handles. Each team's lorry marks the opening destination, settles under its last load and shuts its gate at finish tick +32. Reduced motion immediately shows settled geometry and static cues. Both detail settings include the gameplay cues.

The mesh validator checked 61 indexed meshes with 521,576 non-degenerate triangles and 3,935,258 aggregate gzip bytes. Targeted tests cover soft and hard contact, caster travel, independent finishes, the gate hinge, opening cue, the wedding lock and reverse-direction blocked transfers.

Review: clean at `37a23b510`. The independent reviewer reopened both corrected boards and verified the baked latch attachment, contact-local tabletop response, lifted casters and reduced-motion wheel behavior. TypeScript project build, changed-file ESLint, design lint and targeted tests passed.

## Requests

LL-17 supplies the presentation clock through the final 32 ticks after a cleared arena. LL-18 supplies the mover's hand pose beside the folding-counter latch. Confirm both on the integrated build, including a team that finishes first.

## Integrated checks

All 128 game and replay tests passed. The [eight-controller campaign](../../uat/evidence/LL-01-lift-lobby/round-animations-1129/REPORT.md) exercised every job in both modes. The [muted route replay](../../uat/evidence/LL-19-prop-motion/integrated-campaign/README.md) cleared every job and captured both teams’ receipts. The [returning phone](../../uat/evidence/LL-17-round-presentation/confirmed-return-1129/REPORT.md) recovered seat two, its character and its controls. The reference frame budget and native TV check remain open in [status](../STATUS.md).

The integrated workspace typecheck passed. Repository-wide verification stopped at ESLint on the unrelated untracked design preview `design-gate/semantic-word-game/table-audio.js`. The game bundle measured 4,865,227 gzip bytes against its 8,000,000-byte allowance.

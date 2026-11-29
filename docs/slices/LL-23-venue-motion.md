# LL-23 · Camera and machinery in the eight moving jobs

LL-001, LL-004, LL-006 and LL-009.

## Close-out

The opening view and reduced-motion framing include each job’s field and roofline. Teams follow separate camera tracks over the expanded rooms. The camera keeps the nearby hand-contact scale while the crew travels outside the original flat. Splitting up widens its view, and seat numbers scale with the lens. A separate light projection covers the corners of the entire field, including heights up to six metres.

The artist and level designer reserved the first room’s built-in counter for one kinetic landmark per job. A bamboo rail hangs three pieces of swaying linen. A roaster rotates a copper drum and turns its cooling arm. The parcel belt feeds packages under a sorting paddle. Satay rotates on individual skewers. An offset press feeds a tricolour sheet. The bridal suite turns a pleated garment on a plinth. The depot runs a traversing brush beneath its gantry, and the wayang workshop lifts a painted sun between two opera drapes. The opera backdrop uses the delivering team's tally. The other fixtures follow the job clock. Reduced motion holds a representative pose. Each fixture shares a location and support footprint with the collidable floor plan.

All workshop meshes use the existing indexed vertex format and local instanced renderer. No external textures or additional runtime requests. Twenty targeted camera, prop and fixture tests passed. The workspace TypeScript project, changed-file ESLint and design lint passed.

The [fixture board](../../design-gate/lift-lobby/presentation/workshop-motion.webp) pairs two poses of each job. The [motion preview](../../design-gate/lift-lobby/presentation/workshop-motion.mp4) plays all eight workshops over 6.4 seconds. Both use the live game renderer on a neutral inspection pedestal. The mesh preload covers wing-only cargo, including its moving parts and caster assemblies.

## Requests

Capture the locations in the integrated floor plans and check both cameras, reduced motion, shadows and seat numbers in the expanded campaign. Final hardware timing belongs to the merge batch.

The combined stage contract makes field bounds, landmark and wing cargo required. The renderer consumes those fields directly. The integration cleanup passed targeted ESLint and an independent review at `e79eb9de`.

All 136 integrated game and replay checks passed. Solo, four-mover co-op and asymmetric four-versus-four cleared every new layout. A paired phone also walked across the Office Hours skybridge and collected its signature cassette. [Campaign runs](../../uat/evidence/LL-21-neighbourhood-plans/campaign/README.md) · [Recorded phone walkthrough](../../uat/evidence/LL-21-neighbourhood-plans/print-studio/REPORT.md)

Review: clean

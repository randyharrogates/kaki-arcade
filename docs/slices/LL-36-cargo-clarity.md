# LL-36 Cargo clarity

LL-003, LL-006, LL-009.

## Close-out

The full-detail renderer sizes each camera to its displayed physical pixels up to 1920 × 1080. The previous 1600 × 900 cap upscaled a shared-camera picture on a 1080p TV. The 800 × 450 fallback remains available. Two- and four-crew views allocate buffers per pane.

Free cargo has gold corner marks against the floor, backed with dark ink on light surfaces. The stage brief explains the marks. Fixed scenery and the locked piano have none. Picking up, lowering, throwing and delivering a load suppress its floor marks. The open heavy handle retains its existing partner cue.

[Before and after on the same First Flat frame](../../uat/evidence/LL-36-cargo-clarity/cargo-render-options.webp). Both panels use the live WebGL scene on a 1080p viewport. The detail crops preserve original pixel scale. Full-screen full detail draws up to 44% more colour samples. Cargo corners use sixteen block instances per eligible item in the existing depth-tested effects pass, with no extra shadow geometry or textures.

Targeted carry-cue and live-mesh tests, TypeScript build, changed-file ESLint and design lint passed.

## Requests

Integrator to measure TV frame times in shared, two-pane and four-pane modes and review cue readability on the connected display.

Review: clean

[Eight controllers in four crews](../../uat/evidence/LL-33-four-crews/furnished-pairs-nov29/REPORT.md). The integrator inspected all four rooms, the single-crew delivery, both receipt sizes and the final ranking.

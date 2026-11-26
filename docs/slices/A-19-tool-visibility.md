# A-19 · Work tool visibility

TR-060 · D-172 and D-177

The southeast chop previously hid its blade under the cap on samples 0, 3, 4 and 5. The east-facing extinguisher showed only the top edge of its tank. The revised clips keep the original standing rig, tool meshes and working hand. The cook now turns the shoulders 30° into the chop and 60° into the extinguisher sweep. The working arm carries the knife through the raised sample and planted stroke. The extinguisher nozzle stays ahead of the wrist throughout the sweep. The registered head keeps its facing and the feet stay planted.

[Chop options](../../uat/evidence/A-19-tool-visibility/chop-options.png) · [Extinguisher options](../../uat/evidence/A-19-tool-visibility/extinguish-options.png) · [All eight heads](../../uat/evidence/A-19-tool-visibility/head-registration.png)

Both signed actions retain their frame counts and playback rates. Chop repeats six samples at 10 fps. Extinguish repeats four samples at 8 fps. Each body pose is keyed in Blender and baked into the existing action sheets. Source records retain the projected blade or canister centre for the regression test. The packer continues to export the original runtime anchors.

## Close-out

The packed comparison covers every animation sample with all eight heads at both resolutions. In the nine-pixel patch around the blade centre, at least eight full-detail pixels and four half-detail pixels are opaque steel. The tank fills all nine pixels at both resolutions. The nozzle projects east of the working wrist on every sample. I inspected all three boards.

The rig reports zero foot slide and head-anchor jump in both clips. Minimum head/body composition IoU over all directions is 0.9923 for chop and 0.9996 for extinguish. All work frames keep a single connected body silhouette. The SE chop hand anchor travels 19.41 px and the E spray nozzle travels 50.40 px. Adjacent directions retained identical anchors and composite alpha across all heads and both detail levels. The seven untargeted headings in each clip retain their original source PNGs and decoded hashes. Their final workstation re-bake differed by at most one RGB value per channel with identical alpha.

| Cook body sheets | Original transfer | Revised transfer | Original decoded | Revised decoded |
| --- | ---: | ---: | ---: | ---: |
| Full | 2,027,644 B | 2,028,368 B | 61,376,432 B | 61,322,032 B |
| Half | 940,892 B | 933,606 B | 15,344,108 B | 15,330,508 B |

The production pack passed PERF-023/024 on 32 atlases with a 509,819 B manifest. The pack reused the integrated soundtrack bytes. All 58 render stamps, 33 focused Python tests, the Vitest animation-manifest test, the work-motion and connectivity checks, and design lint passed. The integrated source passed the TypeScript build and ESLint before the current batch entered Vitest. The issue changes Python, JSON and raster assets.

## Requests

Independent review and main-batch verification belong to the integrator.

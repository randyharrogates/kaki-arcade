# LL-02 · Lift Lobby Blender artwork

Requirement LL-006. Supports LL-003 and the asset side of LL-008.

## Close-out

- Built eight original stage environments from the simulation's collision geometry. Movers and furniture use the same camera as the fixed background. The foldable market counter and all deliverable cargo remain separate sprites.
- The [camera comparison](../../design-gate/lift-lobby/art/index.html) includes two 1,400 × 900 rendered options and previews of the eight jobs. The shipped 10° bearing preserves clear door widths in a shared or split view. The 23° option places the starting sofa on the golden-section line. The job photos and the game cover use the authored scene models.
- Modeled 13 cargo types, one foldable counter, and eight character variations with four poses. Rendered 224 furniture views and 256 crew views. All 480 cells passed nonempty and alpha-edge checks. Opened the camera renders, the cover, the furniture/crew strip and the eight-job contact sheet.
- Built the art at full and half resolution. A detailed room and the two atlases total up to 808,602 bytes compressed and 72.3 MiB decoded. Half resolution peaks at 582,870 bytes and 18.1 MiB decoded. Job thumbnails average 4,799 bytes. These measurements cover the listed images. Inspect actual host transfer, frame timing, grips, occlusion and legibility in full gameplay before closing LL-006.
- Addressed board review of the venue identities. The hall has a floral dais, hanging drapes, an aisle carpet and arrangements in the planters. The depot has braced shelter beams, freight racks, shutter doors and puddles aligned to the simulation's wet rectangle.

## Requests

The integrator owns gameplay captures for all eight stages in both modes, target-TV inspection, final review and performance evidence.

Review: clean

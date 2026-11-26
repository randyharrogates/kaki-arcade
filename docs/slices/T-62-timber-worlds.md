# T-62 — Stock the Timber kitchens

Requirements TR-036, TR-041 and TR-042. Art direction D-561 and D-562.

## Close-out

Each shipped kitchen bake now uses the chosen Timber stall. The Blender job reads the catalogue's collision cells, interaction anchors and actual ingredient IDs. It brings in the floor, eave, joinery, cooker, block, service fixtures and three original food stocks from `design-gate/wok-kaki-kitchen-preview/B-kitchen.blend`. Other supplies use the game's raw ingredient models in pressed trays. The coffee supply exposes beans in its front tin. Turnip tops, the pineapple crowns, flat kway teow ribbons, round noodles, skewers and bread distinguish the other permanent supplies. World positions still come from the source map.

All eight co-op shifts, the full test kitchen, three versus arenas and the tutorial use this job. The old board-only Tile and Golden alternatives retain their original sources. Arena colours remain on the stall fronts and the original four twist fixtures retain their declared tiles. The extinguisher, loose dishes, cooks, trolley and station state still belong to the simulation. When another cook can walk behind an appliance, Blender checks its projected bounds against the renderer's existing counter crop and seats the fixed geometry within that crop. The normal asset pack produces full and half versions and level-picker previews.

The original work is assembled locally in Blender from `tools/blender/timber_first_shift.py`. Each bake is an RGBA PNG at `assets/src/tabao-rush/levels/<level>/terrazzo/background.png`, 1920 × 1080. No image-generation prompt was used.

In Pasar rojak night the relevant stocks are chicken on tile 83, cucumber on 84, pineapple on 29, turnip on 44 and kopi on 59. The packed full/half stock sheet and full catalogue sheet are in `uat/evidence/T-62-timber-worlds/`.

## Verification

The 13 RGB+A bakes have fresh content stamps. Their collision and anchor exports are byte-identical to main. The production pack passed PERF-023/024. Across the thirteen kitchen rounds, the highest transfer was 4,619,036 bytes full and 2,947,800 bytes half. The highest decoded cost was 79,407,584 bytes full and 22,114,424 bytes half. Existing limits are 8,000,000 transfer bytes and 256,000,000 decoded bytes.

I opened the all-kitchen sheet, the two Pasar stock-detail rows, and the eight actual half-size picker previews. The pressed trays show the original chicken fillets and whole cucumbers at both resolutions. Static checks passed for all 58 render stamps, 19 Python tests, 57 Vitest cases, TypeScript, changed-file ESLint and design lint.

## Requests

T-63 owns runtime hints, artwork fallback, and suppressing the old atlas appliance silhouette when an authored bake has its own depth-correct artwork. The integrator owns the main asset pack, independent review, and live UAT of the reported Pasar Satay order, tutorial and versus kitchen at both TV sizes.

Review: clean. Validated source, 13 bakes, 26 texture hashes, full/half budgets and the southern cooker depth check.

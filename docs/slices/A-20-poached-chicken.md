# A-20 · Poached chicken slices

TR-041 · Native-size plated-dish review

The original chopped chicken rendered as a rectangle crossed by straight brown stripes. The selected breast has four staggered slices with tapered ends, pale cut faces, short muscle fibres, and a curved golden skin edge. Their warm sidewalls separate the meat from the white rice. The kitchen still uses the original raw chicken model for its ingredient stocks.

## Options and evidence

The four-column boards show the shipped rectangle, four rounded cuts, three broad cuts and the selected four tapered cuts. The two rounded versions read as a single pale mass on the plate. The tapered ends and warm lower edges remain distinct on the worktop and between both hands at 720p. The rice and cucumber retain their original portion pixels and anchors. [720p comparison](../../uat/evidence/A-20-poached-chicken/options-720p.png) · [1080p comparison](../../uat/evidence/A-20-poached-chicken/options-1080p.png)

Each board reconstructs the completed plate from its packed container and three registered portions, fits the packed loose chicken and plate to the worktop and carry boxes, and uses the screen scale measured in the T-55 mounted item-state captures. The cook and counter are offline composites. Both TV detail settings use the full item sheet. The recipe icon row shows the native packed icon master. The active Timber ticket uses its chopping-station symbol and written ingredient names. The chicken portion also supplies the recipe's finished-ingredient icon in the host view model.

| Item sheet | Original transfer | Selected transfer | Original decoded | Selected decoded |
| --- | ---: | ---: | ---: | ---: |
| Full | 240,962 B | 242,174 B | 950,976 B | 953,008 B |
| Half | 93,006 B | 93,312 B | 237,744 B | 238,252 B |

## Close-out

- The production Blender job checked all 71 models. Only the loose chopped chicken, plated chicken portion, completed chicken rice and its recipe icon changed. The other 67 PNGs retain their original bytes. The completed plate's alpha is identical to the prior plate. The chicken occupies 10.9% of the visible composition, rice 19.4% and cucumber 7.0%. Removing or shifting any serving portion still fails validation.
- The native silhouette regression checks the upper and lower contours and independent valleys between slices on both the loose and portion masters. All 22 item-polish tests, nine render-job tests, the production job contract, Python compilation, design lint and 58 render stamps passed. The production entry point also returned failure for an invalid recipe.
- The combined A-19/A-20 production pack passed PERF-023/024 across 32 atlases with a 509,819 B manifest. The independent T-73 comparison found identical foreground carry unions over 43,140 coordinates. All four geometry tests passed across 28,008 cases with C1–C5 counts of 0, 0, 0, 84 and 8,576.
- The integrator inspected both native boards and selected four tapered cuts. This slice uses locally authored Blender geometry.

## Requests

Independent review and main-batch verification belong to the integrator.

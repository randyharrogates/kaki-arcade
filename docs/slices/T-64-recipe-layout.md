# T-64 · Compact recipe tickets across Wok Kaki

TR-032, TR-036, TR-055 · D-561

## Close-out

The Satay ticket reads “Chop satay → Grill satay → Chop cucumber → Plate →
Serve” in a single horizontal strip. Each action has its own 34 px pictogram
and a bold 21 px caption below it. For dense tickets the action and ingredient
occupy separate lines. Consecutive operations on different ingredients at one
station share a caption that names each ingredient. Plate, Plate: mix and
Plate: spread remain distinct instructions.

The painter measures the published recipe with the loaded font. It reserves
eight logical pixels between captions plus five on each side of an arrow.
Arrows sit halfway between consecutive tile centres. The 440 px co-op and
670 px versus tickets use the same painter. Each dish retains its order
number, 34 px heading, patience bar and warning. Versus keeps the team
borders, team queues and overflow counts. The guided tutorial inserts the
same prepared Satay strip above its numbered lesson groups.

Tickets and route surfaces remain preallocated. The 178 px paper and 110 px
route rasters replace the 277 px paper and 188 px route on later co-op shifts.
The tutorial reuses a prepared Satay surface. Preparing that extra 440 × 110
surface on a first-shift mount costs 193,600 decoded bytes. Frame times
remain a main-batch measurement.

### Verification

All 92 targeted Node cases and four Chromium cases passed. The card painter
tests exercised all seven recipes, both card widths, fallback and bundled
fonts, complete captions, icon positions, arrow counts and ink bounds.
Both TypeScript builds, changed-file ESLint, design lint and the whitespace
check passed.

The production-screen fixture loaded the Pasar rojak night bake and showed
Satay, Rojak and Chicken rice with one overflow order. Arena 1 used the
seeded arrival and ageing rules until all four red cooks and all four blue
cooks had five orders per team. At both widths the framebuffer showed the
red ticket under the red kitchen and the blue ticket under the blue kitchen.
Both team-coloured “+4” badges appeared. Screenshot pixel checks found
the correct border colour and visible ink for every line of each team's
recipe captions.

All eight full-screen captures were opened. The kitchen signage and bakes
here predate the other issues in this merge batch.

| Screen | 1280 × 720 | 1920 × 1080 |
| --- | --- | --- |
| First shift | [View](../../uat/evidence/T-64-recipe-layout/first-shift-1280.png) | [View](../../uat/evidence/T-64-recipe-layout/first-shift-1920.png) |
| Pasar rojak night | [View](../../uat/evidence/T-64-recipe-layout/pasar-rojak-night-1280.png) | [View](../../uat/evidence/T-64-recipe-layout/pasar-rojak-night-1920.png) |
| Arena 1, full queues | [View](../../uat/evidence/T-64-recipe-layout/versus-1280.png) | [View](../../uat/evidence/T-64-recipe-layout/versus-1920.png) |
| Guided Satay | [View](../../uat/evidence/T-64-recipe-layout/tutorial-1280.png) | [View](../../uat/evidence/T-64-recipe-layout/tutorial-1920.png) |

## Requests

Inspect the integrated Pasar rojak night ticket with the station signs,
trolley warning, held items and room code. The headless device-size check
does not establish physical reading distance.

Review: clean. Validated all seven recipe routes, both team queues and the 720p and 1080p captures.

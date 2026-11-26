# T-52 · Wok Kaki TV text and HUD spacing

TR-005, TR-032, TR-050, TR-064, PLAT-025 and NFR-A11Y.

Batch 18 X-13 shows the trolley warning in strip 113, the co-op score in stills
114 and 126, and the cook picker in stills 02, 16, 30, 45, 59 and 73.
[Batch 18 review](batch18-review.md).

## Close-out

[Comparison board](../../uat/evidence/T-52-hud-polish/layout-board.html) ·
[1440 × 890 render](../../uat/evidence/T-52-hud-polish/layout-board.png).
Option A shows the original arrangement with the 1 : 1.618 picker header.
Option B keeps the complete heading inside the same 754 px header, with the
control hint wrapping beside it. The header and team-size control still fit
beside the room code.

The co-op stars use the empty space below the order overflow badge. The
239 px feedback slot fits “Trolley coming” at 34 px. The timer retains its
185 px width and position. The upper chips and the lower feedback have 21 px
horizontal separation. Raising the chip labels by 5 px gives the values more
clearance. All three 55 px stars retain 13 px horizontal insets. The kitchen,
three order cards, room code slot and versus HUD retain their geometry.

D-430's literal score text is preserved. The separator uses 34 px body type
and stays with the 89 px star-count phrase when the line wraps. Browser checks
cover the Batch 18 score of 974 with all four star counts at 720p, 1080p and
2160p. The picker test measures title ink against its hint and the hint against
the portrait grid in the existing live-resize room-code test.

The three co-op chip rasters use 17,800 fewer RGBA bytes. The change adds no
draw passes, texture updates or round-time requests. These are allocation and
code-path observations. Frame time remains a main-batch measurement.

### Concurrent feedback and bundled fonts

A serve on the trolley-warning tick now uses its own 137 px slot on the
bottom row, 13 px left of the room code. The warning keeps its 239 px slot
beside the stars. Each slot is reserved against rejection notices and
the score, tip and warning keep their original entrance and lifetime.
The renderer test publishes both events together and republishes the same
view, checks their separate visible bounds during both motion modes, and
checks expiry. The board shows this simultaneous state.

A-17's DM Sans has a wider arrow glyph. The old recipe fitter threw on Satay
before the all-icon fitter ran. Both existing full-width layouts are attempted
first. If neither fits, the all-icon fitter can use the existing 80% horizontal
text floor for the arrows too. Their 34 px height and both gaps stay intact.
The fallback and bundled fonts show the same five illustrated instructions
across two rows. [Satay card comparison](../../uat/evidence/T-52-hud-polish/satay-fonts.png).

Canvas stores transforms as float32. Rounding a measured scale up put the
Cucumber plaque's last line 0.0000036 px past a 112 px band under DM Sans.
The scale now moves down one representable step when the painted scale would
exceed the band, subject to the existing width floor.

### Verification

The final combined Node run passed 257 tests in 11 files. All six Chromium
tests passed across the results, cook picker, recipe cards and HUD. Both
TypeScript builds, changed-file ESLint, design lint and the whitespace check
passed. Real canvas
checks exercise all seven recipes in co-op and versus with fallback and
bundled fonts, including every icon, arrow, complete route word, 34 px text,
two-row limit and the existing clipping and condensation bounds. The
production picker mount and resize test passes with the bundled fonts, as do
the 974-point co-op result and HUD slot width checks.

The browser fixture reads A-17's real stylesheet and WOFF2 files and requires
each face to load. For the issue checks, the local A-17 font directory and
the main checkout's generated assets were linked into this worktree. These
local links are excluded from the issue commit. The integration order is
A-17 followed by T-52.

Review: clean

## Requests

Record the option B decision and check
the merged X-13 picker, warning and co-op results and the C-29d code slot
with the production fonts at 1280 and 1920.

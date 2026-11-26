# T-71 Co-op HUD placement regression

TR-030, TR-031, TR-042 · T-66

## Close-out

The combined verification compared the clock's y-coordinate of 782 with the old value of 748. T-66 reduced the star chip from 89 to 55 logical pixels, giving the kitchen 34 additional pixels above the HUD.

On the 1920 × 1080 board the clock and score occupy the 89 px row at y=782. Their horizontal gap is 21 px; the score ends 55 px from the right edge. The optional +N ticket chip is 13 px left of the clock. The 191 × 55 star chip starts 5 px below this row at y=876. Its three 55 px stars share baseline 47 within the chip and have 13 px outer insets. The trolley notice has its own 239 px slot to the right. The room slot below retains the 55 px bottom margin.

I inspected the [1080p](../../uat/evidence/timber-kitchens-final/first-shift-1920.png) and [720p](../../uat/evidence/timber-kitchens-final/first-shift-1280.png) captures. Both show the +1 chip, paired clock and score, and single row of stars. The regression now checks these placements, the optional chip reservation and the actual painted star positions. Existing versus clock, hidden co-op chips, team trims and hatch checks passed.

The geometry suites passed all 43 cases and the two focused HUD renderer cases passed. Root and game TypeScript builds, changed-file ESLint, design lint and the whitespace check passed.

## Requests

Include the updated assertions in the next combined verification.

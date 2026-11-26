# K-23 · Phone removal confirmation viewport readiness

## Close-out

Batch 19 verification reported a PLAT-011 geometry failure at 932 × 430. The captured column started at y = 101.296875 both times. Its first bottom edge was 369 px, exactly the previous 390 px viewport minus the 21 px bottom inset. After the click it ended at 409 px, exactly the new 430 px viewport minus that inset. Chromium had applied the new width before the phone route received its resize notification and updated the height cap.

The removal layout fixture now waits for the requested shell width, height and inline visual viewport cap before measuring each orientation. The equality assertion still compares the complete column rectangle immediately after opening the confirmation and again after Cancel. Both the existing fallback stack and the bundled fonts exercise all six viewport sizes. The production font fixture reads the shipped WOFF2 files and verifies all three faces loaded.

Focused Chromium checks passed for both removal font modes and the phone page rotation/mount test. The TypeScript build, changed-file ESLint, design lint and whitespace check passed.

Review: clean.

## Requests

Integrate K-23 with the batch 19 verification fixes. The change is confined to the browser fixture.

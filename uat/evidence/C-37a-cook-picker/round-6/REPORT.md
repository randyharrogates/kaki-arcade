# C-37a round 6 — review 3 fixes

TR-064, TR-061, PLAT-034, PLAT-023; D-355.

- M1: DOM bounds fixture now has a header, hint, rail and Team size, and imports contentSelectors. Written, not run.
- M2: all three selection heading CSS rules require the explicit selection-remote shell. A file-reading unit test checks every heading selector, including display:contents and the second row.
- S1: hint sits below the title on the left. The 144 px header row reserves the full 466 × 144 chip at (1399,55). Grid gaps use 8 px and card padding 5 px; cursor transforms use the same gap. Bounds measure the title and hint separately. Unit corner cases at 1920 and 1280 require the full, non-fallback top-right placement. DOM assertions retain all cards, rail/status margins, chip clearance and portrait floors of 233/155 px.
- S2: badge width and gap use toBeCloseTo(expected,1) again; animation settle and max(y)-min(y) <= 0.1 remain.
- N1: readyPhones waits specifically for the selection remote's Circle before checking acknowledgement or looping.

## Checks

All commands used VITEST_MAX_WORKERS=2 and PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false.

- Targeted non-DOM tests: 42 tests pass across room-code-layout, host/cook-picker, host/content-bounds and controller-kit/shell. Initial run had one new CSS-parser failure because it included a comment; corrected comment stripping, then reran only shell (13/13 pass). Both logs retained.
- tsc -b tsconfig.build.json: pass.
- ESLint on changed JS/TS files, --max-warnings 0: pass. CSS is covered by design lint and the scope unit test.
- Design lint: pass, 702 files scanned.

## Close-out

No DOM/browser tests, screenshots, git commands or commits were run. Geometry is calculated and asserted, not browser-measured. With an 81 px rail, cards are 446.5 × 360.5 board px; the portrait allocation is 234.5 px (156.33 px at 1280). Actual font/layout measurements remain for batch UAT.

## Requests

Integrator: run both changed DOM tests, inspect full-chip placement/data-fit="fits" at 1920 and 1280 and verify portrait floors, rail/team focus and cursor clearance. Complete the review's outstanding screenshot/performance evidence in the authorised batch.

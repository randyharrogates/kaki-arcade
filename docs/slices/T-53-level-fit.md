# T-53 — Live kitchen fit at both TV sizes

TR-057 requires each whole kitchen to fit the 16:9 screen with a fixed camera and no scrolling. Batch 18 covered co-op levels 2–6 at both widths. X-13 had 1920 screenshots for levels 7–8 and all three arenas.

X-13 now keeps each original round-start or score-chip screenshot and takes a second one at 1280 × 720 in the same live room. This adds eight stills: both detail settings in each of three arenas, and the existing co-op visit to each of levels 7 and 8. Both captures record the actual level, phase, tick, viewport, document and scroll dimensions, canvas rectangle, cook positions and Pixi kitchen bounds. The assertions check the visible kitchen against the fixed 1920 × 1080 board and check the canvas against the browser viewport. Each geometry file names its screenshot.

The 720p camera check compares another live sample after cook movement and requires an advancing tick, the same level and unchanged kitchen and canvas geometry. The arena visits use the existing phone parking inputs. The co-op visits use the existing moving bots. The host returns to 1920 × 1080 before the scenario continues.

## Close-out

- Owned change: `uat/slices/X-13-wok-kaki-versus.mjs`. The T-51 watcher/bot badge check is in a separate section of the same file.
- Fast checks: TypeScript project build, changed-file ESLint, design lint, X-13 Node import, viewport and postcondition harness tests, and renderer unit tests passed (60 tests in three files). The renderer tests used a copy of the generated manifest and its three arena station-anchor files from main.
- Fresh independent review and the main-branch X-13 batch are pending. The feature branch has no browser UAT evidence.

## Requests

Integrator to run the existing X-13 slice once with its standard flags, inspect each full-size and 720p screenshot, and review the paired fit and movement JSON files before closing TR-057.

## Review fixes

- The baseline now requires the actual Pixi background bounds to remain identical over the full 377 ms kitchen pan and an advancing simulation tick. The DOM rail's exit no longer determines when the camera is settled.
- Viewport selection, renderer acquisition, each screenshot, geometry assertions and evidence writes report soft failures independently. The original arena parking drive still runs when either viewport's evidence fails. A failed parking drive remains a gameplay failure. The viewport is restored in a finally block, with a second attempt if the first restore leaves the wrong size.
- The new `tools/uat/wok-level-fit.test.ts` exercises a moving Pixi kitchen after the rail has disappeared. It injects missing geometry, a screenshot failure, bad bounds, resize/restore failures, unavailable evidence storage and a parking failure. These tests run without a browser.

Review: clean. Independent reviewer confirmed camera settling across the full transition, soft capture failures and viewport restoration on the existing gameplay path.

The integrated X-13 run recorded 16 viewport-fit measurements at 1280×720 and 1920×1080. They cover both Zi char shifts and all three Versus arenas, with both art detail settings for each arena. The scenario passed and the captures were reviewed. [Paired camera and fit evidence](../../uat/evidence/X-13-wok-kaki-versus/timber-versus-1127/REPORT.md)

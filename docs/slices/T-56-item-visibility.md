# T-56 · Occupied worktop seat markers

TR-033, TR-036 and TR-042. Batch 19's T-55 shots 10–17 and 28–35 exposed a real play-state fault. The plate and food layers rendered successfully under the numbered acceptance discs. The discs identify all cooks whose held item the station accepts, even when those cooks stand elsewhere. A rice plate, satay plate or kaya toast plate can accept more food on tile 45 in the test kitchen. Holding several admissible portions reproduced the occlusion after ordinary Cross transfers.

## Decision and risks

[Occupied worktop options and native crops](../../uat/evidence/T-56-item-visibility/occupied-worktop-options.png) compares the original grid, a raised eighth tab and the selected edge placement. All preserve the authored 89 × 55 food envelope. A raised eighth tab could appear to belong to the processing icon above it. On the selected row layout all seat centres fall inside their station, including when the neighbouring pot accepts a different cook. The west/east perimeter puts the eighth tab by the outer edge of the same cluster to clear the preceding station word. The four whole-station corner strokes still identify the station. Empty stations retain the eight discs and their individual corner marks. On occupied stations a crop of each seat's original 21 px glyph and seat/team colour replaces the larger individual disc and its corner marks. The primary cook marker keeps its full disc.

A 14 × 17 source-pixel frame contains all eight DM Sans bold numeral ink bounds measured in Chromium. The frames alias the existing 24 seat/team raster sources. Sprite count, baked raster dimensions, uploaded pixels, acceptance calculation and publish-time canvas work stay the same. The cooked soup moved 5 world pixels left to clear the rightmost tab while preserving the soup size. The slim margins make a change in the food assets or typeface a regression risk. The mounted checks cover the final A-18 atlas pack, with full item hash a34c638acc3026d0. Physical TV reading distance remains unmeasured.

## Close-out

The registered Wok Kaki renderer now has four controlled scenarios with eight cooks. Cross places the plate and adds cooked rice, or places raw broth and the station cooks it. Held portions trigger independent acceptance decisions. In the adjacent-station scene seven cooks can add cucumber to Plate while the eighth participant holds noodles for Soup. One cook targets Plate (or Soup for the pot-only scene) to exercise the restored word. Cook positions and targeting are arranged for a clear view.

The mounted test passed all four combinations of 1920 × 1080 and 1280 × 720 with full and half detail. It checks exact holder identities, individual texture views, unchanged 55-world-pixel food height, layer count, zero pool overflow and non-intersection with each food layer, other seat tabs on the same station and the restored word. It checks both brackets when both stations accept. The native board shows the two occupied neighbours at 720p. Five focused Node test files passed (68 tests). Workspace typecheck, changed-file ESLint and design lint passed.

The T-55 item ledger now identifies whether a real Cross transfers that item directly onto the shown empty worktop. Four worktops were chosen for paired appearance comparisons. A finished chicken-rice plate on a chop board illustrates the artwork, while a satay plate on the plating station permits a real transfer. The saved batch 19 evidence is preserved.

## Requests

Review the issue diff, option board and final A-18 crops independently. On merged main rerun T-55 and inspect all worktop/hand pairs at native size, especially chicken-rice-plated-rice, satay-plated-satay and kaya-toast-kopi-before-spread-with-cup. Record the selected board decision in the shared tracker and keep TR-042 pending the main evidence review.

Review: clean. The independent reviewer inspected the final mounted board, eight-seat crop, neighbouring station and existing T-55 assertions on `2db50d7c9`. The focused Chromium test passed with four occupied-station scenarios across both widths and detail modes, using the A-18 pack. Main-batch UAT is pending.

Main T-55 passed all 36 captures. Integrator and independent reviewer inspected all 69 paired states at both widths. Previous marker occlusions cleared. Physical-room recognition remains open. See `uat/evidence/T-55-item-states/codex-batch20-1p-1126/REPORT.md`.

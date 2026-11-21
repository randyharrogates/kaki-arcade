# T-23 — Order card ingredients, round 1

TR-001, TR-003, TR-041; preserves TR-031 / NFR-A11Y. Implements option E from D-391, read in the main checkout's docs/DECISIONS.md without git. Reference: tools/boards/board_order_cards.py and _board/order-cards-E-*.png.

## What changed

Recipe rows derive one portion frame per recipe part from its final process: chop → chopped; spread → spread; cooking/drinks processes → cooked; no process → raw. The drink alternative uses the existing kopi portion as the representative cup, matching the board. Assembly follows the parts, then the container only when space remains. A cup recipe already depicts its container. No repeated parts merge; a row exceeding four fails explicitly.

| Dish | Exact frames, left to right |
| --- | --- |
| Chicken rice | portion-rice-cooked, portion-chicken-chopped, portion-cucumber-chopped, step-plate |
| Char kway teow | portion-kway-teow-cooked, step-plate |
| Satay | portion-satay-cooked, portion-cucumber-chopped, step-plate |
| Laksa | portion-laksa-broth-cooked, portion-noodles-cooked, step-bowl |
| Rojak | portion-pineapple-chopped, portion-turnip-chopped, portion-cucumber-chopped, step-mix |
| Kaya toast set | portion-bread-spread, portion-kopi-cooked, step-plate |
| Kopi / teh | portion-kopi-cooked |

The renderer fits portions' tight packed bounds to 34 px co-op and 34 px versus (up to three) / 28 px versus (four), preserving aspect ratio. Step glyphs retain their original canvas treatment. Gaps remain 13 / 5 px and rows remain centred. Card dimensions, title fitting, HUD and kitchen geometry are unchanged. The existing card-fit and clearance assertions were not loosened.

There is no per-card aria text or hidden order list in the host; its canvas label remains “Wok Kaki kitchen”. No existing accessible card description required replacement.

## Bytes and draw cost

No new art or transferred files. Before preload resolves, half-detail hosts decode the full items page **instead of** its half page; full-detail hosts already did so. Packed divisors remain correct for gameplay item sprites as well as cards.

- Full items: 236,252 B transferred, 953,008 B decoded (254 × 938 × 4).
- Replaced half items: 91,036 B transferred, 238,252 B decoded.
- Half-host delta: **+145,216 B transfer (PERF-023)**, **+714,756 B decoded (PERF-024)**. Full-host atlas delta: zero.
- The board's +236,252 B / +953,008 B applies to retaining both pages; this implementation avoids that duplicate.
- Seven shared icon-row caches are baked during panel creation before ready: co-op 178 × 34 × 7 × 4 = **169,456 B**; versus 144 × 34 × 7 × 4 = **137,088 B** per panel set. Registered in the existing texture warm-up/accounting list and destroyed with panels. They add no transfer. Half-host atlas plus row-cache delta: 884,212 B co-op / 851,844 B versus.
- Manifest examples before this change: first shift 2,787,066 B half transfer / 18,371,444 B decoded; arena 1 2,801,698 B / 18,729,524 B. Adding the respective deltas remains below PERF-023's 8,000,000 B and PERF-024's 256,000,000 B. These are asset figures, not a fresh production closure measurement.
- Up to four portion/glyph draws per recipe occur once while baking the cache. During play there is **one row sprite per card**, hence eight icon-row blits at eight orders (ten at the real versus maximum), versus up to four icon sprites per card before. Patience/urgency raster updates reuse the row texture. Identical dishes share the cache; changing orders selects another prebuilt texture. No card asset loads or row baking occur in play.

## Validation

Sequential checks, with VITEST_MAX_WORKERS=2 and PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false:

1. station-art.test.ts, text.test.ts, assets.test.ts, screen.test.ts: 104 tests passed.
2. After adding shared row caches: screen.test.ts and text.test.ts: 48 tests passed.
3. pnpm exec tsc -b: passed after final code changes.
4. ESLint on the seven changed TypeScript files: passed after final code changes.
5. pnpm run lint:design: passed, 734 files scanned.

Evidence: uat/evidence/T-23-order-card-ingredients/checks.md. Inspected the existing option-E chicken-rice board PNG as the visual reference. No DOM/browser tests, UAT, perf, network, installs or git commands ran. No runtime performance or browser visual pass is claimed.

## Close-out

Implementation and requested local checks complete. No commits made, per the round's no-git instruction. _board files were not changed by this round.

## Requests

Integrator: review and run the separately owned browser visual/performance checks before closure; update shared trackers and commit the approved slice. No design or budget changes requested.

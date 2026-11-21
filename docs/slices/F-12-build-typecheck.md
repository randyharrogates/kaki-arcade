# F-12 — Build type-check

Goal: restore the strict build type-check without changing behaviour or compiler options.

Requirement scope: NFR quality gate, supporting NFR-TEST and the NN-8 build loop; no new feature.

## Each error → fix

- `games/tabao-rush/host/text.ts:92,97`: explicitly type `titleBottom` as `number`; its initial token value inferred `21 | 34`, although measured descents and line baselines produce arbitrary numbers. The calculation and rendering are unchanged; the annotation is erased.
- `apps/web/src/host.ts:95`: pass `teamsOffered === true` for both row-reconciliation flags. Optional absence previously selected no Teams row through a truthiness check; explicit false preserves that result, and true still includes the row.
- `apps/web/src/game-setup.test.ts:327`: construct a `SettingsSchema<{extra: boolean}>` with the original toggle field, then use the existing `SettingsSchema<object>` erasure boundary. This avoids an unchecked array index and gives the schema a valid settings key before erasure; no broad double assertion is added. The replacement schema still has no cross-field check.
- `games/tabao-rush/host/screen.test.ts:456`: provide an explicitly typed `Assets` fake, including an empty portraits map and no-op destroy method, instead of asserting an incomplete object.
- `games/tabao-rush/host/station-art.test.ts:20,25,28`: type the manifest frame map as `Map<string, Frame>`, giving `stateLayers` its string-array record type. Replace the now-redundant serving-frame assertion with an existence check.
- `games/tabao-rush/host/station-art.test.ts:62`: copy metadata and delete the optional `stateLayers` key, representing missing state layers under exact optional property types.

## Acceptance and validation

- Build config and root type-checks pass.
- ESLint on all five changed TypeScript files passes with zero warnings.
- Design lint passes (736 files).
- Targeted non-browser unit run: 135 passed, nine failed, one suite failed to collect. All failures are missing `assets/dist/manifest.json`, not assertion failures. Four files passed: `game-setup.test.ts`, `host.test.ts`, `host-settings.test.ts`, `text.test.ts`. `screen.test.ts` passed 17 tests, including the changed done-plaque fixture test; nine manifest-dependent tests failed. `station-art.test.ts` could not collect without the manifest.
- No DOM/browser suites, full verify, UAT, performance, installs, network or git commands were run, per the brief.

Evidence: `uat/evidence/F-12-build-typecheck/REPORT.md`.

## UAT script

No visual change. Browser UAT is excluded by the brief; review runtime equivalence and the unit/type-check evidence.

## Out of scope

Compiler/configuration changes, dependencies, generated assets, shared trackers, game rules and visual changes.

## Close-out

All reported build typing errors are fixed at their source. Runtime changes preserve title geometry and optional Teams-row behaviour. Build/root type-checks and lint gates pass. Unit validation remains incomplete because generated assets are absent. Independent review and integration remain with Claude.

## Requests

Integrator: provide the generated asset manifest in the integration environment and rerun `screen.test.ts` and `station-art.test.ts`. No source/configuration relaxation is requested. No commit was made because this round explicitly prohibits git commands.

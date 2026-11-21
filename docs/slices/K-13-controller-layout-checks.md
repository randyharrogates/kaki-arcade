# K-13 — controller layout checks, round 1

Requirements: CTRL-001, CTRL-002, CTRL-003, CTRL-005.

## Findings and changes

### K-01 — idle floating stick

**Cause:** `041721b1` (K-02, D-116) introduced the unanchored, translated 110 px base with opacity zero. At the 13 px area inset plus its 3 px outline, its initial horizontal box starts at −39 px. The knob inherits the invisible base. This is present in the original implementation, not a geometry change introduced by R-22 or C-37. The supplied image shows the empty outlined area, consistent with that state.

**Verdict: deliberate.** DESIGN §4 chooses a floating stick that appears where the thumb lands; D-116 requires the active base to be clamped inside its area. The idle decoration has no touch anchor and is transparent, not an off-screen active control.

**Change:** the shell script explicitly asserts `data-held=false` and base opacity zero, then excludes only that idle base and its descendants from viewport geometry. All other shell descendants retain the viewport check. The DOM-free unit test pins the initial −39 px box and the idle/held CSS states; existing stick routing tests cover the active clamp.

### K-03 — Triangle crosses the safe margin

**Cause:** `637af52c` introduced both the demo sizing helper and diamond CSS. The axis used `(diameter + 5)/√2 + 13`, giving adjacent circles a gap of `5 + 13√2 ≈ 23.385 px`, outside the spacing scale. At its hard-coded 110 px floor the enclosing span is about 298.635 px; on the 667 × 375 fixture's 307 px play area, Triangle starts at about −4.635 px with a 13 px bottom inset. The binary search cannot fix a floor layout that is already too large. `ec2a2a82` subsequently introduced D-122's narrow-phone `faceFloor` in UI, but this helper never adopted it. Neither R-22's `f0184011` / `9feb8c63` nor C-37 changes this helper or diamond formula.

**Verdict: regression against the design rules**, predating this batch. D-122 explicitly allows faces below 110 px on narrow phones, down to 89 px; spacing remains on the φ scale. D-051 keeps the 110 px floor at reference width and above. D-117 governs the safe margin.

**Change:** use the existing viewport face-floor helper and a true 13 px circle gap. CSS grid tracks subtract the grid gap from the intended axis step, and the sizing helper uses the matching enclosing span. No floors or assertions were weakened. Tests reproduce the old overflow and pin the corrected margin, target floor and exact radial gap at all three script viewports.

### K-04 — reported ring gap rejected

**Cause:** `6f610b25` introduced D-306's dedicated stick + four-face placement. It reports the actual ring gap, selected from **34 → 21 → 13**, rather than the general packer's **13 → 8 → 5**. The script still assumed the general packer. DOM-free placements at play areas 667 × 307, 844 × 322 and 932 × 362 report gaps **21, 13, 21 px**, respectively, with 13 px margins.

**Verdict: deliberate**, explicitly allowed by D-306. Every value is on the spacing scale. R-22's scaled option-cell floor is a different branch.

**Change:** the script checks D-306's ring ladder only for `stick-faces`, computes its edge and ring expectations independently from the measured canvas and circle geometry, and retains the general assertions for other fixtures. Unit tests pin the three actual gaps, safe bounds and measured circle separation. The permitted gap set was not expanded to arbitrary values.

### K-05 — largest fitting private label

**Cause:** `3d770ead` introduced the fixed note ceiling under **D-175**. `b485254e` added the titled-panel hierarchy and title-size cap associated with R-02 / **D-203**. The first fixture is the text-only panel at 667 × 375: its allocation steps are **34 / 21 / 13**. The script tried a higher geometrically fitting step without considering the permitted tone ladder. These ceilings precede R-22. `f0184011` and `9feb8c63` adjust compact strip title padding and landscape option floors, not these ceilings.

**Verdict: deliberate.** D-175 explicitly fixes private notes at 13 px on a 21 px line. D-203 retains the titled-panel type cap; D-132's fitting rule applies within the permitted ladder. No kit typography change remains.

**Change:** the script checks the largest fitting *permitted* step: notes stay at 13; titled body text uses 21 → 13, capped by the title; figures retain their own ladder within the title cap. Untitled body text retains 34 → 21 → 13. Title probes include the padded span's bounds and test the entire shared title group, as the renderer does. The existing DOM-free renderer test demonstrates that a note stays at 13 even when higher sizes fit, while an uncapped figure reaches 89; its name now cites D-175. The new geometry test reproduces the first panel's placement and allocation steps.

## Validation

Checks ran sequentially with `VITEST_MAX_WORKERS=2` and `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`:

- `pnpm exec tsc -b tsconfig.build.json` — passed.
- ESLint on changed TypeScript and UAT scripts, with `--max-warnings 0` — passed.
- `pnpm exec vitest run packages/controller-kit --exclude '**/*.dom.test.ts'` — **17 files, 181 tests passed**. An intermediate exact-value test expected 21 at every width; the 844 px case correctly reports 13 and is now pinned separately.
- `pnpm run lint:design` — passed, 727 files scanned.

Logs: `uat/evidence/K-13-controller-layout-checks/`. Opened all four supplied phone failure images. No browser was launched and no new browser pass is claimed. Only `git log` and `git show` were used; no commit was made, as instructed.

## Close-out

Implementation and browser-free checks complete within the assigned lane. The pure placement entry points are now re-exports from platform; platform files were read but not edited. Historical source establishes the causes above, but does not establish why the earlier batch reported passes for the latent K-01/K-03 cases.

## Requests

Integrator: run these four UAT scripts at web 5480 / signal 5481 / UAT 5482 and inspect the new evidence. Review the K-03 diamond's visible change and K-05's decision-aware ladders before integration. No tracker, contract, game, decision or lockfile changes were made.

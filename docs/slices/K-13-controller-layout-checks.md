# K-13 — controller layout checks, rounds 1–8

Requirements: CTRL-001, CTRL-002, CTRL-003, CTRL-005, CTRL-007.

## Findings and changes

### K-01 — idle floating stick

**Cause:** `041721b1` (K-02, D-116) introduced the unanchored, translated 110 px base with opacity zero. At the 13 px area inset plus its 3 px outline, its initial horizontal box starts at −39 px. The knob inherits the invisible base. This is present in the original implementation, not a geometry change introduced by R-22 or C-37. The supplied image shows the empty outlined area, consistent with that state.

**Verdict: deliberate.** DESIGN §4 chooses a floating stick that appears where the thumb lands; D-116 requires the active base to be clamped inside its area. The idle decoration has no touch anchor and is transparent, not an off-screen active control.

**Change:** the shell script explicitly asserts `data-held=false` and base opacity zero, then excludes only that idle base and its descendants from viewport geometry. All other shell descendants retain the viewport check. The DOM-free unit test pins the idle/held CSS states; existing stick routing tests cover the active clamp.

### K-03 — Triangle crosses the safe margin

**Cause:** `637af52c` introduced both the demo sizing helper and diamond CSS. The axis used `(diameter + 5)/√2 + 13`, giving adjacent circles a gap of `5 + 13√2 ≈ 23.385 px`, outside the spacing scale. At its hard-coded 110 px floor the enclosing span is about 298.635 px; on the 667 × 375 fixture's 307 px play area, Triangle starts at about −4.635 px with a 13 px bottom inset. The binary search cannot fix a floor layout that is already too large. `ec2a2a82` subsequently introduced D-122's narrow-phone `faceFloor` in UI, but this helper never adopted it. Neither R-22's `f0184011` / `9feb8c63` nor C-37 changes this helper or diamond formula.

**Verdict: regression against the design rules**, predating this batch. D-122 explicitly allows faces below 110 px on narrow phones, down to 89 px; spacing remains on the φ scale. D-051 keeps the 110 px floor at reference width and above. D-117 governs the safe margin.

**Change:** use the existing viewport face-floor helper and a true 13 px circle gap. CSS grid tracks subtract the grid gap from the intended axis step, and the sizing helper uses the matching enclosing span. No floors or assertions were weakened. Tests reproduce the old overflow and pin the corrected margin, target floor and exact radial gap at all three script viewports.

### K-04 — reported ring gap rejected

**Cause:** `6f610b25` introduced D-306's dedicated stick + four-face placement. It reports the actual ring gap, selected from **34 → 21 → 13**, rather than the general packer's **13 → 8 → 5**. The script still assumed the general packer. DOM-free placements at play areas 667 × 307, 844 × 322 and 932 × 362 report gaps **21, 13, 21 px**, respectively, with 13 px margins.

**Verdict: deliberate**, explicitly allowed by D-306. Every value is on the spacing scale. R-22's scaled option-cell floor is a different branch.

**Change:** the script checks D-306's ring ladder only for `stick-faces`, computes its edge and ring expectations independently from the measured canvas and circle geometry, and retains the general assertions for other fixtures. Unit tests pin the three actual gaps, safe bounds and measured circle separation. The permitted gap set was not expanded to arbitrary values.

### K-05 — largest fitting private label

**Cause:** `3d770ead` introduced the fixed note ceiling under **D-175**. `b485254e` added the titled-panel hierarchy and title-size cap associated with R-02 / **D-203 / D-383**. The first fixture is the text-only panel at 667 × 375: its allocation steps are **34 / 21 / 13**. The script tried a higher geometrically fitting step without considering the permitted tone ladder. These ceilings precede R-22. `f0184011` and `9feb8c63` adjust compact strip title padding and landscape option floors, not these ceilings.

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

## Round 2 — pair-specific clearance (CTRL-002)

Integrator UAT confirmed K-01 and K-03, with images inspected, and rejected K-04 at line 107 (`stick gap to dash at least 21`). The round 1 script mistakenly reused D-306's **reported ring gap** for stick-to-face pairs. D-306 changes spacing between face rings to **34 → 21 → 13**; it does not impose that larger ring clearance on the stick column. The dedicated placement sets the stick's right edge to `left - margin`, while the nearest face starts at `left`: their clearance is exactly the selected **13 → 8 → 5** edge step. Other layouts retain the general D-117/D-118 gaps, including the existing 8 px grid-cell exception. All selected spacing values remain on the φ scale.

**Verdict: assertion regression in round 1; placement is permitted.** No kit placement change is needed. The pairwise UAT loop now uses the ring gap only for face-to-face pairs and the independently checked margin step for stick-to-face pairs. The geometry unit test checks every face pair against the ring gap, every stick-to-face pair against the margin, and pins the nearest stick clearance to exactly **13 px** at all three UAT sizes. Ring gaps remain **21 / 13 / 21 px**.

Re-read K-05 against `layout-renderer.ts`'s measurement code: notes use 13; titled bodies use 21/13 capped by the shared title size; figures use 89/55/34/21 with the same cap; untitled bodies and grid labels use 34/21/13. Title probes include their padded spans and all shared titles, and grid probes cover their shared group. Its current checks match these distinct permitted ladders, so no further K-05 change was made. Browser UAT remains with the integrator.

Round 2 validation ran one check at a time with the round 1 environment: typecheck, ESLint on the round 1 changed TypeScript/UAT files, the controller-kit non-DOM suite, and design lint all passed. Logs are `uat/evidence/K-13-controller-layout-checks/r2-{typecheck,eslint,vitest,design}.log`. No git command or browser was run.

### Round 2 Close-out and Requests

Pairwise assertion and geometry coverage corrected. Integrator: rerun K-04 and run the pending K-05 at web 5480 / signal 5481 / UAT 5482, then inspect the evidence. K-01/K-03 retain the integrator's reported round 1 acceptance. No shared trackers, decisions, placement implementation, contracts, dependencies or lockfile changed.

## Round 3 — insufficient canvas, motion prompt and private strip

Requirements: CTRL-002, CTRL-003, CTRL-007 (motion permission presentation).

### K-04 — `every` floor assertion

**Cause and verdict: deliberate placement/renderer behaviour, stale assertion.** The failure image shows the motion permission prompt. K-06 hides the placed controls while that prompt is mounted (`layout.css`); browser rectangles for those hidden controls are zero. Independently, D-328 and D-329 explicitly supersede the assumption that rendered controls can never be smaller than their placement floors: an insufficient browser canvas scales the entire controller uniformly, while placement preserves its floors and reports the required area. D-117/D-122 preserve placement floors; D-306 applies its special stick/face ring only to the dedicated combination, not `every`. D-341 prevents the status row from causing avoidable scaling of otherwise fitting stick/face layouts; it does not make the deliberately impossible `every` combination fit.

**Change:** decline the permission prompt before measuring placed controls; divide measured target dimensions by the actual engine scale when checking placement floors. Require a positive scale no greater than one and retain `data-fits=false` for `every`. No floor was lowered. Pure placement tests at all three UAT sizes confirm `fits=false` and a stick at least 178 × 178 px. D-328/D-329's explicit rendering scale remains in the kit. No git command was run in this round; decision and source evidence establish the verdict without assigning a new historical commit.

### Motion permission — unstyled “Not now”

**Verdict: kit presentation regression.** `motion-parts.ts` applied only note and pressable classes to the decline button, omitting the sibling's `ka-layout-target` panel treatment. Inspected K-04's `16-phone1-failure.png` and confirmed the default grey browser box.

**Change:** both actions now use `ka-layout-target ka-pressable`, sharing panel treatment, edge, ink, radius and font. The prompt retains its 13 px gap; both buttons have the token 89 px width floor and 68 px height floor before D-328 scaling. DOM-free tests cover both action classes, the shared token floors and the gap; existing tests retain the action/focus behaviour.

### K-05 — private strip versus answer grid

**Cause and verdict: deliberate under D-203 (2026-11-18), stale horizontal-only assertion.** Inspected `17-phone1-failure.png`: the `answers` part in `long-answer` / private `picker` spans the private panel's x-range, but sits below it. D-203 deliberately prefers a private text strip above a four-option grid, rather than a side panel. D-370 subsequently adds compact strip candidates.

**Change:** for that specific fixture, require the answer grid's top to clear the private panel's bottom by at least 5 px (the compact separation floor); retain horizontal separation checks for other fixtures. Pure placement tests identify the sole part as `answers`, require a fitting layout, and check vertical clearance at all four K-05 sizes. No kit placement change.

### Round 3 validation, Close-out and Requests

Ran the required checks one at a time with `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false` and `VITEST_MAX_WORKERS=2`: build typecheck, ESLint on changed TypeScript/UAT scripts, controller-kit non-DOM tests (**17 files, 189 tests**), and design lint all passed. Logs: `uat/evidence/K-13-controller-layout-checks/r3-{typecheck,eslint,vitest,design}.log`.

Implementation and browser-free validation complete. No browser or git command was run; no commit, dependency, lockfile or shared tracker change. Integrator: rerun K-04 and K-05 at web 5480 / signal 5481 / UAT 5482 and inspect the prompt styling and private-strip evidence. Browser acceptance remains pending.

## Round 4 — review corrections

Requirements: CTRL-001, CTRL-002, CTRL-003, CTRL-005, CTRL-007.

**Renderer regression (CTRL-002, D-328):** the required canvas overflowed the area while scaling around the area's centre, leaving the right edge clipped. `layoutFit` now computes a uniform scale and horizontal/vertical centring offsets; the renderer uses top-left origin and translates in area coordinates. Pure geometry tests check every placed part of `every` at 667 × 375, 844 × 390, 932 × 430 and the requested portrait orientations (with the shell's 68 px deduction). K-04 checks every rendered target against the play box with 1 px tolerance before its early return. Its ring preference now comes directly from `buttonSizes(viewport)` rather than measured faces.

**Prompt evidence (CTRL-007):** K-04 schedules `every-667-motion-prompt.jpg` before clicking “Not now”. No screenshot was captured in this browser-free round; the integrator must run and inspect it.

**K-05 evidence and geometry (CTRL-003):** retain every fixture at the smallest viewport, but only layout-sensitive cases at larger sizes; animation strips use four frames rather than eight. All assertions still run at every size. The harness retains its default 12 MiB cap (D-290(5)); no cap override or JPEG-quality change. Exact strip separation is 13 px for normal margins and 5 px for compact candidates (D-203 / D-370), with horizontal bounds checked for every part. Parts without horizontal overlap need no further separation assertion. **D-383** explicitly records the titled-body 21 → 13 ladder capped by the shared title, implemented since `b485254e`; the script cites it.

**Unit pins:** remove the literal idle-box arithmetic, export/use the sizing code's face span, pin exact `controlSizes` objects and text-panel heights, and copy only the necessary fixtures into the kit test folder. Kit tests no longer import the app's fixtures. The optional K-01 idle anchoring change was skipped.

### Round 4 validation, Close-out and Requests

Targeted geometry tests: 18 passed. Renderer tests: 40 passed. `pnpm exec tsc -b`: passed. Checks used `VITEST_MAX_WORKERS=2` and `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`, one at a time. No DOM tests, layout-fixtures tests, browser, UAT or git command was run. ESLint and design-lint results are recorded below.

Integrator: run K-04 and K-05 on ports 5480/5481/5482 with the default evidence cap, inspect the motion prompt and scaled `every` pictures, and confirm the new K-05 evidence folder stays within 12 MiB. These browser outcomes remain unverified here. No shared trackers, contracts, dependencies or lockfile changed.

Round 4 final checks: ESLint passed on all changed TypeScript and UAT scripts (`--max-warnings 0`), after correcting the dynamic-import unknown type; design lint passed (730 files). Applying the new still-selection rules to the previous K-05 JPEGs retains 38 images totalling 6,214,106 bytes, conservatively including all old animation frames. This is below 12 MiB; the next actual run remains subject to the unchanged harness cap.

## Round 5 — preferred-size mismatch (CTRL-002, CTRL-007)

**Diagnosis:** (a), with an order violation as a consequence. `private-placement.ts:188` takes `desired` from the general packer's already constrained face widths, rather than `buttonSizes(viewport).face`. D-306 requires gaps 34 → 21 → 13 before shrinking preferred faces; D-122 allows narrow-phone shrink but does not redefine this preferred size. The general packer's size is neither consistently the UI preference nor a fixed floor. The round 4 check exposes a real mismatch and must not be changed to bless the constrained packer's preference.

DOM-free diagnostic using the real placement entry points (phone dimensions below are listed short × long; placement uses landscape, as K-04 does):

| Phone | Landscape play area | UI preferred face | Packer's starting face | Available ring span | Chosen gap | Chosen face | Expected gap / face using UI preference |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 375 × 667 | 667 × 307 | 110 | 103.033333 | 281 | 21 | 103.033333 | 13 / 108 |
| 390 × 844 | 844 × 322 | 110 | 112.2 | 296 | 13 | 112.2 | 21 / 110 |
| 430 × 932 | 932 × 362 | 121 | 123.2 | 336 | 21 | 123.2 | 21 / 121 |

All dimensions are CSS px. Evidence: `uat/evidence/K-13-controller-layout-checks/r5-sizing.json` and `r5-diagnostic.log`. The temporary diagnostic test passed and was removed; it is not a retained regression test.

**Close-out / lane conflict:** implementation remains incomplete. The authoritative function is now in `packages/platform/src/game/private-placement.ts`; controller-kit only re-exports it. The referenced brief confines edits to controller-kit and the named UAT scripts (plus tools/uat helpers), excluding platform/game code. AGENTS.md explicitly says “If the brief and a document disagree, stop and say so in your report.” No implementation or assertion change was made across that boundary. The required fix is to use the shared UI preferred face in the dedicated D-306 branch, and pin the expected gap/face pairs above in the existing kit geometry test. Integrator must authorise that platform implementation path or make that change in its owning lane.

**Motion evidence:** K-04 lines 23–25 still await `h.shot('every-667-motion-prompt',page)` while “Not now” is visible, before awaiting `decline.click()`. The harness supplies the JPEG filename. This confirms source ordering only; no browser was run or screenshot captured. Integrator reports K-05 passed round 4 at 7.6 MB, under the default 12 MiB cap.

No git, DOM/browser test or UAT command was run. No dependency, contract, tracker or lockfile changed. Full requested code validation and retained regression pins await resolution of the lane conflict.

Round 5 checks ran sequentially with the requested environment: temporary DOM-free diagnostic (1 test), `pnpm exec tsc -b`, ESLint on K-04 (`--max-warnings 0`), and design lint all passed. Logs use the `r5-` prefix in the evidence folder. No production/test source file remains changed by round 5.

## Round 6 — preferred face correction (CTRL-002, CTRL-007)

The integrator widened ownership to platform's private-placement implementation and tests. The dedicated stick/four-face branch now takes its preferred face directly from `buttonSizes(viewport).face` in `@kaki/ui`, instead of the general packer's constrained width. D-306's ring gap ladder therefore runs 34 → 21 → 13 before shrinking faces. The existing face floor and D-117/D-306 edge ladder are unchanged.

Re-derived through `placeController` (phone listed short × long; K-04 places in landscape with 68 px reserved by the shell):

| Phone | Play area | Preferred face | Available span | Gap / face | Margin |
| --- | --- | --- | --- | --- | --- |
| 375 × 667 | 667 × 307 | 110 | 281 | 13 / 108 | 13 |
| 390 × 844 | 844 × 322 | 110 | 296 | 21 / 110 | 13 |
| 430 × 932 | 932 × 362 | 121 | 336 | 21 / 121 | 13 |

All three agree with the brief. Available span is `floor(min(playHeight − 2m, width − 3m − floor))`; ring span is `face + √2(face + gap)`. At 667 the 110 px preference cannot fit even with gap 13, so diameter becomes `floor((281 − √2×13)/(1+√2)) = 108`. At 844 and 932, gap 34 fails but 21 fits the preference. Retained platform tests pin all columns, fitting status, floor and margins; the kit test pins the corrected gaps and continues checking ring and stick clearance. The old 844 × 322 ring golden now records a 110 px face, 21 px gap and its resulting stick width/position; remaining goldens pass unchanged.

### Scope audit

Every placement path was inspected: timer-row recursion; motion full-width row and stick-column fallback; no-private general packing; stick plus two faces (including header/body text); narrow stacked stick/D-pad plus two faces; dedicated stick plus four-face ring; portrait four-option grid with private strip and optional single action; general controls beside private blocks; and private-only panels. Only the dedicated ring's preferred size changes. Motion/timer wrappers can inherit that correction when their underlying controls are the ring. All other branches retain the same inputs and sizing. Control kinds handled are stick, D-pad, button (face/shoulder), tilt, shake, swipe, options, grid, cards, timer and text; private block kinds are text, stat, cards and grid.

A temporary DOM-free before/after audit compared complete placement objects at all six landscape/portrait phone sizes, both leader states and zero/visible motion status. It covered every app demo layout: `peek-pick`, `empty`, `stick-faces`, `long-answer`, `hidden-cards`, `readonly-hidden-cards`, `options`, `shoulders`, `disabled-faces`, `disabled-options`, `selected-picker`, `watch`, `picker`, `dpad-only`, `text-only`, `cards`, `every`. Only `stick-faces` changed; every other placement object matched exactly. The audit source is preserved as `r6-placement-audit.test.ts.txt` in the evidence folder; its temporary pre-change module and executable test were removed. This is fixture coverage plus branch inspection, not browser acceptance.

### Motion prompt source confirmation

K-04's names array starts with `stick-faces` and reaches `every` last. At width 667, after opening `every`, it checks “Not now” visibility, awaits `h.shot('every-667-motion-prompt',page)`, then awaits `decline.click()`. Thus the `every-667-motion-prompt.jpg` shot is requested while the prompt remains visible, before dismissal. No script change was needed; no screenshot was captured this round.

### Round 6 validation, Close-out and Requests

Checks ran one at a time with `VITEST_MAX_WORKERS=2` and `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`: platform placement and controller-layout-checks tests passed (56 retained tests plus 1 temporary audit); `pnpm exec tsc -b` passed; ESLint on the three changed TypeScript files passed with zero warnings; design lint passed (730 files). Logs: `uat/evidence/K-13-controller-layout-checks/r6-{vitest,typecheck,eslint,design}.log`. An initial targeted run exposed a one-pixel error in the updated ring golden's rounded extent; corrected to the implementation's ceil-derived extent before the passing run.

Implementation and requested browser-free validation are complete. No git command, DOM/browser test or `pnpm uat` was run. No dependency, lockfile, tracker or other platform source changed. Integrator: review the correction and run/inspect K-04 prompt and ring evidence on ports 5480/5481/5482 for browser acceptance.

## Round 7 — rendered outer-rim spacing (CTRL-002, CTRL-005)

Inspected the integrator's `uat/evidence/K-04-layout-engine/k13-r6/02-phone1-failure.png` and `/tmp/claude-502-k13-K-04-layout-engine.log`. The renderer draws the dedicated stick/four-face ring as four separate `Target` buttons in absolute parts. It does **not** use `FaceButtons`, `.ka-face-diamond` grid tracks or `--control-size` for those buttons. Each target fills its part with `box-sizing: border-box`; its 5 px white border is inside the chosen diameter. The relevant clearance is between the **outer edges of the white circular rims**, not between coloured fills or axis-aligned bounding rectangles (the rectangles intersect at diamond corners).

The mathematical centres already used `(size+gap)/√2` on both axes. The remaining discrepancy is CSS layout precision: the 108/13 case has an ideal step of 85.5599205 px, but truncating coordinates to 1/64 px yields a 12.9815508 px rim gap, below K-04's 12.99 px threshold. The image is consistent with approximately 13 px clearance; source inspection does not support a larger diameter/formula mismatch. Round 6's tests checked ideal coordinates only and missed this rendering boundary.

**Fix:** round the dedicated placement's diagonal step outward to 1/64 CSS px and derive its enclosing extent from that realised step. Face sizes remain 108, 110 and 121 px; selected gaps remain 13, 21 and 21 px for landscape phone/play areas 667×375/667×307, 844×390/844×322 and 932×430/932×362. Realised circular rim gaps are respectively 13.003648, 21.013628 and 21.017978 px: the chosen token plus less than √2/64 px. No border width, floor, gap token or UAT tolerance changes. D-328 `layoutFit` returns scale 1 for all three.

The renderer now takes its part inline border-box styles from pure `layoutPartStyle` in `layout-fit.ts`. The new unit test uses `placeController`, that exact renderer style function, CSS coordinate quantisation and `layoutFit` for all three phone sizes. It asserts four face boxes at the chosen diameter, all four adjacent rim gaps ≥ chosen gap − 0.01, no circular overlap across all six pairs, and adjacent clearance within one subpixel of the token. CSS contract assertions pin border-box sizing, full-part sizing and the internal white rim. This test fails for the old unrounded step at 667. The existing platform golden uses the realised step; the kit's ideal-gap comparison now allows the documented subpixel excess, while the new lower-bound test retains the requested 0.01 tolerance.

### Round 7 validation, Close-out and Requests

Checks ran one at a time with `VITEST_MAX_WORKERS=2` and `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`: changed placement/renderer/geometry unit tests passed (**3 files, 99 tests**); `pnpm exec tsc -b` passed; ESLint on all five changed TypeScript files passed with zero warnings; design lint passed. Logs: `uat/evidence/K-13-controller-layout-checks/r7-{vitest,typecheck,eslint,design}.log`.

No git command, DOM/browser test or `pnpm uat` was run. No dependencies, lockfile, shared trackers or UAT assertions changed. Integrator: rerun K-04 on ports 5480/5481/5482 and inspect the new ring evidence. Browser acceptance remains pending; no other requests.

## Round 8 — review 2 corrections (CTRL-002, CTRL-003, CTRL-007)

D-384 records the both-axes centring correction and D-306 ring sizes: **108 / 110 / 121 px**, with gaps **13 / 21 / 21 px**, at the three landscape fixtures. The Tabao controller test now pins those values and reconstructs face offsets using the realised step `ceil((size + gap) / √2 × 64) / 64`, matching round 7's placement. All 12 Tabao controller tests pass. At **844 × 322 with the 21 px motion row**, neither its gap nor its position expectation needs to move: the remaining 301 px canvas uses margin 8 and gap 13, with 110 px faces, ring origin (552, 29), and realised step 86.984375 px. The no-motion 844 × 322 case instead has gap 21. These are different available canvases.

K-04 now checks scaled `every` bounds within **±0.5 px**. It requests `stick-faces-844-motion-prompt.jpg` at **844 × 390**, while “Not now” is visible and before clicking it; this fitting layout has scale 1 and full-size prompt buttons. Source ordering is checked here; the integrator must capture and inspect the shot. K-05 drops its tautological non-overlap `else`: horizontal margins are checked for every part, and horizontally overlapping parts must have the exact strip separation. The round 4 description above has been corrected accordingly. The copied layout-fixture file now names its app source and says to keep the copies in step. D-384's doubled dot texture follow-up remains untouched.

### Round 8 validation, Close-out and Requests

Ran checks one at a time with `VITEST_MAX_WORKERS=2` and `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`:

- Tests: all six root-level game test files found by `rg -l 'placeController|controller' games/*/src/*.test.ts` (Tabao controller, replay-picker, level-select and one-level; Peek Poker reconnect; Rabakz phone-polish), plus Peek Poker `rules/phone.test.ts` and `rules/views.test.ts`, Rabakz `rules/phone-render.test.ts` and `rules/views.test.ts`, every `packages/platform/src/game/*.test.ts` and every non-DOM `packages/controller-kit/src/*.test.ts`. Final results across **48 files: 540 passed, 1 skipped**. The initial 46-file run had three failures, all in platform's `placement-regression.test.ts`; its three snapshots still used the unrounded diagonal step. Updated only the corresponding snapshot artifact and inspected the saved diff: only cook-ring coordinates and required widths change to the realised 1/64 px step. The three snapshot cases and both additional game view files then passed (41 tests). No other game test required an edit; the only edited game file is `games/tabao-rush/src/controller.test.ts`.
- `pnpm exec tsc -b` — passed.
- ESLint on the four round 8 changed TypeScript/UAT files, `--max-warnings 0` — passed.
- Design lint — passed, 730 files scanned.

Logs and the inspected snapshot diff: `uat/evidence/K-13-controller-layout-checks/r8-*`. No git command, DOM/browser test or `pnpm uat` was run. No game source, dependencies, lockfile or shared trackers changed.

Integrator: capture and inspect the new fitting-layout motion-prompt shot and rerun the amended K-04/K-05 assertions on ports 5480/5481/5482. Browser acceptance remains pending. D-384 is cited from the integrator's review brief; it is on main and absent from this worktree's decision log, which was left untouched.

## Integrator note at merge
Review 2 should-fix 4 (a full-size motion-prompt shot at 844 × 390) was not captured: the stick-faces fixture has no motion control, so the prompt never shows there. The styled "Not now" is confirmed in k13-r7/k13-r8 15-every-667-motion-prompt.jpg; accepted. The doubled dot texture on scaled surfaces is a follow-up (D-384).

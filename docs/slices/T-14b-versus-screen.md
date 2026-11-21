# T-14b — Wok Kaki versus TV screen

TR-052, TR-058, TR-061; co-op regression coverage TR-001; DESIGN §6.
Round 5 implements review 3 under the explicit integrator rulings, with T-14a
already merged. No rule, asset, dependency, contract or public-view changes.

## Implementation

- TR-052: two fixed kitchen identities, team chips and trims, five 144 × 144
  order cards per side, separate hatch origins and one central clock. Chips show
  the team and normalised score on one mirrored line, using `TEAM_TEXT_WEIGHT`.
  Per team the newest score pop replaces the visible pop. Blue text is aligned
  to the right edge of its pop raster, toward Blue's chip. Pop boxes are
  453–830 and 1090–1467; the gold chip is 843–1077 (234 × 89), centred at x 960.
  All these box coordinates are whole pixels and symmetric about x 960.
- TR-058: centre plaques are 55 px high at tile y+48, inside their own projected
  tile and below contents at y+1–35. The geometry test includes their boxes.
  Pantry identity comes from the authored ingredient, and stock remains 34 px.
  Versus titles try one line at 34 px, then two at 34 px, then two at 21 px.
  Width and inset derive from `VERSUS_CARD_WIDTH` and `CARD_INSET`.
- Gold uses the borrowed `peek-poker.accent.fill` with its paired `accent.ink`
  for all three text bands. Calculated WCAG contrast: #17352A on #E0A63A =
  **6.1332:1**, meeting 4.5:1 for the 21 px regular lines. The dish fits one line
  at 34 px, falling back to 21 px so it cannot enter the points band. Gold keeps
  its stipple, hatch entrance, fading/scaling exit and reduced-motion snapping.
- Versus steps keep their 89 px region beside the existing warning triangle.
  Steps are placed from the title's measured ink, rounded up to whole-pixel
  baselines, with at least 5 px clearance. Up to three 21 px step lines are
  allowed only under a one-line 21 px title. Kaya toast set is unsupported in
  versus, enforced by the arena guard. Unsupported fallbacks drop excess step
  lines rather than overlap; real-canvas step coverage follows arena dishes.
- The camera remains anchored to whole-pixel trim y860–873 and the exact 8 px
  gap to cards at y881. As ruled, the top clearance is at least 13 px measured
  below the 89 px chip including its centred 1.05 pulse (bottom y146.225).
  The wall top stays y164.48: rounding the camera would move the trim off its
  required whole-pixel line. The conflicting 21 px top-gap constraint gives way
  to 13 px; the geometry assertion explicitly includes the pulse envelope.
- TR-061: existing team themes continue to identify chips, trims and cooks;
  seat tokens remain player identities. No gold seat token or new token is added.
- TR-001: co-op order titles restore the original `text(...,8,34,34,cardWidth-16,true)`
  call, allowing two lines at 34 px. The mocked panel test runs every recipe
  through that real production branch with review-3 glyph-width measurements.
  Co-op projection, card sizes, warning, HUD and transport are unchanged.

## Batch UAT (integrator; pending)

At 1920 × 1080 with the 55 px safe margin:

- [ ] All arenas: mirrored team name/normalised-score chips, team trims/cooks,
  one clock and five orders per side; numbered seats retain player identity.
- [ ] Row-0 crates, row-1 heads/markers and walls clear chips at peak pulse;
  trim is y860–873 with 8 px to cards. Inspect the ruled 13 px minimum top gap.
- [ ] Centre plaques belong to their own tile; pantry stock and trade/sabo labels
  remain readable without covering contents, held objects or flights.
- [ ] Consecutive serves replace each team's pop; simultaneous opposing pops
  remain separate, with Blue right-aligned against its chip.
- [ ] Gold first offer, refresh, serve and replacement: paired ink is readable,
  all dish names fit between label and points, exit fades/scales and score pulses.
- [ ] Every arena dish (today Chicken rice): complete title, gold dish line and
  steps; title, steps and patience bar are at least 5 px apart, and the warning
  triangle remains clear.
- [ ] Separate hatch arrivals/exits, sabo and ordinary throw arcs, and reduced
  motion preserve existing behaviour. Results raw points/stars belong to C-35.
- [ ] Co-op all seven order titles, especially Chicken rice, Char kway teow and
  Kaya toast set, remain complete at 34 px over at most two lines.

## Close-out

Targeted checks use `VITEST_MAX_WORKERS=2` and
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false` under D-344. Final results:

- `text.test.ts`, `screen.test.ts`, `versus-model.test.ts`: 46 tests passed.
- `tsc -b tsconfig.build.json`: passed after correcting the co-op test fixture.
- ESLint on all six round-7 changed TypeScript files: passed with zero warnings.
- Design lint: passed, 689 files scanned.

Initial runs caught stale title assertions, missing geometry imports and fixture
shape/lint errors; these were corrected without reducing a production constraint. No git commands, commits, DOM/browser tests, servers
or network operations were run. Visual UAT and measured performance are pending;
unit checks do not establish visual acceptance. Geometry evidence: `uat/evidence/T-14b-versus-screen/round6-geometry.md`;
this is unit geometry, not screenshot evidence.

## Requests

Integrator: run the expanded `text.dom.test.ts` cases (co-op titles, versus
titles/steps and gold dishes across all recipes), inspect batch visual UAT and
run quiet-machine performance checks. Record the ruled top-gap tradeoff and gold
accent borrowing in DECISIONS; token ownership stays with packages/ui. No shared
tracker or decision log is edited in this lane.

## Round 6b close-out — TR-052, TR-058

Supersedes round 5's fixed step baselines. `text.ts` selects the title jointly
with steps using actual canvas ink bounds; `panels.ts` passes that layout to the
step painter. Preference is one 34 px line, two 34 px lines, then up to two
21 px lines; three step lines require one 21 px title line. Both vertical gaps
must be at least 5 px, including the patience boundary at y123.

Used ruling **(b)**: Kaya's 21 px title measures 129.78125 px against 128 px,
so (a) cannot cover every recipe. Its three steps also cannot fit two lines
(Grill Spread = 111.546875 px against 89 px). The unit envelope puts its
untrimmed fallback step bottom at 123, leaving no gap to patience. The
round-7 fallback drops the third step line. Chicken rice
retains two 34 px title lines; measured-fixture step baselines 89/110
leave 5.20 px below the title and 8 px above patience. Unit ink bounds are
conservative approximations; production uses real per-line canvas bounds.

`text.test.ts` checks all seven recipes with measured advances, explicitly
identifies Kaya as unsupported, exercises the allowed three-step fallback,
and rejects any `ARENAS.allowedDishes` entry whose card cannot fit.
`text.dom.test.ts` derives that union for versus step geometry; all-recipe
complete titles, co-op and gold checks remain, with no weakened overlap limit.

Validation: 45 targeted tests passed; TypeScript build, changed-file ESLint and
design lint passed. Evidence: `uat/evidence/T-14b-versus-screen/round6-geometry.md`.
No git, commits, DOM/browser tests or servers were run.

### Round 6b requests

Integrator: run the amended real-canvas check and inspect visual UAT. Kaya
remains unavailable in versus; allowing it in an arena now fails the unit guard.

## Round 7 close-out — TR-052, TR-058; D-360

Corrected the implementation/UAT summary and evidence reference. Fixture widths
now throw on unmapped glyphs; the amended DOM arena branch requires `fits` and
checks every title line against the derived inset width (edited, not run).
Unsupported fallback layouts retain `fits=false` and omit excess step lines.
Step baselines round up to whole pixels. The kitchen geometry test uses
`PULSE_SCALE` and explicitly names its 13 px contents gap.

Panel regression coverage records each draw's text, x, alignment, font and ink:
Red uses x0/left, Blue x377/right, co-op titles remain complete at 34 px, and
all three gold text bands use the borrowed accent ink. Older same-step events
skip a higher-order pop of their kitchen, including expired invisible pops;
repeated updates are checked for unchanged uploads and draw counts.

Final targeted results: 17 text + 16 screen + 13 versus-model = 46 passed.
TypeScript build passed. ESLint on the six changed TypeScript files exited 0
with no stdout/stderr and zero warnings. Design lint output:

```text
$ node tools/lint_design.mjs
design lint passed: 689 file(s) scanned
```

Initial checks caught test import/expectation mistakes; corrected before the
affected checks passed. No git, commits, DOM/browser tests or visual UAT run.
Requests remain the integrator's real-canvas and visual acceptance checks above.

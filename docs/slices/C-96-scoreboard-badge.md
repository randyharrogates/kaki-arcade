# C-96 — Scoreboard team badge

## Goal

Keep every phone header part visible and separate when a team chip is present.
Requirements: PLAT-022, CTRL-001, RZ-012. Decisions: D-216, D-413,
D-433, D-434 and the integrator's D-438 priority under D-345.

## Cause

The compact header reserved only the seat, gap and minimum nickname width.
It did not reserve the team chip or its second gap. The badge could extend
into the status column, or disappear behind the player container's
`overflow: hidden`. Clipping the overlapping chip was not a valid fix.

## Changes and acceptance

The badge-bearing header now reserves its identity's minimum content width
before assigning status space. The nickname yields first, down to the
existing 21 px minimum; status retains its intrinsic text width where it
fits and ellipsises after that. Seat and action sizes stay intact.

In compact portrait, the chip is a fixed 34 px coloured initial badge,
following the TV results initial convention (`results.tsx`). Its full text
remains in title and aria-label. Header and identity gaps use the 5 px token;
all other new dimensions use existing tokens. Compact landscape also uses the short label (round 2); wider landscape retains full labels.
The shell supplies a generic initial attribute without game-specific logic.

The non-DOM guard checks the CSS priority and the tightest two-action budget
at 360, 375 and 390 px: after the complete identity, connection mark, actions,
gaps and gutters, at least 13 px remains for the status. The shell test checks
both the short label and full accessible name.

The leader-header DOM matrix covers leader/follower and teams/players for
cook selection (short and long instruction), Rabakz/Ali Bomb selection,
scoreboard, results and gameplay at 390×844, 375×667, 360×780, 667×375 and
844×390. It intersects each present part's rectangle with ancestor overflow
clips, failing when that visible rectangle is empty; seat and badge also
fail on partial clipping. Only display:none or visibility:hidden parts may
be skipped. Original overlap, target, bounds and text-fit checks remain.
The team-chip DOM guard explicitly verifies the new portrait initial,
accessible label and fixed geometry, retaining full-label landscape checks.

A pre-existing non-DOM fixture passed phase `results` to the lobby-only
`selectionStatus` helper and then expected lobby copy. Its phase now matches
the helper's contract; no assertion was relaxed.

## Validation

- Targeted header-status and shell tests: 21 passed after the fixture correction.
- Initial targeted run also passed header-fit and phone-menu tests (28 tests).
- Both type-checks, changed-file ESLint and design lint: see evidence logs.
- Evidence: `uat/evidence/C-96-scoreboard-badge/`.
- No DOM tests, UAT, performance, installs, network or git commands run.

## Close-out

Implementation and permitted checks complete; browser geometry and visual
review remain with the integrator. No browser fit pass is claimed. No shared
trackers, contracts, lockfile or dependencies changed.

## Requests

Integrator: run `apps/web/src/phone-leader-header-fit.dom.test.ts` and
`apps/web/src/phone-team-chip-fit.dom.test.ts`; also check
`apps/web/src/phone-results-fit.dom.test.ts` and
`games/tabao-rush/host/cook-picker.dom.test.ts` for related header coverage.
Set `KAKI_EVIDENCE_DIR=uat/evidence/C-96-scoreboard-badge/browser` to save
screenshots, inspect them, perform independent review, record D-438 and commit.

## Round 2 — compact width arithmetic

The integrator reported two app faults: the 667×375 cook-picker chip was
partially clipped, and the 390×844 Green-team gameplay Menu button extended
outside the header. Round 1's intrinsic `min-content` track was not the explicit
99 px identity minimum its arithmetic assumed. The flex identity's intrinsic
contribution could inflate the grid/header or leave its badge clipped. Compact
landscape also still used a full chip and connection word.

At widths up to 667 px in either orientation the team header now explicitly
reserves `34 + 5 + 21 + 5 + 34 = 99 px`: seat, gap, minimum nickname, gap,
initial chip. Its header minimum width is zero so its intrinsic contribution
cannot enlarge the shell's viewport column. The connected tick occupies 21 px;
the connection word is hidden with its accessible name retained. Header gaps
are 5 px. Status uses `minmax(13px, max-content)`; nickname receives remaining
space after status and shrinks to 21 px first. Full chip text stays accessible.

Fixture contents and budgets (all dimensions in px):

- Leader cook at 667×375: seat 1, `R19Mango`, `Red team`,
  `Cap · ○ to take`, connected tick and Menu. Left padding 13, right padding
  `89 + 21 = 110` for the absolute 89-wide action, and three 5-wide grid gaps
  leave `667 - 13 - 110 - 15 - 21 = 508` for identity plus status.
  After the 99 identity minimum, status can use 409. The long cook fixture
  (`Cloud Noodle`, `Songkok · ○ to take`) uses the same budget.
- Green-team gameplay at 390×844: seat 1, `WWWWWWWWWWWW`, `Green team`,
  no heading, connected tick and Menu. The same gameplay padding leaves
  `390 - 13 - 110 - 15 - 21 = 231` across the first two tracks. The identity
  spans both tracks plus their intervening gap; neither track requires a
  long intrinsic label. Menu's horizontal box is `[288, 377]`, inside 390.
  At 360 its box is `[258, 347]`. Its visual vertical box remains `[8, 42]`
  inside the 50-high header; the existing 68-high transparent target remains.
- The tighter in-flow leader scoreboard has `Watch the TV`, Menu and Leave.
  Two 89-wide actions and their 8-wide gap take 186. Normal side gutters
  total 26. Available status after the minimum identity is
  `width - 26 - 15 - 21 - 186 - 99`: **13 at 360**, **43 at 390** and
  **320 at 667**. Thus even the tightest fixture retains the status track
  and every fixed-size identity/action part.

The non-DOM guard now checks these exact budgets, the explicit CSS minimum,
compact landscape short-form scope and absolute Menu bounds. The chip DOM
fixture recognises short form at 667 in either orientation; all clipping,
header bounds, overlap and target assertions remain. Neither DOM test was run.

Round 2 validation: targeted header-status, shell, header-fit and phone-message
unit tests passed (see `unit-r2.log`). Both type-checks, changed-file ESLint and
design lint are recorded in the corresponding `*-r2.log` evidence files.
Browser geometry remains for the integrator's two named DOM tests. No commit:
the issue brief's explicit no-git rule remains in force.


## Round 3 — selection identity at fractional widths

The integrator's round-2 log reports the first remaining failure at
667×375, leader, Rabakz selection, teams enabled. The fixture renders seat 1,
`R19Mango`, `Red team`, `Watch the TV`, the connected tick and Leave.
The follower uses seat 2 and `The leader chooses`; Ali selection uses the
same header structure. No team-setup object is supplied in this fixture.

At 667×375 the landscape and C-58 rules apply; the C-92/C-94 portrait
queries do not. C-96's max-width query applies in either orientation:
34-wide initial chip, 5-wide identity/header gaps, hidden connection word,
21-wide tick. The menu rule resets right padding to 13 (unlike cook's
110-wide right reservation). Leave is in flow at 89 wide, in column 4.
Both side gutters are 13. Three gaps consume 15. Columns 1 and 2 therefore
share `667 - 26 - 15 - 21 - 89 = 516`. For intrinsic status width S,
column 1 is `516 - S`, column 2 is S (bounded from 13 to 417), column 3
is 21 and column 4 is 89. Identity minimum remains
`34 + 5 + 21 + 5 + 34 = 99`. The nickname is `438 - S`, reaching 21
before status yields. The badge's right edge is `529 - S`; status starts
at `534 - S`, tick starts at 539, and Leave occupies `[565, 654]`.
The header's vertical padding is 8 + 8 around its 34-high row: 50 total.

The remaining failure is consistent with fractional intrinsic status width:
the badge sits exactly at the player's fractional right edge, while the DOM
guard intersects it against integer `clientWidth`. The width budget fits,
but the outer overflow clip can shave that edge in the guard's geometry.
C-96 now removes the redundant player overflow clip only for badge-bearing
identities, with specificity above C-58. The grid still reserves the entire
identity, the chip still cannot shrink, and the nickname retains its own
hidden overflow and ellipsis. This applies to all screens and orientations,
including full-label 844-wide headers; it does not alter any DOM assertion.
An extra 5-wide inset was considered but would consume the exact 13-wide
status allowance in the 360-wide two-action case, so it was not added.

The new non-DOM guard encodes the selection fixture's four-column budget
and sweeps fractional status widths from 13 to 417 in eighth-pixel steps,
checking the nickname minimum, badge/status separation and final action
edge. The previous portrait, cook and gameplay arithmetic remains intact.

Round 3 validation: all 8 header-status tests passed. Both type-checks,
changed-file ESLint and design lint passed; evidence is in `*-r3.log` under
`uat/evidence/C-96-scoreboard-badge/`. No DOM tests, git, UAT or performance
commands run. The integrator still needs to run the two named header DOM
files; no browser pass is claimed.

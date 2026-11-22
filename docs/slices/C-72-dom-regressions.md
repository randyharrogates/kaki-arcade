# C-72 — DOM regressions, round 1

## Goal and scope

Repair Rabakz header/footer containment while retaining room-code clearance; align the
Wok Kaki tutorial Skip test with the logged header hit-area decision.
Requirements: RZ-007, RZ-009, RZ-012, PLAT-034, CTRL-001, CTRL-005.
Read `git show 6091e59f` and `git show 63f07b19`, D-402 and D-407.
No git mutations, protected documents, dependencies or lockfile changes.

## Classification and changes

1. **`apps/web/src/rabakz-host.dom.test.ts`: app regression.** C-55 removes
   377 + 89 + 21 = **487 px** from the header, leaving **1323 px** on the
   1920 artboard. The heading/detail remained shrinkable flex items, despite the
   model budgeting their unshrunk text. This allows the detail's nowrap content
   (ultimately Best's right edge) to escape the reduced header. Keep both outer
   items at their measured widths; keep category elision and the room-code reserve.
   The deterministic fallback for the test's final header measures heading
   **310.76 px**, available detail **991.24 px**, detail **987.40 px** (including
   chips/gaps), with category `Singapor…`, all at **34 px**. Thus the detail ends
   at artboard x **1374.16**, inside header right **1378**; the room panel starts
   at x **1399**. These are model measurements, not browser bounding boxes.
   The precise DOM relation must be confirmed by the integrator's rerun.
2. **`games/rabakz/host/team-chips.dom.test.ts`: app regression.** C-59's compact
   fallback removed the visible ` pts` suffix from two-team rows, directly breaking
   the `score` predicate. It also assigned a title to every name; restore the
   pre-existing two-team behaviour. Two-team compact scores retain units; their
   status remains in the accessible text, with the visual row dedicated to name
   and score. Four-team compact marks and scores remain visible.
3. **`apps/web/src/four-teams.dom.test.ts`: app regression.** D-402 logs compact
   team status, not a reduction of readable names. C-59 changed the name allowance
   from six average characters plus ellipsis (**149.99 px** with the fallback)
   to three (**86.05 px**). Restore six everywhere. Enumerate at most 16 legal
   one/two-column arrangements, reserve measured name/score/header widths first,
   then distribute spare width using the existing golden-ratio weighting. Team
   corners, 55 px seats/rows, 34 px type and gaps stay fixed. Choose against reveal
   height during questions too. If the side reserve cannot fit, refit the question
   with a 377 + 144 + 21 = **542 px** footer reserve and place the full-width
   377 px footer above the panel, at y **483–860**, with **21 px** clearance
   before panel y **881**. Answers are refitted, not overlapped.
4. **`apps/web/src/tabao-tutorial.dom.test.ts`: stale test.** D-407 explicitly
   retains a **50 px** bar with **89 × 68 px** hit areas. Measure the union of the
   button and its `::after` extension, following phone-coverage's existing pattern;
   assert **89 × 68**, replacing the visible-box 55 × 55 assertion. No control or
   target threshold was reduced.

## Measured model geometry

Deterministic fallback measurements at 1920 × 1080, score 1500, reveal, team
changes/awards 300; six-character minimum **149.99 px** throughout. At 1280 × 720
all coordinates scale by 2/3. Full data: [model geometry](../../uat/evidence/C-72-dom-regressions/model-geometry.json).

| Split | Footer x/y/width | Smallest name width | Content height |
| --- | --- | ---: | ---: |
| 7–1 | 55 / 648 / 1810 | 166.69 | 358 |
| 1–7 | 55 / 648 / 1323 | 177.94 | 358 |
| 3–1–1 | 55 / 648 / 1810 | 194.05 | 314 |
| 3–2–1–1 | 55 / 648 / 1323 | 186.96 | 374 |
| 5–1–1–1 | 55 / 648 / 1323 | 196.74 | 374 |
| 2–2–2–2 | 55 / 648 / 1323 | 196.84 | 374 |
| 1–3–3–1 | 55 / 483 / 1810 | 218.60 | 374 |

The existing unit sweep covers every positive split through eight players, question
and reveal, scores 0/1500/15000, at 1920 and 1280. It now independently asserts the
six-character minimum as well as fit, containment and zero panel intersections.

## Validation

Environment: `VITEST_MAX_WORKERS=2`, `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`.

- Non-DOM Vitest: `team-footer.test.ts`, `screen.test.ts`, `header-room-code.test.ts`,
  `team-chips.test.ts`, `overflow.test.ts`: **347 tests passed**. One additional,
  temporary measurement-only test wrote the geometry JSON and was removed; the
  saved run therefore reports 348 tests / six files.
- `pnpm exec tsc -b`: passed.
- `pnpm exec tsc -b tsconfig.build.json`: passed.
- ESLint on all changed TypeScript/TSX files, `--max-warnings 0`: passed.
- `pnpm lint:design`: passed.
- `git diff --check`: passed.

No DOM tests, UAT/performance runs, installs or network access. No browser dimensions
or screenshots were collected; the geometry above explicitly uses the fallback text
measurer. No claim of rendered acceptance is made.

## Acceptance and integrator script

Run exactly these four DOM files, retaining their existing thresholds:

- `apps/web/src/rabakz-host.dom.test.ts` (both reduced-motion cases).
- `games/rabakz/host/team-chips.dom.test.ts` (all splits, names and maximum copy).
- `apps/web/src/four-teams.dom.test.ts` (including footer winners/lock-outs).
- `apps/web/src/tabao-tutorial.dom.test.ts` (all phone sizes and tutorial steps).

Confirm the header chip/category/Best containment relations; six-character names,
complete score units and two-line limits; room-panel clearance at every covered split;
and Skip's 89 × 68 hit area. Integrator owns rendered evidence and review.

## Close-out

Implementation and permitted checks complete. Evidence under
`uat/evidence/C-72-dom-regressions/`. DOM confirmation and independent review pending.
No commit made, per the explicit no-git-mutations brief.

## Requests

Integrator: run the four files above and inspect the resulting UI, especially the
full-width footer fallback and compact two-team rows. Record the implementation
choice in the shared decision log if accepted; shared trackers remain untouched.

## Round 2 — integrator follow-up

Integrator reports `four-teams.dom.test.ts` now passes. The remaining findings:

- Team disc measurements used footer width / 1810, but the C-59 footer can be
  1323 design pixels wide. Both scale calculations in `team-chips.dom.test.ts`
  now use the closest frame's measured width / 1920, independent of footer
  reflow. The 55 ± 1 disc rule is unchanged; no disc CSS changed.
- Best's right edge exceeded the header by about 0.00002 physical pixels.
  That single containment comparison now allows 0.5 physical pixels for rounding;
  all other layout relations remain unchanged.
- Skip had a real CSS cascade fault: the shared sizing selector's `:is()` takes
  specificity from `.phone-menu-actions > div > button` (0,1,2), making the
  full selector (0,4,2). It overrode the direct action positioning rule (0,4,0),
  setting `position: relative; top: auto`. The button entered grid flow and its
  right offset moved it offscreen. Shared sizing now only sizes; nested menu
  actions separately retain relative positioning, and direct portal actions use
  their existing absolute bar anchor. The 50 px bar, 34 px visual and 68 px
  pseudo target are unchanged. The round-1 target assertions remain and now also
  require the full target union to stay inside the viewport.

`phone-message.test.ts` guards against reintroducing positioning in the more
specific shared sizing selector. Round-1 model tests remain in place and were
rerun. No threshold for actual layout or target size was reduced.

### Round 2 validation and Close-out

With `VITEST_MAX_WORKERS=2` and `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`:
352 non-DOM tests passed across the five round-1 files plus
`apps/web/src/phone-message.test.ts`. Both type-checks, changed-file ESLint,
design lint and `git diff --check` passed. Logs are saved as `round-2-*.txt` in
`uat/evidence/C-72-dom-regressions/`. No DOM/browser runs or git writes.
Rendered acceptance remains with the integrator.

### Round 2 Requests

Integrator: rerun these DOM files and inspect Skip's visible box and extended target:

- `games/rabakz/host/team-chips.dom.test.ts`
- `apps/web/src/rabakz-host.dom.test.ts`
- `apps/web/src/tabao-tutorial.dom.test.ts`
- `apps/web/src/four-teams.dom.test.ts` (already reported passing; regression check)

## Round 3 — preserve visible two-team status (RZ-005, RZ-012)

Integrator reports all four DOM files passing (6/6), and accepts the header flex
and phone Skip fixes. Review rejects hiding the compact two-team status mark:
lock-out and answered state must remain visible to sighted players. This
supersedes round 1's statement that accessible status alone is sufficient.

Removed the compact two-team `display: none` rule. The compact status budget now
measures the widest of `✓`, `…`, `⊘`, `→`, adds the 8 px mark gap, and reserves
reachable score digits with ` pts` for two teams. Mark and score remain together
on the existing 34 px line. The existing compact column allocation reserves this
full width before distributing remaining name space; names retain ellipsis and
the minimum six average characters plus ellipsis. No mark or score truncation.

Every existing assertion in `team-chips.dom.test.ts` is retained. Added an
assertion across the existing two-team lock-out cases that both locked-out rows
are compact and contain non-empty, visible status marks with positive dimensions
and bounding boxes inside their own rows. The non-DOM footer regression checks
the exact mark + gap + five-digit score-with-units budget in question and reveal,
compact selection, overall fit and minimum name widths. Its existing exhaustive
split/score sweep also passes with the larger status reserve.

### Round 3 validation and Close-out

With `VITEST_MAX_WORKERS=2` and `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`:

- `team-footer.test.ts`: **173 tests passed**.
- Both `tsc -b` and `tsc -b tsconfig.build.json`: passed.
- ESLint on all changed TypeScript/TSX files: passed, zero warnings.
- Design lint and `git diff --check`: passed.

Evidence: `uat/evidence/C-72-dom-regressions/round-3-*.txt`.
No DOM/browser runs or git writes. Permitted implementation and checks complete;
rendered acceptance of the restored marks remains with the integrator.

### Round 3 Requests

Integrator: rerun `games/rabakz/host/team-chips.dom.test.ts` with the new visible
lock-out assertion and inspect compact two-team mark + score containment and
name ellipsis. Perform independent review before integration. Shared trackers
remain untouched.

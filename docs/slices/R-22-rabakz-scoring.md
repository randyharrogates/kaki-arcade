# R-22 — Rabakz worth, wrong-answer costs and question clock

Goal: discourage waiting and blind guessing with visible deterministic worth and a wrong-answer cost.

Requirements: RZ-004/006/007/031; preserves RZ-005/008/009/012/013/016/032 and PLAT-006/CTRL-002 phone setup and layout behaviour.
Decisions: D-349, D-351. Team count work belongs to C-35/R-23.

Acceptance:
- Worth starts at 100; distinct wrong options set the base to 60, 30, then 10.
- The first five seconds are free of deductions; at step 300 (5 s at 60 Hz), the first 10-point deduction applies, then every 300 steps. Deductions use total question steps and floor at half the current base.
- The first correct press freezes worth through the inclusive 15-step tie window, including time boundaries and further wrong presses.
- Each accepted wrong press costs the player 50 and, in teams, their team 50, independently floored at zero. Rejected presses cost nothing. Individual lock-out remains.
- Correct individual awards use the existing combination: (worth + 50 from the third consecutive win) × 2 in final rounds. Wrong costs stay 50 in final rounds.
- Each winning team receives the largest tied team-mate award once. Costs apply per accepted wrong press, including after an unlock.
- TV shows Worth in its own token chip beside question metadata using the existing masked Copy transition, respecting reduced motion. Header metadata is measured in the fit model. TV and phone reveal deltas are net actual question changes, including costs capped by available score.
- Solo first-answer-only behaviour remains; wrong ends the question with its cost.

## Worked example

All rows are separate examples unless stated. Time is question time; normal-round awards have no streak bonus.

| Marked wrong options | Time | Base | Time deduction | Worth / correct award |
|---|---:|---:|---:|---:|
| 0 | 0 s | 100 | 0 | 100 |
| 0 | 5 s | 100 | 10 | 90 |
| 1 | 10 s | 60 | 20 | 40 |
| 2 | 10 s | 30 | 20 | 15 (half floor) |
| 3 | 5 s | 10 | 10 | 5 (half floor) |

A wrong press from 80 leaves 30, shown as −50; from 20 it leaves 0, shown as −20.
At worth 60, a third consecutive win in the final round earns (60 + 50) × 2 = 220.
Two team-mates tying at worth 60 earn 60 individually and 60 once for their team.
A correct answer just before 5 s freezes 100 for another correct answer just after 5 s in the tie window.

## Batch UAT list

Integrator to run with KAKI_PORT_WEB=5820, KAKI_PORT_SIGNAL=5821, KAKI_PORT_UAT=5822:
1. TV and phones: fresh question Worth 100 and full timer bar; capture linear emptying, the last 5 seconds and the worth mask.
2. Mark three different wrong options; capture each worth drop, seat lock-out, unlock, and half floors.
3. Seed nonzero totals; wrong answer then reveal: TV and own phone show negative actual delta; repeat with total under 50.
4. Correct answers across a worth boundary inside 0.25 s: equal awards; outside window: no award.
5. Third consecutive win and final round: verify (worth + 50) × 2.
6. Team-mate tie: one team award; wrong team press costs 50, floor zero; individual scores remain visible.
7. Solo wrong first answer: immediate reveal, cost, no retry award; correct first answer uses current worth.
8. Reduced motion and long category / final-round / solo-best header: state updates, readable Worth, no overlap at 1920 and 1280.
9. Five-question scoreboard: negative player and team deltas use a true minus; final shared placings use resulting totals.
10. Settings screen: 15, 20 (default), 30 seconds; all four fields plus Teams and footer fit 844 × 390 and 390 × 844 with 55 px targets.
11. Time-out: no winner or award, accepted costs stand, other streaks survive; a correct answer before the deadline keeps its tie window, but a later arrival cannot win. Announcement and reveal do not run the clock.
12. Reduced motion: TV and phone bars step once per second, last-5 numbers remain readable; no flash or shake. Check the 21 px phone digits at 844 × 390.
13. Pause mid-question on all phones, wait longer than the remaining time, then resume: every connected phone freezes while paused and resumes from the host’s remaining time, including the reconnecting seat. Repeat a second pause/resume.
14. TV last-five-seconds countdown: confirm 34 px on the artboard and readable at 1280 and 1920, with long category, final double and solo Best.

No browser/DOM tests or UAT were run in this round, per brief. Evidence remains pending batch UAT.

## Round 2 implementation

- Time per question is a fourth settings row, including solo: 15 / 20 / 30 seconds, default 20. At 60 Hz these are 900 / 1,200 / 1,800 steps. The limit starts with the question; wrong answers do not reset it. Final announcements and reveals run their own phase clocks.
- Timeout reveals with no winner; existing correct presses retain the inclusive 15-step tie window, but arrivals after the deadline are rejected. Costs already paid remain, and a no-winner reveal preserves other streaks. Leader skip remains.
- Public view carries stable question start and total steps, with a transient pause snapshot; the TV runs its countdown locally. During question it publishes live worth, ignoring the frozen first worth; scoring and reveal retain the frozen value. Same-step awards use wrong options marked at the **start of the step**, matching disabled options.
- Team changes accumulate actual floored costs plus the largest tied award once. Red starting at 100 and losing to Blue after a wrong press ends at 50, with **−50** and a 100 → 50 count-up. A team at 20 pays only 20 and stops at 0.
- One signed formatter handles player/team scoreboard deltas, reveal labels and phone Points: −50, +100, 0. A wrong answer at zero shows Points 0.
- TV reserves a 34 px clock row below the prompt. Answer padding changes 8 → 5 and the answer gap 21 → 13, all tokens, so maximum copy retains fit. The same blank band remains during reveal for stable geometry. Header and countdown use the 34 px floor; measured category elision preserves Worth and Best.
- The game-neutral phone timer uses a thin full-width row and a local linear animation, aligned to fresh remaining milliseconds. Stable countdowns do not send layouts each step; event snapshots resynchronise the local animation. Re-phased timeouts maintain labels at whole-second boundaries. Reduced motion steps by whole seconds. No flash or shake.
- Phone placement tries a compact private strip before failing. Narrow tall phones stack the auxiliary action below answers; long options use full-width rows when two columns cannot retain whole-word labels at 21 px. The portrait four-option branch applies to any four-option layout with only an optional auxiliary action, including layouts without a timer. It uses its returned margin and gap for panel and controls.
- Four-row game setup uses two column-major columns in landscape and preserves other games' field content. DOM coverage was added to `apps/web/src/game-setup.dom.test.ts` for both requested sizes; **not run**, for integrator execution.

## Additional worked examples

At the default 20 s limit an untouched question reaches worth 70 during its final five seconds and times out without an award. At 15 s it reaches 80; at 30 s it reaches the 50 half floor. A wrong press at 19 s does not extend a 20 s question.
A correct press at 19.9 s freezes its worth and keeps the full 0.25 s window. A second correct press at 19.95 s may tie; one at 20.05 s is rejected. If two Red team-mates earn 100 and 150 (one streak bonus), each keeps their own award and Red receives 150 once.

## Close-out

Round 2 checks are targeted only (D-344), serial, with VITEST_MAX_WORKERS=2 and PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false. Each command is capped at 15 minutes. Final checks:
- All nine targeted Vitest files passed across the final targeted runs: rules.test.ts (includes Rabakz conformance), harness.test.ts, views.test.ts, host/results.test.ts, host/screen.test.ts, platform/game/layout.test.ts, platform/game/private-placement.test.ts, controller-kit/layout-renderer.test.ts, and apps/web/game-setup.test.ts. Failures exposed by the new timer were corrected; final phone rules/placement run passed 56 tests, renderer run passed its 40 tests, and host screen passed 121 tests.
- `pnpm exec tsc -b tsconfig.build.json`: blocked only by TS2366 in the untouched session/compare.ts:34 (reported twice by build projects); timer comparison support needs the lane extension below.
- ESLint on all changed TS/TSX files, including the unrun DOM test: passed with zero warnings.
- Design lint: passed, 673 files scanned.
- `git diff --check`: passed.
No command reached its 15-minute cap. No whole-workspace verify or browser suite was run.

No installs, network, commits, browser runs or DOM tests. Visual evidence remains pending batch UAT.

## Requests

Integrator: run and inspect batch UAT items 1–14, including the 1280 header and pause/resume on every phone, and run the Rabakz PERF-001 scenario before closure. Paste the architecture and decision blocks below at merge. No tracker or shared architecture/decision file was edited by this issue agent.

## Round 4 — review 2 corrections (D-351)

RZ-004, RZ-007, RZ-031 and PERF-001:
- Pause and resume invalidate both layout caches for every connected seat. The runner sends a fresh authoritative remaining time with a game-neutral `paused` flag; the kit freezes its bar and digit while paused. Reconnect already invalidates the returning seat’s layout.
- Stable countdowns send one layout per phone. Tests cover stable delivery, lock/unlock, pause/resume and a new question. Event-driven layout sends also carry current remaining milliseconds.
- TV public clock fields are constant during uninterrupted question steps: total steps. A transient pause snapshot carries the paused elapsed-step offset; resume removes it, restoring the exact rule state required by conformance. The timer leaf retains that offset on resume. The question frame renders on display events, not clock steps; one linear animation drives the bar, with no per-frame render or allocation. Reduced motion and digits use re-phased whole-second timeouts.
- TV heading, metadata and seconds use 34 px. The heading’s reserved height is 34 px, freeing enough room for the 34 px clock row while preserving maximum question/reveal fit. Category text elides when necessary; Worth, Double points and Best remain. Header failure contributes to `fit.fits` / `data-fit`.
- Deleted the unused `setupFit` helper and arithmetic-only test. The existing-family test asserts required phone sizes without requiring portrait Peek Pick to fail.
- Timer packing reserves a full-width 21 px row plus 5 px separation in both phone packers and the footprint model. The landscape gap check assumes two columns, as main does; portrait label checks use adaptive columns. Minimum footprint widths remain enforced. The portrait four-option path intentionally remains available without a timer (corrected above).
- Phone seconds use 21 px with a one-em line height inside the existing 21 px row. This preserves the shipped 844 × 390 answer cells and required 34 px short-name fit; visual readability remains in UAT item 12.

### Ready to paste into ARCHITECTURE (near the D-341 motion-status note)

> Every Start goes through `prepareMatch`, which fills missing fields from schema defaults and drops unknown keys by design (D-364 as amended by D-367, DATA-002). No production saved-settings reader exists today: live leader and restarted-round settings are already complete and checked. Present invalid values are rejected; live leader input remains strictly validated before Start.

> **Read-only timer control (RZ-004, D-351).** A `timer` control has `id`, whole-number `totalMs > 0`, whole-number `remainingMs` in `[0, totalMs]`, and optional boolean `paused` (default false). It never emits input. The controller kit draws a local linear countdown from each received snapshot; while paused it freezes at that snapshot. Digits and reduced-motion bar steps update on whole remaining-second boundaries using timeouts re-phased on every snapshot. A full-width 21 px row with 5 px separation is reserved above controller/private content by placement and conformance packing; it is not an information column. Timer digits use the 21 px phone step with a one-em line height.
>
> The runner sends again whenever that phone’s layout content differs, **except that a timer’s decreasing `remainingMs` alone does not trigger a send**. It compares timer identity, total duration and paused state. New question revisions, other control changes, reconnects, and pause/resume refresh the authoritative remaining time. Both layout caches are cleared for every connected seat on pause and resume; the wire revision advances for each resend.
>
> Rabakz’s TV clock is a leaf with a local linear animation per question, resynchronised on pause/resume. Public question-clock fields contain total steps and a transient pause offset/flag rather than a changing per-step remaining count. Resume restores pure rule state; the leaf retains the last authoritative offset. Whole-second timeouts drive digits and reduced-motion steps. Its 34 px row is included in question fit, and the question frame renders only on display events.

### Ready to paste into DECISIONS (D-351 rationale / integrator assigns entry)

> **Rabakz timers animate locally and resynchronise on events (RZ-004, RZ-007, RZ-031, PERF-001).** Choose local linear timer animations on TV and phones, with authoritative event snapshots and whole-second reduced-motion updates. Alternatives were per-step layout delivery and per-step TV public remaining counts; both cause avoidable network/render work at 60 Hz. Pause/resume must invalidate every connected phone’s cached layout so wall time during a pause cannot exhaust another phone’s bar. TV play text stays at 34 px: use a 34 px heading/clock row and elide category text rather than shrinking Worth. Keep the phone clock row at 21 px with 21 px digits at a one-em line height, preserving the required 34 px answer-label fit at 844 × 390. The integrator runs the Rabakz performance scenario and inspects batch UAT before closure.


### Round 4 close-out

Final targeted checks passed with `VITEST_MAX_WORKERS=2` and `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`: 335 distinct tests in ten files (Rabakz rules including conformance, views, host screen; platform layout, private placement, option metrics, session comparison and the new session timer test; controller-kit renderer; web game setup). Failures from the first run were corrected; only affected checks were repeated. `tsc -b tsconfig.build.json`, ESLint on changed TypeScript files (zero warnings), and design lint passed. Check logs are under `uat/evidence/R-22-rabakz-scoring/review2/`.

No git command, commit, dependency change, shared tracker edit, DOM/browser test or performance/browser scenario was run. Visual and PERF-001 closure remain with the integrator as requested.

## Round 5 — DOM regression follow-up

RZ-003/004/005/009; CTRL-002. No git commands or commits.

- Phone placement now checks the actual selected option-column geometry against the 89 × 68 in-play floors as well as label fit. Previously a long-label grid could select four rows of 40.75 px at 667 × 375 and still claim to fit. When the existing 55 px private strips cannot preserve those floors, short landscape placement tries a 34 px private strip with the existing compact margins/gaps. Answers take priority over spare private-strip height; the timer retains its full-width 21 px digit row and 5 px separation. This is game-neutral and still requires the private text and all controls to fit. Existing fitting strips, portrait packing, and the 844 × 390 short-name geometry remain unchanged.
- The real-layout unit test now asserts answer-cell floors and that the required canvas cannot cause uniform downscaling at 667 × 375, 844 × 390 and 390 × 844, for leaders and guests.
- TV keeps its event-resynchronised local linear animation (no per-frame allocations). Its bar has `data-question-timer-bar`; the three host DOM transition waits exclude only animations targeting that attribute. There was no existing timer filter. This preserves transition completion checks without awaiting a question-long clock; CSS transitions would also appear in `getAnimations()`.

### Round 5 Close-out

207 distinct unit tests passed across `games/rabakz/host/screen.test.ts`, `games/rabakz/src/rules/views.test.ts`, `packages/platform/src/game/layout.test.ts` and `packages/platform/src/game/private-placement.test.ts`. The new floor assertions first reproduced the failure; after the fix, only the affected views/private-placement files were repeated (56 passed). TypeScript build, changed-file ESLint (zero warnings), and design lint passed. Logs: `uat/evidence/R-22-rabakz-scoring/review2/round5-*.txt`. All commands used the requested environment flags where applicable. No DOM/browser tests, whole-suite verify, installs or shared tracker changes.

Static impact review for integrator (these DOM tests were identified/read, **not run**):
- `apps/web/src/rabakz-phone.dom.test.ts`: intended correction to all four font cases; retains the existing locked-status strips and 844 short-name geometry via passing unit coverage. Re-run required to confirm actual font metrics.
- `apps/web/src/rabakz-host.dom.test.ts`: intended timer-only wait exclusion in both motion modes; all screen-transition animations remain awaited.
- Other Rabakz DOM files expected unaffected: `apps/web/src/rabakz-phone-polish.dom.test.ts` (status-only/scoreboard fixtures), `apps/web/src/rabakz-picture.dom.test.ts` and `games/rabakz/host/picture.dom.test.ts` (TV photograph layout), `apps/web/src/rabakz-podium.dom.test.ts` (final TV results), `apps/web/src/room-code-rabakz.dom.test.ts` (TV room-code bounds), `games/rabakz/host/team-chips.dom.test.ts` (TV chips and shell badges). TV geometry, CSS and timer behaviour are unchanged; phone fallback requires a four-option grid and text-only private strip.
- Also expected unaffected: previously passing `game-setup.dom.test.ts`, `phone-results-fit.dom.test.ts`, and `phone-controller-resize.dom.test.ts`; setup/results paths and physical-control placement are unchanged.

### Round 5 Requests

Integrator: run the two corrected DOM files and inspect phone text/target geometry at 667 × 375 (all font cases), 844 × 390 and 390 × 844. DOM fit and visual confirmation remain pending; unit placement checks are not browser evidence. The supplied `_briefs/R-22.r4-phone-dom.txt` was absent in this worktree; the failure description and new unit assertion supplied the reproduction. Update the round 4 architecture paste block to mention the short-landscape private-strip fallback if used at merge.

## Round 6 — answer face floors with the timer row

RZ-003, RZ-004, RZ-005; CTRL-002; DESIGN §4, D-051 and D-122.

- Reproduced the reported 844 × 390 failure in a platform-only unit test: answer height was 97 px against the 110 px face floor. The supplied `_briefs/R-22.r5-probe.txt` is absent in this worktree; the new test reproduces the reported measurement directly.
- Placement now checks face-bearing option cells against the existing `faceFloor` calculation at viewport widths of at least `PHONE.width`, in addition to checking labels and the other-control floors. Narrow phones retain their existing 89 × 68 checks. This remains game-neutral.
- The compact 34 px private-strip fallback is available throughout landscape when larger strips fail the target/content checks. The former `viewport.height < PHONE.height` condition excluded exactly 390 px and also excluded 430 px. Preferred spacing and the 55 px strip are still tried first. All spacing remains on the prescribed scale.
- New `private-placement.test.ts` coverage places four face-bearing answers, leader-only Skip, the timer and three private status texts at 667 × 375, 844 × 390, 932 × 430 and 390 × 844. It covers leader/guest and long/short labels, asserting answer-cell width/height floors using the selected columns, label fit, the full 21 px timer row, Skip ≥ 89 × 68, no overlaps and a required canvas within the available area.
- Updated existing Rabakz assertions for the intentional compact question strip and taller 844 guest answers. Short answer names still fit at 34 px. In the compact 844 question strip, private title text can yield to 13 px, matching secondary note text; reveal typography retains its existing checks. This private-text trade-off needs integrator visual inspection.

### Round 6 Close-out

211 distinct unit tests passed in the four requested files: platform private placement (26), platform layout, Rabakz host screen and Rabakz rules views (34). The initial regression-only run failed at 97 versus 110 as intended. The first post-fix targeted run passed the three other files and exposed three obsolete private-strip/geometry expectations in views; after those were updated, only views was repeated and all 34 tests passed. `tsc -b tsconfig.build.json`, changed-file ESLint with zero warnings, and design lint (674 files) passed. Commands used `VITEST_MAX_WORKERS=2` and `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`.

Evidence: `uat/evidence/R-22-rabakz-scoring/review2/round6-regression-before.txt`, `round6-tests.txt`, `round6-views-final.txt`, `round6-typecheck.txt`, `round6-eslint.txt`, and `round6-design-lint.txt`. Successful TypeScript/ESLint commands produce empty logs; both exited zero.

No git commands, commits, DOM/browser tests, dependency changes or shared tracker edits were made.

### Round 6 Requests

Integrator: re-run the Rabakz phone DOM test and inspect 844 × 390 / 932 × 430 face targets, timer readability, private question/status text and Skip, plus the preserved 667 × 375 and portrait layouts. Browser and visual confirmation remain pending as required by the brief.

## Round 7 — review 3 corrections

RZ-004, RZ-005, RZ-031, CTRL-002; D-351, D-203, D-122.

- After dropped time accumulates to 100 ms, at most once per second the session invalidates both layout caches only for connected seats whose sent layout contains a timer, publishes authoritative remaining time and emits a game-neutral `clock-resync` with dropped milliseconds and a sequence number. The app adapter forwards that correction separately from the display key; the TV leaf adjusts its local offset once per sequence. The adapter clears corrections on public display changes. On mount or question change the leaf records any concurrent correction sequence without applying it, so scoreboard/final-intro remounts cannot reuse old corrections. Normal steps retain local timer animation and stable display keys.
- Layout pause decoration copies only when a timer's `paused` differs. Timer comparison detects increasing remaining time; the phone timer effect also depends on the wire revision. Tests cover an eight-second dropped frame for all seats, adapter delivery with a stable display key, timer restarts and revision-dependent effect inputs without DOM rendering.
- Landscape answer options use the scaled face floor at every width, with no face floor in portrait. Added 812 × 375 and 740 × 360; existing two-face stick/button placement passes. The landscape-only compact 55 px strip tries a 5 px outer margin before the short strip. At 844 × 390 this preserves 110.5 px answer rows and a 34 px locked-status title. The 34 px strip removes vertical title padding to retain at least 21 px titles on the smaller tested phones; horizontal pill padding stays 21 px. Title assertions cover all six phone sizes and long labels.
- The TV heading's original CSS rule now carries the 34 px size; the later override is removed. Normalised the reported setup-file and review2-log EOF whitespace. No git commands or commits.

### Ready-to-paste ARCHITECTURE replacement — Text strip with four-option controls

Replace that entire subsection, up to the next heading, with:

```markdown
### Text strip with four-option controls (CTRL-002, CTRL-003; D-203 amended)

When the visible controls consist solely of one four-option grid and optionally one
single option without a face glyph, text-only private blocks prefer a horizontal
55 px strip above the grid. The first candidate uses 13 px outer margins and strip
separation, 8 px internal gaps, and the action's measured width plus 34 px beside
the grid (5 px at the unused edge without an action). Compact candidates use 8 px
outer margins, 5 px internal gaps and strip separation, and 13 px beside the action.
A further landscape-only compact candidate uses 5 px outer margins, retaining the 55 px strip and
34 px title at 844 × 390 with 110.5 px answer rows. Landscape can finally use a
34 px compact strip with 8 px outer margins and 5 px gaps; its title has no vertical padding so it can retain the 21 px type step.
Other title pills retain 5 px vertical and 21 px horizontal padding. Locked-status
titles stay at least 21 px on the tested phones, with 34 px at the reference size.

Portrait four-option placement stacks the private panel, answers and optional
single action, using 13 px margins and 8 px gaps. It selects a panel height from
55, 89, 144 and 233 px, preferring one that retains the 34 px title. This branch
also applies without a timer. Other control combinations retain side-panel packing;
the strip never relocates a subset of controls.

Every candidate must fit its text, remain within the available area and keep all
boxes disjoint. `controlContentFits` checks actual option-column geometry and label
fit for every game: all option targets are at least 89 × 68 px; landscape options
with face glyphs also meet `faceFloor(viewport)` in both dimensions at every width
(scaled below 844 px, never below 89 px). The face floor is not applied in portrait.
The renderer uses these same boxes to cap option type size. Option wrapping follows
D-204; each options or interactive-grid group shares its smallest measured step
(D-205), with one frame-deduplicated batched measurement pass per group on placement,
font, viewport, group-size and shell-theme changes. Separate controls keep their own
step; 21 px bold applies only to coloured targets (D-206).

A visible read-only timer reserves a full-width 21 px row plus 5 px separation above
the private/controller content. Phone timer digits use 21 px at a one-em line height.
The kit animates locally from authoritative remaining milliseconds and freezes while
paused. Decreasing remaining time alone does not resend a layout; increasing time,
changed duration, pause state or revision does. A restarted timer changes the layout
revision, and that revision is a timer-effect dependency even when its values match.
Pause/resume invalidates both layout caches for every connected seat. Dropped time accumulates to 100 ms and immediately emits a TV-only, game-neutral clock-resync carrying dropped milliseconds and a sequence number, without an event throttle. Phone layout resends alone are throttled to once per second and target only seats whose sent layout contains a timer. The adapter delivers corrections independently of the public view key and clears them when that key changes; the TV leaf keeps question identity and subtracts dropped milliseconds from its local offset once per sequence, capped at wall time counted since the question's start or the last resume; a correction arriving with a question change or mount is recorded but not applied. Drops reaching the threshold during reveal are delivered before the next question mounts; sub-100 ms remainders are bounded by the counted-time cap. Resume discards pending dropped time and phone resends. Shown time is clamped to the question total. Local
animations and whole-second digit/reduced-motion updates resume from the correction.
```

### Ready-to-paste DECISIONS amendment to D-203

```markdown
**Amend D-203 — four-option private strips and timer floors (RZ-004, RZ-005,
RZ-031, CTRL-002; D-122, D-351).** Apply the review-3 ruling: preserve the 55 px
private strip and 34 px Locked in/Locked out title at 844 × 390 by trying a landscape-only 5 px
outer margin. Keep the original 13 px-margin strip first, followed by the compact
8 px-margin / 5 px-gap-and-separation / 13 px-action-gap strip, then the landscape-only 5 px-margin
candidate. Landscape may fall back to a compact 34 px strip with 8 px margins, 5 px gaps and zero vertical title padding
and at least 21 px title type; retain 21 px horizontal pill padding. Prefer this over
13 px status titles, which would make the primary locked status the same size as notes.
Portrait stacks panel, four answers and optional action at 13 px margins / 8 px gaps,
with panel heights 55/89/144/233 px; it also works without timers. All games' option
cells pass `controlContentFits`: 89 × 68 px minimum, plus the scaled face floor for
face-bearing landscape options at every width, never in portrait. Reserve the timer's
21 px row and 5 px separation before packing content. These choices preserve targets
and readable status before spare padding. Normal frames add no render or network work; dropped-time corrections emit immediately when accumulated dropped time reaches ≥ 100 ms; only phone resends are throttled to once per second; batch visual UAT and performance evidence remain required before closure.

Record alongside D-351: TV question/reveal headings use the original CSS rule at
34 px, matching the 34 px timer row; category text elides before required play text
shrinks. Local clocks resynchronise after dropped host simulation time and on pause
or resume. Timer restarts change layout revision; increasing remaining time also
triggers delivery. This corrects the earlier incomplete architecture paste blocks.
```

### Round 7 Close-out

Targeted checks and final exit results are recorded under `uat/evidence/R-22-rabakz-scoring/review3/`.
No whole-workspace verification, DOM/browser tests, visual UAT or performance scenario was run,
as directed. Earlier round-6 statements about 13 px titles and narrow-phone floors are superseded
by this round. Initial failed checks remain in the evidence for review; final checks are listed
in the validation log.

### Round 7 Requests

Integrator: paste the replacement subsection and decision amendment above, including the 34 px
TV heading record. Inspect phone titles, pills, faces, timer corrections after a hidden-tab stall,
and two-face placement during batch UAT; run the deferred Rabakz performance scenario. Shared
trackers and authoritative architecture/decision files were left for the integrator.


### Review 4 close-out (RZ-004, RZ-031, CTRL-002; D-351, D-203)

Implemented sequenced dropped-millisecond correction, throttled timer-seat resends, unpaused layout pass-through, and unconditional tested title floors. Results retain 55 px titles and their own 55 px header geometry; question/reveal headings remain 34 px. Review-3 validation incorrectly claimed ESLint passed despite errors in its log; that claim is withdrawn. Review-4 evidence contains the actual command output and exit status.

Requests: integrator to review and run batch visual UAT/performance; no DOM/browser tests or commits in this round.

Review-4 validation: all nine targeted files pass (294 tests); build TypeScript,
changed-source ESLint with `--max-warnings 0`, and design lint pass. Actual output,
commands, initial failures and the final result map are under
`uat/evidence/R-22-rabakz-scoring/review4/validation.txt`. Updated two stale placement
snapshots only for the previously authorised four-answer geometry; other controller
snapshot entries remain unchanged. No git commands or commits were made.


### Round 9 Close-out — review 5 (RZ-004, RZ-031; D-351)

The question timer records corrections on mount/question change without applying them, caps later corrections at counted wall time and clamps remaining time to the question total. Resume clears pending dropped time, including drops held by the resync throttle before resume. Display-key changes omit corrections by copying the published display. Non-DOM coverage pins resume state, throttle reset, same-frame adapter ordering, CSS title scoping and independent final-title clearance including team podiums. Replaced the two misleading helper-only timing cases with bounded-correction coverage and added rendered leaf coverage in `question-timer.dom.test.ts` for integrator execution.

Validation: targeted timer, adapter, screen and results tests, build typecheck, changed-file ESLint and design lint. Logs are in `uat/evidence/R-22-rabakz-scoring/review5/`; initial timer and ESLint failures are preserved alongside corrected runs.

### Round 9 Requests

Integrator to run the new DOM test and inspect the results screenshots at batch UAT. No DOM/browser tests, git commands or commits were run in this round.


### Round 10 Close-out — review 6 (RZ-004; D-351)

Kept the production mount/change sequence guard, counted-time cap and total clamp.
Round 10 introduced an origin tick filter, superseded in round 11: TV corrections now emit immediately at 100 ms, so reveal drops reach the TV before the next question mounts; mount/change records the sequence without applying it, and the counted-time cap bounds sub-threshold remainders. Removed the unreachable
resume epoch while retaining the pending-drop reset. Adapter view changes now delete
corrections from a fresh typed copy without an ESLint suppression.

DOM coverage is written for integrator execution only:

- Mid-question: 17500 ms counted (15500 plus 2000), then 1500 ms corrected:
  corrected reads `4` / 0.2, uncorrected `3` / 0.15, double-applied blank / 0.3.
- Scoreboard and final-intro remounts, and the same-update question change: record
  the 7900 ms sequence on mount/change, then move `now` by 15500 ms and redeliver
  a copy. Expect `5` / 0.25. These exercise record-on-mount/change (formerly Screen.tsx:118), but cannot
  prove that assignment independently: removing it still calls
  `applyClockCorrection` with zero counted time, which applies zero and records
  the sequence unconditionally. The later copy is therefore ignored either way.
  Removing both protections would produce blank / 0.65. Repeats after remount
  read after time has moved. The requested independent mutation failure for the
  mount assignment is not achievable through these readings while keeping the
  production implementation unchanged.
- Two-draw question change: draw without a correction, then deliver it at the same
  `now`, then advance 15500 ms and redeliver. This proves the counted-time cap
  (formerly Screen.tsx:105): removing only the cap applies 7900 ms on the second
  draw, producing blank / 0.65 later. The mount guard cannot help because the
  correction arrives after the question change. Boundary corrections carry only dropped milliseconds and sequence; no origin filter masks the cap mutation.
- Same-sequence repeats after the mid-question drop must remain `4` / 0.2;
  reapplication instead reads blank / 0.3.

Requests: integrator to execute the DOM coverage and remove each guard independently
for mutation checks, then perform deferred batch visual UAT/performance. No DOM or
browser tests, git commands or commits are authorised in this round.


Round-10 validation: 5 timer, 26 adapter and 126 screen tests passed (157 total),
one file at a time with `VITEST_MAX_WORKERS=2` and
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`. Build TypeScript, changed-source ESLint
with `--max-warnings 0` (excluding DOM test files), and design lint passed.
Actual output and command/exit records are under
`uat/evidence/R-22-rabakz-scoring/review6/`. The DOM test and mutation runs remain
unexecuted as directed; the independent mount-assignment mutation limitation above
remains for integrator review.


### Round 11 Close-out — review 7 (RZ-004, RZ-031, RZ-001; D-351)

Compared the working tree with main's read-only source using filesystem reads/diff, without git.
The seven failures were fixture assumptions deliberately superseded by D-351; no assertions
were deleted and no production fix was needed for them:

- A4/A6 and the null-leader whole-match boundary assumed `IDLE_STEPS = 1800`.
  R-22 replaced that constant with `questionSteps(state)` and the default 20 s.
  D-351: “Time limit 20 s per question by default; the leader may pick 15, 20 or 30 s”.
  D-351 also says: “The hidden 30 s auto-reveal is replaced.” A4 now checks the
  exact 1200-step default deadline after a wrong answer; A6 checks that same deadline
  with everyone disconnected. The full match boundary is 15840 steps rather than
  21840 (ten questions each shortened by 600 steps).
- All four reload cases supplied `{length, difficulty}` to savedSelection. R-22's
  new `timePerQuestion` choice made that selection fail schema validation; the store's
  optional-data fallback first discarded results, then selection. The fixture now supplies
  the D-351 default explicitly, preserving all metadata/results/progress assertions.
  This is a timer-setting fixture correction, not a change to the RZ-031 wrong-answer penalty.

Removed the origin field from the platform event, adapter, ScreenProps, leaf and tests.
TV events emit at every accumulated 100 ms threshold; only phone resends retain the
one-second throttle, with a pending flag so resends can occur after the event.
Resume clears both pending time and pending phone resends. The real Rabakz session
regression checks a held reveal drop crosses the threshold and emits while still in
reveal, before question 2, even inside the phone throttle interval. It also carries a
sub-threshold reveal remainder into question 3 and checks a later 7900 ms drop emits
in full. Timer coverage checks immediate successive events and resume remainder reset.
The adapter explicitly asserts the carried clockResync object. The DOM test was updated
to the two-field payload and remains unexecuted as requested.

Requests: integrator to run the question-timer DOM coverage and deferred visual UAT/performance.
No DOM/browser tests, git commands or commits were run.

Round-11 validation: attack 42/42, reconnect 7/7, adapter 26/26, build TypeScript,
changed-file ESLint (`--max-warnings 0`, including the unexecuted DOM test), and design
lint passed. The one shared non-DOM run had 509 passes and four failures: the new
regression's Skip option lacked its required value (fixed; that test alone now passes),
and three existing platform frozen-team tests fail because `enough()` uses current
room teams. That implementation is identical to read-only main; no unrelated team
code or tests were changed. The integrator must resolve those three failures before
claiming the shared suite clean. Full output, main comparison and command details:
`uat/evidence/R-22-rabakz-scoring/review7/REPORT.md`. No DOM test was run.

## Round 12b — saved settings defaults (RZ-015, DATA-002; D-364)

### Close-out

Added the game-neutral `withSettingDefaults` helper and exported it through the platform game entry. `prepareMatch` is the Start funnel: it receives already-filled and checked live leader settings or already-checked restarted-round settings. No production saved-settings reader exists today because host snapshots keep no selection (D-367). The fill remains there to protect future readers; the registry selection validator also uses it. Present invalid values remain invalid: saved Rabakz `timePerQuestion: 25` is rejected, while pre-D-351 options load with 20. Unknown saved keys are omitted by the helper; `validateSettings` itself continues to reject unknown keys and missing live input. Live leader changes remain strictly validated. Recent progress stores IDs rather than settings; replay does not revalidate persisted settings. Reader audit: `uat/evidence/R-22-rabakz-scoring/round12/settings-reader-audit.md`.

Updated the C-16 defaults expectation and asserted the 20-second default at init in the RZ-015 path through the adapter module cache (the partial options are a test fixture, not a saved record). Added helper coverage for missing fields, retained values, unknown keys and invalid containers/values, plus saved Rabakz invalid-timer coverage. Added the D-364 sentence to the ARCHITECTURE paste block above.

Validation (D-344; `VITEST_MAX_WORKERS=2`, `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`): targeted tests pass (2 files, 21 tests); the requested broader run was executed once (87 files pass, 1 fails; 1678 tests pass, 1 fails, 1 skipped). The failure is untouched `packages/platform/src/game/lone-option.test.ts:61`, CTRL-002 gap expectation: expected 8, received 13. TypeScript build, ESLint on all six changed TypeScript files, and design lint pass. Logs are under `uat/evidence/R-22-rabakz-scoring/round12/`. No DOM/browser tests, git commands or commits were run.

### Requests

Integrator: review D-364 implementation and paste the architecture sentence; assess the separate lone-option gap failure before merge. Shared trackers and architecture source remain for the integrator.


## Round 13 — landscape option gap pressure (CTRL-002, RZ-003, RZ-005)

### Close-out

Restored the CTRL-002 landscape gap ladder without changing the test table or
snapshots. The regression was the adaptive `optionColumns` call in
`phone-placement.ts`'s `optionLabelsFit`: it accepted one-column labels at gap 13
before the original two-column grid could request gap 8 or 5. At width 506 the
13-gap cells are 233.5 px wide, below the 235 px compact label requirement;
gap 8 gives 236 px. Landscape now checks that original grid for gap pressure,
retaining margins; portrait still checks adaptive rows. The landscape-only 5 px
private-strip candidate, 34 px compact strip, timer reservation and face floor are
unchanged. They were not involved in this `placeLayout` fixture. All R-22 placement
snapshots and Rabakz views tests pass unchanged; no R-22 case conflicts.

Validation (D-344; `VITEST_MAX_WORKERS=2`,
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`): the five requested targeted files pass
(86 tests); the shared non-DOM suite ran once (102 files pass; 1815 tests pass,
1 skipped). `tsc -b tsconfig.build.json`, ESLint on the changed TypeScript file
with `--max-warnings 0`, and design lint pass. Evidence and root-cause calculations:
`uat/evidence/R-22-rabakz-scoring/round13/`. No DOM/browser tests, git commands or
commits were run.

### Requests

Integrator: review the focused landscape overflow check. Deferred visual UAT and
performance remain with the integrator; no snapshot update is required.


## Round 14 — review 8 corrections (RZ-004, PERF-001, DATA-002; D-367)

### Close-out

Removed the unused question-origin field from the public view and screen model. The PERF-001 key test now checks 120 consecutive question, reveal, scoreboard and final-intro steps; temporarily restoring the field fails the regression. Added an explicit test that `withSettingDefaults` drops unknown keys. Kept the fill in `prepareMatch` per D-367 and corrected the reader audit and architecture paste block: Start receives already-checked settings, no production saved-settings reader exists today, and unknown keys are dropped by design. Corrected the two-column landscape gap wording and immediate ≥ 100 ms TV correction wording (only phone resends are throttled).

Targeted tests: 3 files / 173 tests passed. TypeScript build, changed-file ESLint and design lint passed. The requested broad run ran once: 156 files passed / 6 failed; 2395 tests passed / 9 failed / 1 skipped (2405 total). Full commands, mutation proof and failure details: `uat/evidence/R-22-rabakz-scoring/round14/summary.md`.

### Requests

Integrator: reconcile the six failing web files recorded in round14 evidence. Three failed tests attempted Chromium because the requested broad selector includes browser-backed ordinary `.test.ts` files; sandbox launch failed. The remaining failures include a picker-host unknown-key expectation that disagrees with D-367. No separate DOM/browser command, git command or commit was run. Visual UAT and performance assessment remain deferred as before.

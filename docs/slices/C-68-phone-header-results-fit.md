# C-68 — Phone header Results fit

Requirements: PLAT-022, CTRL-001, CTRL-005, RZ-012. Decisions: D-312, D-394, D-397, D-407.

## Goal and acceptance

Keep Results identity/status inside the 50 px bar, preserve personal Place/Score/Best without wrapping in the status column, and measure visible content independently of transparent header pointer extensions. The private badge must precede visible connection content and Menu without header scrolling.

## Implementation and state audit

Results stats no longer belong to PhoneMenuHeading. They occupy their own 21 px line at the top of play, below the existing 21 px header-target reserve. The measured controls box loses that 21 px, so LayoutEngine receives its actual remaining space. Portrait retains the stats above the rotate prompt and hides remote controls as before. Status is a clipped block with ellipsis in its own column in both orientations; full accessible copy remains.

For both fixture games, leader + teamsOffered produces `Teams on` or `Teams off`; leader without teamsOffered produces `Circle to start`; followers produce `The leader chooses` in this fixture. Starting changes none of these strings. Game changes only stats: Ali Bomb includes Best, Rabakz does not. These existing short strings need no copy change. Arbitrary leader names remain bounded by ellipsis.

The supplied log's negative-y boxes are at 390 × 844: every leader/teams/starting/teamsOffered combination wraps the stats (84 px Ali Bomb heading; 63 px Rabakz). Its landscape headings are 21 px tall; their reported failures include horizontal clipping and transparent-target scroll extents. This distinction does not change the requested fix: stats must not compete for the narrow status column in either orientation.

The browser-free header fixture enumerates game, leader, teams, starting and teamsOffered at 667 × 375 and 844 × 390. Following C-53, it estimates 13 px text at half-em per character, checks short status width and full-width stats, and asserts the production placement/clipping rules. This is an approximation, not font or browser evidence.

Results DOM measurement temporarily disables only the D-407 action `::after` content, after checking actual button-plus-pseudo hit areas and text Ranges. Cleanup runs in finally. Visible content retains viewport and scroll checks; intentional hidden ellipsis permits horizontal text truncation. The Rabakz badge check measures nonempty connection children rather than its display:contents wrapper, and retains badge/Menu and header-scroll checks. Integrator button-hit-area and text-Range edits are preserved.

## Verification

Sequential checks used PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false and VITEST_MAX_WORKERS=2.

- Changed pure suites: 10 tests passed.
- All 83 non-`.dom.test.ts` web files: 82 passed, one failed; 881 tests passed, two failed. `layout-fixtures.test.ts` unexpectedly launches Chromium despite its filename. Its two browser launches failed with sandbox MachPortRendezvous permission denied; no assertion ran in those tests. It was selected by the brief's non-DOM filename filter; no further browser tests were attempted.
- Both `pnpm exec tsc -b` and `pnpm exec tsc -b tsconfig.build.json`: passed after fixture/type corrections.
- ESLint on changed TypeScript files: passed, zero warnings.
- Design lint: passed.

Logs: `uat/evidence/C-68-phone-header-results-fit/`. No git commands, installs, network, UAT or performance commands were used. No `.dom.test.ts` file was executed. Protected files and shared trackers were not edited.

## Integrator UAT script

Rerun phone-results-fit.dom.test.ts across its complete matrix, then the RZ-012 badge browser case. Inspect Results at 667 × 375, 844 × 390 and portrait 390 × 844: 50 px header, clipped status, readable separate stats, clear header hit targets, remote controls fitting their reduced measured box, and portrait rotate prompt. Rerun layout-fixtures.test.ts outside the sandbox. No screenshots were produced in this round.

## Out of scope

Game contracts, TV copy, control floors, pointer target dimensions, shared trackers, dependency changes and protected design/requirements files.

## Close-out and Requests

Ready for integrator review; browser geometry and visual acceptance remain pending. Please run the two edited DOM suites and the browser-backed layout-fixtures tests, and inspect the viewport cases above. No commit was made because this brief prohibits git mutations.

## Round 2

Integrator evidence: both DOM suites passed in landscape, but Results stats occupied an implicit portrait grid column only about 124 px wide in 24 states. The play area and rotate prompt both specify the same grid row without a column; displaying both therefore creates separate implicit columns. Absolute-positioned stats do not contribute an intrinsic width to that column.

Portrait Results now explicitly uses one `minmax(0, 1fr)` board column, with play and the rotate prompt sharing column 1. The summary has 13 px token gutters on both sides, inside the shell's existing safe-area padding. At 390 px without safe-area side insets this gives 364 px for the complete Place · Score · Best text, comfortably above the integrator's measured maximum 252 px. Copy and numbers remain complete on one line. These overrides are portrait-only; round 1 landscape layout and control measurement rules are unchanged.

The pure header/stats fixture now includes 390 × 844 across the same state matrix and checks the production column and gutter rules. Portrait status may still ellipsise in its header column; stats use the separate full-width budget. This remains browser-free approximation evidence. The integrator's DOM failure diagnostics (left/right/sw/cw/text) were left intact; neither DOM file was edited in round 2.

Checks ran one at a time with the brief's environment settings:

- Targeted pure suites: 2 files, 10 tests passed.
- Browser-free web suites: 82 files, 880 tests passed. Excluded `layout-fixtures.test.ts`, whose Chromium launch was identified in round 1, to honour the no-browser rule.
- Both TypeScript build checks passed.
- ESLint on all changed TypeScript files passed with zero warnings; design lint passed (745 files).

Evidence: `uat/evidence/C-68-phone-header-results-fit/round-2-*.log`. No DOM/browser tests, UAT, performance runs, installs, network calls or git mutations. Full `pnpm verify` was not run because it includes prohibited browser suites; the brief's sequential checks were used instead.

### Close-out and Requests

Ready for integrator review. Please rerun the Results DOM matrix to confirm portrait 13 px gutters and untruncated stats, and retain the passing landscape checks at 667 × 375 and 844 × 390. Browser geometry and visual acceptance remain with the integrator. No commit: the inherited brief prohibits git mutations.

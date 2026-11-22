# C-86 — TV categories containment

## Goal and requirements

Keep Rabakz Categories inside the TV setup panel, above Who’s in, under RZ-010,
RZ-011, PLAT-006 and PLAT-025. Implements the existing D-157 tabs with D-355 TV input.

## Acceptance

- Around the world and Singapore appear as two tabs; only one group is drawn.
- Left/Right switches tabs; Up/Down stays within the current group; Circle toggles;
  Cross returns. Mixed clears categories; All of Singapore toggles all six while
  preserving world choices. Phone hint names these same keys.
- Rows use the 34 px token minimum; surplus rows scroll within a clipped panel.
  Focus is revealed immediately on input and viewport resize without scrolling the stage.
- At 1920 × 1080, 1280 × 720 and 3840 × 2160, both groups’ last rows are visible when
  focused and the panel never intersects the eight seat cards.

## Implementation

`game-setup.ts` supplies a shared grouped row model, including group actions, to
`tv-selection.ts` and `game-setup-route.tsx`. The existing numeric option focus indexes
that model; no protocol or platform contract changes. `game-setup.css` bounds the list
and retains token styling. The category overlay uses its row borders as its single focus
indicator; the underlying settings follower is unmounted while it is open. Scrolling
tracks input immediately, including held controls and reduced motion, with no new tween.
`menu-controller.ts` keeps the phone’s remote hint aligned.

## Validation and UAT hand-off

57 targeted unit tests passed across `game-setup.test.ts`, `tv-selection.test.ts` and
`menu-controller.test.ts`. Both build and root type-checks, changed-file ESLint and design
lint are recorded in the evidence report. No DOM tests were executed, per the brief.

The supplied failure screenshot was opened and inspected: category rows paint outside
the setup panel over Player 4. The referenced R-04-setup UAT remains the integration path.

Integrator: run `game-setup.dom.test.ts` (test “PLAT-006/025 fits generic setup and grouped
panels on phones and mirrors TV settings”), now extended with both tabs’ last-row geometry
at all three sizes with eight seats. Also relevant existing setup mirror tests:
`game-setup-host.dom.test.ts` (“PLAT-006/025 contains setup in the real host route and scaled
TV stage”) and `phone-setup.dom.test.ts` (“PLAT-006/025 shows setup controllers and leader
status without phone choices at both orientations”). Run R-04-setup categories-singapore-667
and inspect both tabs, including held-stick scrolling and reduced motion.

## Out of scope

Game rules, category content, dependencies, contracts, shared trackers and design decisions.

## Close-out

Implementation and targeted checks complete; browser geometry, screenshot evidence and
independent review remain for the integrator. Evidence: `uat/evidence/C-86-tv-categories-overflow/REPORT.md`.
No git commands or commits, installs, network, full verify, UAT or performance runs were used.

## Requests

Integrator to execute the DOM regression and batch UAT above and review the resulting images.

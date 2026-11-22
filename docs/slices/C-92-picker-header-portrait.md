# C-92 — Portrait selection header containment

## Goal and requirements

Keep every phone header part in its own space in portrait, with ellipsis for
overflowing status text. Covers CTRL-001, CTRL-002, PLAT-022 and TR-064;
implements D-413 containment/separation and preserves C-53/C-66/C-91 ellipsis.

## Cause

The kit's portrait selection-remote selector has specificity (0,5,0) and
assigns the connection link to column 2. The app's general link selector has
specificity (0,4,0), while its heading also occupies column 2. Consequently
the heading and connection link share a cell. C-91 bounds the status child
but cannot resolve two grid items occupying the same cell.

The app now overrides the kit's link placement with specificity (0,6,0),
using the real connection-wrapper ancestry, and assigns column 3. This
preserves the app's four-column header and reserves the action space.
Compact portrait selection remotes surrender the connection word, retaining
the accessible connection name and visible mark. Landscape presentation keeps
its existing connection word and geometry. Existing status overflow rules,
string-heading titles and menu-status aria-label/title retain the full copy.

## Acceptance and integrator UAT

At 390×844, 375×667 and 360×780, inspect cook-picker (Cap and Songkok), Rabakz
and Ali Bomb selection, scoreboard and results, for leader and follower.
Seat, name, heading/status, connection mark and actions must be contained and
pairwise disjoint. Overflowing status must show an ellipsis, with full text
available through title/accessible name. Check 667×375 and 844×390 for unchanged
landscape layout. Capture and inspect screenshots before marking UAT complete.

Extended DOM test (not run by Codex):
`apps/web/src/phone-leader-header-fit.dom.test.ts`,
“PLAT-022 CTRL-001 CTRL-002 CTRL-005 TR-064 C-92 cook-picker, selection,
scoreboard and results headers contain every part”.
It measures all five sizes, both audiences and the named screens, including
pairwise visible-part overlap, header containment, status overflow styling,
full cook titles, accessible connection marks and existing action targets.
Set KAKI_EVIDENCE_DIR to this slice's evidence directory to save screenshots.

## Validation

- Targeted non-DOM guard: apps/web/src/header-status.test.ts — 5 tests pass.
  Guards the winning selector specificity, distinct columns, portrait-only
  connection-word reduction and retained full text.
- Both requested TypeScript builds pass.
- ESLint on the two changed TypeScript files passes.
- Design lint passes.
- No DOM tests, UAT, performance runs, installs, network or git commands run.

## Close-out

Implementation and permitted checks complete. Browser geometry and visual UAT
remain pending with the integrator; no visual pass is claimed.
No separate app fault found. The existing results CSS guard was narrowed to
the exact plain portrait media block so the new combined media query cannot
redirect its lookup. No dependencies or shared trackers changed.

## Requests

Integrator: run the named DOM test and inspect its saved screenshots, then the
existing cook-picker DOM coverage (including its former full-copy expectation)
and relevant phone header checks when integrating. Overflow is now intentional
and must be accepted only with working ellipsis and preserved full text.

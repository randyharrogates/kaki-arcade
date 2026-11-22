# C-82 — Winner names stay whole

## Goal and requirements

Prevent final-score winner headings from breaking a name mid-word (RZ-032, DESIGN type rules, D-200). Preserve the readable outcome and the TV safe area.

## Acceptance

- The shared Rabakz/Wok Kaki results heading wraps at word boundaries and uses its existing 144 → 89 → 55 px fitting steps.
- Team-winner words obey the same rule.
- Ali Bomb's separate results heading keeps the winner name on one line, ellipsising within its available width with the full name in `title`; the outcome has reserved width.
- DOM coverage at 1920 × 1080 checks Range rectangles per word, the safe area and the 34 px floor for 8-character, 12-character and widest-capital maximum-length names. PLAT-004's maximum is 12 visible characters.

## Changes

The shell heading uses normal wrapping, normal word breaking and no automatic hyphenation. Its existing ink measurement now rejects overlong whole words and tries a smaller token size instead of accepting a mid-word split. Ali Bomb uses a bounded flex name and a non-shrinking outcome, at its existing 55 px token size. No tokens or dependencies were added.

## Validation and UAT script

See `uat/evidence/C-82-winner-name-midword-break/REPORT.md` for executed checks. The integrator should run `apps/web/src/winner-name.dom.test.ts`, then inspect Rabakz final scores with `R19Noodle`, `Noodle88`, `Noodle123456` and `WWWWWWWWWWWW` at 1920 × 1080, including team mode. Inspect the equivalent Wok Kaki shell results and Ali Bomb final results. Capture the headings within the 55 px safe area, with each name whole or ellipsised and `wins!` readable.

## Out of scope

Shared trackers, requirements, lockfile, dependencies, unrelated layouts and game rules.

## Close-out

Implementation complete; DOM execution and visual UAT remain with the integrator under the brief. No git commands, network, installs, full verification, UAT or performance runs were used.

## Requests

Integrator: run the added DOM test and inspect final-screen screenshots before closing RZ-032. Record shared tracker updates and commit/integrate under the issue workflow.

## Integrator change at merge
The new DOM test could not build: its ad-hoc Vite build lacked the `rabakzBank()` plugin (`virtual:rabakz-bank-index`) and split the bundle into a chunk an inline module cannot load. Both added as in `four-teams.dom.test.ts`. The test then passes, and fails against the pre-C-82 `style.css` (mid-word break detected).

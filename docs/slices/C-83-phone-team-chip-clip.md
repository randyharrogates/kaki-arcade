# C-83 — Phone team chip clipping

## Goal and requirements
Keep the phone team label padded and readable while preserving the player's visible name (RZ-012, CTRL-002; D-200).

## Acceptance
- At 844×390, 667×375 and 390×844, every Rabakz team label fits in full or ellipsises within its own 8 px padding.
- A 12-character player name remains visible, whole or ellipsised, with the full name in its title. The name yields first, down to a 21 px visible minimum, before the badge label yields.
- Identity children remain inside their parent and no visible header elements overlap.
- Cook-picker headings and menu remote tracks retain C-74/C-75 behaviour.

## Cause and change
Viewed both supplied X-14/rerun9-1122 screenshots: the landscape Red team text meets the chip's right edge; portrait clips the chip to Re and loses the name. The identity occupied only the first of two flexible tracks even when the heading track was empty. Its outer overflow concealed the badge, and the name had no visible minimum. A direct text child of inline-flex cannot provide the intended text ellipsis.

The generic shell now wraps badge text in a shrinking block with ellipsis inside the existing padded chip. Both badge and name have full-text titles. With a badge, the name uses the remaining space with a 21 px token minimum; the badge shrinks only once that minimum is reached. The app lets a badge identity span the empty heading track only when there is no heading. The heading, menu and status column selectors from C-74/C-75 are unchanged. All dimensions use existing UI tokens; no new spacing, colours or dependencies.

## Validation
- `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false VITEST_MAX_WORKERS=2 pnpm exec vitest run packages/controller-kit/src/shell.test.ts`: 14 tests passed.
- `pnpm exec tsc -b`: passed.
- `pnpm exec tsc -b tsconfig.build.json`: passed.
- ESLint on changed TypeScript files: passed; CSS is covered by design lint.
- `pnpm lint:design`: passed, 754 files scanned.
- No DOM tests, UAT, performance, installs, network or git commands run. No browser geometry pass claimed.

## Integrator test and UAT script
Run `apps/web/src/phone-team-chip-fit.dom.test.ts`. It builds the real GameController with the existing isolated browser harness and renders a private answering layout with a 12-W name. It checks Green team first, then Gold team, Blue team and Red team at all three requested viewports. It checks text range bounds for full labels, padded ellipsis for truncated labels, the name's minimum visible width and full title, identity containment and pairwise visible-box overlap. Landscape must retain full labels. Set `KAKI_EVIDENCE_DIR=uat/evidence/C-83-phone-team-chip-clip` to save twelve screenshots; inspect each.

Existing DOM files found by searching `header-fit|ka-controller-header` (before adding the new test), all for the integrator:
- `apps/web/src/phone-leader-header-fit.dom.test.ts`
- `apps/web/src/phone-results-fit.dom.test.ts`
- `apps/web/src/phone-coverage.dom.test.ts`
- `apps/web/src/phone-rejoin-resume.dom.test.ts`
- `apps/web/src/rabakz-phone.dom.test.ts`
- `apps/web/src/tabao-tutorial.dom.test.ts`
- `games/rabakz/host/team-chips.dom.test.ts`

Also run `games/tabao-rush/host/cook-picker.dom.test.ts` and `apps/web/src/rabakz-phone-polish.dom.test.ts` from C-75's regression set. Replay a Rabakz teams answer on the real phone at all three sizes and inspect both padding edges, name ellipsis and separation from status/Menu.

## Out of scope
Game rules, copy changes, cook-picker/menu geometry, shared trackers, protected documents, contracts and lockfile.

## Close-out
Implementation and permitted checks complete. DOM geometry, screenshot inspection and independent review remain with the integrator. No commit made under the explicit no-git instruction.

## Requests
Integrator: run the named DOM tests, inspect the saved evidence and update the shared trackers through the integration lane before closure.

# C-51 — Controller fit with a single landscape header bar

## Goal and requirements

Keep controller geometry inside its measured play box without lowering agreed floors: CTRL-001, CTRL-002, PLAT-006; D-051, D-053, D-341, D-355.

## Acceptance

- Landscape identity, status and actions occupy one Board 4 bar, ending at 50 px; status truncates with an ellipsis and retains its full accessible text.
- Players / Leave / Menu retain their touch targets without increasing the bar height.
- Remote D-pad + Choose/Back, Rabakz four answers + Skip, Ali Bomb 4 × 4 grid + Lock in, and Wok Kaki stick + Take/Release fit at their existing floors below that bar at 667 × 375 and 844 × 390, including the wake band.
- Placement rejects insufficient boxes instead of lowering floors, and conformance agrees with the renderer.
- The engine measures its own container and observes changes. Re-layout is instant; replacement screens cannot interpolate old geometry.

## Implementation — round 2

Round 1's 55 px minimum-target fallback was rejected by the integrator because it broke D-051/D-053 and conformance. Restored `phone-placement.ts` to round-0 behaviour, and copied the placement regression snapshot from the primary checkout. Byte comparisons confirm both equal main. Removed the round-1 geometry transitions and compact face styling; `layout.css` also equals main.

Kept round 1's actual container fix: `phone-route.tsx` measures `controls.current` with ResizeObserver and guarded size updates, and the controls wrapper has a definite full size. No per-frame measurement was added.

`phone.css` now overrides the landscape header to one 50 px bar using only UI tokens (34 + 8 + 8). Status occupies the middle column on row 1, clipped with ellipsis; identity and team badges cannot expand the row. Connection and action buttons stay to its right. The action group has a 34 px flow box and its 55 px buttons start at the top of the bar, extending into the outer play margin. Existing Menu and header-action targets remain out of flow. Portrait retains its existing rows. `PhoneMenuHeading` explicitly supplies the complete status as its accessible name; ordinary heading/badge text remains in the accessibility tree when visually clipped.

## Verification

Sequential checks passed with `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false` and `VITEST_MAX_WORKERS=2`:

- Required platform tests: placement-regression, conformance-private, lone-option, phone-placement; controller-kit header-fit: **38 tests passed** across five files.
- Apps/web phone-menu: **3 tests passed**, including full accessible status and the single-bar CSS contract.
- `pnpm exec tsc -b` and `pnpm exec tsc -b tsconfig.build.json`.
- ESLint on changed TypeScript files, zero warnings.
- `pnpm run lint:design`: 739 files scanned.
- Byte comparisons against main: placement implementation, placement snapshot and controller layout CSS identical.

Pure header-fit tests subtract the token-derived 50 px bar and wake band from each viewport, then test every requested layout with the unchanged packer. They check bounds, 89 × 68 in-play cells, stick floor and viewport-specific face floors (including 110 px at 844 × 390). A 667 × 254 grid box correctly fails rather than shrinking targets. The restored regression/conformance tests exercise the D-341 motion-row rules.

Evidence: `uat/evidence/C-51-controller-fit-header/REPORT.md`.

## UAT handoff

Integrator: at 667 × 375 and 844 × 390, inspect settings with “Questions: 10 · ← → change”, paused status with Players/Leave, ready/release status, and team badges/long names. Confirm a single bar, ellipsis and full accessible names; check action targets and all four requested layouts, including the wake band. Repeat supported portrait remotes and reduced motion. Header-driven geometry updates are intentionally instant. No browser/DOM tests, UAT or performance runs were executed, as the brief prohibits them.

## Out of scope

Shared trackers, game contracts, dependencies, browser UAT, performance measurements and unrelated controller behaviour.

## Close-out and Requests

Round 2 implementation and requested local checks complete. CTRL-001 / CTRL-002: phone CSS, measured route container, restored placement, header-fit and regression/conformance tests. PLAT-006: phone menu accessible status and phone-menu tests. Independent integrator review and visual UAT remain pending; this report makes no browser acceptance claim. No commit or push: the inherited brief prohibits git mutations. No additional implementation requests.

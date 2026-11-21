# C-53 — Landscape header status overlap

Requirements: CTRL-001, PLAT-025; D-394. Round 1.

The selection remote's high-specificity heading rule previously spanned both columns on row 2 even in landscape. Its connection wrapper used `display: contents`, so the heading escaped the intended status column. Those selection rules now apply only in portrait. The landscape rule in `phone.css` governs all controller shells, including game, selection remote and menu. It assigns identity / status / connection / actions to separate columns, with zero minimum widths for the flexible columns and clipped, single-line ellipsis for status. Connection and action groups retain their intrinsic minimum width. D-394's 34 + 8 + 8 = 50 px bar remains.

Phone copy is shortened at `selectionStatus`, after receipt of the shared TV view. TV refusal generation in `host.ts` and platform team messages are unchanged. A notice replaces the movement hint while displayed rather than accumulating instructions after the refusal. CSS never alters the full text or accessible name; PhoneMenuHeading retains its full aria-label and title.

## Copy audit

Browser-free fixture: 13 px text with a half-em character estimate; 26 px horizontal padding, three 8 px gaps, 110 px reserved for Reconnecting, 220 px for Players/Leave. At 667 px, the two flexible columns are 143.5 px each: a 22-character budget. At 844 px they are 232 px each: 35 characters. This is an explicit approximation, not font measurement.

Every over-budget team-status form is covered:

- `You are on {Red|Blue|Green|Yellow} · Stick to move` → `{team} · Stick to move` (19–22 characters).
- The same follower status plus ` · {leader} starts` → the same short movement hint; the TV and labelled controls supply the surrounding context.
- `{team} needs at least one player.` and `{player} can't leave {team}: it needs at least one player.` → `{team} needs a player` (18–21 characters).
- `{player}: Teams hold up to {N}.` and `Teams hold up to {N}.` → `Team limit: {N}`.
- Notice plus movement/leader instructions → notice alone, shortened as above.
- `{field label}: {summary} · ← → change` → `{field label}: {summary}`; e.g. `Questions: 10`.
- `Teams on/off · ← → change` → `Teams on/off`.
- `Circle to start · Cross back` → `Circle to start`.

Arbitrary player names, setting labels/values, waiting text, game-provided headings, unknown notices and result stats have no finite string inventory. They retain their full text and use the bounded ellipsis column. No TV copy, protocol or game contract changed.

## Verification

Checks run sequentially with PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false and VITEST_MAX_WORKERS=2:

- Targeted header-status, menu-controller, phone-menu, controller-kit header-fit and shell tests: 32 passed. After the final copy audit, the three affected web suites passed again (16 tests).
- Both `pnpm exec tsc -b` and `pnpm exec tsc -b tsconfig.build.json` passed after correcting an optional-property type in the new fixture.
- ESLint on the three changed TypeScript files: passed, zero warnings.
- Design lint: passed, 740 files scanned.

The pure column fixture covers every integer width from 568 to 932, with no actions, Menu-sized reserve, Players/Leave reserve, and an additional safe-area reserve. It checks fitted and ellipsised strings end before the connection column, while intrinsic connection/actions retain their reserved widths. Existing header-fit checks cover 667 × 375 and 844 × 390 play-area floors. CSS assertions tie this fixture to the actual template, placement, clipping and token-derived bar height.

Evidence: `uat/evidence/C-53-header-status-overlap/REPORT.md`. No DOM/browser tests, UAT, performance runs, installs, network or git commands were used.

## Close-out and Requests

Implementation complete for integrator review. Visual acceptance remains with Claude: rerun the supplied C-11 cases at 667 × 375 and 844 × 390, verify refusal readability and long-name ellipsis, then sweep landscape widths 568–932 and supported portrait selection remotes. No commit: the brief prohibits git. Shared trackers and protected documents were not edited.

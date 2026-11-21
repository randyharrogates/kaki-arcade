# C-34 round 4 checks

PLAT-020, PLAT-023; supplied D-355 ruling, D-348, D-352.

All commands ran sequentially, below 15 minutes each, with PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false. Vitest used VITEST_MAX_WORKERS=2.

- Targeted Vitest: menu-controller.test.ts, phone-menu.test.ts, phone-message.test.ts, phone.test.ts, host.test.ts, pause-level.test.ts, settings-screen.test.ts, controller-kit/layout-renderer.test.ts, platform/game/conformance-private.test.ts — 9 files, 222 tests passed.
- Additional changed GameSetup checks: game-setup.test.ts, rabakz-setup.test.ts — 2 files, 17 tests passed.
- pnpm exec tsc -b tsconfig.build.json — passed.
- ESLint with --max-warnings 0: phone-route.tsx, phone-menu-panel.tsx, menu-controller.ts, menu-controller.test.ts, game-setup-route.tsx — passed.
- pnpm run lint:design — passed (679 files).

No git commands, commits, network, full workspace verification, DOM or browser tests. Named DOM checks and visual batch-UAT captures are in the slice note; fit and motion acceptance remain with the integrator. No screenshots produced or inspected in this round.

Ink outline contrast calculations use sRGB alpha compositing at 0.38 followed by WCAG relative luminance; backgrounds cover the existing light marble and dark felt diagnostic samples. See opacity-contrast.txt. These figures measure outline against background, not glyph/fill contrast or complete browser rendering.

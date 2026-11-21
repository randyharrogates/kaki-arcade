# Round 7 checks

All commands used PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false; Vitest also used VITEST_MAX_WORKERS=2.

- Vitest: apps/web/src/menu-controller.test.ts, apps/web/src/phone.test.ts, packages/platform/src/game/private-placement.test.ts — 138 tests passed.
- Vitest: packages/platform/src/game/phone-placement.test.ts — 2 tests passed.
- Menu placement regression strengthened to reserve 89 px at every viewport (including 286 px at 667 × 375); menu-controller.test.ts rerun — 7 tests passed.
- tsc -b tsconfig.build.json — passed.
- ESLint on apps/web/src/menu-controller.test.ts, packages/platform/src/game/phone-placement.ts and packages/platform/src/game/private-placement.ts — passed. Menu test lint rerun after strengthening the reservation.
- Design lint — passed (689 files).

No git, DOM or browser commands. Runtime measurement remains with the integrator.

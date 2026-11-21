# C-34 round 2 — automated evidence

No DOM/browser tests or visual UAT were run. No network, install or commit operations were performed.

All commands ran sequentially, below 15 minutes each, with PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false. Vitest also used VITEST_MAX_WORKERS=2.

## Passing targeted tests

- apps/web/src/host.test.ts
- apps/web/src/phone.test.ts (latest: 104 passed)
- apps/web/src/menu-controller.test.ts (latest: 6 passed)
- apps/web/src/pause-menu-dispatch.test.ts (latest: 1 passed)
- apps/web/src/results.test.ts (25 passed)
- apps/web/src/game-final-hint.test.ts
- apps/web/src/pause-level.test.ts
- apps/web/src/settings-screen.test.ts
- packages/controller-kit/src/layout-renderer.test.ts
- packages/platform/src/game/conformance-private.test.ts
- packages/platform/src/game/phone-placement.test.ts
- packages/platform/src/game/private-placement.test.ts
- packages/platform/src/game/layout.test.ts

Commands used pnpm exec vitest run followed by these explicit file paths. Initial fixture failures were corrected, and only affected files were rerun. The rendered PausePanel test is a VNode/handler test with mocked lifecycle hooks, without DOM or browser execution. The glyph test inspects Results' actual ChoiceShape props.

## Other checks

- pnpm exec tsc -b tsconfig.build.json — exit 0.
- pnpm exec eslint [all changed .ts/.tsx paths] --max-warnings 0 — exit 0.
- pnpm run lint:design — exit 0; 677 files scanned.
- git diff --check — clean.

## Pending integration

Run the slice's batch-UAT list; inspect and save visual evidence for compact phone headers, Players/Options panels, leader/non-leader results, dimmed menus, glyphs and focus-ring motion.

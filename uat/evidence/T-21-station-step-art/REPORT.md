# T-21 round 1 verification

Read-only inspection: supplied pre-change 1920 screenshot opened; confirmed the developer
caption, word steps and cue/bar collision with the second left Rack label.

Automated evidence (2026-11-21):
- `pnpm exec tsc -b tsconfig.build.json`: pass.
- Changed TypeScript files, `pnpm exec eslint ... --max-warnings 0`: pass.
- `pnpm exec vitest run games/tabao-rush/host --exclude '**/*.dom.test.ts'`: 15 files passed,
  two files failed only on old raster-upload/bin-cue expectations. After correcting those,
  targeted screen/station-cue/station-art run: 3 files, 44 tests passed. The remaining
  previously passing files were not repeated.
- `pnpm run lint:design`: pass, 729 files scanned.

Commands used VITEST_MAX_WORKERS=2 and PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false,
sequentially. No DOM/browser tests, network, installs, generated art changes or git commands.

No post-change visual evidence is claimed. Integrator owns DOM tests, T-07/T-18/T-17,
full/half/reduced-motion screenshots, versus-card review and transfer/runtime budgets.

Final follow-up after card spacing and named fire-anchor changes:
TypeScript build and changed-file ESLint passed again; `screen.test.ts` passed all 22 tests,
including allocation/storage checks. Design lint passed again (729 files).

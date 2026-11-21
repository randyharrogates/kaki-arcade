# T-21 round 2 checks

Environment: VITEST_MAX_WORKERS=2, PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false.
Checks ran one at a time.

- `pnpm exec vitest run games/tabao-rush/host/station-art.test.ts`: passed, 1 file / 14 tests.
- `pnpm exec tsc -b`: passed, exit 0.
- `pnpm exec eslint games/tabao-rush/host/station-art.ts games/tabao-rush/host/station-art.test.ts --max-warnings 0`: passed, exit 0, after removing a forbidden non-null assertion.
- `pnpm run lint:design`: passed, 729 files scanned.

The initial manifest enumeration included ingredient crates, which have no rules station
status or state layers. The final matrix excludes that supply fixture and covers all 12
rules station kinds, all four content statuses, and fire for burnable kinds. Exact layer
selection, referenced frame existence and fail-closed unsupported art are asserted.

No git, DOM/browser tests or UAT ran. Integrator visual validation remains pending for
T-07-tv-renderer and T-18-served-dishes; these unit results do not claim a UAT pass.

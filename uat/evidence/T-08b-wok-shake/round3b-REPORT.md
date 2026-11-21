# Round 3b — TR-020, CTRL-007

Review 2 finding 1 is fixed by K-06b (D-341). Wok Kaki tests now use the full
play area, pass status height 21, and inspect returned boxes/status directly.
Exact boxes, floors, overlap, bounds and scale are asserted at 844×322,
390×776, 844×301, 874×301 and 874×290. Portrait floor is 89 px; faces are 100 px.
Only the old tilt case was unique and ported; old shake cases duplicate main.

Serial checks, each with a 600-second subprocess timeout and
VITEST_MAX_WORKERS=2 / PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false:
- Four permitted Vitest files: 58/58 passed, 65.68 seconds.
- TypeScript build: passed.
- ESLint on both changed test files: passed, zero warnings.
- git diff --check: passed.

No DOM/browser tests, installs, network, commits or platform source changes.
Full box table is in docs/slices/T-08b-wok-shake.md.

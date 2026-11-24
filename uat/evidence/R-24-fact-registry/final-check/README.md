
## After merging main 6dfee796 (merge b1ba8aa7), 2026-11-25 04:2x–04:45

- `pnpm verify` (r24-verify3.log): 7,295 tests pass. The only failures are the 3 in tools/perf/channel.test.ts, and all 3 are D-475's guard refusing perf on an issue worktree ("UAT on an issue worktree is off…"); they pass only on main, by design. The 8 X-25 fallout files now pass.
- `pnpm run build` passes with every transfer-size budget (r24-build3.log), and `pnpm run trace` passes.
- Ran alone: no other verify, no UAT, at most one Codex job, load under 8.

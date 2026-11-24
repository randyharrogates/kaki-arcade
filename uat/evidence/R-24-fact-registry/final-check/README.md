# Final check of branch issue/R-24-fact-graph (2026-11-25, after merging main 809dc219)

- `pnpm verify` (r24-verify2.log): the workspace check, typecheck, ESLint and design lint passed.
  - Tests: 7,258 passed, 12 failed (9 files). None of the failures are in content/rabakz.
    - tools/perf/channel.test.ts ×3: D-475's guard refusing perf on an issue worktree. These pass only on main, by design.
    - The other 8 files (game-setup-host.dom, game-setup.dom, host-kick-layout.dom, picker-copy-alignment and its .dom, shell-imagery.dom, cook-picker.dom, and pipeline/test_arena_plaques.py) fail the same way on main's own batch 8 verify (82ad4c72). They follow from the X-25 34 px TV text merge, and X-28 is fixing them (confirmed by the main integrator session).
    - They fail again when run alone on a quiet machine (r24-rerun8.log), so they are deterministic, not load.
  - The branch's source in apps/web, games/tabao-rush and tools is identical to main. Its only non-Rabakz change is new lockfile packages, with no existing versions changed.
- The steps that the test failure kept from running, run separately: `pnpm run build` passes with every transfer-size budget (r24-build.log), and `pnpm run trace` passes (r24-trace.log).
- The Rabakz generated bank is byte-identical to the baseline: hash 49ded74f93c6e20cdad83951ed8756046bcbb6e7b08add5c378923bcdde215dc.
- To do after X-28 lands: merge main into the branch again and rerun the full verify once (at most one Codex job, no verify or UAT running).

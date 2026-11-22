# X-17 — Performance scenarios after D-355

Goal: sweep every browser performance scenario for stale public phone selection flows under D-355/D-356 and rule 12, without changing its measurements.

Requirements: PERF-001, PERF-010, PERF-012, PERF-024, PERF-030; PP-031, TR-064; PLAT-020, PLAT-022.

Acceptance: public selections use the current TV flow; real-round capture windows, phone counts, timing observations, thresholds and afterCapture screenshot placement remain intact. No browser runs in this round. Tools, app code and shared trackers are outside this issue.

## Round 1

Audit references: `tools/uat/tv-select.ts`, `tools/uat/cook-picker.ts`, and UAT slices P-07-full-match, P-03-phone-pick, T-17-one-level, X-11-tv-selection and R-08-full-match. Compared retained phone controls with `games/peek-poker/src/rules/views.ts`, `packages/controller-kit/src/layout-renderer.ts` and `apps/web/src/phone-route.tsx`.

| File | Finding, classification and fix |
| --- | --- |
| `uat/perf/peek-poker-console.mjs` | **Stale expectation:** picker actions at original lines 24–30 expected phone Next/Select/Start buttons. `/tmp/claude-502-perf-logs/peek-poker-console.log` records Next timing out at line 26. Route Pick a game/Next/Select/Start through shared `tvAction`, as P-07 does, retaining TV focus/phase waits. **Script fault:** the requested UAT module loader could not resolve `tools/perf/action-timing.js`; use the extensionless source import required by the brief. Private grid/Lock in, memorise Seconds, reveal Points and scoreboard phases match current source and remain unchanged. |
| `uat/perf/tabao-rush-console.mjs` | **Stale expectation:** original line 57 awaited phone Play again; `/tmp/claude-502-perf-logs/tabao-rush-console.log` records that timeout. Wait for the TV Play again button, as T-17 does, then end capture without triggering replay. **Script fault:** change action-timing import to extensionless for the requested loader. The existing T-17 `start(h, phones, 7)` already uses TV game/level selection, shared `readyPhones` and `enterLevelPlay`; no duplicate picker implementation is needed. |
| `uat/perf/lobby-8.mjs` | No change. Change name/Save name/Leave/Join are current identity and membership controls, not public game selections; verified against phone-route. Phone count and rename/rejoin diagnostics retained. |
| `uat/perf/peek-poker-table.mjs` | No change. Host-only phase fixtures; no phone selections or stale public menu expectations. |
| `uat/perf/tabao-rush-tutorial.mjs` | No change. Host-only tutorial fixture with scripted leader skip; retains tutorial-to-real-play capture and its 600-frame/10-second assertions. |
| `uat/perf/tabao-rush-screen.mjs` | No change. Host-only eight-cook renderer fixture, no phone picker. |
| `uat/perf/rabakz-screen.mjs` | No change. Host-only public phase fixtures, no category picker or phone Continue. Diagnostic frame accounting retained. |
| `uat/perf/X-08-soak.mjs` | No change, as requested after its recent pass. Public menus already use host keyboard navigation; cook selection uses each phone's Circle and tutorial uses the real Skip tutorial action. Its shared chooseLevel helper was read and remains unchanged. |
| `uat/perf/README.md` | Document TV selection helpers, TV round-completion signal, private phone picks, unchanged host fixtures/lobby/soak, and preservation of capture/screenshot semantics. |

No app fault identified by this static audit. The two supplied browser failures are stale expectations, not grounds to relax app assertions. The initial module-load failure was repaired within the owned scenario files; no loader/tool edits were needed.

### Measurement preservation

Ali Bomb still measures first memorise through final podium across all five rounds. Each phone still makes four trusted grid presses per round (160 at eight phones), and each pick window retains its 15-second minimum. Wok Kaki still starts capture after real level entry, runs the same eight phones and 198-second input loop through the real 210-second round, and ends only after TV results expose Play again. No capture calls, thresholds, timing hooks, phone counts or afterCapture screenshots were moved or removed.

### Validation

- `pnpm exec tsc -b` — passed.
- `pnpm exec tsc -b tsconfig.build.json` — passed.
- ESLint on both changed scenario files with `--max-warnings 0` — passed.
- `pnpm run lint:design` — passed (770 files).
- Each changed scenario imported successfully with `node --import tools/uat/register.mjs` after the extensionless import fixes.
- No shared UAT helpers changed; no helper unit tests required. No browser runs, installs, network or full workspace test suite run, per brief.

Commands ran in `/Users/randy/projects/personal/web-apps/kaki-arcade-wt/X-17` with `VITEST_MAX_WORKERS=2` and `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false` for pnpm checks. Runtime behaviour and visual evidence await the integrator's quiet-machine reruns. Existing failure evidence is the two logs above; this round creates no browser stills or performance claims.

## Close-out

Implementation complete for review: two scenario repairs and README; static checks and module loads pass. No commit: the round brief explicitly prohibits git. An initial read batch inadvertently included read-only `git status --short` before that restriction was read; it returned clean and no further git command ran.

## Requests

Integrator: review and commit; rerun the two failing console scenarios on a quiet machine and inspect their evidence. No tools/perf, tools/uat, app, threshold or contract changes requested.

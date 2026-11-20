# F-07 — Host shell and game-round transfer budgets

Requirement IDs: PERF-022, PERF-023; preserve PERF-020 and existing deployment guards.

Goal: measure landing-to-lobby transfers separately from each standalone page and each
installed game's round, with complete deployed-file and lazy-import classification.

Acceptance: the lobby and each standalone page fit 1,500,000 B gzip independently; each
installed game's code and deployed round assets fit 8,000,000 B gzip; unknown files/imports
fail by name; only `/rabakz/questions.json` is an on-demand exception. Wok Kaki's manifest
station anchors and collision data are counted when deployed and ignored when absent.

Implementation: `tools/check_budgets.mjs` walks static closures from the entry, landing,
host lobby, legal and TV-help route keys seen in `main.tsx`. Game roots follow
`game-registry.ts`: rules/index, host renderer, controller-image declaration and Rabakz
session loader. Internal lazy dependencies inherit their game (the bank and Pixi backends).
CSS URLs/imports and HTML URLs add public fonts and the web manifest. Inline favicon data
has no additional transfer. Shell-shared files are removed from game totals. Round-only
shared files count in every game using them. Atlas resolutions, music codecs and levels
are conservatively combined, rather than choosing the smallest possible round.

Standalone pages combine the landing closure with their own static route closure and one
menu encoding. The legal route is charged independently to both `/privacy` and `/credits`.
The previous deployment validator and its guards remain; its old shell subtotal is printed
for comparison only. Controller measurement is unchanged.

## Numbers

Production output in this worktree, bytes gzip:

| Measurement | Before | After | Limit |
|---|---:|---:|---:|
| Lobby shell | 1,498,969 | 835,286 | 1,500,000 |
| Lobby without music | — | 352,128 | — |
| Privacy | unmeasured separately | 732,312 | 1,500,000 |
| Credits | unmeasured separately | 732,312 | 1,500,000 |
| TV help | unmeasured separately | 723,737 | 1,500,000 |
| Wok Kaki (`tabao-rush`) | unmeasured code + assets | 6,984,048 | 8,000,000 |
| Ali Bomb (`peek-poker`) | unmeasured code + assets | 4,046,693 | 8,000,000 |
| Rabakz | unmeasured code + assets | 7,541,514 | 8,000,000 |
| Controller (unchanged method) | — | 171,197 | 300,000 |

The brief's 1,501,106 B old-shell example is from another branch; this worktree's old
method gives 1,498,969 B. One menu codec is 483,158 B. The current publisher does not deploy
the station-anchor/collision JSON files; T-11's separately merged publisher will add their
transfers to Wok Kaki without changing this check or the app in this slice.

## Lazy imports

- Lobby shell: `src/landing-route.tsx`, `src/host-route.tsx`, and Vite's `index.html`
  self-reference (shared code, already counted).
- Standalone pages: `src/pages/legal-route.tsx` → privacy and credits independently;
  `src/pages/tv-help-route.tsx` → TV help.
- Wok Kaki: `games/tabao-rush/src/index.ts`, `games/tabao-rush/host/index.ts`, the emitted
  `controller-images` data leaf from `controller-image-declarations.ts`, and Pixi's
  `browserAll.mjs`, `webworkerAll.mjs`, `WebGPURenderer.mjs`, `WebGLRenderer.mjs` and
  `CanvasRenderer.mjs` lazy dependencies.
- Ali Bomb: `games/peek-poker/src/index.ts` and `games/peek-poker/host/index.ts`.
- Rabakz: `games/rabakz/src/index.ts`, `games/rabakz/host/index.ts`,
  `content/rabakz/src/session.ts`, and `virtual:rabakz-bank`.
- On demand: the exact public download `rabakz/questions.json`, excluded from all totals.
- Development-only imports (controller/sound/unsupported/renderer/console fixtures) are
  erased from the production graph; existing fixture/timing guards remain enforced.

## Validation and close-out

Small output-tree fixtures cover static/lobby closures, CSS/public references, game code,
shared shell chunks, standalone exclusion and measurement, exact credits exception,
unknown files/imports, absent/present station-anchor and collision data, exact thresholds
for every measured category, and incompressible over-budget shell/page/game output.
Existing guard tests remain intact.

Checks are run one at a time, with `VITEST_MAX_WORKERS=2` and
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`, a 15-minute limit per command, and no DOM/browser
tests. Final results: 62/62 budget tests pass (final rerun after fixes); standalone
`pnpm exec tsc -b tsconfig.build.json` passes; ESLint on both changed code files passes
with zero warnings; `pnpm run build` passes, including the production transfer checks and
asset pipeline PERF-023/024 validation (12 atlases). The build repeats typechecking on the
final code. `git diff --check` passes. No DOM/browser tests or full verify were run, as
required by the round brief. Build evidence: `uat/evidence/F-07-shell-budget/build.log`.
The implementation is ready for Claude's independent review; UAT/integration remain with
Claude under the repository workflow.

## Requests

No implementation requests. Claude retains independent review and integration. No app,
asset, tracker, threshold, dependency or lockfile changes; no network, installs or commits.

## Round 2 review fixes (PERF-022, PERF-023; D-338, D-339)

Added regression fixtures for the larger of two menu encodings in the lobby and every
standalone page, a chunk shared by two games, each game's atlas resolutions and music
encodings, the Rabakz bank/session and whole photograph library, and the controller-images
leaf. Failure cases cover unclassified rounds, missing round atlas/music, output escapes,
the near-miss `rabakz/other.json`, and exact budget owners for synthetic overflows.

Game boundaries now name the six registry entries exactly, plus the Rabakz session/bank
and emitted controller-images leaf. Dynamic game imports declared by lobby/page closures
fail, including both review probes and a transitive shared dependency. The entry retains
the registry loaders emitted there by Vite. Internal game lazy imports retain their owner.

The `empty` round accepts only menu music and empty asset/set lists, with generated numeric
transfer/GPU totals treated as bookkeeping; any other declarations fail. The production
manifest's `sets` and `totals` fields are covered by the acceptance fixture. Method text now
states that Rabakz conservatively counts the whole photograph library and both menu music
encodings because rounds play style A (D-314).

Round 2 build transfer numbers are unchanged from the table above. No thresholds changed.

### Close-out

Round 2 validation: 86/86 budget tests pass; standalone TypeScript passes; ESLint on both
changed code files passes with zero warnings. Checks run sequentially with the requested
environment and a 900-second timeout per command. No DOM/browser tests, full verify,
installs, network, commits or app/game changes. Final `pnpm run build` passes, including
TypeScript, production transfer enforcement and PERF-023/024 validation of 12 atlases.
The final budget-test rerun passes all 86 tests. Build log: `/private/tmp/F-07-round2-build.log`.
`git diff --check` passes. Earlier build attempts exposed the generated empty-round
bookkeeping and a type-annotation error; both are fixed in the final passing build.

### Requests

Claude retains independent review and integration. No implementation requests.

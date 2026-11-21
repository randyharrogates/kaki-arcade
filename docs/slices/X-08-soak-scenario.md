# X-08 — eight-player soak scenario

Requirement IDs: PERF-030, NFR-REL. Implements D-385 (development build and host keyboard).

## Run and evidence

On a quiet machine, from this worktree, the integrator runs the two-minute diagnostic:

```sh
KAKI_PORT_WEB=6780 KAKI_PORT_SIGNAL=6781 KAKI_PORT_UAT=6782 \
VITEST_MAX_WORKERS=2 PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false KAKI_SOAK_MIN=2 \
pnpm perf -- X-08-soak --phones 8 --headless
```

Full thirty-minute assessment:

```sh
KAKI_PORT_WEB=6780 KAKI_PORT_SIGNAL=6781 KAKI_PORT_UAT=6782 \
VITEST_MAX_WORKERS=2 PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false \
pnpm perf -- X-08-soak --phones 8 --host-browser chrome
```

Both use the default development build. Do not add `--build production`.
The measured duration starts after the first complete Wok Kaki warm-up game, so
wall time includes pairing, warm-up and setup. The runner deadline is the requested
measured duration plus thirty minutes. The dry run intentionally returns non-zero
with PERF-030 `insufficient samples` when otherwise healthy: it cannot satisfy the
thirty-minute/all-three-games requirement. Any actual failure takes precedence.

Evidence goes to `uat/evidence/X-08-soak/perf-8/`: `perf.json` includes the heap
series, per-phone input and revision observations, completed games, errors, seeded
input identity and latest clock calibration offsets/uncertainties. `PERF.md` gives
the assessment and reason. Two JPEGs show the final host and first phone. Revision
histories are bounded to 120 changes per phone; no screenshots per turn, traces or
video. The existing 12 MiB evidence cap remains in force. Review the report and both
images before claiming acceptance. No browser evidence was generated in this worktree.

## Behaviour and assertions

The scenario uses real pairing, host Arrow/Enter/Escape controls through the picker,
start, required team screen and results, then cycles Wok Kaki, Ali Bomb and Rabakz.
It never toggles teams off and does not use `tools/uat/tv-select.ts`. Wok Kaki's
in-game level/cook setup uses the existing controller helpers; gameplay uses all
eight phones with trusted CDP touches and seed 808. A complete match must have
input observations from every phone. Timers run at normal speed.

After warm-up, host heap is sampled after Chromium garbage collection, every
55 seconds (headroom for the required 60-second cadence) and at the end. Assessment
requires end/start − 1 strictly below 10%. Any page error, renderer crash, page or
browser closure, or observed WebRTC/session disconnect fails. Every scripted gameplay
press must reach the actual game step within 50 ms; after trusted pointer release,
a subsequent authoritative step must show no held buttons or non-zero axes within
50 ms. Missing observations fail. Layout and private-view revisions are sampled
about every ten seconds, compared with that seat's bounded rendered history and
playing phase; convergence must be within one second of the authoritative send.
Clocks use the lowest of five Node/browser round trips, refreshed for phone probes
and host heap samples. Offsets and half-round-trip uncertainty remain diagnostic;
this local run does not establish real phone hardware or Wi-Fi performance.

`tools/perf/browser.ts` uses `assessSoak` only for `X-08-soak`, retains its observations
in the report and preserves other scenarios' unassessed PERF-030 entry. Production
frame-time and visual-feedback budgets remain separate assessments.

## DEV hooks

The smallest additional observations live in the owning app modules:

- `apps/web/src/session-adapter.ts`: harness-installed `__kakiSoak`, gated by
  `import.meta.env.DEV`, wraps the real step and observes successfully sent wire
  layout/private revisions, completion and connection events. Borrowed inputs are
  consumed synchronously. The private-view transport wrapper is installed only
  when the DEV hook exists. No gameplay protocol or simulation rule changes.
- `apps/web/src/phone-route.tsx`: DEV-only `data-soak-private` and `data-soak-phase`
  beside the existing layout `data-revision`, to observe the rendered phone view.

## Close-out

Implementation ready for integrator browser execution and independent review;
PERF-030 and NFR-REL acceptance remains pending that evidence. No git, DOM/browser
tests, `pnpm perf`, `pnpm uat`, installs or network commands were run. No shared
trackers, protected documents, lockfile or dependencies changed.

Checks passed: 60 targeted non-DOM unit tests across `soak.test.ts`,
`browser.test.ts`, `cli.test.ts`, `session-adapter.test.ts` and
`phone-message.test.ts`; `pnpm exec tsc -b`; ESLint on all changed code files;
`pnpm run lint:design` (727 files scanned).

## Requests

Integrator: run the diagnostic and full commands above, review the small evidence
set, and record acceptance in the shared trackers. No X-14 dependency remains.

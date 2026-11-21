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
The full measured duration starts after the first complete Wok Kaki warm-up game, so
wall time includes pairing, warm-up and setup. A short run (`KAKI_SOAK_MIN < 30`)
ends gameplay at its diagnostic wall-time deadline even if warm-up is unfinished. The runner deadline is the requested
measured duration plus thirty minutes. The dry run intentionally returns non-zero
with PERF-030 `insufficient samples` when otherwise healthy: it cannot satisfy the
thirty-minute/all-three-games requirement. Any actual failure takes precedence.

Evidence goes to `uat/evidence/X-08-soak/perf-8/`: `perf.json` includes the heap
series, per-phone input and revision observations, completed games, errors, seeded
input identity and latest clock calibration offsets/uncertainties. `PERF.md` gives
the assessment and reason. Two JPEGs show the final host and first phone on success; failure additionally saves
the host and every phone. Revision
histories are bounded to 120 changes per phone; no screenshots per turn, traces or
video. The existing 12 MiB evidence cap remains in force. Review the report and all saved
images before claiming acceptance. No browser evidence was generated in this worktree.

## Behaviour and assertions

The scenario uses real pairing, host Arrow/Enter/Escape controls through the picker,
start, required team screen and results, then cycles Wok Kaki, Ali Bomb and Rabakz.
It never toggles teams off and does not use `tools/uat/tv-select.ts`. Wok Kaki's
in-game level setup uses the existing controller helper; cook confirmation uses a
soak-local loop with a visible host-seat guard before every Circle tap. Gameplay uses all
eight phones with trusted CDP touches and seed 808. A complete match must have
input observations from every phone. Timers run at normal speed.

Host heap sampling starts before game setup, continues during warm-up, and resets
to a zero-time measured baseline after the first completed game. Before warm-up
completes, heap growth is diagnostic only. After warm-up, host heap is sampled after Chromium garbage collection, every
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

## Round 3 — start-flow and diagnostic fixes

Read the newest X-14 T-09, T-10, C-16, C-12 and R-15 scripts and
`tools/uat/tv-select.ts` as reference only; no files copied and no runtime dependency
on X-14. Host keyboard remains the D-385 control path. Expanded tiles with no
settings start directly with Enter; settings rows move down to ○ Start. Eight-player
Ali Bomb and Rabakz wait for required team setup, move down to the footer Start,
and then wait for `.pp-table` / `.rz-question`. Wok Kaki accepts either level
selection or cook selection first, confirms each phone through the shared
`readyPhones` helper, skips the tutorial only when shown, and waits for the loaded
canvas plus the renderer's public `play` phase before gameplay input.

Failures record the active game and step in the crash entry and save
`soak-failed-host` evidence. Heap samples now begin before warm-up, with increasing
elapsed times even when warm-up fails. Missing/too few samples and unfinished
warm-up report insufficient samples; malformed series and observed crashes,
input failures or desync still fail. Pre-warm-up growth cannot fail a short diagnostic.

Round 3 checks: all 9 `tools/perf/soak.test.ts` tests passed; `pnpm exec tsc -b`,
ESLint on the three changed code files and design lint (727 files) passed.
No git or browser/DOM tests, perf/UAT runs, network or installs performed.
Close-out: ready for integrator rerun; browser acceptance remains pending.
Requests: rerun the two-minute diagnostic and review its host failure shot/report
if a step fails, then run the full soak when the diagnostic reaches gameplay.


## Round 4 — failure diagnostics (PERF-030, NFR-REL)

The soak installs a small host MutationObserver plus rAF sampler at the start of
each game (before picker navigation). It records each change to the main screen's
`aria-label`, Wok Kaki `__trView.phase`, and cook-picker hidden state (null when
absent). Entries include game and elapsed milliseconds from scenario start. The
previous sampler is stopped between games; accumulated entries remain in the
`perf.json` soak `timeline` array. The sampler is read immediately on failure,
before screenshots, and stopped during finalisation.

The soak `pressLog` records host key presses and phone pointer down/up/cancel
controls, including helper-generated level-selection taps, with the active step,
one-based phone index (null for host), and elapsed milliseconds. Phone events are
observed in-page and reported to the scenario; no app input protocol changes.
The crash string includes both logs as well as the named failing step. Each cook
confirmation step names its phone, e.g. `tabao-rush: cook confirmations phone 3`.

`readyPhones` is copied into this scenario only; T-17 remains unchanged. Before
each Circle attempt the host must show a non-hidden cook-picker seat row for that
phone. Returning to the game picker therefore times out and produces diagnostics;
there is no recovery navigation or retry of game setup. Existing acknowledgement
and bounded confirmation retries are retained. Failure screenshots save the host
and every phone independently, without waiting for animations to settle.

Round 4 checks: all 9 targeted `tools/perf/soak.test.ts` non-DOM tests passed;
`pnpm exec tsc -b`, ESLint on `uat/perf/X-08-soak.mjs`, and design lint passed.
No git, DOM/browser tests, perf/UAT runs, installs or network commands were run.

Close-out: diagnostic changes ready for integrator review; no browser acceptance
claimed. Requests: rerun the two-minute diagnostic and inspect the failing phone,
host timeline and press log alongside the host shot. App-fault diagnosis remains
separate; this change does not attempt to repair or bypass the observed return
to the picker.

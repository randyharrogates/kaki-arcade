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
press must reach the actual game step within 250 ms (D-388); after trusted pointer release,
a subsequent authoritative step must show no held buttons or non-zero axes within
250 ms. Missing observations fail. Layout and private-view revisions are sampled
about every ten seconds, compared with that seat's bounded rendered history and
playing phase; convergence must be within one second of the authoritative send.
Clocks use the lowest of five Node/browser round trips, refreshed for phone probes
and host heap samples. Offsets align the observations; per-input half-round-trip uncertainty (minimum 2 ms)
bounds tolerated apply/clear ordering inversions;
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

## Round 5 — bounded gameplay start and input evidence (PERF-030, NFR-REL)

The Wok Kaki readiness wait now uses the same `__trView.phase === 'play'`
condition as the host timeline sampler, with an explicit ten-second timeout.
It no longer adds a descendant-canvas requirement. Source inspection shows
`createScreen` appends the kitchen canvas to its supplied root, while both the
level selector and kitchen publish texture-byte markers; canvas presence is not
needed to establish the renderer's authoritative play phase. Host and phone
locator/action waits now have explicit page defaults (ten seconds; navigation
thirty seconds), retaining longer bounded waits where setup already requests them.
Start-flow timeouts reach the existing named-step crash handler.

Confirmed by source inspection that the active Wok Kaki layout has `move` as a
stick and `cross`, `circle`, `square`, `triangle` as buttons; the current live-layout
selectors match these controls. The DEV session adapter captures the installed
`__kakiSoak` callback at game creation and invokes it synchronously on every actual
game step. The scenario installs that callback before starting a game, and its
step callback consumes `window.__soak.arm`; no app hook changes are needed.

Every attempted gameplay press is now persisted before the trusted touch, with
null host observations until observed, and adds an explicit gameplay press-log
entry. After release the scenario waits at most one second for apply and clear
observations. Missing observations remain in `inputs` as stuck/unapplied samples
and also record a crash with the gameplay step and phone number. This observation
window does not relax the fifty-millisecond assessment budget. Completed probes
clear the arm before the next phone. Missing target bounds raise a named gameplay
failure rather than silently returning.

A 250 ms progress timer updates `elapsedMs`, including pre-warm-up gameplay;
finalisation also retains elapsed time when warm-up never completes. The host
phase sampler reports entry to Wok Kaki play to arm a ten-second no-input guard,
including while `start()` is still returning. Other games arm it at their bounded
play readiness point. If no input attempt is recorded in that window, a crash
entry says `no gameplay inputs` with the game's gameplay step. View probes now
also run during warm-up, so a short diagnostic can collect revision evidence.
The assessment fails zero recorded inputs with `no gameplay inputs recorded`,
even for a short pre-warm-up diagnostic; it cannot mask this scenario fault as
insufficient samples.

Round 5 checks passed, one check at a time: all 10 non-DOM tests in
`tools/perf/soak.test.ts`; `pnpm exec tsc -b`; ESLint on the three changed code
files; design lint (734 files). Used `VITEST_MAX_WORKERS=2` and
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`. No git, DOM/browser tests, perf/UAT,
network, installs, dependency or protected/shared document changes.

Close-out: implementation ready for integrator review; browser acceptance remains
pending. The referenced `dry-1121/perf.json` is not present in this checkout, so
its contents and screenshot were not independently reviewed here.
Requests: rerun the two-minute diagnostic and inspect the gameplay press log,
per-phone input/view observations, elapsed progress and named crash entries; then
run the full soak once the diagnostic reliably sends inputs from all eight phones.

## Round 6 — decline motion prompts before gameplay (PERF-030, NFR-REL)

Every phone input probe now checks for a visible `.ka-motion-parts` “Not now”
button, including after a new game or controller remount, and clicks it before
selecting gameplay controls. The dismissal adds an explicit `pressLog` entry with
step `<game>: motion prompt phone N` and control `Not now`; observed pointer events
also use that step. It neither arms the host input observer nor adds an input
observation, so it cannot satisfy the ten-second no-gameplay-input guard.

The probe polls for a visible live-layout stick or enabled `[data-part] button`
with a five-second deadline, checking for a renewed prompt on each poll. If no
controller appears, the existing crash handler records
`no controller after motion prompt phone N`. Prompt clicks use the remaining
bounded wait. The ten-second guard is unchanged.

Round 6 checks: all 10 non-DOM `tools/perf/soak.test.ts` tests passed;
`pnpm exec tsc -b`, ESLint on `uat/perf/X-08-soak.mjs`, and design lint
(734 files scanned) passed. Checks ran
sequentially with `VITEST_MAX_WORKERS=2` and
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`. No git, DOM/browser tests, perf/UAT,
network, installs, dependency or protected/shared document changes.

Close-out: ready for integrator review; browser acceptance remains pending.
Requests: rerun the diagnostic and confirm motion-prompt entries precede gameplay
entries and per-phone input observations; inspect any named missing-controller
failure, then run the full soak once the diagnostic reaches all eight phones.


## Round 7 — stuck-input bound and latency diagnostics (PERF-030, D-388)

D-388 defines a stuck input as missing application or clearance, or application /
clearance more than 250 ms after press / release. `stuckInput` now defaults to the
named 250 ms bound and preserves all existing validity checks. Exactly 250 ms is
accepted; 251 ms fails. The PERF-030 pass reason states the same bound.

`perf.json` now includes `measurements[].soakInputLatency`: independent `applyMs`
and `clearMs` summaries with count, median, p95 and maximum in milliseconds.
`PERF.md` and the harness-generated `REPORT.md` include both summary rows, labelled
“diagnostic; PERF-010 is assessed on production builds (D-249, D-385)”. These
statistics do not add an assessment or change pass/fail. Missing, nonfinite or
backwards endpoint pairs are excluded from the corresponding diagnostic count;
they still fail the existing stuck-input validity checks. Empty summaries have
zero count and null statistics (shown as unknown in Markdown).

Checks, run one at a time: 29 non-DOM unit tests passed across
`tools/perf/soak.test.ts` and `tools/perf/browser.test.ts`; `pnpm exec tsc -b`
and ESLint on the three changed code files passed. Design lint passed (734 files).
The unit cases cover 68 ms application, the inclusive 250 ms boundary, 251 ms
application / clearance, null observations, independent diagnostic distributions
and empty diagnostics.

Close-out: implementation ready for independent review and integrator browser
execution. The integrator's reported round 6 dry run reached two minutes of Wok
Kaki gameplay with all 272 inputs applied and cleared; this round did not rerun
or modify that evidence. Full PERF-030 / NFR-REL acceptance remains pending the
integrator's complete soak and evidence review. No git commands, DOM/browser
tests, perf/UAT runs, installs or network used.

Requests: integrator rerun the two-minute diagnostic to confirm the reports, then
run and review the full soak. No additional dependency or shared-tracker changes.


## Round 8 — calibrated input ordering (PERF-030, NFR-REL, D-388)

Press/release endpoints use the phone's captured `__soakTimes.down/up` plus its
per-probe calibration offset. The conversion is shared with the unit test.
Each input retains the old host arm marks as `hostPressedMs` / `hostReleasedMs`
and snapshots `uncertaintyMs` from that probe's calibration (minimum 2 ms), so
later recalibration cannot change its assessment. Missing phone endpoints remain
invalid rather than falling back to driver timing.

Apply/clear inversions within that uncertainty clamp to zero for assessment and
latency diagnostics. Larger inversions remain invalid and stuck. Absolute invalid
or missing timestamps, release-before-press, and the inclusive 250 ms bound retain
their checks. Generated `PERF.md` and `REPORT.md` include “Clamped input samples”,
counting each input once if either endpoint pair was clamped; `perf.json` stores
that count in `soakInputLatency.clampedSamples`. Existing dry-run evidence was
left unchanged; the next integrator run will produce the measured clamp count.

Checks passed sequentially with the requested environment: 30 non-DOM tests in
`tools/perf/soak.test.ts` and `tools/perf/browser.test.ts`; `pnpm exec tsc -b`;
ESLint on the three changed code files; design lint (734 files). Typecheck first
caught the helper import's `.ts` extension; changing it to the harness's `.js`
resolution convention resolved it. Unit cases cover offset conversion, missing
phone marks, −0.8 ms clamping at 2 ms uncertainty, −12 ms rejection for both
application and clearance, measured uncertainty above 2 ms, invalid uncertainty,
zero-valued diagnostic latency and the report's distinct sample count.

Close-out: measurement change ready for independent review. No git commands,
DOM/browser tests, perf/UAT runs, installs or network used. Full acceptance remains
pending integrator evidence. No budget, app protocol or shared tracker changes.
Requests: rerun the diagnostic and inspect trusted endpoints, host diagnostics,
per-input uncertainty and clamp count, then run the full soak when healthy.

## Round 9 — observed inversions and timing reliability (PERF-030, D-388 addendum)

An observed apply or clear with a negative calibrated delta now contributes zero
latency and does not count as stuck. The existing validity checks remain: missing
or invalid endpoints, release before press on the phone clock, or a positive delta
above STUCK_INPUT_MS (250 ms) still fail. Invalid uncertainty remains invalid.

Diagnostics now retain `inversions` (the number of negative apply/clear endpoint
pairs across every phone and sample) and `maxInversionMs` (zero when absent).
`clampedSamples` retains its round 8 meaning: inputs with at least one inversion
within calibrated uncertainty, minimum 2 ms. The shared Markdown renderer used by
PERF.md and REPORT.md reports all three values beside the latency table.
The named MAX_INPUT_INVERSION_MS constant cites the D-388 addendum: a maximum
above 50 ms fails PERF-030 with `input timing measurement unreliable: inversion
N ms > 50 ms`, independently of stuck-input assessment. Exactly 50 ms is accepted.
The browser report's clock explanation now states this policy.

Checks passed one at a time with VITEST_MAX_WORKERS=2 and
PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false: 31 non-DOM tests across soak.test.ts
and browser.test.ts; pnpm exec tsc -b; ESLint on soak.ts, soak.test.ts and
browser.ts; design lint (734 files). The first test run caught an incorrect test
expectation for the existing lower-rank median convention; the expectation was
corrected and both targeted files passed. Cases include −12.9 ms observation,
−51 ms application or clearance on the last phone, the inclusive 50 ms boundary,
null and 251 ms stuck inputs, release-before-press and report diagnostics.

Close-out: ready for independent review and integrator execution. Existing dry-run
evidence was left unchanged. No git commands, DOM/browser tests, perf/UAT runs,
installs or network used. Full PERF-030 acceptance remains pending the integrator's
complete soak and evidence review.

Requests: rerun the diagnostic to inspect inversion count and maximum in perf.json,
PERF.md and REPORT.md, then run the full soak when timing remains reliable.

## Round 10 — complete-cycle diagnostics and independent sampling (PERF-030, NFR-REL)

Heap sampling now runs on its own 30-second Node timer through gameplay, Results,
picker and setup. Samples are serialised with the warm-up reset so an in-flight
sample cannot pollute the new baseline. The final sample drains that queue first.
Each evaluate and CDP send has a named five-second bound; timeout errors retain the
current scenario step. Sampling failures are recorded as errors. Phone heaps use
`performance.memory` when available and are report-only (`phoneHeaps`); the strict
10% budget still applies only to the host after warm-up.

Inactive phones are skipped on each input tick. The five-second controller failure
and ten-second aggregate input guard were removed: Ali Bomb memorisation/turn waits
and Rabakz reveal are legitimate inactive intervals. At game completion the scenario
still requires gameplay input from every phone, and reports phones that never had
an enabled controller during the whole observed play phase. The 15-minute game
completion guard remains. Host revision maps and timestamps reset before each game;
phone history accepts a playing revision greater than or equal to the expected
revision for that seat. View timestamps retain their raw calibrated values. View
inversions are counted, reported in JSON/PERF.md/REPORT.md, and invalidate the run
above 50 ms (exactly 50 ms is accepted), following D-388's input policy.

The existing DEV observer now forwards contained host session errors, including
operation, seed and step. These reach the scenario immediately via an exposed
binding. Console errors on the host and all phones are crash entries. There are
no console-error exclusions (`consoleErrorAllowList: []`).

Integrator diagnostic command (not executed here):

```sh
KAKI_SOAK_MIN=15 KAKI_SOAK_GAMES=all VITEST_MAX_WORKERS=2 PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false pnpm perf -- X-08-soak --phones 8 --build development --host-browser chrome
```

`all` stops after each game has completed once or the time limit expires. It still
returns through Results to the picker after each completion. `cycleCompletedGames`
includes the first, warm-up game; `completedGames` retains its existing post-warm-up
meaning. Inspect both along with `warmupComplete`, all eight input/view arrays,
heap cadence and crash entries. A short complete cycle remains diagnostic and
cannot pass the 30-minute PERF-030 assessment. For acceptance, omit
`KAKI_SOAK_GAMES` and run the default 30 measured minutes after warm-up. This change
does not claim that the full cycle or acceptance pass has been observed.

Checks run one at a time with the requested environment: 34 non-DOM perf tests
(soak.test.ts and browser.test.ts), then 29 session adapter tests
(session-adapter.test.ts and session-adapter.peek-poker.test.ts); typecheck;
ESLint on the six changed code/test files. New cases cover the inclusive 61-second
heap gap and uncovered start/end, revision supersession, raw view inversion counts
and the 50/51 ms boundary, and contained session error forwarding. Typecheck and
ESLint findings in the new timeout helper were corrected; both checks passed.

Close-out: implementation ready for independent review. No git commands, browser
or DOM tests, perf/UAT runs, installs or network used; existing dry6 evidence is
unchanged. No dependencies, budgets, protocols or shared trackers changed.

Requests: integrator to run and inspect the 15-minute complete-cycle diagnostic,
then the full default soak on a quiet machine. Runtime proof of Ali Bomb, Rabakz,
team setup, transitions, warm-up reset and final acceptance remains outstanding.

Final check: design lint passed (734 files scanned).

## Round 11 — phase-end input races and receipt pairing (PERF-030, NFR-REL)

The gameplay loop now checks the same host snapshot reader used by the timeline
before every phone attempt and exits when play ends. Wok uses `__trView.phase ===
'play'`; Ali Bomb uses `.pp-table[data-phase]` (ending at `over`); Rabakz uses its
mounted viewport and final results marker. Results and session completion also
end input. Ali Bomb's intermediate scoreboard and Rabakz's final-question intro
remain part of the running game. After the terminal screen, the loop waits up to
ten seconds for session completion before following the existing Results route.
Target description and bounding-box lookup each have a 250 ms timeout. A missing
target is skipped only when the host has left play, with a phone/step entry in
`inputsSkippedAtPhaseEnd`; it remains an error during play. Only target probes
receive this exception: calibration, transport and already-sent input failures
retain their existing failure handling. The host input arm is always cleared.

Revision-space audit: session-adapter reports the private view's source revision;
view-channel replaces the envelope revision with a per-connection wire revision,
and phone.ts previously copied that envelope revision into gamePrivateView.
Roster/rejoin/settings views bypass that wire sequence. The DEV soak attribute
now exposes the separately retained source revision, while controller action
fencing continues to use its wire revision. Phone private-view acceptance also
stores its own epoch timestamp; history includes this as `privateAt`, rather than
using a later animation-frame observation as the receipt time.

`pairViewReceipt` compares source to source (layout observations remain in their
existing shared layout space), keeps the >= supersession rule, converts the
phone receipt epoch by its calibrated offset, and rejects receipts earlier than
send minus combined host/phone calibration uncertainty. Host revision maps and
phone histories still reset for every game. It never clamps returned times.
The existing >50 ms invalidation for real view inversions is unchanged.

Checks, sequentially with `VITEST_MAX_WORKERS=2` and
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`: 35 non-DOM tests in soak.test.ts and
phone-private.test.ts passed; `pnpm exec tsc -b` passed; ESLint on the six changed
code/test files passed; design lint passed (734 files). Pairing tests cover the
813191.6/812274.3 early-receipt shape, 810731.2 with no qualifying revision,
later source revisions, empty per-game history, Results exclusion, calibrated
uncertainty and an old actual receipt observed in a later animation frame.
Phone tests confirm source revision 0 remains separate from wire revision 6.
Validation record: `uat/evidence/X-08-soak/round-11/checks.txt`.

Close-out: ready for independent review. No git commands, DOM/browser tests,
perf/UAT runs, installs or network used. Existing cycle-1122 evidence is unchanged.
No dependencies, budgets, contracts or shared trackers changed.

Requests: integrator to rerun the 15-minute all-games diagnostic and inspect
`inputsSkippedAtPhaseEnd`, all phone convergence pairs, the timeline and final
screens. Then run the full default soak on a quiet machine. Runtime acceptance
and independent screenshot review remain outstanding.

## Round 12 — observation timeouts and declared teams (PERF-030, NFR-REL)

Per the integrator's D-389 ruling, start routing now reads the three games' actual
metadata. Ali Bomb (`teams: 'none'`) bypasses team setup and waits for `.pp-table`;
Wok Kaki retains its own setup; Rabakz (`teams: 'optional', teamsFromPlayers: 5`)
uses team setup at five to eight seats under D-349. No game metadata changed.
This supersedes the round 3 statement that Ali Bomb requires a team screen.
D-389 was supplied in the round 12 brief as a decision on main; it is not present
in this worktree's decision log, which was left unchanged.

The host input observation wait remains bounded at one second. Only its
TimeoutError is handled as a missing observation; other errors still propagate.
After timeout the scenario checks the authoritative play phase. During play it
retains the press with both appliedMs and clearedMs null, so D-388's existing
stuck-input assessment fails PERF-030 with the unacknowledged/late input or
uncleared release reason, without adding a crash. After play ends it removes
that attempted sample and records inputsSkippedAtPhaseEnd instead. The arm is
cleared in the existing finally block in either case. This supersedes rounds
5/11's timeout-as-crash behaviour for already-sent observation waits only.

Source inspection confirms a single shared Results route for all three games:
Enter if needed to reach platform Results, wait for Results, press Escape, then
wait for Game picker. Ali Bomb and Rabakz therefore use the same host keyboard
path reported working for Wok Kaki; no separate navigation was introduced.
Runtime confirmation remains for the integrator.

Checks passed sequentially with the requested environment: 20 non-DOM tests in
soak.test.ts, pnpm exec tsc -b, ESLint on the three changed code/test files and
design lint (734 files). New cases cover timeout disposition, null observations
failing via the input assessment without crashes, and actual metadata routing
for every seat count from one through eight. Validation record:
`uat/evidence/X-08-soak/round-12/checks.txt`.

Close-out: ready for independent review and integrator rerun. No git commands,
DOM/browser tests, perf/UAT runs, network, installs or dependency changes. No
shared trackers or protected documents changed. Existing runtime evidence was
left unchanged; no browser acceptance claimed.

Requests: rerun the 15-minute all-games diagnostic, inspect null input samples
versus inputsSkippedAtPhaseEnd, Ali Bomb's direct memorise entry, Rabakz team
setup and both games' Results-to-picker transitions; then run the full soak.

## Round 13 — complete-cycle heap boundaries and send/receipt identity (PERF-030, NFR-REL)

D-390 (integrator decision on main, supplied in the round-13 brief) supersedes the
old first-game warm-up. Warm-up completes Wok Kaki, Ali Bomb and Rabakz and returns
to the picker. Forced-GC host heap there is the baseline. Growth uses only that
baseline and the last completed measured cycle's forced-GC picker heap. Timer
samples still run every 30 seconds and retain the existing maximum-gap check;
they never choose growth endpoints. Ending waits for the current complete cycle
and picker rather than cutting off mid-game. `KAKI_SOAK_GAMES=all` requires TWO
complete cycles (warm-up and measured) to pass, including in a short run. A short
run whose limit expires during warm-up has insufficient samples. Normal runs
still require 30 measured minutes. The threshold remains strictly below 10%.
The report states this selection policy and JSON marks `baseline` / `cycle-end`.

Cycle-3 input audit (phone indices zero based; timeline times approximate):

| Phone | Seconds after first measured press | Timeline seconds | Control | Finding |
|---|---|---|---|---|
| 0 | 243.137 | 481.918 | console-menu-pad | Platform remote, no game-step acknowledgement |
| 0 | 245.159 | 483.941 | console-menu-pad | Same |
| 0 | 247.198 | 485.979 | console-menu-pad | Same |
| 0 | 249.232 | 488.012 | console-menu-pad | Same |
| 0 | 252.248 | 491.028 | console-menu-choose | Platform remote, no game-step acknowledgement |
| 4 | 234.391 | 473.174 | answer | Unresolved |
| 7 | 238.878 | 477.660 | answer | Unresolved; target gone at pointerup |
| 7 | 258.173 | 496.953 | answer | Unresolved; target gone at pointerup |
| 7 | 268.594 | 507.375 | answer | Unresolved |

All nine are Rabakz, during the broad host `playing` phase. The old timeline does
not record Rabakz question/reveal/scoreboard subphases. `apps/web/src/phone.ts`
rewrites console remote output to `console-menu` actions handled by the platform;
the game-step observer cannot acknowledge their original controls. They are
harness false positives, not evidence of stuck game inputs. Remotes still drive
menus, but are excluded from game input observations with an explicit
`inputsRejectedByRule` reason. Game targets now retain an element handle rather
than re-resolving a filtered nth locator after calibration. Enabled/active state
is checked immediately before pressing and captured again at pointerdown.
Disabled/inactive attempts are recorded with their reason. Handles are disposed.
Missing acknowledgements on enabled game targets remain failing samples; a
partially observed apply or release is preserved rather than replaced with null.

The four answer attempts CANNOT honestly be attributed to a specific drop path
from this evidence. It omits chosen answer values, source/wire revisions,
press-time disabled/eligible state and transport receipts. A changing filtered
nth locator can select a different option between description and press; Rabakz
also disables wrong options and answered seats. Both are possible here, not
proven explanations. The next run records target identity and press-time state.
These four remain unresolved potential product faults for the integrator, never
silently reclassified as rule rejections. No product fault is confirmed by this
round's evidence, and no runtime fix of those four is claimed.

View audit: 340 null samples collapse to 170 distinct (phone, sentMs) pairs.
152 null samples are stale pre-reset Wok sends. The two near-identical host
send epochs were repeatedly sampled, instead of recording sends. The old JSON
has no send kind/revision or phone receipt history, so the remaining nulls cannot
be individually distinguished as phase replacement, supersession or failed
latest delivery. See `uat/evidence/X-08-soak/round-13/audit.json`.

Host observation now queues every actual game send once per recipient; null
private views are excluded. Warm-up clears both inputs and views plus pending
sends. Phone DEV observation records each accepted source receipt before render,
so multiple views between animation frames and a view replaced by Results are
retained. Settings/team/roster messages outside the game source space do not enter
this receipt hook. Private source revisions include content hashes and are NOT
monotonic: pairing now uses exact revision identity, not numeric >=. A missing
send is marked superseded only when a later send of the same kind to the same
phone in the same game actually converges within its own one-second budget.
Latest missing/late sends continue to fail. JSON retains superseded null entries
with their explicit flag; they are not timing inversions or delivery failures.
Receipt history is bounded and reset per game.

Close-out: implementation ready for independent review; runtime acceptance and
individual disposition of four answer presses / remaining old view nulls require
integrator evidence. Existing runtime evidence is unchanged. No git, browser/DOM
tests, perf/UAT, network, installations or dependencies used; no shared trackers,
protected documents, contracts or thresholds changed.

Requests: integrator run two full all-games cycles and inspect picker boundary
heaps, rejected-control reasons, target/press-time state, exact send/receipt pairs
and latest unsuperseded failures. Escalate any enabled answer with no host apply
as a product fault; the old evidence alone cannot locate its drop path.

Validation: 59 non-DOM unit tests passed across soak.test.ts, browser.test.ts and
phone-private.test.ts. Then `pnpm exec tsc -b`, ESLint on all six changed code/test
files and design lint (734 files) passed, one check at a time, with
`VITEST_MAX_WORKERS=2 PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`. The added receipt
test initially omitted the protocol's required layout envelope `rev`; correcting
the fixture resolved it. Typecheck identified the tools compilation's separate
Window declaration; this now includes the DEV receipt hook. ESLint's redundant
completion conditions were removed and warm-up state assignment moved outside
the awaited heap callback. No full verify suite was run under the supplied rules.

## Round 14 — cycle4-1122 audit (PERF-030, NFR-REL, D-390)

Source: `uat/evidence/X-08-soak/cycle4-1122/perf.json`, `PERF.md` and
`/tmp/claude-502-x08-cycle.log`. The scenario failed at 474.438 seconds in
Rabakz during warm-up; only Wok Kaki and Ali Bomb completed. Both timing
inversion counts are zero. The original evidence and failing assessment are
unchanged.

### Every null send

There are **930 null sends**, all in the class **unpairable revision spaces /
missing persisted receipts**. They cannot honestly be divided into delivery
failures, harmless supersessions and phones leaving a view from this evidence.

| Game | Layout nulls | Private-view nulls | Total |
|---|---:|---:|---:|
| Wok Kaki (`tabao-rush`) | 80 | 0 | 80 |
| Ali Bomb (`peek-poker`) | 422 | 294 | 716 |
| Rabakz | 79 | 55 | 134 |
| Total | 581 | 349 | 930 |

Per-phone totals, phones 1–8: **116, 112, 117, 121, 119, 110, 116, 119**.
The exhaustive [CSV audit](../../uat/evidence/X-08-soak/round-14/null-audit.csv)
records each phone, game, kind, recorded revision, send epoch and the next
apparently converged same-kind send, where one exists. Its phase and left-view
columns explicitly mark unavailable facts. Summary:
[round-14/audit.json](../../uat/evidence/X-08-soak/round-14/audit.json).

Root cause in the harness: `session-adapter.ts` observed successful transport
calls **before** `sessionLinks().transport` rewrote both `layout.revision` and
`view.revision` to per-phone wire counters. `phone.ts` observed the rewritten
values. Exact equality therefore compared different revision spaces. Even
nonnull matches can be accidental numerical collisions. There are 20 nulls
(all Ali Bomb private views) with a later apparently converged same-kind send;
these are **not proven supersessions**, because that later match has the same
revision-space problem. The other 910 have no such apparent later match.

Round 13 installed `__soakHistory` in each browser but never copied it to the
result. Neither perf.json nor the run log contains those raw receipt histories
or phone exit times. The recorded host Rabakz phase is only `playing`, without
question/reveal identity; the send records have no phase or saved epoch origin
for a precise join to the elapsed host timeline. For Wok/Ali the send's exact
phase is likewise not recoverable. CSV rows state these limitations rather than
inventing phase, receipt or exit evidence.

**Product fault:** none confirmed; 930 unresolved observations remain. In
particular, zero confirmed failures does not establish successful delivery.
The old run remains failed. A real latest-view loss exceeding one second cannot
be located or ruled out from this run. The identified code path is a harness
observation error at `session-adapter → session-links → phone`, not evidence of
a transport/product drop. No product delivery behaviour was changed.

### Changes

- Move successful send observation to `session-links.ts`, immediately after its
  actual wire revision rewrite/send. Null clears remain excluded; unsuccessful
  sends do not produce receipts. Remove the duplicate pre-rewrite adapter hooks.
  A non-DOM test exercises layout and view rewrites, a failed send, a null clear
  and a later source revision that decreases.
- Persist per-game, per-phone receipt histories and phase transitions under
  `phoneReceipts`; retain the bounded browser history. Drain sends/receipts again
  in finalisation. Do not pair old-game sends with a new game's receipt history.
- The null classifier exempts a send only for a later successful same-kind send
  in the same game sent within the original one-second window, or an observed
  phone exit to lobby/results within that window. Pausing or a transient missing
  DOM root does not count as exit. Late exits, late supersession, wrong-kind or
  wrong-game replacements remain failures. Store `nullClass` and exit time in
  the result. Unit samples cover those boundaries, including the exact 1 s edge.
- Rabakz now probes bounds, visibility, disabled/inactive state, phone phase,
  answer options and private answer status in one bounded browser evaluation.
  The DEV phone snapshot comes from the current published phone model. An
  answer target gone after a question advances, an answer locks, or play ends
  records `inputsRejectedByRule` with `target gone at press`. A missing target
  while the same question remains open/unanswered still throws; the five-second
  operation bound remains. This does not turn an enabled unanswered input with
  no acknowledgement into a successful sample.
- D-390: all-games mode now ignores duration expiry until warm-up plus one
  measured complete all-games cycle finishes. Previously the duration branch
  could stop it after warm-up alone. The unit-tested continuation predicate
  ends after six complete games; the existing results → Escape → picker wait
  precedes the cycle-end heap and loop exit. Thus it ends at the picker after
  two cycles by code inspection and unit checks. This crashed run does not
  provide runtime confirmation.

Validation: **80 non-DOM tests passed** across `soak.test.ts`,
`session-links.test.ts`, `session-adapter.test.ts` and `phone-private.test.ts`.
`pnpm exec tsc -b` passed. ESLint on the eight changed code/test files passed with zero warnings; design
lint passed (734 files). Checks were run separately. The adapter test was
updated to assert that the adapter no longer emits pre-rewrite sends; the links
test now owns that assertion. TypeScript caught an extra closing parenthesis;
ESLint caught untyped mock/Reflect values, corrected with explicit types and
unknown narrowing. Environment throughout:
`VITEST_MAX_WORKERS=2 PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`.

Close-out: ready for independent code review, with historical null delivery
classification explicitly unresolved. No git, browser/DOM tests, perf/UAT,
network, installs, dependencies, shared trackers or protected documents used or
changed. No runtime acceptance claimed.

Requests: integrator rerun all-games mode for two complete cycles, confirm the
final picker and inspect saved wire sends, raw phone receipts, exits and
`nullClass`. Any latest send missing for over one second while its phone remains
in that view is a product fault and must retain the failing assessment. The
requested definitive disposition of the old 930 nulls requires receipt/phase
artifacts that this run did not save; they cannot be recreated after the fact.

## Round 15 — gameplay-only targets and PP-005 eligibility

PERF-030 / NFR-REL: remove the gameplay path that clicked console-menu controls.
Candidate buttons must belong to the current game layout; console, session and
header controls are rejected even if present in that layout. The pre-press probe
checks the same predicate, and a capture-phase pointerdown guard rechecks it
synchronously before the controller receives the trusted press. Results, over
and every other non-playing phone phase are rejected. Setup/menu navigation
outside the gameplay loop keeps its existing explicit helpers.

PP-005: use layout cell selection states to exclude a third new pick. Selected
cells remain valid deselection targets. Missing/disabled cells and a grid removed
by phase change or lock are rejected. Pointerdown rule rejections retain their
reason; observations now also save the press-time layout. Enabled valid inputs
with no acknowledgement still fail PERF-030.

The historical grid:5 input cannot be conclusively classified: its saved record
has neither picks nor phase at press. Rules permit shared cells and deselection;
they ignore a third new pick. The layout keeps such cells enabled, which explains
a concrete harness eligibility fault but does not prove the old sample's cause.
No product fault confirmed; the historical failure is not reclassified as a pass.
The artifact stores it at inputs[4][196], although the brief calls it phone 4.
See `uat/evidence/X-08-soak/round15/rule-audit.md` for exact source and validation.

Validation: 31 targeted non-DOM tests passed; `pnpm exec tsc -b`, ESLint on the
three changed code files (zero warnings), and design lint (734 files) passed.
Checks ran one at a time with `VITEST_MAX_WORKERS=2` and
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`. No git, browser/DOM tests, perf/UAT,
installs, dependencies or shared/protected documents changed.

Close-out: ready for independent review; browser acceptance remains integrator-owned.
Requests: rerun the soak, confirm gameplay pressLog has no shell/console actions,
and use pressLayout plus pointerdown rejection reasons to diagnose any remaining
grid acknowledgement failure. The old sample needs a missing pick/phase snapshot
for a definitive rule-versus-product disposition.

## Round 16 — duration, cycle diagnostics and answer:3 audit

PERF-030 / NFR-REL: all-games continuation now requires warm-up plus at least one
measured cycle AND duration expiry, and only stops on a complete cycle boundary
at the picker. Every subsequent cycle still takes its own forced-GC boundary
sample. D-390 baseline/end growth is unchanged. Short KAKI_SOAK_MIN runs retain
the minimum two cycles; a 30-minute run no longer stops merely because those two
cycles finished. The existing duration clock uses measured time for >=30 minutes
and session time for shorter diagnostic runs.

perf.json and PERF.md now include the full picker heap series and least-squares
slopes in bytes/cycle and bytes/minute. Host HeapProfiler snapshots run after
forced GC at baseline and every measured cycle end. Each snapshot request has a
named 20-second timeout and a 64 MiB character cap; the named aggregation step
has the existing 5-second timeout and bounded input. Full snapshots are discarded,
never written. Summary names are capped at 10,000; non-instance types are grouped
by V8 node type to avoid exporting string contents or code names. Object, closure
and native nodes retain their names. Evidence retains counts/self bytes per name
per boundary and top 30 baseline-to-last growth rows. Self size is diagnostic,
not retained size or a proof of a leak. A cap/timeout fails the scenario visibly.

answer:3: see `uat/evidence/X-08-soak/round16/answer3-audit.md` and its compact JSON
extract. Both are real four-answer questions, with index 3 enabled and player
unanswered in the saved layout. Host replacement layout/private revisions were
sent around the press, but reached the phone about 110 ms later. The supported
cause is the product's stale-layout revision race: session-links.control silently
rejects mismatched viewRev/wire rev before the platform/Rabakz input step. This is
a product fault: a still-visible enabled control can do nothing. Historical
artifacts lack outgoing action payloads and replacement layout bodies, so the
exact guard and whether the question was closing cannot be proven. Rabakz's
250 ms correct-answer tie window can close long before the timer expires. No
harness exclusion or retry was added; null application continues to fail.

Validation: 32 targeted non-DOM soak tests passed. `pnpm exec tsc -b` passed.
`pnpm exec tsc -b tsconfig.build.json` failed in untouched files: Wok Kaki
host/text.ts (number vs 21|34), web host.ts (optional boolean), game-setup.test.ts
(schema cast), Wok Kaki screen.test.ts (Assets cast), station-art.test.ts (state
layer typing). These are outside X-08; none were edited. Changed-file ESLint and
design lint results are recorded below. Checks ran separately with
VITEST_MAX_WORKERS=2 PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false. No git, DOM/browser
tests, perf/UAT, installs, network, dependency or protected/shared tracker changes.

Close-out: implementation ready for independent review; no runtime acceptance
claimed. Requests: integrator run a full 30-minute all-games session, inspect each
picker boundary and constructor summary, and route the product revision-race
fault to the web/platform owner. Build type-check errors need owner fixes.

Final changed-file ESLint passed with zero warnings; design lint passed (734
files). The snapshot parser test also checks that string contents collapse into
`(string)` while an object's constructor name and self size remain available.

## Round 17 — host refusal receipts (PERF-030, NFR-REL)

Added DEV-only `__kakiSoakTapReceipt` beside the existing soak hooks. The wire
bridge reports `superseded`; an optional platform session diagnostics callback
reports session supersession and the driver's exact `rejectAction` reason or
`duplicate-in-one-step`. The web adapter supplies the callback only in DEV.
Platform diagnostics contain no browser globals, clock reads or game-specific
rules. Receipts include the authenticated connection, seat, control, value and
host epoch; the armed press matches seat/control/value and a receipt after its
host arm timestamp, and retains the connection in evidence.

The scenario retains sent presses even when observation times out at a phase
boundary or the phone reports a rule rejection. Only host evidence classifies a
refusal. Explicit supersession, missing controls/options/cells/cards and disabled
targets excuse refusal; duplicates and unrecognised reasons still fail. A press
without application or refusal remains lost and fails. Continuous controls still
require application and release acknowledgement. No timing budget was loosened.
`perf.json` retains each refusal and aggregates applied/refused/lost counts plus
all refusal reasons; PERF.md includes the same aggregate and reason counts.

Validation: five targeted non-DOM files, 125 tests passed; both requested tsc
builds passed. Changed-file ESLint passed after fixing its two findings; design
lint passed (736 files). No git, browser/DOM tests, perf or UAT commands ran.

Close-out: ready for independent review; browser runtime acceptance remains with
the integrator. Requests: run the all-games soak and inspect every lost press and
refusal reason, including a closed-question race and an unchanged late tap.

## Round 18 — layout-safe choice and interrupted observations (PERF-030, NFR-REL)

Replaced eligible-count/nth locator selection with a single page task selecting
and retaining the actual eligible node. The existing pre-dispatch probe checks
that retained node's geometry, connection, eligibility and controller state.
Stale/disabled choices retry from the current layout, bounded to four attempts
per phone per gameplay sweep; ongoing churn yields to the next sweep. No retry
path follows dispatch. Pre-dispatch target probe failures no longer crash when
play continues. Other failures still reach the scenario crash assessment.

Observations remain interrupted until timestamp and host receipt collection
completes. Failure cleanup preserves any available application/refusal receipt
before clearing the host arm. Outcome aggregation gives those receipts priority,
then counts interrupted separately from lost. Completed observation timeouts
remain lost; interrupted samples do not remove scenario crashes or relax the
stuck-input assessment. PERF.md and perf.json use the existing common aggregate,
which now includes interrupted. D-390 and round 16 cycle sampling are unchanged:
normal duration expiry finishes the current three-game cycle, recording each
measured picker boundary and its heap diagnostics.

The supplied run does NOT confirm the suggested interrupted press. The only
unmatched record is phone 5, sample index 177, Rabakz answer:2. It has populated
phone/host press/release times, press layout/state and clearedMs, which are copied
after observation completes. Thus it predates the subsequent count/nth selection
crash and remains lost on available evidence. Compact extract and conclusion:
`uat/evidence/X-08-soak/round18/press-audit.json`. No historical run was rewritten.

Validation: 35 targeted non-DOM soak tests passed, including stale-choice retries,
bounded churn, dispatch error propagation and interrupted/receipt precedence.
Both requested tsc builds passed; changed-file ESLint passed with zero warnings;
design lint passed (736 files). Checks ran individually with the requested env.
No git, browser/DOM tests, perf/UAT, network or dependency changes.

Close-out: ready for independent review; no new browser acceptance claimed.
Requests: integrator run the crash-free 30-minute soak, inspect complete-cycle
heap series, and investigate the remaining answer:2 without treating it as a
crash-interrupted observation.

## Round 19 — phone-to-host press receipts (PERF-030, NFR-REL)

Added optional DEV-only `__kakiSoakPressReceipt` observers at pointerdown,
controller output, phone state/value rejection, peer send attempt/success/failure,
and every `session-links.control()` early return. Send records retain the action
(including wire rev and viewRev), actual reliable-channel readyState and
bufferedAmount. Transport reasons distinguish wrong role, closed peer, channel
not open, backpressure, validation rejection and a thrown send; exceptions retain
their original behaviour. Host reasons distinguish no receiver, unknown player,
disconnected player, invalid message, non-action message, missing layout, invalid
data/value and supersession. A host-forward receipt marks successful exit from
this bridge. Observers and receipt clocks are guarded by import.meta.env.DEV;
package-local type assertions supply the DEV shape without dependencies or
changes to shared contracts. Production retains the original channel-send path.

The soak installs capped 256-record buffers on each phone and the host, clears
those buffers immediately before each scripted press, calibrates both receipt
clocks, and writes `inputs[phone][sample].pressPath` with matched receipts,
`stoppedAt` and `failed`. Matching uses the press window, seat when known,
control/value, target and layout revision. A specific transport drop takes
precedence over the caller's generic send-failed receipt. No application plus
phone-sent alone means transport-or-host-entry; host-forward without application
means after-host-forward; no phone receipt means before-phone-handler. These are
bounded locations, not claims that a network packet was delivered. Interrupted
cleanup retains raw phone/host receipts and offsets for investigation. Existing
application/refusal hooks still cover the session and game after forwarding.
Disconnected-player and invalid-message drops are failures; no new drop is
excused by correlation or removed from stuck-input assessment.

Source audit, without a new run: options Target.onPress calls output('choose')
immediately on pointerdown, via Part's current layout revision, then
phone.controllerInput checks its state and calls peer.sendPhone. No
acknowledgement-animation hold gates this path, and pointerup after a layout swap
cannot cancel an already emitted choice. Selection ghosts are inert and set
pointer-events:none.

Product fault found, deliberately **not fixed**: Target's bindControlEvents
feeds buttonRouter.route. If a previous pointer still owns the same target,
route records a new pointer owner but suppresses callbacks.onPress while held
is true. A second press on a plain, visible option can therefore produce no
choose and no send. The same pointer ID re-entering without a release also
returns at old === id. Plain/selected layout updates do not clear that router.
Receipts now expose target-already-held / pointer-already-held. Normal stationary
pointer movement is not labelled as a duplicate attempt. This source path is
confirmed; its role in the historical loss is **not established**.

Historical per-press report: phone 5, sample 177, Rabakz answer:2, revision 56
remains lost and failing. Its exact stop is unknown because round 18 lacks these
receipts. `uat/evidence/X-08-soak/round19/press-path-audit.json` records that
limitation and the source audit; no historical run was rewritten and no runtime
acceptance is claimed.

The phone also reports menu-took-over if an option's choose reaches
controllerInput after a menu transition. A non-DOM test covers that previously
silent return. This is transition evidence, not proof about the historical
press's phone state.

Validation: seven targeted non-DOM files passed (279 distinct tests after the
new cases). Targeted reruns followed diagnostic changes and corrected one test
expectation: an absent channel reports bufferedAmount:null, not zero. Both
requested type-checks passed on the final source. Changed-file ESLint passed
with zero warnings after correcting type annotations and avoiding false duplicate
receipts on stationary movement. Design lint passed (736 files). Checks ran
individually with VITEST_MAX_WORKERS=2 and
PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false. No git, DOM/browser tests, perf/UAT,
network, installation or dependency changes.

Close-out: implementation and source audit ready for independent review. The
held-pointer product fault remains unfixed as requested. Historical phone 5
answer:2 remains an unexplained failure, not an accepted refusal.
Requests: integrator run the DEV soak on the quiet machine and inspect each
unapplied sample's pressPath; retain interruptedPressReceipts on scenario errors.
Use the exact drop reason when present; otherwise investigate the bounded gap
reported by stoppedAt. Runtime evidence is required to assign the historical
fault to a particular stage or confirm a new run passes.

## Round 10 request — soak30d-1122 harness repairs (2026-11-22)

PERF-030, NFR-REL; supersedes the snapshot/cycle-count behaviour described in
round 16. The first complete installed-games cycle is warm-up only. Its gameplay
samples are cleared before the forced-GC picker reading that starts measured
time. The pure `cycleHeapBoundary` helper labels only the picker after completed
warm-up as baseline, and later complete-cycle pickers as cycle-end. The harness
passes the actual completed-cycle count, clears warm-up phone-heap samples too,
and compares the baseline with the last later cycle-end, ignoring timer samples
for growth. Warm-up gameplay never supplies a baseline reading.

All-games continuation now requires two measured complete cycles plus duration
expiry, stopping at the picker. Short runs remain diagnostic: assessment also
requires 30 measured minutes, eight phones, complete game coverage, the existing
sample-gap rule, no crash/error/disconnect and no stuck input. Heap growth must
still be strictly below 10%; no performance threshold was loosened.

Host snapshots no longer run at baseline or cycle boundaries. At finalisation,
after the last measurement and transport/input checks, one raw V8 snapshot is
streamed directly to `host-final.heapsnapshot` in the run evidence folder. Chunks
are never accumulated in memory. The 256 MiB disk-output cap is diagnostic only:
exceeding it leaves an explicitly incomplete file and a note. Snapshot timeout,
file errors and diagnostic CDP detach errors likewise add notes, not crashes.
Measurement observers stop before the diagnostic so snapshot-induced events do
not become PERF-030 failures. Constructor analysis is offline; the harness no
longer produces constructor-growth comparisons from per-boundary snapshots.

Validation: the two targeted non-DOM files passed (54 tests); the soak test passed
again after fixture corrections (36 tests). Changed-file ESLint and design lint
passed, as did `pnpm exec tsc -b` and `pnpm exec tsc -b tsconfig.build.json`.
Verification details are retained in
`uat/evidence/X-08-soak/round10-repairs/CHECKS.md`. No git writes, DOM tests, perf/UAT runs, installs,
network access, dependency changes or edits to historical run evidence.

Close-out: harness repairs ready for independent review after local checks;
PERF-030 runtime acceptance remains pending. The original soak30d failure is not
reassessed or rewritten.

Requests: integrator rerun the 30-minute eight-phone all-games soak on a quiet
machine; inspect the post-warm-up picker series and final snapshot notes. Analyse
the raw snapshot offline if heap growth still fails.

## Round 20 — bounded observers and differential heap diagnostics (2026-11-22)

Requirements: **PERF-030, NFR-REL**. Read the complete C-76 diagnosis before
implementation. This section supersedes earlier final-only snapshot and raw
in-evidence reporting descriptions. No product input/router fix was made.
PERF-030 remains failing on soak30f; no thresholds or samples were adjusted.

The browser frame observer drains once per second through serialised Node
requests. Each drain takes pending PerformanceObserver records, exports all four
arrays (frame durations, slow-frame entries, long-task durations and long-task
entries), and splices the page arrays empty. Node retains every batch in order;
final assessment still receives the concatenated original durations and uses the
unchanged percentile/budget functions. Visibility is cumulative. Before every
forced-GC heap reading, the soak awaits pending drains, a page task checkpoint
and a final takeRecords/drain. The observer continues sampling across boundaries;
no measurement interval is removed. Boundary-labelled frame and long-task
summaries are retained in perf.json, alongside heap cycle statistics. The
baseline frame segment includes setup/warm-up; later cycle-end segments span
successive picker boundaries. Snapshot work stays in the measured frame stream.

Stop cancels the queued rAF, flushes pending records, disconnects the observer,
removes the visibility listener and deletes both global drain/stop closures.
Node cancels its timer and releases the collector. Peer inspection now stores
WeakRefs rather than strong RTCPeerConnection references. Teardown empties that
array, restores the original constructor and deletes the peer globals. Existing
live peers are neither closed nor altered by inspection. Unexpected scenario
errors also clean up the observer and peer instrumentation.

### What moved out of the evidence budget

For soak reports, a unique directory under os.tmpdir() contains **raw.json.gz**,
a lossless JSON object with `raw` (all frame durations, slow frames, long-task
durations and entries) and `soak` (the complete original observation object).
No rounding, filtering, subtraction or sample discarding occurs. PERF.md records
the absolute path. perf.json replaces `raw` with summary statistics, a frame
histogram (integer-millisecond bins), counts, per-boundary summaries and the
sidecar path. It replaces these large soak arrays with sidecar/key/count
references: **inputs, views, pressLog, phoneReceipts, hostReceipts and
interruptedPressReceipts**, when present. All assessments execute on the full
original data before serialisation. Heap/phone-heap series, cycle statistics,
input outcome counts, input latency diagnostics, view timing diagnostics and
other small metadata remain in perf.json. Sidecar `soak.inputs` and `soak.views`
are the original arrays for offline reassessment; consumers must follow these
references instead of treating them as arrays inside perf.json.

Raw frames alone accounted for only about 3.3 MB of the historical JSON; inputs,
press logs and receipts made that suggested change alone insufficient. The
read-only archive proof in `uat/evidence/X-08-soak/round20/archive-proof.json`
round-trips every archived value exactly and projects the historical 32,767,394
byte perf.json to 133,531 bytes before new histograms/summaries. The proof gzip is
1,081,029 bytes outside evidence. This is a serialisation projection, not a new
soak or a guarantee about arbitrary run lengths. Preserve/copy tmpdir sidecars
before temporary-file cleanup when handing evidence to another machine.

### Heap snapshots and debug differential

On the first measured complete-cycle end and the final measured complete-cycle
end, the soak streams a host V8 snapshot directly to unique
`kaki-soak-first-measured-cycle-<timestamp>.heapsnapshot` and
`kaki-soak-last-measured-cycle-<timestamp>.heapsnapshot` files in os.tmpdir().
Both absolute paths and completion/incomplete diagnostics appear in PERF.md via
diagnosticNotes. These are captured after the forced-GC boundary reading,
regardless of heap growth; the existing diagnostic disk cap remains 256 MiB.
No snapshot chunks are accumulated in Node. An interrupted run might have no
last-cycle snapshot; diagnostic failures are recorded explicitly. Snapshots add
observer overhead and may affect subsequent scheduling; they do not excuse any
budget failure. The requested early snapshot is the first **measured cycle end**,
not the post-warm-up baseline, so its diff excludes growth during that first
measured cycle.

Offline, run:

```sh
node --max-old-space-size=4096 tools/perf/heap-diff.mjs FIRST.heapsnapshot LAST.heapsnapshot
```

The script decodes metadata-defined node fields, groups type/name pairs and
prints separate top-30 tables for count growth and self-byte growth. All node
types are included so native DOM, arrays and object constructors can be compared.
Self size is not retained size; it makes no dominator or leak attribution claim.
A synthetic non-DOM fixture tests reordered metadata and added/removed objects.

For the integrator's otherwise identical development soak command, optionally
prefix **KAKI_SOAK_PREACT_DEBUG=off**. The development server inherits this env
through tools/uat/runner.ts; apps/web/vite.config.ts passes
`devToolsEnabled: false` to the installed @preact/preset-vite 2.10.6. Its
`dist/esm/devtools.mjs` explicitly disables injection hooks with that option.
Default is unchanged (empty options). Build mode, import.meta.env.DEV, soak
receipts/session hooks and Prefresh remain enabled. PERF.md explicitly records
`off` or `default (enabled in development)` with build mode separately. This is
an A/B diagnostic for C-76's Preact debug owner-history path, not a budget change
or a production acceptance result. No change to D-385 or any shared decision was
made. An independent fresh server/run is required for each mode.

### Five lost soak30f inputs

`uat/evidence/X-08-soak/round20/lost-inputs.json` preserves each complete lost
observation, including layout and pressPath, with the source file SHA-256.
Phone numbers are one-based; sample indices below are zero-based.

| Phone / sample | Rabakz target / layout revision | Last observed stage / location |
|---|---|---|
| 5 / 629 | answer:2 / 370 | phone-output, send-attempt and phone-sent, open channel; no matched host-forward: transport-or-host-entry |
| 5 / 631 | answer:1 / 378 | empty controls, outside game layout; no press receipt: before-phone-handler |
| 6 / 890 | answer:1 / 545 | phone-output, send-attempt and phone-sent, open channel; no matched host-forward: transport-or-host-entry |
| 7 / 220 | answer:3 / 200 | phone-output, send-attempt and phone-sent, open channel; no matched host-forward: transport-or-host-entry |
| 8 / 431 | answer:1 / 319 | empty controls, outside game layout; no press receipt: before-phone-handler |

The three sent presses all had plain eligible options. Their receipts establish
that output passed the pointer router; they cannot be assigned to round 19's
suppressed-onPress fault. A phone-sent receipt is not proof of host delivery.
The two empty-layout observations localise the failure before the phone handler;
the evidence does not identify the exact transition interleaving. None has a
target-already-held or pointer-already-held receipt. All five remain lost and
failing; cleared release observations do not turn them into successful presses.
These are the narrowest supported death locations, not invented exact causes.

The separate round 19 product fault remains an integrator app-issue request:
for discrete option choices, allow a fresh pointerdown to emit exactly one
choose even while another pointer owns that same option. Preserve correct
ownership/release handling and avoid changing held-button semantics globally.
A minimal unit regression should press option A with pointer 1, then press A
with pointer 2 before pointer 1 releases, and assert two choose callbacks;
release/cancel each pointer and assert no stuck state or duplicate choices.
Also cover a duplicate down for the same active pointer and ordinary held-button
routing. No evidence here demonstrates this fault caused any of the five losses.

### Close-out and Requests

The implementation is ready for independent review after the checks recorded in
`uat/evidence/X-08-soak/round20/CHECKS.md`. No git commands, DOM/browser tests,
perf/UAT commands, installs, network, dependencies, shared trackers or budget
changes. No commit per the explicit brief. C-76's full heap slope remains
unresolved; neither debug mode nor the bounded harness is claimed to pass.

Integrator: run the 30-minute eight-phone all-games development soak on the quiet
machine in the default mode, then a separate fresh-server debug-off diagnostic
with identical settings. Inspect all five-class input outcomes independently of
heap growth, preserve both tmpdir snapshots and the gzip sidecar, and run the
offline constructor diff. Confirm evidence stays below --max-mb 12. The original
PERF-030 growth/input thresholds still gate acceptance; production performance
gates remain separate.

## Round 21 merge

Requirements: CTRL-001, PLAT-030, PERF-030. Resolved the in-progress main merge
without running git or committing. Read the integrator's D-417–D-421 and C-80
host tap entry slice first. Main's C-79/C-81/C-80 behaviour is retained; C-82
and C-83 arrive outside these conflict hunks and were left intact.

| Conflict | Resolution |
| --- | --- |
| `apps/web/src/session-adapter.ts` | Kept C-81's round hand-off buffer wrapper, held state/sequence history and edge discard, alongside X-08's development tap outcome observer. Kept C-80's runner disposal and initial-registration boundary. Observer exceptions are contained. |
| `apps/web/src/session-adapter.test.ts` | Kept both X-08 observer regressions and C-81's one-/three-player Choose hand-off regression as separate tests. |
| `apps/web/src/session-links.ts` | Used C-80's guarded named entry refusals. Retained X-08's superseded counter/outcome observer and the informative non-action diagnostic. Kept exactly one guarded host-forward receipt, including the original message, connection and seat. |
| `packages/controller-kit/src/button-input.ts` | Kept C-79's discrete second-pointer press. The held-target drop diagnostic applies only when held semantics actually suppress the press. Repeated down remains a fresh tap; the existing reset diagnostic remains. |
| `packages/netcode/src/peer.ts` | Used main's optional-performance receipt clock fallback. Preserved the aggregate pre-decode 240/60, non-action 200/40 and action 40/20 buckets and named refusal paths. Retained X-08's send-attempt, phone-sent and channel-state diagnostics. |
| `packages/netcode/src/netcode.test.ts` | Kept X-08's failed-send channel-state test and both C-80 named-refusal/bounded-bucket tests as separate tests. |
| `packages/platform/src/game/drive.ts` | Kept C-80's named game-filter receipt and weak-key refusal deduplication, plus X-08's raw-reason tap outcome callback. Contained outcome observer exceptions; first-tap-per-step filtering is unchanged. |
| `packages/platform/src/session/index.ts` | Kept C-80's enqueue tracking, named lifecycle/refusal reasons and receive-error cleanup. Retained X-08's superseded outcome callback/counter, with observer exceptions contained. |

The two existing observer streams serve different consumers: the press trace
records one named refusal/forward event, while the tap outcome callback classifies
an armed soak input as refused. Neither stream receives duplicate calls from the
merged hunks. Their existing message/control/value/seat/time fields remain;
C-80's `session-superseded` and `game-filter:<reason>` names stay in the press
trace while the outcome callback retains the raw reasons its classifier reads.
View-channel revision translation and strict shell fencing remain unchanged.

Validation evidence: `uat/evidence/X-08-soak/round21/`. Thirteen scoped non-DOM
files cover 246 distinct passing tests, including session adapter/links, button
routing/wiring, peer, drive/session, host tap entry, view channel and the soak,
browser and action-timing perf tools. The initial run exposed the missing
X-08 `not-action` diagnostic; restoring it passed all 24 session-links tests.
After the final observer guards, all 84 tests in the three affected files passed.
Every Vitest invocation used `VITEST_MAX_WORKERS=2` and
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`.

Both `tsc -b tsconfig.build.json` and `tsc -b` passed after the final edits.
ESLint on all eight resolved files passed with zero warnings; design lint passed.
The soak module loads successfully with `node --import ./tools/perf/hooks.mjs`
(the initial plain Node attempt could not resolve the repository's TypeScript
sources behind `.js` imports). Repository text scanning found no remaining merge
markers; historical long equals-only evidence dividers are not merge markers.
No DOM tests, UAT/perf execution, installs, network or git commands were run.

### Close-out and Requests

Ready for integrator review and commit. This round verifies conflict resolution;
it supplies no new browser soak or production performance acceptance evidence.

## Round 22 — reject stale gameplay targets at dispatch

Requirement: PERF-030. The supplied soak30j-1122 result passed the heap gate
(30.25 → 31.13 MB, 2.9%) but recorded five Rabakz answer losses after the phone
layout had already closed. This round changes the driver, not the application or
the acceptance budget.

The phone's trusted pointerdown capture handler now checks the actual target
against the current gameplay layout, visibility, enabled state, active controller
and retained selected node. The check and cancellation happen synchronously in
the same dispatch task, before the phone handler; the layout revision is recorded
there. This closes the gap between the earlier geometry probe and trusted input.
A rejected attempt is cancelled before gameplay handling and removed from the
provisional input observations, then counted in `inputsSkippedAtPhaseEnd` with
phone, step, control, target, dispatch revision and reason. Pointer release and
thumb disposal still run. This existing counter now also covers layouts closing
within the playing phase.

A valid target remains in `inputs`, including when its host receipt never
arrives. Missing dispatch evidence also remains a failing observation. No
post-dispatch phase change, layout revision change or absent receipt excuses a
valid press; PERF-030's deadlines and host receipt rules are unchanged.

Validation:

- `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false VITEST_MAX_WORKERS=2 pnpm exec vitest run tools/perf/soak.test.ts`: 38 tests passed. Added empty-layout skip/not-lost and present-enabled/no-receipt lost/failing cases, plus unavailable-target checks.
- `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false pnpm exec tsc -b`: passed.
- `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false pnpm exec tsc -b tsconfig.build.json`: passed.
- ESLint on the three changed source/test files, zero warnings: passed.
- `node tools/lint_design.mjs`: passed (759 files).

Initial type-check/lint runs found the skip counter's narrow annotation and
untyped Reflect reads; those were corrected before the final passing checks.

### Close-out and Requests

Ready for independent review. No git commands, commits, DOM tests, UAT/perf
commands, installs, network or dependency changes. The supplied soak result has
not been rewritten or reclassified. Integrator: run the next authorised soak and
inspect skipped dispatch revisions/reasons alongside host input outcomes. This
round supplies targeted regression evidence, not a new 30-minute acceptance run.

## Round 23 — releases after Wok Kaki round completion

Requirement: PERF-030. Investigated `uat/evidence/X-08-soak/soak30k-1122/perf.json`,
its supplied failures extract and the gzip raw sidecar
`/var/folders/s8/3bp_3qqd6zl1x5v3d1g8nzgr0000gp/T/kaki-soak-frames-YU9hPm/raw.json.gz`
(`soak.inputs`, `timeline`, `pressLog`, `phoneReceipts`, `clocks`). All three
uncleared inputs were applied before Results and released after the host entered
Results. Phone numbers below are one-based (the extract uses zero-based indices).

| Phone/control | Press epoch ms | Applied epoch ms | Release epoch ms | Host Results timeline elapsed ms | Pointerup log elapsed ms |
|---|---:|---:|---:|---:|---:|
| 3 / move | 1795328101900.720 | 1795328101940.502 | 1795328102024.020 | 716651.702 | 716698.929 |
| 3 / move | 1795329628067.334 | 1795329628103.882 | 1795329628187.534 | 2242786.402 | 2242862.062 |
| 6 / cross | 1795328595871.501 | 1795328595889.366 | 1795328595972.401 | 1210604.002 | 1210647.535 |

The respective pointerdown logs are 716574.207, 2242740.652 and 1210545.700 ms.
Thus Results precedes the pointerup log by 47.228, 75.660 and 43.534 ms.
The two stick pointerups target `pointer`, consistent with their gameplay nodes
having disappeared. The corresponding phone Results history epochs are
1795328101978.2, 1795329628107.4 and 1795328595997.7 ms (raw phone clocks).
The cross phone receives Results later than its release, but the host has already
ended the round. The calibrated input uncertainty is 2 ms on all three samples;
these host ordering gaps exceed that uncertainty. The final clock estimates are
not substituted for the per-input calibrated timestamps.

Cause: the soak only records `clearedMs` from a subsequent host `step` containing
a neutral input frame. `apps/web/src/session-adapter.ts` emits `complete` on
Results and stops frames. There is no subsequent gameplay clear observation for
these releases. Cross clearance uses the same frame observer as the sticks; it
does not depend on a cooking state change. This evidence does not establish a
held input stuck on a running host.

The driver now timestamps the authoritative host `complete` event on the armed
input. It classifies a missing clear as `inputsSkippedAtPhaseEnd` only when that
completion falls between press and trusted release and the press already has a
timely host application. Skip evidence retains the input timings, completion
epoch, dispatch revision, target and reason; it never invents a clear timestamp.
Completion after release, missing/late application, missing completion evidence
and host refusals remain under the existing assessment. The observation wait may
finish on completion; classification still uses the trusted release timestamp,
not the later Playwright host-release marker. No current-phase timeout exemption
was added, so a release stuck during play remains failing even if Results arrives
later.

### App faults found

No additional Wok Kaki app fault is demonstrated by these three samples. The 12
Rabakz `superseded` observations belong to C-93 as supplied in the brief. Their
counting, receipts and existing assessment behaviour are unchanged. The original
soak30k evidence and verdict have not been rewritten.

### Close-out and Requests

Targeted soak tests: 43 passed, including three round-end timing regressions,
missing/late press receipts, no completion evidence, completion after release,
and refusal preservation. Both TypeScript builds, ESLint on changed source/test
files and design lint were requested for this round; final results recorded below.
No git, DOM tests, UAT/perf runs, installs, network or dependency changes.
Integrator: review and run the next authorised soak; this is a measurement fix,
not new browser acceptance evidence.

Final validation: `VITEST_MAX_WORKERS=2 PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false pnpm exec vitest run tools/perf/soak.test.ts`
passed (43 tests); `pnpm exec tsc -b` and `pnpm exec tsc -b tsconfig.build.json`
both passed; ESLint on `tools/perf/soak.ts`, `tools/perf/soak.test.ts` and
`uat/perf/X-08-soak.mjs` passed; `node tools/lint_design.mjs` passed (759 files).
Initial validation exposed missing test receipt metadata and the skip evidence's
optional timestamp annotation; both were corrected before the passing checks.

## Round 24 — soak30l unexpected phone page close (PERF-030)

Investigated the original `soak30l-1122/perf.json`, `PERF.md`, `run.json` and
`/var/folders/s8/3bp_3qqd6zl1x5v3d1g8nzgr0000gp/T/kaki-soak-frames-U1zjG3/raw.json.gz`.
A small reproducible evidence extract is saved at
`uat/evidence/X-08-soak/round24-analysis/phone8-close.json`.

Classification under the supplied rule 12 / D-437: **unexpected page close,
initiating cause unresolved**. The scenario already registered separate Playwright
`crash` and `close` listeners before play. It recorded `phone 8: closed` and no
`phone 8: renderer crash`. This is not evidence of a renderer crash reported as a
close; absence of a crash event or macOS crash report also cannot prove that no
browser/renderer fault occurred. Flat phone heaps and the supplied machine
contention observation do not establish the cause. Keep the original failure.

The five entries are one initial lifecycle failure and subsequent errors:
phone 8 closed; the next page evaluation failed; the host reported a phone
transport disconnect; final view and heap collection could no longer evaluate
that page. These are not five independently demonstrated app crashes.

### Placement against timeline and pressLog

All following elapsed times use the scenario-start clock, not the measured clock
which begins after warm-up. The final measured elapsed time is 1067679.594 ms.
The original close listener did not timestamp its event, so its exact ordering
against individual pointer events cannot be reconstructed.

| Observation | Scenario elapsed ms |
|---|---:|
| Wok Kaki enters play | 1527276.908 |
| Cook picker hidden, final host timeline entry (still play) | 1527592.408 |
| Phone 8 Square pointerdown, revision 351 | 1567942.974 |
| Phone 8 Square pointerup | 1568034.876 |
| Phone 7 Move pointerup, final press log entry | 1569195.534 |

Phone 8's final Square input was applied at epoch 1795335194883.311 ms and
cleared at 1795335194967.411 ms (press 1795335194867.005 ms, release
1795335194959.105 ms, uncertainty 2 ms). No input from that press was lost or
left held. The drive then processed phones 1–7 and encountered the closed page
around its next phone 8 evaluation, consistent with the supplied ~1569 s event.
There is no Results/picker/rejoin transition recorded at this point. Last saved
phone 8 receipt history remains `playing`, layout revision 351. The receipt
history was sampled before the failure; it cannot exclude an unsampled later
state change. Last two phone 8 heap reads were 12643157 and 12558381 bytes.

### Drive and app path audit

`X-08-soak.mjs` has no page/context/browser close, reload, rejoin or reset path.
Its gameplay selection is limited to current layout controls and sticks, plus
explicit dismissal of the motion prompt's “Not now” button. It does not select
Leave, removal, Reload or Join again. Its bounded operations only reject and
clear their timers. `tools/perf/browser.ts` navigates the host before running the
scenario; it does not close phone pages. The separate controller-startup tool's
context closure is not part of this scenario.

`tools/uat/harness.ts` creates an isolated context for each phone. Its evaluation
and step deadlines reject without closing a page. The frame-strip context close
belongs to a newly created image-compositing page, not a phone; this scenario
does not request frame strips. `tools/uat/runner.ts` closes browsers on abort or
at final cleanup. The CLI gives this soak a 60-minute overall timeout. This run
instead saved “Performance budget exceeded” after the scenario completed its
failure handling; there is no recorded timeout, abort, server exit or interruption
reason. Final cleanup cannot account for an event recorded while the scenario
was still watching. No active driver closure has been demonstrated.

The app's Leave/rejoin/remove paths operate on session state and transports:
`packages/platform/src/reconnect/phone.ts` sends `leave` and publishes terminal
`left`; removal sends a refusal and closes the peer in `host-room.ts`. These do
not close a browser page. `phone-route.tsx` explicitly reloads only on its Reload
button, outside the driver's gameplay selector. A source search found no
`window.close`, `self.close` or `globalThis.close` in app/package production code.
A seat departure is therefore not interchangeable with the recorded Playwright
page close.

### Diagnostic change

Extracted lifecycle observation into tested `watchSoakPage` in `tools/perf/soak.ts`
and wired it into the scenario. `soak.lifecycle` now preserves distinct
`renderer-crash`, `page-close`, `context-close`, `browser-disconnected` and
main-frame `navigation` records, with scenario elapsed time, game and drive step.
Failures also include this record in `soak.crashes`. Each page observes its own
context's browser, including the separate phone browser (previously only the
host browser's disconnect was explicitly watched). Navigation is diagnostic;
crash, close, context loss and browser disconnect all fail the existing gate.
Listeners detach before normal runner cleanup. No crash/close is guessed from
an evaluation error, and no failure or input threshold is weakened. These events
identify which lifecycle signals arrive; they cannot by themselves identify who
closed a target when the browser supplies no initiating reason.

### App faults found

No app fault established by this event. The unexpected phone page close remains
an unresolved PERF-030 failure, not a measurement exemption. There is insufficient
evidence to attribute it to a renderer crash, app seat removal or drive closure.
The existing crash/close distinction was already correct; the change adds the
missing timing, context and phone-browser evidence for the next run.

### Close-out and Requests

49 targeted soak tests passed, including distinct page crash/close, context close,
phone-browser disconnect, crash then close, navigation and listener cleanup.
Both `pnpm exec tsc -b` and `pnpm exec tsc -b tsconfig.build.json` passed. ESLint
on the three changed source/test files passed; design lint passed (762 files).
Vitest used `VITEST_MAX_WORKERS=2 PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`.
No UAT/perf run, DOM test, git command, dependency or shared-tracker change.
Integrator: review the diagnostic change and inspect lifecycle evidence on the
next authorised soak. Original soak30l evidence and failing verdict are unchanged.


## Round 25 — soak30m superseded classification (PERF-030, NFR-REL)

D-437 investigation of `soak30m-1122/perf.json`, `PERF.md`, `REPORT.md` and
`/var/folders/s8/3bp_3qqd6zl1x5v3d1g8nzgr0000gp/T/kaki-soak-frames-jShwGK/raw.json.gz`.
The run at supplied HEAD `348c8d4d` completed the full measured ~34 minutes,
four measured cycles and twelve measured games. Heap was 30.31 → 31.22 MB;
7040 inputs were applied and cleared, zero lost and nine refused `superseded`.
PERF-030 remains failing on those nine refusals. No scenario, tool or app code
has changed; there is no new phase-end exemption or altered historical verdict.

### App faults found

**All nine are category (b): enabled Rabakz answers on the phone's dispatch
layout refused by the app.** In every case `pressState.reason` is null,
`pressLayout` contains the chosen option with state `plain`, and `phone-output`
and `phone-sent` carry that same layout revision. The host's
`sessionLinks().control()` in `apps/web/src/session-links.ts:98–117` sees
`previousWire` equal to that press revision, `currentWire` one higher,
`currentLayout.controls: []`, `viewKnown: true`, and `sendingView: null`.
The C-93 `unchangedTap` check cannot admit an answer absent from the current
layout; `continuous` and `cosmetic` require `!old`, whereas these presses match
the retained previous layout. Each ends at `host-drop:superseded`, with no
applied receipt. This identifies the refusal path, not the exact host operation
which first removed the control.

| Seat | Pointerdown scenario ms | Part/control | Phone wire → host current wire | Phone view / translated session view → host current view | Press / release calibrated epoch ms | Replacement layout observed after press ms |
|---|---:|---|---|---|---|---:|
| 6 | 1451467.828 | answer:3 | 307 → 308 | 405 / 319 → 320 | 1795340123583.500 / 1795340123702.400 | 103.946 |
| 7 | 1465083.524 | answer:1 | 334 → 335 | 413 / 327 → 328 | 1795340137200.120 / 1795340137317.420 | 108.836 |
| 8 | 1502836.046 | answer:1 | 315 → 316 | 423 / 337 → 338 | 1795340174950.730 / 1795340175069.330 | 105.999 |
| 6 | 1511709.368 | answer:2 | 338 → 339 | 428 / 342 → 343 | 1795340183832.950 / 1795340183950.550 | 100.997 |
| 6 | 1956786.690 | answer:3 | 422 → 423 | 552 / 434 → 435 | 1795340628899.448 / 1795340629017.648 | 105.999 |
| 4 | 1975032.245 | answer:2 | 393 → 394 | 562 / 444 → 445 | 1795340647149.192 / 1795340647267.992 | 106.764 |
| 8 | 2477046.310 | answer:0 | 495 → 496 | 701 / 551 → 552 | 1795341149167.473 / 1795341149284.173 | 105.256 |
| 3 | 2481663.203 | answer:0 | 555 → 556 | 709 / 559 → 560 | 1795341153780.871 / 1795341153901.071 | 102.736 |
| 7 | 2486330.558 | answer:2 | 541 → 542 | 707 / 557 → 558 | 1795341158447.842 / 1795341158565.542 | 106.514 |

Every row is Rabakz, room phase `playing`, phone output phase `choose`, and
category **(b)**. The view numbers before and after the slash are distinct
revision spaces: `apps/web/src/view-channel.ts` translates the global phone
view revision into the session revision. They are not evidence of message
corruption. In every row the translated view is exactly one behind current.
The host's source layout revisions for the rows above are respectively
7, 19, 30, 38, 4, 19, 9, 13 and 18; these are session layout revisions, distinct
from the transport wire revisions in the table.

The extract `uat/evidence/X-08-soak/round25-analysis/superseded.json` preserves
all nine original observations, complete C-93 host-drop diagnostics, press and
release times, nearby pressLog and phone receipt history, clock offsets, two
preceding and three following timeline entries and the next round end for each.
The first four presses fall between the `playing` entry at 1446893.731 ms and
`over` at 1515709.531 ms; the next two between 1956376.031 and 2025529.231 ms;
the last three between 2468207.231 and 2537897.731 ms. The nearest round end
is still 4000.163 ms after its press. These are not round-end releases.

The timeline records room `playing/over`, not individual Rabakz question/reveal
boundaries. It cannot timestamp the host's empty-layout installation. The
per-phone history observes the replacement wire 100.997–108.836 ms after the
press, and the subsequent private view also arrives after the press. That
history is observation time, not a DOM paint timestamp. Independently, the
actual dispatch snapshot and phone-output prove that the answer remained
present and enabled at dispatch. Thus no row proves a drive press into a layout
the phone had already replaced or a phase end it had already observed, as
required for category (a). Treating host-side replacement alone as a drive
exemption would hide a refused live displayed control.

Elapsed pointerdown times above are copied directly from pressLog. The extract
matches each uniquely by seat/control and an approximate epoch origin within
20 ms; that approximate origin is used only for lookup, not for reported elapsed
values. Press/release and pressPath epochs already include the saved clock
calibration; raw phone receipt epochs require adding the corresponding phone
offset. Each observation carries 2 ms uncertainty. No unrecorded question
transition or precise replacement send time is inferred.

### C-issue fix proposal

Create a C-issue for the displayed-answer retirement race spanning
`sessionLinks().control()` / `transport.sendLayout()` in
`apps/web/src/session-links.ts`, the session tap validator in
`packages/platform/src/session/index.ts`, and Rabakz's question-close handling.
Reproduce an enabled answer on revision N, send an empty N+1 and its private
view while delivery to that phone is delayed, then return the N answer before
the phone observes N+1. Define a bounded, question-identity-aware retirement
policy so that an answer from the still-displayed question reaches the game's
explicit acceptance/refusal path with a named host receipt, rather than failing
generic `unchangedTap` against an empty layout. Preserve rejection of disabled
options, next-question mismatches and expired inputs; do not globally admit old
revisions or relabel these nine as soak skips. Test delayed layout/view delivery
and both transport and session validation layers, with genuinely obsolete
questions still refused. PERF-030 stays failing pending that fix and new evidence.

### Round-24 lifecycle follow-up

The phone-8 close in soak30l did **not recur** in soak30m's complete run.
The round-24 diagnostic fields are present: `soak.lifecycle: []` and
`soak.crashes: []`. No renderer crash, page/context close or browser disconnect
was recorded during the watched interval. This is successful non-recurrence
evidence for that run, not a retrospective cause or resolution of soak30l;
the round-24 extract and unresolved original verdict remain as recorded above.

### Close-out and Requests

No code or counting changes were warranted, so no new implementation unit test
was added. Existing `tools/perf/soak.test.ts` passed all 49 tests using
`VITEST_MAX_WORKERS=2 PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`.
Validation results for both TypeScript builds are recorded below.
ESLint on changed source files is inapplicable: only this Markdown note and the
JSON evidence extract changed. No git, UAT/perf run, DOM test, network, install,
dependency, app code or shared-tracker change. Integrator: review the nine
category-(b) cases and open the proposed C-issue; retain the failing PERF-030.

Final validation: `pnpm exec tsc -b` and
`pnpm exec tsc -b tsconfig.build.json` both passed. The evidence JSON parses
and contains exactly nine cases; its revision table was cross-checked against
the saved host diagnostics.


## Round 26 — phone receipt acknowledgement (PERF-030, NFR-REL)

Implemented phone receipt accounting using the existing observer installed on every phone page. Phone records match controlId, page-local press records and the calibrated press window. Named refusals are acknowledged at phone arrival, remain separate from applied inputs, and fail above the unchanged 250 ms budget. Receipt timing inversions retain the existing 50 ms reliability cap. Missing, mismatched and stale receipts do not acknowledge a press. Unapplied presses allow a bounded receipt observation wait; this does not change the latency budget.

Reports automatically include refusedNamed, namedReasons and unacknowledged alongside the legacy applied/refused/lost/interrupted fields, plus receiptMs latency statistics. Existing host accounting and assertions remain; before C-99, the new phone refusal counts remain zero.

### Close-out

Validation: tools/perf/soak.test.ts 50/50 passed; tsc -b and tsc -b tsconfig.build.json passed; ESLint on all three changed source files passed; design lint passed (763 files). No git, DOM/browser tests, perf/uat runs, dependency or shared tracker changes.

### Requests

 integrator to review and run combined browser/soak validation with C-99. No new browser pass is claimed.


## Round 27 — soak30n final Wok Kaki releases (PERF-030, NFR-REL)

Source: `/Users/randy/projects/personal/web-apps/kaki-arcade-wt/_briefs/soak30n-raw.json.gz`,
with the unchanged soak30n-1122 PERF.md, perf.json and REPORT.md. Extract:
`uat/evidence/X-08-soak/round27/timings.json`.

| Sample (zero-based) / phone / control | Press epoch ms | Applied epoch ms | Phone release epoch ms | Host marker epoch ms | Results elapsed ms | Pointer-up log elapsed ms | Results after pointer-up log ms |
|---|---:|---:|---:|---:|---:|---:|---:|
| inputs[1][811] / 2 / square | 1795354861450.905 | 1795354861464.115 | 1795354861543.205 | 1795354861552.000 | 2206173.593 | 2206166.185 | 7.408 |
| inputs[4][593] / 5 / circle | 1795354358151.917 | 1795354358165.150 | 1795354358245.817 | 1795354358262.400 | 1702883.493 | 1702868.702 | 14.790 |

### Timing limits and classification

The raw data does **not** save the scenario epoch origin. `origin` is calculated
at scenario entry and used by the host timeline, but was not persisted. Matching
phone event epochs with pointer event binding logs estimates origin near
1795352655377.4 ms. For these samples the down/up differences are
1795352655377.187/1795352655377.020 and
1795352655377.227/1795352655377.114 ms. These are estimates: the Node binding
logs arrival after the phone event, and the calibrated phone epoch has uncertainty
of at least 2 ms. They cannot establish an exact epoch/elapsed offset.
Using the estimate, host release markers map to elapsed 2206174.600 and
1702885.000 ms, approximately 1.007 and 1.507 ms **after** Results.
Those sub-2-ms differences do not establish authoritative ordering.
The exact saved Results observations and same-clock pointer-up log differences
are in the table. Results DOM observation is not the exact host completion event.

`hostReleasedMs` is not a host transport receipt. In
`uat/perf/X-08-soak.mjs`, after `thumb.up()` and reading dispatch, the driver
calls `mark host release`, which assigns `arm.releasedMs` using a host evaluate.
The host step hook records `clearedMs` only when this marker is already set AND
a subsequent step has a neutral frame. A neutral final step before the marker
would therefore not produce a clear observation. The host's saved sample has
`clearedMs: null` in both cases; no independent neutral-frame history is saved.
Phone Results records are 1795354861552.2 (phone 2) and 1795354358260.3
(phone 5), in raw phone clocks, consistent with a completion race, not proof of
a host release receipt or neutral frame.

`apps/web/src/session-adapter.ts` calls the soak step hook after game.step,
and the results event emits `complete` then stops frames. The host observer
sets `arm.endedMs` on complete. The driver reads this value to classify skips
but previously discarded it from ordinary failing input samples. Neither
failing sample contains that authoritative completion epoch. Thus the raw host
records cannot establish whether the final step cleared before the driver
marker (case c), or whether completion prevented that step (case a).
There is no evidence of >250 ms continued live play for either sample and no
basis to name an app input-handling fault (case b).

**Verdict: phase-end observation/accounting race is strongly supported, but the
provided evidence cannot distinguish (a) from (c), or prove D-445's required
release receipt ordering.** An exact completion time and categorical verdict
would be invented. Accounting remains unchanged; both samples still fail.
The 250 ms clear deadlines from the trusted phone release are
1795354861793.205 and 1795354358495.817 ms; Results is approximately 242 and
235 ms before them. Host-marker deadlines would be 1795354861802.000 and
1795354358512.400, but the marker is not receipt evidence.

### Close-out and Requests

Preserved `epochOriginMs` on the result and `endedMs` on ordinary input
observations for future diagnosis. These are diagnostic persistence changes,
not a claim that a clear happened or a D-445 exemption. No gameplay or
accounting change; existing per-sample phase-end skip reporting is unchanged.
Added both exact sample shapes as regressions: absent completion evidence stays
failing, and completion 251 ms after the host marker still cannot forgive an
uncleared input. Targeted soak.test.ts: 52/52 passed. Both TypeScript builds,
ESLint on the two changed source files and design lint (767 files) passed.
No git, browser/DOM tests, perf/uat, installs, network or shared-tracker edits.

Integrator: this run lacks the host release receipt / final neutral-frame record
needed to authorise D-445 or an observation fix retrospectively. Retain the
original PERF-030 failure. Persisted origin/completion fields remove two timing
ambiguities on the next authorised run; an actual transport-release or final-step
trace would still be needed to prove (c). No browser acceptance is claimed.

## Round 28 — recorded round-end release accounting (PERF-030, NFR-REL)

Implemented D-445 for the next soak. Ordinary input observations retain the host
completion epoch for their active arm. A missing clear is classified `released at
round end` only with a finite completion epoch at or after the trusted phone
release and no more than 250 ms later, a press applied within 250 ms and before
completion, and no host or named phone refusal. Completion stops gameplay frames,
so no gameplay clear can follow. The later driver host-release marker is not used
as transport receipt evidence. Existing releaseSkippedAtPhaseEnd rules are unchanged.

Samples remain in ordinary inputs for coverage and diagnostics. inputOutcomes
counts them separately as releasedAtRoundEnd (neither applied nor lost); perf.json
has inputsReleasedAtRoundEnd with each sample's actual press/apply/release/end
epochs and phone/sample indices, and the Markdown report notes list those records.
No clear receipt is manufactured. Missing completion, completion 251 ms later,
continued play without a clear, unapplied/late presses and refusals do not qualify.
The 250 ms threshold is unchanged. Round 27's original samples still fail without
completion evidence; the new test completion epochs are explicitly synthetic.

### Close-out and Requests

Targeted non-DOM tests: soak.test.ts 54/54 and browser.test.ts 18/18 (mock harness,
no browser launched). Both tsc -b and tsc -b tsconfig.build.json passed. ESLint on
soak.ts, soak.test.ts and browser.ts passed; design lint passed (767 files).
Evidence: uat/evidence/X-08-soak/round28/checks.json. No git, DOM/browser execution,
perf/uat, network, installs or shared-tracker edits. Integrator: run the next
permitted soak to validate real completion records; no browser acceptance claimed.
Summary saved beside this slice as X-08.r28.last.txt.

## Round 29 — branch review fixes (PERF-030, NFR-REL)

1. Isolated every listed diagnostic observer in phone, session-adapter,
   session-links, button-input and peer with the required try/catch. Also isolated
   adapter action-timing observers. A diagnostic throw cannot interrupt private
   view/layout publication, press delivery, game steps, results/frame shutdown,
   cosmetic continuity bookkeeping, preventDefault or reliable action sends.
   Non-DOM regressions cover those delivery paths with throwing observers.
2. Private-view source receipt time/revision assignments are now DEV-only. The
   production build check rejects both field names as well as soak hooks; no wire
   data or production delivery behaviour changes (D-385).
3. Phone and host refusals acknowledge a press only for explicit game-rule/layout
   reasons within 250 ms. Sources: games/rabakz/src/rules/flow.ts:7–20 and
   games/rabakz/src/index.ts:20–24; layout target reasons originate at
   packages/platform/src/game/layout.ts:1119–1141. Peek Poker and Tabao Rush
   expose no actionReason/actionOutcome refusal hooks. The allowlist contains
   closed, wrong-cycle, wrong-question, disabled, invalid-answer and the existing
   layout-target reason patterns. Superseded is explicitly excluded. Tests retain
   closed/wrong-cycle acknowledgements and fail superseded, no-layout,
   session-receive-threw and unknown reasons. Every named reason remains reported.
4. Round-end exemption additionally requires a hostReleaseEvidenceMs epoch between
   trusted phone release and recorded completion. The soak records the neutral
   release frame observed in host step inputs independently of its driver release
   marker. Missing evidence, or evidence outside that interval, never qualifies.
   Updated synthetic round-end regressions cover valid and absent/late evidence;
   previous runs without that evidence remain failed.
5. Removed the appliedMs-null guard from the host refusedTap observer: game-filter
   refusals override a prior step observation. Host refusal accounting and
   classifyPress report refused-named even without a phone receipt; a regression
   verifies that such a sample is never counted as applied (D-442).
6. Package DEV checks now use env?.DEV === true, including the button router.
7. The existing production build/budget script run by verify rejects __kakiSoak,
   every soak receipt stage and both private diagnostic fields. Marker fixture
   tests cover these checks. Production output passed the new scan and the
   unchanged transfer budgets. PERF.md notes and REPORT.md coverage now include
   phase-end/dispatch skip counts/reasons, rule rejection counts/reasons and named
   refusal reasons. No 250 ms, 50 ms or 10% threshold was loosened.

### Close-out and Requests

Targeted non-DOM run: 28 files / 648 tests passed. Follow-up fixture checks:
2 files / 137 tests passed; final affected logic checks: 5 files / 126 tests
passed; browser.test.ts uses a mock harness, 18/18 passed without launching a
browser. Both TypeScript builds, changed-file ESLint and design lint passed.
Full production build/budget script, including its asset phase, passed (exit 0).
Evidence: uat/evidence/X-08-soak/round29/. Production controller gzip was 186419
bytes against 300000; shell gzip 860432 against 1500000.

Execution deviation: the first test invocation used an overly broad phone glob
and accidentally selected DOM tests. Browser launch attempts failed under the
sandbox. That invocation was stopped; the corrected run explicitly excluded
**/*.dom.test.ts and layout-fixtures.test.ts. No browser acceptance is claimed.
No git commands, perf/uat commands, installs, network, shared tracker edits or
budget changes. Integrator retains real-browser soak validation and merge.
Summary: docs/slices/X-08.r29.last.txt.

## Round 30 — soak30p predicate replay and observer corrections (PERF-030, NFR-REL)

Replayed the original round-29 `soak.ts` exports using a throwaway
`tools/perf/round30-replay.test.ts`, imported as `./soak.js` by Vitest exactly
like the existing unit tests. Input was the gzip raw sidecar at
`/Users/randy/projects/personal/web-apps/kaki-arcade-wt/_briefs/soak30p-raw.json.gz`.
The throwaway script was deleted after execution. Full enumeration and diagnostic
values are preserved in
`/Users/randy/projects/personal/web-apps/kaki-arcade-wt/X-08/uat/evidence/X-08-soak/round30/replay.json`.
Indices below are zero-based within each phone's raw `inputs` array.

### Every failing sample

| Phone / sample | Game / control | Exact failed predicate | Epochs (ms) | D-437 classification |
|---|---|---|---|---|
| 3 / 399 | tabao-rush / move | `stuckInput`: normal press/release branch, `clearedMs === null`; `releasedAtRoundEnd` is false because `hostReleaseEvidenceMs` is absent | pressed 1795361359494.2578; applied 1795361359557.301; released 1795361359623.3577; ended 1795361359640.701; clear null | (b) observed release not cleared during play; retain failure and refer to app investigation, with root-cause uncertainty below |

This is the **only** sample making PERF-030 fail. Press acknowledgement took
63.043212890625 ms, within 250 ms. The round ended 17.34326171875 ms after the
trusted phone release. Driver host markers were pressed 1795361359489.9 and
released 1795361359627. No authoritative neutral frame was recorded for this arm.
`releaseSkippedAtPhaseEnd` is also false: the trusted release preceded completion.
The applied outcome counter describes press delivery, so its clean count does
not establish release clearance.

No (a) false judgement is demonstrated for this sample. No (c) observation defect
is established for it either. In particular, a release within 250 ms of completion
alone is not evidence of host clearance. The sidecar has no per-tick held/axes
history or continuous-release transport receipt, so it cannot distinguish a lost
neutral frame from a neutral frame that would arrive after the final step. This
is an app-investigation classification of the observed failure, **not proof of a
release held beyond 250 ms**, nor proof of a particular faulty implementation.
Accounting is unchanged and the exact sample still fails.

App issue hand-off: inspect `packages/controller-kit/src/stick.ts`'s
`stickHandlers` pointer-up → `change(output.vector)`, the move output path in
`apps/web/src/phone.ts`, continuous-frame delivery/buffering, then
`packages/platform/src/session/index.ts:sampleInputs` → `recordInput` → step →
`onStep`/`finish`. `sampleInputs` throws once ended; completion can therefore stop
future neutral observations. The soak DEV step hook observes sampled frames,
not a release acknowledgement from the transport. Determine where the neutral
frame was at the final step before choosing an app fix; no app code was changed.

### Independent predicates and classifications

- No failed refusal-latency predicate: all 35 named refusals were `closed`.
  Raw host refusal latencies ranged 13.749267578125–19.572509765625 ms;
  the host offset was +0.03271484375 ms. Maximum named phone refusal latency
  was 120.099853515625 ms. Later-step recording did not exceed 250 ms.
- No failed convergence sample; three view inversions had maximum
  0.335693359375 ms, below the unchanged 50 ms cap. Input inversions: zero.
- No crash/error/disconnect event; cycle heap growth was
  3.2431286504055024%, below the unchanged strict 10% limit.
- Reviewer should-fix 1 is (c), a latent clock observation defect:
  `__kakiSoakTapReceipt` now adds `state.offsetMs` before both arm matching and
  storage. It does not explain soak30p's failure.
- Reviewer should-fix 2 is (c), a latent neutral-frame observation defect:
  `hostReleaseEvidenceMs` is now set only for continuous arms. A neutral frame
  accompanying a tap cannot qualify it for the held-release exemption.
- Removed the always-zero `inputOutcomes().refused` field. `refusedNamed` and
  `namedReasons` remain the refusal counters; no allowlist or deadline changed.

### Close-out and Requests

62 targeted tests passed in `soak.test.ts` and `soak-observer.test.ts`.
The latter executes the actual injected host observer against event-hook mocks
in Node's VM, without DOM or browser. Tests cover clock matching/storage,
late refusal still failing, stale refusal rejected, continuous-only evidence,
held-frame negative cases, and the exact failing soak30p epochs. Missing clear
and an explicit 251 ms clear still fail. Both `tsc -b` and
`tsc -b tsconfig.build.json`, changed-file ESLint and design lint passed.
An initial test typing error under exact optional properties was corrected;
both TypeScript checks then passed. Evidence is under
`/Users/randy/projects/personal/web-apps/kaki-arcade-wt/X-08/uat/evidence/X-08-soak/round30/`.

PERF-030 remains failing on the supplied evidence. Integrator: retain phone 3
sample 399 as the release app issue and obtain final-step/neutral-frame evidence
before claiming a root cause or passing rerun. No git, browser/DOM tests,
perf/uat commands, network, dependencies, shared trackers or budget edits.
Summary: `/Users/randy/projects/personal/web-apps/kaki-arcade-wt/X-08/docs/slices/X-08.r30.last.txt`.


## Round 31 — host release receipt evidence (PERF-030, NFR-REL)

Implemented the requesting integrator's D-445 addendum 2 ruling. Existing
`session-links` host-forward receipts apply only to discrete action messages;
`tapReceipt` records refusals, not continuous release delivery. Continuous binary
frames enter `createHostInput.receiveInput`, so `session-links.ts` now wraps that
entry in DEV only. After accepted receipt it reports seat, layout control ID,
16-bit sequence, held state and host epoch through `__kakiSoakControlReceipt`.
The observer call is try/catch isolated and does not alter input delivery. It
reports current frames, not history ticks; stick, button and D-pad controls are
covered, matching the scenario's held-arm kinds. Production removes the wrapper.

The injected scenario observer adds `state.offsetMs` before matching and storing
`hostReleaseReceiptMs`. It requires the current continuous arm's seat/control,
a receipt after its press marker, a held frame observed within that arm and a
newer sequence (including wraparound) for its released frame. Sequence state
lives on the arm and is discarded with it. A neutral frame without a matching
held receipt cannot create receipt evidence for a new arm. Driver
`hostReleasedMs` remains diagnostic only.

`releasedAtRoundEnd` now accepts either neutral-step `hostReleaseEvidenceMs` or
host receipt `hostReleaseReceiptMs`, independently requiring a finite epoch in
[releasedMs, endedMs]. All other conditions remain, including timely press
application, no clear/refusal and at most 250 ms of continued play after release.
Each listed `roundEndReleases` sample explicitly includes both evidence kinds,
with null for an absent timestamp. Raw observations retain the receipt epoch.
No 250 ms / 50 ms / strict 10% budget or game-rule allowlist changed.

### Listed sample and evidence

| Phone / sample | Neutral-step evidence | Host receipt evidence | Result |
|---|---|---|---|
| Original soak30p 3 / 399 | absent | absent | Still fails; the original run cannot establish host release receipt retrospectively |
| Same epochs, synthetic receipt test | absent | 1795361359628.3577 (release +5 ms) | Released at round end; receipt precedes endedMs 1795361359640.701 |

Further unit cases reject a receipt after completion, before trusted release,
for a different seat/control, from an older sequence or without a held receipt
in the new arm. Continued play for 251 ms without clear still fails. Evidence:
`/Users/randy/projects/personal/web-apps/kaki-arcade-wt/X-08/uat/evidence/X-08-soak/round31/receipt-cases.json`
is a synthetic case table, not a browser rerun or captured host receipt.

### Close-out and Requests

102 targeted tests pass across `tools/perf/soak.test.ts` (61),
`tools/perf/soak-observer.test.ts` (3) and
`apps/web/src/session-links.test.ts` (38). The injected observer tests run in
Node's VM without DOM/browser. The app test verifies receipt payload, normal
buffer delivery despite a throwing observer, and no receipt when paused.
After adding explicit null fields to listed samples, two existing exact-object
expectations needed updating; the final targeted rerun passed.
Both `tsc -b` and `tsc -b tsconfig.build.json`, changed-file ESLint and design lint
passed. Ran `checkHostBundle()` imported from the absolute
`tools/check_budgets.mjs` path: production Vite build, DEV-hook absence check and
classified transfer budgets all passed. Skipped the script's separate asset
regeneration path. Existing Vite native-config warning remains informational.
No git, DOM/browser tests, perf/uat, network, dependency or tracker edits.

Integrator: run the browser soak to collect actual release receipts; original
soak30p remains failing on its recorded evidence. Summary:
`/Users/randy/projects/personal/web-apps/kaki-arcade-wt/X-08/docs/slices/X-08.r31.last.txt`.

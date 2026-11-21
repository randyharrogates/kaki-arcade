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

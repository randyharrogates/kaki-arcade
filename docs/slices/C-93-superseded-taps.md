# C-93 — Superseded taps

## Goal and requirements

PLAT-030, PERF-030, CTRL-001 and the RZ answer path: accept a current-layout, unchanged enabled answer carrying an already delivered view, including delivery before the synchronous send call returns. Preserve C-60's question and target fences.

## Round 1 findings and cause

The demonstrated fault is publication order: `sendPrivateView` calls the peer before updating `views`. A peer that delivers a view and synchronously returns a tap before `sendHost` returns exposes the new revision to the phone while `control` still considers it unknown. The new regression fails on the original implementation (newest-view and cosmetic cases) and passes with the fix.

**This does not establish the cause of the 12 historical remote RTC refusals.** The supplied JSON contains the layout at phone press time, not the host layout/view at admission. Equality between `pressLayout.revision` and the outgoing action does not establish equality with the host's layout when it receives the action. The production RTC send is synchronous and records revisions on return; remote messages normally run on a later event-loop turn. There is no receipt/acknowledgement or delayed buffer-flush update of the `views` map. Claiming the synchronous regression reproduces the historical soak would go beyond the evidence.

The phone's 572 and host receipt's 446 are different revision spaces, intentionally translated by `viewChannel.receive`. `viewChannel.send` advances one shared wire counter across shell and game sessions; `sessionLinks` maintains its own per-connection source counter. Within a consecutive source run translation subtracts the fixed offset (126 in that example). This is neither a diagnostic mutation nor evidence that the host is 126 views behind. The regression includes a shared/source offset of 126 and traverses the actual mapper.

Read the session-side `TapContinuity` rule as well: it maps session wire layouts to game revisions with retained snapshots and bounded cosmetic continuity; it has no separate phone `viewRev`. No session-side change is necessary for the reproduced bridge rejection.

## Changes

Track the view currently being sent separately from the committed successful-send counter. Recognise that exact revision as known while the peer call is in progress, through the existing stale-tap continuity and current-target validation. Clear it in `finally`; failed sends retain the original committed counter. No blanket allowance for future revisions or change to C-60 signatures.

Development superseded receipts now include `currentView`, `sendingView`, `viewKnown`, `currentWire`, `previousWire` and the current layout. These distinguish an unknown view from a changed/disabled target and show whether the host has advanced since the phone press. Diagnostics remain inside the existing guarded development hook.

The four regression cases cover the delivered newest view, previous-question labels, a now-disabled target, and an unchanged cosmetic resend. Existing C-49/C-60 bridge cases run alongside them. No platform files were changed.

## Other app fault

Existing `control` skips `unchangedTap`/target validation when both revisions exactly match the committed current counters. Thus the bridge alone can forward a nonexistent/disabled current-revision target; later game validation is responsible for rejecting it. Existing fixtures deliberately forward actions with empty layouts. This predates this change and is not changed here. The new now-disabled regression exercises the stale/sending-view path and remains refused.

## Other games

The bridge is shared: Wok Kaki and Ali Bomb action taps can encounter the demonstrated ordering window if their peer returns an action synchronously during a view send. Wok Kaki binary held controls do not pass through this action check. The evidence does not establish that remote taps in either game hit this window. Ali Bomb's changed card/grid meaning remains protected by the same signatures and current-target check on stale actions.

## Validation and evidence

Evidence: `uat/evidence/C-93-superseded-taps/`. `before.log` records the negative control (2 failures); `tests.log` records 26 passing session-links tests, including existing C-60 continuity cases and four new regressions. Every Vitest invocation used `VITEST_MAX_WORKERS=2 PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`.

Both requested TypeScript builds, changed-file ESLint and design lint are recorded in the adjacent logs. No DOM tests, broad test suites, UAT, performance runs, installs, network or git commands were used. No commit was made, as instructed.

## Close-out

The synchronous delivery fault is fixed and covered. Historical soak attribution and PERF-030 acceptance remain open; C-93 cannot honestly be marked fully resolved from the supplied evidence. The new receipt context makes that attribution reviewable on the integrator's next soak.

## Requests

Integrator: review the focused change, collect the enriched host superseded receipt with the phone press on a fresh soak, and determine whether the actual host revision/meaning advanced or a view was unknown. Run integration/DOM checks and record final PERF-030 acceptance. Track the separate current-revision validation issue if the bridge is intended to enforce that guarantee itself. Shared trackers remain untouched.

## Round 2 — real Rabakz session reproduction

**Cause proven: a bridge continuity gap for a retained question-start layout paired with the preceding view. Cause of the 12 historical soak refusals: still not proven.** The supplied soak JSON has no host admission layout or current view. Rechecking all 12 confirms the question-time values in the brief and the translated view counters; it cannot establish how far the host had advanced.

`apps/web/src/session-links.rabakz.test.ts` runs the unmodified Rabakz module through `createSessionAdapter` → real `createSession` → `sessionLinks` → real `viewChannel`, with eight authenticated seats in two teams, seed 42 and ten original fixture questions. Only content loading, asset preparation, screen output and the peer/network sink are fixtures. No DOM or browser is involved. It skips question 1, records question 2 opening, then seats 1 and 2 choose different wrong answers on consecutive simulation steps. This is intentional input traffic, not spontaneous extra output at question start.

### Recorded first-second sequence

Time is relative to question 2 opening (absolute fixture time 4016.67 ms). `L` is bridge/session wire layout revision; `V` is the phone's mapped view revision (source and mapped counters coincide in this fresh fixture). Each row lists sends in order; the complete per-connection capture, including the answer control at every send, is `uat/evidence/C-93-superseded-taps/round2-after.json`.

| Time | Connections | Sends and resulting phone pair |
| --- | --- | --- |
| 0 ms | c1–c8 | L2, temporarily paired with V1; then V2, yielding L2/V2 |
| 16.67 ms | c1 | L3 then V3; own wrong answer locks all own options |
| 16.67 ms | c2–c8 | L3/V2; option 0 becomes disabled |
| 33.33 ms | c2 | L4 then V3; own wrong answer locks all own options |
| 33.33 ms | c3–c8 | L4/V2; option 1 also becomes disabled |
| remainder through 1000 ms | c1–c8 | No further layout/view sends |

Question 2 answer IDs/labels on every wire: `0: Wrong C 1`, `1: Wrong B 1`, `2: Right 1`, `3: Wrong A 1`. On the untouched c8 phone, states are respectively `[plain, plain, plain, plain]` at L2, `[disabled, plain, plain, plain]` at L3, and `[disabled, disabled, plain, plain]` at L4. The chosen test answer is `2`, enabled throughout. The timer values are 20000, 19983 and 19967 ms. Countdown alone produces no wires: `sameLayout` deliberately suppresses decreasing timer values, and `tapSignature` omits timers altogether. The timer comparison hypothesis is disproven for this run.

### Admission results and the precise gap

The retention test presses each captured c8 pair after collecting that first second and delivers its action 8 ms after press, with simulation frames withheld between trials so one accepted trial cannot disable the answer for another. Thus layout age and send-to-admission latency are distinct. This deliberately tests retained snapshots; it does **not** reproduce a freshly rendered remote phone replacing layouts in real time.

| Press pair | Before round 2 fix | After fix | Explanation before fix |
| --- | --- | --- | --- |
| L2/V1 | superseded | accepted | Host at L4/V2 has only L3 as `previous`; `old` is undefined. V1 is known but differs from current V2, so cosmetic continuity cannot apply. |
| L2/V2 | accepted | accepted | Same-view cosmetic continuity already spans the expired snapshot. |
| L3/V2 | accepted | accepted | Retained `previous` snapshot has the same answer signature; current option 2 is enabled. |
| L4/V2 | accepted | accepted | Current revisions. |

Four independent fresh-session tests press these same pairs at their corresponding point in the question-start sequence and deliver 8 ms later. All pass. In particular, immediately after the opening sends, L2/V1 is already accepted because L2 is still current. The newly fixed refusal requires further host layout advancement while that transitional pair is retained. The ordinary two-wires-back L2/V2 case was already protected; blaming the single `previous` alone would be incomplete.

### Fix and safety

Keep round 1's `sendingViews` and all its tests. For an expired layout snapshot, use the existing per-control `TapContinuity.wire` boundary: admit the known-view action only if its wire is between that control's last label-sensitive change and the current wire, inclusive, and `unchangedTap` validates the current target. Storage stays bounded by current controls. No extra layout history, timer changes or platform/game changes are required. The existing same-view cosmetic path is preserved.

The real-session regression rejects question 1's L0/V0, disabled option 0 from L2/V1, and an absent option. It proves a valid answer reaches the game by checking that c8's answer options lock after the simulation advances. Existing C-60 tests still reject removed/replaced controls, audience/meaning changes and changed-away-and-back options; cosmetic resends remain accepted. The separate exact-current-revision bridge validation issue recorded in round 1 remains unchanged.

This bridge gap can affect Wok Kaki action controls and Ali Bomb taps if an unchanged enabled target survives multiple wires while the phone retains an earlier known view. It does not affect Wok Kaki's binary held-input path. No evidence here attributes historical failures in those games.

### Validation, evidence and close-out

32 tests pass across `session-links.test.ts` (26, including the unchanged round 1 cases) and `session-links.rabakz.test.ts` (6). `round2-before.log`/`.json` preserve the negative control: exactly L2/V1 fails before the fix. `round2-tests.log` and `round2-after.json` preserve the passing run and full sequence. Both TypeScript builds, changed-file ESLint and design lint pass; logs have the `round2-` prefix. All Vitest calls used the required two environment variables. No DOM tests, broad suites, UAT, performance runs, installs or network were used.

Process deviation: the initial inspection accidentally included read-only `git status --short` despite the inherited no-git brief. No further git commands or commits were performed.

### Requests

Integrator: review the bounded continuity fix and the retained-versus-fresh distinction above. A fresh soak with round 1's enriched host receipt is still needed to match host current wire/view/target state to each refused phone press and settle PERF-030. The real-session test proves and fixes a narrower admission bug; it cannot close the 12 historical refusals on its own. Shared trackers remain untouched.

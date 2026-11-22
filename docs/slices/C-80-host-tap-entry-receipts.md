# C-80 — Host tap entry receipts

## Goal and acceptance

Trace control-channel input through the real host to the game action handler, make game-tap refusals observable in development, and repair demonstrated valid-tap drops. Requirements: CTRL-001, PLAT-030, PERF-030. Acceptance: an authenticated, connected player’s eligible current-layout option reaches the game despite unrelated control traffic or an intervening private-view update; refusals carry named development receipts; existing shell fencing and game validation remain intact.

Out of scope: X-08’s two empty-controller observations, phone pointer routing, game rule changes, protocol/schema changes, production instrumentation, performance thresholds and soak acceptance.

## Evidence and findings

Read first: X-08 `docs/slices/X-08-soak-scenario.md`, “Five lost soak30f inputs”, and `uat/evidence/X-08-soak/round20/lost-inputs.json`. The sent Rabakz answers were phone 5 answer:2 / revision 370, phone 6 answer:1 / 545 and phone 7 answer:3 / 200. Their last receipts show an open channel and successful phone sends, but no host-forward or host refusal. This proves neither host delivery nor a particular host filter.

Two valid-tap drops are reproducible:

1. `peer.ts` applied its receive token bucket (240 initial tokens, 60 control messages/second) before decoding/dispatch, silently discarding an otherwise valid action when exhausted. Round 1 bypassed that bucket for actions; integrator review rejected the unbounded bypass. Round 2 replaces it with the bounded aggregate and separate decoded allowances detailed below; binary input remains independent.
2. The browser’s `viewChannel.receive` returned null for **any** older private-view revision. This ran before `sessionLinks`’ existing conservative stale-tap validation. A current-layout, still-eligible answer could therefore disappear merely because another private view had been sent. Consecutive source revisions now use a constant-space offset to translate older game views; `sessionLinks` still checks target continuity/eligibility. Source resets/gaps and unknown/future revisions remain fenced. Console/team/removal/rejoin controls retain strict shell fencing.

The non-DOM regression runs real peer decoding → view mapper → host admission/routing → session links → session adapter → session → driveStep → game step; only RTC, scheduling, persistence and presentation are fake. It checks current input, exhausted allowance, intervening view, and both together. Restoring each old rejection independently makes its regression fail (saved negative controls). These are demonstrated product faults, **not a proven attribution of the three historical losses**.

## Entry-path audit

Line references below refer to the completed source. “Before” describes this worktree’s starting code (the supplied X-08 worktree has additional round 17 observers). “Receipt” means one `__kakiSoakPressReceipt` call with `stage: host-drop` and the stated reason, guarded by DEV; observer exceptions are contained. The existing `host-forward` shape is preserved. Unknown seats use 0 or connection identity; downstream actions carry player seat/control/value, without mislabelling a session/game revision as the original phone wire revision. No new global observer or wire field is introduced.

| File:line | Return, drop, filter or catch | Before → now / counter |
|---|---|---|
| `packages/netcode/src/peer.ts:102` | Unknown channel label closes channel | No receipt; channel admission, cannot be a message arriving on the recognised control channel |
| `packages/netcode/src/peer.ts:103` | Duplicate channel closes newcomer | Same; existing control remains attached |
| `packages/netcode/src/peer.ts:108` | Closed/already-open open callback | Lifecycle only; does not consume a tap |
| `packages/netcode/src/peer.ts:131` | Captured message callback invoked after close | Silent → `peer-closed`; normal close detaches callbacks at :187 |
| `packages/netcode/src/peer.ts:137` | Exhausted receive allowance | Silent valid-action loss → round 2 pre-decode aggregate and decoded non-action refusals get `peer-rate-limit`; decoded action refusals get `peer-action-rate-limit` |
| `packages/netcode/src/peer.ts:139` | Separate input/control dispatch | Binary frames cannot carry reliable action messages; input decode/sequence filtering does not run on control actions |
| `packages/netcode/src/peer.ts:141` | Resume binds provisional identity | No action filter; authenticated room connection remains authoritative |
| `packages/netcode/src/peer.ts:142` | Host callback throws | Previously escapes without tap receipt → `host-callback-threw`, then preserves throw |
| `packages/netcode/src/peer.ts:144` | Control decode fails; bad version also closes peer | Silent except error callback for version → `protocol-<error.code>` once; version still closes/reports |
| `packages/netcode/src/peer.ts:73,178,224` | Negotiation promise catch, peer close, rejected ICE candidate catch | Connection lifecycle, not a per-action handler; close removes onmessage. ICE rejection keeps other candidates. No receipt for packets never delivered by RTC |
| `packages/netcode/src/transport.ts:53,68` | Peer constructed with spread callbacks; pairing error can close peers | No independent control-message filter, catch or dedupe; callback passes straight to browser |
| `packages/protocol/src/check.ts:286` | Not text | Result `not-text`; peer emits `protocol-not-text` |
| `packages/protocol/src/check.ts:287` | Character/UTF-8 channel size cap | Result `too-large`; peer emits `protocol-too-large` |
| `packages/protocol/src/check.ts:289` | JSON parse catch | Result `not-json`; peer emits `protocol-not-json` |
| `packages/protocol/src/check.ts:256,257` | Not an object / wrong version | `not-object` / `bad-version`; receipt at calling entry boundary |
| `packages/protocol/src/check.ts:259,263` | Unknown or missing message type/shape | `unknown-type`; receipt at calling entry boundary |
| `packages/protocol/src/check.ts:265,267,270` | Invalid field / oversized field / exotic getter or proxy catch | `bad-field` / `too-large`; receipt at calling entry boundary, no second validator-level receipt |
| `packages/protocol/src/channel.ts:298` | Action schema: rev counter, nullable view counter, bounded JSON data | No independent drop; validator result consumed above. `counter` uses `check.ts:51`; nullable accepts null/absent at :82 |
| `packages/protocol/src/check.ts:123,125` | Missing check skipped / field check fault returned | No tap removed by skip; fault becomes the validator result |
| `packages/protocol/src/check.ts:167,172,174,177,179,181,188` | JSON scalar budget, non-finite number, unsupported value kind | Fault becomes `bad-field` or `too-large`; same caller receipt |
| `packages/protocol/src/check.ts:190,194,198` | JSON depth, array budget or recursive child fault | Same |
| `packages/protocol/src/check.ts:204,208,212,213,215,217,228` | Object prototype, object/key budget, prototype key, recursive fault, absent data | Same; extra envelope fields are removed during clean copy, not interpreted as actions |
| `apps/web/src/browser.ts:173` | Missing per-peer view mapper | Null previously passed downstream → `view-channel-missing`, stops once |
| `apps/web/src/browser.ts:181` | Mapper returns null | Previously forwarded null to host → stops after mapper’s single reasoned receipt |
| `apps/web/src/view-channel.ts:23` | Invalid/non-action message | Passed through to host validator; no drop here |
| `apps/web/src/view-channel.ts:27` | Null-view room claim/removal/menu/settings bypass | Deliberate shell route; host authorisation still applies |
| `apps/web/src/view-channel.ts:28` | Non-current view revision | Silent valid-tap loss → older game view translated within consecutive source run; otherwise `view-revision-unmapped` |
| `apps/web/src/view-channel.ts:14,18` | Failed outbound view / source revision reset or gap | Failed send does not advance fence; successful reset starts a new mapping interval. Subsequent unmappable input gets receipt above |
| `apps/web/src/host.ts:486` | Generic callback runner rejects inactive attempt/terminal host | Control callback checks this first and emits `host-inactive-attempt`; startup-pending control gets `host-start-abandoned` if startup exits before dispatch |
| `apps/web/src/host.ts:498` | Closed room, actor not currently seated/connected | Silent → `host-closed-room` |
| `apps/web/src/host.ts:500` | Revalidation fails | Silent → `host-invalid-message` |
| `apps/web/src/host.ts:501` | Stopped/replaced attempt or terminal state | Silent → `host-inactive-attempt` |
| `apps/web/src/host.ts:508` | No session control receiver | Optional call previously vanishes → `host-no-session` for actions |
| `apps/web/src/host.ts:506,507` | `console-*` and `remove-player` dispatch | Deliberate shell/room routes; ordinary game taps do not match. Not a second game-tap filter |
| `apps/web/src/host.ts:179,182,187,205,206,224,225,226,228,235,248,253,259` | Team/setup gates: unavailable setup, wrong revision, actor/data/schema, locked/unoffered teams, start authorisation/count/settings/game/team validity, team switch target/destination | Shell branch only; returns to caller, which **still forwards ordinary actions** to session links. Start refusals already have team-start receipt and/or team notice. No answer tap consumed here |
| `apps/web/src/host.ts:270,272,274,280,297,301,307,313,317,319,321,327,329,331,340,343` | Console/menu routing gates and handled returns: actor/data, epoch/held revision, leader, target/destination/game, setup revision, menu-key dispatch | Only reached by the exclusive `console-*` branch; cannot consume `answer`. Existing notices handle stale team navigation; no claim of game application for console input |
| `apps/web/src/host.ts:373,376,382` | Picker type, lifecycle, revision/leader and result dispatch | Game action returns from picker helper to host caller; caller continues to room/session. Picker throttle/queued navigation is not an action-tap throttle |
| `packages/platform/src/reconnect/host-room.ts:107,110` | Stopped room / missing peer / invalid input | Room helper returns to host caller; **does not prevent session dispatch**. Session links independently authenticate actor/connection |
| `packages/platform/src/reconnect/host-room.ts:117,121,123,129` | Admission/rejoin offer, absent claim, expired identity, unsuccessful claim | Room-management branch only; explicit refusal/offer where applicable, not an `answer` path |
| `packages/platform/src/reconnect/host-room.ts:146` | Message not a room event | Ordinary game action deliberately ignored by room helper; host continues to session links. `room.ts` has no game-action branch |
| `apps/web/src/session-links.ts:77` | No subscribed session | Silent → `no-receiver` |
| `apps/web/src/session-links.ts:79` | No authenticated room connection | Silent → `player-not-found` |
| `apps/web/src/session-links.ts:80` | Disconnected room player | Silent → `player-disconnected` |
| `apps/web/src/session-links.ts:82,83` | Invalid protocol / non-action | Invalid → `invalid-message`; non-action is not a game tap |
| `apps/web/src/session-links.ts:85` | No successfully sent layout | Silent → `no-layout` |
| `apps/web/src/session-links.ts:87,88` | Missing/object/array/control shape or non-scalar value | Silent → `invalid-data` / `invalid-value` |
| `apps/web/src/session-links.ts:90,95,98,100` | Wire/view fence, known older view, previous-layout or cosmetic continuity, target eligibility | `tapDrops.superseded` only → same counter plus `superseded` receipt. Current revision translates to session revision; no arrival dedupe here |
| `apps/web/src/session-links.ts:104,106` | Accepted entry | `host-forward` receipt, then synchronous subscriber call |
| `apps/web/src/session-links.ts:60,70,108` | Unsubscribe, peer drop, stop | Future entry gets no-receiver/not-found; queued session taps handled by connection event/disposal below |
| `apps/web/src/session-adapter.ts:135` | Timing subscriber seat/revision absent | Only suppresses timing correlation, **always calls receive(event)** at :145; not an action filter |
| `apps/web/src/session-adapter.ts:57,182` | Stop/replacement/loading cancellation | Previously abandoned pending session taps → dispose on abort (including pre-ready runner), `session-disposed` per queued tap |
| `apps/web/src/session-adapter.ts:183,185,191,195,203` | Setup/assets/detail/screen failure or generation cancellation | Abort/disposal clears queue; failure propagates. No per-action dedupe here |
| `packages/platform/src/session/index.ts:440,444` | Ended session / no session seat | Silent → `session-ended` / `session-seat-not-found` |
| `packages/platform/src/session/index.ts:447,455` | Duplicate connection state / invalid resume acknowledgement | Not tap messages; no receipt needed; resume fence remains closed |
| `packages/platform/src/session/index.ts:458,468` | Paused, disconnected, resume-blocked, no layout | Silent → `session-paused`, `session-disconnected`, `session-resume-fence`, `session-no-layout` |
| `packages/platform/src/session/index.ts:459,465,467` | Session-wire revision, recent history and continuous cosmetic target check | Counter only → `tapDrops.superseded` plus `session-superseded` |
| `packages/platform/src/session/index.ts:469` | Receive throws before enqueue | Session error only → `session-receive-threw`; queued actions cleared by session-error path |
| `packages/platform/src/session/index.ts:294` | Membership sync removes queued player/action | Silent → `session-membership-change` |
| `packages/platform/src/session/index.ts:451` | Connection event clears queued player actions | Silent → `session-connection-change` |
| `packages/platform/src/session/index.ts:236,342` | Pause/resume or Start edge clears pending taps | Silent → `session-pause-change` per removed tap |
| `packages/platform/src/session/index.ts:166,170,437` | Guard/advance failure catch clears session | Error event only → `session-error` per queued tap; `INTERRUPTED` is the deliberate pause path |
| `packages/platform/src/session/index.ts:227,483,494` | Results / dispose / confirmed quit clear queue | Silent → `session-results` / `session-disposed` / `session-quit` |
| `packages/platform/src/session/index.ts:327,416,419,422` | No loop/ended, paused/short-of-players, reconnect timeout | Holds queue until resume, explicit pause, finish or failure; no silent one-frame discard |
| `packages/platform/src/session/index.ts:351` | onStep empties taps | Successful processing, not a drop; filtered actions have individual receipts below |
| `packages/platform/src/game/drive.ts:67` | Undefined array slot | No tap exists; cannot arise from host’s push-only queue |
| `packages/platform/src/game/drive.ts:69,81` | rejectAction refusal | Silent → `game-filter:<rejectAction reason>` |
| `packages/platform/src/game/layout.ts:1106,1114,1115` | Revision, absent control, audience | Detailed reason returned to driveStep; one receipt there |
| `packages/platform/src/game/layout.ts:1123,1124,1129,1130,1133,1135,1136,1139,1149` | Unknown/disabled option or cell, untappable/unknown/disabled card, bad swipe, held/text/timer control not tappable | Detailed reason returned to driveStep; one receipt there |
| `packages/platform/src/game/drive.ts:75,78` | Repeated player/control within same simulation step | Silent → `game-filter:duplicate-in-one-step`; intentional first-tap semantics retained |
| `packages/platform/src/game/drive.ts:98,105,107` | START masking, no actions, all actions accepted | Not drops; calls game.step once, with accepted array or filtered array |
| `apps/web/src/session-adapter.ts:109,113` | Game step returns | Existing DEV action timing `applied` after actual handler invocation; denotes delivery to handler, not a promise that game state changed |

The internal `packages/platform/src/game/tap-receipt.ts:9` helper uses weak action keys to avoid reporting an already-refused action again if the game throws and the session clears its queue. It retains no action history strongly, and allocates the WeakSet only in development.

All newly added observer catches deliberately swallow observer exceptions and never consume input. Outbound send validation/backpressure/revision dedupe in `peer.ts:265` and session layout/view caching only update revision maps after a successful send; these are output filters, not independent incoming tap sinks. The peer action bucket described below bounds reliable actions; no additional action rate limit or sequence dedupe exists in room, session adapter or session links.

### Handler boundary (read-only Rabakz audit)

The entry trace ends at invocation of the game's handler. For completeness, `games/rabakz/src/rules/flow.ts` has rule-level non-mutation paths: over (:83); non-question phases and scoreboard (:84–100); completed tie window (:104–105); question deadline (:107); disconnected actor (:110); skip/leader/first-correct handling (:112–117); answer numeric-range guard (:120–121); absent/ineligible/already-picked player or previously disabled option (:63); solo wrong-answer reveal ends further actions (:126–130). They have no per-refusal receipt or counter; the existing adapter records handler delivery as applied. They cannot explain **absence of host-forward**. No game code changed; any request to distinguish game-rule non-mutation from handler delivery belongs to the game owner. The valid-entry tests require the test game’s action handler to apply the input, rather than treating a host-forward receipt alone as success.

## Verification and evidence

Evidence: `uat/evidence/C-80-host-tap-entry-receipts/`. Targeted runs only, always with `VITEST_MAX_WORKERS=2 PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`. Initial nine-file scoped run: 229 tests passed. After the final clock/lifecycle edits and the added peer receipt test, the five affected test files passed 152 tests; unchanged scoped results remain in `tests.txt`. The final receipt-deduplication change passes the three affected files (58 tests), including the refusal-plus-step-failure regression, in `receipt-deduplication-tests.txt`. Across scoped files there are 231 distinct passing tests. Negative controls restore the original limiter/view rejection independently, observe the expected failing application assertion, and restore fixed source (`regression-allowance.txt`, `regression-stale-view.txt`). Both type-check commands, changed-file ESLint and design lint are recorded in CHECKS.md.

No git, DOM tests, UAT/perf commands, installs, network, dependencies, shared trackers, protocol contracts or budgets changed. No commit, per the brief.

## Diff report

- `packages/netcode/src/peer.ts`: pre-decode aggregate ceiling, separate bounded action/non-action allowances, named protocol/rate/closed/callback refusals.
- `apps/web/src/view-channel.ts`, `browser.ts`: bounded revision translation, named mapper refusals, stop forwarding a rejected null value twice.
- `apps/web/src/host.ts`, `session-links.ts`: named entry/lifecycle/authentication/data/revision refusals and host-forward receipt.
- `packages/platform/src/session/index.ts`, `apps/web/src/session-adapter.ts`: queue-drop receipts and explicit disposal through active and loading-session cancellation.
- `packages/platform/src/game/drive.ts`, new internal `tap-receipt.ts`: named game filters/dedupe with one receipt for each refused action object, even on subsequent failure cleanup.
- Tests: modified `packages/netcode/src/netcode.test.ts`, `packages/platform/src/game/drive.test.ts`, `packages/platform/src/session/session.test.ts`, `apps/web/src/session-links.test.ts`, `apps/web/src/view-channel.test.ts`; added `apps/web/src/host-tap-entry.test.ts`. Plus this slice note and its evidence folder. Round 1 used no git inspection. Round 2 inadvertently ran read-only `git status --short` at entry despite the brief’s no-git rule; no further git commands or git mutations ran.

## Close-out and Requests

CTRL-001 / PLAT-030 / PERF-030: fixed two demonstrated valid-tap entry drops; added named DEV refusals through game validation and queue lifecycle; retained superseded counters and existing action timing. Implementation and scoped automated checks are ready for independent integrator review. Historical soak loss attribution and PERF-030 acceptance remain unproven pending a fresh soak.

Integrator: run `apps/web/src/session-adapter.controller-lock-swap.dom.test.ts`, `apps/web/src/rabakz-host.dom.test.ts`, `apps/web/src/host-kick-layout.dom.test.ts`, `apps/web/src/game-setup-host.dom.test.ts` and `apps/web/src/host-keyboard.dom.test.ts` for the changed lifecycle/host paths. No DOM file was edited or run here. Repeat the development soak and examine named host-drop receipts beside host-forward/applied for the three sent-answer classes; leave the separate empty-layout issue separate. Game-rule non-mutation diagnostics, if required beyond handler entry, need a Rabakz-owner issue.


## Round 2 — bounded receive protection (CTRL-001, PLAT-030, PERF-030)

The round 1 unlimited action exemption is removed. Named constants beside `createPeer` define these per-peer token buckets (one token per frame/message):

| Bucket | Initial/capacity | Refill | Scope / refusal |
|---|---:|---:|---|
| `RECEIVE_BURST` / `CONTROL_RECEIVE_HZ` | 240 | 60/s | Every control frame, **before either role’s decoder**; `peer-rate-limit` |
| `NON_ACTION_BURST` / `NON_ACTION_HZ` | 200 | 40/s | Host-bound decoded non-actions, including decode failures; `peer-rate-limit` |
| `ACTION_BURST` / `ACTION_HZ` | 40 | 20/s | Host-bound validated actions; `peer-action-rate-limit` |
| `RECEIVE_BURST` / `INPUT_RECEIVE_HZ` | 240 | 180/s | Binary channel, unchanged |

The original aggregate control parse ceiling is preserved exactly (240 burst, 60/s). Non-action delivery is stricter than before, never looser: 200 burst, 40/s. The difference reserves 40 initial frames and 20/s of aggregate capacity when non-actions consume **their own** allowance. An attacker continuing beyond that allowance can still exhaust the aggregate bucket; those frames must be refused before parsing, so no action exemption can apply there. Separate decoded buckets prevent non-action admission from consuming action tokens; they do not promise delivery through an aggregate flood. All branches remain bounded, including malformed input and phone-side host-message decoding. Refusals emit one named DEV receipt using raw data when decoding has not run.

Sizing uses the brief’s approximately 20 human taps/s upper bound, not a newly claimed human benchmark. The action bucket admits that sustained demand and 40 queued taps (two seconds at the bound) to accommodate event delivery bursts, while bounding downstream layout validation. Deterministic measurement in `netcode.test.ts`: after exhausting the action bucket, 200 actions spaced at 50 ms over ten seconds all dispatch, with zero added drop receipts. A same-clock 41-action burst dispatches exactly 40 and refuses one with `peer-action-rate-limit`; another non-action still dispatches; after one second exactly 20 of 21 further actions dispatch. This demonstrates replenishment and continued host responsiveness. The pre-decode test fills all 240 aggregate tokens, clears a spy on the real `decodePhoneMessage`, and proves subsequent action/malformed frames invoke it zero times. The real-host application test exhausts the 200-token non-action allowance (including the initial hello), then proves an eligible action reaches and mutates the game through the production host/session path.

### Phone control traffic audit

The complete `PhoneMessage` union is in `packages/protocol/src/channel.ts`: `hello`, `resume`, `set-name`, `action`, `control`, `leave`, `picker-input`. Non-action send sites and normal cadence:

- `packages/platform/src/reconnect/phone.ts`, `hello` / `request` / `receive`: one `hello` for initial join or one `resume` for a returning connection; a refused expired seat may send a fallback hello. Failed sends can retry on a host room update while awaiting admission. Successful sends clear awaiting; seated steady play sends **zero per second** from this path. Reconnection retries use exponential back-off, not a frame loop.
- `apps/web/src/phone.ts`, `saveName`: one `set-name` per explicit valid rename submission, zero automatic traffic during play.
- `apps/web/src/phone.ts`, `pickerInput`: one `picker-input` per explicit input, gated by connected leader, picker presence and not naming; no timer/frame resend.
- `packages/platform/src/reconnect/phone.ts`, `leave`: one `leave` on explicit departure, then terminal teardown.
- `control` is schema-supported but has no normal phone sender. Pause/resume/quit in `phone.ts` use `action` messages instead. There are no layout/view acknowledgement control messages.

Held buttons/stick/tilt use `inputSender.change` → `packages/netcode/src/input-sender.ts` on **kaki-input**, with held refresh around 60 Hz and immediate changes bounded by `INPUT_MAX_HZ`. `peer.ts` sends 12 startup binary pings 60 ms apart, then one per second on that same binary channel; pairing keepalives use the signalling WebSocket every ten seconds. None consume the control bucket. Console stick actions already suppress repeated direction keys in `phone.ts`; private option/card choices send per event, not per rendered frame. No normal phone non-action path was found that reaches 60 control messages/s, and no per-frame non-action sender defect was found to fix. Artificial test exhaustion establishes an entry-path behaviour, **not the real cause of the soak loss**. Fresh soak evidence is still required.

Round 2 changes only `peer.ts`, `netcode.test.ts`, the allowance setup/comment in `host-tap-entry.test.ts`, this note and evidence. The allowance regression now exhausts the stricter non-action bucket instead of requiring an action to survive an aggregate flood. Accepted round 1 revision translation, drive reasons and session queue receipts remain as reviewed.

Round 2 verification: the two affected test files passed 39 tests (`round2-tests.txt`); after adding the sustained-demand assertion, netcode alone passed 35 tests (`round2-tests-sustained.txt`). Both type-checks, ESLint on the three changed TypeScript files and design lint passed (the `round2-*` evidence files). No DOM tests, UAT/perf, installs, network, dependencies, commits or shared document changes. The existing integrator DOM list above remains the complete request; round 2 adds no DOM file.

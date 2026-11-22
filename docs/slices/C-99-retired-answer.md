# C-99 — Retired answer delivery

Requirements: RZ-006, PLAT-030, PLAT-032, CTRL-001, PERF-030.

## Scope and cause

X-08 Round 25 recorded nine enabled Rabakz answers on the phone's displayed
layout being refused as `superseded` after the host replaced it with an empty
layout. Both the wire bridge and session revision mapper assumed admission
required a matching current control; the final `driveStep` layout check would
also reject a forwarded answer. This prevented the game from naming its outcome.

## Change

The wire bridge and session validator admit enabled controls from only the
immediately previous successful layout for **500 ms** after replacement. The
retained control, value, disabled state and audience are checked. Missing,
disabled, expired and older retired controls remain refused. Unchanged-control
continuity continues to operate separately.

500 ms covers RZ-006's 250 ms plus delivery and scheduling margin. In the supplied
`round25-analysis/superseded.json`, calibrated `phone-sent` to `host-drop`
intervals for the nine cases are 4.504–11.355 ms. Thus 500 ms exceeds the rule plus
measured delivery by more than 238 ms. This is an admission window, never an
extension of the game's scoring window. The extract explicitly does not prove
the exact host layout installation time; no such precision is claimed here.

The session supplies host receive timestamps and preserves original game layout
identity. Retired actions carry `retired: true` and the original game revision;
`layoutRevision` also preserves identity when unchanged-control continuity
remaps the validation revision. Phone JSON cannot supply these fields. Rabakz
checks the original question revision, rather than trusting its reused option
index, and compares host receive times for the 250 ms tie rule. Existing direct
simulation inputs without timestamps retain deterministic simulation timing.

The generic optional `actionReason` hook admits/refuses validated retired actions;
games without it default to `closed`. The optional `actionOutcome` hook lets a
game name a queued action that its step did not apply. There is no Rabakz branch
in either platform or web session code. `docs/ARCHITECTURE.md` documents these
additive contract changes because current-layout validation alone cannot express
a game deciding a retired input's outcome.

Every valid session tap receives one reliable `action-receipt`, including game
refusals, session gates and queue disposal. It contains the original wire revision,
control/value and a nullable reason (null = applied). Game reasons such as `closed`
are returned directly; existing development refusal diagnostics remain available.
Receipts have their own message type, so they neither replace private views nor
advance layout/view counters. The phone retains its latest named receipt.

## Validation

Targeted unit tests cover the delayed N+1 phone delivery, retained N admission,
the inclusive 500 ms boundary, expiry, absent and disabled controls, older layouts,
and the equivalent platform validator. Rabakz tests cover host receive gaps of
100, 250, 251 and 400 ms, closed reveal and wrong-question identities, including
unchanged controls whose validation revision was remapped. The eight-player
session/bridge integration confirms both scoring at 100 ms and a reliable `closed`
receipt at 400 ms while the phone still shows the question.

Passing targeted suites: web session-links, session-links.rabakz, phone; platform
session and game drive; protocol messages; Rabakz rules, attack and retired-answer.
The existing rules conformance check passes, including purity, replay and late taps.
The older stale-tap expectations were updated where admission now belongs to the
game; direct-rule answer fixtures now use their actual question layout revision.
The synchronous send-view fixture consumes its queued callback before invoking it
so that receipt sends cannot redeliver the same fake incoming message recursively.

Both `pnpm exec tsc -b` and `pnpm exec tsc -b tsconfig.build.json`, ESLint on changed
TypeScript files, and design lint pass. Commands use
`VITEST_MAX_WORKERS=2 PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false` for tests and the
requested pnpm configuration for checks. Passing logs are under
`uat/evidence/C-99-retired-answer/`.

## Close-out

Implementation and targeted checks complete. No dependencies, shared trackers,
lockfile, PRD or game specifications changed. No git commands, browser DOM tests,
UAT/performance runs or full-workspace verify were run, per the round brief.
No commit was made because this brief explicitly prohibits git.

## Requests

Claude to review the additive game/session and reliable receipt contracts, then
run the authorised browser/UAT checks and recheck the X-08 soak outcomes during
integration. No browser or soak performance pass is claimed by this slice.

## Round 2 — independent review and D-442

Round 1 is retained. Requirements additionally exercised: RZ-004 and RZ-005.
Each all-wrong unlock increments `answerCycle`, carried by the generic optional
layout `inputEpoch`; the session stamps the original `layoutEpoch` onto the action.
Advancing a question resets the cycle. Layout revisions keep their existing monotonic
question/phase meaning. The original layout revision and epoch therefore distinguish `wrong-question` from `wrong-cycle`, even when a retained
enabled option is admitted by both generic validators. The double-tap integration
regression has seven locked players, A as the last wrong answer, an unlock/layout
replacement, then B on retained N eight milliseconds later; both a correct B and
another wrong B receive `wrong-cycle` without scoring or another penalty.

D-442 now applies equally to ordinary and retired inputs: any wrong answer after
the first correct one receives `closed`, with no cost. Correct answers within
250 ms still score across the deadline when the first correct answer arrived
before it; a deadline without a first correct answer closes as before. Existing
rule assertions expecting wrong-answer penalties or deadline-truncated ties were
updated. Receipts remain private to the answering connection; the integration
test checks that the wrong retired answer produces only that phone's receipt.

The peer queues up to 256 reliable receipts and retries every 25 ms while its
control channel is congested or unopened. Queue overflow explicitly reports
`receipt-queue-overflow` and closes the connection; invalid host shapes explicitly
report `invalid-host-message`. Neither case silently returns false. Control echoes
are sanitised to ASCII identifier characters, bounded to 144 characters, with an
`unknown` fallback, so malformed/long phone ids cannot invalidate a refusal.
`docs/ARCHITECTURE.md` records these receipt delivery/echo details and cycle identity.

The 100 ms retired-answer integration test now actually changes c8's layout before
the retained tap. Further tests cover an actual previous-question tap yielding
`wrong-question` (the fixture compresses only the reveal wait), 499 ms admission
and 501 ms refusal in the platform validator, wrong retired answers inside the
window, ordinary correct answers 251/400 ms late, the deadline exception and the
all-wrong cycle. Backpressure tests check ordered retry without duplicates and
explicit bounded-queue overflow. Malformed-control tests validate the receipts
against the real host protocol validator.

**X-08 / Round 25:** those nine presses would now receive named `closed` receipts:
they hit an empty, out-of-question layout. A named game refusal is an acknowledged
outcome for X-08/PERF-030; it is not an unacknowledged press or a scoring promise.

### Round 2 Close-out

All 305 targeted tests pass: 255 tests across nine regression files and all 50
Rabakz rules tests, including conformance (purity, replay, layout and late taps). Both type-checks,
ESLint on changed TypeScript files and design lint pass. Evidence is in the
`round2-*` files under `uat/evidence/C-99-retired-answer/`. No git, DOM tests,
UAT/performance runs, dependencies or shared trackers were used or changed.

### Round 2 Requests

Claude to review the round 2 fixes together with round 1, then perform the authorised
combined browser/UAT check and count named game refusals as acknowledged outcomes
in X-08. No browser or soak pass is claimed here.

## Round 3

RZ-004/RZ-006: a wrong press after the first correct answer consumes the player's
turn with a private `closedPick` flag. It changes neither score, wrong presses nor
worth and is absent from publicView. Admission queues that first press for the
pure deterministic step; actionOutcome reports `closed`. Subsequent presses are
refused `closed`, including a correct press inside the tie window. The original
zero-gain rule assertion is restored. Integration covers c1 correct then c2 wrong
in the same step, a seeded score of 200 unchanged, and c2's second correct press
receiving `closed`. The cycle regression also asserts exactly one wrong press.

PERF-030: recognisable actions now receive existing-path named receipts for
`view-revision-unmapped`, `view-channel-missing`, `host-closed-room`,
`host-invalid-message`, `host-inactive-attempt`, `host-start-abandoned`,
`host-no-session` and `peer-action-rate-limit` where the connection remains
available. Receipt ids are bounded/sanitised. Missing/disposed peers
cannot receive receipts. Unrecognisable or unparseable messages have no usable
action identity; aggregate `peer-rate-limit` is deliberately checked before
parsing and also has no receipt. Closed peers, input-channel drops and protocol
parse failures retain their existing drop diagnostics. No universal delivery
claim is made for those cases.

Only malformed action receipts report `invalid-host-message`; the browser counts
that code through the existing `error:host:session` counter. Tests cover both
malformed receipt reporting and browser counter delivery.

For X-08, install the phone's development-only `__kakiSoakPressReceipt` callback
(the same name as the host observer). `stage: 'phone-receipt'` supplies the latest
receipt's `controlId`, `reason` and `accepted` (reason null). Count a named refusal
as acknowledged. Callback failures cannot affect delivery; production builds
contain no observer or additional UI. PhoneView also retains actionReceipt.

### Round 3 Close-out

Targeted tests include protocol messages, phone and platform drive, with no DOM
or UAT/performance runs. All 548 targeted tests pass (including all 50 Rabakz rules/conformance tests).
Both tsc builds, ESLint on changed TypeScript files and design lint pass. Rounds 1 and 2 are
retained. No git commands, dependencies or shared tracker edits were made.

### Round 3 Requests

Claude to review and perform the authorised combined browser/X-08 checks. The
sandbox refused writing `/Users/randy/projects/personal/web-apps/kaki-arcade-wt/_briefs/C-99.r3.last.txt`
(outside writable roots); the summary copy is
`uat/evidence/C-99-retired-answer/C-99.r3.last.txt` for the integrator to copy.

## Round 4

PERF-030 / PLAT-030: session links no longer send action receipts for
`no-receiver` or `player-not-found`. The shell forwards lobby/team-setup actions
and new-connection rejoin claims here after handling them; neither absence gives
the session ownership of the outcome. Existing development drop diagnostics stay.

The shell-owned controls are `setting`, `teams-focus`, `teams-dismiss`,
`teams-toggle`, `teams-back`, `teams-start`, `teams-switch`, `teams-move` and
`rejoin-seat`. They are ignored before game-layout validation/forwarding, including
when a successful team start or rejoin synchronously makes a session available.
This also avoids false `no-layout`, `superseded` and downstream game refusals for
those controls. An earlier `player-disconnected` drop sends no receipt for these
shell controls either: room/team handling owns their outcome. `console-*` and
`remove-player` already return within host routing and never reach this bridge.
No success receipt is invented for shell actions.

Real game refusals keep their receipts, including `player-disconnected`,
`no-layout`, malformed data/value, `superseded` and the game's named outcomes.
The malformed-control receipt test now uses an active subscriber and a real
`no-layout` refusal rather than the non-owning `no-receiver` path. New regression
coverage checks a lobby team-setup tap, a rejoin claim from a connection without a
seat, shell actions with a live session/missing or stale layout, and a genuine
`superseded` answer receipt. The existing Rabakz integration retains its real
retired-answer `closed`, `wrong-cycle` and `wrong-question` receipt assertions.

### Round 4 Close-out

All 47 tests across session-links.test.ts and session-links.rabakz.test.ts pass.
Both requested tsc builds, ESLint on the two changed TypeScript files and design
lint pass. Final targeted output and exit code are saved in
`uat/evidence/C-99-retired-answer/round4-tests.log`; the other checks have adjacent
`round4-*` logs. Rounds 1–3 are retained. No git commands, DOM tests, UAT/performance
runs, dependencies, lockfile or shared trackers were used or changed.

### Round 4 Requests

Claude to review and run the authorised combined browser/X-08 checks. No browser
or soak pass is claimed. Round 4 summary: `docs/slices/C-99.r4.last.txt`.

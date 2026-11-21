# Round 16 — PERF-030 / NFR-REL answer:3 audit

Extract: `answer3-audit.json`, copied selectively from the two supplied perf.json
files. No browser run or historical artifact was changed.

Both questions have four answers. Phone 8 in cycle6 has Bat/Cat/Dog/Butterfly;
phone 3 in soak30a has Qatar/Kuwait/Jordan/Lebanon. Index 3 is plain, not disabled;
indices 0 and 2 are disabled. The timer has 19,633 / 19,517 ms remaining.
`controllerLayout()` in games/rabakz/src/rules/views.ts maps the actual question
options; it only marks index 3 plain while the player is eligible, has no pick,
and index 3 is not in state.wrong. Thus neither a nonexistent fourth option nor
an already-answered player explains the press-time UI.

The repeatable evidence is a stale-layout window:

| Run | Phone press (calibrated epoch ms) | Host replacement layout/view sent | Phone replacement received |
|---|---:|---:|---:|
| cycle6 | 1795283368568.599 | layout 193: 1795283368567.0645; view 213: 1795283368567.1643 | layout 193: 1795283368684.8213; view 213: 1795283368686.621 |
| soak30a | 1795284563369.8354 | layout 197 / view 219: 1795284563369.0486 | layout 197: 1795284563477.0771; view 219: 1795284563478.677 |

The phones still displayed layouts 192 / 196 when pressing. Host sends occurred
within the saved 2 ms timing uncertainty of each press, and replacement receipt
was approximately 110 ms later. Host revision state can therefore invalidate the
still-visible button before its press arrives.

Code path: phone controller choose -> apps/web/src/session-links.ts
`control()` -> exact `viewRev !== views.get(id)` or `rev !== layout.wire` guards
-> silent return before `receive({type:'tap', ...})` -> no action reaches
packages/platform/src/session/index.ts's tap queue -> no action in Rabakz's step.
The platform also removes old wire mappings when a game revision advances.
Rabakz rules/flow.ts accepts string indices 0..3, then checks eligible/pick/wrong;
its question closes before inputs when the 250 ms first-correct tie window ends.
A question can therefore close with most of the displayed timer remaining.

This is a product fault in the enabled-control/revision transition path, not a
three-answer question or a harness rule exemption. A displayed enabled control
can silently do nothing. The exact rejecting guard and whether this particular
replacement was question reveal versus another state update are not proven:
the saved receipts contain revisions, not replacement layout bodies or outgoing
action payloads/host rejection receipts. `hostPressedMs` is a harness marker
before touch, NOT a transport receipt. `clearedMs` confirms a neutral input frame,
NOT acceptance of the answer. Do not claim these fields prove host receipt.
The code and timestamps identify the revision race as the supported cause;
they do not establish that Rabakz answer() ignored a delivered valid action.

Keep both null appliedMs observations failing PERF-030. No eligibility filter,
retry, or timing forgiveness was added to conceal them. Integrator follow-up:
retain outgoing action revisions and rejection reason plus replacement layout
contents to distinguish the exact guard and rule transition, and fix product
acknowledgement/transition behaviour in its owning lane.

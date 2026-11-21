# C-49 — Accept unchanged stale taps

## Goal
Prevent an enabled phone tap being lost solely because wire, view or game revisions advanced in flight (D-345).

## Requirement IDs
NFR-REL; PLAT-030 and PLAT-031 (generic controller transport and layout delivery).

## Acceptance
- A stale tap on an unchanged, currently enabled control reaches the game with the current revision.
- Missing, disabled or changed controls remain silent to the game and increment `tapDrops.superseded`.
- Current-revision transport behaviour remains unchanged.
- Four-answer layouts preserve answer `3` when another player's update advances the revision.
- History is bounded and no game-specific logic enters the platform.

## Implementation
`apps/web/src/session-links.ts` retains the current and previous successfully sent layouts per phone. Stale wire/view actions require a known layout, a non-future view revision and the shared `unchangedTap` predicate. Safe actions use the current session revision. Subscription changes discard the previous layout, preventing recovery across sessions; disconnect/stop discard all layouts.

`packages/platform/src/session/index.ts` retains four successfully sent layouts per seat (including current), rather than removing every old game revision. Stale actions require matching control kind and tap descriptor, and current action validity; safe actions use the current game revision. The existing tap signature covers option ids/labels, grid descriptors and card identities; swipe labels are checked explicitly. Checks concern the tapped control so unrelated changes do not invalidate it. Both layers expose a small host-only `tapDrops.superseded` counter without console output or game notifications.

Rabakz rules are untouched: a delivered action is still subject to the game's current question/closure checks. Descriptor comparison cannot distinguish two phases with identical descriptors; this is the conservative descriptor fallback authorised in D-345, without adding game-specific phase knowledge.

## Verification and evidence
See [REPORT.md](../../uat/evidence/C-49-stale-tap-accept/REPORT.md). Both changed test files pass (51 tests), both requested type-checks pass, changed-file ESLint passes and design lint passes. No browser/DOM tests, UAT, performance run, installation or network access performed.

## UAT script (integrator batch)
Run a real Rabakz question with four answers and delay an answer `3` action across another player's update. Confirm the unchanged enabled answer arrives with the current revision. Repeat across a closed question/changed options and confirm no answer is applied. Inspect host `tapDrops.superseded` for rejected transitions and retain outgoing action revisions and replacement layout bodies. Browser evidence remains pending integrator UAT; the existing X-08 soak failures remain failures.

## Out of scope
Rabakz rule changes, retries, transport acknowledgements, UI changes, shared trackers and soak threshold changes.

## Close-out
- Code: `apps/web/src/session-links.ts`, `packages/platform/src/session/index.ts`.
- Tests: `apps/web/src/session-links.test.ts` (six stale wire/view cases plus existing current-tap coverage); `packages/platform/src/session/session.test.ts` (four game-revision cases, including another player's update and delivered revision assertion).
- Evidence: `uat/evidence/C-49-stale-tap-accept/REPORT.md`.
- Review and real-device UAT: pending integrator.
- No git commands or commit performed, as explicitly instructed for this round.

## Requests
None. Integrator to review and run the batch UAT/soak before marking NFR-REL complete.

# C-85 — Team-match Menu ignored

Requirements: PLAT-020, CTRL-001, RZ-012 (held-admission coverage: PLAT-008).

## Outcome and cause

Round 2 establishes a reproducible cause other than a flooding sender: **a backwards host clock subtracts tokens from every peer receive bucket**. `browser.ts` supplies `Date.now()`; `peer.ts` previously used signed elapsed time to refill. A nine-second rollback makes an otherwise full aggregate bucket negative and also makes the action bucket negative. Sparse Menu presses then produce exactly rerun10b's three `peer-rate-limit` drops, one `peer-action-rate-limit` drop, and acceptance on press five, 7.4 seconds later. No flood is needed. The C-17 script repeatedly installs and advances the host clock before Menu. Actual per-peer clock deltas were not captured in the supplied browser receipts, so the browser rerun must confirm this attribution.

Fix: clamp elapsed refill time to zero on rollback and rebase the timestamp. A rollback grants no refill and removes no existing tokens. All burst/rate ceilings and genuinely stale console revision fencing remain unchanged. Existing netcode flood tests pass.

The held phone was already admitted in rerun10b: I opened `69-phone3-failure.png`, which visibly shows Cloud, seat 3, Connected, and Fern chooses. The timeout is a stale UAT selector: picker remotes render `.ka-controller-seat`, whereas `.phone-badge` belongs to the lobby page. C-17's seat assertions now accept either shell. No admission production change is warranted.

## Phone control traffic audit

- `apps/web/src/phone.ts`: every reliable send is an explicit user command (seat claim/removal, Menu, settings, team choice, picker selection, name), controller discrete event, or reconnect handshake. Publishing room/layout/private views only updates local state. Held input and neutralisation call `inputSender.change`, on the separate sampled input channel.
- `packages/platform/src/reconnect/phone.ts`: hello/resume on channel opening; retry after a refused/failed request when an eligible room update arrives; timed reconnect with exponential back-off from 1 to 30 seconds. A seated phone clears `awaiting`, so room updates do not repeat handshakes. No answer retry loop exists.
- `apps/web/src/phone-route.tsx`: sends originate in click/control callbacks; its effects manage lifecycle, wake locks, images, sizing and focus. Rendering a new view does not send an answer/team choice. Console stick routing suppresses unchanged directions; pad and face controls require press events.
- `packages/controller-kit/src/layout-renderer.ts`, `button-input.ts`, `buttons.ts`, `stick.ts`, `motion-parts.ts`: discrete pointer/keyboard callbacks send; animation/layout/private-view effects do not send. Tilt/shake callbacks use sampled input rather than reliable actions. Timer animation renders locally.
- `games/rabakz/src/rules/views.ts` builds declarative private views/layouts, without network effects. Team views in `apps/web/src/team-setup.ts` are data. `menu-controller.ts` builds the selection remote and maps explicit press/stick changes. No per-view, per-frame answer or team re-send was found.
- The supplied phone send counters advance by exactly one for each failed Menu attempt (38→39→40→41→42), further contradicting the inference that the named drop reasons alone prove a sustained control flood.

## Regression and measured rates

`apps/web/src/team-match-menu.test.ts` now runs three complete real phone/reconnect instances through real host peers, revision mappers, host, session links, adapter, session runner and game modules. RTC delivery is synchronous and fake; signalling, rendering, assets and frame scheduling are injected. The test uses prepared Rabakz questions and 60 Hz frame updates with advancing clock time.

Over ten seconds of Rabakz question updates, each seated phone sends exactly one answer action: **0.1 control messages/s average, peak 1 in a second, zero non-action messages/s**. In the denied-running-join variant the held phone sends **zero** over the same window. That is substantial headroom under both the 60/s aggregate and 40/s non-action allowances; action traffic is also below 20/s. The held variant uses Rabakz teams with the host running-join admission gate explicitly disabled, because production Rabakz supports running joins. It requires waiting with no seat during play, then a connected seat 3, three host players, lobby phase and picker screen after the leader's real pause/quit commands.

A separate Rabakz rollback variant exercises five Menu commands spaced 1.85 seconds apart after a nine-second rollback. Before the production fix it fails with precisely the supplied drop sequence; after the fix all five commands pass. The ordinary Rabakz team, Wok Kaki versus and Ali Bomb comparisons pass too. A superseded console revision is still explicitly refused.

## Verification

Evidence: `uat/evidence/C-85-team-match-menu-ignored/round2-*`.

- `round2-diagnostic.txt`: four diagnostics pass on original production code, including an assertion of the exact sparse-traffic refusal sequence.
- `round2-before-fix.txt`: changing the rollback acceptance requirement to all accepted fails before the production fix (3 pass, 1 fail).
- `round2-tests.txt`: targeted application and existing netcode tests pass (40 tests); subsequent strengthened traffic assertions and held variant pass in `round2-final-tests.txt` (5 tests).
- Both type-checks, changed-file ESLint and design lint pass; commands in `CHECKS.md`.

No git commands/commits, DOM tests, full verification, UAT/perf, installs, network, dependencies, trackers, contracts or lockfile changes. Round-one diagnostic limitations remain historical; its initial no-fix outcome is superseded by this round's failing-before-fix regression.

## Close-out and Requests

Implemented and ready for integrator review; browser UAT remains outstanding. No flooding sender has been established and no sender suppression was added. Review the bucket rollback fix and the stale C-17 selector independently.

Integrator DOM files: `apps/web/src/host-keyboard.dom.test.ts`, `apps/web/src/game-setup-host.dom.test.ts`, `apps/web/src/rabakz-host.dom.test.ts`, `apps/web/src/phone-setup.dom.test.ts`, `apps/web/src/rabakz-phone.dom.test.ts`, `apps/web/src/phone-rejoin-resume.dom.test.ts`. No DOM source/test was changed or executed here. Run C-17 with receipts, verify immediate Menu acknowledgement after host clock manipulation, and verify held-phone admission using the corrected seat selector. Retain host clock deltas if any rate-limit refusal recurs.

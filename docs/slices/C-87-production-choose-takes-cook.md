# C-87 — Production Choose takes the cook

## Goal and requirements

One Choose selects the Wok Kaki level and leaves every cook unready until a fresh press (TR-061, TR-064, CTRL-001, PLAT-030).

## Cause

C-81 guarded the buffer passed to `createSession`, but exposed the underlying buffer to `sessionLinks`. When the selected round replaces the level selector, the real transport unsubscribes, pauses and removes its input receivers. Its next subscription creates a new `createHostInput` for each unchanged phone channel. That constructor calls `buffer.reset` on the exposed buffer, outside C-81's guard. This forgets both the consumed Choose and its sequence history. The next held-state packet, including its carried button history, then becomes a fresh press in the cook picker even when it arrives after picker registration has finished.

The C-81 fixture used a stub transport which never recreated a receiver, so it missed this path. This is not a production-only branch: production's quick hand-off exposes the same channel-history fault. The regression disables DEV diagnostics and reproduces that ordering without a duplicate pointerdown or a phone resend on layout change. No evidence establishes a second physical event as the cause.

## Change and acceptance

Move the registration reset guard onto the buffer shared by the session and the real host transport. During selected-round registration both reset callers preserve channel history. Outside that synchronous registration, ordinary starts, stops and reconnect resets retain their existing behaviour. No debounce, timeout, protocol change or controller-kit change; C-79's lost-up recovery remains intact.

`apps/web/src/production-choose.test.ts` drives `createPhone` → `createPhoneInput` → real `sessionLinks`/`createHostInput` → the adapter and Wok Kaki registration. It covers one and two seats with immediate assets, waits for picker registration before delivering subsequent held packets, checks every pick remains unready and checks a fresh press after release takes the leader's cook. The one-seat regression enters the tutorial without the fix; the two-seat regression readies the leader without the fix.

## Verification and evidence

- `uat/evidence/C-87-production-choose-takes-cook/before.txt`: both regression cases fail with the shared reset guard disabled.
- `uat/evidence/C-87-production-choose-takes-cook/after.txt`: the regression and existing adapter suite pass (30 tests).
- Both TypeScript builds, changed-file ESLint and design lint: see `checks.txt` in the same evidence folder.
- Every Vitest invocation used `VITEST_MAX_WORKERS=2` and `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`. No DOM tests, whole-suite verification, UAT, performance runs, installs, network or git commands were run.

## Integrator UAT and DOM coverage

Run `apps/web/src/session-adapter.controller-lock-swap.dom.test.ts`, `apps/web/src/tabao-cook-picker.dom.test.ts` and `apps/web/src/phone-coverage.dom.test.ts`. No DOM files were changed. Re-run production T-08-controller / T-17-one-level with two phones: one Choose must leave every cook unready; a fresh Take must ready the leader. Capture the TV and phone at both steps. Include the one-phone tutorial gate. Browser validation remains pending; no browser evidence is claimed.

## Out of scope

Controller artwork, game rules, wire contracts, unrelated selection flows and shared trackers.

## Close-out and Requests

Code: `apps/web/src/session-adapter.ts`. Regression: `apps/web/src/production-choose.test.ts`. Requirement IDs and evidence are listed above. Implementation complete, subject to integrator review and production browser validation. No separate app fault found. No commit made because the brief prohibits git. Requests: integrator runs the named DOM files and UAT, reviews and commits the slice.

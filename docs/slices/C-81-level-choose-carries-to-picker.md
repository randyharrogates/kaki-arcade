# C-81 — Choose carries into the cook picker

## Goal and requirements

One physical Choose press selects the level once, leaving every cook unready until a fresh press (TR-061, TR-064, CTRL-001, PLAT-030).

## Cause

The selected-level asset hand-off in `apps/web/src/session-adapter.ts` stopped the selector session, removed every input-buffer slot, then created a new session which reset those slots. The phone's next packet still contained the held face-right button. With its input history erased, the host interpreted that same held button as a new press in the cook picker. With one player this immediately entered the tutorial; with three it readied the leader.

The controller-kit button target sends press on pointerdown and captures the corresponding release callback; it does not deliberately choose twice. `phone.ts` maps button presses to held bits and releases to neutral input. Level selection and cook picking both consume face-right `pressed` from sampled frames, in separate steps. The existing revision guard checks reliable actions, not these binary held-state packets, so increasing `pickRevision` did not protect this transition. This is a channel-history reset, rather than a reliable action being applied to two phases in one step.

## Change

Keep buffer slots, sequence numbers and held state when starting the selected round. Discard accumulated edges at hand-off and skip only the new session's synchronous initial registration resets. Subsequent reconnect resets retain their normal behaviour. Ordinary starts/stops still remove input slots. No protocol or package contract changes.

## Acceptance and verification

The non-DOM regression uses the real session adapter and Wok Kaki registration for one and three players, including deferred asset loading. A single Choose enters the picker with every pick unready; held packets during loading and after hand-off do not ready anyone; release does not ready anyone; a second fresh press takes the leader's cook. The one-player case remains in the picker until that fresh press, then enters the tutorial.

Evidence: `uat/evidence/C-81-level-choose-carries-to-picker/before.txt` reproduces both failures without the fix; `after.txt` records the passing changed-file suite (28 tests). Both TypeScript builds, changed-file ESLint and design lint pass. No git commands, DOM tests, UAT, performance runs, installs or network access were used. Vitest ran with `VITEST_MAX_WORKERS=2` and `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`.

## UAT script for the integrator

Re-run T-17-one-level and T-10-tutorial. Tap Choose once on level selection and capture picker entry with every cook unready. Release, then press Take afresh. The one-player tutorial must start only on that second press. The supplied rerun9 logs describe the original failure; no new browser evidence is claimed here.

## Out of scope

Controller artwork, game rules, wire-format changes, shared trackers and unrelated selection flows.

## Close-out and Requests

Implementation and permitted checks complete; integration review and browser validation pending. Integrator: run `apps/web/src/session-adapter.controller-lock-swap.dom.test.ts` for the affected adapter's existing DOM coverage, plus the T-17/T-10 UAT checks above. No DOM files were edited. No commit was made, as the brief prohibits git.

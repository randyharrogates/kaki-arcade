# C-62 — Wok Kaki cook-picker status fit

Requirements: CTRL-001, PLAT-025, TR-061, TR-064. Decisions: D-355, D-394, D-397. Round 1.

Goal: retain each Wok Kaki selection heading's full meaning within the existing phone header, including 667 × 375 landscape and 390 × 844 portrait.

Acceptance: cook names and take, ready/release, taken-seat and team-confirm statuses fit C-53's pure character budget; level-selection headings are included; D-394's single 50 px landscape bar remains. The existing DOM overflow assertion is retained.

## Change

`games/tabao-rush/src/rules/cook-picker.ts` now publishes:

- `{cook} · ○ to take`, replacing `You are on {cook} · Circle to take`.
- `Ready · × to release`, replacing `Ready · Cross to release`.
- `Team: {count} · ○ to confirm`, replacing the long team-size instruction.
- `Taken by Seat {seat}` remains unchanged.

Circle/Cross match the visible controller symbols; action verbs and “to” remain explicit. The TV continues to show the full team-size and control instructions. No layout, geometry, simulation input or control behaviour changes.

`packages/controller-kit/src/header-fit.test.ts` exercises actual game layouts for all eight cooks (including longest name Songkok), ready/unready and taken/available combinations, missing-pick fallback, all team sizes and both co-op/versus level selectors. The level selector's sole header is `You choose the level`; follower `choose-wait` text is body text, not a header. Ready is the locked/waiting picker state; there are no separate locked or waiting heading strings in this implementation.

The fixture uses C-53's 13 px half-em estimate with connection/actions reserved: a 22-character budget at 667 px, also checked at 844 px. Portrait uses the existing full-width second row at 390 px. The longest new form is 21 characters. This estimate is browser-free and does not prove font rasterisation fit.

The picker unit expectations and only the changed heading literal in `host/cook-picker.dom.test.ts` are updated. Its overflow assertion is untouched.

## Verification and evidence

See `uat/evidence/C-62-cook-picker-status-fit/REPORT.md` for check results.

## Close-out and Requests

Implementation complete for integrator review on `issue/C-62-cook-picker-status-fit`. CTRL-001 / PLAT-025 are covered by the pure header-fit and existing web header-status tests; TR-061 / TR-064 by the picker unit suite and actual-layout fit inventory.

Integrator request: run the unchanged DOM fit assertion at 390 × 844, 667 × 375 and 844 × 390; visually inspect take, Ready/release, taken-seat and team-size states with Songkok, plus leader/follower level selection. Confirm symbol clarity and full text without ellipsis. Browser/DOM tests, UAT and performance runs were explicitly excluded from this round. No git commands or commit, installs, network, shared tracker or protected-document edits.

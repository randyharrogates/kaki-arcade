# C-56 — waiting panel and final hint, round 1

Requirements: CTRL-001, PLAT-034, PLAT-008 rejoin wait. Decisions: D-355, D-400.

## Changes

The rejoin wait now owns the phone viewport through the existing Overlap veil,
rather than opening a Players popover over the remote. It is a region labelled
by an h2 containing the waiting message. The controller is inert and its output
callback is guarded for the entire waiting state, including the countdown.
The underlying shell is hidden to prevent text showing through the veil.

Carry on without them, Players, Leave and player removal sit outside the inert
controller. Carry on remains leader-only and disabled during the resume countdown.
Players focuses the first player row in the visible list. Landscape uses the
existing golden column token; portrait stacks actions above a bounded player list.
The action column and player list can scroll independently on constrained screens.
The veil uses the existing motion and one panel surface treatment with UI tokens.

GameFinalHint and Results now say “○ Leader continues”. The keyboard final hint
remains “Enter: Continue”. No occurrences of the old copy remain in apps or games.

## Validation

Opened the supplied X-14 failure screenshot. The non-DOM VNode test checks the
waiting heading and region label, inert controller, live carry/leave callbacks,
Players action and removal callback. Final-hint tests cover remote and keyboard.

Passed: targeted unit tests (3 files, 44 tests), both requested tsc builds,
ESLint on changed TypeScript files and design lint (741 files scanned).
Evidence: `uat/evidence/C-56-waiting-panel-final-hint/checks.txt`.
ESLint inadvertently started while the build type-check was finishing; both passed.
No browser/DOM tests, UAT, perf, installs, network or git commands were run.

## Close-out

Implementation and automated checks complete. No commit, per the explicit no-git
instruction. Protected documents, trackers and lockfile were not edited.
Visual viewport fit remains for the integrator's browser review.

## Requests

Integrator: review the waiting veil at 568–932 px landscape and 375–430 px portrait,
including long names, eight players, removal confirmation and resume countdown.
Confirm covered controller presses cannot act, waiting actions remain usable,
and the remote/keyboard final hints match D-400. Record browser evidence and
update shared trackers during integration.

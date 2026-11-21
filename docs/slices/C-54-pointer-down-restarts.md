# C-54 — Pointerdown restarts

## Goal

Recover a fresh controller press after a previous pointer release was missed.

## Requirement IDs

CTRL-001, CTRL-002; RZ-003 and RZ-004 (phone answer input only).

## Acceptance

- A second pointerdown with the same pointer and option releases old ownership and presses again.
- A second pointerdown on another control releases the previous control and presses the new one.
- Two real simultaneous fingers on one control produce one press and release only when the last lifts.
- Stale ownership from another pointer cannot suppress a fresh primary pointer sequence of the same device type.
- Blur, visibility loss and binding teardown still release held controls.

## Implementation

`packages/controller-kit/src/button-input.ts`: before routing an accepted primary-button down,
remove that pointer's previous ownership with `route(pointerId, null)`. Track pointer type in
`active`. A primary pointerdown indicates a fresh sequence for that pointer type; a mouse down
with `buttons === 1` also establishes exclusive mouse ownership. Remove stale peers of that
type, then reconcile router ownership against `active` through `retain`. Preserve other device
types and secondary touch pointers. Route the new control after reconciliation. Move routing
retains its existing slide behaviour.

No timeouts or guessed press lifetimes are used. A secondary touch cannot establish whether
another touch is stale; its peer remains until release, a new primary sequence, blur, hidden
visibility or teardown provides evidence to clear it.

## Regression evidence

Before changing production code, added injectable EventTarget regressions to
`packages/controller-kit/src/buttons.test.ts` and ran that file against the original router.
[red.txt](../../uat/evidence/C-54-pointer-down-restarts/red.txt) records four failures:
the repeated `answer:2` press produced only `+answer:2`, missing both release and second press;
fresh primary touch, mouse and pen pointers were also suppressed by stale ownership. The
other-control case already passed on the original code.

After the fix, the two button test files pass: 26 tests total. Added cases cover repeated same
and different controls, two simultaneous touches with release after the last lift, and stale
other-pointer recovery for touch/mouse/pen. Existing parameterised tests cover blur,
visibilitychange, pointercancel, lostpointercapture and unmount cleanup.

## Layout and binding lifecycle audit

- `games/rabakz/src/rules/views.ts` builds the `answer` options control with stable numeric
  option IDs; wrong/chosen answers become disabled. `answer:2` is option ID `2` under this control.
- `packages/controller-kit/src/layout-renderer.ts`, `LayoutEngine`, keys outer parts by control
  ID and kind, not layout revision. `Part` keys each option/grid `Target` by item ID or index.
  A revision with matching keys therefore reuses the target and its router.
- `Target` installs `bindControlEvents` in a layout effect with `[]` dependencies, reading
  current props through `latest`. Changes to option state, label or layout geometry do not
  reinstall the binding. Hiding/disabling a surviving target during a press can leave the old
  ownership if browser release events are missed; a later down now recovers it.
- Removing/replacing a keyed part or target invokes the effect's returned binding disposer.
  `bindControlEvents` calls `clear()` before removing listeners; this clears `active` and
  `router.clear()` releases the last owner of each control. `Target.onRelease` clears visual
  feedback and any stored held-button output callback. Options emit `choose` on press and do
  not send a separate protocol release.
- `packages/controller-kit/src/buttons.ts`, `Controls`, likewise returns the binding disposer
  from its mount layout effect. Its router survives ordinary rerenders; actual teardown clears.

No lifecycle code change was needed. This is a source audit plus injectable cleanup tests;
no browser behaviour or soak outcome is claimed as verified.

## Validation

Checks ran sequentially with `VITEST_MAX_WORKERS=2` and
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`:

| Check | Result | Evidence |
| --- | --- | --- |
| `pnpm exec vitest run packages/controller-kit/src/buttons.test.ts packages/controller-kit/src/buttons-wiring.test.ts` | Pass, 26 tests | `uat/evidence/C-54-pointer-down-restarts/unit.txt` |
| `pnpm exec tsc -b` | Pass, exit 0 | `uat/evidence/C-54-pointer-down-restarts/typecheck.txt` (no diagnostics) |
| `pnpm exec tsc -b tsconfig.build.json` | Pass, exit 0 | `uat/evidence/C-54-pointer-down-restarts/typecheck-build.txt` (no diagnostics) |
| `pnpm exec eslint packages/controller-kit/src/button-input.ts packages/controller-kit/src/buttons.test.ts --max-warnings 0` | Pass, exit 0 | `uat/evidence/C-54-pointer-down-restarts/eslint.txt` (no diagnostics) |
| `pnpm run lint:design` | Pass, exit 0 | `uat/evidence/C-54-pointer-down-restarts/design-lint.txt` |

## UAT script (integrator, pending)

In a Rabakz question with only answer option 2 enabled, press that option, replace/hide its
layout while held and omit the release, then press it again. Confirm the next press sends an
answer and receives a host receipt. Repeat across a question/layout revision. On a real touch
device, hold one control with two fingers and confirm one press and release after the last lift.
No DOM/browser tests, UAT, performance runs, network, installs or git commands were run, per brief.

## Out of scope

Host answer rules, receipt transport, protocol contracts, UI design, and shared trackers.

## Close-out

Implementation and targeted verification complete for CTRL-001/CTRL-002 and the RZ-003/RZ-004
input path. Code: `packages/controller-kit/src/button-input.ts`. Tests:
`packages/controller-kit/src/buttons.test.ts` (C-54 recovery group and existing clear cases),
plus unchanged `buttons-wiring.test.ts`. Evidence: `uat/evidence/C-54-pointer-down-restarts/`.
Independent review and integration UAT remain with Claude. No commit made: the brief forbids git.

## Requests

None for implementation. Integrator to review, run the batch UAT/soak, commit and update trackers.

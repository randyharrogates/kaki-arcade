# T-19 — First Ready, round 2

CTRL-005, CTRL-006. Round 1's picture-gate diagnosis was incorrect. The supplied
`uat/evidence/T-10-tutorial/t19-round3/run.json:34` (also :95 and :112) still records
leader 2 presses, others 1, with no click timeouts. No browser/UAT was run in round 2.

## Cause

The controller was exposed before its input sender was enabled. `createSession()` emits
initial output synchronously (`packages/platform/src/session/index.ts:294`), inside
`apps/web/src/session-adapter.ts:118`. Only afterwards does the adapter await assets (:168),
detail (:173) and mounted host-screen readiness (:182). `apps/web/src/host.ts:282` waits
for that entire start promise before publishing room phase `playing` (:286).

Previously `apps/web/src/phone.ts:293` exposed a controller whenever a layout existed and
team setup was cleared, including during room phase `lobby`. `phone-route.tsx:95` mounted
it after the wake handoff. Ready was hit-testable after pictures settled, yet
`phone.ts:234` silently returned because the room was still in `lobby`. No action reached
the host. This accounts for a completed click without a Ready acknowledgement.

This is an ordering race, not a special leader rejection. In
`uat/slices/T-10-tutorial.mjs:88`, the leader presses Pick a game, Select and Start, then
immediately enters `readyAll` (:94). The replay path also readies immediately after Play
again (:194 onwards). `tools/uat/harness.ts:191` visits phones sequentially; phone 1 is
always the first to encounter the preparation window. Its retry waits up to 2 seconds
(:183) before another click; phones 2 and 3 are visited only after its acknowledgement.
That explains the same first-phone pattern on new rooms, replay and reduced motion.
The existing UAT contains no packet/phase trace, so confirmation of the exact timing in
that recording remains with integrator UAT; the startup ordering and dropped-input
window are reproduced deterministically by the new unit fixture.

## Leads checked

- Picture loading: an inert subtree cannot complete the recorded hit-tested click;
  harness :179–180 records timeouts separately. Restore the T-09 gate and its comment
  (`phone-route.tsx:177`, :205), and delete the mocked round 1 test.
- Header action / tutorial offer: `games/tabao-rush/src/rules/game.ts:147` introduces
  Skip tutorial only after the pick phase; picker layout (`rules/cook-picker.ts:25`)
  has no leader-only action. The team-setup envelope suppresses the controller entirely
  (`phone.ts:296`), rather than consuming a first press.
- Setup, wake and Overlap: `phone-route.tsx:75` and `phone-wake.ts:30` await release before
  mounting the shell; they do not intercept pointers. The controller is a top-level
  return (:95), outside the setup Overlap (:99). Outgoing Overlap layers are inert
  (`Overlap.tsx:77`). These can delay mounting/hit testing, not enable the sender's
  room-phase gate. The race survives any handoff that finishes before host preparation.
- Ready selection fade: `packages/controller-kit/src/layout-renderer.ts:53` creates a
  ghost only after selection changes. It is inert, aria-hidden and pointer-events none
  (:60–62). The real Target gives feedback and outputs on pointerdown (:82–87), before
  that selection acknowledgement. It cannot explain the initial unsent action.
- Layout revision / seating: init seats every pick before output (`game.ts:73–74`).
  `pickRevision` changes on picks or all-ready (`cook-picker.ts:21`), not idle startup.
  The phone sends the rendered layout revision (`phone.ts:247`), app links translate
  it (`session-links.ts:65`), and platform maps it back (`session/index.ts:371–372`).
  The reproduced loss occurs earlier, at `phone.ts:234`, with no wire action to reject.
  No revision guard was weakened.
- Fullscreen / focus / audio / menus: fullscreen observes passive capture listeners
  (`phone-fullscreen.ts:44` onwards), with no preventDefault/stopPropagation. The leader
  already had seated gestures before Ready, whereas others had fewer. Focus movement
  in `phone-route.tsx:190` concerns only blocked veils. The normal controller has no
  startup audio unlock or popover that intercepts Ready. Kit page lock cancels gestures,
  dblclick and contextmenu, not pointerdown (`packages/controller-kit/src/lock.ts:16`).

## Fix and tests

`apps/web/src/phone.ts:296` now requires an active room phase (`playing` or `paused`)
before exposing a controller. The existing starting screen remains until then. Pause
and disconnect presentation, sender guards and host authority are preserved. No game
knowledge was added to shared packages. T-09's preload barrier is restored.

`ready-start.fixture.ts` uses the real session adapter, Tabao Rush, phone sender,
view channel and session links. It defers host assets after initial layout delivery.
`ready-start.test.ts` presses once at the first available controller, then asserts exactly one
sent and accepted Ready, including the selected acknowledgement.
The old selector exposes a controller during the deferred window; that one press is
dropped by the real sender and the sent/accepted counts remain zero.
Existing phone selector tests now explicitly supply the authoritative playing message.

`ready-start.dom.test.ts` follows the neighbouring Vite/Playwright pattern: real DOM,
leader controller, real kit pointer handler, starting overlap and Ready selection fade,
55 px bounds, held feedback, inert ghost, one sent action and one host-accepted Ready.
Only picture resolution is replaced with settled text fallbacks. **Do not run here**;
the integrator must execute this test and the live tutorial UAT. This fixture exercises
the controller mounting decision and press path, not browser wake-lock timing.

## Close-out and Requests

Implementation complete; browser confirmation pending integrator execution. No installs,
network, commits, trackers, contracts or lockfile changes. Supplied round 3 evidence is
left untouched. Check results are recorded below after the sequential checks finish.

Sequential checks, all with `VITEST_MAX_WORKERS=2`, each completed within 15 minutes:

- `pnpm exec vitest run apps/web games/tabao-rush --exclude '**/*.dom.test.ts' --exclude '**/layout-fixtures*' --exclude '**/team-polish*' --exclude '**/*browser*.test.ts'`: 99 files, 1,034 tests passed, 161.08 seconds. No shared package was changed.
- Temporarily restored the old selector: the regression failed with **0 sent actions, expected 1**. Restored the fix; final focused run of `ready-start.test.ts` and `phone.test.ts`: 2 files, 98 tests passed.
- `pnpm exec tsc -b tsconfig.build.json`: passed, including final recheck after test edits.
- ESLint on all six changed/new TypeScript files: final run passed, 0 errors/warnings. Initial fixture type-style findings were fixed.
- `git diff --check`: passed. DOM test was typechecked/linted only, never executed.

## Round 2b — DOM fixture picture gate (CTRL-005, CTRL-006)

Fixture only: the former picker message in `ready-start.fixture.ts:38` supplied an
empty `blurb`. `packages/protocol/src/channel.ts:305` requires 1–89 characters;
`packages/platform/src/reconnect/phone.ts:124–125` silently rejects the whole message.
Thus `view.picker` remained null. `phone-route.tsx:145–146` derived an empty game ID
and skipped preloading entirely, even with the working Vite stub. The picture-bearing
layout then kept `picturesPending` true (:178). Overlap was not cancelling the preload:
no preload had started. Its keyed incoming layer retains the mounted controller
(`Overlap.tsx:57–59`); outgoing layers are inert (:77).

Production `host.ts:205` uses `pickerView`, whose metadata projection
(`packages/platform/src/picker.ts:53`) includes the registered game's nonempty blurb
(`games/tabao-rush/src/rules/meta.ts:7`). The fixture now uses those same metadata
fields instead of handwritten substitutes. No production change is needed for this
failure, and it does not establish another cause for the original dropped Ready.

The unit regression asserts the received game ID before and after `finish()`, catching
this fixture fault without a browser. The DOM test waits for the controls' settled,
non-inert picture gate before its real mouse press; its kit handler, crossfades,
held feedback and exactly-one sent/accepted assertions remain intact. Integrator's
pre-resolver image stub and mouse movement are preserved.

Close-out: DOM/browser execution remains for the integrator, per the round 2b brief.
No network, installs or commits. Only apps/web and this slice note were edited.

Round 2b sequential checks (all with `VITEST_MAX_WORKERS=2`):

- Unit command recorded above, excluding DOM/browser cases: 99 files and 1,034 tests
  passed in 301.23 seconds, including the new picker-ID assertions.
- `pnpm exec tsc -b tsconfig.build.json`: passed.
- `pnpm exec eslint apps/web/src/ready-start.fixture.ts apps/web/src/ready-start.test.ts apps/web/src/ready-start.dom.test.ts --max-warnings 0`: passed.
- `git diff --check`: passed. DOM test not executed; real press/crossfade confirmation
  is still requested from the integrator.

## Review 2 (integrator)

- Clean. TR-020 was dropped from the tests and this note: it is about stick movement, not Ready.
- The fixture's `finish()` sends room `playing` itself after the start resolves, copying the host's ordering in `apps/web/src/host.ts` (the room becomes `playing` only once start completes). If that ordering changes, update the fixture; the fix itself keys on the phase the phone receives.
- `controllerInput` still drops input silently outside `playing` (`phone.ts`); the phase gate prevents the known case.

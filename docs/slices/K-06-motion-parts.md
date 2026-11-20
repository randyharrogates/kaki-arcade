# K-06 — Motion parts (CTRL-003, CTRL-007)

## Implementation

- Shake: `packages/controller-kit/src/motion.ts` uses linear acceleration when available,
  otherwise subtracts a low-pass gravity estimate. A 12 m/s² threshold, rearm below 6 m/s²
  and 500 ms refractory period yield one 100 ms press per shake. The phone routes it to
  `1 << BUTTON.SHAKE`; the declared accessible button remains independent and usable.
  Recognised shakes show a token outline and request the existing optional vibration tick.
- Tilt: first valid orientation sample sets the centre. Each subsequent sample maps directly
  to [-1, 1], saturating at 30 degrees, with landscape screen rotation applied and no smoothing.
  The sensor input retains its neutral/recentre operation; the full-step ruling leaves only
  a small status note after enabling, with no floating recentre button. The phone
  copies the reusable vector into its sampled tilt field, rather than hard-coding null.
- Swipe: pointer capture, 34 px minimum distance, dominant axis at least 1.5 times the other
  axis. One directional action on pointerup; cancellation produces no action. Held feedback
  is immediate, without tweening; completed swipes request the existing vibration tick.
- Permission: the sensor constructor's permission method is called synchronously inside the
  enable button's click. Denial, throws, rejection, missing hardware or 1.5 s with no valid
  initial event turns motion off. A periodic watchdog also detects later silence within
  1.5–3 s. The header note says tilt/shake is on, off or waiting; accessible controls remain.
  Page hiding stops sensor listeners, clears timers and
  releases wire input; removal also disposes lifecycle listeners. Pending grants are fenced. A part mounted on an already hidden page starts off too,
  so it cannot remain waiting without a sensor listener.
- Sensor samples reuse vectors and layout output objects. The phone's analogue envelope is
  also reused; the sender consumes it synchronously. The watchdog is periodic, rather than
  rescheduled per sensor sample. Sensor code is imported by the layout renderer, not shell.ts.
- Platform change: existing `checkLayout` now requires a stick, D-pad or button visible to
  each audience receiving tilt. This is a validation helper change required by round 1b;
  the contract shape and wire format are unchanged. No directional controls are invented.
- Permission and status UI reuse kit target/text styles and tokens. No new colours, sizes
  or animation treatments. Its appearance still needs Randy's later board review.

## Round 1b validation

The final serial run passed unit tests (70 files; 1,389 passed, one existing skip),
`pnpm exec tsc -b tsconfig.build.json`, ESLint on every changed TypeScript file and
`pnpm lint:design` (650 files scanned). `pnpm build` also passed, including transfer budgets and asset verification
(PERF-023/024: 12 atlases). Checks use `VITEST_MAX_WORKERS=2` and
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`, with a 900-second timeout per command.
Vitest covers `packages/controller-kit`, `packages/platform` and `apps/web/src/phone.test.ts`,
with `--exclude '**/*.dom.test.ts' --exclude '**/browser/**'`.
DOM and browser tests are excluded; no browser or DOM test was run.

An earlier feedback rerun accidentally overlapped the preceding build’s asset tail; both
exited successfully. After both had exited, the final checks were restarted strictly in the
requested order, one at a time.

Baseline production build passed. PERF-022 deploy shell: 1,495,197 bytes gzip;
host graph: 802,168 bytes gzip; shell without menu music: 1,012,039 bytes gzip.
Final production transfer results: deploy shell 1,497,200 bytes gzip (+2,003), leaving
2,800 bytes under the 1,500,000-byte ceiling. Host graph 804,171 bytes gzip; shell
without menu music 1,014,042 bytes gzip. PERF-020 controller: 171,186 → 173,196
bytes gzip, below its 300,000-byte budget. Existing chunk-size and ineffective dynamic
import warnings remain in the build output.

## Close-out

Round 1b was committed as `3b42dacf`. Round 2 makes no additional commits,
installs, network access, game changes or shared-tracker edits. Browser UAT and real-device
permission checks remain with the integrator, as instructed.

## Requests

- Review the enable/fallback presentation with Randy as a board before visual acceptance.
- Integrator to run and inspect UAT and test iPhone/Android sensors, including landscape
  orientation signs and physical shake sensitivity; these cannot be assessed by fake sources.
- Update shared trackers and record visual decisions through the lead's normal workflow.


## Round 2 — CTRL-007, CTRL-002, PERF-022

- One centred enable step covers the controller whenever any motion input needs permission.
  It uses existing target/panel treatments and the in-play height floor. Placed game/private
  parts have `display:none` during the step, so they have no boxes or hit targets; the step
  sits at z-index 2, above placed parts (including highlighted parts at z-index 1).
- A single click synchronously enables both tilt and shake. A grant is remembered for the
  page's life; later mounts start without a prompt. Unavailable sensors go off
  with no enable button. After the step, only a compact status note occupies the existing
  shell header connection area. Shake feedback retains its outline and optional vibration.
- Visibility restoration restarts permission-free or granted inputs; ungranted inputs return
  to the prompt. Pending grants remain fenced against restarting a hidden page.
- Swipe held feedback now uses the press-scale token (0.97), without tweening, including
  reduced motion. Its outline rule is shared with shake feedback.
- Tilt fallback validation reports one problem even if both audiences lack alternatives.
  Layout diagnostics for duplicates, lengths, counts and colour tokens are shorter; their
  validation rules and limits are unchanged. The byte-limit diagnostic stays unchanged for
  the conformance classifier.
- The card-label test accepts either absent or null empty children: importing Preact's existing
  portal helper normalises empty children, without changing the rendered card label.

The non-DOM overlap check uses the review probe's tilt + stick + button fixtures at
844×340 and 390×780. It checks placement, removal of placed boxes during the enable step,
and the covering step's centring and stacking rules. This is a structural check, not a
rendered bounding-box or hit-testing result; those remain for batch UAT. No DOM or browser
test was run.

### Round 2 checks and close-out

Final checks ran one at a time, each with a 900-second timeout,
`VITEST_MAX_WORKERS=2` and `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`:

- Vitest: 73 files passed; 1,398 tests passed and one existing skip. Covers controller-kit,
  platform and `apps/web/src/phone.test.ts`, excluding DOM and browser tests.
- `pnpm exec tsc -b tsconfig.build.json`: passed.
- ESLint on every changed TypeScript file: passed with zero warnings.
- `pnpm lint:design`: passed, 653 files scanned.
- `pnpm build`: passed, including transfer budgets and PERF-023/024 asset verification
  (12 atlases). Existing chunk-size and ineffective dynamic-import warnings remain.

PERF-022 round 2 baseline at `3b42dacf`: **1,497,200 B gzip** deploy shell.
Final: **1,497,188 B gzip**, a **12 B reduction**, within the requested 1,497,200 B cap;
2,812 B remain below the repository's 1,500,000 B ceiling. Host graph: 804,159 B gzip;
shell without menu music: 1,014,030 B gzip. PERF-020 controller: 173,175 B gzip
(baseline 173,196 B), below 300,000 B. Logs: `/private/tmp/k06-{tests,tsc,eslint,design,build}.log`.

Ready for integrator review, with rendered overlap/hit-testing and real-phone UAT pending.
Round 2 adds no commits, installs or network access; no trackers, contracts, lockfile or
source assets were changed.

### K-07 hand-off

Motion APIs require a secure context. Run the iPhone check over **HTTPS**; plain-HTTP LAN
always shows motion off. Check Allow/Deny, both landscape rotations, upright holds,
physical shake sensitivity, Android without a prompt, and screen lock/wake.

## Round 3 — CTRL-007, CTRL-002, PERF-022

- Status uses sentence-case player copy: “Tilt on.”, “Tilt off. Use the buttons.”,
  “Shake on.” and “Shake off. Use the Shake button.” Internal state names are hidden.
- The layout reserves a 21 px status row above placed controls/private content. The note
  renders directly on first mount, without a portal or access to shell-owned DOM, and uses
  minimum width zero, no wrapping, overflow hidden and an ellipsis on narrow screens.
- A page-life refusal flag mirrors the grant flag. Denial, rejection and “Not now” keep
  motion off across visibility changes and later mounts. “Not now” calls no system prompt.
  Removed the unused recentre method; first-sample centring remains.
- Restored original platform diagnostics from `3b42dacf~1`; retained the single tilt
  fallback diagnostic. Badge data gains only an optional accessible `label`; absent labels
  retain “Seat N”. Cook-picker supplies “Bot N” from `player.bot`; a human named “Bot N” keeps the human
  badge accessible name.

### Requests for K-07 and batch UAT

- K-07: both `DeviceOrientationEvent.requestPermission` and
  `DeviceMotionEvent.requestPermission` are called in one tap. Check that both succeed on
  a **real iPhone over HTTPS**, including refusal and later wake/remount behaviour.
- Batch UAT: show the enable step at **844×340** and **390×780**. Inspect actual boxes,
  overlap and hit targets; show controls returning after enable and after **Not now**.
  Check the status row in both orientations. The CSS regex test is not a box check.
- No DOM/browser tests or screenshots were run in round 3. Visual acceptance remains pending.

### Round 3 checks and close-out

Checks ran serially with a 900-second timeout per invocation and the requested environment.
- Vitest: 75 files passed, 1,418 tests passed, one existing skip. Includes controller-kit,
  platform, phone.test.ts and cook-picker.test.ts; excludes DOM and browser tests.
- TypeScript build: passed after fixing the placement helper's optional badge label and a
  test assertion type. A subsequent type-only test import adjustment passed ESLint and is
  included in the production build's TypeScript pass.
- ESLint on changed TypeScript files: passed, zero warnings.
- Design lint: passed, 654 files scanned.
- Production build: repository budgets passed, but the requested round-3 cap FAILED:
  **PERF-022 deploy shell 1,497,379 B gzip**, **179 B above 1,497,200 B**.
  Host graph: 804,350 B gzip; controller: 173,339 B gzip; shell without music: 1,014,221 B.
  Existing chunk-size and ineffective-dynamic-import warnings remain.

Stopped on the requested cap; diagnostics remain restored. No further byte-saving edits,
commits, installs or network access. Round 3 is not ready for acceptance against its cap.
Logs: `/private/tmp/k06-r3-{tests,tsc,eslint,design,build}.log`.

## Round 4 — CTRL-007, CTRL-002, D-328

- Permission grants and refusals are remembered separately for tilt and shake. A blocked
  start reports off. Split-result tests cover both resolution orders, then hide/return:
  granted tilt stays active and refused shake stays off, with no prompt state remaining.
- Fit scaling includes the status row in required height. The non-DOM 844×340 regression
  checks every placed stick/button box against both area bounds after scaling.
- Only motion parts visible to this phone reserve/render the row. Unknown and waiting
  sources say “starting…”; only a valid sensor event permits “on”. The row uses the
  placement margin on both sides.
- “Not now” uses the kit's pressable class. After either action removes the step, the
  renderer focuses the first placed control, making a stick/swipe focusable if needed.
  Non-DOM tests cover both action callbacks and the handoff after prompt dismissal;
  rendered focus and overlap remain for batch UAT.
- Corrected the round-3 badge explanation: bot labels come from `player.bot`.
- Item 3 remains the integrator's architecture-document update at merge.

### Close-out and requests

No DOM/browser tests, network access, installs or commits. Integrator to review and run
real-phone and rendered UAT, including split permission outcomes and focus after both actions.

### Round 4 checks

Checks ran one at a time with a 900-second timeout, `VITEST_MAX_WORKERS=2` and
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`:

- Vitest: 75 files passed; 1,425 tests passed, one existing skip. Requested controller-kit,
  platform, phone and cook-picker scope; DOM and browser tests excluded.
- `pnpm exec tsc -b tsconfig.build.json`: passed after correcting test-only VNode assertions.
- ESLint on changed TypeScript files: passed with zero warnings.
- Design lint: passed (657 files scanned).
- `pnpm run build`: passed, including transfer budgets and asset verification.
  PERF-020 controller: 173,488 B gzip / 300,000 B. Current PERF-022 shell calculation:
  837,576 B gzip / 1,500,000 B. The build also reports the previous deploy-shell method
  at 1,501,246 B gzip; this round specifies repository budgets, without the earlier custom cap.
  Existing chunk-size and ineffective dynamic-import warnings remain.

Logs: `/private/tmp/k06-r4-{tests,tsc,eslint,design,build}.log`.

## Merge notes (integrator, 2026-11-21)

Review 4 should-fixes: the focus return skips disabled buttons (`:not(:disabled)`). Grants are kept per kind, so a later shake-only layout after a tilt grant shows the enable step again on iPhone; K-07 checks on a real iPhone over HTTPS whether iOS shows its system prompt a second time. Batch UAT shows the enable step at 844×340 and 390×780 with controls returning after enable and after Not now.

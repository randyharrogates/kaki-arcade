# K-06 — Motion parts (CTRL-003, CTRL-007)

## Implementation

- Shake: `packages/controller-kit/src/motion.ts` uses linear acceleration when available,
  otherwise subtracts a low-pass gravity estimate. A 12 m/s² threshold, rearm below 6 m/s²
  and 500 ms refractory period yield one 100 ms press per shake. The phone routes it to
  `1 << BUTTON.SHAKE`; the declared accessible button remains independent and usable.
  Recognised shakes show a token outline and request the existing optional vibration tick.
- Tilt: first valid orientation sample sets the centre. Each subsequent sample maps directly
  to [-1, 1], saturating at 30 degrees, with landscape screen rotation applied and no smoothing.
  Centre tilt releases to neutral and takes the next sample as the new centre. The phone
  copies the reusable vector into its sampled tilt field, rather than hard-coding null.
- Swipe: pointer capture, 34 px minimum distance, dominant axis at least 1.5 times the other
  axis. One directional action on pointerup; cancellation produces no action. Held feedback
  is immediate, without tweening; completed swipes request the existing vibration tick.
- Permission: the sensor constructor's permission method is called synchronously inside the
  enable button's click. Denial, throws, rejection, missing hardware or 1.5 s with no valid
  initial event turns motion off. A periodic watchdog also detects later silence within
  1.5–3 s. The note says tilt/shake is off and points to the existing other controls/button.
  Retrying requires another enable tap. Page hiding stops sensor listeners, clears timers and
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

## Validation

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

Implementation and the requested checks are complete, ready for integrator review. No commits,
installs, network access, game changes or shared-tracker edits. Browser UAT and real-device
permission checks remain with the integrator, as instructed.

## Requests

- Review the enable/fallback presentation with Randy as a board before visual acceptance.
- Integrator to run and inspect UAT and test iPhone/Android sensors, including landscape
  orientation signs and physical shake sensitivity; these cannot be assessed by fake sources.
- Update shared trackers and record visual decisions through the lead's normal workflow.

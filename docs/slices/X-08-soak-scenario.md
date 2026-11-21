# X-08 — eight-player soak scenario

Requirement IDs: PERF-030, NFR-REL.

Goal: exercise all three games through the leader's real TV remote for thirty
measured minutes after the first complete warm-up game, with eight active phones.

## Acceptance and intended run

The integrator runs on a quiet machine:

```sh
KAKI_PORT_WEB=6780 KAKI_PORT_SIGNAL=6781 KAKI_PORT_UAT=6782 \
  pnpm perf -- X-08-soak --phones 8 --build production --host-browser chrome
```

The requested `KAKI_SOAK_MIN` override should permit a short diagnostic run; a run
under thirty measured minutes must never pass PERF-030. This command is the target
interface, **not implemented or runnable by this round's changes**.

Assertions required: no host or phone crash/pageerror/renderer termination or
disconnect; GC-normalised host heap at the post-warm-up baseline, each sixty
seconds and the end, with end/start − 1 strictly under 10%; every phone press
applied and every release cleared on the host within the input budget; each
phone's own revision/phase converges to its authoritative host view within 1 s.
All three games must complete and loop for the measured duration. Keep evidence
to a few screenshots and a JSON series within the harness's 12 MiB default cap.

## Implemented

`tools/perf/soak.ts` contains pure assessment maths for heap growth, individual
press/release deadlines, convergence and full-session coverage. Invalid or absent
observations do not pass. Real failures take precedence over insufficient duration.
`tools/perf/soak.test.ts` covers these boundaries without DOM or browsers.

## Requests

The production observation path needs an integration decision before the browser
driver can honestly assess the requested assertions:

- `tools/perf/action-timing.ts` returns undefined for production builds.
- `apps/web/src/session-adapter.ts` gates its game wrapper and application callback
  on `import.meta.env.DEV`. That callback observes discrete actions, not continuous
  input-frame release/held state.
- The phone layout renderer exposes `data-revision`, but there is no corresponding
  exposed authoritative per-phone host snapshot with application/held state.
  Phone pressed styling or transport receipt cannot prove host application.
- Request: allow a narrowly scoped opt-in production observer in the session and
  web integration, including applied input frames and per-phone expected views,
  with no gameplay protocol change; alternatively supply the integration hook.

`tools/uat/tv-select.ts` is absent here. Read the explicitly permitted X-14 file
at `/Users/randy/projects/personal/web-apps/kaki-arcade-wt/X-14/tools/uat/tv-select.ts`;
no code copied. The future driver depends on integrating that helper. Its r3
comment documents five-press remote acknowledgement failures in X-11/C-16;
the integrator must resolve/validate that path, without host-keyboard bypasses.

## Close-out

Partial implementation; PERF-030 and NFR-REL remain open. No browser scenario or
browser assessment integration is claimed. No evidence was generated and no
browser, DOM tests, installs, network commands or git commands were run. The
integrator owns browser execution and visual evidence review.

Checks: targeted non-DOM test file passed (8 tests); `pnpm exec tsc -b` passed.
ESLint and design lint results are recorded in the hand-off report.

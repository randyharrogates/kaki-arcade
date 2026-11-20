# Kaki Arcade — UAT

How step 3 of the loop (`WORKFLOW.md`) is carried out. UAT proves a requirement from the
player's side: what is on the TV and what is on the phone.

## 1. Setup

- **Tool:** Playwright (Chromium for the loop; WebKit and Firefox added for release checks).
- **Devices in one run:** one **host** browser context at 1920 × 1080, plus 1 to 8 **phone**
  contexts with mobile emulation in landscape (default 844 × 390, touch enabled).
- **Real pairing:** phone contexts join through the real join link and a locally running
  pairing server (`wrangler dev`), using real WebRTC between contexts. No mocked transport in
  UAT.
- **Scripted thumbs:** a helper dispatches trusted Chromium touch events through CDP (press,
  hold, drag along a path, multi-touch). Chromium derives pointer events from those touches, so
  the controller kit itself is under test. Not yet used by any slice.
- **Deterministic games:** UAT starts games with a fixed seed so screenshots are comparable
  between runs.
- **Local stack by hand:** `pnpm dev` starts the web app and the local pairing server and
  prints the Host, Phone and Pairing addresses. For phones on the same network run
  `KAKI_HOST=<laptop LAN IP> pnpm dev`; `KAKI_HOST` must be an IP literal (hostnames are
  refused), and with `0.0.0.0` the advertised address may be a VPN or Docker interface, so
  pass the LAN IP. Ports: `KAKI_PORT_WEB`, `KAKI_PORT_SIGNAL`. To test a pairing-server
  outage run `KAKI_DEV_KEEP=1 pnpm dev` and stop the printed Pairing process group with
  `/bin/kill -TERM -- -<PID>`; the web app stays up. Plain HTTP on a LAN does not prove
  secure-context features such as wake lock.

## 2. Evidence

Install Chromium on a fresh machine: `pnpm exec playwright install chromium`. Run
`pnpm uat -- <slice>` using scripts in `uat/slices/*.mjs`. Generated evidence goes to
`uat/evidence/<slice>/auto/` (not tracked in git), or `uat/evidence/<slice>/<name>/` with
`--out <name>`. Only run folders carrying the harness's `.uat-run` marker may be replaced; an
existing folder without it is refused. Keep evidence a person has looked at outside generated
run folders, or in a named `--out` run kept for the purpose.

Flags: `--frames` (keep individual strip frames), `--max-mb <MiB>` (default 12),
`--timeout-min <minutes>` (default 10), `--keep` (keep a successful run open until interrupted),
`--phones <1..8>` (default 8), `--host-browser chromium|chrome|webkit` (TV engine, default
`chromium`; `chrome` is installed Google Chrome; `webkit` needs `pnpm exec playwright install
webkit`), `--phone-browser chromium|webkit` (phone engine with Pixel 7 or iPhone 13 emulation;
without it, phones use Chromium with the legacy iPhone Safari user agent), `--headed` (not yet
proven), `--out <name>` (letters, digits and dashes) and `--help`. Engines and versions appear in
run.json and the REPORT header. Playwright WebKit cannot open data channels on this Mac, so WebKit
phones never seat (D-212).

| File | Content |
|---|---|
| Numbered host and phone `.jpg` screenshots (`.png` for full 4K) | Player-visible states |
| Numbered `strip-<name>.jpg` contact sheets | Animation samples; individual frames only with `--frames` |
| `run.json` | Steps, join-to-seat timings, expected and unexpected errors, the screenshot list, per-shot unsettled flags and sizes |
| `REPORT.md` | Generated image index, timings and expected errors; UNSETTLED marks a capture that missed settling; visual findings and acceptance await a person |
| `perf.json`, `PERF.md` | Written by `pnpm perf` into its own marked run folder (`simulation/perf`, `<scenario>/perf-<phones>`, or `--slice`/`--out`); replaced each run, ignored by git; copy a reviewed run to an unmarked folder such as `integrator-run-1/` to keep it |
| `.uat-run` | The harness's ownership marker |

A step that calls createRoom or newRoom needs a timeout above 80 s plus its own work.

Expected browser errors are registered inside a step, before the action, scoped to the page and
the pairing address with a pattern that names the reason. Unexpected errors fail the run. A
still fails if motion has not settled within 3 seconds unless the caller passes
`allowUnsettled`. A completed automated run awaits visual review: open every screenshot and
strip before recording acceptance.

## 3. Looking is mandatory

A green Playwright run only proves the script did not throw. For every slice:

1. Claude opens each screenshot and frame strip.
2. Claude checks it against the acceptance statements **and** the checklist in `DESIGN.md` §6.
3. Dense areas are cropped and enlarged before judging: HUD text, order cards, controller
   labels.
4. Anything wrong in a picture is a failure even when every assertion passed.

## 4. What every UAT script covers

- The happy path of the slice's requirements.
- At least one awkward path: a phone that reloads mid-step, a ninth joiner, a timer expiring
  with no input, two players doing the same thing at once.
- The same step at 1 player and at 8 players where player count changes layout.
- Reduced motion on, for any slice that adds motion.

## 5. Real-device checks (milestones)

Emulation cannot prove touch feel, sensors or the TV. At the end of each milestone Randy and
Claude run the checklist below on real hardware and record results in `STATUS.md`.

- [ ] iPhone (Safari): join by QR, controller fills the screen, no scroll or zoom, screen stays awake.
- [ ] Android phone (Chrome): same, plus vibration feedback.
- [ ] Stick and two buttons held together respond on both phones.
- [ ] Motion permission prompt and the button fallback (iPhone).
- [ ] Laptop on HDMI to the TV in Game Mode: 8 phones joined, a full round, no visible lag.
- [ ] TCL Q65 browser: lobby loads; the first round's preparation chooses a detail mode, PERF-002 numbers recorded.
- [ ] Phone on mobile data: joins through the relay and is marked as relayed.
- [ ] Host reload mid-session: phones recover (PLAT-009).

## 6. Requirement coverage

Each UAT script names the requirement IDs it exercises in its header. `tools/trace_check.py`
verifies `done` rows against their listed evidence paths; it does not read script headers or
establish visual acceptance.

## Helpers

New slice scripts use the typed `Harness` helpers instead of copying polling, Ready retries,
room resets or animation waits:

- `h.until(predicate, { label, page = h.host, stepMs = 100, timeoutMs })` advances the
  installed, paused **host** clock; `page` only labels failures. Otherwise it waits in real
  time. The budget caps simulated advancement and real work, excluding each 30 ms paused-clock
  network yield. Worst-case wall time is approximately `timeoutMs + 30 × ceil(timeoutMs / stepMs)`
  plus scheduling overhead (10 seconds at 100 ms steps is about 13 seconds). Failures report
  actual wall time, budgeted time, simulated time and the last value. Keep predicates short.
- `h.pressUntilPressed(phone, locatorOrName, { pressedLabel, orWhen })` attempts at most five
  presses, observes that phone's `aria-pressed="true"`, then checks again after 300 ms, advancing
  the paused host clock. Click timeouts are recorded separately and do not count as presses or unlock `orWhen`. Callers supply button names and
  any whole-name regex (the legacy option is named `pressedLabel`) (T-10 uses `/^Ready(\s*✓)?$/`); there is no game-specific default.
  `orWhen` may acknowledge only after that phone has completed a click. Use it only for a
  single element whose disappearance can only mean the game moved on, after waiting for that
  element to be visible first; an arbitrary hidden element is insufficient proof.
- `h.readyAll(phones, name, options)` applies the same acknowledgement check to each phone.
- `h.note(key, count)` records each helper call's press, hold or push count in its
  step's `run.json` notes. Repeated keys are retained with `#2`, `#3` suffixes. REPORT.md marks counts above 1 as
  **retried**; click timeout notes are separate and are not flagged as retries.
- `h.newRoom()` clears all host sessionStorage and **all host localStorage**, including
  settings and detail-benchmark keys, then creates a room and checks its code changed.
  Reload alone restores `kaki.host-reconnect.v1` from sessionStorage.
- `h.resetPhone(phone)` clears both phone stores before joining another room.
- `h.settleAnimations(page = h.host, timeoutMs = 3000)` requires two quiet polls from Node timers with no running or pending Web Animations. Paused animations do not block it.
  It works on paused-clock pages without starting an in-page loop. A Node deadline returns `true` if still unsettled; page errors retain their actual message.
  `h.shot` records and fails unsettled stills; intentional animation captures can opt out.
- `h.one(locator, { label, timeoutMs = 15000 })` waits for exactly one visible crossfade match.

T-10 keeps these game-specific helpers in `uat/slices/T-10-tutorial.mjs`:

- `crossUntil` retries up to five cross presses until hands change or the lesson moves on,
  and rechecks after 300 ms to catch a toggle flipping back.
- `counter` squares the cook up with a continuous upward push, observing its target tile
  for at most five seconds and recording one push for that continuous action.
- `chopUntil` holds circle until the target ingredient is chopped, bounded at 15 seconds,
  recording one hold and cook/item diagnostics on failure.
- `lessonAdvanced` waits up to 15 seconds for the next lesson or real play.

Boolean data attributes can be absent: use `:not([data-reveal])`, rather than
`[data-reveal="false"]`. The narrow `orWhen` exception above requires prior visibility and a unique element.

Room creation waits up to 45 seconds for the host room code within an 80-second step deadline.
Failures retain host console messages, pairing-server request URLs, statuses, failures and timing,
and WebSocket URLs, open/close events and frame errors with elapsed timing in run.json and REPORT.md.
REPORT.md flags nonzero click-timeout counts and zero-press success (already in state).

F-11 evidence: `uat/evidence/T-10-tutorial/f11-round13` (9/9) and
`uat/evidence/R-19-rabakz-phone-polish/f11-round4` (21/21), both at commit `a0f9f908`.
Phone 1's Ready retries (2 presses in all three Ready steps) are platform bug T-19, not a
helper fault. Runs from round 5 onwards follow round 5's helper changes.
Reruns on the round 5 and round 6 helpers, every still and strip looked at by the integrator (2026-11-20):

- `uat/evidence/R-19-rabakz-phone-polish/f11-round5` (21/21, round 5 helpers).
- `uat/evidence/T-10-tutorial/f11-round16` (9/9, commit `3265e074`, round 6 helpers). Only phone 1's
  Ready retries (2 presses at each of the three Ready steps), which is T-19; every other press landed first time;
  no click timeouts or zero-press flags. Round 15 failed on a 279 s step under heavy load (limit 260 s), not a helper fault.
- `uat/evidence/K-10-selected-card/f11-round3` (4/4, commit `01fbc40a`). Rounds 1 and 2 failed before any
  check: the phone now goes fullscreen when a game starts (`apps/web/src/phone-fullscreen.ts`) and Chromium
  refuses to resize a fullscreen window; the script now leaves fullscreen before each resize. No retries.

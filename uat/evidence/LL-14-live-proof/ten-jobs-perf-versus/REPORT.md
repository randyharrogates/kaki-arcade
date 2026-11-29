# LL-14-live-proof UAT evidence

Status: **failed**

Host browser: chrome 158.0.8127.37
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

The eight connected controller captures and the host receipt were inspected. At round expiry the phone switched to its menu while the benchmark was awaiting a grip tap. The performance report for this run is incomplete.

Command: `node --expose-gc tools/perf/run.mjs lift-lobby-versus --build production --phones 8 --headed --host-browser chrome --slice LL-14-live-proof --out ten-jobs-perf-versus`
Commit: `98cb1ab4b7bdf7821b94de7d9a6541393636e4fd`
Viewports: 1920×1080

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 493.1 | completed |
| Join Mei | 1397.0 | completed |
| Join Ben | 298.0 | completed |
| Join Jia | 295.5 | completed |
| Join Sal | 298.3 | completed |
| Join Ali | 299.6 | completed |
| Join Rui | 282.9 | completed |
| Join Kai | 297.0 | completed |
| Join Tim | 297.2 | completed |
| Open TV picker | 382.1 | completed |
| TV game highlight moves | 398.0 | completed |
| TV game highlight moves | 366.0 | completed |
| TV game highlight moves | 364.2 | completed |
| TV game highlight moves | 379.2 | completed |
| TV expands game | 360.2 | completed |
| Change Job to 8. The Last Lorry | 363.1 | completed |
| Change Job to 8. The Last Lorry | 375.7 | completed |
| Change Job to 8. The Last Lorry | 375.4 | completed |
| Change Job to 8. The Last Lorry | 380.1 | completed |
| Change Job to 8. The Last Lorry | 372.5 | completed |
| Change Job to 8. The Last Lorry | 374.7 | completed |
| Change Job to 8. The Last Lorry | 373.1 | completed |
| Focus Teams | 371.2 | completed |
| TV Teams toggles | 351.5 | completed |
| Focus ○ Start | 368.1 | completed |
| Start selected game | 351.4 | completed |
| Start job | 367.5 | completed |
| Mei | 412.9 | joined |
| Ben | 125.8 | joined |
| Jia | 107.3 | joined |
| Sal | 121.8 | joined |
| Ali | 118.7 | joined |
| Rui | 111.1 | joined |
| Kai | 114.4 | joined |
| Tim | 116.0 | joined |
| Fatal / aborted: locator.click: Timeout 1500ms exceeded.<br>Call log:<br>[2m  - waiting for getByRole('button', { name: 'Grip / drop', exact: true })[22m<br><br>    at /Users/randy/projects/personal/web-apps/kaki-arcade/uat/perf/lift-lobby-coop.mjs:30:52<br>    at async Object.run (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/perf/lift-lobby-coop.mjs:25:9)<br>    at async browserScenario (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/perf/browser.ts:148:9)<br>    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:121:7)<br>    at async run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:131:5)<br>    at async Module.main (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/perf/cli.ts:72:5)<br>    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/perf/run.mjs:5:7 | 0.0 | failed |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- Open TV picker: Open TV picker presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV expands game: TV expands game presses: 1
- Change Job to 8. The Last Lorry: Change Job to 8. The Last Lorry presses: 1
- Change Job to 8. The Last Lorry: Change Job to 8. The Last Lorry presses: 1
- Change Job to 8. The Last Lorry: Change Job to 8. The Last Lorry presses: 1
- Change Job to 8. The Last Lorry: Change Job to 8. The Last Lorry presses: 1
- Change Job to 8. The Last Lorry: Change Job to 8. The Last Lorry presses: 1
- Change Job to 8. The Last Lorry: Change Job to 8. The Last Lorry presses: 1
- Change Job to 8. The Last Lorry: Change Job to 8. The Last Lorry presses: 1
- Focus Teams: Focus Teams presses: 1
- TV Teams toggles: TV Teams toggles presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- Start job: Start job presses: 1

Soft check failures:
None

Independent step failures:
- Fatal / aborted: locator.click: Timeout 1500ms exceeded.
Call log:
[2m  - waiting for getByRole('button', { name: 'Grip / drop', exact: true })[22m

    at /Users/randy/projects/personal/web-apps/kaki-arcade/uat/perf/lift-lobby-coop.mjs:30:52
    at async Object.run (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/perf/lift-lobby-coop.mjs:25:9)
    at async browserScenario (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/perf/browser.ts:148:9)
    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:121:7)
    at async run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:131:5)
    at async Module.main (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/perf/cli.ts:72:5)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/perf/run.mjs:5:7

Room creation failure diagnostics (console, pairing requests and WebSockets, including timing):
None

Expected errors (count):
None

## Real server

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![01-host-eight-movers-depart.jpg](01-host-eight-movers-depart.jpg) | Connected controller or host transition capture. | Codex |
| ![02-host-failure.png](02-host-failure.png) | Connected controller or host transition capture. | Codex |
| ![10-phone8-failure.png](10-phone8-failure.png) | Connected controller or host transition capture. | Codex |
| ![08-phone6-failure.png](08-phone6-failure.png) | Connected controller or host transition capture. | Codex |
| ![07-phone5-failure.png](07-phone5-failure.png) | Connected controller or host transition capture. | Codex |
| ![06-phone4-failure.png](06-phone4-failure.png) | Connected controller or host transition capture. | Codex |
| ![03-phone1-failure.png](03-phone1-failure.png) | Connected controller or host transition capture. | Codex |
| ![09-phone7-failure.png](09-phone7-failure.png) | Connected controller or host transition capture. | Codex |
| ![05-phone3-failure.png](05-phone3-failure.png) | Connected controller or host transition capture. | Codex |
| ![04-phone2-failure.png](04-phone2-failure.png) | Connected controller or host transition capture. | Codex |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| Complete timing through the receipt. | Failed in benchmark input script | See the host receipt and the grip-click timeout above. |

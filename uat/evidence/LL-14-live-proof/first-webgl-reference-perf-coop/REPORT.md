# LL-14-live-proof UAT evidence

Status: **failed**

Host browser: chrome 158.0.8127.37
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Inspected the initial Last Lorry floor and final receipt. Runtime frame samples and the display guard are in PERF.md.

Command: `node --expose-gc tools/perf/run.mjs lift-lobby-coop --build production --phones 8 --headed --host-browser chrome --slice LL-14-live-proof --out first-webgl-reference-perf-coop`
Commit: `b06e47d6c87e866f1dac4d0d1bd74c826cb5ea0e`
Viewports: 1920×1080

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 560.8 | completed |
| Join Mei | 637.4 | completed |
| Join Ben | 301.7 | completed |
| Join Jia | 331.6 | completed |
| Join Sal | 315.6 | completed |
| Join Ali | 332.7 | completed |
| Join Rui | 347.5 | completed |
| Join Kai | 370.7 | completed |
| Join Tim | 414.3 | completed |
| Open TV picker | 408.8 | completed |
| TV game highlight moves | 402.7 | completed |
| TV game highlight moves | 376.5 | completed |
| TV game highlight moves | 362.4 | completed |
| TV game highlight moves | 372.2 | completed |
| TV expands game | 367.7 | completed |
| Change Job to 8. The Last Lorry | 368.2 | completed |
| Change Job to 8. The Last Lorry | 376.8 | completed |
| Change Job to 8. The Last Lorry | 372.7 | completed |
| Change Job to 8. The Last Lorry | 373.0 | completed |
| Change Job to 8. The Last Lorry | 378.3 | completed |
| Change Job to 8. The Last Lorry | 374.5 | completed |
| Change Job to 8. The Last Lorry | 377.5 | completed |
| Focus ○ Start | 373.4 | completed |
| Focus ○ Start | 372.5 | completed |
| Start selected game | 358.3 | completed |
| Mei | 212.6 | joined |
| Ben | 118.6 | joined |
| Jia | 123.9 | joined |
| Sal | 126.7 | joined |
| Ali | 127.5 | joined |
| Rui | 112.4 | joined |
| Kai | 129.6 | joined |
| Tim | 131.8 | joined |
| Fatal / aborted: Error: Performance not assessed; see perf.json<br>    at browserScenario (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/perf/browser.ts:235:156)<br>    at async work (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:121:7)<br>    at async run (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:131:5)<br>    at async Module.main (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/perf/cli.ts:72:5)<br>    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/perf/run.mjs:5:7 | 0.0 | failed |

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
- Focus ○ Start: Focus ○ Start presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1

Soft check failures:
None

Independent step failures:
- Fatal / aborted: Error: Performance not assessed; see perf.json
    at browserScenario (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/perf/browser.ts:235:156)
    at async work (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:121:7)
    at async run (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:131:5)
    at async Module.main (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/perf/cli.ts:72:5)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/perf/run.mjs:5:7

Room creation failure diagnostics (console, pairing requests and WebSockets, including timing):
None

Expected errors (count):
None

## Real server

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![01-host-eight-movers-depart.jpg](01-host-eight-movers-depart.jpg) | Eight movers on the Last Lorry floor with the full timer. | Codex |
| ![02-host-eight-movers-receipt.jpg](02-host-eight-movers-receipt.jpg) | The final receipt appears when the round timer expires. | Codex |
| ![03-host-failure.png](03-host-failure.png) | The final receipt appears when the round timer expires. | Codex |
| ![10-phone7-failure.png](10-phone7-failure.png) | Controller shows connected seat and return controls after the round. | Codex |
| ![04-phone1-failure.png](04-phone1-failure.png) | Controller shows connected seat and return controls after the round. | Codex |
| ![07-phone4-failure.png](07-phone4-failure.png) | Controller shows connected seat and return controls after the round. | Codex |
| ![06-phone3-failure.png](06-phone3-failure.png) | Controller shows connected seat and return controls after the round. | Codex |
| ![08-phone5-failure.png](08-phone5-failure.png) | Controller shows connected seat and return controls after the round. | Codex |
| ![11-phone8-failure.png](11-phone8-failure.png) | Controller shows connected seat and return controls after the round. | Codex |
| ![05-phone2-failure.png](05-phone2-failure.png) | Controller shows connected seat and return controls after the round. | Codex |
| ![09-phone6-failure.png](09-phone6-failure.png) | Controller shows connected seat and return controls after the round. | Codex |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |

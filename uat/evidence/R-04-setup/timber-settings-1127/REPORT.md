# R-04-setup UAT evidence

Status: **failed**

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs R-04-setup --phones 1 --timeout-min 20 --max-mb 48 --out timber-settings-1127`
Commit: `49d3aea73d96b4cac717510544b5ae91380c7e5f`
Viewports: 667×375, 844×390, 1920×1080, 1280×720

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1459.7 | completed |
| Open TV picker | 147.5 | completed |
| TV game highlight moves | 177.4 | completed |
| TV game highlight moves | 165.0 | completed |
| TV expands game | 165.1 | completed |
| Open settings and mirror default values | 1944.5 | completed |
| Collapse TV settings | 117.4 | completed |
| TV game highlight moves | 161.9 | completed |
| TV expands game | 183.2 | completed |
| Collapse TV settings | 116.2 | completed |
| TV game highlight moves | 163.4 | completed |
| TV expands game | 158.4 | completed |
| Change Hints in later shifts to On | 164.3 | completed |
| Collapse TV settings | 130.8 | completed |
| TV game highlight moves | 163.4 | completed |
| TV game highlight moves | 164.6 | completed |
| TV expands game | 152.4 | completed |
| Other installed schemas need no console-specific code | 3411.8 | completed |
| Focus Categories | 180.7 | completed |
| Open category choices | 147.6 | completed |
| Open Around the world tab | 3.4 | completed |
| Open Singapore tab | 163.8 | completed |
| Open Around the world tab | 175.9 | completed |
| Open Around the world tab | 3.0 | completed |
| Move category focus | 148.3 | completed |
| Move category focus | 161.6 | completed |
| Move category focus | 162.2 | completed |
| Move category focus | 163.1 | completed |
| Move category focus | 174.8 | completed |
| Expand categories in D-424 tabs and contain scrolling above Who’s in | 1670.4 | failed |
| Fatal / aborted: AssertionError [ERR_ASSERTION]: Category containment, including all eight cards in the eight-phone run: {"seats":1,"focusedInside":false,"panelClear":true,"paintedClear":true}<br>+ actual - expected<br><br>  {<br>+   focusedInside: false,<br>-   focusedInside: true,<br>    paintedClear: true,<br>    panelClear: true,<br>    seats: 1<br>  }<br><br>    at categoryGeometry (file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-04-setup.mjs:146:12)<br>    at async categoryFocus (file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-04-setup.mjs:129:7)<br>    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-04-setup.mjs:193:7<br>    at async deadline (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)<br>    at async Harness.step (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:194:26)<br>    at async setup (file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-04-setup.mjs:178:3)<br>    at async work (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:121:7)<br>    at async Module.run (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:131:5)<br>    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8 | 0.0 | failed |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- Open TV picker: Open TV picker presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV expands game: TV expands game presses: 1
- Collapse TV settings: Collapse TV settings presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV expands game: TV expands game presses: 1
- Collapse TV settings: Collapse TV settings presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV expands game: TV expands game presses: 1
- Change Hints in later shifts to On: Change Hints in later shifts to On presses: 1
- Collapse TV settings: Collapse TV settings presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV expands game: TV expands game presses: 1
- Focus Categories: Focus Categories presses: 1
- Open category choices: Open category choices presses: 1
- Open Around the world tab: Open Around the world tab presses: 0 — no press needed, already in state
- Open Singapore tab: Open Singapore tab presses: 1
- Open Around the world tab: Open Around the world tab presses: 1
- Open Around the world tab: Open Around the world tab presses: 0 — no press needed, already in state
- Move category focus: Move category focus presses: 1
- Move category focus: Move category focus presses: 1
- Move category focus: Move category focus presses: 1
- Move category focus: Move category focus presses: 1
- Move category focus: Move category focus presses: 1

Soft check failures:
None

Independent step failures:
- Fatal / aborted: AssertionError [ERR_ASSERTION]: Category containment, including all eight cards in the eight-phone run: {"seats":1,"focusedInside":false,"panelClear":true,"paintedClear":true}
+ actual - expected

  {
+   focusedInside: false,
-   focusedInside: true,
    paintedClear: true,
    panelClear: true,
    seats: 1
  }

    at categoryGeometry (file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-04-setup.mjs:146:12)
    at async categoryFocus (file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-04-setup.mjs:129:7)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-04-setup.mjs:193:7
    at async deadline (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)
    at async Harness.step (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:194:26)
    at async setup (file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-04-setup.mjs:178:3)
    at async work (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:121:7)
    at async Module.run (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:131:5)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8

Room creation failure diagnostics (console, pairing requests and WebSockets, including timing):
None

Expected errors (count):
None

## Real server

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![01-phone1-setup-leader-default-667.jpg](01-phone1-setup-leader-default-667.jpg) | | |
| ![02-phone1-setup-leader-default-844.jpg](02-phone1-setup-leader-default-844.jpg) | | |
| ![03-host-setup-tv-default.jpg](03-host-setup-tv-default.jpg) | | |
| ![04-host-setup-tv-default-720.jpg](04-host-setup-tv-default-720.jpg) | | |
| ![05-phone1-peek-poker-rounds-leader-667.jpg](05-phone1-peek-poker-rounds-leader-667.jpg) | | |
| ![06-host-peek-poker-rounds-tv.jpg](06-host-peek-poker-rounds-tv.jpg) | | |
| ![07-host-wok-later-shift-hints-on-tv.jpg](07-host-wok-later-shift-hints-on-tv.jpg) | | |
| ![08-phone1-tabao-settings-remote-844.jpg](08-phone1-tabao-settings-remote-844.jpg) | | |
| ![09-host-categories-world-top-tv-1080.jpg](09-host-categories-world-top-tv-1080.jpg) | | |
| ![10-host-failure.png](10-host-failure.png) | | |
| ![11-phone1-failure.png](11-phone1-failure.png) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |

## Visual review · 27 November

Codex inspected all eleven captures. The Wok Kaki TV row initially read Off. The paired leader changed it to On and both the host and phone showed the new value. The subsequent Rabakz category test stopped while scrolling toward the bottom of Around the world. The focused Geography row failed the viewport containment check. R-33 tracks investigation and the rerun.

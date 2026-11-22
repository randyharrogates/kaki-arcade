# T-08-controller UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs T-08-controller --phones 2 --timeout-min 20 --max-mb 32 --out rerun16-1123`
Commit: `7f22834d87b97eda6fdcc32fc2ce821a96218b58`
Viewports: 844×390, 667×375, 932×430, 1920×1080

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1161.9 | completed |
| TV expands game | 224.2 | completed |
| Focus ○ Start | 114.8 | completed |
| Start selected game | 163.5 | completed |
| Ready seat 1 with own Circle | 269.7 | completed |
| Ready seat 2 with own Circle | 154.8 | completed |
| T-08-controller rendering 81 | 0.0 | completed |
| D-306 edge inset ladder | 0.2 | completed |
| T-08-controller rendering 84 | 0.0 | completed |
| T-08-controller rendering 89 | 0.1 | completed |
| T-08-controller post-condition 93 | 0.0 | completed |
| T-08-controller rendering 98 | 0.0 | completed |
| T-08-controller rendering 89 | 0.0 | completed |
| T-08-controller post-condition 93 | 0.0 | completed |
| T-08-controller rendering 98 | 0.0 | completed |
| T-08-controller rendering 89 | 0.0 | completed |
| T-08-controller post-condition 93 | 0.0 | completed |
| T-08-controller rendering 98 | 0.0 | completed |
| T-08-controller rendering 89 | 0.0 | completed |
| T-08-controller post-condition 93 | 0.0 | completed |
| T-08-controller rendering 98 | 0.0 | completed |
| T-08-controller rendering 81 | 0.0 | completed |
| D-306 edge inset ladder | 0.0 | completed |
| T-08-controller rendering 84 | 0.0 | completed |
| T-08-controller rendering 89 | 0.0 | completed |
| T-08-controller post-condition 93 | 0.0 | completed |
| T-08-controller rendering 98 | 0.0 | completed |
| T-08-controller rendering 89 | 0.0 | completed |
| T-08-controller post-condition 93 | 0.0 | completed |
| T-08-controller rendering 98 | 0.0 | completed |
| T-08-controller rendering 89 | 0.0 | completed |
| T-08-controller post-condition 93 | 0.0 | completed |
| T-08-controller rendering 98 | 0.0 | completed |
| T-08-controller rendering 89 | 0.0 | completed |
| T-08-controller post-condition 93 | 0.0 | completed |
| T-08-controller rendering 98 | 0.0 | completed |
| T-08-controller rendering 81 | 0.0 | completed |
| D-306 edge inset ladder | 0.0 | completed |
| T-08-controller rendering 84 | 0.0 | completed |
| T-08-controller rendering 89 | 0.0 | completed |
| T-08-controller post-condition 93 | 0.0 | completed |
| T-08-controller rendering 98 | 0.0 | completed |
| T-08-controller rendering 89 | 0.0 | completed |
| T-08-controller post-condition 93 | 0.0 | completed |
| T-08-controller rendering 98 | 0.0 | completed |
| T-08-controller rendering 89 | 0.0 | completed |
| T-08-controller post-condition 93 | 0.0 | completed |
| T-08-controller rendering 98 | 0.0 | completed |
| T-08-controller rendering 89 | 0.0 | completed |
| T-08-controller post-condition 93 | 0.0 | completed |
| T-08-controller rendering 98 | 0.0 | completed |
| T-08-controller post-condition 118 | 0.0 | completed |
| T-08-controller post-condition 145 | 0.1 | completed |
| T-08-controller post-condition 148 | 0.1 | completed |
| T-08-controller post-condition 149 | 0.0 | completed |
| T-08-controller post-condition 149 | 0.0 | completed |
| T-08-controller post-condition 161 | 0.1 | completed |
| T-08-controller post-condition 161 | 0.0 | completed |
| T-08-controller post-condition 162 | 0.0 | completed |
| T-08-controller post-condition 162 | 0.0 | completed |
| Menu acknowledgement | 45.9 | completed |
| T-08-controller post-condition 185 | 0.5 | completed |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- TV expands game: TV expands game presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- Ready seat 1 with own Circle: seat 1 Circle presses: 1
- Ready seat 2 with own Circle: seat 2 Circle presses: 1
- D-306 edge inset ladder: Controller edge inset at 844: 5 — retried
- D-306 edge inset ladder: Controller play height at 844: 318 — retried
- D-306 edge inset ladder: Controller status row height at 844: 21 — retried
- D-306 edge inset ladder: Controller ring gap at 844: 13 — retried
- D-306 edge inset ladder: Controller status row width at 844: 834 — retried
- D-306 edge inset ladder: Controller cross width at 844: 110 — retried
- D-306 edge inset ladder: Controller cross height at 844: 110 — retried
- D-306 edge inset ladder: Controller circle width at 844: 110 — retried
- D-306 edge inset ladder: Controller circle height at 844: 110 — retried
- D-306 edge inset ladder: Controller square width at 844: 110 — retried
- D-306 edge inset ladder: Controller square height at 844: 110 — retried
- D-306 edge inset ladder: Controller triangle width at 844: 110 — retried
- D-306 edge inset ladder: Controller triangle height at 844: 110 — retried
- D-306 edge inset ladder: Controller edge inset at 667: 13 — retried
- D-306 edge inset ladder: Controller play height at 667: 303 — retried
- D-306 edge inset ladder: Controller status row height at 667: 21 — retried
- D-306 edge inset ladder: Controller ring gap at 667: 13 — retried
- D-306 edge inset ladder: Controller status row width at 667: 641 — retried
- D-306 edge inset ladder: Controller cross width at 667: 98 — retried
- D-306 edge inset ladder: Controller cross height at 667: 98 — retried
- D-306 edge inset ladder: Controller circle width at 667: 98 — retried
- D-306 edge inset ladder: Controller circle height at 667: 98 — retried
- D-306 edge inset ladder: Controller square width at 667: 98 — retried
- D-306 edge inset ladder: Controller square height at 667: 98 — retried
- D-306 edge inset ladder: Controller triangle width at 667: 98 — retried
- D-306 edge inset ladder: Controller triangle height at 667: 98 — retried
- D-306 edge inset ladder: Controller edge inset at 932: 13 — retried
- D-306 edge inset ladder: Controller play height at 932: 358 — retried
- D-306 edge inset ladder: Controller status row height at 932: 21 — retried
- D-306 edge inset ladder: Controller ring gap at 932: 13 — retried
- D-306 edge inset ladder: Controller status row width at 932: 906 — retried
- D-306 edge inset ladder: Controller cross width at 932: 121 — retried
- D-306 edge inset ladder: Controller cross height at 932: 121 — retried
- D-306 edge inset ladder: Controller circle width at 932: 121 — retried
- D-306 edge inset ladder: Controller circle height at 932: 121 — retried
- D-306 edge inset ladder: Controller square width at 932: 121 — retried
- D-306 edge inset ladder: Controller square height at 932: 121 — retried
- D-306 edge inset ladder: Controller triangle width at 932: 121 — retried
- D-306 edge inset ladder: Controller triangle height at 932: 121 — retried

Soft check failures:
None

Independent step failures:
None

Room creation failure diagnostics (console, pairing requests and WebSockets, including timing):
None

Expected errors (count):
None

## Real server

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![01-phone1-phone-844.jpg](01-phone1-phone-844.jpg) | | |
| ![02-phone1-phone-667.jpg](02-phone1-phone-667.jpg) | | |
| ![03-phone1-phone-932.jpg](03-phone1-phone-932.jpg) | | |
| ![13-host-tv-stick-moved.jpg](13-host-tv-stick-moved.jpg) | | |
| ![14-host-tv-picked-up.jpg](14-host-tv-picked-up.jpg) | | |
| ![15-host-tv-thrown.jpg](15-host-tv-thrown.jpg) | | |
| ![16-host-tv-dashed.jpg](16-host-tv-dashed.jpg) | | |
| ![17-phone1-phone-act.jpg](17-phone1-phone-act.jpg) | | |
| ![18-host-tv-paused.jpg](18-host-tv-paused.jpg) | | |
| ![19-phone1-phone-paused.jpg](19-phone1-phone-paused.jpg) | | |
| ![20-host-tv-resumed.jpg](20-host-tv-resumed.jpg) | | |
| ![21-phone1-phone-resumed.jpg](21-phone1-phone-resumed.jpg) | | |

## Strips

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![12-strip-stick-drag.jpg](12-strip-stick-drag.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |

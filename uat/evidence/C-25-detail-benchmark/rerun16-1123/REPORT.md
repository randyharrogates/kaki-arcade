# C-25-detail-benchmark UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs C-25-detail-benchmark --phones 1 --timeout-min 20 --max-mb 32 --out rerun16-1123`
Commit: `f48564ea95807c004fa8b6a658fb0d261d0a29f6`
Viewports: 1920×1080, 1280×720

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1330.8 | completed |
| Join Benchmark | 375.6 | completed |
| TV expands game | 94.8 | completed |
| Start selected game | 287.0 | completed |
| Menu acknowledgement | 23.8 | completed |
| Focus TV Quit to picker | 283.6 | completed |
| Focus TV Quit to picker | 143.6 | completed |
| Focus TV Quit to picker | 224.8 | completed |
| Quit to picker | 38.0 | completed |
| TV expands game | 87.8 | completed |
| Start selected game | 284.6 | completed |
| Cached preparation < measured idle probe cost + 100 ms | 0.1 | completed |
| Menu acknowledgement | 20.2 | completed |
| Focus TV Quit to picker | 283.5 | completed |
| Focus TV Quit to picker | 146.8 | completed |
| Focus TV Quit to picker | 219.8 | completed |
| Quit to picker | 39.8 | completed |
| TV expands game | 92.7 | completed |
| Start selected game | 271.8 | completed |
| Menu acknowledgement | 20.4 | completed |
| Focus TV Quit to picker | 286.7 | completed |
| Focus TV Quit to picker | 145.4 | completed |
| Focus TV Quit to picker | 194.3 | completed |
| Quit to picker | 44.7 | completed |
| TV expands game | 88.8 | completed |
| Start selected game | 274.7 | completed |
| explicit-full preparation < 100 ms | 0.0 | completed |
| Menu acknowledgement | 21.0 | completed |
| Focus TV Quit to picker | 277.7 | completed |
| Focus TV Quit to picker | 142.7 | completed |
| Focus TV Quit to picker | 181.5 | completed |
| Quit to picker | 41.6 | completed |
| TV expands game | 89.5 | completed |
| Start selected game | 302.5 | completed |
| no-scene preparation < 100 ms | 0.0 | completed |
| Menu acknowledgement | 22.3 | completed |
| Focus TV Quit to picker | 282.2 | completed |
| Focus TV Quit to picker | 150.3 | completed |
| Focus TV Quit to picker | 176.8 | completed |
| Quit to picker | 49.1 | completed |
| Benchmark | 144.7 | joined |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- TV expands game: TV expands game presses: 1
- Start selected game: Start selected game presses: 1
- Focus TV Quit to picker: Focus TV Quit to picker presses: 1
- Focus TV Quit to picker: Focus TV Quit to picker presses: 1
- Focus TV Quit to picker: Focus TV Quit to picker presses: 1
- Quit to picker: Quit to picker presses: 1
- TV expands game: TV expands game presses: 1
- Start selected game: Start selected game presses: 1
- Focus TV Quit to picker: Focus TV Quit to picker presses: 1
- Focus TV Quit to picker: Focus TV Quit to picker presses: 1
- Focus TV Quit to picker: Focus TV Quit to picker presses: 1
- Quit to picker: Quit to picker presses: 1
- TV expands game: TV expands game presses: 1
- Start selected game: Start selected game presses: 1
- Focus TV Quit to picker: Focus TV Quit to picker presses: 1
- Focus TV Quit to picker: Focus TV Quit to picker presses: 1
- Focus TV Quit to picker: Focus TV Quit to picker presses: 1
- Quit to picker: Quit to picker presses: 1
- TV expands game: TV expands game presses: 1
- Start selected game: Start selected game presses: 1
- Focus TV Quit to picker: Focus TV Quit to picker presses: 1
- Focus TV Quit to picker: Focus TV Quit to picker presses: 1
- Focus TV Quit to picker: Focus TV Quit to picker presses: 1
- Quit to picker: Quit to picker presses: 1
- TV expands game: TV expands game presses: 1
- Start selected game: Start selected game presses: 1
- Focus TV Quit to picker: Focus TV Quit to picker presses: 1
- Focus TV Quit to picker: Focus TV Quit to picker presses: 1
- Focus TV Quit to picker: Focus TV Quit to picker presses: 1
- Quit to picker: Quit to picker presses: 1

Soft check failures:
None

Independent step failures:
None

Room creation failure diagnostics (console, pairing requests and WebSockets, including timing):
None

Expected errors (count):
None

## Strips

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![04-strip-auto-starting-1920.jpg](04-strip-auto-starting-1920.jpg) | | |

## Real server

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![05-host-auto-ready-1920.jpg](05-host-auto-ready-1920.jpg) | | |
| ![06-host-auto-ready-1280.jpg](06-host-auto-ready-1280.jpg) | | |
| ![07-host-cached-ready-1920.jpg](07-host-cached-ready-1920.jpg) | | |
| ![08-host-cached-ready-1280.jpg](08-host-cached-ready-1280.jpg) | | |
| ![09-host-slow-starting-1920.jpg](09-host-slow-starting-1920.jpg) | | |
| ![10-host-slow-ready-1920.jpg](10-host-slow-ready-1920.jpg) | | |
| ![11-host-slow-ready-1280.jpg](11-host-slow-ready-1280.jpg) | | |
| ![12-host-explicit-full-ready-1920.jpg](12-host-explicit-full-ready-1920.jpg) | | |
| ![13-host-explicit-full-ready-1280.jpg](13-host-explicit-full-ready-1280.jpg) | | |
| ![14-host-no-scene-ready-1920.jpg](14-host-no-scene-ready-1920.jpg) | | |
| ![15-host-no-scene-ready-1280.jpg](15-host-no-scene-ready-1280.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |

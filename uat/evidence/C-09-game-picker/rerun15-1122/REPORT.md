# C-09-game-picker UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs C-09-game-picker --phones 2 --timeout-min 20 --max-mb 32 --out rerun15-1122`
Commit: `88e43944273343c0eb154ff16b56931507390d0d`
Viewports: 1920×1080, 844×390, 1280×720, 3840×2160, 390×844, 320×568, 932×430

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1304.1 | completed |
| Join Cloud Noodle | 328.7 | completed |
| Join Pebble Puff | 248.9 | completed |
| Real leader and watcher follow focus, expand, collapse and start | 4121.8 | completed |
| Host reload during picker restores lobby; leader departure transfers controls | 4606.4 | completed |
| Demo 720p players=0 | 557.9 | completed |
| Demo 720p players=8&state=start | 583.4 | completed |
| Demo 1080p players=0 | 560.6 | completed |
| Demo 1080p players=8&state=start | 607.6 | completed |
| Demo 1080p players=1&state=start | 582.4 | completed |
| Demo 4K players=0 | 986.0 | completed |
| Demo 4K players=8&state=start | 1002.5 | completed |
| Stable stage band 720p with wide names | 1044.3 | completed |
| Stable stage band 1080p with wide names | 1063.3 | completed |
| C-09 320x568 leader picker normal names: demo ready | 113.4 | completed |
| C-09 320x568 leader &state=start normal names: demo ready | 86.0 | completed |
| C-09 320x568 leader &state=starting normal names: demo ready | 57.7 | completed |
| C-09 320x568 leader &players=0 normal names: demo ready | 76.0 | completed |
| C-09 320x568 leader &state=start&players=0 normal names: demo ready | 76.9 | completed |
| C-09 320x568 leader &state=start&failure=1 normal names: demo ready | 62.3 | completed |
| C-09 320x568 leader picker &names=wide: demo ready | 86.1 | completed |
| C-09 320x568 leader &state=start &names=wide: demo ready | 86.8 | completed |
| C-09 320x568 leader &state=starting &names=wide: demo ready | 81.4 | completed |
| C-09 320x568 leader &players=0 &names=wide: demo ready | 75.0 | completed |
| C-09 320x568 leader &state=start&players=0 &names=wide: demo ready | 75.9 | completed |
| C-09 320x568 leader &state=start&failure=1 &names=wide: demo ready | 78.2 | completed |
| C-09 320x568 watcher picker normal names: demo ready | 82.4 | completed |
| C-09 320x568 watcher &state=start normal names: demo ready | 76.4 | completed |
| C-09 320x568 watcher &state=starting normal names: demo ready | 73.7 | completed |
| C-09 320x568 watcher &players=0 normal names: demo ready | 77.9 | completed |
| C-09 320x568 watcher &state=start&players=0 normal names: demo ready | 76.8 | completed |
| C-09 320x568 watcher &state=start&failure=1 normal names: demo ready | 76.1 | completed |
| C-09 320x568 watcher picker &names=wide: demo ready | 80.5 | completed |
| C-09 320x568 watcher &state=start &names=wide: demo ready | 73.8 | completed |
| C-09 320x568 watcher &state=starting &names=wide: demo ready | 72.4 | completed |
| C-09 320x568 watcher &players=0 &names=wide: demo ready | 75.7 | completed |
| C-09 320x568 watcher &state=start&players=0 &names=wide: demo ready | 82.8 | completed |
| C-09 320x568 watcher &state=start&failure=1 &names=wide: demo ready | 73.5 | completed |
| C-09 360x667 leader picker normal names: demo ready | 78.7 | completed |
| C-09 360x667 leader &state=start normal names: demo ready | 87.4 | completed |
| C-09 360x667 leader &state=starting normal names: demo ready | 87.7 | completed |
| C-09 360x667 leader &players=0 normal names: demo ready | 82.6 | completed |
| C-09 360x667 leader &state=start&players=0 normal names: demo ready | 80.1 | completed |
| C-09 360x667 leader &state=start&failure=1 normal names: demo ready | 76.7 | completed |
| C-09 360x667 leader picker &names=wide: demo ready | 77.8 | completed |
| C-09 360x667 leader &state=start &names=wide: demo ready | 82.0 | completed |
| C-09 360x667 leader &state=starting &names=wide: demo ready | 73.4 | completed |
| C-09 360x667 leader &players=0 &names=wide: demo ready | 74.7 | completed |
| C-09 360x667 leader &state=start&players=0 &names=wide: demo ready | 81.7 | completed |
| C-09 360x667 leader &state=start&failure=1 &names=wide: demo ready | 75.5 | completed |
| C-09 360x667 watcher picker normal names: demo ready | 75.3 | completed |
| C-09 360x667 watcher &state=start normal names: demo ready | 58.7 | completed |
| C-09 360x667 watcher &state=starting normal names: demo ready | 72.6 | completed |
| C-09 360x667 watcher &players=0 normal names: demo ready | 87.4 | completed |
| C-09 360x667 watcher &state=start&players=0 normal names: demo ready | 87.6 | completed |
| C-09 360x667 watcher &state=start&failure=1 normal names: demo ready | 81.8 | completed |
| C-09 360x667 watcher picker &names=wide: demo ready | 82.7 | completed |
| C-09 360x667 watcher &state=start &names=wide: demo ready | 82.5 | completed |
| C-09 360x667 watcher &state=starting &names=wide: demo ready | 83.2 | completed |
| C-09 360x667 watcher &players=0 &names=wide: demo ready | 74.2 | completed |
| C-09 360x667 watcher &state=start&players=0 &names=wide: demo ready | 73.9 | completed |
| C-09 360x667 watcher &state=start&failure=1 &names=wide: demo ready | 93.8 | completed |
| C-09 390x844 leader picker normal names: demo ready | 175.8 | completed |
| C-09 390x844 leader &state=start normal names: demo ready | 175.1 | completed |
| C-09 390x844 leader &state=starting normal names: demo ready | 567.1 | completed |
| C-09 390x844 leader &players=0 normal names: demo ready | 178.4 | completed |
| C-09 390x844 leader &state=start&players=0 normal names: demo ready | 192.8 | completed |
| C-09 390x844 leader &state=start&failure=1 normal names: demo ready | 192.4 | completed |
| C-09 390x844 leader picker &names=wide: demo ready | 70.0 | completed |
| C-09 390x844 leader &state=start &names=wide: demo ready | 80.4 | completed |
| C-09 390x844 leader &state=starting &names=wide: demo ready | 56.0 | completed |
| C-09 390x844 leader &players=0 &names=wide: demo ready | 77.8 | completed |
| C-09 390x844 leader &state=start&players=0 &names=wide: demo ready | 80.5 | completed |
| C-09 390x844 leader &state=start&failure=1 &names=wide: demo ready | 64.3 | completed |
| C-09 390x844 watcher picker normal names: demo ready | 172.8 | completed |
| C-09 390x844 watcher &state=start normal names: demo ready | 172.8 | completed |
| C-09 390x844 watcher &state=starting normal names: demo ready | 546.1 | completed |
| C-09 390x844 watcher &players=0 normal names: demo ready | 176.5 | completed |
| C-09 390x844 watcher &state=start&players=0 normal names: demo ready | 171.3 | completed |
| C-09 390x844 watcher &state=start&failure=1 normal names: demo ready | 171.9 | completed |
| C-09 390x844 watcher picker &names=wide: demo ready | 66.3 | completed |
| C-09 390x844 watcher &state=start &names=wide: demo ready | 89.7 | completed |
| C-09 390x844 watcher &state=starting &names=wide: demo ready | 71.0 | completed |
| C-09 390x844 watcher &players=0 &names=wide: demo ready | 92.9 | completed |
| C-09 390x844 watcher &state=start&players=0 &names=wide: demo ready | 94.5 | completed |
| C-09 390x844 watcher &state=start&failure=1 &names=wide: demo ready | 84.5 | completed |
| C-09 430x932 leader picker normal names: demo ready | 66.8 | completed |
| C-09 430x932 leader &state=start normal names: demo ready | 63.0 | completed |
| C-09 430x932 leader &state=starting normal names: demo ready | 74.1 | completed |
| C-09 430x932 leader &players=0 normal names: demo ready | 77.8 | completed |
| C-09 430x932 leader &state=start&players=0 normal names: demo ready | 82.3 | completed |
| C-09 430x932 leader &state=start&failure=1 normal names: demo ready | 83.5 | completed |
| C-09 430x932 leader picker &names=wide: demo ready | 67.8 | completed |
| C-09 430x932 leader &state=start &names=wide: demo ready | 80.8 | completed |
| C-09 430x932 leader &state=starting &names=wide: demo ready | 99.8 | completed |
| C-09 430x932 leader &players=0 &names=wide: demo ready | 85.1 | completed |
| C-09 430x932 leader &state=start&players=0 &names=wide: demo ready | 88.5 | completed |
| C-09 430x932 leader &state=start&failure=1 &names=wide: demo ready | 67.7 | completed |
| C-09 430x932 watcher picker normal names: demo ready | 77.8 | completed |
| C-09 430x932 watcher &state=start normal names: demo ready | 75.4 | completed |
| C-09 430x932 watcher &state=starting normal names: demo ready | 58.9 | completed |
| C-09 430x932 watcher &players=0 normal names: demo ready | 78.5 | completed |
| C-09 430x932 watcher &state=start&players=0 normal names: demo ready | 77.3 | completed |
| C-09 430x932 watcher &state=start&failure=1 normal names: demo ready | 70.0 | completed |
| C-09 430x932 watcher picker &names=wide: demo ready | 102.1 | completed |
| C-09 430x932 watcher &state=start &names=wide: demo ready | 73.1 | completed |
| C-09 430x932 watcher &state=starting &names=wide: demo ready | 87.5 | completed |
| C-09 430x932 watcher &players=0 &names=wide: demo ready | 75.5 | completed |
| C-09 430x932 watcher &state=start&players=0 &names=wide: demo ready | 80.3 | completed |
| C-09 430x932 watcher &state=start&failure=1 &names=wide: demo ready | 71.0 | completed |
| C-09 568x320 leader picker normal names: demo ready | 87.9 | completed |
| C-09 568x320 leader &state=start normal names: demo ready | 82.2 | completed |
| C-09 568x320 leader &state=starting normal names: demo ready | 55.3 | completed |
| C-09 568x320 leader &players=0 normal names: demo ready | 78.8 | completed |
| C-09 568x320 leader &state=start&players=0 normal names: demo ready | 82.9 | completed |
| C-09 568x320 leader &state=start&failure=1 normal names: demo ready | 65.9 | completed |
| C-09 568x320 leader picker &names=wide: demo ready | 80.2 | completed |
| C-09 568x320 leader &state=start &names=wide: demo ready | 83.2 | completed |
| C-09 568x320 leader &state=starting &names=wide: demo ready | 56.7 | completed |
| C-09 568x320 leader &players=0 &names=wide: demo ready | 82.1 | completed |
| C-09 568x320 leader &state=start&players=0 &names=wide: demo ready | 100.6 | completed |
| C-09 568x320 leader &state=start&failure=1 &names=wide: demo ready | 73.0 | completed |
| C-09 568x320 watcher picker normal names: demo ready | 79.9 | completed |
| C-09 568x320 watcher &state=start normal names: demo ready | 76.9 | completed |
| C-09 568x320 watcher &state=starting normal names: demo ready | 75.3 | completed |
| C-09 568x320 watcher &players=0 normal names: demo ready | 79.2 | completed |
| C-09 568x320 watcher &state=start&players=0 normal names: demo ready | 86.3 | completed |
| C-09 568x320 watcher &state=start&failure=1 normal names: demo ready | 81.1 | completed |
| C-09 568x320 watcher picker &names=wide: demo ready | 61.3 | completed |
| C-09 568x320 watcher &state=start &names=wide: demo ready | 81.4 | completed |
| C-09 568x320 watcher &state=starting &names=wide: demo ready | 57.8 | completed |
| C-09 568x320 watcher &players=0 &names=wide: demo ready | 80.2 | completed |
| C-09 568x320 watcher &state=start&players=0 &names=wide: demo ready | 71.5 | completed |
| C-09 568x320 watcher &state=start&failure=1 &names=wide: demo ready | 83.6 | completed |
| C-09 667x375 leader picker normal names: demo ready | 98.2 | completed |
| C-09 667x375 leader &state=start normal names: demo ready | 84.5 | completed |
| C-09 667x375 leader &state=starting normal names: demo ready | 61.9 | completed |
| C-09 667x375 leader &players=0 normal names: demo ready | 83.2 | completed |
| C-09 667x375 leader &state=start&players=0 normal names: demo ready | 82.9 | completed |
| C-09 667x375 leader &state=start&failure=1 normal names: demo ready | 92.6 | completed |
| C-09 667x375 leader picker &names=wide: demo ready | 87.2 | completed |
| C-09 667x375 leader &state=start &names=wide: demo ready | 92.5 | completed |
| C-09 667x375 leader &state=starting &names=wide: demo ready | 82.2 | completed |
| C-09 667x375 leader &players=0 &names=wide: demo ready | 91.4 | completed |
| C-09 667x375 leader &state=start&players=0 &names=wide: demo ready | 86.8 | completed |
| C-09 667x375 leader &state=start&failure=1 &names=wide: demo ready | 89.8 | completed |
| C-09 667x375 watcher picker normal names: demo ready | 97.2 | completed |
| C-09 667x375 watcher &state=start normal names: demo ready | 117.2 | completed |
| C-09 667x375 watcher &state=starting normal names: demo ready | 87.8 | completed |
| C-09 667x375 watcher &players=0 normal names: demo ready | 88.7 | completed |
| C-09 667x375 watcher &state=start&players=0 normal names: demo ready | 80.9 | completed |
| C-09 667x375 watcher &state=start&failure=1 normal names: demo ready | 91.0 | completed |
| C-09 667x375 watcher picker &names=wide: demo ready | 89.1 | completed |
| C-09 667x375 watcher &state=start &names=wide: demo ready | 70.4 | completed |
| C-09 667x375 watcher &state=starting &names=wide: demo ready | 89.3 | completed |
| C-09 667x375 watcher &players=0 &names=wide: demo ready | 86.0 | completed |
| C-09 667x375 watcher &state=start&players=0 &names=wide: demo ready | 78.2 | completed |
| C-09 667x375 watcher &state=start&failure=1 &names=wide: demo ready | 89.6 | completed |
| C-09 844x390 leader picker normal names: demo ready | 111.3 | completed |
| C-09 844x390 leader &state=start normal names: demo ready | 84.2 | completed |
| C-09 844x390 leader &state=starting normal names: demo ready | 90.9 | completed |
| C-09 844x390 leader &players=0 normal names: demo ready | 76.8 | completed |
| C-09 844x390 leader &state=start&players=0 normal names: demo ready | 84.5 | completed |
| C-09 844x390 leader &state=start&failure=1 normal names: demo ready | 82.1 | completed |
| C-09 844x390 leader picker &names=wide: demo ready | 89.0 | completed |
| C-09 844x390 leader &state=start &names=wide: demo ready | 91.8 | completed |
| C-09 844x390 leader &state=starting &names=wide: demo ready | 74.6 | completed |
| C-09 844x390 leader &players=0 &names=wide: demo ready | 85.8 | completed |
| C-09 844x390 leader &state=start&players=0 &names=wide: demo ready | 79.0 | completed |
| C-09 844x390 leader &state=start&failure=1 &names=wide: demo ready | 100.2 | completed |
| C-09 844x390 watcher picker normal names: demo ready | 96.9 | completed |
| C-09 844x390 watcher &state=start normal names: demo ready | 89.5 | completed |
| C-09 844x390 watcher &state=starting normal names: demo ready | 88.5 | completed |
| C-09 844x390 watcher &players=0 normal names: demo ready | 77.1 | completed |
| C-09 844x390 watcher &state=start&players=0 normal names: demo ready | 86.4 | completed |
| C-09 844x390 watcher &state=start&failure=1 normal names: demo ready | 85.9 | completed |
| C-09 844x390 watcher picker &names=wide: demo ready | 93.7 | completed |
| C-09 844x390 watcher &state=start &names=wide: demo ready | 75.1 | completed |
| C-09 844x390 watcher &state=starting &names=wide: demo ready | 110.8 | completed |
| C-09 844x390 watcher &players=0 &names=wide: demo ready | 85.9 | completed |
| C-09 844x390 watcher &state=start&players=0 &names=wide: demo ready | 86.0 | completed |
| C-09 844x390 watcher &state=start&failure=1 &names=wide: demo ready | 81.3 | completed |
| C-09 932x430 leader picker normal names: demo ready | 87.3 | completed |
| C-09 932x430 leader &state=start normal names: demo ready | 83.3 | completed |
| C-09 932x430 leader &state=starting normal names: demo ready | 77.5 | completed |
| C-09 932x430 leader &players=0 normal names: demo ready | 71.2 | completed |
| C-09 932x430 leader &state=start&players=0 normal names: demo ready | 105.6 | completed |
| C-09 932x430 leader &state=start&failure=1 normal names: demo ready | 88.4 | completed |
| C-09 932x430 leader picker &names=wide: demo ready | 86.4 | completed |
| C-09 932x430 leader &state=start &names=wide: demo ready | 80.6 | completed |
| C-09 932x430 leader &state=starting &names=wide: demo ready | 64.8 | completed |
| C-09 932x430 leader &players=0 &names=wide: demo ready | 83.8 | completed |
| C-09 932x430 leader &state=start&players=0 &names=wide: demo ready | 81.2 | completed |
| C-09 932x430 leader &state=start&failure=1 &names=wide: demo ready | 83.2 | completed |
| C-09 932x430 watcher picker normal names: demo ready | 80.5 | completed |
| C-09 932x430 watcher &state=start normal names: demo ready | 84.9 | completed |
| C-09 932x430 watcher &state=starting normal names: demo ready | 73.2 | completed |
| C-09 932x430 watcher &players=0 normal names: demo ready | 93.6 | completed |
| C-09 932x430 watcher &state=start&players=0 normal names: demo ready | 87.1 | completed |
| C-09 932x430 watcher &state=start&failure=1 normal names: demo ready | 85.3 | completed |
| C-09 932x430 watcher picker &names=wide: demo ready | 88.3 | completed |
| C-09 932x430 watcher &state=start &names=wide: demo ready | 79.9 | completed |
| C-09 932x430 watcher &state=starting &names=wide: demo ready | 78.0 | completed |
| C-09 932x430 watcher &players=0 &names=wide: demo ready | 75.4 | completed |
| C-09 932x430 watcher &state=start&players=0 &names=wide: demo ready | 85.5 | completed |
| C-09 932x430 watcher &state=start&failure=1 &names=wide: demo ready | 97.9 | completed |
| C-09 lobby Leave/header geometry | 14.5 | completed |
| C-09 noScroll | 0.4 | completed |
| C-09 lobby Leave/header geometry | 12.4 | completed |
| C-09 noScroll | 0.3 | completed |
| C-09 lobby Leave/header geometry | 14.2 | completed |
| C-09 noScroll | 0.4 | completed |
| C-09 lobby Leave/header geometry | 10.9 | completed |
| C-09 noScroll | 0.5 | completed |
| C-09 lobby Leave/header geometry | 11.6 | completed |
| C-09 noScroll | 0.4 | completed |
| C-09 lobby Leave/header geometry | 10.9 | completed |
| C-09 noScroll | 0.3 | completed |
| C-09 lobby Leave/header geometry | 10.6 | completed |
| C-09 noScroll | 0.3 | completed |
| C-09 lobby Leave/header geometry | 10.9 | completed |
| C-09 noScroll | 0.3 | completed |
| C-09 lobby Leave/header geometry | 10.6 | completed |
| C-09 noScroll | 0.3 | completed |
| C-09 lobby Leave/header geometry | 11.0 | completed |
| C-09 noScroll | 0.5 | completed |
| C-09 lobby Leave/header geometry | 11.1 | completed |
| C-09 noScroll | 0.3 | completed |
| C-09 lobby Leave/header geometry | 33.8 | completed |
| C-09 noScroll | 0.3 | completed |
| C-09 lobby Leave/header geometry | 13.7 | completed |
| C-09 noScroll | 0.4 | completed |
| C-09 lobby Leave/header geometry | 10.8 | completed |
| C-09 noScroll | 0.3 | completed |
| C-09 lobby Leave/header geometry | 10.9 | completed |
| C-09 noScroll | 0.3 | completed |
| C-09 lobby Leave/header geometry | 11.0 | completed |
| C-09 noScroll | 0.4 | completed |
| C-09 lobby Leave/header geometry | 10.8 | completed |
| C-09 noScroll | 0.3 | completed |
| C-09 lobby Leave/header geometry | 10.7 | completed |
| C-09 noScroll | 0.7 | completed |
| C-09 lobby Leave/header geometry | 10.8 | completed |
| C-09 noScroll | 0.3 | completed |
| C-09 lobby Leave/header geometry | 11.3 | completed |
| C-09 noScroll | 0.3 | completed |
| C-09 lobby Leave/header geometry | 10.8 | completed |
| C-09 noScroll | 0.3 | completed |
| C-09 lobby Leave/header geometry | 11.0 | completed |
| C-09 noScroll | 0.4 | completed |
| C-09 lobby Leave/header geometry | 10.9 | completed |
| C-09 noScroll | 0.3 | completed |
| C-09 lobby Leave/header geometry | 11.1 | completed |
| C-09 noScroll | 0.3 | completed |
| C-09 lobby Leave/header geometry | 11.0 | completed |
| C-09 noScroll | 0.3 | completed |
| C-09 lobby Leave/header geometry | 11.1 | completed |
| C-09 noScroll | 0.3 | completed |
| C-09 lobby Leave/header geometry | 11.6 | completed |
| C-09 noScroll | 0.3 | completed |
| C-09 lobby Leave/header geometry | 11.3 | completed |
| C-09 noScroll | 0.3 | completed |
| C-09 lobby Leave/header geometry | 11.1 | completed |
| C-09 noScroll | 0.3 | completed |
| C-09 lobby Leave/header geometry | 12.4 | completed |
| C-09 noScroll | 0.4 | completed |
| C-09 lobby Leave/header geometry | 11.7 | completed |
| C-09 noScroll | 0.3 | completed |
| C-09 lobby Leave/header geometry | 11.6 | completed |
| C-09 noScroll | 0.3 | completed |
| C-09-game-picker post-condition 252 | 11.0 | completed |
| Same-node focus slow10 strip | 4634.9 | completed |
| Same-node expand slow10 strip | 4608.9 | completed |
| Same-node collapse slow10 strip | 4433.7 | completed |
| Interrupted focus at 60 ms preserves every rectangle | 1114.6 | completed |
| Interrupted focus at 144 ms preserves every rectangle | 1162.4 | completed |
| Reduced motion retains final state without tile animation | 961.4 | completed |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- Real leader and watcher follow focus, expand, collapse and start: Largest timeline sample gap (ms): 33.373999999999796 — retried
- Real leader and watcher follow focus, expand, collapse and start: Samples during tile motion: 42 — retried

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
| ![01-host-real-picker.jpg](01-host-real-picker.jpg) | host real picker | |
| ![02-phone1-real-picker.jpg](02-phone1-real-picker.jpg) | phone1 real picker | |
| ![03-phone2-real-picker.jpg](03-phone2-real-picker.jpg) | phone2 real picker | |
| ![04-host-real-focus-150ms.jpg](04-host-real-focus-150ms.jpg) | host real focus 150ms | |
| ![05-host-real-focus.jpg](05-host-real-focus.jpg) | host real focus | |
| ![06-phone1-real-focus.jpg](06-phone1-real-focus.jpg) | phone1 real focus | |
| ![07-phone2-real-focus.jpg](07-phone2-real-focus.jpg) | phone2 real focus | |
| ![08-host-real-selected.jpg](08-host-real-selected.jpg) | host real selected | |
| ![09-phone1-real-selected.jpg](09-phone1-real-selected.jpg) | phone1 real selected | |
| ![10-phone2-real-selected.jpg](10-phone2-real-selected.jpg) | phone2 real selected | |
| ![11-host-real-reload-lobby.jpg](11-host-real-reload-lobby.jpg) | host real reload lobby | |
| ![12-phone1-real-reload-lobby.jpg](12-phone1-real-reload-lobby.jpg) | phone1 real reload lobby | |
| ![13-phone2-real-reload-lobby.jpg](13-phone2-real-reload-lobby.jpg) | phone2 real reload lobby | |
| ![14-host-real-leader-left.jpg](14-host-real-leader-left.jpg) | host real leader left | |
| ![15-phone1-real-leader-left.jpg](15-phone1-real-leader-left.jpg) | phone1 real leader left | |
| ![16-phone2-real-leader-left.jpg](16-phone2-real-leader-left.jpg) | phone2 real leader left | |
| ![17-host-real-empty-lobby-code.jpg](17-host-real-empty-lobby-code.jpg) | host real empty lobby code | |
| ![25-phone1-demo-390x844-picker.jpg](25-phone1-demo-390x844-picker.jpg) | phone1 demo 390x844 picker | |
| ![26-phone1-demo-390x844-state-start.jpg](26-phone1-demo-390x844-state-start.jpg) | phone1 demo 390x844 state start | |
| ![27-phone1-demo-390x844-state-starting.jpg](27-phone1-demo-390x844-state-starting.jpg) | phone1 demo 390x844 state starting | |
| ![28-phone1-demo-390x844-players-0.jpg](28-phone1-demo-390x844-players-0.jpg) | phone1 demo 390x844 players 0 | |
| ![29-phone1-demo-390x844-state-start-players-0.jpg](29-phone1-demo-390x844-state-start-players-0.jpg) | phone1 demo 390x844 state start players 0 | |
| ![30-phone1-demo-390x844-state-start-failure-1.jpg](30-phone1-demo-390x844-state-start-failure-1.jpg) | phone1 demo 390x844 state start failure 1 | |
| ![31-phone2-demo-390x844-picker.jpg](31-phone2-demo-390x844-picker.jpg) | phone2 demo 390x844 picker | |
| ![32-phone2-demo-390x844-state-start.jpg](32-phone2-demo-390x844-state-start.jpg) | phone2 demo 390x844 state start | |
| ![33-phone2-demo-390x844-state-starting.jpg](33-phone2-demo-390x844-state-starting.jpg) | phone2 demo 390x844 state starting | |
| ![34-phone2-demo-390x844-players-0.jpg](34-phone2-demo-390x844-players-0.jpg) | phone2 demo 390x844 players 0 | |
| ![35-phone2-demo-390x844-state-start-players-0.jpg](35-phone2-demo-390x844-state-start-players-0.jpg) | phone2 demo 390x844 state start players 0 | |
| ![36-phone2-demo-390x844-state-start-failure-1.jpg](36-phone2-demo-390x844-state-start-failure-1.jpg) | phone2 demo 390x844 state start failure 1 | |
| ![37-phone1-phone-lobby-leave-320x568-wide.jpg](37-phone1-phone-lobby-leave-320x568-wide.jpg) | phone1 phone lobby leave 320x568 wide | |
| ![38-phone1-phone-rename-leave-320x568-wide.jpg](38-phone1-phone-rename-leave-320x568-wide.jpg) | phone1 phone rename leave 320x568 wide | |
| ![39-host-load-failure.jpg](39-host-load-failure.jpg) | host load failure | |
| ![50-host-demo-focus-settled.jpg](50-host-demo-focus-settled.jpg) | host demo focus settled | |
| ![61-host-demo-expand-settled.jpg](61-host-demo-expand-settled.jpg) | host demo expand settled | |
| ![72-host-demo-collapse-settled.jpg](72-host-demo-collapse-settled.jpg) | host demo collapse settled | |
| ![73-host-demo-reduced-focus.jpg](73-host-demo-reduced-focus.jpg) | host demo reduced focus | |
| ![74-host-demo-reduced-expand.jpg](74-host-demo-reduced-expand.jpg) | host demo reduced expand | |
| ![75-host-demo-reduced-collapse.jpg](75-host-demo-reduced-collapse.jpg) | host demo reduced collapse | |
| ![76-phone1-demo-reduced-start.jpg](76-phone1-demo-reduced-start.jpg) | phone1 demo reduced start | |
| ![77-phone2-demo-reduced-start.jpg](77-phone2-demo-reduced-start.jpg) | phone2 demo reduced start | |

## Demo 720p

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![18-host-demo-720p-players-0.jpg](18-host-demo-720p-players-0.jpg) | host demo 720p players 0 | |
| ![19-host-demo-720p-players-8-state-start.jpg](19-host-demo-720p-players-8-state-start.jpg) | host demo 720p players 8 state start | |

## Demo 1080p

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![20-host-demo-1080p-players-0.jpg](20-host-demo-1080p-players-0.jpg) | host demo 1080p players 0 | |
| ![21-host-demo-1080p-players-8-state-start.jpg](21-host-demo-1080p-players-8-state-start.jpg) | host demo 1080p players 8 state start | |
| ![22-host-demo-1080p-players-1-state-start.jpg](22-host-demo-1080p-players-1-state-start.jpg) | host demo 1080p players 1 state start | |

## Demo 4K

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![23-host-demo-4K-players-0.png](23-host-demo-4K-players-0.png) | host demo 4K players 0 | |
| ![24-host-demo-4K-players-8-state-start.png](24-host-demo-4K-players-8-state-start.png) | host demo 4K players 8 state start | |

## Strips

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![49-strip-demo-focus-slow10.jpg](49-strip-demo-focus-slow10.jpg) | strip demo focus slow10 | |
| ![60-strip-demo-expand-slow10.jpg](60-strip-demo-expand-slow10.jpg) | strip demo expand slow10 | |
| ![71-strip-demo-collapse-slow10.jpg](71-strip-demo-collapse-slow10.jpg) | strip demo collapse slow10 | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |

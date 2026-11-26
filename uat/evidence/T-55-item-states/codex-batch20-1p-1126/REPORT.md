# T-55-item-states UAT evidence

Status: **completed-awaiting-visual-review**

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Mounted appearance review complete for all 36 host captures and 69 paired states at both widths. The station markers clear plated food, and loose rice, plates and bowls have distinct silhouettes. Plated turnip contrast, smooth plated rice and the small handles on burnt broth still require a physical-room recognition check.

Command: `node tools/uat/run.mjs T-55-item-states --phones 1 --timeout-min 20 --max-mb 64 --out codex-batch20-1p-1126`
Commit: `60ddb5efd113b218ea8d6d656ce748aec836c12f`
Viewports: 1920×1080, 1280×720

| Timing | ms | Status |
|---|---:|---|
| Item states full page 1 | 548.2 | completed |
| Item states full page 2 | 137.2 | completed |
| Item states full page 3 | 135.5 | completed |
| Item states full page 4 | 141.0 | completed |
| Item states full page 5 | 130.0 | completed |
| Item states full page 6 | 140.1 | completed |
| Item states full page 7 | 151.4 | completed |
| Item states full page 8 | 148.6 | completed |
| Item states full page 9 | 152.0 | completed |
| Item states full page 10 | 148.4 | completed |
| Item states full page 11 | 151.5 | completed |
| Item states full page 12 | 138.1 | completed |
| Item states full page 13 | 145.6 | completed |
| Item states full page 14 | 139.8 | completed |
| Item states full page 15 | 142.6 | completed |
| Item states full page 16 | 128.8 | completed |
| Item states full page 17 | 138.5 | completed |
| Item states full page 18 | 154.1 | completed |
| Item states half page 1 | 492.2 | completed |
| Item states half page 2 | 117.0 | completed |
| Item states half page 3 | 112.8 | completed |
| Item states half page 4 | 116.8 | completed |
| Item states half page 5 | 119.1 | completed |
| Item states half page 6 | 109.8 | completed |
| Item states half page 7 | 118.4 | completed |
| Item states half page 8 | 117.3 | completed |
| Item states half page 9 | 114.2 | completed |
| Item states half page 10 | 109.4 | completed |
| Item states half page 11 | 120.6 | completed |
| Item states half page 12 | 118.2 | completed |
| Item states half page 13 | 113.7 | completed |
| Item states half page 14 | 117.4 | completed |
| Item states half page 15 | 112.1 | completed |
| Item states half page 16 | 116.2 | completed |
| Item states half page 17 | 110.1 | completed |
| Item states half page 18 | 111.3 | completed |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
None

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
| ![01-host-full-item-states-1.jpg](01-host-full-item-states-1.jpg) | | |
| ![02-host-full-item-states-2.jpg](02-host-full-item-states-2.jpg) | | |
| ![03-host-full-item-states-3.jpg](03-host-full-item-states-3.jpg) | | |
| ![04-host-full-item-states-4.jpg](04-host-full-item-states-4.jpg) | | |
| ![05-host-full-item-states-5.jpg](05-host-full-item-states-5.jpg) | | |
| ![06-host-full-item-states-6.jpg](06-host-full-item-states-6.jpg) | | |
| ![07-host-full-item-states-7.jpg](07-host-full-item-states-7.jpg) | | |
| ![08-host-full-item-states-8.jpg](08-host-full-item-states-8.jpg) | | |
| ![09-host-full-item-states-9.jpg](09-host-full-item-states-9.jpg) | | |
| ![10-host-full-item-states-10.jpg](10-host-full-item-states-10.jpg) | | |
| ![11-host-full-item-states-11.jpg](11-host-full-item-states-11.jpg) | | |
| ![12-host-full-item-states-12.jpg](12-host-full-item-states-12.jpg) | | |
| ![13-host-full-item-states-13.jpg](13-host-full-item-states-13.jpg) | | |
| ![14-host-full-item-states-14.jpg](14-host-full-item-states-14.jpg) | | |
| ![15-host-full-item-states-15.jpg](15-host-full-item-states-15.jpg) | | |
| ![16-host-full-item-states-16.jpg](16-host-full-item-states-16.jpg) | | |
| ![17-host-full-item-states-17.jpg](17-host-full-item-states-17.jpg) | | |
| ![18-host-full-item-states-18.jpg](18-host-full-item-states-18.jpg) | | |
| ![19-host-half-item-states-1.jpg](19-host-half-item-states-1.jpg) | | |
| ![20-host-half-item-states-2.jpg](20-host-half-item-states-2.jpg) | | |
| ![21-host-half-item-states-3.jpg](21-host-half-item-states-3.jpg) | | |
| ![22-host-half-item-states-4.jpg](22-host-half-item-states-4.jpg) | | |
| ![23-host-half-item-states-5.jpg](23-host-half-item-states-5.jpg) | | |
| ![24-host-half-item-states-6.jpg](24-host-half-item-states-6.jpg) | | |
| ![25-host-half-item-states-7.jpg](25-host-half-item-states-7.jpg) | | |
| ![26-host-half-item-states-8.jpg](26-host-half-item-states-8.jpg) | | |
| ![27-host-half-item-states-9.jpg](27-host-half-item-states-9.jpg) | | |
| ![28-host-half-item-states-10.jpg](28-host-half-item-states-10.jpg) | | |
| ![29-host-half-item-states-11.jpg](29-host-half-item-states-11.jpg) | | |
| ![30-host-half-item-states-12.jpg](30-host-half-item-states-12.jpg) | | |
| ![31-host-half-item-states-13.jpg](31-host-half-item-states-13.jpg) | | |
| ![32-host-half-item-states-14.jpg](32-host-half-item-states-14.jpg) | | |
| ![33-host-half-item-states-15.jpg](33-host-half-item-states-15.jpg) | | |
| ![34-host-half-item-states-16.jpg](34-host-half-item-states-16.jpg) | | |
| ![35-host-half-item-states-17.jpg](35-host-half-item-states-17.jpg) | | |
| ![36-host-half-item-states-18.jpg](36-host-half-item-states-18.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |

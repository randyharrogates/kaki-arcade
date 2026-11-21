# T-18-served-dishes UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs -- T-18-served-dishes --phones 8 --timeout-min 20 --max-mb 32 --out t21-r2`
Commit: `80b93857735d5a1a7a2e9291c5cae194425e6708`
Viewports: 1920×1080, 1280×720

| Timing | ms | Status |
|---|---:|---|
| full kopi servings at 1920 | 3250.8 | completed |
| full teh servings at 1920 | 1877.3 | completed |
| full kopi servings at 1280 | 2454.7 | completed |
| full teh servings at 1280 | 1789.2 | completed |
| half kopi servings at 1920 | 2223.3 | completed |
| half teh servings at 1920 | 1744.6 | completed |
| half kopi servings at 1280 | 2368.0 | completed |
| half teh servings at 1280 | 1638.3 | completed |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
None

Room creation failure diagnostics (console, pairing requests and WebSockets, including timing):
None

Expected errors (count):
None

## Real server

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![01-host-full-kopi-1920-served-dishes.jpg](01-host-full-kopi-1920-served-dishes.jpg) | | |
| ![02-host-full-1920-held-dish.jpg](02-host-full-1920-held-dish.jpg) | | |
| ![03-host-full-teh-1920-served-dishes.jpg](03-host-full-teh-1920-served-dishes.jpg) | | |
| ![04-host-full-kopi-1280-served-dishes.jpg](04-host-full-kopi-1280-served-dishes.jpg) | | |
| ![05-host-full-1280-held-dish.jpg](05-host-full-1280-held-dish.jpg) | | |
| ![06-host-full-teh-1280-served-dishes.jpg](06-host-full-teh-1280-served-dishes.jpg) | | |
| ![07-host-half-kopi-1920-served-dishes.jpg](07-host-half-kopi-1920-served-dishes.jpg) | | |
| ![08-host-half-1920-held-dish.jpg](08-host-half-1920-held-dish.jpg) | | |
| ![09-host-half-teh-1920-served-dishes.jpg](09-host-half-teh-1920-served-dishes.jpg) | | |
| ![10-host-half-kopi-1280-served-dishes.jpg](10-host-half-kopi-1280-served-dishes.jpg) | | |
| ![11-host-half-1280-held-dish.jpg](11-host-half-1280-held-dish.jpg) | | |
| ![12-host-half-teh-1280-served-dishes.jpg](12-host-half-teh-1280-served-dishes.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |

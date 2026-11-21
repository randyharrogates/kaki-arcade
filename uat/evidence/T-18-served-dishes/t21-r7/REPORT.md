# T-18-served-dishes UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs -- T-18-served-dishes --phones 8 --timeout-min 20 --out t21-r7`
Commit: `4a570b29b6effc747223b26f47f66c840069a14b`
Viewports: 1920×1080

| Timing | ms | Status |
|---|---:|---|
| full kopi servings at 1920 | 3428.4 | completed |
| full teh servings at 1920 | 1889.1 | completed |
| full kopi servings at 1280 | 1389.1 | failed |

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

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |

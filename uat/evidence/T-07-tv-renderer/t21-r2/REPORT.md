# T-07-tv-renderer UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

North-facing north-counter stills and approach strip: the held item is hidden behind the body by design (depth −0.1). At the north counter a held item shows only when the cook faces s, se or sw; otherwise it is behind the body by design. South/east/west stills at y=1.2 cover this ordering. The disc lower edge is at worst feet −90.5, hands −31.4 (e/w) and −18.5 (s): at least 59 px clearance. Seat-5 recolours seat 1, so its disc reads 1. Lossless edge/cap checks: north-seat-1-1280-lossless.png and north-seat-5-1280-lossless.png. Visual acceptance is pending.

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs -- T-07-tv-renderer --phones 8 --timeout-min 20 --max-mb 48 --out t21-r2`
Commit: `80b93857735d5a1a7a2e9291c5cae194425e6708`
Viewports: 1920×1080, 1280×720

| Timing | ms | Status |
|---|---:|---|
| 1 cooks at 1920 | 2467.5 | completed |
| 1 cooks at 1280 | 1668.8 | completed |
| 8 cooks at 1920 | 1687.7 | completed |
| 8 cooks at 1280 | 1634.7 | completed |
| HUD drawn width and Rack column | 2274.7 | completed |
| Burning station label | 435.0 | completed |
| Mid-clip actions at their stations | 4182.4 | completed |
| Normal entrance at pinned render times | 2058.5 | completed |
| Normal serve at pinned render times | 2414.2 | completed |
| Normal done at pinned render times | 12006.5 | failed |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
None

Room creation failure diagnostics (console, pairing requests and WebSockets, including timing):
None

Expected errors (count):
None

## Real server

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![01-host-1-cooks-1920-showcase.jpg](01-host-1-cooks-1920-showcase.jpg) | | |
| ![02-host-1-cooks-1280-showcase.jpg](02-host-1-cooks-1280-showcase.jpg) | | |
| ![03-host-8-cooks-1920-showcase.jpg](03-host-8-cooks-1920-showcase.jpg) | | |
| ![04-host-8-cooks-1280-showcase.jpg](04-host-8-cooks-1280-showcase.jpg) | | |
| ![05-host-hud-score-width.jpg](05-host-hud-score-width.jpg) | | |
| ![06-host-rack-column.jpg](06-host-rack-column.jpg) | | |
| ![07-host-burning-label.jpg](07-host-burning-label.jpg) | | |
| ![08-host-action-idle.jpg](08-host-action-idle.jpg) | | |
| ![09-host-action-walk.jpg](09-host-action-walk.jpg) | | |
| ![10-host-action-carry-walk.jpg](10-host-action-carry-walk.jpg) | | |
| ![11-host-action-chop.jpg](11-host-action-chop.jpg) | | |
| ![12-host-action-stir.jpg](12-host-action-stir.jpg) | | |
| ![13-host-action-wash.jpg](13-host-action-wash.jpg) | | |
| ![14-host-action-serve.jpg](14-host-action-serve.jpg) | | |
| ![15-host-action-throw.jpg](15-host-action-throw.jpg) | | |
| ![16-host-action-extinguish.jpg](16-host-action-extinguish.jpg) | | |
| ![17-host-action-rejection.jpg](17-host-action-rejection.jpg) | | |
| ![37-host-failure.png](37-host-failure.png) | | |

## Strips

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![23-strip-entrance.jpg](23-strip-entrance.jpg) | | |
| ![30-strip-serve.jpg](30-strip-serve.jpg) | | |
| ![36-strip-done.jpg](36-strip-done.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |

# T-07-tv-renderer UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

North-facing north-counter stills and approach strip: the held item is hidden behind the body by design (depth −0.1). At the north counter a held item shows only when the cook faces s, se or sw; otherwise it is behind the body by design. South/east/west stills at y=1.2 cover this ordering. The disc lower edge is at worst feet −90.5, hands −31.4 (e/w) and −18.5 (s): at least 59 px clearance. Seat-5 recolours seat 1, so its disc reads 1. Lossless edge/cap checks: north-seat-1-1280-lossless.png and north-seat-5-1280-lossless.png. Visual acceptance is pending. Seat 1 measured PNG edge/cap contrast: 3.584:1. Seat 5 measured PNG edge/cap contrast: 3.297:1.

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs -- T-07-tv-renderer --phones 8 --timeout-min 20 --max-mb 48 --out t21-r3`
Commit: `d9d1fbbde0295ad39e39fb992bd4e7bc53fb8dd8`
Viewports: 1920×1080, 1280×720, 1080×1080

| Timing | ms | Status |
|---|---:|---|
| 1 cooks at 1920 | 2297.5 | completed |
| 1 cooks at 1280 | 1585.1 | completed |
| 8 cooks at 1920 | 1632.2 | completed |
| 8 cooks at 1280 | 1684.8 | completed |
| HUD drawn width and Rack column | 2252.7 | completed |
| Burning station label | 313.7 | completed |
| Mid-clip actions at their stations | 4252.1 | completed |
| Normal entrance at pinned render times | 2027.1 | completed |
| Normal serve at pinned render times | 2217.6 | completed |
| Normal done at pinned render times | 2040.7 | completed |
| Normal exit at pinned render times | 1895.5 | completed |
| Reduced entrance at pinned render times | 1833.1 | completed |
| Reduced serve at pinned render times | 2388.5 | completed |
| Reduced done at pinned render times | 2217.5 | completed |
| Reduced exit at pinned render times | 1896.4 | completed |
| Throw landing and cook walk | 6454.0 | completed |
| North counter holding an item at y 1.2 | 4014.6 | completed |
| North held item depth ordering south, east and west | 2423.8 | completed |
| Lossless 1280 marker edge contrast against seat 1 and seat 5 caps | 2693.9 | completed |
| Registry to production MountedScreen readiness without a phone | 1487.1 | completed |
| Letterbox portrait window | 610.9 | completed |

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
| ![86-host-north-held-1920.jpg](86-host-north-held-1920.jpg) | | |
| ![87-host-north-held-1280.jpg](87-host-north-held-1280.jpg) | | |
| ![98-host-north-held-east-1920.jpg](98-host-north-held-east-1920.jpg) | | |
| ![99-host-north-held-east-1280.jpg](99-host-north-held-east-1280.jpg) | | |
| ![100-host-north-held-west-1920.jpg](100-host-north-held-west-1920.jpg) | | |
| ![101-host-north-held-west-1280.jpg](101-host-north-held-west-1280.jpg) | | |
| ![102-host-north-held-south-1920.jpg](102-host-north-held-south-1920.jpg) | | |
| ![103-host-north-held-south-1280.jpg](103-host-north-held-south-1280.jpg) | | |
| ![104-host-letterboxed.jpg](104-host-letterboxed.jpg) | | |

## Strips

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![23-strip-entrance.jpg](23-strip-entrance.jpg) | | |
| ![30-strip-serve.jpg](30-strip-serve.jpg) | | |
| ![36-strip-done.jpg](36-strip-done.jpg) | | |
| ![42-strip-exit.jpg](42-strip-exit.jpg) | | |
| ![48-strip-reduced-entrance.jpg](48-strip-reduced-entrance.jpg) | | |
| ![55-strip-reduced-serve.jpg](55-strip-reduced-serve.jpg) | | |
| ![61-strip-reduced-done.jpg](61-strip-reduced-done.jpg) | | |
| ![67-strip-reduced-exit.jpg](67-strip-reduced-exit.jpg) | | |
| ![76-strip-throw.jpg](76-strip-throw.jpg) | | |
| ![85-strip-walk.jpg](85-strip-walk.jpg) | | |
| ![97-strip-north-approach-2-to-1-2.jpg](97-strip-north-approach-2-to-1-2.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |

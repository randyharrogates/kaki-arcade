# T-07-tv-renderer UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

North-facing north-counter stills and approach strip: the held item is hidden behind the body by design (depth −0.1). At the north counter a held item shows only when the cook faces s, se or sw; otherwise it is behind the body by design. South/east/west stills at y=1.2 cover this ordering. The disc lower edge is at worst feet −90.5, hands −31.4 (e/w) and −18.5 (s): at least 59 px clearance. Seat-5 recolours seat 1, so its disc reads 1. Lossless edge/cap checks: north-seat-1-1280-lossless.png and north-seat-5-1280-lossless.png. Visual acceptance is pending.

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs T-07-tv-renderer --phones 8 --timeout-min 20 --max-mb 32 --out rerun1-1124`
Commit: `fee89d1eb95697c49e13a95d9052bd8409caf930`
Viewports: 1920×1080, 1280×720

| Timing | ms | Status |
|---|---:|---|
| 1 cooks at 1920 | 2757.7 | completed |
| 1 cooks at 1280 | 1887.3 | completed |
| 8 cooks at 1920 | 1963.7 | completed |
| 8 cooks at 1280 | 2034.4 | completed |
| HUD drawn width and Rack column | 3051.9 | completed |
| Burning station label | 457.6 | completed |
| Reduced-motion burning smoke | 534.1 | completed |
| Mid-clip actions at their stations | 5353.1 | completed |
| Normal entrance at pinned render times | 2529.2 | completed |
| Normal serve at pinned render times | 3225.1 | completed |
| Normal done at pinned render times | 2891.6 | failed |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- Normal done at pinned render times: normal done rest width: 45.43740991240725 — retried
- Normal done at pinned render times: normal done packed width: 48 — retried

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
| ![01-host-1-cooks-1920-showcase.jpg](01-host-1-cooks-1920-showcase.jpg) | | |
| ![02-host-1-cooks-1280-showcase.jpg](02-host-1-cooks-1280-showcase.jpg) | | |
| ![03-host-8-cooks-1920-showcase.jpg](03-host-8-cooks-1920-showcase.jpg) | | |
| ![04-host-8-cooks-1280-showcase.jpg](04-host-8-cooks-1280-showcase.jpg) | | |
| ![05-host-hud-score-width.jpg](05-host-hud-score-width.jpg) | | |
| ![06-host-rack-column.jpg](06-host-rack-column.jpg) | | |
| ![07-host-burning-label.jpg](07-host-burning-label.jpg) | | |
| ![08-host-reduced-burning-smoke.jpg](08-host-reduced-burning-smoke.jpg) | | |
| ![09-host-action-idle.jpg](09-host-action-idle.jpg) | | |
| ![10-host-action-walk.jpg](10-host-action-walk.jpg) | | |
| ![11-host-action-carry-walk.jpg](11-host-action-carry-walk.jpg) | | |
| ![12-host-action-chop.jpg](12-host-action-chop.jpg) | | |
| ![13-host-action-stir.jpg](13-host-action-stir.jpg) | | |
| ![14-host-action-wash.jpg](14-host-action-wash.jpg) | | |
| ![15-host-action-serve.jpg](15-host-action-serve.jpg) | | |
| ![16-host-action-throw.jpg](16-host-action-throw.jpg) | | |
| ![17-host-action-extinguish.jpg](17-host-action-extinguish.jpg) | | |
| ![18-host-action-rejection.jpg](18-host-action-rejection.jpg) | | |
| ![38-host-failure.png](38-host-failure.png) | | |

## Strips

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![24-strip-entrance.jpg](24-strip-entrance.jpg) | | |
| ![31-strip-serve.jpg](31-strip-serve.jpg) | | |
| ![37-strip-done.jpg](37-strip-done.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |

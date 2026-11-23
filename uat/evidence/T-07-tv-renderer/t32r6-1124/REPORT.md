# T-07-tv-renderer UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

North-facing north-counter stills and approach strip: the held item is hidden behind the body by design (depth −0.1). At the north counter a held item shows only when the cook faces s, se or sw; otherwise it is behind the body by design. South/east/west stills at y=1.2 cover this ordering. The disc lower edge is at worst feet −90.5, hands −31.4 (e/w) and −18.5 (s): at least 59 px clearance. Seat-5 recolours seat 1, so its disc reads 1. Lossless edge/cap checks: north-seat-1-1280-lossless.png and north-seat-5-1280-lossless.png. Visual acceptance is pending. Seat 1 measured PNG edge/cap contrast: 3.590:1. Seat 5 measured PNG edge/cap contrast: 3.316:1. Versus fixture queues Kopi / teh, Char kway teow and Kaya toast set; only Char kway teow is visible, with +2 per team: ["char-kway-teow","kopi-teh","kaya-toast"].

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs T-07-tv-renderer --phones 8 --timeout-min 20 --max-mb 48 --out t32r6-1124`
Commit: `cf34656fa8b2ffb5b90fa449ffdba85e69ad6f04`
Viewports: 1920×1080, 1280×720, 1080×1080

| Timing | ms | Status |
|---|---:|---|
| 1 cooks at 1920 | 2798.1 | completed |
| 1 cooks at 1280 | 2064.8 | completed |
| 8 cooks at 1920 | 2414.7 | completed |
| 8 cooks at 1280 | 2592.7 | completed |
| HUD drawn width and Rack column | 4369.9 | completed |
| Burning station label | 656.9 | completed |
| Reduced-motion burning smoke | 794.4 | completed |
| Mid-clip actions at their stations | 7381.8 | completed |
| Normal entrance at pinned render times | 3615.5 | completed |
| Normal serve at pinned render times | 4186.0 | completed |
| Normal done at pinned render times | 4062.5 | completed |
| Normal exit at pinned render times | 3795.6 | completed |
| Reduced entrance at pinned render times | 3390.8 | completed |
| Reduced serve at pinned render times | 4159.1 | completed |
| Reduced done at pinned render times | 4143.9 | completed |
| Reduced exit at pinned render times | 3458.9 | completed |
| Throw landing and cook walk | 9116.8 | completed |
| North counter holding an item at y 1.2 | 7224.7 | completed |
| North held item depth ordering south, east and west | 4962.1 | completed |
| Lossless 1280 marker edge contrast against seat 1 and seat 5 caps | 3836.0 | completed |
| Registry to production MountedScreen readiness without a phone | 1672.9 | completed |
| Versus visible card titles and complete routes at both TV sizes | 9728.2 | completed |
| Letterbox portrait window | 1131.9 | completed |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- Normal done at pinned render times: normal done rest width: 45.43740991240725 — retried
- Normal done at pinned render times: normal done packed width: 48 — retried
- Normal done at pinned render times: normal done stage scale x: 0.9466127065084822
- Normal done at pinned render times: normal done stage scale y: 0.9466127065084822
- Reduced done at pinned render times: reduced done rest width: 45.43740991240725 — retried
- Reduced done at pinned render times: reduced done packed width: 48 — retried
- Reduced done at pinned render times: reduced done stage scale x: 0.9466127065084822
- Reduced done at pinned render times: reduced done stage scale y: 0.9466127065084822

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
| ![87-host-north-held-1920.jpg](87-host-north-held-1920.jpg) | | |
| ![88-host-north-held-1280.jpg](88-host-north-held-1280.jpg) | | |
| ![99-host-north-held-east-1920.jpg](99-host-north-held-east-1920.jpg) | | |
| ![100-host-north-held-east-1280.jpg](100-host-north-held-east-1280.jpg) | | |
| ![101-host-north-held-west-1920.jpg](101-host-north-held-west-1920.jpg) | | |
| ![102-host-north-held-west-1280.jpg](102-host-north-held-west-1280.jpg) | | |
| ![103-host-north-held-south-1920.jpg](103-host-north-held-south-1920.jpg) | | |
| ![104-host-north-held-south-1280.jpg](104-host-north-held-south-1280.jpg) | | |
| ![105-host-versus-cards-showcase-1920.jpg](105-host-versus-cards-showcase-1920.jpg) | | |
| ![106-host-versus-cards-exit-1920.jpg](106-host-versus-cards-exit-1920.jpg) | | |
| ![107-host-versus-cards-showcase-1280.jpg](107-host-versus-cards-showcase-1280.jpg) | | |
| ![108-host-versus-cards-exit-1280.jpg](108-host-versus-cards-exit-1280.jpg) | | |
| ![109-host-letterboxed.jpg](109-host-letterboxed.jpg) | | |

## Strips

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![24-strip-entrance.jpg](24-strip-entrance.jpg) | | |
| ![31-strip-serve.jpg](31-strip-serve.jpg) | | |
| ![37-strip-done.jpg](37-strip-done.jpg) | | |
| ![43-strip-exit.jpg](43-strip-exit.jpg) | | |
| ![49-strip-reduced-entrance.jpg](49-strip-reduced-entrance.jpg) | | |
| ![56-strip-reduced-serve.jpg](56-strip-reduced-serve.jpg) | | |
| ![62-strip-reduced-done.jpg](62-strip-reduced-done.jpg) | | |
| ![68-strip-reduced-exit.jpg](68-strip-reduced-exit.jpg) | | |
| ![77-strip-throw.jpg](77-strip-throw.jpg) | | |
| ![86-strip-walk.jpg](86-strip-walk.jpg) | | |
| ![98-strip-north-approach-2-to-1-2.jpg](98-strip-north-approach-2-to-1-2.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |

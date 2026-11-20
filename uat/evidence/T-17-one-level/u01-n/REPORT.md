# T-17-one-level UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs -- T-17-one-level --out u01-n`
Commit: `6e8d8ec59fc1e29a189f0fbaf779b742426403c0`
Viewports: 1920×1080, 844×390

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1563.4 | completed |
| Solo level 1, tutorial skipped | 5170.8 | completed |
| Cook and serve chicken rice using the paired phone | 80407.9 | completed |
| Solo results | 130002.8 | completed |
| Create room through host page | 885.8 | completed |
| New room: three cooks, fourth phone joins mid-round, eight phones connected | 229534.3 | completed |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
None

Room creation failure diagnostics (console, pairing requests and WebSockets, including timing):
None

Expected errors (count):
None

## Real server

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![01-host-tv-solo-start.jpg](01-host-tv-solo-start.jpg) | | |
| ![02-phone1-phone-1-solo-start.jpg](02-phone1-phone-1-solo-start.jpg) | | |
| ![03-host-tv-plate-ready.jpg](03-host-tv-plate-ready.jpg) | | |
| ![04-phone1-phone-1-plate-ready.jpg](04-phone1-phone-1-plate-ready.jpg) | | |
| ![05-host-tv-rice-added.jpg](05-host-tv-rice-added.jpg) | | |
| ![06-phone1-phone-1-rice-added.jpg](06-phone1-phone-1-rice-added.jpg) | | |
| ![07-host-tv-chicken-added.jpg](07-host-tv-chicken-added.jpg) | | |
| ![08-phone1-phone-1-chicken-added.jpg](08-phone1-phone-1-chicken-added.jpg) | | |
| ![09-host-tv-cucumber-added.jpg](09-host-tv-cucumber-added.jpg) | | |
| ![10-phone1-phone-1-cucumber-added.jpg](10-phone1-phone-1-cucumber-added.jpg) | | |
| ![20-host-tv-served.jpg](20-host-tv-served.jpg) | | |
| ![21-phone1-phone-1-served.jpg](21-phone1-phone-1-served.jpg) | | |
| ![22-host-tv-solo-results.jpg](22-host-tv-solo-results.jpg) | | |
| ![23-phone1-phone-1-solo-results.jpg](23-phone1-phone-1-solo-results.jpg) | | |
| ![24-host-tv-three-cooks.jpg](24-host-tv-three-cooks.jpg) | | |
| ![25-phone1-phone-1-three-cooks.jpg](25-phone1-phone-1-three-cooks.jpg) | | |
| ![26-phone2-phone-2-three-cooks.jpg](26-phone2-phone-2-three-cooks.jpg) | | |
| ![27-phone3-phone-3-three-cooks.jpg](27-phone3-phone-3-three-cooks.jpg) | | |
| ![28-host-tv-fourth-watching.jpg](28-host-tv-fourth-watching.jpg) | | |
| ![29-phone4-phone-1-fourth-watching.jpg](29-phone4-phone-1-fourth-watching.jpg) | | |
| ![39-host-tv-eight-phones-five-watching.jpg](39-host-tv-eight-phones-five-watching.jpg) | | |
| ![40-phone1-phone-1-eight-phones-five-watching.jpg](40-phone1-phone-1-eight-phones-five-watching.jpg) | | |
| ![41-phone2-phone-2-eight-phones-five-watching.jpg](41-phone2-phone-2-eight-phones-five-watching.jpg) | | |
| ![42-phone3-phone-3-eight-phones-five-watching.jpg](42-phone3-phone-3-eight-phones-five-watching.jpg) | | |
| ![43-phone4-phone-4-eight-phones-five-watching.jpg](43-phone4-phone-4-eight-phones-five-watching.jpg) | | |
| ![44-phone5-phone-5-eight-phones-five-watching.jpg](44-phone5-phone-5-eight-phones-five-watching.jpg) | | |
| ![45-phone6-phone-6-eight-phones-five-watching.jpg](45-phone6-phone-6-eight-phones-five-watching.jpg) | | |
| ![46-phone7-phone-7-eight-phones-five-watching.jpg](46-phone7-phone-7-eight-phones-five-watching.jpg) | | |
| ![47-phone8-phone-8-eight-phones-five-watching.jpg](47-phone8-phone-8-eight-phones-five-watching.jpg) | | |
| ![57-host-tv-play-again-eight-cooks.jpg](57-host-tv-play-again-eight-cooks.jpg) | | |
| ![58-phone1-phone-1-play-again-eight-cooks.jpg](58-phone1-phone-1-play-again-eight-cooks.jpg) | | |
| ![59-phone2-phone-2-play-again-eight-cooks.jpg](59-phone2-phone-2-play-again-eight-cooks.jpg) | | |
| ![60-phone3-phone-3-play-again-eight-cooks.jpg](60-phone3-phone-3-play-again-eight-cooks.jpg) | | |
| ![61-phone4-phone-4-play-again-eight-cooks.jpg](61-phone4-phone-4-play-again-eight-cooks.jpg) | | |
| ![62-phone5-phone-5-play-again-eight-cooks.jpg](62-phone5-phone-5-play-again-eight-cooks.jpg) | | |
| ![63-phone6-phone-6-play-again-eight-cooks.jpg](63-phone6-phone-6-play-again-eight-cooks.jpg) | | |
| ![64-phone7-phone-7-play-again-eight-cooks.jpg](64-phone7-phone-7-play-again-eight-cooks.jpg) | | |
| ![65-phone8-phone-8-play-again-eight-cooks.jpg](65-phone8-phone-8-play-again-eight-cooks.jpg) | | |

## Strips

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![19-strip-dish-served.jpg](19-strip-dish-served.jpg) | | |
| ![38-strip-cooks-moving.jpg](38-strip-cooks-moving.jpg) | | |
| ![56-strip-eight-cooks-moving.jpg](56-strip-eight-cooks-moving.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |

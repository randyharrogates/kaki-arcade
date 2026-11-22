# T-17-one-level UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs T-17-one-level --phones 8 --timeout-min 20 --max-mb 32 --out rerun16-1123`
Commit: `09a621d3f3d38cfca4d267c8198f0fd7ab26552b`
Viewports: 1920×1080, 844×390

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1334.9 | completed |
| TV expands game | 240.1 | completed |
| Focus ○ Start | 130.6 | completed |
| Start selected game | 155.8 | completed |
| Ready seat 1 with own Circle | 173.4 | completed |
| Solo level 1, tutorial skipped | 3779.3 | completed |
| Cook and serve chicken rice using the paired phone | 45518.3 | completed |
| Solo results | 164838.8 | completed |
| Create room through host page | 879.3 | completed |
| TV expands game | 365.1 | completed |
| Focus ○ Start | 216.1 | completed |
| Start selected game | 244.6 | completed |
| Ready seat 1 with own Circle | 179.3 | completed |
| Ready seat 2 with own Circle | 164.9 | completed |
| Ready seat 3 with own Circle | 165.1 | completed |
| Results play again | 591.0 | completed |
| Ready seat 1 with own Circle | 176.5 | completed |
| Ready seat 2 with own Circle | 147.9 | completed |
| Ready seat 3 with own Circle | 198.0 | completed |
| Ready seat 4 with own Circle | 202.2 | completed |
| Ready seat 5 with own Circle | 299.0 | completed |
| Ready seat 6 with own Circle | 210.8 | completed |
| Ready seat 7 with own Circle | 202.9 | completed |
| Ready seat 8 with own Circle | 234.2 | completed |
| New room: three cooks, fourth phone joins mid-round, eight phones connected | 224329.3 | completed |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- TV expands game: TV expands game presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- Ready seat 1 with own Circle: seat 1 Circle presses: 1
- TV expands game: TV expands game presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- Ready seat 1 with own Circle: seat 1 Circle presses: 1
- Ready seat 2 with own Circle: seat 2 Circle presses: 1
- Ready seat 3 with own Circle: seat 3 Circle presses: 1
- Results play again: Results play again presses: 1
- Ready seat 1 with own Circle: seat 1 Circle presses: 1
- Ready seat 2 with own Circle: seat 2 Circle presses: 1
- Ready seat 3 with own Circle: seat 3 Circle presses: 1
- Ready seat 4 with own Circle: seat 4 Circle presses: 1
- Ready seat 5 with own Circle: seat 5 Circle presses: 1
- Ready seat 6 with own Circle: seat 6 Circle presses: 1
- Ready seat 7 with own Circle: seat 7 Circle presses: 1
- Ready seat 8 with own Circle: seat 8 Circle presses: 1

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

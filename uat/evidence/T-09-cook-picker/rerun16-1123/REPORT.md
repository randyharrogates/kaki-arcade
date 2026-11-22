# T-09-cook-picker UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs T-09-cook-picker --phones 4 --timeout-min 20 --max-mb 32 --out rerun16-1123`
Commit: `09a621d3f3d38cfca4d267c8198f0fd7ab26552b`
Viewports: 390×844, 667×375, 844×390, 1920×1080, 1280×720

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1312.8 | completed |
| TV expands game | 224.6 | completed |
| Focus ○ Start | 121.3 | completed |
| Start selected game | 166.7 | completed |
| T-09-cook-picker post-condition 27 | 9.2 | completed |
| D-431–434 cook-picker header 390 | 9.5 | completed |
| T-09-cook-picker post-condition 27 | 0.5 | completed |
| D-431–434 cook-picker header 667 | 1.8 | completed |
| T-09-cook-picker post-condition 27 | 6.7 | completed |
| D-431–434 cook-picker header 844 | 8.4 | completed |
| Ready seat 1 with own Circle | 155.6 | completed |
| Ready seat 2 with own Circle | 202.6 | completed |
| Ready seat 3 with own Circle | 161.4 | completed |
| Ready seat 4 with own Circle | 127.1 | completed |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- TV expands game: TV expands game presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- Ready seat 1 with own Circle: seat 1 Circle presses: 1
- Ready seat 2 with own Circle: seat 2 Circle presses: 1
- Ready seat 3 with own Circle: seat 3 Circle presses: 1
- Ready seat 4 with own Circle: seat 4 Circle presses: 1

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
| ![01-phone1-phone-remote-390.jpg](01-phone1-phone-remote-390.jpg) | | |
| ![02-phone1-phone-remote-667.jpg](02-phone1-phone-remote-667.jpg) | | |
| ![03-phone1-phone-remote-844.jpg](03-phone1-phone-remote-844.jpg) | | |
| ![04-host-tv-picker-1920.jpg](04-host-tv-picker-1920.jpg) | | |
| ![05-host-tv-picker-1280.jpg](05-host-tv-picker-1280.jpg) | | |
| ![06-phone2-phone-taken.jpg](06-phone2-phone-taken.jpg) | | |
| ![07-phone4-phone-join-lowest-free.jpg](07-phone4-phone-join-lowest-free.jpg) | | |
| ![08-host-tv-join-during-pick.jpg](08-host-tv-join-during-pick.jpg) | | |
| ![09-host-tv-round-picked-heads.jpg](09-host-tv-round-picked-heads.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |

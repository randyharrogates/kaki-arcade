# C-23-host-kick UAT evidence

Status: **completed-awaiting-visual-review**

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs -- C-23-host-kick --phones 3 --out fresh-seat-nov29`
Commit: `16501ffbabd1971e8e3eef7aaa08a36cb330f563`
Viewports: 667×375, 844×390, 1920×1080, 1280×720

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1270.1 | completed |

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
| ![01-phone1-leader-lobby-667-before-removal.jpg](01-phone1-leader-lobby-667-before-removal.jpg) | | |
| ![02-phone1-leader-lobby-844-before-removal.jpg](02-phone1-leader-lobby-844-before-removal.jpg) | | |
| ![03-host-01-tv-confirm-1920.jpg](03-host-01-tv-confirm-1920.jpg) | | |
| ![04-host-02-tv-confirm-1280.jpg](04-host-02-tv-confirm-1280.jpg) | | |
| ![05-host-03-lobby-after-host-removal.jpg](05-host-03-lobby-after-host-removal.jpg) | | |
| ![06-phone3-04-removed-phone.jpg](06-phone3-04-removed-phone.jpg) | | |
| ![07-phone3-05-same-phone-rejoined.jpg](07-phone3-05-same-phone-rejoined.jpg) | | |
| ![08-phone1-06-leader-confirm.jpg](08-phone1-06-leader-confirm.jpg) | | |
| ![09-host-07-lobby-after-leader-removal.jpg](09-host-07-lobby-after-leader-removal.jpg) | | |
| ![10-phone1-leader-lobby-after-removing-moss.jpg](10-phone1-leader-lobby-after-removing-moss.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |

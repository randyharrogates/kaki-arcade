# C-29-rejoin-seat UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs -- C-29-rejoin-seat --phones 3 --out c29d-round1`
Commit: `4733c87da8542ec5fc506305c5e5854bc582ae83`
Viewports: 1920×1080, 1280×720, 844×390

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1109.2 | completed |
| Join Mei | 366.6 | completed |
| Join Randy | 239.7 | completed |
| Join Cloud | 257.9 | completed |
| Mei | 158.3 | joined |
| Randy | 123.1 | joined |
| Cloud | 123.3 | joined |

Expected errors (count):
None

## Real server

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![01-host-waiting-code-1920.jpg](01-host-waiting-code-1920.jpg) | | |
| ![02-host-waiting-code-1280.jpg](02-host-waiting-code-1280.jpg) | | |
| ![03-phone1-phone-1-waiting.jpg](03-phone1-phone-1-waiting.jpg) | | |
| ![04-phone3-non-leader-waiting.jpg](04-phone3-non-leader-waiting.jpg) | | |
| ![05-phone1-phone-countdown.jpg](05-phone1-phone-countdown.jpg) | | |
| ![07-host-countdown-3.jpg](07-host-countdown-3.jpg) | | |
| ![10-host-countdown-2.jpg](10-host-countdown-2.jpg) | | |
| ![13-host-countdown-1.jpg](13-host-countdown-1.jpg) | | |
| ![16-page-phone-2-same-seat-name-score.jpg](16-page-phone-2-same-seat-name-score.jpg) | | |
| ![17-phone4-fresh-browser-name-list.jpg](17-phone4-fresh-browser-name-list.jpg) | | |
| ![18-host-claimed-seat-notice-1920.jpg](18-host-claimed-seat-notice-1920.jpg) | | |
| ![19-host-two-missing-players.jpg](19-host-two-missing-players.jpg) | | |
| ![20-page-leader-carry-on.jpg](20-page-leader-carry-on.jpg) | | |
| ![21-host-tv-waiting-before-carry-on-1920.jpg](21-host-tv-waiting-before-carry-on-1920.jpg) | | |
| ![22-host-tv-waiting-before-carry-on-1280.jpg](22-host-tv-waiting-before-carry-on-1280.jpg) | | |
| ![23-host-tv-keyboard-carry-on.jpg](23-host-tv-keyboard-carry-on.jpg) | | |
| ![24-host-tv-after-carry-on-1920.jpg](24-host-tv-after-carry-on-1920.jpg) | | |
| ![25-host-reduced-countdown-3.jpg](25-host-reduced-countdown-3.jpg) | | |
| ![26-host-reduced-countdown-2.jpg](26-host-reduced-countdown-2.jpg) | | |
| ![27-host-reduced-countdown-1.jpg](27-host-reduced-countdown-1.jpg) | | |
| ![28-host-chosen-pause-stays-paused.jpg](28-host-chosen-pause-stays-paused.jpg) | | |

## Strips

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![15-strip-countdown-3-2-1.jpg](15-strip-countdown-3-2-1.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |

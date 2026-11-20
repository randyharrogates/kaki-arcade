# C-29d-design-options UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs -- C-29d-design-options --phones 3 --max-mb 40 --out options6`
Commit: `4918a047fcd3a560f8c8262959aa3d7a1d1974c7`
Viewports: 1920×1080, 1280×720

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1677.6 | completed |
| Join Mei | 433.1 | completed |
| Join Randy | 281.0 | completed |
| Join Cloud | 301.4 | completed |
| Mei | 166.8 | joined |
| Randy | 90.7 | joined |
| Cloud | 120.6 | joined |

Expected errors (count):
None

## Strips

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![07-strip-tabao-rush-cooks-moving.jpg](07-strip-tabao-rush-cooks-moving.jpg) | | |

## Real server

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![08-host-code-x-tabao-rush-play-1920-overlap.jpg](08-host-code-x-tabao-rush-play-1920-overlap.jpg) | | |
| ![09-host-code-y-tabao-rush-play-1920-overlap.jpg](09-host-code-y-tabao-rush-play-1920-overlap.jpg) | | |
| ![10-host-code-z-tabao-rush-play-1920-overlap.jpg](10-host-code-z-tabao-rush-play-1920-overlap.jpg) | | |
| ![11-host-code-w-tabao-rush-play-1920.jpg](11-host-code-w-tabao-rush-play-1920.jpg) | | |
| ![12-host-code-x-tabao-rush-play-1280-overlap.jpg](12-host-code-x-tabao-rush-play-1280-overlap.jpg) | | |
| ![13-host-code-y-tabao-rush-play-1280-overlap.jpg](13-host-code-y-tabao-rush-play-1280-overlap.jpg) | | |
| ![14-host-code-z-tabao-rush-play-1280-overlap.jpg](14-host-code-z-tabao-rush-play-1280-overlap.jpg) | | |
| ![15-host-code-w-tabao-rush-play-1280.jpg](15-host-code-w-tabao-rush-play-1280.jpg) | | |
| ![16-host-code-x-peek-poker-memorise-1920.jpg](16-host-code-x-peek-poker-memorise-1920.jpg) | | |
| ![17-host-code-y-peek-poker-memorise-1920-overlap.jpg](17-host-code-y-peek-poker-memorise-1920-overlap.jpg) | | |
| ![18-host-code-z-peek-poker-memorise-1920.jpg](18-host-code-z-peek-poker-memorise-1920.jpg) | | |
| ![19-host-code-w-peek-poker-memorise-1920.jpg](19-host-code-w-peek-poker-memorise-1920.jpg) | | |
| ![20-host-code-x-peek-poker-memorise-1280.jpg](20-host-code-x-peek-poker-memorise-1280.jpg) | | |
| ![21-host-code-y-peek-poker-memorise-1280-overlap.jpg](21-host-code-y-peek-poker-memorise-1280-overlap.jpg) | | |
| ![22-host-code-z-peek-poker-memorise-1280.jpg](22-host-code-z-peek-poker-memorise-1280.jpg) | | |
| ![23-host-code-w-peek-poker-memorise-1280.jpg](23-host-code-w-peek-poker-memorise-1280.jpg) | | |
| ![24-host-code-x-peek-poker-pick-1920.jpg](24-host-code-x-peek-poker-pick-1920.jpg) | | |
| ![25-host-code-y-peek-poker-pick-1920-overlap.jpg](25-host-code-y-peek-poker-pick-1920-overlap.jpg) | | |
| ![26-host-code-z-peek-poker-pick-1920.jpg](26-host-code-z-peek-poker-pick-1920.jpg) | | |
| ![27-host-code-w-peek-poker-pick-1920.jpg](27-host-code-w-peek-poker-pick-1920.jpg) | | |
| ![28-host-code-x-peek-poker-pick-1280.jpg](28-host-code-x-peek-poker-pick-1280.jpg) | | |
| ![29-host-code-y-peek-poker-pick-1280-overlap.jpg](29-host-code-y-peek-poker-pick-1280-overlap.jpg) | | |
| ![30-host-code-z-peek-poker-pick-1280.jpg](30-host-code-z-peek-poker-pick-1280.jpg) | | |
| ![31-host-code-w-peek-poker-pick-1280.jpg](31-host-code-w-peek-poker-pick-1280.jpg) | | |
| ![32-host-code-x-rabakz-question-1920-overlap.jpg](32-host-code-x-rabakz-question-1920-overlap.jpg) | | |
| ![33-host-code-y-rabakz-question-1920-overlap.jpg](33-host-code-y-rabakz-question-1920-overlap.jpg) | | |
| ![34-host-code-z-rabakz-question-1920.jpg](34-host-code-z-rabakz-question-1920.jpg) | | |
| ![35-host-code-w-rabakz-question-1920.jpg](35-host-code-w-rabakz-question-1920.jpg) | | |
| ![36-host-code-x-rabakz-question-1280-overlap.jpg](36-host-code-x-rabakz-question-1280-overlap.jpg) | | |
| ![37-host-code-y-rabakz-question-1280-overlap.jpg](37-host-code-y-rabakz-question-1280-overlap.jpg) | | |
| ![38-host-code-z-rabakz-question-1280.jpg](38-host-code-z-rabakz-question-1280.jpg) | | |
| ![39-host-code-w-rabakz-question-1280.jpg](39-host-code-w-rabakz-question-1280.jpg) | | |
| ![40-host-code-x-rabakz-reveal-1920-overlap.jpg](40-host-code-x-rabakz-reveal-1920-overlap.jpg) | | |
| ![41-host-code-y-rabakz-reveal-1920-overlap.jpg](41-host-code-y-rabakz-reveal-1920-overlap.jpg) | | |
| ![42-host-code-z-rabakz-reveal-1920.jpg](42-host-code-z-rabakz-reveal-1920.jpg) | | |
| ![43-host-code-w-rabakz-reveal-1920.jpg](43-host-code-w-rabakz-reveal-1920.jpg) | | |
| ![44-host-code-x-rabakz-reveal-1280-overlap.jpg](44-host-code-x-rabakz-reveal-1280-overlap.jpg) | | |
| ![45-host-code-y-rabakz-reveal-1280-overlap.jpg](45-host-code-y-rabakz-reveal-1280-overlap.jpg) | | |
| ![46-host-code-z-rabakz-reveal-1280.jpg](46-host-code-z-rabakz-reveal-1280.jpg) | | |
| ![47-host-code-w-rabakz-reveal-1280.jpg](47-host-code-w-rabakz-reveal-1280.jpg) | | |
| ![48-host-waiting-a-waiting-1920.jpg](48-host-waiting-a-waiting-1920.jpg) | | |
| ![49-host-waiting-b-waiting-1920.jpg](49-host-waiting-b-waiting-1920.jpg) | | |
| ![50-host-waiting-c-waiting-1920.jpg](50-host-waiting-c-waiting-1920.jpg) | | |
| ![51-host-waiting-a-waiting-1280.jpg](51-host-waiting-a-waiting-1280.jpg) | | |
| ![52-host-waiting-b-waiting-1280.jpg](52-host-waiting-b-waiting-1280.jpg) | | |
| ![53-host-waiting-c-waiting-1280.jpg](53-host-waiting-c-waiting-1280.jpg) | | |
| ![54-host-waiting-a-countdown-1920.jpg](54-host-waiting-a-countdown-1920.jpg) | | |
| ![55-host-waiting-b-countdown-1920.jpg](55-host-waiting-b-countdown-1920.jpg) | | |
| ![56-host-waiting-c-countdown-1920.jpg](56-host-waiting-c-countdown-1920.jpg) | | |
| ![57-host-waiting-a-countdown-1280.jpg](57-host-waiting-a-countdown-1280.jpg) | | |
| ![58-host-waiting-b-countdown-1280.jpg](58-host-waiting-b-countdown-1280.jpg) | | |
| ![59-host-waiting-c-countdown-1280.jpg](59-host-waiting-c-countdown-1280.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |

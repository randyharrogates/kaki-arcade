# C-29d-design-options UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs -- C-29d-design-options --phones 3 --max-mb 40 --out options1`
Commit: `baae4af648b7c6cf789d57dae34852223fe55907`
Viewports: 1920×1080, 1280×720

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1311.1 | completed |
| Join Mei | 290.5 | completed |
| Join Randy | 241.6 | completed |
| Join Cloud | 247.8 | completed |
| Mei | 118.6 | joined |
| Randy | 120.2 | joined |
| Cloud | 117.2 | joined |

Expected errors (count):
None

## Real server

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![01-host-code-x-tabao-rush-1920.jpg](01-host-code-x-tabao-rush-1920.jpg) | | |
| ![02-host-code-y-tabao-rush-1920-overlap.jpg](02-host-code-y-tabao-rush-1920-overlap.jpg) | | |
| ![03-host-code-z-tabao-rush-1920-overlap.jpg](03-host-code-z-tabao-rush-1920-overlap.jpg) | | |
| ![04-host-code-x-tabao-rush-1280.jpg](04-host-code-x-tabao-rush-1280.jpg) | | |
| ![05-host-code-y-tabao-rush-1280-overlap.jpg](05-host-code-y-tabao-rush-1280-overlap.jpg) | | |
| ![06-host-code-z-tabao-rush-1280-overlap.jpg](06-host-code-z-tabao-rush-1280-overlap.jpg) | | |
| ![07-host-code-x-peek-poker-1920.jpg](07-host-code-x-peek-poker-1920.jpg) | | |
| ![08-host-code-y-peek-poker-1920-overlap.jpg](08-host-code-y-peek-poker-1920-overlap.jpg) | | |
| ![09-host-code-z-peek-poker-1920.jpg](09-host-code-z-peek-poker-1920.jpg) | | |
| ![10-host-code-x-peek-poker-1280.jpg](10-host-code-x-peek-poker-1280.jpg) | | |
| ![11-host-code-y-peek-poker-1280-overlap.jpg](11-host-code-y-peek-poker-1280-overlap.jpg) | | |
| ![12-host-code-z-peek-poker-1280.jpg](12-host-code-z-peek-poker-1280.jpg) | | |
| ![13-host-code-x-rabakz-1920-overlap.jpg](13-host-code-x-rabakz-1920-overlap.jpg) | | |
| ![14-host-code-y-rabakz-1920.jpg](14-host-code-y-rabakz-1920.jpg) | | |
| ![15-host-code-z-rabakz-1920.jpg](15-host-code-z-rabakz-1920.jpg) | | |
| ![16-host-code-x-rabakz-1280-overlap.jpg](16-host-code-x-rabakz-1280-overlap.jpg) | | |
| ![17-host-code-y-rabakz-1280.jpg](17-host-code-y-rabakz-1280.jpg) | | |
| ![18-host-code-z-rabakz-1280.jpg](18-host-code-z-rabakz-1280.jpg) | | |
| ![19-host-waiting-a-waiting-1920.jpg](19-host-waiting-a-waiting-1920.jpg) | | |
| ![20-host-waiting-b-waiting-1920.jpg](20-host-waiting-b-waiting-1920.jpg) | | |
| ![21-host-waiting-c-waiting-1920.jpg](21-host-waiting-c-waiting-1920.jpg) | | |
| ![22-host-waiting-a-waiting-1280.jpg](22-host-waiting-a-waiting-1280.jpg) | | |
| ![23-host-waiting-b-waiting-1280.jpg](23-host-waiting-b-waiting-1280.jpg) | | |
| ![24-host-waiting-c-waiting-1280.jpg](24-host-waiting-c-waiting-1280.jpg) | | |
| ![25-host-waiting-a-countdown-1920.jpg](25-host-waiting-a-countdown-1920.jpg) | | |
| ![26-host-waiting-b-countdown-1920.jpg](26-host-waiting-b-countdown-1920.jpg) | | |
| ![27-host-waiting-c-countdown-1920.jpg](27-host-waiting-c-countdown-1920.jpg) | | |
| ![28-host-waiting-a-countdown-1280.jpg](28-host-waiting-a-countdown-1280.jpg) | | |
| ![29-host-waiting-b-countdown-1280.jpg](29-host-waiting-b-countdown-1280.jpg) | | |
| ![30-host-waiting-c-countdown-1280.jpg](30-host-waiting-c-countdown-1280.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |

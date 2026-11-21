# K-05-private-panel UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs -- K-05-private-panel --phones 1 --out k13-r8`
Commit: `fd6484225bdc17e2c49b6c10203b279bae000b5b`
Viewports: 667×375, 667×443, 844×390, 932×430

| Timing | ms | Status |
|---|---:|---|
| empty-text-667x375 | 712.8 | completed |
| empty-cards-667x375 | 221.9 | completed |
| empty-cards-3-667x375 | 170.6 | completed |
| empty-cards-5-667x375 | 151.0 | completed |
| empty-stats-667x375 | 152.2 | completed |
| empty-stats-second-667x375 | 168.9 | completed |
| empty-rabakz-667x375 | 152.4 | completed |
| empty-long-text-667x375 | 172.3 | completed |
| empty-text-cards-667x375 | 175.0 | completed |
| empty-grid-667x375 | 171.7 | completed |
| empty-grid-words-667x375 | 173.0 | completed |
| empty-empty-667x375 | 187.6 | completed |
| picker-picker-667x375 | 210.2 | completed |
| picker-stats-667x375 | 241.5 | completed |
| picker-stats-second-667x375 | 223.5 | completed |
| long-answer-picker-667x375 | 174.8 | completed |
| eight-long-options-text-667x375 | 643.9 | completed |
| empty-text-667x443 | 127.4 | completed |
| empty-cards-667x443 | 75.8 | completed |
| empty-cards-3-667x443 | 72.4 | completed |
| empty-cards-5-667x443 | 226.2 | completed |
| empty-stats-667x443 | 128.9 | completed |
| empty-stats-second-667x443 | 72.8 | completed |
| empty-rabakz-667x443 | 76.0 | completed |
| empty-long-text-667x443 | 228.1 | completed |
| empty-text-cards-667x443 | 76.4 | completed |
| empty-grid-667x443 | 69.3 | completed |
| empty-grid-words-667x443 | 155.1 | completed |
| empty-empty-667x443 | 133.2 | completed |
| picker-picker-667x443 | 206.7 | completed |
| picker-stats-667x443 | 158.6 | completed |
| picker-stats-second-667x443 | 222.9 | completed |
| long-answer-picker-667x443 | 126.7 | completed |
| eight-long-options-text-667x443 | 595.1 | completed |
| empty-text-844x390 | 75.1 | completed |
| empty-cards-844x390 | 68.6 | completed |
| empty-cards-3-844x390 | 70.0 | completed |
| empty-cards-5-844x390 | 154.9 | completed |
| empty-stats-844x390 | 132.3 | completed |
| empty-stats-second-844x390 | 125.4 | completed |
| empty-rabakz-844x390 | 69.9 | completed |
| empty-long-text-844x390 | 158.1 | completed |
| empty-text-cards-844x390 | 69.3 | completed |
| empty-grid-844x390 | 72.9 | completed |
| empty-grid-words-844x390 | 232.8 | completed |
| empty-empty-844x390 | 151.6 | completed |
| picker-picker-844x390 | 174.0 | completed |
| picker-stats-844x390 | 225.6 | completed |
| picker-stats-second-844x390 | 226.1 | completed |
| long-answer-picker-844x390 | 72.2 | completed |
| eight-long-options-text-844x390 | 594.0 | completed |
| empty-text-932x430 | 133.8 | completed |
| empty-cards-932x430 | 135.4 | completed |
| empty-cards-3-932x430 | 69.3 | completed |
| empty-cards-5-932x430 | 160.3 | completed |
| empty-stats-932x430 | 71.2 | completed |
| empty-stats-second-932x430 | 71.6 | completed |
| empty-rabakz-932x430 | 69.3 | completed |
| empty-long-text-932x430 | 160.7 | completed |
| empty-text-cards-932x430 | 71.5 | completed |
| empty-grid-932x430 | 69.5 | completed |
| empty-grid-words-932x430 | 179.7 | completed |
| empty-empty-932x430 | 153.3 | completed |
| picker-picker-932x430 | 232.6 | completed |
| picker-stats-932x430 | 245.8 | completed |
| picker-stats-second-932x430 | 181.7 | completed |
| long-answer-picker-932x430 | 91.2 | completed |
| eight-long-options-text-932x430 | 664.9 | completed |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
None

Room creation failure diagnostics (console, pairing requests and WebSockets, including timing):
None

Expected errors (count):
None

## Real server

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![01-phone1-private-empty-text-667x375.jpg](01-phone1-private-empty-text-667x375.jpg) | | |
| ![02-phone1-private-empty-cards-667x375.jpg](02-phone1-private-empty-cards-667x375.jpg) | | |
| ![03-phone1-private-empty-cards-3-667x375.jpg](03-phone1-private-empty-cards-3-667x375.jpg) | | |
| ![04-phone1-private-empty-cards-5-667x375.jpg](04-phone1-private-empty-cards-5-667x375.jpg) | | |
| ![05-phone1-private-empty-stats-667x375.jpg](05-phone1-private-empty-stats-667x375.jpg) | | |
| ![06-phone1-private-empty-stats-second-667x375.jpg](06-phone1-private-empty-stats-second-667x375.jpg) | | |
| ![07-phone1-private-empty-rabakz-667x375.jpg](07-phone1-private-empty-rabakz-667x375.jpg) | | |
| ![08-phone1-private-empty-long-text-667x375.jpg](08-phone1-private-empty-long-text-667x375.jpg) | | |
| ![09-phone1-private-empty-text-cards-667x375.jpg](09-phone1-private-empty-text-cards-667x375.jpg) | | |
| ![10-phone1-private-empty-grid-667x375.jpg](10-phone1-private-empty-grid-667x375.jpg) | | |
| ![11-phone1-private-empty-grid-words-667x375.jpg](11-phone1-private-empty-grid-words-667x375.jpg) | | |
| ![12-phone1-private-empty-empty-667x375.jpg](12-phone1-private-empty-empty-667x375.jpg) | | |
| ![13-phone1-private-picker-picker-667x375.jpg](13-phone1-private-picker-picker-667x375.jpg) | | |
| ![14-phone1-private-picker-stats-667x375.jpg](14-phone1-private-picker-stats-667x375.jpg) | | |
| ![15-phone1-private-picker-stats-second-667x375.jpg](15-phone1-private-picker-stats-second-667x375.jpg) | | |
| ![16-phone1-private-long-answer-picker-667x375.jpg](16-phone1-private-long-answer-picker-667x375.jpg) | | |
| ![17-phone1-private-eight-long-options-text-667x375.jpg](17-phone1-private-eight-long-options-text-667x375.jpg) | | |
| ![18-phone1-private-empty-cards-5-667x443.jpg](18-phone1-private-empty-cards-5-667x443.jpg) | | |
| ![19-phone1-private-empty-long-text-667x443.jpg](19-phone1-private-empty-long-text-667x443.jpg) | | |
| ![20-phone1-private-empty-grid-words-667x443.jpg](20-phone1-private-empty-grid-words-667x443.jpg) | | |
| ![21-phone1-private-picker-picker-667x443.jpg](21-phone1-private-picker-picker-667x443.jpg) | | |
| ![22-phone1-private-picker-stats-667x443.jpg](22-phone1-private-picker-stats-667x443.jpg) | | |
| ![23-phone1-private-picker-stats-second-667x443.jpg](23-phone1-private-picker-stats-second-667x443.jpg) | | |
| ![24-phone1-private-eight-long-options-text-667x443.jpg](24-phone1-private-eight-long-options-text-667x443.jpg) | | |
| ![25-phone1-private-empty-cards-5-844x390.jpg](25-phone1-private-empty-cards-5-844x390.jpg) | | |
| ![26-phone1-private-empty-long-text-844x390.jpg](26-phone1-private-empty-long-text-844x390.jpg) | | |
| ![27-phone1-private-empty-grid-words-844x390.jpg](27-phone1-private-empty-grid-words-844x390.jpg) | | |
| ![28-phone1-private-picker-picker-844x390.jpg](28-phone1-private-picker-picker-844x390.jpg) | | |
| ![29-phone1-private-picker-stats-844x390.jpg](29-phone1-private-picker-stats-844x390.jpg) | | |
| ![30-phone1-private-picker-stats-second-844x390.jpg](30-phone1-private-picker-stats-second-844x390.jpg) | | |
| ![31-phone1-private-eight-long-options-text-844x390.jpg](31-phone1-private-eight-long-options-text-844x390.jpg) | | |
| ![32-phone1-private-empty-cards-5-932x430.jpg](32-phone1-private-empty-cards-5-932x430.jpg) | | |
| ![33-phone1-private-empty-long-text-932x430.jpg](33-phone1-private-empty-long-text-932x430.jpg) | | |
| ![34-phone1-private-empty-grid-words-932x430.jpg](34-phone1-private-empty-grid-words-932x430.jpg) | | |
| ![35-phone1-private-picker-picker-932x430.jpg](35-phone1-private-picker-picker-932x430.jpg) | | |
| ![36-phone1-private-picker-stats-932x430.jpg](36-phone1-private-picker-stats-932x430.jpg) | | |
| ![37-phone1-private-picker-stats-second-932x430.jpg](37-phone1-private-picker-stats-second-932x430.jpg) | | |
| ![38-phone1-private-eight-long-options-text-932x430.jpg](38-phone1-private-eight-long-options-text-932x430.jpg) | | |

## Strips

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![43-strip-private-card-turn.jpg](43-strip-private-card-turn.jpg) | | |
| ![48-strip-private-panel-crossfade.jpg](48-strip-private-panel-crossfade.jpg) | | |
| ![53-strip-private-arrangement-crossfade.jpg](53-strip-private-arrangement-crossfade.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |

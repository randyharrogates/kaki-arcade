# K-05-private-panel UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs -- K-05-private-panel --phones 1 --out k13-r4`
Commit: `47a66620ac676b77b9f2b118098d86251d1f084f`
Viewports: 667×375, 667×443, 844×390, 932×430

| Timing | ms | Status |
|---|---:|---|
| empty-text-667x375 | 612.3 | completed |
| empty-cards-667x375 | 227.0 | completed |
| empty-cards-3-667x375 | 192.1 | completed |
| empty-cards-5-667x375 | 191.0 | completed |
| empty-stats-667x375 | 177.1 | completed |
| empty-stats-second-667x375 | 175.5 | completed |
| empty-rabakz-667x375 | 187.6 | completed |
| empty-long-text-667x375 | 173.3 | completed |
| empty-text-cards-667x375 | 171.0 | completed |
| empty-grid-667x375 | 154.9 | completed |
| empty-grid-words-667x375 | 153.8 | completed |
| empty-empty-667x375 | 170.7 | completed |
| picker-picker-667x375 | 171.8 | completed |
| picker-stats-667x375 | 222.0 | completed |
| picker-stats-second-667x375 | 224.8 | completed |
| long-answer-picker-667x375 | 170.5 | completed |
| eight-long-options-text-667x375 | 594.9 | completed |
| empty-text-667x443 | 89.1 | completed |
| empty-cards-667x443 | 71.1 | completed |
| empty-cards-3-667x443 | 73.0 | completed |
| empty-cards-5-667x443 | 155.4 | completed |
| empty-stats-667x443 | 72.8 | completed |
| empty-stats-second-667x443 | 69.0 | completed |
| empty-rabakz-667x443 | 69.8 | completed |
| empty-long-text-667x443 | 159.7 | completed |
| empty-text-cards-667x443 | 74.8 | completed |
| empty-grid-667x443 | 138.8 | completed |
| empty-grid-words-667x443 | 194.2 | completed |
| empty-empty-667x443 | 103.6 | completed |
| picker-picker-667x443 | 226.3 | completed |
| picker-stats-667x443 | 179.5 | completed |
| picker-stats-second-667x443 | 192.8 | completed |
| long-answer-picker-667x443 | 80.0 | completed |
| eight-long-options-text-667x443 | 578.3 | completed |
| empty-text-844x390 | 88.6 | completed |
| empty-cards-844x390 | 133.8 | completed |
| empty-cards-3-844x390 | 78.6 | completed |
| empty-cards-5-844x390 | 176.7 | completed |
| empty-stats-844x390 | 76.1 | completed |
| empty-stats-second-844x390 | 77.7 | completed |
| empty-rabakz-844x390 | 135.8 | completed |
| empty-long-text-844x390 | 229.8 | completed |
| empty-text-cards-844x390 | 134.7 | completed |
| empty-grid-844x390 | 101.7 | completed |
| empty-grid-words-844x390 | 210.9 | completed |
| empty-empty-844x390 | 77.1 | completed |
| picker-picker-844x390 | 192.0 | completed |
| picker-stats-844x390 | 175.3 | completed |
| picker-stats-second-844x390 | 225.3 | completed |
| long-answer-picker-844x390 | 127.2 | completed |
| eight-long-options-text-844x390 | 584.9 | completed |
| empty-text-932x430 | 167.5 | completed |
| empty-cards-932x430 | 155.4 | completed |
| empty-cards-3-932x430 | 127.7 | completed |
| empty-cards-5-932x430 | 159.2 | completed |
| empty-stats-932x430 | 134.9 | completed |
| empty-stats-second-932x430 | 131.8 | completed |
| empty-rabakz-932x430 | 79.4 | completed |
| empty-long-text-932x430 | 179.3 | completed |
| empty-text-cards-932x430 | 130.1 | completed |
| empty-grid-932x430 | 75.3 | completed |
| empty-grid-words-932x430 | 180.1 | completed |
| empty-empty-932x430 | 86.5 | completed |
| picker-picker-932x430 | 229.7 | completed |
| picker-stats-932x430 | 182.3 | completed |
| picker-stats-second-932x430 | 179.6 | completed |
| long-answer-picker-932x430 | 76.8 | completed |
| eight-long-options-text-932x430 | 637.5 | completed |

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

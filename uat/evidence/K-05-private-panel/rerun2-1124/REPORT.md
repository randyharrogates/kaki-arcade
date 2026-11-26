# K-05-private-panel UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs K-05-private-panel --phones 1 --timeout-min 20 --max-mb 32 --out rerun2-1124`
Commit: `f1bb7d067765bff2ecceba55f77ff5ff0bbd792d`
Viewports: 667×375, 667×443, 844×390, 932×430

| Timing | ms | Status |
|---|---:|---|
| empty-text-667x375 | 746.6 | completed |
| empty-cards-667x375 | 257.3 | completed |
| empty-cards-3-667x375 | 214.2 | completed |
| empty-cards-5-667x375 | 219.8 | completed |
| empty-stats-667x375 | 172.3 | completed |
| empty-stats-second-667x375 | 255.5 | completed |
| empty-rabakz-667x375 | 235.6 | completed |
| empty-long-text-667x375 | 191.7 | completed |
| empty-text-cards-667x375 | 188.8 | completed |
| empty-grid-667x375 | 190.7 | completed |
| empty-grid-words-667x375 | 239.3 | completed |
| empty-empty-667x375 | 273.6 | completed |
| picker-picker-667x375 | 221.9 | completed |
| picker-stats-667x375 | 188.2 | completed |
| picker-stats-second-667x375 | 169.8 | completed |
| long-answer-picker-667x375 | 187.5 | completed |
| eight-long-options-text-667x375 | 576.1 | completed |
| empty-text-667x443 | 101.2 | completed |
| empty-cards-667x443 | 98.9 | completed |
| empty-cards-3-667x443 | 98.7 | completed |
| empty-cards-5-667x443 | 254.6 | completed |
| empty-stats-667x443 | 101.5 | completed |
| empty-stats-second-667x443 | 99.0 | completed |
| empty-rabakz-667x443 | 133.7 | completed |
| empty-long-text-667x443 | 258.6 | completed |
| empty-text-cards-667x443 | 134.4 | completed |
| empty-grid-667x443 | 102.2 | completed |
| empty-grid-words-667x443 | 190.9 | completed |
| empty-empty-667x443 | 99.8 | completed |
| picker-picker-667x443 | 188.8 | completed |
| picker-stats-667x443 | 208.2 | completed |
| picker-stats-second-667x443 | 259.2 | completed |
| long-answer-picker-667x443 | 166.1 | completed |
| eight-long-options-text-667x443 | 650.4 | completed |
| empty-text-844x390 | 126.8 | completed |
| empty-cards-844x390 | 168.4 | completed |
| empty-cards-3-844x390 | 98.5 | completed |
| empty-cards-5-844x390 | 191.2 | completed |
| empty-stats-844x390 | 100.6 | completed |
| empty-stats-second-844x390 | 99.0 | completed |
| empty-rabakz-844x390 | 106.5 | completed |
| empty-long-text-844x390 | 191.3 | completed |
| empty-text-cards-844x390 | 98.7 | completed |
| empty-grid-844x390 | 100.3 | completed |
| empty-grid-words-844x390 | 204.4 | completed |
| empty-empty-844x390 | 134.4 | completed |
| picker-picker-844x390 | 191.9 | completed |
| picker-stats-844x390 | 192.4 | completed |
| picker-stats-second-844x390 | 211.1 | completed |
| long-answer-picker-844x390 | 167.3 | completed |
| eight-long-options-text-844x390 | 595.7 | completed |
| empty-text-932x430 | 133.4 | completed |
| empty-cards-932x430 | 117.6 | completed |
| empty-cards-3-932x430 | 165.7 | completed |
| empty-cards-5-932x430 | 192.6 | completed |
| empty-stats-932x430 | 100.7 | completed |
| empty-stats-second-932x430 | 99.4 | completed |
| empty-rabakz-932x430 | 99.1 | completed |
| empty-long-text-932x430 | 196.5 | completed |
| empty-text-cards-932x430 | 132.9 | completed |
| empty-grid-932x430 | 117.6 | completed |
| empty-grid-words-932x430 | 227.1 | completed |
| empty-empty-932x430 | 100.6 | completed |
| picker-picker-932x430 | 227.8 | completed |
| picker-stats-932x430 | 194.1 | completed |
| picker-stats-second-932x430 | 212.1 | completed |
| long-answer-picker-932x430 | 135.5 | completed |
| eight-long-options-text-932x430 | 664.4 | completed |
| eight-long-options-selected-667x375 | 603.6 | completed |
| eight-tall-glyphs-selected-667x375 | 1548.6 | completed |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- eight-long-options-selected-667x375: Selected candidate: Word Word Word Word Word Word Word Word: 1
- eight-long-options-selected-667x375: engine data-fits (1=true, 0=false): 1
- eight-long-options-selected-667x375: selected first-line top gap: 9.078122283497597 — retried
- eight-long-options-selected-667x375: selected last-line bottom gap: 10.375004237055578 — retried
- eight-tall-glyphs-selected-667x375: Selected candidate: Ångström Éclair 漢字 😀 Ñandú Zoë Ÿ: 1
- eight-tall-glyphs-selected-667x375: engine data-fits (1=true, 0=false): 1
- eight-tall-glyphs-selected-667x375: selected first-line top gap: 9.078122283497597 — retried
- eight-tall-glyphs-selected-667x375: selected last-line bottom gap: 10.375004237055578 — retried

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
| ![39-phone1-eight-long-options-selected-667x375.jpg](39-phone1-eight-long-options-selected-667x375.jpg) | | |
| ![40-phone1-eight-tall-glyphs-selected-667x375.jpg](40-phone1-eight-tall-glyphs-selected-667x375.jpg) | | |

## Strips

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![45-strip-private-card-turn.jpg](45-strip-private-card-turn.jpg) | | |
| ![50-strip-private-panel-crossfade.jpg](50-strip-private-panel-crossfade.jpg) | | |
| ![55-strip-private-arrangement-crossfade.jpg](55-strip-private-arrangement-crossfade.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |

# K-05-private-panel UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs K-05-private-panel --phones 1 --timeout-min 20 --max-mb 32 --out batch3-1124`
Commit: `31b95cec17ff6bfced73f312869d842a52083f9d`
Viewports: 667×375

| Timing | ms | Status |
|---|---:|---|
| empty-text-667x375 | 576.7 | completed |
| empty-cards-667x375 | 224.0 | completed |
| empty-cards-3-667x375 | 189.3 | completed |
| empty-cards-5-667x375 | 193.4 | completed |
| empty-stats-667x375 | 192.1 | completed |
| empty-stats-second-667x375 | 259.2 | completed |
| empty-rabakz-667x375 | 171.8 | completed |
| empty-long-text-667x375 | 196.0 | completed |
| empty-text-cards-667x375 | 189.8 | completed |
| empty-grid-667x375 | 187.4 | completed |
| empty-grid-words-667x375 | 204.2 | completed |
| empty-empty-667x375 | 256.0 | completed |
| picker-picker-667x375 | 220.9 | completed |
| picker-stats-667x375 | 172.8 | completed |
| picker-stats-second-667x375 | 171.1 | completed |
| long-answer-picker-667x375 | 188.4 | completed |
| eight-long-options-text-667x375 | 116.6 | failed |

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
| ![17-host-failure.png](17-host-failure.png) | | |
| ![18-phone1-failure.png](18-phone1-failure.png) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |

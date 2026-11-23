# K-04-layout-engine UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs K-04-layout-engine --phones 2 --timeout-min 20 --max-mb 32 --out k17r9-1124`
Commit: `31b95cec17ff6bfced73f312869d842a52083f9d`
Viewports: 667×375, 844×390, 932×430

| Timing | ms | Status |
|---|---:|---|
| stick-faces-667x375 | 796.6 | completed |
| options-667x375 | 222.1 | completed |
| peek-pick-667x375 | 241.1 | completed |
| picker-667x375 | 172.7 | completed |
| dpad-only-667x375 | 170.6 | completed |
| text-only-667x375 | 204.2 | completed |
| cards-667x375 | 171.7 | completed |
| hidden-cards-667x375 | 221.7 | completed |
| readonly-hidden-cards-667x375 | 170.6 | completed |
| long-answer-667x375 | 218.6 | completed |
| shoulders-667x375 | 221.7 | completed |
| disabled-options-667x375 | 239.4 | completed |
| disabled-faces-667x375 | 152.1 | completed |
| every-667x375 | 287.4 | completed |
| stick-faces-844x390 | 173.3 | completed |
| options-844x390 | 175.1 | completed |
| peek-pick-844x390 | 229.8 | completed |
| picker-844x390 | 175.3 | completed |
| dpad-only-844x390 | 172.8 | completed |
| text-only-844x390 | 172.7 | completed |
| cards-844x390 | 172.8 | completed |
| hidden-cards-844x390 | 173.1 | completed |
| readonly-hidden-cards-844x390 | 175.1 | completed |
| long-answer-844x390 | 171.7 | completed |
| shoulders-844x390 | 172.7 | completed |
| disabled-options-844x390 | 175.2 | completed |
| disabled-faces-844x390 | 172.6 | completed |
| every-844x390 | 207.5 | completed |
| stick-faces-932x430 | 192.9 | completed |
| options-932x430 | 228.0 | completed |
| peek-pick-932x430 | 231.8 | completed |
| picker-932x430 | 177.6 | completed |
| dpad-only-932x430 | 175.3 | completed |
| text-only-932x430 | 175.6 | completed |
| cards-932x430 | 174.4 | completed |
| hidden-cards-932x430 | 177.3 | completed |
| readonly-hidden-cards-932x430 | 177.9 | completed |
| long-answer-932x430 | 176.7 | completed |
| shoulders-932x430 | 176.9 | completed |
| disabled-options-932x430 | 178.8 | completed |
| disabled-faces-932x430 | 175.5 | completed |
| every-932x430 | 211.3 | completed |
| held face emits press and release with revision | 109.3 | completed |
| stick vector and neutral carry revision | 33.2 | completed |
| removed held control releases at its original revision | 532.2 | completed |
| surviving disabled face retains press revision across layout change | 600.0 | completed |
| state-only grid update advances the wire revision | 111.6 | completed |
| grid index and Lock in id | 193.1 | completed |
| D-pad direction press and release | 111.1 | completed |
| card id and disabled card | 142.8 | completed |
| answer choice transitions to Watch the TV without a blank frame | 2710.8 | completed |
| reduced motion keeps state changes and omits transition animations | 310.1 | completed |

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
| ![01-phone1-stick-faces-667.jpg](01-phone1-stick-faces-667.jpg) | | |
| ![02-phone1-options-667.jpg](02-phone1-options-667.jpg) | | |
| ![03-phone1-peek-pick-667.jpg](03-phone1-peek-pick-667.jpg) | | |
| ![04-phone1-picker-667.jpg](04-phone1-picker-667.jpg) | | |
| ![05-phone1-dpad-only-667.jpg](05-phone1-dpad-only-667.jpg) | | |
| ![06-phone1-text-only-667.jpg](06-phone1-text-only-667.jpg) | | |
| ![07-phone1-cards-667.jpg](07-phone1-cards-667.jpg) | | |
| ![08-phone1-hidden-cards-667.jpg](08-phone1-hidden-cards-667.jpg) | | |
| ![09-phone1-readonly-hidden-cards-667.jpg](09-phone1-readonly-hidden-cards-667.jpg) | | |
| ![10-phone1-long-answer-667-label.jpg](10-phone1-long-answer-667-label.jpg) | | |
| ![11-phone1-long-answer-667.jpg](11-phone1-long-answer-667.jpg) | | |
| ![12-phone1-shoulders-667.jpg](12-phone1-shoulders-667.jpg) | | |
| ![13-phone1-disabled-options-667.jpg](13-phone1-disabled-options-667.jpg) | | |
| ![14-phone1-disabled-faces-667.jpg](14-phone1-disabled-faces-667.jpg) | | |
| ![15-phone1-every-667-motion-prompt.jpg](15-phone1-every-667-motion-prompt.jpg) | | |
| ![16-phone1-every-667.jpg](16-phone1-every-667.jpg) | | |
| ![17-phone1-stick-faces-844.jpg](17-phone1-stick-faces-844.jpg) | | |
| ![18-phone1-options-844.jpg](18-phone1-options-844.jpg) | | |
| ![19-phone1-peek-pick-844.jpg](19-phone1-peek-pick-844.jpg) | | |
| ![20-phone1-picker-844.jpg](20-phone1-picker-844.jpg) | | |
| ![21-phone1-dpad-only-844.jpg](21-phone1-dpad-only-844.jpg) | | |
| ![22-phone1-text-only-844.jpg](22-phone1-text-only-844.jpg) | | |
| ![23-phone1-cards-844.jpg](23-phone1-cards-844.jpg) | | |
| ![24-phone1-hidden-cards-844.jpg](24-phone1-hidden-cards-844.jpg) | | |
| ![25-phone1-readonly-hidden-cards-844.jpg](25-phone1-readonly-hidden-cards-844.jpg) | | |
| ![26-phone1-long-answer-844.jpg](26-phone1-long-answer-844.jpg) | | |
| ![27-phone1-shoulders-844.jpg](27-phone1-shoulders-844.jpg) | | |
| ![28-phone1-disabled-options-844.jpg](28-phone1-disabled-options-844.jpg) | | |
| ![29-phone1-disabled-faces-844.jpg](29-phone1-disabled-faces-844.jpg) | | |
| ![30-phone1-every-844.jpg](30-phone1-every-844.jpg) | | |
| ![31-phone1-stick-faces-932.jpg](31-phone1-stick-faces-932.jpg) | | |
| ![32-phone1-options-932.jpg](32-phone1-options-932.jpg) | | |
| ![33-phone1-peek-pick-932.jpg](33-phone1-peek-pick-932.jpg) | | |
| ![34-phone1-picker-932.jpg](34-phone1-picker-932.jpg) | | |
| ![35-phone1-dpad-only-932.jpg](35-phone1-dpad-only-932.jpg) | | |
| ![36-phone1-text-only-932.jpg](36-phone1-text-only-932.jpg) | | |
| ![37-phone1-cards-932.jpg](37-phone1-cards-932.jpg) | | |
| ![38-phone1-hidden-cards-932.jpg](38-phone1-hidden-cards-932.jpg) | | |
| ![39-phone1-readonly-hidden-cards-932.jpg](39-phone1-readonly-hidden-cards-932.jpg) | | |
| ![40-phone1-long-answer-932.jpg](40-phone1-long-answer-932.jpg) | | |
| ![41-phone1-shoulders-932.jpg](41-phone1-shoulders-932.jpg) | | |
| ![42-phone1-disabled-options-932.jpg](42-phone1-disabled-options-932.jpg) | | |
| ![43-phone1-disabled-faces-932.jpg](43-phone1-disabled-faces-932.jpg) | | |
| ![44-phone1-every-932.jpg](44-phone1-every-932.jpg) | | |
| ![45-phone1-removed-mid-hold.jpg](45-phone1-removed-mid-hold.jpg) | | |
| ![46-phone1-disabled-face-feedback.jpg](46-phone1-disabled-face-feedback.jpg) | | |
| ![73-phone1-reduced-motion-watch.jpg](73-phone1-reduced-motion-watch.jpg) | | |
| ![74-phone1-reduced-motion.jpg](74-phone1-reduced-motion.jpg) | | |

## Strips

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![59-strip-answer-transition.jpg](59-strip-answer-transition.jpg) | | |
| ![72-strip-answer-return.jpg](72-strip-answer-return.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |

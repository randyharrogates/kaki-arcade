# K-04-layout-engine UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs -- K-04-layout-engine --phones 2 --timeout-min 20 --out k14-r1`
Commit: `b4a8fbc2c50f855cc5fec4e9e6ee0edb5f94c38b`
Viewports: 667×375, 844×390, 932×430

| Timing | ms | Status |
|---|---:|---|
| stick-faces-667x375 | 680.3 | completed |
| options-667x375 | 223.6 | completed |
| peek-pick-667x375 | 174.3 | completed |
| picker-667x375 | 171.9 | completed |
| dpad-only-667x375 | 170.3 | completed |
| text-only-667x375 | 170.6 | completed |
| cards-667x375 | 171.2 | completed |
| hidden-cards-667x375 | 171.7 | completed |
| readonly-hidden-cards-667x375 | 172.5 | completed |
| long-answer-667x375 | 256.5 | completed |
| shoulders-667x375 | 171.8 | completed |
| disabled-options-667x375 | 223.5 | completed |
| disabled-faces-667x375 | 208.0 | completed |
| every-667x375 | 287.6 | completed |
| stick-faces-844x390 | 158.1 | completed |
| options-844x390 | 225.5 | completed |
| peek-pick-844x390 | 176.1 | completed |
| picker-844x390 | 159.1 | completed |
| dpad-only-844x390 | 154.9 | completed |
| text-only-844x390 | 157.1 | completed |
| cards-844x390 | 155.9 | completed |
| hidden-cards-844x390 | 175.2 | completed |
| readonly-hidden-cards-844x390 | 174.8 | completed |
| long-answer-844x390 | 174.4 | completed |
| shoulders-844x390 | 225.5 | completed |
| disabled-options-844x390 | 224.6 | completed |
| disabled-faces-844x390 | 174.3 | completed |
| every-844x390 | 208.6 | completed |
| stick-faces-932x430 | 181.8 | completed |
| options-932x430 | 177.3 | completed |
| peek-pick-932x430 | 199.9 | completed |
| picker-932x430 | 231.7 | completed |
| dpad-only-932x430 | 202.8 | completed |
| text-only-932x430 | 229.4 | completed |
| cards-932x430 | 231.0 | completed |
| hidden-cards-932x430 | 183.9 | completed |
| readonly-hidden-cards-932x430 | 184.0 | completed |
| long-answer-932x430 | 180.3 | completed |
| shoulders-932x430 | 182.1 | completed |
| disabled-options-932x430 | 198.0 | completed |
| disabled-faces-932x430 | 180.3 | completed |
| every-932x430 | 279.9 | completed |
| held face emits press and release with revision | 94.6 | completed |
| stick vector and neutral carry revision | 29.2 | completed |
| removed held control releases at its original revision | 519.7 | completed |
| surviving disabled face retains press revision across layout change | 728.7 | completed |
| state-only grid update advances the wire revision | 110.2 | completed |
| grid index and Lock in id | 127.1 | completed |
| D-pad direction press and release | 93.8 | completed |
| card id and disabled card | 126.2 | completed |
| answer choice transitions to Watch the TV without a blank frame | 2793.9 | completed |
| reduced motion keeps state changes and omits transition animations | 360.6 | completed |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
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

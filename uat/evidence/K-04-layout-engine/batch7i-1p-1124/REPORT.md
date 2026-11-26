# K-04-layout-engine UAT evidence

Status: **completed-awaiting-visual-review**

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs K-04-layout-engine --phones 1 --timeout-min 30 --max-mb 64 --out batch7i-1p-1124`
Commit: `a07d2037dbb64b61481755344751405d08736b9e`
Viewports: 844×390, 667×375, 390×844, 932×430

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 883.1 | completed |
| CTRL-005 console standard live layout | 2562.5 | completed |
| Create room through host page | 838.2 | completed |
| Open TV picker | 146.7 | completed |
| TV expands game | 300.7 | completed |
| Focus ○ Start | 190.5 | completed |
| Start selected game | 233.3 | completed |
| CTRL-005 tabao-rush standard live layout | 7727.8 | completed |
| Create room through host page | 832.0 | completed |
| Open TV picker | 149.0 | completed |
| TV game highlight moves | 189.1 | completed |
| TV expands game | 288.3 | completed |
| Focus ○ Start | 174.7 | completed |
| Focus ○ Start | 195.1 | completed |
| Start selected game | 238.7 | completed |
| CTRL-005 peek-poker standard live layout | 24230.4 | completed |
| Create room through host page | 830.7 | completed |
| Open TV picker | 148.4 | completed |
| TV game highlight moves | 184.3 | completed |
| TV game highlight moves | 202.2 | completed |
| TV expands game | 232.9 | completed |
| Focus ○ Start | 175.8 | completed |
| Focus ○ Start | 196.3 | completed |
| Focus ○ Start | 189.2 | completed |
| Focus ○ Start | 188.4 | completed |
| Focus ○ Start | 198.1 | completed |
| Start selected game | 171.1 | completed |
| CTRL-005 rabakz standard live layout | 4790.0 | completed |
| stick-faces-667x375 | 207.2 | completed |
| options-667x375 | 187.2 | completed |
| peek-pick-667x375 | 239.6 | completed |
| picker-667x375 | 240.2 | completed |
| dpad-only-667x375 | 172.0 | completed |
| text-only-667x375 | 220.6 | completed |
| cards-667x375 | 237.4 | completed |
| hidden-cards-667x375 | 204.6 | completed |
| readonly-hidden-cards-667x375 | 169.7 | completed |
| long-answer-667x375 | 286.0 | completed |
| shoulders-667x375 | 220.2 | completed |
| disabled-options-667x375 | 219.3 | completed |
| disabled-faces-667x375 | 223.4 | completed |
| every-667x375 | 287.5 | completed |
| stick-faces-844x390 | 198.0 | completed |
| options-844x390 | 226.2 | completed |
| peek-pick-844x390 | 225.7 | completed |
| picker-844x390 | 224.4 | completed |
| dpad-only-844x390 | 222.4 | completed |
| text-only-844x390 | 208.1 | completed |
| cards-844x390 | 226.2 | completed |
| hidden-cards-844x390 | 225.4 | completed |
| readonly-hidden-cards-844x390 | 192.5 | completed |
| long-answer-844x390 | 225.8 | completed |
| shoulders-844x390 | 225.1 | completed |
| disabled-options-844x390 | 229.3 | completed |
| disabled-faces-844x390 | 231.5 | completed |
| every-844x390 | 279.8 | completed |
| stick-faces-932x430 | 197.8 | completed |
| options-932x430 | 231.7 | completed |
| peek-pick-932x430 | 250.6 | completed |
| picker-932x430 | 227.5 | completed |
| dpad-only-932x430 | 244.5 | completed |
| text-only-932x430 | 227.7 | completed |
| cards-932x430 | 224.9 | completed |
| hidden-cards-932x430 | 227.0 | completed |
| readonly-hidden-cards-932x430 | 229.3 | completed |
| long-answer-932x430 | 230.8 | completed |
| shoulders-932x430 | 193.7 | completed |
| disabled-options-932x430 | 225.6 | completed |
| disabled-faces-932x430 | 226.8 | completed |
| every-932x430 | 262.7 | completed |
| held face emits press and release with revision | 160.1 | completed |
| stick vector and neutral carry revision | 32.0 | completed |
| removed held control releases at its original revision | 516.7 | completed |
| surviving disabled face retains press revision across layout change | 667.0 | completed |
| state-only grid update advances the wire revision | 126.5 | completed |
| grid index and Lock in id | 142.6 | completed |
| D-pad direction press and release | 159.4 | completed |
| card id and disabled card | 192.7 | completed |
| answer choice transitions to Watch the TV without a blank frame | 2745.3 | completed |
| reduced motion keeps state changes and omits transition animations | 311.8 | completed |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- CTRL-005 console standard live layout: newRoom load event ms (bound 15000): 477.08349999999996 — retried
- Open TV picker: Open TV picker presses: 1
- TV expands game: TV expands game presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- CTRL-005 tabao-rush standard live layout: newRoom load event ms (bound 15000): 41.612333000000035 — retried
- Open TV picker: Open TV picker presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV expands game: TV expands game presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- CTRL-005 peek-poker standard live layout: newRoom load event ms (bound 15000): 61.96595900000102 — retried
- Open TV picker: Open TV picker presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV expands game: TV expands game presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- CTRL-005 rabakz standard live layout: newRoom load event ms (bound 15000): 52.92462499999965 — retried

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
| ![01-phone1-CTRL-005-console-844x390.jpg](01-phone1-CTRL-005-console-844x390.jpg) | | |
| ![02-phone1-CTRL-005-console-667x375.jpg](02-phone1-CTRL-005-console-667x375.jpg) | | |
| ![03-phone1-CTRL-005-console-390x844.jpg](03-phone1-CTRL-005-console-390x844.jpg) | | |
| ![04-phone1-CTRL-005-tabao-rush-844-motion-prompt.jpg](04-phone1-CTRL-005-tabao-rush-844-motion-prompt.jpg) | | |
| ![05-phone1-CTRL-005-tabao-rush-667-motion-prompt.jpg](05-phone1-CTRL-005-tabao-rush-667-motion-prompt.jpg) | | |
| ![06-phone1-CTRL-005-tabao-rush-844x390.jpg](06-phone1-CTRL-005-tabao-rush-844x390.jpg) | | |
| ![07-phone1-CTRL-005-three-fingers.jpg](07-phone1-CTRL-005-three-fingers.jpg) | | |
| ![08-phone1-CTRL-005-tabao-rush-667x375.jpg](08-phone1-CTRL-005-tabao-rush-667x375.jpg) | | |
| ![09-phone1-CTRL-005-tabao-rush-portrait-rotate.jpg](09-phone1-CTRL-005-tabao-rush-portrait-rotate.jpg) | | |
| ![10-phone1-CTRL-005-peek-poker-844x390.jpg](10-phone1-CTRL-005-peek-poker-844x390.jpg) | | |
| ![11-phone1-CTRL-005-peek-poker-667x375.jpg](11-phone1-CTRL-005-peek-poker-667x375.jpg) | | |
| ![12-phone1-CTRL-005-peek-poker-portrait-rotate.jpg](12-phone1-CTRL-005-peek-poker-portrait-rotate.jpg) | | |
| ![13-phone1-CTRL-005-rabakz-844x390.jpg](13-phone1-CTRL-005-rabakz-844x390.jpg) | unsettled (live animation) | |
| ![14-phone1-CTRL-005-rabakz-667x375.jpg](14-phone1-CTRL-005-rabakz-667x375.jpg) | unsettled (live animation) | |
| ![15-phone1-CTRL-005-rabakz-portrait-rotate.jpg](15-phone1-CTRL-005-rabakz-portrait-rotate.jpg) | unsettled (live animation) | |
| ![16-phone1-stick-faces-667.jpg](16-phone1-stick-faces-667.jpg) | | |
| ![17-phone1-options-667.jpg](17-phone1-options-667.jpg) | | |
| ![18-phone1-peek-pick-667.jpg](18-phone1-peek-pick-667.jpg) | | |
| ![19-phone1-picker-667.jpg](19-phone1-picker-667.jpg) | | |
| ![20-phone1-dpad-only-667.jpg](20-phone1-dpad-only-667.jpg) | | |
| ![21-phone1-text-only-667.jpg](21-phone1-text-only-667.jpg) | | |
| ![22-phone1-cards-667.jpg](22-phone1-cards-667.jpg) | | |
| ![23-phone1-hidden-cards-667.jpg](23-phone1-hidden-cards-667.jpg) | | |
| ![24-phone1-readonly-hidden-cards-667.jpg](24-phone1-readonly-hidden-cards-667.jpg) | | |
| ![25-phone1-long-answer-667-label.jpg](25-phone1-long-answer-667-label.jpg) | | |
| ![26-phone1-long-answer-667.jpg](26-phone1-long-answer-667.jpg) | | |
| ![27-phone1-shoulders-667.jpg](27-phone1-shoulders-667.jpg) | | |
| ![28-phone1-disabled-options-667.jpg](28-phone1-disabled-options-667.jpg) | | |
| ![29-phone1-disabled-faces-667.jpg](29-phone1-disabled-faces-667.jpg) | | |
| ![30-phone1-every-667-motion-prompt.jpg](30-phone1-every-667-motion-prompt.jpg) | | |
| ![31-phone1-every-667.jpg](31-phone1-every-667.jpg) | | |
| ![32-phone1-stick-faces-844.jpg](32-phone1-stick-faces-844.jpg) | | |
| ![33-phone1-options-844.jpg](33-phone1-options-844.jpg) | | |
| ![34-phone1-peek-pick-844.jpg](34-phone1-peek-pick-844.jpg) | | |
| ![35-phone1-picker-844.jpg](35-phone1-picker-844.jpg) | | |
| ![36-phone1-dpad-only-844.jpg](36-phone1-dpad-only-844.jpg) | | |
| ![37-phone1-text-only-844.jpg](37-phone1-text-only-844.jpg) | | |
| ![38-phone1-cards-844.jpg](38-phone1-cards-844.jpg) | | |
| ![39-phone1-hidden-cards-844.jpg](39-phone1-hidden-cards-844.jpg) | | |
| ![40-phone1-readonly-hidden-cards-844.jpg](40-phone1-readonly-hidden-cards-844.jpg) | | |
| ![41-phone1-long-answer-844.jpg](41-phone1-long-answer-844.jpg) | | |
| ![42-phone1-shoulders-844.jpg](42-phone1-shoulders-844.jpg) | | |
| ![43-phone1-disabled-options-844.jpg](43-phone1-disabled-options-844.jpg) | | |
| ![44-phone1-disabled-faces-844.jpg](44-phone1-disabled-faces-844.jpg) | | |
| ![45-phone1-every-844.jpg](45-phone1-every-844.jpg) | | |
| ![46-phone1-stick-faces-932.jpg](46-phone1-stick-faces-932.jpg) | | |
| ![47-phone1-options-932.jpg](47-phone1-options-932.jpg) | | |
| ![48-phone1-peek-pick-932.jpg](48-phone1-peek-pick-932.jpg) | | |
| ![49-phone1-picker-932.jpg](49-phone1-picker-932.jpg) | | |
| ![50-phone1-dpad-only-932.jpg](50-phone1-dpad-only-932.jpg) | | |
| ![51-phone1-text-only-932.jpg](51-phone1-text-only-932.jpg) | | |
| ![52-phone1-cards-932.jpg](52-phone1-cards-932.jpg) | | |
| ![53-phone1-hidden-cards-932.jpg](53-phone1-hidden-cards-932.jpg) | | |
| ![54-phone1-readonly-hidden-cards-932.jpg](54-phone1-readonly-hidden-cards-932.jpg) | | |
| ![55-phone1-long-answer-932.jpg](55-phone1-long-answer-932.jpg) | | |
| ![56-phone1-shoulders-932.jpg](56-phone1-shoulders-932.jpg) | | |
| ![57-phone1-disabled-options-932.jpg](57-phone1-disabled-options-932.jpg) | | |
| ![58-phone1-disabled-faces-932.jpg](58-phone1-disabled-faces-932.jpg) | | |
| ![59-phone1-every-932.jpg](59-phone1-every-932.jpg) | | |
| ![60-phone1-removed-mid-hold.jpg](60-phone1-removed-mid-hold.jpg) | | |
| ![61-phone1-disabled-face-feedback.jpg](61-phone1-disabled-face-feedback.jpg) | | |
| ![88-phone1-reduced-motion-watch.jpg](88-phone1-reduced-motion-watch.jpg) | | |
| ![89-phone1-reduced-motion.jpg](89-phone1-reduced-motion.jpg) | | |

## Strips

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![74-strip-answer-transition.jpg](74-strip-answer-transition.jpg) | | |
| ![87-strip-answer-return.jpg](87-strip-answer-return.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |

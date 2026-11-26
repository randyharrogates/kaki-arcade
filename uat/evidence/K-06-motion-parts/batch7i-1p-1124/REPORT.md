# K-06-motion-parts UAT evidence

Status: **completed-awaiting-visual-review**

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs K-06-motion-parts --phones 1 --timeout-min 30 --max-mb 64 --out batch7i-1p-1124`
Commit: `a07d2037dbb64b61481755344751405d08736b9e`
Viewports: 844×390, 390×844

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 852.9 | completed |
| Open TV picker | 133.4 | completed |
| TV expands game | 245.6 | completed |
| Focus ○ Start | 162.9 | completed |
| Start selected game | 156.7 | completed |
| CTRL-003 CTRL-007 wok-refuse 844x390 | 7585.4 | completed |
| Create room through host page | 927.9 | completed |
| Open TV picker | 153.5 | completed |
| TV expands game | 303.8 | completed |
| Focus ○ Start | 219.0 | completed |
| Start selected game | 197.0 | completed |
| CTRL-003 CTRL-007 tilt-refuse 844x390 | 6235.2 | completed |
| Create room through host page | 841.5 | completed |
| Open TV picker | 192.5 | completed |
| TV expands game | 270.4 | completed |
| Focus ○ Start | 222.3 | completed |
| Start selected game | 190.5 | completed |
| CTRL-003 CTRL-007 tilt-enable 844x390 | 6260.6 | completed |
| Create room through host page | 858.5 | completed |
| Open TV picker | 157.6 | completed |
| TV expands game | 325.5 | completed |
| Focus ○ Start | 258.4 | completed |
| Start selected game | 195.0 | completed |
| CTRL-003 CTRL-007 shake-enable 844x390 | 5885.1 | completed |
| Create room through host page | 860.8 | completed |
| Open TV picker | 161.1 | completed |
| TV expands game | 306.6 | completed |
| Focus ○ Start | 261.1 | completed |
| Start selected game | 188.5 | completed |
| CTRL-003 CTRL-007 wok-enable 844x390 | 6167.7 | completed |
| Create room through host page | 871.2 | completed |
| Open TV picker | 161.1 | completed |
| TV expands game | 319.5 | completed |
| Focus ○ Start | 223.4 | completed |
| Start selected game | 198.3 | completed |
| CTRL-003 CTRL-007 swipe 844x390 | 6664.9 | completed |
| Create room through host page | 884.5 | completed |
| Open TV picker | 163.3 | completed |
| TV expands game | 349.9 | completed |
| Focus ○ Start | 255.7 | completed |
| Start selected game | 171.0 | completed |
| CTRL-003 CTRL-007 portrait 390x844 | 6278.3 | completed |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- Open TV picker: Open TV picker presses: 1
- TV expands game: TV expands game presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- CTRL-003 CTRL-007 wok-refuse 844x390: newRoom load event ms (bound 15000): 553.104959 — retried
- Open TV picker: Open TV picker presses: 1
- TV expands game: TV expands game presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- CTRL-003 CTRL-007 tilt-refuse 844x390: newRoom load event ms (bound 15000): 145.79262500000004 — retried
- Open TV picker: Open TV picker presses: 1
- TV expands game: TV expands game presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- CTRL-003 CTRL-007 tilt-enable 844x390: newRoom load event ms (bound 15000): 73.45920900000056 — retried
- Open TV picker: Open TV picker presses: 1
- TV expands game: TV expands game presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- CTRL-003 CTRL-007 shake-enable 844x390: newRoom load event ms (bound 15000): 210.2849580000002 — retried
- Open TV picker: Open TV picker presses: 1
- TV expands game: TV expands game presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- CTRL-003 CTRL-007 wok-enable 844x390: newRoom load event ms (bound 15000): 212.7900830000035 — retried
- Open TV picker: Open TV picker presses: 1
- TV expands game: TV expands game presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- CTRL-003 CTRL-007 swipe 844x390: newRoom load event ms (bound 15000): 233.7089169999963 — retried
- Open TV picker: Open TV picker presses: 1
- TV expands game: TV expands game presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- CTRL-003 CTRL-007 portrait 390x844: newRoom load event ms (bound 15000): 132.93091699999786 — retried
- CTRL-003 CTRL-007 portrait 390x844: Portrait gameplay has rotate prompt; motion step cannot be displayed: 1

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
| ![01-phone1-CTRL-007-wok-refuse-prompt-844.jpg](01-phone1-CTRL-007-wok-refuse-prompt-844.jpg) | | |
| ![02-phone1-CTRL-003-CTRL-007-wok-refuse-844.jpg](02-phone1-CTRL-003-CTRL-007-wok-refuse-844.jpg) | | |
| ![03-phone1-CTRL-007-tilt-refuse-prompt-844.jpg](03-phone1-CTRL-007-tilt-refuse-prompt-844.jpg) | | |
| ![04-phone1-CTRL-007-tilt-refuse-prompt-844.jpg](04-phone1-CTRL-007-tilt-refuse-prompt-844.jpg) | | |
| ![05-phone1-CTRL-003-CTRL-007-tilt-refuse-844.jpg](05-phone1-CTRL-003-CTRL-007-tilt-refuse-844.jpg) | | |
| ![06-phone1-CTRL-007-tilt-enable-prompt-844.jpg](06-phone1-CTRL-007-tilt-enable-prompt-844.jpg) | | |
| ![07-phone1-CTRL-007-tilt-enable-prompt-844.jpg](07-phone1-CTRL-007-tilt-enable-prompt-844.jpg) | | |
| ![08-phone1-CTRL-003-CTRL-007-tilt-enable-844.jpg](08-phone1-CTRL-003-CTRL-007-tilt-enable-844.jpg) | | |
| ![09-phone1-CTRL-007-shake-enable-prompt-844.jpg](09-phone1-CTRL-007-shake-enable-prompt-844.jpg) | | |
| ![10-phone1-CTRL-003-CTRL-007-shake-enable-844.jpg](10-phone1-CTRL-003-CTRL-007-shake-enable-844.jpg) | | |
| ![11-phone1-CTRL-007-wok-enable-prompt-844.jpg](11-phone1-CTRL-007-wok-enable-prompt-844.jpg) | | |
| ![12-phone1-CTRL-003-CTRL-007-wok-enable-844.jpg](12-phone1-CTRL-003-CTRL-007-wok-enable-844.jpg) | | |
| ![13-phone1-CTRL-007-swipe-prompt-844.jpg](13-phone1-CTRL-007-swipe-prompt-844.jpg) | | |
| ![14-phone1-CTRL-003-swipe-844.jpg](14-phone1-CTRL-003-swipe-844.jpg) | | |
| ![15-phone1-CTRL-007-portrait-prompt-390.jpg](15-phone1-CTRL-007-portrait-prompt-390.jpg) | | |
| ![16-phone1-CTRL-007-portrait-portrait-rotate.jpg](16-phone1-CTRL-007-portrait-portrait-rotate.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |

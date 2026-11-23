# R-15-team-chips UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs R-15-team-chips --phones 8 --timeout-min 20 --max-mb 32 --out batch3-1124`
Commit: `cc5e0c730c5da90f90be91b7710dc023d0b54b10`
Viewports: 1920×1080, 844×390, 1280×720

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 937.9 | completed |
| Open TV picker | 148.4 | completed |
| TV game highlight moves | 174.6 | completed |
| TV game highlight moves | 161.7 | completed |
| TV expands game | 163.8 | completed |
| Focus Teams | 160.6 | completed |
| Focus Teams | 179.8 | completed |
| Focus Teams | 178.7 | completed |
| Focus Teams | 164.0 | completed |
| TV Teams toggles | 147.3 | completed |
| Focus ○ Start | 146.3 | completed |
| Start selected game | 194.6 | completed |
| Phone focuses team marker 2 | 199.7 | completed |
| Phone focuses team marker 2 | 160.0 | completed |
| Pick up TV marker | 136.7 | completed |
| Move held TV marker | 160.9 | completed |
| Drop TV marker | 140.3 | completed |
| Focus TV team Start | 155.8 | completed |
| Focus TV team Start | 164.8 | completed |
| Focus TV team Start | 186.3 | completed |
| Start team match | 269.6 | completed |
| question | 0.8 | completed |
| team 0 lock-out | 186.2 | completed |
| team 1 lock-out | 173.1 | completed |
| split Answered row | 1.0 | completed |
| reveal | 598.7 | completed |
| Team chips question 1 | 5571.8 | completed |
| question | 722.4 | completed |
| reveal | 595.1 | completed |
| Team chips question 2 | 3446.7 | completed |
| question | 1087.3 | completed |
| reveal | 619.0 | completed |
| Team chips question 3 | 4518.9 | completed |
| question | 714.3 | completed |
| reveal | 597.7 | completed |
| Team chips question 4 | 3437.6 | completed |
| question | 1078.4 | completed |
| reveal | 621.0 | completed |
| Team chips question 5 | 3812.1 | completed |
| scoreboard | 1638.8 | completed |
| Create room through host page | 885.0 | completed |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- Open TV picker: Open TV picker presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV expands game: TV expands game presses: 1
- Focus Teams: Focus Teams presses: 1
- Focus Teams: Focus Teams presses: 1
- Focus Teams: Focus Teams presses: 1
- Focus Teams: Focus Teams presses: 1
- TV Teams toggles: TV Teams toggles presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- Phone focuses team marker 2: Phone focuses team marker 2 presses: 1
- Phone focuses team marker 2: Phone focuses team marker 2 presses: 1
- Pick up TV marker: Pick up TV marker presses: 1
- Move held TV marker: Move held TV marker presses: 1
- Drop TV marker: Drop TV marker presses: 1
- Focus TV team Start: Focus TV team Start presses: 1
- Focus TV team Start: Focus TV team Start presses: 1
- Focus TV team Start: Focus TV team Start presses: 1
- Start team match: Start team match presses: 1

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
| ![01-host-split3-team-setup-tv.jpg](01-host-split3-team-setup-tv.jpg) | | |
| ![02-phone1-split3-team-setup-phone.jpg](02-phone1-split3-team-setup-phone.jpg) | | |
| ![03-host-split3-question-1920-tv.jpg](03-host-split3-question-1920-tv.jpg) | unsettled (live animation) | |
| ![04-host-split3-question-1280-tv.jpg](04-host-split3-question-1280-tv.jpg) | unsettled (live animation) | |
| ![05-phone1-split3-question-phone1.jpg](05-phone1-split3-question-phone1.jpg) | unsettled (live animation) | |
| ![06-phone2-split3-question-phone2.jpg](06-phone2-split3-question-phone2.jpg) | unsettled (live animation) | |
| ![07-phone3-split3-question-phone3.jpg](07-phone3-split3-question-phone3.jpg) | unsettled (live animation) | |
| ![08-phone4-split3-question-phone4.jpg](08-phone4-split3-question-phone4.jpg) | unsettled (live animation) | |
| ![09-phone1-split3-lock-out-team-0-phone.jpg](09-phone1-split3-lock-out-team-0-phone.jpg) | unsettled (live animation) | |
| ![10-phone4-split3-lock-out-team-1-phone.jpg](10-phone4-split3-lock-out-team-1-phone.jpg) | unsettled (live animation) | |
| ![11-host-split3-answered-split-tv.jpg](11-host-split3-answered-split-tv.jpg) | unsettled (live animation) | |
| ![12-host-split3-answered-split-720-tv.jpg](12-host-split3-answered-split-720-tv.jpg) | unsettled (live animation) | |
| ![13-host-split3-reveal-award-1920-tv.jpg](13-host-split3-reveal-award-1920-tv.jpg) | | |
| ![14-host-split3-reveal-award-1280-tv.jpg](14-host-split3-reveal-award-1280-tv.jpg) | | |
| ![15-phone1-split3-reveal-award-phone1.jpg](15-phone1-split3-reveal-award-phone1.jpg) | | |
| ![16-phone2-split3-reveal-award-phone2.jpg](16-phone2-split3-reveal-award-phone2.jpg) | | |
| ![17-phone3-split3-reveal-award-phone3.jpg](17-phone3-split3-reveal-award-phone3.jpg) | | |
| ![18-phone4-split3-reveal-award-phone4.jpg](18-phone4-split3-reveal-award-phone4.jpg) | | |
| ![19-host-split3-reveal-streak-1920-tv.jpg](19-host-split3-reveal-streak-1920-tv.jpg) | | |
| ![20-host-split3-reveal-streak-1280-tv.jpg](20-host-split3-reveal-streak-1280-tv.jpg) | | |
| ![21-phone1-split3-reveal-streak-phone1.jpg](21-phone1-split3-reveal-streak-phone1.jpg) | | |
| ![22-phone2-split3-reveal-streak-phone2.jpg](22-phone2-split3-reveal-streak-phone2.jpg) | | |
| ![23-phone3-split3-reveal-streak-phone3.jpg](23-phone3-split3-reveal-streak-phone3.jpg) | | |
| ![24-phone4-split3-reveal-streak-phone4.jpg](24-phone4-split3-reveal-streak-phone4.jpg) | | |
| ![25-host-split3-scoreboard-1920-tv.jpg](25-host-split3-scoreboard-1920-tv.jpg) | | |
| ![26-host-split3-scoreboard-1280-tv.jpg](26-host-split3-scoreboard-1280-tv.jpg) | | |
| ![27-phone1-split3-scoreboard-phone1.jpg](27-phone1-split3-scoreboard-phone1.jpg) | | |
| ![28-phone2-split3-scoreboard-phone2.jpg](28-phone2-split3-scoreboard-phone2.jpg) | | |
| ![29-phone3-split3-scoreboard-phone3.jpg](29-phone3-split3-scoreboard-phone3.jpg) | | |
| ![30-phone4-split3-scoreboard-phone4.jpg](30-phone4-split3-scoreboard-phone4.jpg) | | |
| ![31-phone2-join-failure-phone.jpg](31-phone2-join-failure-phone.jpg) | | |
| ![32-host-join-failure-tv.jpg](32-host-join-failure-tv.jpg) | | |
| ![33-host-failure.png](33-host-failure.png) | | |
| ![36-phone3-failure.png](36-phone3-failure.png) | | |
| ![37-phone4-failure.png](37-phone4-failure.png) | | |
| ![35-phone2-failure.png](35-phone2-failure.png) | | |
| ![34-phone1-failure.png](34-phone1-failure.png) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |

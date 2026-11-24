# R-08-full-match UAT evidence

Status: **failed**

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs R-08-full-match --phones 8 --timeout-min 30 --max-mb 64 --out batch5-8p-1124`
Commit: `5b6e01011e3fb66c36dc35f6fa93f3660715c36d`
Viewports: 1920×1080, 844×390, 1280×720, 1440×900

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1471.9 | completed |
| Open TV picker | 159.6 | completed |
| TV game highlight moves | 178.6 | completed |
| TV game highlight moves | 244.4 | completed |
| TV expands game | 202.2 | completed |
| Focus ○ Start | 147.9 | completed |
| Focus ○ Start | 162.3 | completed |
| Focus ○ Start | 175.4 | completed |
| Focus ○ Start | 195.1 | completed |
| Focus ○ Start | 182.6 | completed |
| Start selected game | 203.1 | completed |
| Start team match | 414.0 | completed |
| question 1 | 1.3 | completed |
| PLAT-025: team identity on phones and TV | 22.7 | completed |
| reveal | 1390.9 | completed |
| Question 1: privacy, inputs, reveal and scores | 6962.6 | completed |
| question 2 | 901.9 | completed |
| new player admitted | 200.1 | completed |
| reveal | 963.4 | completed |
| Question 2: privacy, inputs, reveal and scores | 2784.1 | completed |
| question 3 | 4574.3 | completed |
| reveal | 1001.5 | completed |
| Question 3: privacy, inputs, reveal and scores | 6152.7 | completed |
| question 4 | 4435.1 | completed |
| reveal | 7725.3 | completed |
| Question 4: privacy, inputs, reveal and scores | 13123.4 | completed |
| question 5 | 4399.8 | completed |
| reveal | 1877.6 | completed |
| five-question scoreboard | 4565.5 | completed |
| Continue TV scoreboard | 204.8 | completed |
| Question 5: privacy, inputs, reveal and scores | 13568.4 | completed |
| question 6 | 1.0 | completed |
| wrong acknowledgement | 193.4 | completed |
| RZ-006 middle wrong answers applied | 82.9 | completed |
| RZ-006 all turns unlock players | 175.1 | completed |
| reveal | 974.2 | completed |
| Question 6: privacy, inputs, reveal and scores | 4624.7 | failed |
| question 7 | 4433.7 | completed |
| reveal | 1019.6 | completed |
| Question 7: privacy, inputs, reveal and scores | 5538.8 | completed |
| question 8 | 4326.2 | completed |
| reveal | 1017.8 | completed |
| Question 8: privacy, inputs, reveal and scores | 5423.4 | completed |
| question 9 | 4344.8 | completed |
| reveal | 1004.0 | completed |
| final round appears | 9703.3 | completed |
| next question appears | 6886.6 | completed |
| RZ-009 final-round card and double-points header | 10844.9 | completed |
| Question 9: privacy, inputs, reveal and scores | 25987.3 | completed |
| question 10 | 1.6 | completed |
| reveal | 945.4 | completed |
| Question 10: privacy, inputs, reveal and scores | 1083.4 | completed |
| Fatal / aborted: AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:<br><br>900 !== 950<br><br>    at fullMatch (file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-08-full-match.mjs:565:56)<br>    at async work (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)<br>    at async Module.run (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)<br>    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8 | 0.0 | failed |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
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
- Start team match: Start team match presses: 1
- Continue TV scoreboard: Continue TV scoreboard presses: 1

Soft check failures:
- Question 6: privacy, inputs, reveal and scores — RZ-006 leader remains locked before final turn: AssertionError [ERR_ASSERTION]: Locked player cannot answer again

1 !== 0

    at file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-08-full-match.mjs:390:18
    at async Harness.check (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:150:11)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-08-full-match.mjs:388:9
    at async deadline (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)
    at async Harness.step (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)
    at async fullMatch (file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-08-full-match.mjs:295:45)
    at async work (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)
    at async Module.run (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8
  Evidence: [58-host-failure.png](58-host-failure.png), [59-phone1-failure.png](59-phone1-failure.png), [62-phone4-failure.png](62-phone4-failure.png), [65-phone7-failure.png](65-phone7-failure.png), [63-phone5-failure.png](63-phone5-failure.png), [66-phone8-failure.png](66-phone8-failure.png), [60-phone2-failure.png](60-phone2-failure.png), [61-phone3-failure.png](61-phone3-failure.png), [64-phone6-failure.png](64-phone6-failure.png)

Independent step failures:
- Fatal / aborted: AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:

900 !== 950

    at fullMatch (file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-08-full-match.mjs:565:56)
    at async work (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)
    at async Module.run (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8

Room creation failure diagnostics (console, pairing requests and WebSockets, including timing):
None

Expected errors (count):
None

## Real server

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![01-host-team-setup-tv.jpg](01-host-team-setup-tv.jpg) | | |
| ![02-phone1-team-setup-phone.jpg](02-phone1-team-setup-phone.jpg) | | |
| ![03-host-question-tv.jpg](03-host-question-tv.jpg) | unsettled (live animation) | |
| ![04-phone1-question-phone1.jpg](04-phone1-question-phone1.jpg) | unsettled (live animation) | |
| ![05-phone2-question-phone2.jpg](05-phone2-question-phone2.jpg) | unsettled (live animation) | |
| ![06-phone3-question-phone3.jpg](06-phone3-question-phone3.jpg) | unsettled (live animation) | |
| ![07-phone4-question-phone4.jpg](07-phone4-question-phone4.jpg) | unsettled (live animation) | |
| ![08-phone5-question-phone5.jpg](08-phone5-question-phone5.jpg) | unsettled (live animation) | |
| ![09-phone6-question-phone6.jpg](09-phone6-question-phone6.jpg) | unsettled (live animation) | |
| ![10-phone7-question-phone7.jpg](10-phone7-question-phone7.jpg) | unsettled (live animation) | |
| ![18-host-reveal-tv.jpg](18-host-reveal-tv.jpg) | | |
| ![19-phone1-reveal-phone1.jpg](19-phone1-reveal-phone1.jpg) | | |
| ![20-phone2-reveal-phone2.jpg](20-phone2-reveal-phone2.jpg) | | |
| ![21-phone3-reveal-phone3.jpg](21-phone3-reveal-phone3.jpg) | | |
| ![22-phone4-reveal-phone4.jpg](22-phone4-reveal-phone4.jpg) | | |
| ![23-phone5-reveal-phone5.jpg](23-phone5-reveal-phone5.jpg) | | |
| ![24-phone6-reveal-phone6.jpg](24-phone6-reveal-phone6.jpg) | | |
| ![25-phone7-reveal-phone7.jpg](25-phone7-reveal-phone7.jpg) | | |
| ![26-host-host-time-tied-correct-answers-tv.jpg](26-host-host-time-tied-correct-answers-tv.jpg) | | |
| ![27-phone1-host-time-tied-correct-answers-phone-1.jpg](27-phone1-host-time-tied-correct-answers-phone-1.jpg) | | |
| ![28-phone2-host-time-tied-correct-answers-phone-2.jpg](28-phone2-host-time-tied-correct-answers-phone-2.jpg) | | |
| ![29-phone3-host-time-tied-correct-answers-phone-3.jpg](29-phone3-host-time-tied-correct-answers-phone-3.jpg) | | |
| ![30-phone4-host-time-tied-correct-answers-phone-4.jpg](30-phone4-host-time-tied-correct-answers-phone-4.jpg) | | |
| ![31-phone5-host-time-tied-correct-answers-phone-5.jpg](31-phone5-host-time-tied-correct-answers-phone-5.jpg) | | |
| ![32-phone6-host-time-tied-correct-answers-phone-6.jpg](32-phone6-host-time-tied-correct-answers-phone-6.jpg) | | |
| ![33-phone7-host-time-tied-correct-answers-phone-7.jpg](33-phone7-host-time-tied-correct-answers-phone-7.jpg) | | |
| ![34-phone8-joiner-waiting-phone.jpg](34-phone8-joiner-waiting-phone.jpg) | unsettled (live animation) | |
| ![35-host-joiner-waiting-tv.jpg](35-host-joiner-waiting-tv.jpg) | unsettled (live animation) | |
| ![36-phone8-joiner-entered-phone.jpg](36-phone8-joiner-entered-phone.jpg) | unsettled (live animation) | |
| ![37-host-joiner-entered-tv.jpg](37-host-joiner-entered-tv.jpg) | unsettled (live animation) | |
| ![38-phone1-reload-before-phone.jpg](38-phone1-reload-before-phone.jpg) | unsettled (live animation) | |
| ![39-phone1-reload-after-phone.jpg](39-phone1-reload-after-phone.jpg) | unsettled (live animation) | |
| ![40-host-scoreboard-5-tv.jpg](40-host-scoreboard-5-tv.jpg) | | |
| ![41-phone1-scoreboard-5-phone1.jpg](41-phone1-scoreboard-5-phone1.jpg) | | |
| ![42-phone2-scoreboard-5-phone2.jpg](42-phone2-scoreboard-5-phone2.jpg) | | |
| ![43-phone3-scoreboard-5-phone3.jpg](43-phone3-scoreboard-5-phone3.jpg) | | |
| ![44-phone4-scoreboard-5-phone4.jpg](44-phone4-scoreboard-5-phone4.jpg) | | |
| ![45-phone5-scoreboard-5-phone5.jpg](45-phone5-scoreboard-5-phone5.jpg) | | |
| ![46-phone6-scoreboard-5-phone6.jpg](46-phone6-scoreboard-5-phone6.jpg) | | |
| ![47-phone7-scoreboard-5-phone7.jpg](47-phone7-scoreboard-5-phone7.jpg) | | |
| ![48-phone8-scoreboard-5-phone8.jpg](48-phone8-scoreboard-5-phone8.jpg) | | |
| ![49-host-lock-out-tv.jpg](49-host-lock-out-tv.jpg) | unsettled (live animation) | |
| ![50-phone1-lock-out-phone1.jpg](50-phone1-lock-out-phone1.jpg) | unsettled (live animation) | |
| ![51-phone2-lock-out-phone2.jpg](51-phone2-lock-out-phone2.jpg) | unsettled (live animation) | |
| ![52-phone3-lock-out-phone3.jpg](52-phone3-lock-out-phone3.jpg) | unsettled (live animation) | |
| ![53-phone4-lock-out-phone4.jpg](53-phone4-lock-out-phone4.jpg) | unsettled (live animation) | |
| ![54-phone5-lock-out-phone5.jpg](54-phone5-lock-out-phone5.jpg) | unsettled (live animation) | |
| ![55-phone6-lock-out-phone6.jpg](55-phone6-lock-out-phone6.jpg) | unsettled (live animation) | |
| ![56-phone7-lock-out-phone7.jpg](56-phone7-lock-out-phone7.jpg) | unsettled (live animation) | |
| ![57-phone8-lock-out-phone8.jpg](57-phone8-lock-out-phone8.jpg) | unsettled (live animation) | |
| ![58-host-failure.png](58-host-failure.png) | | |
| ![59-phone1-failure.png](59-phone1-failure.png) | | |
| ![62-phone4-failure.png](62-phone4-failure.png) | | |
| ![65-phone7-failure.png](65-phone7-failure.png) | | |
| ![63-phone5-failure.png](63-phone5-failure.png) | | |
| ![66-phone8-failure.png](66-phone8-failure.png) | | |
| ![60-phone2-failure.png](60-phone2-failure.png) | | |
| ![61-phone3-failure.png](61-phone3-failure.png) | | |
| ![64-phone6-failure.png](64-phone6-failure.png) | | |
| ![67-host-all-turns-unlocked-tv.jpg](67-host-all-turns-unlocked-tv.jpg) | unsettled (live animation) | |
| ![68-phone1-all-turns-unlocked-phone1.jpg](68-phone1-all-turns-unlocked-phone1.jpg) | unsettled (live animation) | |
| ![69-phone2-all-turns-unlocked-phone2.jpg](69-phone2-all-turns-unlocked-phone2.jpg) | unsettled (live animation) | |
| ![70-phone3-all-turns-unlocked-phone3.jpg](70-phone3-all-turns-unlocked-phone3.jpg) | unsettled (live animation) | |
| ![71-phone4-all-turns-unlocked-phone4.jpg](71-phone4-all-turns-unlocked-phone4.jpg) | unsettled (live animation) | |
| ![72-phone5-all-turns-unlocked-phone5.jpg](72-phone5-all-turns-unlocked-phone5.jpg) | unsettled (live animation) | |
| ![73-phone6-all-turns-unlocked-phone6.jpg](73-phone6-all-turns-unlocked-phone6.jpg) | unsettled (live animation) | |
| ![74-phone7-all-turns-unlocked-phone7.jpg](74-phone7-all-turns-unlocked-phone7.jpg) | unsettled (live animation) | |
| ![75-phone8-all-turns-unlocked-phone8.jpg](75-phone8-all-turns-unlocked-phone8.jpg) | unsettled (live animation) | |
| ![85-host-final-round-card-1920-tv.jpg](85-host-final-round-card-1920-tv.jpg) | | |
| ![86-host-final-round-card-1280-tv.jpg](86-host-final-round-card-1280-tv.jpg) | | |
| ![87-host-final-round-card-1440-letterbox-tv.jpg](87-host-final-round-card-1440-letterbox-tv.jpg) | | |
| ![88-phone1-final-round-double-points-phone1.jpg](88-phone1-final-round-double-points-phone1.jpg) | | |
| ![89-phone2-final-round-double-points-phone2.jpg](89-phone2-final-round-double-points-phone2.jpg) | | |
| ![90-phone3-final-round-double-points-phone3.jpg](90-phone3-final-round-double-points-phone3.jpg) | | |
| ![91-phone4-final-round-double-points-phone4.jpg](91-phone4-final-round-double-points-phone4.jpg) | | |
| ![92-phone5-final-round-double-points-phone5.jpg](92-phone5-final-round-double-points-phone5.jpg) | | |
| ![93-phone6-final-round-double-points-phone6.jpg](93-phone6-final-round-double-points-phone6.jpg) | | |
| ![94-phone7-final-round-double-points-phone7.jpg](94-phone7-final-round-double-points-phone7.jpg) | | |
| ![95-phone8-final-round-double-points-phone8.jpg](95-phone8-final-round-double-points-phone8.jpg) | | |
| ![105-host-final-question-double-points-1920-tv.jpg](105-host-final-question-double-points-1920-tv.jpg) | unsettled (live animation) | |
| ![106-host-final-question-double-points-1280-tv.jpg](106-host-final-question-double-points-1280-tv.jpg) | unsettled (live animation) | |
| ![107-host-final-question-reveal-double-points-tv.jpg](107-host-final-question-reveal-double-points-tv.jpg) | | |
| ![115-host-podium-tv.jpg](115-host-podium-tv.jpg) | | |
| ![116-phone1-podium-phone1.jpg](116-phone1-podium-phone1.jpg) | | |
| ![117-phone2-podium-phone2.jpg](117-phone2-podium-phone2.jpg) | | |
| ![118-phone3-podium-phone3.jpg](118-phone3-podium-phone3.jpg) | | |
| ![119-phone4-podium-phone4.jpg](119-phone4-podium-phone4.jpg) | | |
| ![120-phone5-podium-phone5.jpg](120-phone5-podium-phone5.jpg) | | |
| ![121-phone6-podium-phone6.jpg](121-phone6-podium-phone6.jpg) | | |
| ![122-phone7-podium-phone7.jpg](122-phone7-podium-phone7.jpg) | | |
| ![123-phone8-podium-phone8.jpg](123-phone8-podium-phone8.jpg) | | |
| ![124-host-failure.png](124-host-failure.png) | | |
| ![128-phone4-failure.png](128-phone4-failure.png) | | |
| ![126-phone2-failure.png](126-phone2-failure.png) | | |
| ![131-phone7-failure.png](131-phone7-failure.png) | | |
| ![127-phone3-failure.png](127-phone3-failure.png) | | |
| ![125-phone1-failure.png](125-phone1-failure.png) | | |
| ![130-phone6-failure.png](130-phone6-failure.png) | | |
| ![129-phone5-failure.png](129-phone5-failure.png) | | |
| ![132-phone8-failure.png](132-phone8-failure.png) | | |

## Strips

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![17-strip-reveal.jpg](17-strip-reveal.jpg) | | |
| ![84-strip-final-round-card-in.jpg](84-strip-final-round-card-in.jpg) | | |
| ![104-strip-final-round-card-out.jpg](104-strip-final-round-card-out.jpg) | | |
| ![114-strip-podium.jpg](114-strip-podium.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |

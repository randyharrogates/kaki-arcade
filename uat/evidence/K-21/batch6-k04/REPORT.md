# K-04-layout-engine UAT evidence

Status: **failed**

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs K-04-layout-engine --phones 1 --timeout-min 30 --max-mb 64 --out batch6-1p-1124`
Commit: `81c6ff3a657ed4fc7725b36e7caa47b425d49dad`
Viewports: 844×390, 667×375, 390×844, 932×430

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1022.3 | completed |
| CTRL-005 console standard live layout | 2987.1 | completed |
| Create room through host page | 854.9 | completed |
| Open TV picker | 167.6 | completed |
| TV expands game | 374.5 | completed |
| Focus ○ Start | 181.5 | completed |
| Start selected game | 190.1 | completed |
| CTRL-005 tabao-rush standard live layout | 20099.6 | failed |
| Create room through host page | 926.0 | completed |
| Open TV picker | 159.3 | completed |
| TV game highlight moves | 214.1 | completed |
| TV expands game | 310.2 | completed |
| Focus ○ Start | 173.9 | completed |
| Focus ○ Start | 202.3 | completed |
| Start selected game | 167.5 | completed |
| CTRL-005 peek-poker standard live layout | 25088.7 | completed |
| Create room through host page | 909.8 | completed |
| Open TV picker | 166.6 | completed |
| TV game highlight moves | 210.6 | completed |
| TV game highlight moves | 246.3 | completed |
| TV expands game | 362.0 | completed |
| Focus ○ Start | 181.7 | completed |
| Focus ○ Start | 190.1 | completed |
| Focus ○ Start | 202.1 | completed |
| Focus ○ Start | 189.2 | completed |
| Focus ○ Start | 196.3 | completed |
| Start selected game | 214.5 | completed |
| CTRL-005 rabakz standard live layout | 6507.1 | completed |
| stick-faces-667x375 | 296.6 | completed |
| options-667x375 | 229.8 | completed |
| peek-pick-667x375 | 264.5 | completed |
| picker-667x375 | 282.1 | completed |
| dpad-only-667x375 | 245.3 | completed |
| text-only-667x375 | 285.4 | completed |
| cards-667x375 | 318.8 | completed |
| hidden-cards-667x375 | 299.7 | completed |
| readonly-hidden-cards-667x375 | 230.1 | completed |
| long-answer-667x375 | 324.2 | completed |
| shoulders-667x375 | 226.4 | completed |
| disabled-options-667x375 | 260.2 | completed |
| disabled-faces-667x375 | 208.5 | completed |
| every-667x375 | 341.4 | completed |
| stick-faces-844x390 | 238.4 | completed |
| options-844x390 | 215.1 | completed |
| peek-pick-844x390 | 236.5 | completed |
| picker-844x390 | 201.3 | completed |
| dpad-only-844x390 | 237.7 | completed |
| text-only-844x390 | 288.9 | completed |
| cards-844x390 | 217.7 | completed |
| hidden-cards-844x390 | 284.6 | completed |
| readonly-hidden-cards-844x390 | 290.2 | completed |
| long-answer-844x390 | 218.5 | completed |
| shoulders-844x390 | 233.8 | completed |
| disabled-options-844x390 | 214.1 | completed |
| disabled-faces-844x390 | 248.1 | completed |
| every-844x390 | 298.5 | completed |
| stick-faces-932x430 | 268.7 | completed |
| options-932x430 | 266.7 | completed |
| peek-pick-932x430 | 238.3 | completed |
| picker-932x430 | 221.4 | completed |
| dpad-only-932x430 | 200.4 | completed |
| text-only-932x430 | 197.5 | completed |
| cards-932x430 | 224.3 | completed |
| hidden-cards-932x430 | 254.0 | completed |
| readonly-hidden-cards-932x430 | 293.3 | completed |
| long-answer-932x430 | 221.8 | completed |
| shoulders-932x430 | 273.7 | completed |
| disabled-options-932x430 | 259.6 | completed |
| disabled-faces-932x430 | 268.9 | completed |
| every-932x430 | 284.3 | completed |
| held face emits press and release with revision | 195.7 | completed |
| stick vector and neutral carry revision | 30.4 | completed |
| removed held control releases at its original revision | 519.7 | completed |
| surviving disabled face retains press revision across layout change | 689.5 | completed |
| state-only grid update advances the wire revision | 217.9 | completed |
| grid index and Lock in id | 179.3 | completed |
| D-pad direction press and release | 195.8 | completed |
| card id and disabled card | 210.3 | completed |
| answer choice transitions to Watch the TV without a blank frame | 3849.6 | completed |
| reduced motion keeps state changes and omits transition animations | 440.1 | completed |
| Fatal / aborted: AggregateError: UAT recorded 1 deferred failure(s):<br>CTRL-005 tabao-rush standard live layout: locator.click: Timeout 15000ms exceeded.<br>Call log:<br>[2m  - waiting for locator('.ka-layout-engine:not(.ka-layout-ghost) [data-part="circle"] button')[22m<br>[2m    - locator resolved to <button type="button" aria-label="Act" data-held="false" data-state="plain" data-focus="false" data-target="circle" data-control="circle" aria-disabled="false" class="ka-layout-target ka-kit-circle ka-layout-face">…</button>[22m<br>[2m  - attempting click action[22m<br>[2m    2 × waiting for element to be visible, enabled and stable[22m<br>[2m      - element is not visible[22m<br>[2m    - retrying click action[22m<br>[2m    - waiting 20ms[22m<br>[2m    2 × waiting for element to be visible, enabled and stable[22m<br>[2m      - element is not visible[22m<br>[2m    - retrying click action[22m<br>[2m      - waiting 100ms[22m<br>[2m    28 × waiting for element to be visible, enabled and stable[22m<br>[2m       - element is not visible[22m<br>[2m     - retrying click action[22m<br>[2m       - waiting 500ms[22m<br><br>    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-04-layout-engine.mjs:357:25)<br>    at async deadline (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)<br>    at async Harness.step (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)<br>    at async liveTargets (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-04-layout-engine.mjs:326:5)<br>    at async layoutEngine (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-04-layout-engine.mjs:13:3)<br>    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)<br>    at async Module.run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)<br>    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8<br>    at Harness.assertNoUnexpectedErrors (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:449:32)<br>    at work (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:73)<br>    at async Module.run (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)<br>    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8 | 0.0 | failed |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- CTRL-005 console standard live layout: newRoom load event ms (bound 15000): 651.9370419999998 — retried
- Open TV picker: Open TV picker presses: 1
- TV expands game: TV expands game presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- CTRL-005 tabao-rush standard live layout: newRoom load event ms (bound 15000): 59.43566699999974 — retried
- Open TV picker: Open TV picker presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV expands game: TV expands game presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- CTRL-005 peek-poker standard live layout: newRoom load event ms (bound 15000): 274.94379200000185 — retried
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
- CTRL-005 rabakz standard live layout: newRoom load event ms (bound 15000): 193.02166600000055 — retried

Soft check failures:
None

Independent step failures:
- CTRL-005 tabao-rush standard live layout: locator.click: Timeout 15000ms exceeded.
Call log:
[2m  - waiting for locator('.ka-layout-engine:not(.ka-layout-ghost) [data-part="circle"] button')[22m
[2m    - locator resolved to <button type="button" aria-label="Act" data-held="false" data-state="plain" data-focus="false" data-target="circle" data-control="circle" aria-disabled="false" class="ka-layout-target ka-kit-circle ka-layout-face">…</button>[22m
[2m  - attempting click action[22m
[2m    2 × waiting for element to be visible, enabled and stable[22m
[2m      - element is not visible[22m
[2m    - retrying click action[22m
[2m    - waiting 20ms[22m
[2m    2 × waiting for element to be visible, enabled and stable[22m
[2m      - element is not visible[22m
[2m    - retrying click action[22m
[2m      - waiting 100ms[22m
[2m    28 × waiting for element to be visible, enabled and stable[22m
[2m       - element is not visible[22m
[2m     - retrying click action[22m
[2m       - waiting 500ms[22m

    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-04-layout-engine.mjs:357:25)
    at async deadline (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)
    at async Harness.step (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)
    at async liveTargets (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-04-layout-engine.mjs:326:5)
    at async layoutEngine (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-04-layout-engine.mjs:13:3)
    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)
    at async Module.run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8
- Fatal / aborted: AggregateError: UAT recorded 1 deferred failure(s):
CTRL-005 tabao-rush standard live layout: locator.click: Timeout 15000ms exceeded.
Call log:
[2m  - waiting for locator('.ka-layout-engine:not(.ka-layout-ghost) [data-part="circle"] button')[22m
[2m    - locator resolved to <button type="button" aria-label="Act" data-held="false" data-state="plain" data-focus="false" data-target="circle" data-control="circle" aria-disabled="false" class="ka-layout-target ka-kit-circle ka-layout-face">…</button>[22m
[2m  - attempting click action[22m
[2m    2 × waiting for element to be visible, enabled and stable[22m
[2m      - element is not visible[22m
[2m    - retrying click action[22m
[2m    - waiting 20ms[22m
[2m    2 × waiting for element to be visible, enabled and stable[22m
[2m      - element is not visible[22m
[2m    - retrying click action[22m
[2m      - waiting 100ms[22m
[2m    28 × waiting for element to be visible, enabled and stable[22m
[2m       - element is not visible[22m
[2m     - retrying click action[22m
[2m       - waiting 500ms[22m

    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-04-layout-engine.mjs:357:25)
    at async deadline (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)
    at async Harness.step (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)
    at async liveTargets (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-04-layout-engine.mjs:326:5)
    at async layoutEngine (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-04-layout-engine.mjs:13:3)
    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)
    at async Module.run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8
    at Harness.assertNoUnexpectedErrors (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:449:32)
    at work (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:73)
    at async Module.run (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8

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
| ![05-phone1-failure.png](05-phone1-failure.png) | | |
| ![04-host-failure.png](04-host-failure.png) | | |
| ![06-phone1-CTRL-005-peek-poker-844x390.jpg](06-phone1-CTRL-005-peek-poker-844x390.jpg) | | |
| ![07-phone1-CTRL-005-peek-poker-667x375.jpg](07-phone1-CTRL-005-peek-poker-667x375.jpg) | | |
| ![08-phone1-CTRL-005-peek-poker-portrait-rotate.jpg](08-phone1-CTRL-005-peek-poker-portrait-rotate.jpg) | | |
| ![09-phone1-CTRL-005-rabakz-844x390.jpg](09-phone1-CTRL-005-rabakz-844x390.jpg) | unsettled (live animation) | |
| ![10-phone1-CTRL-005-rabakz-667x375.jpg](10-phone1-CTRL-005-rabakz-667x375.jpg) | unsettled (live animation) | |
| ![11-phone1-CTRL-005-rabakz-portrait-rotate.jpg](11-phone1-CTRL-005-rabakz-portrait-rotate.jpg) | unsettled (live animation) | |
| ![12-phone1-stick-faces-667.jpg](12-phone1-stick-faces-667.jpg) | | |
| ![13-phone1-options-667.jpg](13-phone1-options-667.jpg) | | |
| ![14-phone1-peek-pick-667.jpg](14-phone1-peek-pick-667.jpg) | | |
| ![15-phone1-picker-667.jpg](15-phone1-picker-667.jpg) | | |
| ![16-phone1-dpad-only-667.jpg](16-phone1-dpad-only-667.jpg) | | |
| ![17-phone1-text-only-667.jpg](17-phone1-text-only-667.jpg) | | |
| ![18-phone1-cards-667.jpg](18-phone1-cards-667.jpg) | | |
| ![19-phone1-hidden-cards-667.jpg](19-phone1-hidden-cards-667.jpg) | | |
| ![20-phone1-readonly-hidden-cards-667.jpg](20-phone1-readonly-hidden-cards-667.jpg) | | |
| ![21-phone1-long-answer-667-label.jpg](21-phone1-long-answer-667-label.jpg) | | |
| ![22-phone1-long-answer-667.jpg](22-phone1-long-answer-667.jpg) | | |
| ![23-phone1-shoulders-667.jpg](23-phone1-shoulders-667.jpg) | | |
| ![24-phone1-disabled-options-667.jpg](24-phone1-disabled-options-667.jpg) | | |
| ![25-phone1-disabled-faces-667.jpg](25-phone1-disabled-faces-667.jpg) | | |
| ![26-phone1-every-667-motion-prompt.jpg](26-phone1-every-667-motion-prompt.jpg) | | |
| ![27-phone1-every-667.jpg](27-phone1-every-667.jpg) | | |
| ![28-phone1-stick-faces-844.jpg](28-phone1-stick-faces-844.jpg) | | |
| ![29-phone1-options-844.jpg](29-phone1-options-844.jpg) | | |
| ![30-phone1-peek-pick-844.jpg](30-phone1-peek-pick-844.jpg) | | |
| ![31-phone1-picker-844.jpg](31-phone1-picker-844.jpg) | | |
| ![32-phone1-dpad-only-844.jpg](32-phone1-dpad-only-844.jpg) | | |
| ![33-phone1-text-only-844.jpg](33-phone1-text-only-844.jpg) | | |
| ![34-phone1-cards-844.jpg](34-phone1-cards-844.jpg) | | |
| ![35-phone1-hidden-cards-844.jpg](35-phone1-hidden-cards-844.jpg) | | |
| ![36-phone1-readonly-hidden-cards-844.jpg](36-phone1-readonly-hidden-cards-844.jpg) | | |
| ![37-phone1-long-answer-844.jpg](37-phone1-long-answer-844.jpg) | | |
| ![38-phone1-shoulders-844.jpg](38-phone1-shoulders-844.jpg) | | |
| ![39-phone1-disabled-options-844.jpg](39-phone1-disabled-options-844.jpg) | | |
| ![40-phone1-disabled-faces-844.jpg](40-phone1-disabled-faces-844.jpg) | | |
| ![41-phone1-every-844.jpg](41-phone1-every-844.jpg) | | |
| ![42-phone1-stick-faces-932.jpg](42-phone1-stick-faces-932.jpg) | | |
| ![43-phone1-options-932.jpg](43-phone1-options-932.jpg) | | |
| ![44-phone1-peek-pick-932.jpg](44-phone1-peek-pick-932.jpg) | | |
| ![45-phone1-picker-932.jpg](45-phone1-picker-932.jpg) | | |
| ![46-phone1-dpad-only-932.jpg](46-phone1-dpad-only-932.jpg) | | |
| ![47-phone1-text-only-932.jpg](47-phone1-text-only-932.jpg) | | |
| ![48-phone1-cards-932.jpg](48-phone1-cards-932.jpg) | | |
| ![49-phone1-hidden-cards-932.jpg](49-phone1-hidden-cards-932.jpg) | | |
| ![50-phone1-readonly-hidden-cards-932.jpg](50-phone1-readonly-hidden-cards-932.jpg) | | |
| ![51-phone1-long-answer-932.jpg](51-phone1-long-answer-932.jpg) | | |
| ![52-phone1-shoulders-932.jpg](52-phone1-shoulders-932.jpg) | | |
| ![53-phone1-disabled-options-932.jpg](53-phone1-disabled-options-932.jpg) | | |
| ![54-phone1-disabled-faces-932.jpg](54-phone1-disabled-faces-932.jpg) | | |
| ![55-phone1-every-932.jpg](55-phone1-every-932.jpg) | | |
| ![56-phone1-removed-mid-hold.jpg](56-phone1-removed-mid-hold.jpg) | | |
| ![57-phone1-disabled-face-feedback.jpg](57-phone1-disabled-face-feedback.jpg) | | |
| ![84-phone1-reduced-motion-watch.jpg](84-phone1-reduced-motion-watch.jpg) | | |
| ![85-phone1-reduced-motion.jpg](85-phone1-reduced-motion.jpg) | | |
| ![86-host-failure.png](86-host-failure.png) | | |
| ![87-phone1-failure.png](87-phone1-failure.png) | | |

## Strips

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![70-strip-answer-transition.jpg](70-strip-answer-transition.jpg) | | |
| ![83-strip-answer-return.jpg](83-strip-answer-return.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |

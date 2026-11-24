# K-06-motion-parts UAT evidence

Status: **failed**

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs K-06-motion-parts --phones 1 --timeout-min 30 --max-mb 64 --out batch6-1p-1124`
Commit: `a1b3cac3202f73bd588dd39b99bad727e67609d8`
Viewports: 

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 922.2 | completed |
| Open TV picker | 140.4 | completed |
| TV expands game | 218.4 | completed |
| Focus ○ Start | 168.8 | completed |
| Start selected game | 174.3 | completed |
| CTRL-003 CTRL-007 wok-refuse 844x390 | 20000.0 | failed |
| Create room through host page | 865.9 | completed |
| Open TV picker | 144.7 | completed |
| TV expands game | 333.4 | completed |
| Focus ○ Start | 263.3 | completed |
| Start selected game | 223.1 | completed |
| CTRL-003 CTRL-007 tilt-refuse 844x390 | 18797.3 | failed |
| Create room through host page | 849.7 | completed |
| Open TV picker | 144.5 | completed |
| TV expands game | 301.4 | completed |
| Focus ○ Start | 199.9 | completed |
| Start selected game | 213.5 | completed |
| CTRL-003 CTRL-007 tilt-enable 844x390 | 19221.0 | failed |
| Create room through host page | 894.0 | completed |
| Open TV picker | 151.8 | completed |
| TV expands game | 303.5 | completed |
| Focus ○ Start | 270.7 | completed |
| Start selected game | 222.2 | completed |
| CTRL-003 CTRL-007 shake-enable 844x390 | 19305.2 | failed |
| Create room through host page | 912.3 | completed |
| Open TV picker | 150.5 | completed |
| TV expands game | 324.9 | completed |
| Focus ○ Start | 214.5 | completed |
| Start selected game | 163.4 | completed |
| CTRL-003 CTRL-007 wok-enable 844x390 | 19503.4 | failed |
| Create room through host page | 890.1 | completed |
| Open TV picker | 148.3 | completed |
| TV expands game | 325.8 | completed |
| Focus ○ Start | 258.2 | completed |
| Start selected game | 220.3 | completed |
| CTRL-003 CTRL-007 swipe 844x390 | 19518.1 | failed |
| Create room through host page | 905.6 | completed |
| Open TV picker | 152.7 | completed |
| TV expands game | 334.4 | completed |
| Focus ○ Start | 260.0 | completed |
| Start selected game | 208.7 | completed |
| CTRL-003 CTRL-007 portrait 390x844 | 19534.2 | failed |
| Fatal / aborted: AggregateError: UAT recorded 7 deferred failure(s):<br>CTRL-003 CTRL-007 wok-refuse 844x390: locator.click: Timeout 15000ms exceeded.<br>Call log:<br>[2m  - waiting for locator('.ka-layout-engine:not(.ka-layout-ghost) [data-part="circle"] button')[22m<br>[2m    - locator resolved to <button type="button" aria-label="Act" data-held="false" data-state="plain" data-focus="false" data-target="circle" data-control="circle" aria-disabled="false" class="ka-layout-target ka-kit-circle ka-layout-face">…</button>[22m<br>[2m  - attempting click action[22m<br>[2m    2 × waiting for element to be visible, enabled and stable[22m<br>[2m      - element is not visible[22m<br>[2m    - retrying click action[22m<br>[2m    - waiting 20ms[22m<br>[2m    2 × waiting for element to be visible, enabled and stable[22m<br>[2m      - element is not visible[22m<br>[2m    - retrying click action[22m<br>[2m      - waiting 100ms[22m<br>[2m    29 × waiting for element to be visible, enabled and stable[22m<br>[2m       - element is not visible[22m<br>[2m     - retrying click action[22m<br>[2m       - waiting 500ms[22m<br><br>    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:49:21)<br>    at async deadline (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)<br>    at async Harness.step (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)<br>    at async motionParts (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:17:5)<br>    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)<br>    at async Module.run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)<br>    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8<br>CTRL-003 CTRL-007 tilt-refuse 844x390: locator.click: Timeout 15000ms exceeded.<br>Call log:<br>[2m  - waiting for locator('.ka-layout-engine:not(.ka-layout-ghost) [data-part="circle"] button')[22m<br>[2m    - locator resolved to <button type="button" aria-label="Act" data-held="false" data-state="plain" data-focus="false" data-target="circle" data-control="circle" aria-disabled="false" class="ka-layout-target ka-kit-circle ka-layout-face">…</button>[22m<br>[2m  - attempting click action[22m<br>[2m    2 × waiting for element to be visible, enabled and stable[22m<br>[2m      - element is not visible[22m<br>[2m    - retrying click action[22m<br>[2m    - waiting 20ms[22m<br>[2m    2 × waiting for element to be visible, enabled and stable[22m<br>[2m      - element is not visible[22m<br>[2m    - retrying click action[22m<br>[2m      - waiting 100ms[22m<br>[2m    29 × waiting for element to be visible, enabled and stable[22m<br>[2m       - element is not visible[22m<br>[2m     - retrying click action[22m<br>[2m       - waiting 500ms[22m<br><br>    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:49:21)<br>    at async deadline (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)<br>    at async Harness.step (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)<br>    at async motionParts (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:17:5)<br>    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)<br>    at async Module.run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)<br>    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8<br>CTRL-003 CTRL-007 tilt-enable 844x390: locator.click: Timeout 15000ms exceeded.<br>Call log:<br>[2m  - waiting for locator('.ka-layout-engine:not(.ka-layout-ghost) [data-part="circle"] button')[22m<br>[2m    - locator resolved to <button type="button" aria-label="Act" data-held="false" data-state="plain" data-focus="false" data-target="circle" data-control="circle" aria-disabled="false" class="ka-layout-target ka-kit-circle ka-layout-face">…</button>[22m<br>[2m  - attempting click action[22m<br>[2m    2 × waiting for element to be visible, enabled and stable[22m<br>[2m      - element is not visible[22m<br>[2m    - retrying click action[22m<br>[2m    - waiting 20ms[22m<br>[2m    2 × waiting for element to be visible, enabled and stable[22m<br>[2m      - element is not visible[22m<br>[2m    - retrying click action[22m<br>[2m      - waiting 100ms[22m<br>[2m    29 × waiting for element to be visible, enabled and stable[22m<br>[2m       - element is not visible[22m<br>[2m     - retrying click action[22m<br>[2m       - waiting 500ms[22m<br><br>    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:49:21)<br>    at async deadline (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)<br>    at async Harness.step (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)<br>    at async motionParts (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:17:5)<br>    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)<br>    at async Module.run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)<br>    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8<br>CTRL-003 CTRL-007 shake-enable 844x390: locator.click: Timeout 15000ms exceeded.<br>Call log:<br>[2m  - waiting for locator('.ka-layout-engine:not(.ka-layout-ghost) [data-part="circle"] button')[22m<br>[2m    - locator resolved to <button type="button" aria-label="Act" data-held="false" data-state="plain" data-focus="false" data-target="circle" data-control="circle" aria-disabled="false" class="ka-layout-target ka-kit-circle ka-layout-face">…</button>[22m<br>[2m  - attempting click action[22m<br>[2m    2 × waiting for element to be visible, enabled and stable[22m<br>[2m      - element is not visible[22m<br>[2m    - retrying click action[22m<br>[2m    - waiting 20ms[22m<br>[2m    2 × waiting for element to be visible, enabled and stable[22m<br>[2m      - element is not visible[22m<br>[2m    - retrying click action[22m<br>[2m      - waiting 100ms[22m<br>[2m    29 × waiting for element to be visible, enabled and stable[22m<br>[2m       - element is not visible[22m<br>[2m     - retrying click action[22m<br>[2m       - waiting 500ms[22m<br><br>    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:49:21)<br>    at async deadline (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)<br>    at async Harness.step (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)<br>    at async motionParts (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:17:5)<br>    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)<br>    at async Module.run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)<br>    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8<br>CTRL-003 CTRL-007 wok-enable 844x390: locator.click: Timeout 15000ms exceeded.<br>Call log:<br>[2m  - waiting for locator('.ka-layout-engine:not(.ka-layout-ghost) [data-part="circle"] button')[22m<br>[2m    - locator resolved to <button type="button" aria-label="Act" data-held="false" data-state="plain" data-focus="false" data-target="circle" data-control="circle" aria-disabled="false" class="ka-layout-target ka-kit-circle ka-layout-face">…</button>[22m<br>[2m  - attempting click action[22m<br>[2m    2 × waiting for element to be visible, enabled and stable[22m<br>[2m      - element is not visible[22m<br>[2m    - retrying click action[22m<br>[2m    - waiting 20ms[22m<br>[2m    2 × waiting for element to be visible, enabled and stable[22m<br>[2m      - element is not visible[22m<br>[2m    - retrying click action[22m<br>[2m      - waiting 100ms[22m<br>[2m    28 × waiting for element to be visible, enabled and stable[22m<br>[2m       - element is not visible[22m<br>[2m     - retrying click action[22m<br>[2m       - waiting 500ms[22m<br><br>    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:49:21)<br>    at async deadline (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)<br>    at async Harness.step (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)<br>    at async motionParts (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:17:5)<br>    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)<br>    at async Module.run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)<br>    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8<br>CTRL-003 CTRL-007 swipe 844x390: locator.click: Timeout 15000ms exceeded.<br>Call log:<br>[2m  - waiting for locator('.ka-layout-engine:not(.ka-layout-ghost) [data-part="circle"] button')[22m<br>[2m    - locator resolved to <button type="button" aria-label="Act" data-held="false" data-state="plain" data-focus="false" data-target="circle" data-control="circle" aria-disabled="false" class="ka-layout-target ka-kit-circle ka-layout-face">…</button>[22m<br>[2m  - attempting click action[22m<br>[2m    2 × waiting for element to be visible, enabled and stable[22m<br>[2m      - element is not visible[22m<br>[2m    - retrying click action[22m<br>[2m    - waiting 20ms[22m<br>[2m    2 × waiting for element to be visible, enabled and stable[22m<br>[2m      - element is not visible[22m<br>[2m    - retrying click action[22m<br>[2m      - waiting 100ms[22m<br>[2m    29 × waiting for element to be visible, enabled and stable[22m<br>[2m       - element is not visible[22m<br>[2m     - retrying click action[22m<br>[2m       - waiting 500ms[22m<br><br>    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:49:21)<br>    at async deadline (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)<br>    at async Harness.step (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)<br>    at async motionParts (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:17:5)<br>    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)<br>    at async Module.run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)<br>    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8<br>CTRL-003 CTRL-007 portrait 390x844: locator.click: Timeout 15000ms exceeded.<br>Call log:<br>[2m  - waiting for locator('.ka-layout-engine:not(.ka-layout-ghost) [data-part="circle"] button')[22m<br>[2m    - locator resolved to <button type="button" aria-label="Act" data-held="false" data-state="plain" data-focus="false" data-target="circle" data-control="circle" aria-disabled="false" class="ka-layout-target ka-kit-circle ka-layout-face">…</button>[22m<br>[2m  - attempting click action[22m<br>[2m    2 × waiting for element to be visible, enabled and stable[22m<br>[2m      - element is not visible[22m<br>[2m    - retrying click action[22m<br>[2m    - waiting 20ms[22m<br>[2m    2 × waiting for element to be visible, enabled and stable[22m<br>[2m      - element is not visible[22m<br>[2m    - retrying click action[22m<br>[2m      - waiting 100ms[22m<br>[2m    28 × waiting for element to be visible, enabled and stable[22m<br>[2m       - element is not visible[22m<br>[2m     - retrying click action[22m<br>[2m       - waiting 500ms[22m<br>[2m    - waiting for element to be visible, enabled and stable[22m<br><br>    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:49:21)<br>    at async deadline (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)<br>    at async Harness.step (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)<br>    at async motionParts (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:17:5)<br>    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)<br>    at async Module.run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)<br>    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8<br>    at Harness.assertNoUnexpectedErrors (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:449:32)<br>    at work (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:73)<br>    at async Module.run (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)<br>    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8 | 0.0 | failed |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- Open TV picker: Open TV picker presses: 1
- TV expands game: TV expands game presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- CTRL-003 CTRL-007 wok-refuse 844x390: newRoom load event ms (bound 15000): 465.68791699999997 — retried
- Open TV picker: Open TV picker presses: 1
- TV expands game: TV expands game presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- CTRL-003 CTRL-007 tilt-refuse 844x390: newRoom load event ms (bound 15000): 108.9275830000006 — retried
- Open TV picker: Open TV picker presses: 1
- TV expands game: TV expands game presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- CTRL-003 CTRL-007 tilt-enable 844x390: newRoom load event ms (bound 15000): 165.8923749999958 — retried
- Open TV picker: Open TV picker presses: 1
- TV expands game: TV expands game presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- CTRL-003 CTRL-007 shake-enable 844x390: newRoom load event ms (bound 15000): 170.96625000000495 — retried
- Open TV picker: Open TV picker presses: 1
- TV expands game: TV expands game presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- CTRL-003 CTRL-007 wok-enable 844x390: newRoom load event ms (bound 15000): 212.27454100000614 — retried
- Open TV picker: Open TV picker presses: 1
- TV expands game: TV expands game presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- CTRL-003 CTRL-007 swipe 844x390: newRoom load event ms (bound 15000): 234.65124999999534 — retried
- Open TV picker: Open TV picker presses: 1
- TV expands game: TV expands game presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- CTRL-003 CTRL-007 portrait 390x844: newRoom load event ms (bound 15000): 340.0497910000122 — retried

Soft check failures:
None

Independent step failures:
- CTRL-003 CTRL-007 wok-refuse 844x390: locator.click: Timeout 15000ms exceeded.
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
[2m    29 × waiting for element to be visible, enabled and stable[22m
[2m       - element is not visible[22m
[2m     - retrying click action[22m
[2m       - waiting 500ms[22m

    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:49:21)
    at async deadline (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)
    at async Harness.step (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)
    at async motionParts (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:17:5)
    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)
    at async Module.run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8
- CTRL-003 CTRL-007 tilt-refuse 844x390: locator.click: Timeout 15000ms exceeded.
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
[2m    29 × waiting for element to be visible, enabled and stable[22m
[2m       - element is not visible[22m
[2m     - retrying click action[22m
[2m       - waiting 500ms[22m

    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:49:21)
    at async deadline (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)
    at async Harness.step (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)
    at async motionParts (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:17:5)
    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)
    at async Module.run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8
- CTRL-003 CTRL-007 tilt-enable 844x390: locator.click: Timeout 15000ms exceeded.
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
[2m    29 × waiting for element to be visible, enabled and stable[22m
[2m       - element is not visible[22m
[2m     - retrying click action[22m
[2m       - waiting 500ms[22m

    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:49:21)
    at async deadline (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)
    at async Harness.step (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)
    at async motionParts (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:17:5)
    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)
    at async Module.run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8
- CTRL-003 CTRL-007 shake-enable 844x390: locator.click: Timeout 15000ms exceeded.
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
[2m    29 × waiting for element to be visible, enabled and stable[22m
[2m       - element is not visible[22m
[2m     - retrying click action[22m
[2m       - waiting 500ms[22m

    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:49:21)
    at async deadline (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)
    at async Harness.step (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)
    at async motionParts (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:17:5)
    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)
    at async Module.run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8
- CTRL-003 CTRL-007 wok-enable 844x390: locator.click: Timeout 15000ms exceeded.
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

    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:49:21)
    at async deadline (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)
    at async Harness.step (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)
    at async motionParts (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:17:5)
    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)
    at async Module.run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8
- CTRL-003 CTRL-007 swipe 844x390: locator.click: Timeout 15000ms exceeded.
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
[2m    29 × waiting for element to be visible, enabled and stable[22m
[2m       - element is not visible[22m
[2m     - retrying click action[22m
[2m       - waiting 500ms[22m

    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:49:21)
    at async deadline (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)
    at async Harness.step (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)
    at async motionParts (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:17:5)
    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)
    at async Module.run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8
- CTRL-003 CTRL-007 portrait 390x844: locator.click: Timeout 15000ms exceeded.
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
[2m    - waiting for element to be visible, enabled and stable[22m

    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:49:21)
    at async deadline (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)
    at async Harness.step (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)
    at async motionParts (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:17:5)
    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)
    at async Module.run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8
- Fatal / aborted: AggregateError: UAT recorded 7 deferred failure(s):
CTRL-003 CTRL-007 wok-refuse 844x390: locator.click: Timeout 15000ms exceeded.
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
[2m    29 × waiting for element to be visible, enabled and stable[22m
[2m       - element is not visible[22m
[2m     - retrying click action[22m
[2m       - waiting 500ms[22m

    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:49:21)
    at async deadline (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)
    at async Harness.step (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)
    at async motionParts (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:17:5)
    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)
    at async Module.run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8
CTRL-003 CTRL-007 tilt-refuse 844x390: locator.click: Timeout 15000ms exceeded.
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
[2m    29 × waiting for element to be visible, enabled and stable[22m
[2m       - element is not visible[22m
[2m     - retrying click action[22m
[2m       - waiting 500ms[22m

    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:49:21)
    at async deadline (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)
    at async Harness.step (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)
    at async motionParts (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:17:5)
    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)
    at async Module.run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8
CTRL-003 CTRL-007 tilt-enable 844x390: locator.click: Timeout 15000ms exceeded.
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
[2m    29 × waiting for element to be visible, enabled and stable[22m
[2m       - element is not visible[22m
[2m     - retrying click action[22m
[2m       - waiting 500ms[22m

    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:49:21)
    at async deadline (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)
    at async Harness.step (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)
    at async motionParts (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:17:5)
    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)
    at async Module.run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8
CTRL-003 CTRL-007 shake-enable 844x390: locator.click: Timeout 15000ms exceeded.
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
[2m    29 × waiting for element to be visible, enabled and stable[22m
[2m       - element is not visible[22m
[2m     - retrying click action[22m
[2m       - waiting 500ms[22m

    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:49:21)
    at async deadline (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)
    at async Harness.step (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)
    at async motionParts (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:17:5)
    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)
    at async Module.run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8
CTRL-003 CTRL-007 wok-enable 844x390: locator.click: Timeout 15000ms exceeded.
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

    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:49:21)
    at async deadline (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)
    at async Harness.step (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)
    at async motionParts (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:17:5)
    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)
    at async Module.run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8
CTRL-003 CTRL-007 swipe 844x390: locator.click: Timeout 15000ms exceeded.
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
[2m    29 × waiting for element to be visible, enabled and stable[22m
[2m       - element is not visible[22m
[2m     - retrying click action[22m
[2m       - waiting 500ms[22m

    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:49:21)
    at async deadline (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)
    at async Harness.step (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)
    at async motionParts (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:17:5)
    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)
    at async Module.run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8
CTRL-003 CTRL-007 portrait 390x844: locator.click: Timeout 15000ms exceeded.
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
[2m    - waiting for element to be visible, enabled and stable[22m

    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:49:21)
    at async deadline (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)
    at async Harness.step (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)
    at async motionParts (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:17:5)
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
| ![02-phone1-failure.png](02-phone1-failure.png) | | |
| ![01-host-failure.png](01-host-failure.png) | | |
| ![04-phone1-failure.png](04-phone1-failure.png) | | |
| ![03-host-failure.png](03-host-failure.png) | | |
| ![06-phone1-failure.png](06-phone1-failure.png) | | |
| ![05-host-failure.png](05-host-failure.png) | | |
| ![08-phone1-failure.png](08-phone1-failure.png) | | |
| ![07-host-failure.png](07-host-failure.png) | | |
| ![10-phone1-failure.png](10-phone1-failure.png) | | |
| ![09-host-failure.png](09-host-failure.png) | | |
| ![12-phone1-failure.png](12-phone1-failure.png) | | |
| ![11-host-failure.png](11-host-failure.png) | | |
| ![14-phone1-failure.png](14-phone1-failure.png) | | |
| ![13-host-failure.png](13-host-failure.png) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |

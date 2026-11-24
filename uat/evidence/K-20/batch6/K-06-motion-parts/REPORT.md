# K-06-motion-parts UAT evidence

Status: **failed**

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs K-06-motion-parts --phones 1 --timeout-min 30 --max-mb 64 --out batch6-1p-1124`
Commit: `cead23509aa17965f8ef2da507410ec56e527405`
Viewports: 

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 966.1 | completed |
| CTRL-003 CTRL-007 wok-refuse 844x390 | 16757.5 | failed |
| Create room through host page | 860.2 | completed |
| CTRL-003 CTRL-007 tilt-refuse 844x390 | 16129.6 | failed |
| Create room through host page | 892.3 | completed |
| CTRL-003 CTRL-007 tilt-enable 844x390 | 16138.1 | failed |
| Create room through host page | 834.3 | completed |
| CTRL-003 CTRL-007 shake-enable 844x390 | 16058.8 | failed |
| Create room through host page | 836.5 | completed |
| CTRL-003 CTRL-007 wok-enable 844x390 | 16063.7 | failed |
| Create room through host page | 872.2 | completed |
| CTRL-003 CTRL-007 swipe 844x390 | 16155.9 | failed |
| Create room through host page | 846.5 | completed |
| CTRL-003 CTRL-007 portrait 390x844 | 16193.1 | failed |
| Fatal / aborted: AggregateError: UAT recorded 7 deferred failure(s):<br>CTRL-003 CTRL-007 wok-refuse 844x390: locator.waitFor: Timeout 15000ms exceeded.<br>Call log:<br>[2m  - waiting for locator('.phone-lobby[data-seated="true"], .phone-game-page').first() to be visible[22m<br><br>    at Harness.waitSeated (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:334:86)<br>    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:20:121)<br>    at async deadline (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)<br>    at async Harness.step (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)<br>    at async motionParts (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:17:5)<br>    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)<br>    at async Module.run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)<br>    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8<br>CTRL-003 CTRL-007 tilt-refuse 844x390: locator.waitFor: Timeout 15000ms exceeded.<br>Call log:<br>[2m  - waiting for locator('.phone-lobby[data-seated="true"], .phone-game-page').first() to be visible[22m<br><br>    at Harness.waitSeated (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:334:86)<br>    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:20:121)<br>    at async deadline (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)<br>    at async Harness.step (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)<br>    at async motionParts (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:17:5)<br>    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)<br>    at async Module.run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)<br>    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8<br>CTRL-003 CTRL-007 tilt-enable 844x390: locator.waitFor: Timeout 15000ms exceeded.<br>Call log:<br>[2m  - waiting for locator('.phone-lobby[data-seated="true"], .phone-game-page').first() to be visible[22m<br><br>    at Harness.waitSeated (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:334:86)<br>    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:20:121)<br>    at async deadline (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)<br>    at async Harness.step (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)<br>    at async motionParts (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:17:5)<br>    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)<br>    at async Module.run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)<br>    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8<br>CTRL-003 CTRL-007 shake-enable 844x390: locator.waitFor: Timeout 15000ms exceeded.<br>Call log:<br>[2m  - waiting for locator('.phone-lobby[data-seated="true"], .phone-game-page').first() to be visible[22m<br><br>    at Harness.waitSeated (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:334:86)<br>    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:20:121)<br>    at async deadline (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)<br>    at async Harness.step (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)<br>    at async motionParts (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:17:5)<br>    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)<br>    at async Module.run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)<br>    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8<br>CTRL-003 CTRL-007 wok-enable 844x390: locator.waitFor: Timeout 15000ms exceeded.<br>Call log:<br>[2m  - waiting for locator('.phone-lobby[data-seated="true"], .phone-game-page').first() to be visible[22m<br><br>    at Harness.waitSeated (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:334:86)<br>    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:20:121)<br>    at async deadline (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)<br>    at async Harness.step (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)<br>    at async motionParts (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:17:5)<br>    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)<br>    at async Module.run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)<br>    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8<br>CTRL-003 CTRL-007 swipe 844x390: locator.waitFor: Timeout 15000ms exceeded.<br>Call log:<br>[2m  - waiting for locator('.phone-lobby[data-seated="true"], .phone-game-page').first() to be visible[22m<br><br>    at Harness.waitSeated (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:334:86)<br>    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:20:121)<br>    at async deadline (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)<br>    at async Harness.step (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)<br>    at async motionParts (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:17:5)<br>    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)<br>    at async Module.run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)<br>    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8<br>CTRL-003 CTRL-007 portrait 390x844: locator.waitFor: Timeout 15000ms exceeded.<br>Call log:<br>[2m  - waiting for locator('.phone-lobby[data-seated="true"], .phone-game-page').first() to be visible[22m<br><br>    at Harness.waitSeated (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:334:86)<br>    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:20:121)<br>    at async deadline (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)<br>    at async Harness.step (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)<br>    at async motionParts (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:17:5)<br>    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)<br>    at async Module.run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)<br>    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8<br>    at Harness.assertNoUnexpectedErrors (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:449:32)<br>    at work (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:73)<br>    at async Module.run (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)<br>    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8 | 0.0 | failed |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- CTRL-003 CTRL-007 wok-refuse 844x390: newRoom load event ms (bound 15000): 385.4226669999998 — retried
- CTRL-003 CTRL-007 tilt-refuse 844x390: newRoom load event ms (bound 15000): 62.81212500000038 — retried
- CTRL-003 CTRL-007 tilt-enable 844x390: newRoom load event ms (bound 15000): 64.29379199999676 — retried
- CTRL-003 CTRL-007 shake-enable 844x390: newRoom load event ms (bound 15000): 54.90924999999697 — retried
- CTRL-003 CTRL-007 wok-enable 844x390: newRoom load event ms (bound 15000): 61.51400000001013 — retried
- CTRL-003 CTRL-007 swipe 844x390: newRoom load event ms (bound 15000): 89.34387500000594 — retried
- CTRL-003 CTRL-007 portrait 390x844: newRoom load event ms (bound 15000): 111.72758299999987 — retried

Soft check failures:
None

Independent step failures:
- CTRL-003 CTRL-007 wok-refuse 844x390: locator.waitFor: Timeout 15000ms exceeded.
Call log:
[2m  - waiting for locator('.phone-lobby[data-seated="true"], .phone-game-page').first() to be visible[22m

    at Harness.waitSeated (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:334:86)
    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:20:121)
    at async deadline (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)
    at async Harness.step (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)
    at async motionParts (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:17:5)
    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)
    at async Module.run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8
- CTRL-003 CTRL-007 tilt-refuse 844x390: locator.waitFor: Timeout 15000ms exceeded.
Call log:
[2m  - waiting for locator('.phone-lobby[data-seated="true"], .phone-game-page').first() to be visible[22m

    at Harness.waitSeated (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:334:86)
    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:20:121)
    at async deadline (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)
    at async Harness.step (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)
    at async motionParts (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:17:5)
    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)
    at async Module.run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8
- CTRL-003 CTRL-007 tilt-enable 844x390: locator.waitFor: Timeout 15000ms exceeded.
Call log:
[2m  - waiting for locator('.phone-lobby[data-seated="true"], .phone-game-page').first() to be visible[22m

    at Harness.waitSeated (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:334:86)
    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:20:121)
    at async deadline (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)
    at async Harness.step (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)
    at async motionParts (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:17:5)
    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)
    at async Module.run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8
- CTRL-003 CTRL-007 shake-enable 844x390: locator.waitFor: Timeout 15000ms exceeded.
Call log:
[2m  - waiting for locator('.phone-lobby[data-seated="true"], .phone-game-page').first() to be visible[22m

    at Harness.waitSeated (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:334:86)
    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:20:121)
    at async deadline (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)
    at async Harness.step (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)
    at async motionParts (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:17:5)
    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)
    at async Module.run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8
- CTRL-003 CTRL-007 wok-enable 844x390: locator.waitFor: Timeout 15000ms exceeded.
Call log:
[2m  - waiting for locator('.phone-lobby[data-seated="true"], .phone-game-page').first() to be visible[22m

    at Harness.waitSeated (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:334:86)
    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:20:121)
    at async deadline (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)
    at async Harness.step (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)
    at async motionParts (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:17:5)
    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)
    at async Module.run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8
- CTRL-003 CTRL-007 swipe 844x390: locator.waitFor: Timeout 15000ms exceeded.
Call log:
[2m  - waiting for locator('.phone-lobby[data-seated="true"], .phone-game-page').first() to be visible[22m

    at Harness.waitSeated (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:334:86)
    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:20:121)
    at async deadline (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)
    at async Harness.step (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)
    at async motionParts (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:17:5)
    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)
    at async Module.run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8
- CTRL-003 CTRL-007 portrait 390x844: locator.waitFor: Timeout 15000ms exceeded.
Call log:
[2m  - waiting for locator('.phone-lobby[data-seated="true"], .phone-game-page').first() to be visible[22m

    at Harness.waitSeated (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:334:86)
    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:20:121)
    at async deadline (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)
    at async Harness.step (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)
    at async motionParts (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:17:5)
    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)
    at async Module.run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8
- Fatal / aborted: AggregateError: UAT recorded 7 deferred failure(s):
CTRL-003 CTRL-007 wok-refuse 844x390: locator.waitFor: Timeout 15000ms exceeded.
Call log:
[2m  - waiting for locator('.phone-lobby[data-seated="true"], .phone-game-page').first() to be visible[22m

    at Harness.waitSeated (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:334:86)
    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:20:121)
    at async deadline (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)
    at async Harness.step (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)
    at async motionParts (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:17:5)
    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)
    at async Module.run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8
CTRL-003 CTRL-007 tilt-refuse 844x390: locator.waitFor: Timeout 15000ms exceeded.
Call log:
[2m  - waiting for locator('.phone-lobby[data-seated="true"], .phone-game-page').first() to be visible[22m

    at Harness.waitSeated (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:334:86)
    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:20:121)
    at async deadline (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)
    at async Harness.step (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)
    at async motionParts (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:17:5)
    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)
    at async Module.run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8
CTRL-003 CTRL-007 tilt-enable 844x390: locator.waitFor: Timeout 15000ms exceeded.
Call log:
[2m  - waiting for locator('.phone-lobby[data-seated="true"], .phone-game-page').first() to be visible[22m

    at Harness.waitSeated (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:334:86)
    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:20:121)
    at async deadline (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)
    at async Harness.step (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)
    at async motionParts (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:17:5)
    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)
    at async Module.run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8
CTRL-003 CTRL-007 shake-enable 844x390: locator.waitFor: Timeout 15000ms exceeded.
Call log:
[2m  - waiting for locator('.phone-lobby[data-seated="true"], .phone-game-page').first() to be visible[22m

    at Harness.waitSeated (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:334:86)
    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:20:121)
    at async deadline (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)
    at async Harness.step (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)
    at async motionParts (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:17:5)
    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)
    at async Module.run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8
CTRL-003 CTRL-007 wok-enable 844x390: locator.waitFor: Timeout 15000ms exceeded.
Call log:
[2m  - waiting for locator('.phone-lobby[data-seated="true"], .phone-game-page').first() to be visible[22m

    at Harness.waitSeated (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:334:86)
    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:20:121)
    at async deadline (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)
    at async Harness.step (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)
    at async motionParts (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:17:5)
    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)
    at async Module.run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8
CTRL-003 CTRL-007 swipe 844x390: locator.waitFor: Timeout 15000ms exceeded.
Call log:
[2m  - waiting for locator('.phone-lobby[data-seated="true"], .phone-game-page').first() to be visible[22m

    at Harness.waitSeated (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:334:86)
    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:20:121)
    at async deadline (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)
    at async Harness.step (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)
    at async motionParts (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:17:5)
    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)
    at async Module.run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8
CTRL-003 CTRL-007 portrait 390x844: locator.waitFor: Timeout 15000ms exceeded.
Call log:
[2m  - waiting for locator('.phone-lobby[data-seated="true"], .phone-game-page').first() to be visible[22m

    at Harness.waitSeated (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:334:86)
    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-06-motion-parts.mjs:20:121)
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
| ![01-host-failure.png](01-host-failure.png) | | |
| ![02-phone1-failure.png](02-phone1-failure.png) | | |
| ![03-host-failure.png](03-host-failure.png) | | |
| ![04-phone1-failure.png](04-phone1-failure.png) | | |
| ![05-host-failure.png](05-host-failure.png) | | |
| ![06-phone1-failure.png](06-phone1-failure.png) | | |
| ![07-host-failure.png](07-host-failure.png) | | |
| ![08-phone1-failure.png](08-phone1-failure.png) | | |
| ![09-host-failure.png](09-host-failure.png) | | |
| ![10-phone1-failure.png](10-phone1-failure.png) | | |
| ![11-host-failure.png](11-host-failure.png) | | |
| ![12-phone1-failure.png](12-phone1-failure.png) | | |
| ![13-host-failure.png](13-host-failure.png) | | |
| ![14-phone1-failure.png](14-phone1-failure.png) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |

# K-04-layout-engine UAT evidence

Status: **failed**

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs K-04-layout-engine --phones 1 --timeout-min 30 --max-mb 64 --out batch6-1p-1124`
Commit: `cead23509aa17965f8ef2da507410ec56e527405`
Viewports: 667×375, 844×390, 932×430

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 919.3 | completed |
| CTRL-005 console standard live layout | 16783.8 | failed |
| Create room through host page | 842.0 | completed |
| CTRL-005 tabao-rush standard live layout | 16030.7 | failed |
| Create room through host page | 851.1 | completed |
| CTRL-005 peek-poker standard live layout | 16104.7 | failed |
| Create room through host page | 854.8 | completed |
| CTRL-005 rabakz standard live layout | 16177.2 | failed |
| stick-faces-667x375 | 258.0 | completed |
| options-667x375 | 188.2 | completed |
| peek-pick-667x375 | 243.1 | completed |
| picker-667x375 | 189.6 | completed |
| dpad-only-667x375 | 170.5 | completed |
| text-only-667x375 | 223.0 | completed |
| cards-667x375 | 188.3 | completed |
| hidden-cards-667x375 | 189.3 | completed |
| readonly-hidden-cards-667x375 | 190.7 | completed |
| long-answer-667x375 | 306.2 | completed |
| shoulders-667x375 | 189.2 | completed |
| disabled-options-667x375 | 188.6 | completed |
| disabled-faces-667x375 | 205.8 | completed |
| every-667x375 | 339.8 | completed |
| stick-faces-844x390 | 230.2 | completed |
| options-844x390 | 191.9 | completed |
| peek-pick-844x390 | 209.2 | completed |
| picker-844x390 | 193.6 | completed |
| dpad-only-844x390 | 241.2 | completed |
| text-only-844x390 | 190.5 | completed |
| cards-844x390 | 225.5 | completed |
| hidden-cards-844x390 | 192.9 | completed |
| readonly-hidden-cards-844x390 | 225.6 | completed |
| long-answer-844x390 | 192.6 | completed |
| shoulders-844x390 | 190.9 | completed |
| disabled-options-844x390 | 194.6 | completed |
| disabled-faces-844x390 | 193.5 | completed |
| every-844x390 | 226.8 | completed |
| stick-faces-932x430 | 195.7 | completed |
| options-932x430 | 226.7 | completed |
| peek-pick-932x430 | 183.1 | completed |
| picker-932x430 | 193.2 | completed |
| dpad-only-932x430 | 227.4 | completed |
| text-only-932x430 | 226.6 | completed |
| cards-932x430 | 193.9 | completed |
| hidden-cards-932x430 | 196.9 | completed |
| readonly-hidden-cards-932x430 | 196.7 | completed |
| long-answer-932x430 | 195.0 | completed |
| shoulders-932x430 | 244.1 | completed |
| disabled-options-932x430 | 194.6 | completed |
| disabled-faces-932x430 | 242.2 | completed |
| every-932x430 | 229.7 | completed |
| held face emits press and release with revision | 127.0 | completed |
| stick vector and neutral carry revision | 30.2 | completed |
| removed held control releases at its original revision | 521.7 | completed |
| surviving disabled face retains press revision across layout change | 665.9 | completed |
| state-only grid update advances the wire revision | 128.7 | completed |
| grid index and Lock in id | 174.6 | completed |
| D-pad direction press and release | 159.5 | completed |
| card id and disabled card | 144.5 | completed |
| answer choice transitions to Watch the TV without a blank frame | 2746.3 | completed |
| reduced motion keeps state changes and omits transition animations | 311.6 | completed |
| Fatal / aborted: AggregateError: UAT recorded 4 deferred failure(s):<br>CTRL-005 console standard live layout: locator.waitFor: Timeout 15000ms exceeded.<br>Call log:<br>[2m  - waiting for locator('.phone-lobby[data-seated="true"], .phone-game-page').first() to be visible[22m<br><br>    at Harness.waitSeated (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:334:86)<br>    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-04-layout-engine.mjs:331:15)<br>    at async deadline (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)<br>    at async Harness.step (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)<br>    at async liveTargets (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-04-layout-engine.mjs:326:5)<br>    at async layoutEngine (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-04-layout-engine.mjs:13:3)<br>    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)<br>    at async Module.run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)<br>    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8<br>CTRL-005 tabao-rush standard live layout: locator.waitFor: Timeout 15000ms exceeded.<br>Call log:<br>[2m  - waiting for locator('.phone-lobby[data-seated="true"], .phone-game-page').first() to be visible[22m<br><br>    at Harness.waitSeated (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:334:86)<br>    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-04-layout-engine.mjs:331:15)<br>    at async deadline (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)<br>    at async Harness.step (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)<br>    at async liveTargets (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-04-layout-engine.mjs:326:5)<br>    at async layoutEngine (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-04-layout-engine.mjs:13:3)<br>    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)<br>    at async Module.run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)<br>    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8<br>CTRL-005 peek-poker standard live layout: locator.waitFor: Timeout 15000ms exceeded.<br>Call log:<br>[2m  - waiting for locator('.phone-lobby[data-seated="true"], .phone-game-page').first() to be visible[22m<br><br>    at Harness.waitSeated (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:334:86)<br>    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-04-layout-engine.mjs:331:15)<br>    at async deadline (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)<br>    at async Harness.step (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)<br>    at async liveTargets (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-04-layout-engine.mjs:326:5)<br>    at async layoutEngine (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-04-layout-engine.mjs:13:3)<br>    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)<br>    at async Module.run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)<br>    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8<br>CTRL-005 rabakz standard live layout: locator.waitFor: Timeout 15000ms exceeded.<br>Call log:<br>[2m  - waiting for locator('.phone-lobby[data-seated="true"], .phone-game-page').first() to be visible[22m<br><br>    at Harness.waitSeated (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:334:86)<br>    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-04-layout-engine.mjs:331:15)<br>    at async deadline (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)<br>    at async Harness.step (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)<br>    at async liveTargets (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-04-layout-engine.mjs:326:5)<br>    at async layoutEngine (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-04-layout-engine.mjs:13:3)<br>    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)<br>    at async Module.run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)<br>    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8<br>    at Harness.assertNoUnexpectedErrors (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:449:32)<br>    at work (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:73)<br>    at async Module.run (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)<br>    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8 | 0.0 | failed |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- CTRL-005 console standard live layout: newRoom load event ms (bound 15000): 558.0612079999999 — retried
- CTRL-005 tabao-rush standard live layout: newRoom load event ms (bound 15000): 50.91216599999825 — retried
- CTRL-005 peek-poker standard live layout: newRoom load event ms (bound 15000): 71.26533300000301 — retried
- CTRL-005 rabakz standard live layout: newRoom load event ms (bound 15000): 65.33645799999795 — retried

Soft check failures:
None

Independent step failures:
- CTRL-005 console standard live layout: locator.waitFor: Timeout 15000ms exceeded.
Call log:
[2m  - waiting for locator('.phone-lobby[data-seated="true"], .phone-game-page').first() to be visible[22m

    at Harness.waitSeated (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:334:86)
    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-04-layout-engine.mjs:331:15)
    at async deadline (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)
    at async Harness.step (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)
    at async liveTargets (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-04-layout-engine.mjs:326:5)
    at async layoutEngine (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-04-layout-engine.mjs:13:3)
    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)
    at async Module.run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8
- CTRL-005 tabao-rush standard live layout: locator.waitFor: Timeout 15000ms exceeded.
Call log:
[2m  - waiting for locator('.phone-lobby[data-seated="true"], .phone-game-page').first() to be visible[22m

    at Harness.waitSeated (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:334:86)
    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-04-layout-engine.mjs:331:15)
    at async deadline (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)
    at async Harness.step (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)
    at async liveTargets (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-04-layout-engine.mjs:326:5)
    at async layoutEngine (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-04-layout-engine.mjs:13:3)
    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)
    at async Module.run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8
- CTRL-005 peek-poker standard live layout: locator.waitFor: Timeout 15000ms exceeded.
Call log:
[2m  - waiting for locator('.phone-lobby[data-seated="true"], .phone-game-page').first() to be visible[22m

    at Harness.waitSeated (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:334:86)
    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-04-layout-engine.mjs:331:15)
    at async deadline (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)
    at async Harness.step (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)
    at async liveTargets (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-04-layout-engine.mjs:326:5)
    at async layoutEngine (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-04-layout-engine.mjs:13:3)
    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)
    at async Module.run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8
- CTRL-005 rabakz standard live layout: locator.waitFor: Timeout 15000ms exceeded.
Call log:
[2m  - waiting for locator('.phone-lobby[data-seated="true"], .phone-game-page').first() to be visible[22m

    at Harness.waitSeated (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:334:86)
    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-04-layout-engine.mjs:331:15)
    at async deadline (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)
    at async Harness.step (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)
    at async liveTargets (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-04-layout-engine.mjs:326:5)
    at async layoutEngine (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-04-layout-engine.mjs:13:3)
    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)
    at async Module.run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8
- Fatal / aborted: AggregateError: UAT recorded 4 deferred failure(s):
CTRL-005 console standard live layout: locator.waitFor: Timeout 15000ms exceeded.
Call log:
[2m  - waiting for locator('.phone-lobby[data-seated="true"], .phone-game-page').first() to be visible[22m

    at Harness.waitSeated (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:334:86)
    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-04-layout-engine.mjs:331:15)
    at async deadline (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)
    at async Harness.step (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)
    at async liveTargets (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-04-layout-engine.mjs:326:5)
    at async layoutEngine (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-04-layout-engine.mjs:13:3)
    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)
    at async Module.run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8
CTRL-005 tabao-rush standard live layout: locator.waitFor: Timeout 15000ms exceeded.
Call log:
[2m  - waiting for locator('.phone-lobby[data-seated="true"], .phone-game-page').first() to be visible[22m

    at Harness.waitSeated (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:334:86)
    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-04-layout-engine.mjs:331:15)
    at async deadline (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)
    at async Harness.step (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)
    at async liveTargets (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-04-layout-engine.mjs:326:5)
    at async layoutEngine (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-04-layout-engine.mjs:13:3)
    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)
    at async Module.run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8
CTRL-005 peek-poker standard live layout: locator.waitFor: Timeout 15000ms exceeded.
Call log:
[2m  - waiting for locator('.phone-lobby[data-seated="true"], .phone-game-page').first() to be visible[22m

    at Harness.waitSeated (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:334:86)
    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-04-layout-engine.mjs:331:15)
    at async deadline (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)
    at async Harness.step (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)
    at async liveTargets (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-04-layout-engine.mjs:326:5)
    at async layoutEngine (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-04-layout-engine.mjs:13:3)
    at async work (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:119:7)
    at async Module.run (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:129:5)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8
CTRL-005 rabakz standard live layout: locator.waitFor: Timeout 15000ms exceeded.
Call log:
[2m  - waiting for locator('.phone-lobby[data-seated="true"], .phone-game-page').first() to be visible[22m

    at Harness.waitSeated (/Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:334:86)
    at h.step.independent (/Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/K-04-layout-engine.mjs:331:15)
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
| ![01-host-failure.png](01-host-failure.png) | | |
| ![02-phone1-failure.png](02-phone1-failure.png) | | |
| ![03-host-failure.png](03-host-failure.png) | | |
| ![04-phone1-failure.png](04-phone1-failure.png) | | |
| ![05-host-failure.png](05-host-failure.png) | | |
| ![06-phone1-failure.png](06-phone1-failure.png) | | |
| ![07-host-failure.png](07-host-failure.png) | | |
| ![08-phone1-failure.png](08-phone1-failure.png) | | |
| ![09-phone1-stick-faces-667.jpg](09-phone1-stick-faces-667.jpg) | | |
| ![10-phone1-options-667.jpg](10-phone1-options-667.jpg) | | |
| ![11-phone1-peek-pick-667.jpg](11-phone1-peek-pick-667.jpg) | | |
| ![12-phone1-picker-667.jpg](12-phone1-picker-667.jpg) | | |
| ![13-phone1-dpad-only-667.jpg](13-phone1-dpad-only-667.jpg) | | |
| ![14-phone1-text-only-667.jpg](14-phone1-text-only-667.jpg) | | |
| ![15-phone1-cards-667.jpg](15-phone1-cards-667.jpg) | | |
| ![16-phone1-hidden-cards-667.jpg](16-phone1-hidden-cards-667.jpg) | | |
| ![17-phone1-readonly-hidden-cards-667.jpg](17-phone1-readonly-hidden-cards-667.jpg) | | |
| ![18-phone1-long-answer-667-label.jpg](18-phone1-long-answer-667-label.jpg) | | |
| ![19-phone1-long-answer-667.jpg](19-phone1-long-answer-667.jpg) | | |
| ![20-phone1-shoulders-667.jpg](20-phone1-shoulders-667.jpg) | | |
| ![21-phone1-disabled-options-667.jpg](21-phone1-disabled-options-667.jpg) | | |
| ![22-phone1-disabled-faces-667.jpg](22-phone1-disabled-faces-667.jpg) | | |
| ![23-phone1-every-667-motion-prompt.jpg](23-phone1-every-667-motion-prompt.jpg) | | |
| ![24-phone1-every-667.jpg](24-phone1-every-667.jpg) | | |
| ![25-phone1-stick-faces-844.jpg](25-phone1-stick-faces-844.jpg) | | |
| ![26-phone1-options-844.jpg](26-phone1-options-844.jpg) | | |
| ![27-phone1-peek-pick-844.jpg](27-phone1-peek-pick-844.jpg) | | |
| ![28-phone1-picker-844.jpg](28-phone1-picker-844.jpg) | | |
| ![29-phone1-dpad-only-844.jpg](29-phone1-dpad-only-844.jpg) | | |
| ![30-phone1-text-only-844.jpg](30-phone1-text-only-844.jpg) | | |
| ![31-phone1-cards-844.jpg](31-phone1-cards-844.jpg) | | |
| ![32-phone1-hidden-cards-844.jpg](32-phone1-hidden-cards-844.jpg) | | |
| ![33-phone1-readonly-hidden-cards-844.jpg](33-phone1-readonly-hidden-cards-844.jpg) | | |
| ![34-phone1-long-answer-844.jpg](34-phone1-long-answer-844.jpg) | | |
| ![35-phone1-shoulders-844.jpg](35-phone1-shoulders-844.jpg) | | |
| ![36-phone1-disabled-options-844.jpg](36-phone1-disabled-options-844.jpg) | | |
| ![37-phone1-disabled-faces-844.jpg](37-phone1-disabled-faces-844.jpg) | | |
| ![38-phone1-every-844.jpg](38-phone1-every-844.jpg) | | |
| ![39-phone1-stick-faces-932.jpg](39-phone1-stick-faces-932.jpg) | | |
| ![40-phone1-options-932.jpg](40-phone1-options-932.jpg) | | |
| ![41-phone1-peek-pick-932.jpg](41-phone1-peek-pick-932.jpg) | | |
| ![42-phone1-picker-932.jpg](42-phone1-picker-932.jpg) | | |
| ![43-phone1-dpad-only-932.jpg](43-phone1-dpad-only-932.jpg) | | |
| ![44-phone1-text-only-932.jpg](44-phone1-text-only-932.jpg) | | |
| ![45-phone1-cards-932.jpg](45-phone1-cards-932.jpg) | | |
| ![46-phone1-hidden-cards-932.jpg](46-phone1-hidden-cards-932.jpg) | | |
| ![47-phone1-readonly-hidden-cards-932.jpg](47-phone1-readonly-hidden-cards-932.jpg) | | |
| ![48-phone1-long-answer-932.jpg](48-phone1-long-answer-932.jpg) | | |
| ![49-phone1-shoulders-932.jpg](49-phone1-shoulders-932.jpg) | | |
| ![50-phone1-disabled-options-932.jpg](50-phone1-disabled-options-932.jpg) | | |
| ![51-phone1-disabled-faces-932.jpg](51-phone1-disabled-faces-932.jpg) | | |
| ![52-phone1-every-932.jpg](52-phone1-every-932.jpg) | | |
| ![53-phone1-removed-mid-hold.jpg](53-phone1-removed-mid-hold.jpg) | | |
| ![54-phone1-disabled-face-feedback.jpg](54-phone1-disabled-face-feedback.jpg) | | |
| ![81-phone1-reduced-motion-watch.jpg](81-phone1-reduced-motion-watch.jpg) | | |
| ![82-phone1-reduced-motion.jpg](82-phone1-reduced-motion.jpg) | | |
| ![83-host-failure.png](83-host-failure.png) | | |
| ![84-phone1-failure.png](84-phone1-failure.png) | | |

## Strips

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![67-strip-answer-transition.jpg](67-strip-answer-transition.jpg) | | |
| ![80-strip-answer-return.jpg](80-strip-answer-return.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |

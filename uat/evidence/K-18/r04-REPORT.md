# R-04-setup UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs R-04-setup --phones 8 --timeout-min 20 --max-mb 32 --out batch3-1124`
Commit: `d186d497d39551029fdccb0408f005fca7c6acff`
Viewports: 667×375, 844×390, 1920×1080, 1280×720

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 3440.4 | completed |
| Open TV picker | 180.7 | completed |
| TV game highlight moves | 226.2 | completed |
| TV game highlight moves | 279.7 | completed |
| TV expands game | 329.6 | completed |
| Open settings and mirror default values | 9334.1 | failed |
| Collapse TV settings | 318.6 | completed |
| TV game highlight moves | 209.0 | completed |
| TV expands game | 254.0 | completed |
| Collapse TV settings | 131.5 | completed |
| TV game highlight moves | 199.8 | completed |
| TV expands game | 201.2 | completed |
| Collapse TV settings | 148.6 | completed |
| TV game highlight moves | 215.1 | completed |
| TV game highlight moves | 173.0 | completed |
| TV expands game | 291.0 | completed |
| Other installed schemas need no console-specific code | 7376.5 | failed |
| Focus Categories | 248.6 | completed |
| Open category choices | 188.2 | completed |
| Open Around the world tab | 5.1 | completed |
| Open Singapore tab | 205.2 | completed |
| Open Around the world tab | 191.1 | completed |
| Open Around the world tab | 8.6 | completed |
| Move category focus | 192.0 | completed |
| Move category focus | 243.5 | completed |
| Move category focus | 199.0 | completed |
| Move category focus | 183.1 | completed |
| Move category focus | 209.3 | completed |
| Move category focus | 171.5 | completed |
| Move category focus | 187.6 | completed |
| Move category focus | 167.6 | completed |
| Move category focus | 163.8 | completed |
| Move category focus | 163.3 | completed |
| Open Singapore tab | 177.8 | completed |
| Move category focus | 163.4 | completed |
| Move category focus | 171.8 | completed |
| Move category focus | 159.5 | completed |
| Move category focus | 210.6 | completed |
| Move category focus | 181.0 | completed |
| Move category focus | 172.1 | completed |
| Move category focus | 175.7 | completed |
| Move category focus | 200.4 | completed |
| Move category focus | 211.6 | completed |
| Move category focus | 188.3 | completed |
| Move category focus | 249.5 | completed |
| TV category tick changes | 214.7 | completed |
| Close categories | 148.6 | completed |
| Reopen categories with reduced motion | 224.0 | completed |
| Open Around the world tab | 4.9 | completed |
| Move category focus | 212.1 | completed |
| Close reduced-motion categories | 131.2 | completed |
| Open TV categories | 146.8 | completed |
| Open Around the world tab | 4.8 | completed |
| Move category focus | 168.2 | completed |
| Move category focus | 161.5 | completed |
| Move category focus | 171.5 | completed |
| Move category focus | 174.2 | completed |
| Move category focus | 174.0 | completed |
| Move category focus | 176.0 | completed |
| Move category focus | 176.8 | completed |
| Move category focus | 221.7 | completed |
| Move category focus | 227.0 | completed |
| Move category focus | 197.5 | completed |
| Open Singapore tab | 187.9 | completed |
| Move category focus | 208.4 | completed |
| Move category focus | 170.4 | completed |
| Toggle Singapore · Food | 143.4 | completed |
| Move category focus | 167.3 | completed |
| Toggle Singapore · History | 156.7 | completed |
| Move category focus | 160.1 | completed |
| Toggle Singapore · Life | 134.8 | completed |
| Move category focus | 173.2 | completed |
| Toggle Singapore · Nature | 138.0 | completed |
| Move category focus | 205.1 | completed |
| Toggle Singapore · Places | 199.3 | completed |
| Close categories | 171.0 | completed |
| Expand categories in D-424 tabs and contain scrolling above Who’s in | 18908.3 | failed |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- Open TV picker: Open TV picker presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV expands game: TV expands game presses: 1
- Collapse TV settings: Collapse TV settings presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV expands game: TV expands game presses: 1
- Collapse TV settings: Collapse TV settings presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV expands game: TV expands game presses: 1
- Collapse TV settings: Collapse TV settings presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV expands game: TV expands game presses: 1
- Focus Categories: Focus Categories presses: 1
- Open category choices: Open category choices presses: 1
- Open Around the world tab: Open Around the world tab presses: 0 — no press needed, already in state
- Open Singapore tab: Open Singapore tab presses: 1
- Open Around the world tab: Open Around the world tab presses: 1
- Open Around the world tab: Open Around the world tab presses: 0 — no press needed, already in state
- Move category focus: Move category focus presses: 1
- Move category focus: Move category focus presses: 1
- Move category focus: Move category focus presses: 1
- Move category focus: Move category focus presses: 1
- Move category focus: Move category focus presses: 1
- Move category focus: Move category focus presses: 1
- Move category focus: Move category focus presses: 1
- Move category focus: Move category focus presses: 1
- Move category focus: Move category focus presses: 1
- Move category focus: Move category focus presses: 1
- Open Singapore tab: Open Singapore tab presses: 1
- Move category focus: Move category focus presses: 1
- Move category focus: Move category focus presses: 1
- Move category focus: Move category focus presses: 1
- Move category focus: Move category focus presses: 1
- Move category focus: Move category focus presses: 1
- Move category focus: Move category focus presses: 1
- Move category focus: Move category focus presses: 1
- Move category focus: Move category focus presses: 1
- Move category focus: Move category focus presses: 1
- Move category focus: Move category focus presses: 1
- Move category focus: Move category focus presses: 1
- TV category tick changes: TV category tick changes presses: 1
- Close categories: Close categories presses: 1
- Reopen categories with reduced motion: Reopen categories with reduced motion presses: 1
- Open Around the world tab: Open Around the world tab presses: 0 — no press needed, already in state
- Move category focus: Move category focus presses: 1
- Close reduced-motion categories: Close reduced-motion categories presses: 1
- Open TV categories: Open TV categories presses: 1
- Open Around the world tab: Open Around the world tab presses: 0 — no press needed, already in state
- Move category focus: Move category focus presses: 1
- Move category focus: Move category focus presses: 1
- Move category focus: Move category focus presses: 1
- Move category focus: Move category focus presses: 1
- Move category focus: Move category focus presses: 1
- Move category focus: Move category focus presses: 1
- Move category focus: Move category focus presses: 1
- Move category focus: Move category focus presses: 1
- Move category focus: Move category focus presses: 1
- Move category focus: Move category focus presses: 1
- Open Singapore tab: Open Singapore tab presses: 1
- Move category focus: Move category focus presses: 1
- Move category focus: Move category focus presses: 1
- Toggle Singapore · Food: Toggle Singapore · Food presses: 1
- Move category focus: Move category focus presses: 1
- Toggle Singapore · History: Toggle Singapore · History presses: 1
- Move category focus: Move category focus presses: 1
- Toggle Singapore · Life: Toggle Singapore · Life presses: 1
- Move category focus: Move category focus presses: 1
- Toggle Singapore · Nature: Toggle Singapore · Nature presses: 1
- Move category focus: Move category focus presses: 1
- Toggle Singapore · Places: Toggle Singapore · Places presses: 1
- Close categories: Close categories presses: 1

Soft check failures:
- Open settings and mirror default values — R-04-setup.mjs assertion 77: AssertionError [ERR_ASSERTION]: setup-leader-default-667: phone button failures: [{"text":"Choose","hitBox":{"x":556,"y":184.5,"left":556,"top":184.5,"right":654,"bottom":282.5,"width":98,"height":98},"visibleRect":{"left":556,"top":184.5,"right":654,"bottom":282.5,"width":98,"height":98},"fontSize":10.14,"symbolFloor":35.1,"symbolRect":{"width":35.09375,"height":35.09375,"left":587.453125,"top":202.859375,"right":622.546875,"bottom":237.953125},"failed":["fontSize"]},{"text":"Back","hitBox":{"x":477.5,"y":263,"left":477.5,"top":263,"right":575.5,"bottom":361,"width":98,"height":98},"visibleRect":{"left":477.5,"top":263,"right":575.5,"bottom":361,"width":98,"height":98},"fontSize":10.14,"symbolFloor":35.1,"symbolRect":{"width":35.09375,"height":35.09375,"left":508.953125,"top":281.359375,"right":544.046875,"bottom":316.453125},"failed":["fontSize"]},{"text":"Square","hitBox":{"x":399,"y":184.5,"left":399,"top":184.5,"right":497,"bottom":282.5,"width":98,"height":98},"visibleRect":{"left":399,"top":184.5,"right":497,"bottom":282.5,"width":98,"height":98},"fontSize":10.14,"symbolFloor":35.1,"symbolRect":{"width":35.09375,"height":35.09375,"left":430.453125,"top":202.859375,"right":465.546875,"bottom":237.953125},"failed":["fontSize"]},{"text":"Triangle","hitBox":{"x":477.5,"y":106,"left":477.5,"top":106,"right":575.5,"bottom":204,"width":98,"height":98},"visibleRect":{"left":477.5,"top":106,"right":575.5,"bottom":204,"width":98,"height":98},"fontSize":10.14,"symbolFloor":35.1,"symbolRect":{"width":35.09375,"height":35.09375,"left":508.953125,"top":124.359375,"right":544.046875,"bottom":159.453125},"failed":["fontSize"]}]
+ actual - expected

+ [
+   {
+     failed: [
+       'fontSize'
+     ],
+     fontSize: 10.14,
+     hitBox: {
+       bottom: 282.5,
+       height: 98,
+       left: 556,
+       right: 654,
+       top: 184.5,
+       width: 98,
+       x: 556,
+       y: 184.5
+     },
+     symbolFloor: 35.1,
+     symbolRect: {
+       bottom: 237.953125,
+       height: 35.09375,
+       left: 587.453125,
+       right: 622.546875,
+       top: 202.859375,
+       width: 35.09375
+     },
+     text: 'Choose',
+     visibleRect: {
+       bottom: 282.5,
+       height: 98,
+       left: 556,
+       right: 654,
+       top: 184.5,
+       width: 98
+     }
+   },
+   {
+     failed: [
+       'fontSize'
+     ],
+     fontSize: 10.14,
+     hitBox: {
+       bottom: 361,
+       height: 98,
+       left: 477.5,
+       right: 575.5,
+       top: 263,
+       width: 98,
+       x: 477.5,
+       y: 263
+     },
+     symbolFloor: 35.1,
+     symbolRect: {
+       bottom: 316.453125,
+       height: 35.09375,
+       left: 508.953125,
+       right: 544.046875,
+       top: 281.359375,
+       width: 35.09375
+     },
+     text: 'Back',
+     visibleRect: {
+       bottom: 361,
+       height: 98,
+       left: 477.5,
+       right: 575.5,
+       top: 263,
+       width: 98
+     }
+   },
+   {
+     failed: [
+       'fontSize'
+     ],
+     fontSize: 10.14,
+     hitBox: {
+       bottom: 282.5,
+       height: 98,
+       left: 399,
+       right: 497,
+       top: 184.5,
+       width: 98,
+       x: 399,
+       y: 184.5
+     },
+     symbolFloor: 35.1,
+     symbolRect: {
+       bottom: 237.953125,
+       height: 35.09375,
+       left: 430.453125,
+       right: 465.546875,
+       top: 202.859375,
+       width: 35.09375
+     },
+     text: 'Square',
+     visibleRect: {
+       bottom: 282.5,
+       height: 98,
+       left: 399,
+       right: 497,
+       top: 184.5,
+       width: 98
+     }
+   },
+   {
+     failed: [
+       'fontSize'
+     ],
+     fontSize: 10.14,
+     hitBox: {
+       bottom: 204,
+       height: 98,
+       left: 477.5,
+       right: 575.5,
+       top: 106,
+       width: 98,
+       x: 477.5,
+       y: 106
+     },
+     symbolFloor: 35.1,
+     symbolRect: {
+       bottom: 159.453125,
+       height: 35.09375,
+       left: 508.953125,
+       right: 544.046875,
+       top: 124.359375,
+       width: 35.09375
+     },
+     text: 'Triangle',
+     visibleRect: {
+       bottom: 204,
+       height: 98,
+       left: 477.5,
+       right: 575.5,
+       top: 106,
+       width: 98
+     }
+   }
+ ]
- []

    at file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-04-setup.mjs:77:65
    at file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/postconditions.ts:11:19
    at Harness.check (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:150:17)
    at check (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/postconditions.ts:10:27)
    at file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/postconditions.ts:17:29
    at shot (file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-04-setup.mjs:77:13)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-04-setup.mjs:87:66
    at async deadline (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:231:16)
    at async Harness.step (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)
    at async setup (file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-04-setup.mjs:82:3)
  Evidence: [02-host-failure.png](02-host-failure.png), [09-phone7-failure.png](09-phone7-failure.png), [08-phone6-failure.png](08-phone6-failure.png), [05-phone3-failure.png](05-phone3-failure.png), [06-phone4-failure.png](06-phone4-failure.png), [07-phone5-failure.png](07-phone5-failure.png), [03-phone1-failure.png](03-phone1-failure.png), [10-phone8-failure.png](10-phone8-failure.png), [04-phone2-failure.png](04-phone2-failure.png)
- Open settings and mirror default values — R-04-setup.mjs assertion 77: AssertionError [ERR_ASSERTION]: setup-leader-default-844: phone button failures: [{"text":"Choose","hitBox":{"x":728.96875,"y":185.984375,"left":728.96875,"top":185.984375,"right":838.96875,"bottom":295.984375,"width":110,"height":110},"visibleRect":{"left":728.96875,"top":185.984375,"right":838.96875,"bottom":295.984375,"width":110,"height":110},"fontSize":11.7,"symbolFloor":40.5,"symbolRect":{"width":40.5,"height":40.5,"left":763.71875,"top":206.625,"right":804.21875,"bottom":247.125},"failed":["fontSize"]},{"text":"Back","hitBox":{"x":641.984375,"y":272.96875,"left":641.984375,"top":272.96875,"right":751.984375,"bottom":382.96875,"width":110,"height":110},"visibleRect":{"left":641.984375,"top":272.96875,"right":751.984375,"bottom":382.96875,"width":110,"height":110},"fontSize":11.7,"symbolFloor":40.5,"symbolRect":{"width":40.5,"height":40.5,"left":676.734375,"top":293.609375,"right":717.234375,"bottom":334.109375},"failed":["fontSize"]},{"text":"Square","hitBox":{"x":555,"y":185.984375,"left":555,"top":185.984375,"right":665,"bottom":295.984375,"width":110,"height":110},"visibleRect":{"left":555,"top":185.984375,"right":665,"bottom":295.984375,"width":110,"height":110},"fontSize":11.7,"symbolFloor":40.5,"symbolRect":{"width":40.5,"height":40.5,"left":589.75,"top":206.625,"right":630.25,"bottom":247.125},"failed":["fontSize"]},{"text":"Triangle","hitBox":{"x":641.984375,"y":99,"left":641.984375,"top":99,"right":751.984375,"bottom":209,"width":110,"height":110},"visibleRect":{"left":641.984375,"top":99,"right":751.984375,"bottom":209,"width":110,"height":110},"fontSize":11.7,"symbolFloor":40.5,"symbolRect":{"width":40.5,"height":40.5,"left":676.734375,"top":119.640625,"right":717.234375,"bottom":160.140625},"failed":["fontSize"]}]
+ actual - expected

+ [
+   {
+     failed: [
+       'fontSize'
+     ],
+     fontSize: 11.7,
+     hitBox: {
+       bottom: 295.984375,
+       height: 110,
+       left: 728.96875,
+       right: 838.96875,
+       top: 185.984375,
+       width: 110,
+       x: 728.96875,
+       y: 185.984375
+     },
+     symbolFloor: 40.5,
+     symbolRect: {
+       bottom: 247.125,
+       height: 40.5,
+       left: 763.71875,
+       right: 804.21875,
+       top: 206.625,
+       width: 40.5
+     },
+     text: 'Choose',
+     visibleRect: {
+       bottom: 295.984375,
+       height: 110,
+       left: 728.96875,
+       right: 838.96875,
+       top: 185.984375,
+       width: 110
+     }
+   },
+   {
+     failed: [
+       'fontSize'
+     ],
+     fontSize: 11.7,
+     hitBox: {
+       bottom: 382.96875,
+       height: 110,
+       left: 641.984375,
+       right: 751.984375,
+       top: 272.96875,
+       width: 110,
+       x: 641.984375,
+       y: 272.96875
+     },
+     symbolFloor: 40.5,
+     symbolRect: {
+       bottom: 334.109375,
+       height: 40.5,
+       left: 676.734375,
+       right: 717.234375,
+       top: 293.609375,
+       width: 40.5
+     },
+     text: 'Back',
+     visibleRect: {
+       bottom: 382.96875,
+       height: 110,
+       left: 641.984375,
+       right: 751.984375,
+       top: 272.96875,
+       width: 110
+     }
+   },
+   {
+     failed: [
+       'fontSize'
+     ],
+     fontSize: 11.7,
+     hitBox: {
+       bottom: 295.984375,
+       height: 110,
+       left: 555,
+       right: 665,
+       top: 185.984375,
+       width: 110,
+       x: 555,
+       y: 185.984375
+     },
+     symbolFloor: 40.5,
+     symbolRect: {
+       bottom: 247.125,
+       height: 40.5,
+       left: 589.75,
+       right: 630.25,
+       top: 206.625,
+       width: 40.5
+     },
+     text: 'Square',
+     visibleRect: {
+       bottom: 295.984375,
+       height: 110,
+       left: 555,
+       right: 665,
+       top: 185.984375,
+       width: 110
+     }
+   },
+   {
+     failed: [
+       'fontSize'
+     ],
+     fontSize: 11.7,
+     hitBox: {
+       bottom: 209,
+       height: 110,
+       left: 641.984375,
+       right: 751.984375,
+       top: 99,
+       width: 110,
+       x: 641.984375,
+       y: 99
+     },
+     symbolFloor: 40.5,
+     symbolRect: {
+       bottom: 160.140625,
+       height: 40.5,
+       left: 676.734375,
+       right: 717.234375,
+       top: 119.640625,
+       width: 40.5
+     },
+     text: 'Triangle',
+     visibleRect: {
+       bottom: 209,
+       height: 110,
+       left: 641.984375,
+       right: 751.984375,
+       top: 99,
+       width: 110
+     }
+   }
+ ]
- []

    at file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-04-setup.mjs:77:65
    at file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/postconditions.ts:11:19
    at Harness.check (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:150:17)
    at check (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/postconditions.ts:10:27)
    at file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/postconditions.ts:17:29
    at shot (file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-04-setup.mjs:77:13)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-04-setup.mjs:87:66
    at async deadline (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:231:16)
    at async Harness.step (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)
    at async setup (file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-04-setup.mjs:82:3)
  Evidence: [16-phone3-failure.png](16-phone3-failure.png), [17-phone4-failure.png](17-phone4-failure.png), [14-phone1-failure.png](14-phone1-failure.png), [15-phone2-failure.png](15-phone2-failure.png), [13-host-failure.png](13-host-failure.png), [18-phone5-failure.png](18-phone5-failure.png), [20-phone7-failure.png](20-phone7-failure.png), [19-phone6-failure.png](19-phone6-failure.png), [21-phone8-failure.png](21-phone8-failure.png)
- Open settings and mirror default values — R-04-setup.mjs assertion 77: AssertionError [ERR_ASSERTION]: setup-watcher-667: phone button failures: [{"text":"Circle","hitBox":{"x":556,"y":184.5,"left":556,"top":184.5,"right":654,"bottom":282.5,"width":98,"height":98},"visibleRect":{"left":556,"top":184.5,"right":654,"bottom":282.5,"width":98,"height":98},"fontSize":10.14,"symbolFloor":35.1,"symbolRect":{"width":35.09375,"height":35.09375,"left":587.453125,"top":202.859375,"right":622.546875,"bottom":237.953125},"failed":["fontSize"]},{"text":"Cross","hitBox":{"x":477.5,"y":263,"left":477.5,"top":263,"right":575.5,"bottom":361,"width":98,"height":98},"visibleRect":{"left":477.5,"top":263,"right":575.5,"bottom":361,"width":98,"height":98},"fontSize":10.14,"symbolFloor":35.1,"symbolRect":{"width":35.09375,"height":35.09375,"left":508.953125,"top":281.359375,"right":544.046875,"bottom":316.453125},"failed":["fontSize"]},{"text":"Square","hitBox":{"x":399,"y":184.5,"left":399,"top":184.5,"right":497,"bottom":282.5,"width":98,"height":98},"visibleRect":{"left":399,"top":184.5,"right":497,"bottom":282.5,"width":98,"height":98},"fontSize":10.14,"symbolFloor":35.1,"symbolRect":{"width":35.09375,"height":35.09375,"left":430.453125,"top":202.859375,"right":465.546875,"bottom":237.953125},"failed":["fontSize"]},{"text":"Triangle","hitBox":{"x":477.5,"y":106,"left":477.5,"top":106,"right":575.5,"bottom":204,"width":98,"height":98},"visibleRect":{"left":477.5,"top":106,"right":575.5,"bottom":204,"width":98,"height":98},"fontSize":10.14,"symbolFloor":35.1,"symbolRect":{"width":35.09375,"height":35.09375,"left":508.953125,"top":124.359375,"right":544.046875,"bottom":159.453125},"failed":["fontSize"]}]
+ actual - expected

+ [
+   {
+     failed: [
+       'fontSize'
+     ],
+     fontSize: 10.14,
+     hitBox: {
+       bottom: 282.5,
+       height: 98,
+       left: 556,
+       right: 654,
+       top: 184.5,
+       width: 98,
+       x: 556,
+       y: 184.5
+     },
+     symbolFloor: 35.1,
+     symbolRect: {
+       bottom: 237.953125,
+       height: 35.09375,
+       left: 587.453125,
+       right: 622.546875,
+       top: 202.859375,
+       width: 35.09375
+     },
+     text: 'Circle',
+     visibleRect: {
+       bottom: 282.5,
+       height: 98,
+       left: 556,
+       right: 654,
+       top: 184.5,
+       width: 98
+     }
+   },
+   {
+     failed: [
+       'fontSize'
+     ],
+     fontSize: 10.14,
+     hitBox: {
+       bottom: 361,
+       height: 98,
+       left: 477.5,
+       right: 575.5,
+       top: 263,
+       width: 98,
+       x: 477.5,
+       y: 263
+     },
+     symbolFloor: 35.1,
+     symbolRect: {
+       bottom: 316.453125,
+       height: 35.09375,
+       left: 508.953125,
+       right: 544.046875,
+       top: 281.359375,
+       width: 35.09375
+     },
+     text: 'Cross',
+     visibleRect: {
+       bottom: 361,
+       height: 98,
+       left: 477.5,
+       right: 575.5,
+       top: 263,
+       width: 98
+     }
+   },
+   {
+     failed: [
+       'fontSize'
+     ],
+     fontSize: 10.14,
+     hitBox: {
+       bottom: 282.5,
+       height: 98,
+       left: 399,
+       right: 497,
+       top: 184.5,
+       width: 98,
+       x: 399,
+       y: 184.5
+     },
+     symbolFloor: 35.1,
+     symbolRect: {
+       bottom: 237.953125,
+       height: 35.09375,
+       left: 430.453125,
+       right: 465.546875,
+       top: 202.859375,
+       width: 35.09375
+     },
+     text: 'Square',
+     visibleRect: {
+       bottom: 282.5,
+       height: 98,
+       left: 399,
+       right: 497,
+       top: 184.5,
+       width: 98
+     }
+   },
+   {
+     failed: [
+       'fontSize'
+     ],
+     fontSize: 10.14,
+     hitBox: {
+       bottom: 204,
+       height: 98,
+       left: 477.5,
+       right: 575.5,
+       top: 106,
+       width: 98,
+       x: 477.5,
+       y: 106
+     },
+     symbolFloor: 35.1,
+     symbolRect: {
+       bottom: 159.453125,
+       height: 35.09375,
+       left: 508.953125,
+       right: 544.046875,
+       top: 124.359375,
+       width: 35.09375
+     },
+     text: 'Triangle',
+     visibleRect: {
+       bottom: 204,
+       height: 98,
+       left: 477.5,
+       right: 575.5,
+       top: 106,
+       width: 98
+     }
+   }
+ ]
- []

    at file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-04-setup.mjs:77:65
    at file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/postconditions.ts:11:19
    at Harness.check (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:150:17)
    at check (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/postconditions.ts:10:27)
    at file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/postconditions.ts:17:29
    at shot (file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-04-setup.mjs:77:13)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-04-setup.mjs:88:84
    at async deadline (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:231:16)
    at async Harness.step (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)
    at async setup (file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-04-setup.mjs:82:3)
  Evidence: [24-host-failure.png](24-host-failure.png), [32-phone8-failure.png](32-phone8-failure.png), [28-phone4-failure.png](28-phone4-failure.png), [31-phone7-failure.png](31-phone7-failure.png), [26-phone2-failure.png](26-phone2-failure.png), [30-phone6-failure.png](30-phone6-failure.png), [25-phone1-failure.png](25-phone1-failure.png), [27-phone3-failure.png](27-phone3-failure.png), [29-phone5-failure.png](29-phone5-failure.png)
- Open settings and mirror default values — R-04-setup.mjs assertion 77: AssertionError [ERR_ASSERTION]: setup-watcher-844: phone button failures: [{"text":"Circle","hitBox":{"x":728.96875,"y":185.984375,"left":728.96875,"top":185.984375,"right":838.96875,"bottom":295.984375,"width":110,"height":110},"visibleRect":{"left":728.96875,"top":185.984375,"right":838.96875,"bottom":295.984375,"width":110,"height":110},"fontSize":11.7,"symbolFloor":40.5,"symbolRect":{"width":40.5,"height":40.5,"left":763.71875,"top":206.625,"right":804.21875,"bottom":247.125},"failed":["fontSize"]},{"text":"Cross","hitBox":{"x":641.984375,"y":272.96875,"left":641.984375,"top":272.96875,"right":751.984375,"bottom":382.96875,"width":110,"height":110},"visibleRect":{"left":641.984375,"top":272.96875,"right":751.984375,"bottom":382.96875,"width":110,"height":110},"fontSize":11.7,"symbolFloor":40.5,"symbolRect":{"width":40.5,"height":40.5,"left":676.734375,"top":293.609375,"right":717.234375,"bottom":334.109375},"failed":["fontSize"]},{"text":"Square","hitBox":{"x":555,"y":185.984375,"left":555,"top":185.984375,"right":665,"bottom":295.984375,"width":110,"height":110},"visibleRect":{"left":555,"top":185.984375,"right":665,"bottom":295.984375,"width":110,"height":110},"fontSize":11.7,"symbolFloor":40.5,"symbolRect":{"width":40.5,"height":40.5,"left":589.75,"top":206.625,"right":630.25,"bottom":247.125},"failed":["fontSize"]},{"text":"Triangle","hitBox":{"x":641.984375,"y":99,"left":641.984375,"top":99,"right":751.984375,"bottom":209,"width":110,"height":110},"visibleRect":{"left":641.984375,"top":99,"right":751.984375,"bottom":209,"width":110,"height":110},"fontSize":11.7,"symbolFloor":40.5,"symbolRect":{"width":40.5,"height":40.5,"left":676.734375,"top":119.640625,"right":717.234375,"bottom":160.140625},"failed":["fontSize"]}]
+ actual - expected

+ [
+   {
+     failed: [
+       'fontSize'
+     ],
+     fontSize: 11.7,
+     hitBox: {
+       bottom: 295.984375,
+       height: 110,
+       left: 728.96875,
+       right: 838.96875,
+       top: 185.984375,
+       width: 110,
+       x: 728.96875,
+       y: 185.984375
+     },
+     symbolFloor: 40.5,
+     symbolRect: {
+       bottom: 247.125,
+       height: 40.5,
+       left: 763.71875,
+       right: 804.21875,
+       top: 206.625,
+       width: 40.5
+     },
+     text: 'Circle',
+     visibleRect: {
+       bottom: 295.984375,
+       height: 110,
+       left: 728.96875,
+       right: 838.96875,
+       top: 185.984375,
+       width: 110
+     }
+   },
+   {
+     failed: [
+       'fontSize'
+     ],
+     fontSize: 11.7,
+     hitBox: {
+       bottom: 382.96875,
+       height: 110,
+       left: 641.984375,
+       right: 751.984375,
+       top: 272.96875,
+       width: 110,
+       x: 641.984375,
+       y: 272.96875
+     },
+     symbolFloor: 40.5,
+     symbolRect: {
+       bottom: 334.109375,
+       height: 40.5,
+       left: 676.734375,
+       right: 717.234375,
+       top: 293.609375,
+       width: 40.5
+     },
+     text: 'Cross',
+     visibleRect: {
+       bottom: 382.96875,
+       height: 110,
+       left: 641.984375,
+       right: 751.984375,
+       top: 272.96875,
+       width: 110
+     }
+   },
+   {
+     failed: [
+       'fontSize'
+     ],
+     fontSize: 11.7,
+     hitBox: {
+       bottom: 295.984375,
+       height: 110,
+       left: 555,
+       right: 665,
+       top: 185.984375,
+       width: 110,
+       x: 555,
+       y: 185.984375
+     },
+     symbolFloor: 40.5,
+     symbolRect: {
+       bottom: 247.125,
+       height: 40.5,
+       left: 589.75,
+       right: 630.25,
+       top: 206.625,
+       width: 40.5
+     },
+     text: 'Square',
+     visibleRect: {
+       bottom: 295.984375,
+       height: 110,
+       left: 555,
+       right: 665,
+       top: 185.984375,
+       width: 110
+     }
+   },
+   {
+     failed: [
+       'fontSize'
+     ],
+     fontSize: 11.7,
+     hitBox: {
+       bottom: 209,
+       height: 110,
+       left: 641.984375,
+       right: 751.984375,
+       top: 99,
+       width: 110,
+       x: 641.984375,
+       y: 99
+     },
+     symbolFloor: 40.5,
+     symbolRect: {
+       bottom: 160.140625,
+       height: 40.5,
+       left: 676.734375,
+       right: 717.234375,
+       top: 119.640625,
+       width: 40.5
+     },
+     text: 'Triangle',
+     visibleRect: {
+       bottom: 209,
+       height: 110,
+       left: 641.984375,
+       right: 751.984375,
+       top: 99,
+       width: 110
+     }
+   }
+ ]
- []

    at file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-04-setup.mjs:77:65
    at file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/postconditions.ts:11:19
    at Harness.check (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:150:17)
    at check (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/postconditions.ts:10:27)
    at file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/postconditions.ts:17:29
    at shot (file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-04-setup.mjs:77:13)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-04-setup.mjs:88:84
    at async deadline (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:231:16)
    at async Harness.step (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)
    at async setup (file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-04-setup.mjs:82:3)
  Evidence: [35-host-failure.png](35-host-failure.png), [37-phone2-failure.png](37-phone2-failure.png), [42-phone7-failure.png](42-phone7-failure.png), [39-phone4-failure.png](39-phone4-failure.png), [40-phone5-failure.png](40-phone5-failure.png), [41-phone6-failure.png](41-phone6-failure.png), [36-phone1-failure.png](36-phone1-failure.png), [38-phone3-failure.png](38-phone3-failure.png), [43-phone8-failure.png](43-phone8-failure.png)
- Other installed schemas need no console-specific code — R-04-setup.mjs assertion 77: AssertionError [ERR_ASSERTION]: peek-poker-rounds-leader-667: phone button failures: [{"text":"Choose","hitBox":{"x":556,"y":184.5,"left":556,"top":184.5,"right":654,"bottom":282.5,"width":98,"height":98},"visibleRect":{"left":556,"top":184.5,"right":654,"bottom":282.5,"width":98,"height":98},"fontSize":10.14,"symbolFloor":35.1,"symbolRect":{"width":35.09375,"height":35.09375,"left":587.453125,"top":202.859375,"right":622.546875,"bottom":237.953125},"failed":["fontSize"]},{"text":"Back","hitBox":{"x":477.5,"y":263,"left":477.5,"top":263,"right":575.5,"bottom":361,"width":98,"height":98},"visibleRect":{"left":477.5,"top":263,"right":575.5,"bottom":361,"width":98,"height":98},"fontSize":10.14,"symbolFloor":35.1,"symbolRect":{"width":35.09375,"height":35.09375,"left":508.953125,"top":281.359375,"right":544.046875,"bottom":316.453125},"failed":["fontSize"]},{"text":"Square","hitBox":{"x":399,"y":184.5,"left":399,"top":184.5,"right":497,"bottom":282.5,"width":98,"height":98},"visibleRect":{"left":399,"top":184.5,"right":497,"bottom":282.5,"width":98,"height":98},"fontSize":10.14,"symbolFloor":35.1,"symbolRect":{"width":35.09375,"height":35.09375,"left":430.453125,"top":202.859375,"right":465.546875,"bottom":237.953125},"failed":["fontSize"]},{"text":"Triangle","hitBox":{"x":477.5,"y":106,"left":477.5,"top":106,"right":575.5,"bottom":204,"width":98,"height":98},"visibleRect":{"left":477.5,"top":106,"right":575.5,"bottom":204,"width":98,"height":98},"fontSize":10.14,"symbolFloor":35.1,"symbolRect":{"width":35.09375,"height":35.09375,"left":508.953125,"top":124.359375,"right":544.046875,"bottom":159.453125},"failed":["fontSize"]}]
+ actual - expected

+ [
+   {
+     failed: [
+       'fontSize'
+     ],
+     fontSize: 10.14,
+     hitBox: {
+       bottom: 282.5,
+       height: 98,
+       left: 556,
+       right: 654,
+       top: 184.5,
+       width: 98,
+       x: 556,
+       y: 184.5
+     },
+     symbolFloor: 35.1,
+     symbolRect: {
+       bottom: 237.953125,
+       height: 35.09375,
+       left: 587.453125,
+       right: 622.546875,
+       top: 202.859375,
+       width: 35.09375
+     },
+     text: 'Choose',
+     visibleRect: {
+       bottom: 282.5,
+       height: 98,
+       left: 556,
+       right: 654,
+       top: 184.5,
+       width: 98
+     }
+   },
+   {
+     failed: [
+       'fontSize'
+     ],
+     fontSize: 10.14,
+     hitBox: {
+       bottom: 361,
+       height: 98,
+       left: 477.5,
+       right: 575.5,
+       top: 263,
+       width: 98,
+       x: 477.5,
+       y: 263
+     },
+     symbolFloor: 35.1,
+     symbolRect: {
+       bottom: 316.453125,
+       height: 35.09375,
+       left: 508.953125,
+       right: 544.046875,
+       top: 281.359375,
+       width: 35.09375
+     },
+     text: 'Back',
+     visibleRect: {
+       bottom: 361,
+       height: 98,
+       left: 477.5,
+       right: 575.5,
+       top: 263,
+       width: 98
+     }
+   },
+   {
+     failed: [
+       'fontSize'
+     ],
+     fontSize: 10.14,
+     hitBox: {
+       bottom: 282.5,
+       height: 98,
+       left: 399,
+       right: 497,
+       top: 184.5,
+       width: 98,
+       x: 399,
+       y: 184.5
+     },
+     symbolFloor: 35.1,
+     symbolRect: {
+       bottom: 237.953125,
+       height: 35.09375,
+       left: 430.453125,
+       right: 465.546875,
+       top: 202.859375,
+       width: 35.09375
+     },
+     text: 'Square',
+     visibleRect: {
+       bottom: 282.5,
+       height: 98,
+       left: 399,
+       right: 497,
+       top: 184.5,
+       width: 98
+     }
+   },
+   {
+     failed: [
+       'fontSize'
+     ],
+     fontSize: 10.14,
+     hitBox: {
+       bottom: 204,
+       height: 98,
+       left: 477.5,
+       right: 575.5,
+       top: 106,
+       width: 98,
+       x: 477.5,
+       y: 106
+     },
+     symbolFloor: 35.1,
+     symbolRect: {
+       bottom: 159.453125,
+       height: 35.09375,
+       left: 508.953125,
+       right: 544.046875,
+       top: 124.359375,
+       width: 35.09375
+     },
+     text: 'Triangle',
+     visibleRect: {
+       bottom: 204,
+       height: 98,
+       left: 477.5,
+       right: 575.5,
+       top: 106,
+       width: 98
+     }
+   }
+ ]
- []

    at file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-04-setup.mjs:77:65
    at file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/postconditions.ts:11:19
    at Harness.check (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:150:17)
    at check (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/postconditions.ts:10:27)
    at file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/postconditions.ts:17:29
    at shot (file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-04-setup.mjs:77:13)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-04-setup.mjs:97:30
    at async deadline (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:231:16)
    at async Harness.step (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)
    at async setup (file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-04-setup.mjs:93:3)
  Evidence: [48-host-failure.png](48-host-failure.png), [49-phone1-failure.png](49-phone1-failure.png), [50-phone2-failure.png](50-phone2-failure.png), [54-phone6-failure.png](54-phone6-failure.png), [53-phone5-failure.png](53-phone5-failure.png), [55-phone7-failure.png](55-phone7-failure.png), [52-phone4-failure.png](52-phone4-failure.png), [56-phone8-failure.png](56-phone8-failure.png), [51-phone3-failure.png](51-phone3-failure.png)
- Other installed schemas need no console-specific code — R-04-setup.mjs assertion 77: AssertionError [ERR_ASSERTION]: tabao-no-settings-leader-844: phone button failures: [{"text":"Choose","hitBox":{"x":728.96875,"y":185.984375,"left":728.96875,"top":185.984375,"right":838.96875,"bottom":295.984375,"width":110,"height":110},"visibleRect":{"left":728.96875,"top":185.984375,"right":838.96875,"bottom":295.984375,"width":110,"height":110},"fontSize":11.7,"symbolFloor":40.5,"symbolRect":{"width":40.5,"height":40.5,"left":763.71875,"top":206.625,"right":804.21875,"bottom":247.125},"failed":["fontSize"]},{"text":"Back","hitBox":{"x":641.984375,"y":272.96875,"left":641.984375,"top":272.96875,"right":751.984375,"bottom":382.96875,"width":110,"height":110},"visibleRect":{"left":641.984375,"top":272.96875,"right":751.984375,"bottom":382.96875,"width":110,"height":110},"fontSize":11.7,"symbolFloor":40.5,"symbolRect":{"width":40.5,"height":40.5,"left":676.734375,"top":293.609375,"right":717.234375,"bottom":334.109375},"failed":["fontSize"]},{"text":"Square","hitBox":{"x":555,"y":185.984375,"left":555,"top":185.984375,"right":665,"bottom":295.984375,"width":110,"height":110},"visibleRect":{"left":555,"top":185.984375,"right":665,"bottom":295.984375,"width":110,"height":110},"fontSize":11.7,"symbolFloor":40.5,"symbolRect":{"width":40.5,"height":40.5,"left":589.75,"top":206.625,"right":630.25,"bottom":247.125},"failed":["fontSize"]},{"text":"Triangle","hitBox":{"x":641.984375,"y":99,"left":641.984375,"top":99,"right":751.984375,"bottom":209,"width":110,"height":110},"visibleRect":{"left":641.984375,"top":99,"right":751.984375,"bottom":209,"width":110,"height":110},"fontSize":11.7,"symbolFloor":40.5,"symbolRect":{"width":40.5,"height":40.5,"left":676.734375,"top":119.640625,"right":717.234375,"bottom":160.140625},"failed":["fontSize"]}]
+ actual - expected

+ [
+   {
+     failed: [
+       'fontSize'
+     ],
+     fontSize: 11.7,
+     hitBox: {
+       bottom: 295.984375,
+       height: 110,
+       left: 728.96875,
+       right: 838.96875,
+       top: 185.984375,
+       width: 110,
+       x: 728.96875,
+       y: 185.984375
+     },
+     symbolFloor: 40.5,
+     symbolRect: {
+       bottom: 247.125,
+       height: 40.5,
+       left: 763.71875,
+       right: 804.21875,
+       top: 206.625,
+       width: 40.5
+     },
+     text: 'Choose',
+     visibleRect: {
+       bottom: 295.984375,
+       height: 110,
+       left: 728.96875,
+       right: 838.96875,
+       top: 185.984375,
+       width: 110
+     }
+   },
+   {
+     failed: [
+       'fontSize'
+     ],
+     fontSize: 11.7,
+     hitBox: {
+       bottom: 382.96875,
+       height: 110,
+       left: 641.984375,
+       right: 751.984375,
+       top: 272.96875,
+       width: 110,
+       x: 641.984375,
+       y: 272.96875
+     },
+     symbolFloor: 40.5,
+     symbolRect: {
+       bottom: 334.109375,
+       height: 40.5,
+       left: 676.734375,
+       right: 717.234375,
+       top: 293.609375,
+       width: 40.5
+     },
+     text: 'Back',
+     visibleRect: {
+       bottom: 382.96875,
+       height: 110,
+       left: 641.984375,
+       right: 751.984375,
+       top: 272.96875,
+       width: 110
+     }
+   },
+   {
+     failed: [
+       'fontSize'
+     ],
+     fontSize: 11.7,
+     hitBox: {
+       bottom: 295.984375,
+       height: 110,
+       left: 555,
+       right: 665,
+       top: 185.984375,
+       width: 110,
+       x: 555,
+       y: 185.984375
+     },
+     symbolFloor: 40.5,
+     symbolRect: {
+       bottom: 247.125,
+       height: 40.5,
+       left: 589.75,
+       right: 630.25,
+       top: 206.625,
+       width: 40.5
+     },
+     text: 'Square',
+     visibleRect: {
+       bottom: 295.984375,
+       height: 110,
+       left: 555,
+       right: 665,
+       top: 185.984375,
+       width: 110
+     }
+   },
+   {
+     failed: [
+       'fontSize'
+     ],
+     fontSize: 11.7,
+     hitBox: {
+       bottom: 209,
+       height: 110,
+       left: 641.984375,
+       right: 751.984375,
+       top: 99,
+       width: 110,
+       x: 641.984375,
+       y: 99
+     },
+     symbolFloor: 40.5,
+     symbolRect: {
+       bottom: 160.140625,
+       height: 40.5,
+       left: 676.734375,
+       right: 717.234375,
+       top: 119.640625,
+       width: 40.5
+     },
+     text: 'Triangle',
+     visibleRect: {
+       bottom: 209,
+       height: 110,
+       left: 641.984375,
+       right: 751.984375,
+       top: 99,
+       width: 110
+     }
+   }
+ ]
- []

    at file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-04-setup.mjs:77:65
    at file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/postconditions.ts:11:19
    at Harness.check (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:150:17)
    at check (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/postconditions.ts:10:27)
    at file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/postconditions.ts:17:29
    at shot (file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-04-setup.mjs:77:13)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-04-setup.mjs:101:30
    at async deadline (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:231:16)
    at async Harness.step (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)
    at async setup (file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-04-setup.mjs:93:3)
  Evidence: [65-phone5-failure.png](65-phone5-failure.png), [66-phone6-failure.png](66-phone6-failure.png), [67-phone7-failure.png](67-phone7-failure.png), [62-phone2-failure.png](62-phone2-failure.png), [61-phone1-failure.png](61-phone1-failure.png), [64-phone4-failure.png](64-phone4-failure.png), [63-phone3-failure.png](63-phone3-failure.png), [60-host-failure.png](60-host-failure.png), [68-phone8-failure.png](68-phone8-failure.png)
- Expand categories in D-424 tabs and contain scrolling above Who’s in — R-04-setup.mjs assertion 77: AssertionError [ERR_ASSERTION]: categories-world-667: phone button failures: [{"text":"Choose","hitBox":{"x":556,"y":184.5,"left":556,"top":184.5,"right":654,"bottom":282.5,"width":98,"height":98},"visibleRect":{"left":556,"top":184.5,"right":654,"bottom":282.5,"width":98,"height":98},"fontSize":10.14,"symbolFloor":35.1,"symbolRect":{"width":35.09375,"height":35.09375,"left":587.453125,"top":202.859375,"right":622.546875,"bottom":237.953125},"failed":["fontSize"]},{"text":"Back","hitBox":{"x":477.5,"y":263,"left":477.5,"top":263,"right":575.5,"bottom":361,"width":98,"height":98},"visibleRect":{"left":477.5,"top":263,"right":575.5,"bottom":361,"width":98,"height":98},"fontSize":10.14,"symbolFloor":35.1,"symbolRect":{"width":35.09375,"height":35.09375,"left":508.953125,"top":281.359375,"right":544.046875,"bottom":316.453125},"failed":["fontSize"]},{"text":"Square","hitBox":{"x":399,"y":184.5,"left":399,"top":184.5,"right":497,"bottom":282.5,"width":98,"height":98},"visibleRect":{"left":399,"top":184.5,"right":497,"bottom":282.5,"width":98,"height":98},"fontSize":10.14,"symbolFloor":35.1,"symbolRect":{"width":35.09375,"height":35.09375,"left":430.453125,"top":202.859375,"right":465.546875,"bottom":237.953125},"failed":["fontSize"]},{"text":"Triangle","hitBox":{"x":477.5,"y":106,"left":477.5,"top":106,"right":575.5,"bottom":204,"width":98,"height":98},"visibleRect":{"left":477.5,"top":106,"right":575.5,"bottom":204,"width":98,"height":98},"fontSize":10.14,"symbolFloor":35.1,"symbolRect":{"width":35.09375,"height":35.09375,"left":508.953125,"top":124.359375,"right":544.046875,"bottom":159.453125},"failed":["fontSize"]}]
+ actual - expected

+ [
+   {
+     failed: [
+       'fontSize'
+     ],
+     fontSize: 10.14,
+     hitBox: {
+       bottom: 282.5,
+       height: 98,
+       left: 556,
+       right: 654,
+       top: 184.5,
+       width: 98,
+       x: 556,
+       y: 184.5
+     },
+     symbolFloor: 35.1,
+     symbolRect: {
+       bottom: 237.953125,
+       height: 35.09375,
+       left: 587.453125,
+       right: 622.546875,
+       top: 202.859375,
+       width: 35.09375
+     },
+     text: 'Choose',
+     visibleRect: {
+       bottom: 282.5,
+       height: 98,
+       left: 556,
+       right: 654,
+       top: 184.5,
+       width: 98
+     }
+   },
+   {
+     failed: [
+       'fontSize'
+     ],
+     fontSize: 10.14,
+     hitBox: {
+       bottom: 361,
+       height: 98,
+       left: 477.5,
+       right: 575.5,
+       top: 263,
+       width: 98,
+       x: 477.5,
+       y: 263
+     },
+     symbolFloor: 35.1,
+     symbolRect: {
+       bottom: 316.453125,
+       height: 35.09375,
+       left: 508.953125,
+       right: 544.046875,
+       top: 281.359375,
+       width: 35.09375
+     },
+     text: 'Back',
+     visibleRect: {
+       bottom: 361,
+       height: 98,
+       left: 477.5,
+       right: 575.5,
+       top: 263,
+       width: 98
+     }
+   },
+   {
+     failed: [
+       'fontSize'
+     ],
+     fontSize: 10.14,
+     hitBox: {
+       bottom: 282.5,
+       height: 98,
+       left: 399,
+       right: 497,
+       top: 184.5,
+       width: 98,
+       x: 399,
+       y: 184.5
+     },
+     symbolFloor: 35.1,
+     symbolRect: {
+       bottom: 237.953125,
+       height: 35.09375,
+       left: 430.453125,
+       right: 465.546875,
+       top: 202.859375,
+       width: 35.09375
+     },
+     text: 'Square',
+     visibleRect: {
+       bottom: 282.5,
+       height: 98,
+       left: 399,
+       right: 497,
+       top: 184.5,
+       width: 98
+     }
+   },
+   {
+     failed: [
+       'fontSize'
+     ],
+     fontSize: 10.14,
+     hitBox: {
+       bottom: 204,
+       height: 98,
+       left: 477.5,
+       right: 575.5,
+       top: 106,
+       width: 98,
+       x: 477.5,
+       y: 106
+     },
+     symbolFloor: 35.1,
+     symbolRect: {
+       bottom: 159.453125,
+       height: 35.09375,
+       left: 508.953125,
+       right: 544.046875,
+       top: 124.359375,
+       width: 35.09375
+     },
+     text: 'Triangle',
+     visibleRect: {
+       bottom: 204,
+       height: 98,
+       left: 477.5,
+       right: 575.5,
+       top: 106,
+       width: 98
+     }
+   }
+ ]
- []

    at file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-04-setup.mjs:77:65
    at file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/postconditions.ts:11:19
    at Harness.check (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:150:17)
    at check (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/postconditions.ts:10:27)
    at file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/postconditions.ts:17:29
    at shot (file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-04-setup.mjs:77:13)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-04-setup.mjs:192:68
    at async deadline (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:231:16)
    at async Harness.step (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)
    at async setup (file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-04-setup.mjs:175:3)
  Evidence: [73-host-failure.png](73-host-failure.png), [76-phone3-failure.png](76-phone3-failure.png), [79-phone6-failure.png](79-phone6-failure.png), [78-phone5-failure.png](78-phone5-failure.png), [74-phone1-failure.png](74-phone1-failure.png), [80-phone7-failure.png](80-phone7-failure.png), [75-phone2-failure.png](75-phone2-failure.png), [81-phone8-failure.png](81-phone8-failure.png), [77-phone4-failure.png](77-phone4-failure.png)
- Expand categories in D-424 tabs and contain scrolling above Who’s in — R-04-setup.mjs assertion 77: AssertionError [ERR_ASSERTION]: categories-world-844: phone button failures: [{"text":"Choose","hitBox":{"x":728.96875,"y":185.984375,"left":728.96875,"top":185.984375,"right":838.96875,"bottom":295.984375,"width":110,"height":110},"visibleRect":{"left":728.96875,"top":185.984375,"right":838.96875,"bottom":295.984375,"width":110,"height":110},"fontSize":11.7,"symbolFloor":40.5,"symbolRect":{"width":40.5,"height":40.5,"left":763.71875,"top":206.625,"right":804.21875,"bottom":247.125},"failed":["fontSize"]},{"text":"Back","hitBox":{"x":641.984375,"y":272.96875,"left":641.984375,"top":272.96875,"right":751.984375,"bottom":382.96875,"width":110,"height":110},"visibleRect":{"left":641.984375,"top":272.96875,"right":751.984375,"bottom":382.96875,"width":110,"height":110},"fontSize":11.7,"symbolFloor":40.5,"symbolRect":{"width":40.5,"height":40.5,"left":676.734375,"top":293.609375,"right":717.234375,"bottom":334.109375},"failed":["fontSize"]},{"text":"Square","hitBox":{"x":555,"y":185.984375,"left":555,"top":185.984375,"right":665,"bottom":295.984375,"width":110,"height":110},"visibleRect":{"left":555,"top":185.984375,"right":665,"bottom":295.984375,"width":110,"height":110},"fontSize":11.7,"symbolFloor":40.5,"symbolRect":{"width":40.5,"height":40.5,"left":589.75,"top":206.625,"right":630.25,"bottom":247.125},"failed":["fontSize"]},{"text":"Triangle","hitBox":{"x":641.984375,"y":99,"left":641.984375,"top":99,"right":751.984375,"bottom":209,"width":110,"height":110},"visibleRect":{"left":641.984375,"top":99,"right":751.984375,"bottom":209,"width":110,"height":110},"fontSize":11.7,"symbolFloor":40.5,"symbolRect":{"width":40.5,"height":40.5,"left":676.734375,"top":119.640625,"right":717.234375,"bottom":160.140625},"failed":["fontSize"]}]
+ actual - expected

+ [
+   {
+     failed: [
+       'fontSize'
+     ],
+     fontSize: 11.7,
+     hitBox: {
+       bottom: 295.984375,
+       height: 110,
+       left: 728.96875,
+       right: 838.96875,
+       top: 185.984375,
+       width: 110,
+       x: 728.96875,
+       y: 185.984375
+     },
+     symbolFloor: 40.5,
+     symbolRect: {
+       bottom: 247.125,
+       height: 40.5,
+       left: 763.71875,
+       right: 804.21875,
+       top: 206.625,
+       width: 40.5
+     },
+     text: 'Choose',
+     visibleRect: {
+       bottom: 295.984375,
+       height: 110,
+       left: 728.96875,
+       right: 838.96875,
+       top: 185.984375,
+       width: 110
+     }
+   },
+   {
+     failed: [
+       'fontSize'
+     ],
+     fontSize: 11.7,
+     hitBox: {
+       bottom: 382.96875,
+       height: 110,
+       left: 641.984375,
+       right: 751.984375,
+       top: 272.96875,
+       width: 110,
+       x: 641.984375,
+       y: 272.96875
+     },
+     symbolFloor: 40.5,
+     symbolRect: {
+       bottom: 334.109375,
+       height: 40.5,
+       left: 676.734375,
+       right: 717.234375,
+       top: 293.609375,
+       width: 40.5
+     },
+     text: 'Back',
+     visibleRect: {
+       bottom: 382.96875,
+       height: 110,
+       left: 641.984375,
+       right: 751.984375,
+       top: 272.96875,
+       width: 110
+     }
+   },
+   {
+     failed: [
+       'fontSize'
+     ],
+     fontSize: 11.7,
+     hitBox: {
+       bottom: 295.984375,
+       height: 110,
+       left: 555,
+       right: 665,
+       top: 185.984375,
+       width: 110,
+       x: 555,
+       y: 185.984375
+     },
+     symbolFloor: 40.5,
+     symbolRect: {
+       bottom: 247.125,
+       height: 40.5,
+       left: 589.75,
+       right: 630.25,
+       top: 206.625,
+       width: 40.5
+     },
+     text: 'Square',
+     visibleRect: {
+       bottom: 295.984375,
+       height: 110,
+       left: 555,
+       right: 665,
+       top: 185.984375,
+       width: 110
+     }
+   },
+   {
+     failed: [
+       'fontSize'
+     ],
+     fontSize: 11.7,
+     hitBox: {
+       bottom: 209,
+       height: 110,
+       left: 641.984375,
+       right: 751.984375,
+       top: 99,
+       width: 110,
+       x: 641.984375,
+       y: 99
+     },
+     symbolFloor: 40.5,
+     symbolRect: {
+       bottom: 160.140625,
+       height: 40.5,
+       left: 676.734375,
+       right: 717.234375,
+       top: 119.640625,
+       width: 40.5
+     },
+     text: 'Triangle',
+     visibleRect: {
+       bottom: 209,
+       height: 110,
+       left: 641.984375,
+       right: 751.984375,
+       top: 99,
+       width: 110
+     }
+   }
+ ]
- []

    at file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-04-setup.mjs:77:65
    at file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/postconditions.ts:11:19
    at Harness.check (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:150:17)
    at check (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/postconditions.ts:10:27)
    at file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/postconditions.ts:17:29
    at shot (file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-04-setup.mjs:77:13)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-04-setup.mjs:192:68
    at async deadline (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:231:16)
    at async Harness.step (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)
    at async setup (file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-04-setup.mjs:175:3)
  Evidence: [84-host-failure.png](84-host-failure.png), [85-phone1-failure.png](85-phone1-failure.png), [88-phone4-failure.png](88-phone4-failure.png), [91-phone7-failure.png](91-phone7-failure.png), [92-phone8-failure.png](92-phone8-failure.png), [89-phone5-failure.png](89-phone5-failure.png), [90-phone6-failure.png](90-phone6-failure.png), [86-phone2-failure.png](86-phone2-failure.png), [87-phone3-failure.png](87-phone3-failure.png)
- Expand categories in D-424 tabs and contain scrolling above Who’s in — R-04-setup.mjs assertion 77: AssertionError [ERR_ASSERTION]: categories-singapore-667: phone button failures: [{"text":"Choose","hitBox":{"x":556,"y":184.5,"left":556,"top":184.5,"right":654,"bottom":282.5,"width":98,"height":98},"visibleRect":{"left":556,"top":184.5,"right":654,"bottom":282.5,"width":98,"height":98},"fontSize":10.14,"symbolFloor":35.1,"symbolRect":{"width":35.09375,"height":35.09375,"left":587.453125,"top":202.859375,"right":622.546875,"bottom":237.953125},"failed":["fontSize"]},{"text":"Back","hitBox":{"x":477.5,"y":263,"left":477.5,"top":263,"right":575.5,"bottom":361,"width":98,"height":98},"visibleRect":{"left":477.5,"top":263,"right":575.5,"bottom":361,"width":98,"height":98},"fontSize":10.14,"symbolFloor":35.1,"symbolRect":{"width":35.09375,"height":35.09375,"left":508.953125,"top":281.359375,"right":544.046875,"bottom":316.453125},"failed":["fontSize"]},{"text":"Square","hitBox":{"x":399,"y":184.5,"left":399,"top":184.5,"right":497,"bottom":282.5,"width":98,"height":98},"visibleRect":{"left":399,"top":184.5,"right":497,"bottom":282.5,"width":98,"height":98},"fontSize":10.14,"symbolFloor":35.1,"symbolRect":{"width":35.09375,"height":35.09375,"left":430.453125,"top":202.859375,"right":465.546875,"bottom":237.953125},"failed":["fontSize"]},{"text":"Triangle","hitBox":{"x":477.5,"y":106,"left":477.5,"top":106,"right":575.5,"bottom":204,"width":98,"height":98},"visibleRect":{"left":477.5,"top":106,"right":575.5,"bottom":204,"width":98,"height":98},"fontSize":10.14,"symbolFloor":35.1,"symbolRect":{"width":35.09375,"height":35.09375,"left":508.953125,"top":124.359375,"right":544.046875,"bottom":159.453125},"failed":["fontSize"]}]
+ actual - expected

+ [
+   {
+     failed: [
+       'fontSize'
+     ],
+     fontSize: 10.14,
+     hitBox: {
+       bottom: 282.5,
+       height: 98,
+       left: 556,
+       right: 654,
+       top: 184.5,
+       width: 98,
+       x: 556,
+       y: 184.5
+     },
+     symbolFloor: 35.1,
+     symbolRect: {
+       bottom: 237.953125,
+       height: 35.09375,
+       left: 587.453125,
+       right: 622.546875,
+       top: 202.859375,
+       width: 35.09375
+     },
+     text: 'Choose',
+     visibleRect: {
+       bottom: 282.5,
+       height: 98,
+       left: 556,
+       right: 654,
+       top: 184.5,
+       width: 98
+     }
+   },
+   {
+     failed: [
+       'fontSize'
+     ],
+     fontSize: 10.14,
+     hitBox: {
+       bottom: 361,
+       height: 98,
+       left: 477.5,
+       right: 575.5,
+       top: 263,
+       width: 98,
+       x: 477.5,
+       y: 263
+     },
+     symbolFloor: 35.1,
+     symbolRect: {
+       bottom: 316.453125,
+       height: 35.09375,
+       left: 508.953125,
+       right: 544.046875,
+       top: 281.359375,
+       width: 35.09375
+     },
+     text: 'Back',
+     visibleRect: {
+       bottom: 361,
+       height: 98,
+       left: 477.5,
+       right: 575.5,
+       top: 263,
+       width: 98
+     }
+   },
+   {
+     failed: [
+       'fontSize'
+     ],
+     fontSize: 10.14,
+     hitBox: {
+       bottom: 282.5,
+       height: 98,
+       left: 399,
+       right: 497,
+       top: 184.5,
+       width: 98,
+       x: 399,
+       y: 184.5
+     },
+     symbolFloor: 35.1,
+     symbolRect: {
+       bottom: 237.953125,
+       height: 35.09375,
+       left: 430.453125,
+       right: 465.546875,
+       top: 202.859375,
+       width: 35.09375
+     },
+     text: 'Square',
+     visibleRect: {
+       bottom: 282.5,
+       height: 98,
+       left: 399,
+       right: 497,
+       top: 184.5,
+       width: 98
+     }
+   },
+   {
+     failed: [
+       'fontSize'
+     ],
+     fontSize: 10.14,
+     hitBox: {
+       bottom: 204,
+       height: 98,
+       left: 477.5,
+       right: 575.5,
+       top: 106,
+       width: 98,
+       x: 477.5,
+       y: 106
+     },
+     symbolFloor: 35.1,
+     symbolRect: {
+       bottom: 159.453125,
+       height: 35.09375,
+       left: 508.953125,
+       right: 544.046875,
+       top: 124.359375,
+       width: 35.09375
+     },
+     text: 'Triangle',
+     visibleRect: {
+       bottom: 204,
+       height: 98,
+       left: 477.5,
+       right: 575.5,
+       top: 106,
+       width: 98
+     }
+   }
+ ]
- []

    at file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-04-setup.mjs:77:65
    at file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/postconditions.ts:11:19
    at Harness.check (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:150:17)
    at check (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/postconditions.ts:10:27)
    at file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/postconditions.ts:17:29
    at shot (file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-04-setup.mjs:77:13)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-04-setup.mjs:192:68
    at async deadline (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:231:16)
    at async Harness.step (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)
    at async setup (file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-04-setup.mjs:175:3)
  Evidence: [97-host-failure.png](97-host-failure.png), [105-phone8-failure.png](105-phone8-failure.png), [102-phone5-failure.png](102-phone5-failure.png), [101-phone4-failure.png](101-phone4-failure.png), [99-phone2-failure.png](99-phone2-failure.png), [98-phone1-failure.png](98-phone1-failure.png), [103-phone6-failure.png](103-phone6-failure.png), [100-phone3-failure.png](100-phone3-failure.png), [104-phone7-failure.png](104-phone7-failure.png)
- Expand categories in D-424 tabs and contain scrolling above Who’s in — R-04-setup.mjs assertion 77: AssertionError [ERR_ASSERTION]: categories-singapore-844: phone button failures: [{"text":"Choose","hitBox":{"x":728.96875,"y":185.984375,"left":728.96875,"top":185.984375,"right":838.96875,"bottom":295.984375,"width":110,"height":110},"visibleRect":{"left":728.96875,"top":185.984375,"right":838.96875,"bottom":295.984375,"width":110,"height":110},"fontSize":11.7,"symbolFloor":40.5,"symbolRect":{"width":40.5,"height":40.5,"left":763.71875,"top":206.625,"right":804.21875,"bottom":247.125},"failed":["fontSize"]},{"text":"Back","hitBox":{"x":641.984375,"y":272.96875,"left":641.984375,"top":272.96875,"right":751.984375,"bottom":382.96875,"width":110,"height":110},"visibleRect":{"left":641.984375,"top":272.96875,"right":751.984375,"bottom":382.96875,"width":110,"height":110},"fontSize":11.7,"symbolFloor":40.5,"symbolRect":{"width":40.5,"height":40.5,"left":676.734375,"top":293.609375,"right":717.234375,"bottom":334.109375},"failed":["fontSize"]},{"text":"Square","hitBox":{"x":555,"y":185.984375,"left":555,"top":185.984375,"right":665,"bottom":295.984375,"width":110,"height":110},"visibleRect":{"left":555,"top":185.984375,"right":665,"bottom":295.984375,"width":110,"height":110},"fontSize":11.7,"symbolFloor":40.5,"symbolRect":{"width":40.5,"height":40.5,"left":589.75,"top":206.625,"right":630.25,"bottom":247.125},"failed":["fontSize"]},{"text":"Triangle","hitBox":{"x":641.984375,"y":99,"left":641.984375,"top":99,"right":751.984375,"bottom":209,"width":110,"height":110},"visibleRect":{"left":641.984375,"top":99,"right":751.984375,"bottom":209,"width":110,"height":110},"fontSize":11.7,"symbolFloor":40.5,"symbolRect":{"width":40.5,"height":40.5,"left":676.734375,"top":119.640625,"right":717.234375,"bottom":160.140625},"failed":["fontSize"]}]
+ actual - expected

+ [
+   {
+     failed: [
+       'fontSize'
+     ],
+     fontSize: 11.7,
+     hitBox: {
+       bottom: 295.984375,
+       height: 110,
+       left: 728.96875,
+       right: 838.96875,
+       top: 185.984375,
+       width: 110,
+       x: 728.96875,
+       y: 185.984375
+     },
+     symbolFloor: 40.5,
+     symbolRect: {
+       bottom: 247.125,
+       height: 40.5,
+       left: 763.71875,
+       right: 804.21875,
+       top: 206.625,
+       width: 40.5
+     },
+     text: 'Choose',
+     visibleRect: {
+       bottom: 295.984375,
+       height: 110,
+       left: 728.96875,
+       right: 838.96875,
+       top: 185.984375,
+       width: 110
+     }
+   },
+   {
+     failed: [
+       'fontSize'
+     ],
+     fontSize: 11.7,
+     hitBox: {
+       bottom: 382.96875,
+       height: 110,
+       left: 641.984375,
+       right: 751.984375,
+       top: 272.96875,
+       width: 110,
+       x: 641.984375,
+       y: 272.96875
+     },
+     symbolFloor: 40.5,
+     symbolRect: {
+       bottom: 334.109375,
+       height: 40.5,
+       left: 676.734375,
+       right: 717.234375,
+       top: 293.609375,
+       width: 40.5
+     },
+     text: 'Back',
+     visibleRect: {
+       bottom: 382.96875,
+       height: 110,
+       left: 641.984375,
+       right: 751.984375,
+       top: 272.96875,
+       width: 110
+     }
+   },
+   {
+     failed: [
+       'fontSize'
+     ],
+     fontSize: 11.7,
+     hitBox: {
+       bottom: 295.984375,
+       height: 110,
+       left: 555,
+       right: 665,
+       top: 185.984375,
+       width: 110,
+       x: 555,
+       y: 185.984375
+     },
+     symbolFloor: 40.5,
+     symbolRect: {
+       bottom: 247.125,
+       height: 40.5,
+       left: 589.75,
+       right: 630.25,
+       top: 206.625,
+       width: 40.5
+     },
+     text: 'Square',
+     visibleRect: {
+       bottom: 295.984375,
+       height: 110,
+       left: 555,
+       right: 665,
+       top: 185.984375,
+       width: 110
+     }
+   },
+   {
+     failed: [
+       'fontSize'
+     ],
+     fontSize: 11.7,
+     hitBox: {
+       bottom: 209,
+       height: 110,
+       left: 641.984375,
+       right: 751.984375,
+       top: 99,
+       width: 110,
+       x: 641.984375,
+       y: 99
+     },
+     symbolFloor: 40.5,
+     symbolRect: {
+       bottom: 160.140625,
+       height: 40.5,
+       left: 676.734375,
+       right: 717.234375,
+       top: 119.640625,
+       width: 40.5
+     },
+     text: 'Triangle',
+     visibleRect: {
+       bottom: 209,
+       height: 110,
+       left: 641.984375,
+       right: 751.984375,
+       top: 99,
+       width: 110
+     }
+   }
+ ]
- []

    at file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-04-setup.mjs:77:65
    at file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/postconditions.ts:11:19
    at Harness.check (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:150:17)
    at check (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/postconditions.ts:10:27)
    at file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/postconditions.ts:17:29
    at shot (file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-04-setup.mjs:77:13)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-04-setup.mjs:192:68
    at async deadline (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:231:16)
    at async Harness.step (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)
    at async setup (file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-04-setup.mjs:175:3)
  Evidence: [108-host-failure.png](108-host-failure.png), [111-phone3-failure.png](111-phone3-failure.png), [115-phone7-failure.png](115-phone7-failure.png), [113-phone5-failure.png](113-phone5-failure.png), [110-phone2-failure.png](110-phone2-failure.png), [116-phone8-failure.png](116-phone8-failure.png), [112-phone4-failure.png](112-phone4-failure.png), [109-phone1-failure.png](109-phone1-failure.png), [114-phone6-failure.png](114-phone6-failure.png)
- Expand categories in D-424 tabs and contain scrolling above Who’s in — R-04-setup.mjs assertion 77: AssertionError [ERR_ASSERTION]: categories-group-844: phone button failures: [{"text":"Choose","hitBox":{"x":728.96875,"y":185.984375,"left":728.96875,"top":185.984375,"right":838.96875,"bottom":295.984375,"width":110,"height":110},"visibleRect":{"left":728.96875,"top":185.984375,"right":838.96875,"bottom":295.984375,"width":110,"height":110},"fontSize":11.7,"symbolFloor":40.5,"symbolRect":{"width":40.5,"height":40.5,"left":763.71875,"top":206.625,"right":804.21875,"bottom":247.125},"failed":["fontSize"]},{"text":"Back","hitBox":{"x":641.984375,"y":272.96875,"left":641.984375,"top":272.96875,"right":751.984375,"bottom":382.96875,"width":110,"height":110},"visibleRect":{"left":641.984375,"top":272.96875,"right":751.984375,"bottom":382.96875,"width":110,"height":110},"fontSize":11.7,"symbolFloor":40.5,"symbolRect":{"width":40.5,"height":40.5,"left":676.734375,"top":293.609375,"right":717.234375,"bottom":334.109375},"failed":["fontSize"]},{"text":"Square","hitBox":{"x":555,"y":185.984375,"left":555,"top":185.984375,"right":665,"bottom":295.984375,"width":110,"height":110},"visibleRect":{"left":555,"top":185.984375,"right":665,"bottom":295.984375,"width":110,"height":110},"fontSize":11.7,"symbolFloor":40.5,"symbolRect":{"width":40.5,"height":40.5,"left":589.75,"top":206.625,"right":630.25,"bottom":247.125},"failed":["fontSize"]},{"text":"Triangle","hitBox":{"x":641.984375,"y":99,"left":641.984375,"top":99,"right":751.984375,"bottom":209,"width":110,"height":110},"visibleRect":{"left":641.984375,"top":99,"right":751.984375,"bottom":209,"width":110,"height":110},"fontSize":11.7,"symbolFloor":40.5,"symbolRect":{"width":40.5,"height":40.5,"left":676.734375,"top":119.640625,"right":717.234375,"bottom":160.140625},"failed":["fontSize"]}]
+ actual - expected

+ [
+   {
+     failed: [
+       'fontSize'
+     ],
+     fontSize: 11.7,
+     hitBox: {
+       bottom: 295.984375,
+       height: 110,
+       left: 728.96875,
+       right: 838.96875,
+       top: 185.984375,
+       width: 110,
+       x: 728.96875,
+       y: 185.984375
+     },
+     symbolFloor: 40.5,
+     symbolRect: {
+       bottom: 247.125,
+       height: 40.5,
+       left: 763.71875,
+       right: 804.21875,
+       top: 206.625,
+       width: 40.5
+     },
+     text: 'Choose',
+     visibleRect: {
+       bottom: 295.984375,
+       height: 110,
+       left: 728.96875,
+       right: 838.96875,
+       top: 185.984375,
+       width: 110
+     }
+   },
+   {
+     failed: [
+       'fontSize'
+     ],
+     fontSize: 11.7,
+     hitBox: {
+       bottom: 382.96875,
+       height: 110,
+       left: 641.984375,
+       right: 751.984375,
+       top: 272.96875,
+       width: 110,
+       x: 641.984375,
+       y: 272.96875
+     },
+     symbolFloor: 40.5,
+     symbolRect: {
+       bottom: 334.109375,
+       height: 40.5,
+       left: 676.734375,
+       right: 717.234375,
+       top: 293.609375,
+       width: 40.5
+     },
+     text: 'Back',
+     visibleRect: {
+       bottom: 382.96875,
+       height: 110,
+       left: 641.984375,
+       right: 751.984375,
+       top: 272.96875,
+       width: 110
+     }
+   },
+   {
+     failed: [
+       'fontSize'
+     ],
+     fontSize: 11.7,
+     hitBox: {
+       bottom: 295.984375,
+       height: 110,
+       left: 555,
+       right: 665,
+       top: 185.984375,
+       width: 110,
+       x: 555,
+       y: 185.984375
+     },
+     symbolFloor: 40.5,
+     symbolRect: {
+       bottom: 247.125,
+       height: 40.5,
+       left: 589.75,
+       right: 630.25,
+       top: 206.625,
+       width: 40.5
+     },
+     text: 'Square',
+     visibleRect: {
+       bottom: 295.984375,
+       height: 110,
+       left: 555,
+       right: 665,
+       top: 185.984375,
+       width: 110
+     }
+   },
+   {
+     failed: [
+       'fontSize'
+     ],
+     fontSize: 11.7,
+     hitBox: {
+       bottom: 209,
+       height: 110,
+       left: 641.984375,
+       right: 751.984375,
+       top: 99,
+       width: 110,
+       x: 641.984375,
+       y: 99
+     },
+     symbolFloor: 40.5,
+     symbolRect: {
+       bottom: 160.140625,
+       height: 40.5,
+       left: 676.734375,
+       right: 717.234375,
+       top: 119.640625,
+       width: 40.5
+     },
+     text: 'Triangle',
+     visibleRect: {
+       bottom: 209,
+       height: 110,
+       left: 641.984375,
+       right: 751.984375,
+       top: 99,
+       width: 110
+     }
+   }
+ ]
- []

    at file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-04-setup.mjs:77:65
    at file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/postconditions.ts:11:19
    at Harness.check (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:150:17)
    at check (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/postconditions.ts:10:27)
    at file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/postconditions.ts:17:29
    at shot (file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-04-setup.mjs:77:13)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-04-setup.mjs:210:5
    at async deadline (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:231:16)
    at async Harness.step (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:170:26)
    at async setup (file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/R-04-setup.mjs:175:3)
  Evidence: [120-host-failure.png](120-host-failure.png), [121-phone1-failure.png](121-phone1-failure.png), [123-phone3-failure.png](123-phone3-failure.png), [125-phone5-failure.png](125-phone5-failure.png), [124-phone4-failure.png](124-phone4-failure.png), [126-phone6-failure.png](126-phone6-failure.png), [128-phone8-failure.png](128-phone8-failure.png), [127-phone7-failure.png](127-phone7-failure.png), [122-phone2-failure.png](122-phone2-failure.png)

Independent step failures:
None

Room creation failure diagnostics (console, pairing requests and WebSockets, including timing):
None

Expected errors (count):
None

## Real server

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![01-phone1-setup-leader-default-667-button-failures.jpg](01-phone1-setup-leader-default-667-button-failures.jpg) | | |
| ![02-host-failure.png](02-host-failure.png) | | |
| ![09-phone7-failure.png](09-phone7-failure.png) | | |
| ![08-phone6-failure.png](08-phone6-failure.png) | | |
| ![05-phone3-failure.png](05-phone3-failure.png) | | |
| ![06-phone4-failure.png](06-phone4-failure.png) | | |
| ![07-phone5-failure.png](07-phone5-failure.png) | | |
| ![03-phone1-failure.png](03-phone1-failure.png) | | |
| ![10-phone8-failure.png](10-phone8-failure.png) | | |
| ![04-phone2-failure.png](04-phone2-failure.png) | | |
| ![11-phone1-setup-leader-default-667.jpg](11-phone1-setup-leader-default-667.jpg) | | |
| ![12-phone1-setup-leader-default-844-button-failures.jpg](12-phone1-setup-leader-default-844-button-failures.jpg) | | |
| ![16-phone3-failure.png](16-phone3-failure.png) | | |
| ![17-phone4-failure.png](17-phone4-failure.png) | | |
| ![14-phone1-failure.png](14-phone1-failure.png) | | |
| ![15-phone2-failure.png](15-phone2-failure.png) | | |
| ![13-host-failure.png](13-host-failure.png) | | |
| ![18-phone5-failure.png](18-phone5-failure.png) | | |
| ![20-phone7-failure.png](20-phone7-failure.png) | | |
| ![19-phone6-failure.png](19-phone6-failure.png) | | |
| ![21-phone8-failure.png](21-phone8-failure.png) | | |
| ![22-phone1-setup-leader-default-844.jpg](22-phone1-setup-leader-default-844.jpg) | | |
| ![23-phone2-setup-watcher-667-button-failures.jpg](23-phone2-setup-watcher-667-button-failures.jpg) | | |
| ![24-host-failure.png](24-host-failure.png) | | |
| ![32-phone8-failure.png](32-phone8-failure.png) | | |
| ![28-phone4-failure.png](28-phone4-failure.png) | | |
| ![31-phone7-failure.png](31-phone7-failure.png) | | |
| ![26-phone2-failure.png](26-phone2-failure.png) | | |
| ![30-phone6-failure.png](30-phone6-failure.png) | | |
| ![25-phone1-failure.png](25-phone1-failure.png) | | |
| ![27-phone3-failure.png](27-phone3-failure.png) | | |
| ![29-phone5-failure.png](29-phone5-failure.png) | | |
| ![33-phone2-setup-watcher-667.jpg](33-phone2-setup-watcher-667.jpg) | | |
| ![34-phone2-setup-watcher-844-button-failures.jpg](34-phone2-setup-watcher-844-button-failures.jpg) | | |
| ![35-host-failure.png](35-host-failure.png) | | |
| ![37-phone2-failure.png](37-phone2-failure.png) | | |
| ![42-phone7-failure.png](42-phone7-failure.png) | | |
| ![39-phone4-failure.png](39-phone4-failure.png) | | |
| ![40-phone5-failure.png](40-phone5-failure.png) | | |
| ![41-phone6-failure.png](41-phone6-failure.png) | | |
| ![36-phone1-failure.png](36-phone1-failure.png) | | |
| ![38-phone3-failure.png](38-phone3-failure.png) | | |
| ![43-phone8-failure.png](43-phone8-failure.png) | | |
| ![44-phone2-setup-watcher-844.jpg](44-phone2-setup-watcher-844.jpg) | | |
| ![45-host-setup-tv-default.jpg](45-host-setup-tv-default.jpg) | | |
| ![46-host-setup-tv-default-720.jpg](46-host-setup-tv-default-720.jpg) | | |
| ![47-phone1-peek-poker-rounds-leader-667-button-failures.jpg](47-phone1-peek-poker-rounds-leader-667-button-failures.jpg) | | |
| ![48-host-failure.png](48-host-failure.png) | | |
| ![49-phone1-failure.png](49-phone1-failure.png) | | |
| ![50-phone2-failure.png](50-phone2-failure.png) | | |
| ![54-phone6-failure.png](54-phone6-failure.png) | | |
| ![53-phone5-failure.png](53-phone5-failure.png) | | |
| ![55-phone7-failure.png](55-phone7-failure.png) | | |
| ![52-phone4-failure.png](52-phone4-failure.png) | | |
| ![56-phone8-failure.png](56-phone8-failure.png) | | |
| ![51-phone3-failure.png](51-phone3-failure.png) | | |
| ![57-phone1-peek-poker-rounds-leader-667.jpg](57-phone1-peek-poker-rounds-leader-667.jpg) | | |
| ![58-host-peek-poker-rounds-tv.jpg](58-host-peek-poker-rounds-tv.jpg) | | |
| ![59-phone1-tabao-no-settings-leader-844-button-failures.jpg](59-phone1-tabao-no-settings-leader-844-button-failures.jpg) | | |
| ![65-phone5-failure.png](65-phone5-failure.png) | | |
| ![66-phone6-failure.png](66-phone6-failure.png) | | |
| ![67-phone7-failure.png](67-phone7-failure.png) | | |
| ![62-phone2-failure.png](62-phone2-failure.png) | | |
| ![61-phone1-failure.png](61-phone1-failure.png) | | |
| ![64-phone4-failure.png](64-phone4-failure.png) | | |
| ![63-phone3-failure.png](63-phone3-failure.png) | | |
| ![60-host-failure.png](60-host-failure.png) | | |
| ![68-phone8-failure.png](68-phone8-failure.png) | | |
| ![69-phone1-tabao-no-settings-leader-844.jpg](69-phone1-tabao-no-settings-leader-844.jpg) | | |
| ![70-host-categories-world-top-tv-1080.jpg](70-host-categories-world-top-tv-1080.jpg) | | |
| ![71-host-categories-world-bottom-tv-1080.jpg](71-host-categories-world-bottom-tv-1080.jpg) | | |
| ![72-phone1-categories-world-667-button-failures.jpg](72-phone1-categories-world-667-button-failures.jpg) | | |
| ![73-host-failure.png](73-host-failure.png) | | |
| ![76-phone3-failure.png](76-phone3-failure.png) | | |
| ![79-phone6-failure.png](79-phone6-failure.png) | | |
| ![78-phone5-failure.png](78-phone5-failure.png) | | |
| ![74-phone1-failure.png](74-phone1-failure.png) | | |
| ![80-phone7-failure.png](80-phone7-failure.png) | | |
| ![75-phone2-failure.png](75-phone2-failure.png) | | |
| ![81-phone8-failure.png](81-phone8-failure.png) | | |
| ![77-phone4-failure.png](77-phone4-failure.png) | | |
| ![82-phone1-categories-world-667.jpg](82-phone1-categories-world-667.jpg) | | |
| ![83-phone1-categories-world-844-button-failures.jpg](83-phone1-categories-world-844-button-failures.jpg) | | |
| ![84-host-failure.png](84-host-failure.png) | | |
| ![85-phone1-failure.png](85-phone1-failure.png) | | |
| ![88-phone4-failure.png](88-phone4-failure.png) | | |
| ![91-phone7-failure.png](91-phone7-failure.png) | | |
| ![92-phone8-failure.png](92-phone8-failure.png) | | |
| ![89-phone5-failure.png](89-phone5-failure.png) | | |
| ![90-phone6-failure.png](90-phone6-failure.png) | | |
| ![86-phone2-failure.png](86-phone2-failure.png) | | |
| ![87-phone3-failure.png](87-phone3-failure.png) | | |
| ![93-phone1-categories-world-844.jpg](93-phone1-categories-world-844.jpg) | | |
| ![94-host-categories-singapore-top-tv-1080.jpg](94-host-categories-singapore-top-tv-1080.jpg) | | |
| ![95-host-categories-singapore-bottom-tv-1080.jpg](95-host-categories-singapore-bottom-tv-1080.jpg) | | |
| ![96-phone1-categories-singapore-667-button-failures.jpg](96-phone1-categories-singapore-667-button-failures.jpg) | | |
| ![97-host-failure.png](97-host-failure.png) | | |
| ![105-phone8-failure.png](105-phone8-failure.png) | | |
| ![102-phone5-failure.png](102-phone5-failure.png) | | |
| ![101-phone4-failure.png](101-phone4-failure.png) | | |
| ![99-phone2-failure.png](99-phone2-failure.png) | | |
| ![98-phone1-failure.png](98-phone1-failure.png) | | |
| ![103-phone6-failure.png](103-phone6-failure.png) | | |
| ![100-phone3-failure.png](100-phone3-failure.png) | | |
| ![104-phone7-failure.png](104-phone7-failure.png) | | |
| ![106-phone1-categories-singapore-667.jpg](106-phone1-categories-singapore-667.jpg) | | |
| ![107-phone1-categories-singapore-844-button-failures.jpg](107-phone1-categories-singapore-844-button-failures.jpg) | | |
| ![108-host-failure.png](108-host-failure.png) | | |
| ![111-phone3-failure.png](111-phone3-failure.png) | | |
| ![115-phone7-failure.png](115-phone7-failure.png) | | |
| ![113-phone5-failure.png](113-phone5-failure.png) | | |
| ![110-phone2-failure.png](110-phone2-failure.png) | | |
| ![116-phone8-failure.png](116-phone8-failure.png) | | |
| ![112-phone4-failure.png](112-phone4-failure.png) | | |
| ![109-phone1-failure.png](109-phone1-failure.png) | | |
| ![114-phone6-failure.png](114-phone6-failure.png) | | |
| ![117-phone1-categories-singapore-844.jpg](117-phone1-categories-singapore-844.jpg) | | |
| ![118-host-categories-focus-reduced-tv.jpg](118-host-categories-focus-reduced-tv.jpg) | | |
| ![119-phone1-categories-group-844-button-failures.jpg](119-phone1-categories-group-844-button-failures.jpg) | | |
| ![120-host-failure.png](120-host-failure.png) | | |
| ![121-phone1-failure.png](121-phone1-failure.png) | | |
| ![123-phone3-failure.png](123-phone3-failure.png) | | |
| ![125-phone5-failure.png](125-phone5-failure.png) | | |
| ![124-phone4-failure.png](124-phone4-failure.png) | | |
| ![126-phone6-failure.png](126-phone6-failure.png) | | |
| ![128-phone8-failure.png](128-phone8-failure.png) | | |
| ![127-phone7-failure.png](127-phone7-failure.png) | | |
| ![122-phone2-failure.png](122-phone2-failure.png) | | |
| ![129-phone1-categories-group-844.jpg](129-phone1-categories-group-844.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |

# K-03-buttons UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs -- K-03-buttons --phones 1 --out k13-r1`
Commit: `3b677ad094c6ed589995b382db7da0a9d2d3992e`
Viewports: 667×375, 844×390, 932×430

| Timing | ms | Status |
|---|---:|---|
| layout-667x375 | 1274.6 | completed |
| layout-844x390 | 348.4 | completed |
| layout-932x430 | 368.4 | completed |
| Press vibrates once with HAPTIC_TICK_MS; release does not | 192.1 | completed |
| Empty D-pad centre captures a slide onto Right | 316.7 | completed |
| Cross stays held moving from 2 px inside rim to 1 px inside | 247.3 | completed |
| Two simultaneous face presses and first-frame feedback | 367.4 | completed |
| Twenty first-animation-frame samples across controls | 1199.4 | completed |
| Release strip begins while held and eases out | 581.6 | completed |
| Release run notes: 1 intermediate pre-capture samples (0.97 < scale < 0.995); samples lag the picture by one frame; per-frame pre-capture scales [0.97,0.97,0.986469,0.997359,0.999561,0.999972,1,1,1,1,1,1] | 0.1 | completed |
| Close-up Cross held and at rest, side by side | 339.1 | completed |
| Trusted touchCancel and hidden visibility release held inputs | 57.7 | completed |
| D-pad slide switches directions | 430.6 | completed |
| Reduced motion retains immediate pressed state | 333.7 | completed |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
None

Room creation failure diagnostics (console, pairing requests and WebSockets, including timing):
None

Expected errors (count):
None

## Real server

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![01-phone1-layout-667.jpg](01-phone1-layout-667.jpg) | | |
| ![02-phone1-layout-844.jpg](02-phone1-layout-844.jpg) | | |
| ![03-phone1-layout-932.jpg](03-phone1-layout-932.jpg) | | |
| ![25-phone1-dpad-switched.jpg](25-phone1-dpad-switched.jpg) | | |
| ![26-phone1-reduced-motion-held.jpg](26-phone1-reduced-motion-held.jpg) | | |

## Strips

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![08-strip-press-first-frame.jpg](08-strip-press-first-frame.jpg) | | |
| ![21-strip-release.jpg](21-strip-release.jpg) | | |
| ![24-strip-cross-held-left-rest-right-close-up.jpg](24-strip-cross-held-left-rest-right-close-up.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |

# K-10-selected-card UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Every still and strip looked at by the integrator on 2026-11-20.

Command: `node tools/uat/run.mjs -- K-10-selected-card --phones 2 --out f11-round3`
Commit: `01fbc40af402e440aaa5ae03d9b798328e62a8ca`
Viewports: 667×375, 844×390

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 2104.2 | completed |
| Room created and two phones seated through real pairing | 2901.5 | completed |
| PP-005: start Peek Poker and reach the private pick phase | 4450.3 | completed |
| PP-005: 667 × 375, 1 selected | 338.7 | completed |
| PP-005: 667 × 375, 2 selected | 246.1 | completed |
| PP-005: 844 × 390, 1 selected | 311.0 | completed |
| PP-005: 844 × 390, 2 selected | 232.0 | completed |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
None

Room creation failure diagnostics (console, pairing requests and WebSockets, including timing):
None

Expected errors (count):
None

## Real server

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![01-phone1-phone1-667x375-1-selected.jpg](01-phone1-phone1-667x375-1-selected.jpg) | 667 × 375, one card picked: tick on it, Lock in disabled | Integrator, 2026-11-20 |
| ![02-phone1-phone1-667x375-2-selected.jpg](02-phone1-phone1-667x375-2-selected.jpg) | 667 × 375, two picked: two ticks, Lock in enabled | Integrator, 2026-11-20 |
| ![03-phone1-phone1-844x390-1-selected.jpg](03-phone1-phone1-844x390-1-selected.jpg) | 844 × 390, one picked | Integrator, 2026-11-20 |
| ![04-phone1-phone1-844x390-2-selected.jpg](04-phone1-phone1-844x390-2-selected.jpg) | 844 × 390, two picked, Lock in enabled | Integrator, 2026-11-20 |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| PP-005: a picked card shows a tick, at both landscape sizes | Pass | 01–04 |
| Lock in only once two are picked | Pass | 01–04 |

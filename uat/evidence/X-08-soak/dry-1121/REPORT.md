# X-08-soak UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node --expose-gc tools/perf/run.mjs X-08-soak --phones 8 --headless --out dry-1121`
Commit: `bbc3db2c8d026aa095789b9b89b888abf97e5840`
Viewports: 1920×1080, 844×390

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1354.9 | completed |
| Join Soak 1 | 245.6 | completed |
| Join Soak 2 | 244.2 | completed |
| Join Soak 3 | 256.2 | completed |
| Join Soak 4 | 239.3 | completed |
| Join Soak 5 | 237.4 | completed |
| Join Soak 6 | 243.5 | completed |
| Join Soak 7 | 237.7 | completed |
| Join Soak 8 | 240.7 | completed |
| Soak 1 | 114.4 | joined |
| Soak 2 | 118.3 | joined |
| Soak 3 | 108.5 | joined |
| Soak 4 | 120.0 | joined |
| Soak 5 | 118.1 | joined |
| Soak 6 | 119.8 | joined |
| Soak 7 | 118.1 | joined |
| Soak 8 | 120.7 | joined |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
None

Room creation failure diagnostics (console, pairing requests and WebSockets, including timing):
None

Expected errors (count):
None

## Real server

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![01-host-soak-host.jpg](01-host-soak-host.jpg) | | |
| ![02-phone1-soak-phone.jpg](02-phone1-soak-phone.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |

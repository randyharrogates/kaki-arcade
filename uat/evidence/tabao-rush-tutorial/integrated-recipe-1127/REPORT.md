# tabao-rush-tutorial UAT evidence

Status: **completed-awaiting-visual-review**

Host browser: chrome 158.0.8127.37
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node --expose-gc tools/perf/run.mjs tabao-rush-tutorial --phones 8 --build development --host-browser chrome --headed --out integrated-recipe-1127`
Commit: `40bf302960a344b5140f136c22b26e24d670daed`
Viewports: 

| Timing | ms | Status |
|---|---:|---|
| Tutorial, leader skip and real-round texture hand-off | 19993.5 | completed |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
None

Soft check failures:
None

Independent step failures:
None

Room creation failure diagnostics (console, pairing requests and WebSockets, including timing):
None

Expected errors (count):
None



| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |

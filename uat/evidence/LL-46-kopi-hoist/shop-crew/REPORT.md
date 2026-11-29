# LL-46-kopi-hoist UAT evidence

Status: **passed after visual review**

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

The integrator inspected both host captures from this run.

Command: `node tools/uat/run.mjs -- LL-46-kopi-hoist --phones 2 --out shop-crew`
Commit: `f3edf56a7c9ea10df719cc385b12402d0e362ce7`
Viewports: 1920×1080

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1236.6 | completed |
| Join Mei | 368.4 | completed |
| Join Ben | 239.3 | completed |
| Open TV picker | 154.7 | completed |
| TV game highlight moves | 187.9 | completed |
| TV game highlight moves | 164.0 | completed |
| TV game highlight moves | 164.4 | completed |
| TV game highlight moves | 167.3 | completed |
| TV expands game | 199.9 | completed |
| Change Job to 2. Shophouse Shuffle | 170.1 | completed |
| Focus ○ Start | 180.1 | completed |
| Focus ○ Start | 181.3 | completed |
| Start selected game | 182.7 | completed |
| Mei | 206.8 | joined |
| Ben | 120.7 | joined |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- Open TV picker: Open TV picker presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV expands game: TV expands game presses: 1
- Change Job to 2. Shophouse Shuffle: Change Job to 2. Shophouse Shuffle presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1

Soft check failures:
None

Independent step failures:
None

Room creation failure diagnostics (console, pairing requests and WebSockets, including timing):
None

Expected errors (count):
None

## Real server

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![01-host-kopi-tins-at-loading-floor.jpg](01-host-kopi-tins-at-loading-floor.jpg) | Stock has arrived at the downstairs bay, with the sender upstairs. | Codex |
| ![02-host-receiver-takes-the-stock.jpg](02-host-receiver-takes-the-stock.jpg) | The receiver grips the tins while the hook returns. | Codex |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| Two controllers sent and received the same stock. | Pass | Host captures and controller assertions |

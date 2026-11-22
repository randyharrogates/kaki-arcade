# C-11-team-setup UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs C-11-team-setup --phones 4 --timeout-min 20 --max-mb 32 --out rerun16-1123`
Commit: `f48564ea95807c004fa8b6a658fb0d261d0a29f6`
Viewports: 844×390, 1920×1080, 667×375

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1345.1 | completed |
| TV game highlight moves | 198.1 | completed |
| TV game highlight moves | 178.1 | completed |
| TV expands game | 37.5 | completed |
| Focus Teams | 126.9 | completed |
| Focus Teams | 213.4 | completed |
| Focus Teams | 214.6 | completed |
| Focus Teams | 209.5 | completed |
| TV Teams toggles | 35.3 | completed |
| Focus ○ Start | 126.6 | completed |
| Start selected game | 53.9 | completed |
| Optional teams default off; balanced automatic split | 3134.0 | completed |
| Focus team marker 2 | 117.4 | completed |
| Focus team marker 2 | 215.9 | completed |
| Pick up TV marker | 31.2 | completed |
| Move held TV marker | 32.0 | completed |
| Drop TV marker | 252.9 | completed |
| Switch and refusal, then leader move | 2512.6 | completed |
| Pick up TV marker | 21.5 | completed |
| Move held TV marker | 1.9 | completed |
| Drop TV marker | 246.6 | completed |
| Focus team marker 1 | 136.1 | completed |
| Pick up TV marker | 32.1 | completed |
| Move held TV marker | 29.8 | completed |
| Drop TV marker | 249.8 | completed |
| Pick up TV marker | 248.2 | completed |
| Move held TV marker | 31.8 | completed |
| Drop TV marker | 247.5 | completed |
| Pick up TV marker | 122.0 | completed |
| Move held TV marker | 30.7 | completed |
| Drop TV marker | 248.5 | completed |
| Pick up TV marker | 121.5 | completed |
| Move held TV marker | 32.1 | completed |
| Drop TV marker | 247.6 | completed |
| Pick up TV marker | 20.9 | completed |
| Move held TV marker | 33.9 | completed |
| Drop TV marker | 249.5 | completed |
| Pick up TV marker | 119.4 | completed |
| Move held TV marker | 32.8 | completed |
| Drop TV marker | 246.6 | completed |
| Both phone sizes, including the leader move list | 3895.1 | completed |
| Leave and join during setup | 842.0 | completed |
| Focus TV team Start | 112.1 | completed |
| Focus TV team Start | 214.6 | completed |
| Start team match | 260.5 | completed |
| Start Rabakz with teams | 1310.2 | completed |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV expands game: TV expands game presses: 1
- Focus Teams: Focus Teams presses: 1
- Focus Teams: Focus Teams presses: 1
- Focus Teams: Focus Teams presses: 1
- Focus Teams: Focus Teams presses: 1
- TV Teams toggles: TV Teams toggles presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- Focus team marker 2: Focus team marker 2 presses: 1
- Focus team marker 2: Focus team marker 2 presses: 1
- Pick up TV marker: Pick up TV marker presses: 1
- Move held TV marker: Move held TV marker presses: 1
- Drop TV marker: Drop TV marker presses: 1
- Switch and refusal, then leader move: Own seat 1 to team 1 presses: 1
- Switch and refusal, then leader move: Own seat 1 to team 0 presses: 1
- Switch and refusal, then leader move: Own seat 1 to team 1 presses #2: 1
- Switch and refusal, then leader move: Own seat 3 to team 1 presses: 1
- Switch and refusal, then leader move: Own seat 2 to team 1 refusal presses: 1
- Pick up TV marker: Pick up TV marker presses: 1
- Move held TV marker: Move held TV marker presses: 0 — no press needed, already in state
- Drop TV marker: Drop TV marker presses: 1
- Focus team marker 1: Focus team marker 1 presses: 1
- Pick up TV marker: Pick up TV marker presses: 1
- Move held TV marker: Move held TV marker presses: 1
- Drop TV marker: Drop TV marker presses: 1
- Pick up TV marker: Pick up TV marker presses: 1
- Move held TV marker: Move held TV marker presses: 1
- Drop TV marker: Drop TV marker presses: 1
- Pick up TV marker: Pick up TV marker presses: 1
- Move held TV marker: Move held TV marker presses: 1
- Drop TV marker: Drop TV marker presses: 1
- Pick up TV marker: Pick up TV marker presses: 1
- Move held TV marker: Move held TV marker presses: 1
- Drop TV marker: Drop TV marker presses: 1
- Pick up TV marker: Pick up TV marker presses: 1
- Move held TV marker: Move held TV marker presses: 1
- Drop TV marker: Drop TV marker presses: 1
- Pick up TV marker: Pick up TV marker presses: 1
- Move held TV marker: Move held TV marker presses: 1
- Drop TV marker: Drop TV marker presses: 1
- Focus TV team Start: Focus TV team Start presses: 1
- Focus TV team Start: Focus TV team Start presses: 1
- Start team match: Start team match presses: 1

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
| ![01-phone1-teams-off-toggle.jpg](01-phone1-teams-off-toggle.jpg) | | |
| ![02-phone1-teams-on-toggle.jpg](02-phone1-teams-on-toggle.jpg) | | |
| ![03-host-automatic-split.jpg](03-host-automatic-split.jpg) | | |
| ![04-host-maximum-length-name-tv.jpg](04-host-maximum-length-name-tv.jpg) | | |
| ![12-phone2-moved-player-phone.jpg](12-phone2-moved-player-phone.jpg) | | |
| ![13-phone1-leader-grid-after-move.jpg](13-phone1-leader-grid-after-move.jpg) | | |
| ![14-host-leader-move.jpg](14-host-leader-move.jpg) | | |
| ![15-host-reduced-motion-switch.jpg](15-host-reduced-motion-switch.jpg) | | |
| ![16-phone2-refusal-tapping-phone.jpg](16-phone2-refusal-tapping-phone.jpg) | | |
| ![17-phone1-refusal-other-phone.jpg](17-phone1-refusal-other-phone.jpg) | | |
| ![18-host-refusal-tv.jpg](18-host-refusal-tv.jpg) | | |
| ![19-phone1-teams-667-leader.jpg](19-phone1-teams-667-leader.jpg) | | |
| ![20-host-move-players-667.jpg](20-host-move-players-667.jpg) | | |
| ![21-host-move-players-3-1-667.jpg](21-host-move-players-3-1-667.jpg) | | |
| ![22-host-move-players-refusal-667.jpg](22-host-move-players-refusal-667.jpg) | | |
| ![23-host-move-players-refusal-cleared-667.jpg](23-host-move-players-refusal-cleared-667.jpg) | | |
| ![24-host-move-players-balanced-667.jpg](24-host-move-players-balanced-667.jpg) | | |
| ![25-phone1-teams-844-leader.jpg](25-phone1-teams-844-leader.jpg) | | |
| ![26-host-move-players-844.jpg](26-host-move-players-844.jpg) | | |
| ![27-host-move-players-3-1-844.jpg](27-host-move-players-3-1-844.jpg) | | |
| ![28-host-move-players-balanced-844.jpg](28-host-move-players-balanced-844.jpg) | | |
| ![29-phone2-teams-667-player.jpg](29-phone2-teams-667-player.jpg) | | |
| ![30-phone2-teams-844-player.jpg](30-phone2-teams-844-player.jpg) | | |
| ![31-host-leave-during-setup.jpg](31-host-leave-during-setup.jpg) | | |
| ![32-host-join-during-setup.jpg](32-host-join-during-setup.jpg) | | |
| ![33-host-rabakz-team-game.jpg](33-host-rabakz-team-game.jpg) | unsettled (live animation) | |
| ![34-phone1-rabakz-team-controller.jpg](34-phone1-rabakz-team-controller.jpg) | unsettled (live animation) | |

## Strips

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![11-strip-switch-arc.jpg](11-strip-switch-arc.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |

# R-06-solo-best UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs R-06-solo-best --phones 1 --timeout-min 20 --max-mb 32 --out rerun14-1122`
Commit: `6aa43014ed0c4c6f3010da199420b31dfab854d6`
Viewports: 1920×1080, 844×390

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1222.4 | completed |
| Solo match 1 with seed 42 | 49040.6 | completed |
| Solo match 2 with seed 42 | 46461.6 | completed |
| Solo match 3 with seed 42 | 46143.0 | completed |
| Solo match 4 with seed 42 | 46610.0 | completed |
| R-06-solo-best post-condition 165 | 0.1 | completed |
| Create room through host page | 885.5 | completed |
| R-06-solo-best post-condition 193 | 579.2 | completed |
| R-06-solo-best post-condition 195 | 32.9 | completed |
| R-06-solo-best post-condition 236 | 0.1 | completed |
| R-06-solo-best post-condition 237 | 0.0 | completed |
| R-06-solo-best rendering 241 | 0.0 | completed |
| RZ-013 running join keeps the solo best unchanged | 160803.4 | completed |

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

## Real server

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![01-host-match-1-start-tv.jpg](01-host-match-1-start-tv.jpg) | unsettled (live animation) | |
| ![15-host-match-1-end-tv.jpg](15-host-match-1-end-tv.jpg) | | |
| ![16-host-match-2-start-tv.jpg](16-host-match-2-start-tv.jpg) | unsettled (live animation) | |
| ![17-host-match-2-reveal-best-tv.jpg](17-host-match-2-reveal-best-tv.jpg) | | |
| ![31-host-match-2-end-tv.jpg](31-host-match-2-end-tv.jpg) | | |
| ![32-host-match-3-start-tv.jpg](32-host-match-3-start-tv.jpg) | unsettled (live animation) | |
| ![33-host-match-3-end-tv.jpg](33-host-match-3-end-tv.jpg) | | |
| ![34-host-match-4-start-tv.jpg](34-host-match-4-start-tv.jpg) | unsettled (live animation) | |
| ![35-host-match-4-end-tv.jpg](35-host-match-4-end-tv.jpg) | | |
| ![36-host-long-best-status-tv.jpg](36-host-long-best-status-tv.jpg) | unsettled (live animation) | |
| ![37-host-friend-waiting-tv.jpg](37-host-friend-waiting-tv.jpg) | unsettled (live animation) | |
| ![38-phone2-friend-waiting-phone.jpg](38-phone2-friend-waiting-phone.jpg) | unsettled (live animation) | |
| ![39-host-friend-playing-tv.jpg](39-host-friend-playing-tv.jpg) | unsettled (live animation) | |
| ![40-phone2-friend-playing-phone.jpg](40-phone2-friend-playing-phone.jpg) | unsettled (live animation) | |
| ![41-host-two-player-no-best-tv.jpg](41-host-two-player-no-best-tv.jpg) | unsettled (live animation) | |
| ![42-host-two-player-final-no-best-tv.jpg](42-host-two-player-final-no-best-tv.jpg) | | |

## Strips

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![14-strip-match-1-new-best-pulse.jpg](14-strip-match-1-new-best-pulse.jpg) | | |
| ![30-strip-match-2-new-best-pulse.jpg](30-strip-match-2-new-best-pulse.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |

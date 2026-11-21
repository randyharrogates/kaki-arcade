# K-01-controller-shell UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs -- K-01-controller-shell --phones 1 --out k13-r1`
Commit: `3b677ad094c6ed589995b382db7da0a9d2d3992e`
Viewports: 844×390, 667×375, 568×320, 390×844, 320×568

| Timing | ms | Status |
|---|---:|---|
| 844x390-seat1-connected | 1176.8 | completed |
| 844x390-seat1-reconnecting | 243.9 | completed |
| 844x390-seat1-lost | 227.5 | completed |
| 844x390-seat8-connected | 244.4 | completed |
| 844x390-seat8-reconnecting | 207.0 | completed |
| 844x390-seat8-lost | 198.0 | completed |
| 667x375-seat1-connected | 200.7 | completed |
| 667x375-seat1-reconnecting | 182.7 | completed |
| 667x375-seat1-lost | 198.2 | completed |
| 667x375-seat8-connected | 184.3 | completed |
| 667x375-seat8-reconnecting | 184.9 | completed |
| 667x375-seat8-lost | 202.9 | completed |
| 568x320-seat1-connected | 194.6 | completed |
| 568x320-seat1-reconnecting | 193.4 | completed |
| 568x320-seat1-lost | 207.9 | completed |
| 568x320-seat8-connected | 180.2 | completed |
| 568x320-seat8-reconnecting | 208.7 | completed |
| 568x320-seat8-lost | 175.7 | completed |
| 390x844-seat1-connected | 556.9 | completed |
| 390x844-seat1-reconnecting | 570.7 | completed |
| 390x844-seat1-lost | 609.4 | completed |
| 390x844-seat8-connected | 608.2 | completed |
| 390x844-seat8-reconnecting | 590.5 | completed |
| 390x844-seat8-lost | 582.1 | completed |
| 320x568-seat1-connected | 566.7 | completed |
| 320x568-seat1-reconnecting | 564.0 | completed |
| 320x568-seat1-lost | 559.4 | completed |
| 320x568-seat8-connected | 541.8 | completed |
| 320x568-seat8-reconnecting | 563.1 | completed |
| 320x568-seat8-lost | 564.9 | completed |
| Overlap detector rejects deliberately restored overflowing layout | 562.4 | completed |
| Real wake helper resolves, hides/releases, and re-requests on return | 564.7 | completed |
| Mounted page lock and unmount cleanup | 111.9 | completed |
| Link crossfade and portrait turn frame strips | 5357.1 | completed |
| Reduced motion retains live link state and final portrait turn | 178.2 | completed |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
None

Room creation failure diagnostics (console, pairing requests and WebSockets, including timing):
None

Expected errors (count):
None

## Real server

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![01-phone1-844x390-seat1-connected.jpg](01-phone1-844x390-seat1-connected.jpg) | | |
| ![02-phone1-844x390-seat1-reconnecting.jpg](02-phone1-844x390-seat1-reconnecting.jpg) | | |
| ![03-phone1-844x390-seat1-lost.jpg](03-phone1-844x390-seat1-lost.jpg) | | |
| ![04-phone1-844x390-seat8-connected.jpg](04-phone1-844x390-seat8-connected.jpg) | | |
| ![05-phone1-844x390-seat8-reconnecting.jpg](05-phone1-844x390-seat8-reconnecting.jpg) | | |
| ![06-phone1-844x390-seat8-lost.jpg](06-phone1-844x390-seat8-lost.jpg) | | |
| ![07-phone1-667x375-seat1-connected.jpg](07-phone1-667x375-seat1-connected.jpg) | | |
| ![08-phone1-667x375-seat1-reconnecting.jpg](08-phone1-667x375-seat1-reconnecting.jpg) | | |
| ![09-phone1-667x375-seat1-lost.jpg](09-phone1-667x375-seat1-lost.jpg) | | |
| ![10-phone1-667x375-seat8-connected.jpg](10-phone1-667x375-seat8-connected.jpg) | | |
| ![11-phone1-667x375-seat8-reconnecting.jpg](11-phone1-667x375-seat8-reconnecting.jpg) | | |
| ![12-phone1-667x375-seat8-lost.jpg](12-phone1-667x375-seat8-lost.jpg) | | |
| ![13-phone1-568x320-seat1-connected.jpg](13-phone1-568x320-seat1-connected.jpg) | | |
| ![14-phone1-568x320-seat1-reconnecting.jpg](14-phone1-568x320-seat1-reconnecting.jpg) | | |
| ![15-phone1-568x320-seat1-lost.jpg](15-phone1-568x320-seat1-lost.jpg) | | |
| ![16-phone1-568x320-seat8-connected.jpg](16-phone1-568x320-seat8-connected.jpg) | | |
| ![17-phone1-568x320-seat8-reconnecting.jpg](17-phone1-568x320-seat8-reconnecting.jpg) | | |
| ![18-phone1-568x320-seat8-lost.jpg](18-phone1-568x320-seat8-lost.jpg) | | |
| ![19-phone1-390x844-seat1-connected.jpg](19-phone1-390x844-seat1-connected.jpg) | | |
| ![20-phone1-390x844-seat1-reconnecting.jpg](20-phone1-390x844-seat1-reconnecting.jpg) | | |
| ![21-phone1-390x844-seat1-lost.jpg](21-phone1-390x844-seat1-lost.jpg) | | |
| ![22-phone1-390x844-seat8-connected.jpg](22-phone1-390x844-seat8-connected.jpg) | | |
| ![23-phone1-390x844-seat8-reconnecting.jpg](23-phone1-390x844-seat8-reconnecting.jpg) | | |
| ![24-phone1-390x844-seat8-lost.jpg](24-phone1-390x844-seat8-lost.jpg) | | |
| ![25-phone1-320x568-seat1-connected.jpg](25-phone1-320x568-seat1-connected.jpg) | | |
| ![26-phone1-320x568-seat1-reconnecting.jpg](26-phone1-320x568-seat1-reconnecting.jpg) | | |
| ![27-phone1-320x568-seat1-lost.jpg](27-phone1-320x568-seat1-lost.jpg) | | |
| ![28-phone1-320x568-seat8-connected.jpg](28-phone1-320x568-seat8-connected.jpg) | | |
| ![29-phone1-320x568-seat8-reconnecting.jpg](29-phone1-320x568-seat8-reconnecting.jpg) | | |
| ![30-phone1-320x568-seat8-lost.jpg](30-phone1-320x568-seat8-lost.jpg) | | |
| ![31-phone1-long-name-clipped.jpg](31-phone1-long-name-clipped.jpg) | | |
| ![32-phone1-wake-reacquired.jpg](32-phone1-wake-reacquired.jpg) | | |
| ![47-phone1-portrait-reduced-held.jpg](47-phone1-portrait-reduced-held.jpg) | | |

## Strips

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![39-strip-link-crossfade.jpg](39-strip-link-crossfade.jpg) | | |
| ![46-strip-portrait-turn.jpg](46-strip-portrait-turn.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |

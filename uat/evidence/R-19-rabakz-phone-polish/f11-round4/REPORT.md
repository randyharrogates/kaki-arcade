# R-19-rabakz-phone-polish UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs -- R-19-rabakz-phone-polish --phones 3 --out f11-round4`
Commit: `a0f9f908b040f5006b0929a6e3fa3e2e77d54ec8`
Viewports: 844×390

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 2408.5 | completed |
| ffa question 1 | 5381.6 | completed |
| ffa question 2 | 2804.9 | completed |
| ffa question 3 | 2801.5 | completed |
| ffa question 4 | 2815.2 | completed |
| ffa question 5 | 4906.1 | completed |
| ffa question 6 | 3005.3 | completed |
| ffa question 7 | 2964.1 | completed |
| ffa question 8 | 2884.6 | completed |
| ffa question 9 | 2627.1 | completed |
| ffa question 10 | 4434.6 | completed |
| teams question 1 | 5224.6 | completed |
| teams question 2 | 2953.9 | completed |
| teams question 3 | 2805.6 | completed |
| teams question 4 | 2873.5 | completed |
| teams question 5 | 3713.9 | completed |
| teams question 6 | 2734.5 | completed |
| teams question 7 | 2576.4 | completed |
| teams question 8 | 2525.4 | completed |
| teams question 9 | 2557.3 | completed |
| teams question 10 | 4165.4 | completed |

Attempt counts (above 1 are retried):
None

Room creation failure diagnostics (console and pairing requests, including timing):
None

Expected errors (count):
None

## Real server

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![01-phone1-ffa-locked-out.jpg](01-phone1-ffa-locked-out.jpg) | | |
| ![02-phone1-ffa-wrong.jpg](02-phone1-ffa-wrong.jpg) | | |
| ![03-phone2-ffa-right.jpg](03-phone2-ffa-right.jpg) | | |
| ![11-phone1-ffa-continue.jpg](11-phone1-ffa-continue.jpg) | | |
| ![12-phone1-ffa-place-phone1.jpg](12-phone1-ffa-place-phone1.jpg) | | |
| ![13-phone2-ffa-place-phone2.jpg](13-phone2-ffa-place-phone2.jpg) | | |
| ![14-phone3-ffa-place-phone3.jpg](14-phone3-ffa-place-phone3.jpg) | | |
| ![15-phone1-ffa-final-place-phone1.jpg](15-phone1-ffa-final-place-phone1.jpg) | | |
| ![16-phone2-ffa-final-place-phone2.jpg](16-phone2-ffa-final-place-phone2.jpg) | | |
| ![17-phone3-ffa-final-place-phone3.jpg](17-phone3-ffa-final-place-phone3.jpg) | | |
| ![18-phone1-teams-locked-out.jpg](18-phone1-teams-locked-out.jpg) | | |
| ![19-phone1-teams-wrong.jpg](19-phone1-teams-wrong.jpg) | | |
| ![20-phone2-teams-right.jpg](20-phone2-teams-right.jpg) | | |
| ![28-phone1-teams-continue.jpg](28-phone1-teams-continue.jpg) | | |
| ![29-phone1-teams-place-phone1.jpg](29-phone1-teams-place-phone1.jpg) | | |
| ![30-phone2-teams-place-phone2.jpg](30-phone2-teams-place-phone2.jpg) | | |
| ![31-phone3-teams-place-phone3.jpg](31-phone3-teams-place-phone3.jpg) | | |
| ![32-phone1-teams-final-place-phone1.jpg](32-phone1-teams-final-place-phone1.jpg) | | |
| ![33-phone2-teams-final-place-phone2.jpg](33-phone2-teams-final-place-phone2.jpg) | | |
| ![34-phone3-teams-final-place-phone3.jpg](34-phone3-teams-final-place-phone3.jpg) | | |

## Strips

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![10-strip-ffa-right-pulse.jpg](10-strip-ffa-right-pulse.jpg) | | |
| ![27-strip-teams-right-pulse.jpg](27-strip-teams-right-pulse.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |

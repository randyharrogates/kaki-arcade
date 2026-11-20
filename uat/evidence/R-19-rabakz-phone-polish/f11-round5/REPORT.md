# R-19-rabakz-phone-polish UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Every still and strip looked at by the integrator on 2026-11-20.

Command: `node tools/uat/run.mjs -- R-19-rabakz-phone-polish --phones 3 --out f11-round5`
Commit: `521a938b05e820e5d2835d8bfa69a7b1cc401e6a`
Viewports: 844×390

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1375.8 | completed |
| ffa question 1 | 4333.7 | completed |
| ffa question 2 | 2524.0 | completed |
| ffa question 3 | 2527.7 | completed |
| ffa question 4 | 2626.9 | completed |
| ffa question 5 | 3508.3 | completed |
| ffa question 6 | 2703.6 | completed |
| ffa question 7 | 2618.8 | completed |
| ffa question 8 | 2584.5 | completed |
| ffa question 9 | 2608.3 | completed |
| ffa question 10 | 4213.3 | completed |
| teams question 1 | 4419.4 | completed |
| teams question 2 | 2669.6 | completed |
| teams question 3 | 2575.3 | completed |
| teams question 4 | 2609.9 | completed |
| teams question 5 | 3511.1 | completed |
| teams question 6 | 2668.1 | completed |
| teams question 7 | 2603.4 | completed |
| teams question 8 | 2614.7 | completed |
| teams question 9 | 2567.8 | completed |
| teams question 10 | 4332.8 | completed |

Attempt counts (above 1 are retried):
None

Room creation failure diagnostics (console, pairing requests and WebSockets, including timing):
None

Expected errors (count):
None

## Real server

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![01-phone1-ffa-locked-out.jpg](01-phone1-ffa-locked-out.jpg) | Phone 1 locked out: greyed options, Skip, its answer | Integrator, 2026-11-20 |
| ![02-phone1-ffa-wrong.jpg](02-phone1-ffa-wrong.jpg) | Phone 1 Wrong: +0, streak 0, score 0 | Integrator, 2026-11-20 |
| ![03-phone2-ffa-right.jpg](03-phone2-ffa-right.jpg) | Phone 2 Right: +100, streak 1, score 100 | Integrator, 2026-11-20 |
| ![11-phone1-ffa-continue.jpg](11-phone1-ffa-continue.jpg) | Phone 1 place with Continue: =2nd, 0 | Integrator, 2026-11-20 |
| ![12-phone1-ffa-place-phone1.jpg](12-phone1-ffa-place-phone1.jpg) | Phone 1 place: =2nd, 0 | Integrator, 2026-11-20 |
| ![13-phone2-ffa-place-phone2.jpg](13-phone2-ffa-place-phone2.jpg) | Phone 2 place: 1st, 100 | Integrator, 2026-11-20 |
| ![14-phone3-ffa-place-phone3.jpg](14-phone3-ffa-place-phone3.jpg) | Phone 3 place: =2nd, 0 | Integrator, 2026-11-20 |
| ![15-phone1-ffa-final-place-phone1.jpg](15-phone1-ffa-final-place-phone1.jpg) | Phone 1 leader final Results: Teams off and Play again; the third button is cut off at 844 × 390 (main's known PLAT-022 gap, fixed by C-30) | Integrator, 2026-11-20 |
| ![16-phone2-ffa-final-place-phone2.jpg](16-phone2-ffa-final-place-phone2.jpg) | Phone 2 watcher final Results | Integrator, 2026-11-20 |
| ![17-phone3-ffa-final-place-phone3.jpg](17-phone3-ffa-final-place-phone3.jpg) | Phone 3 watcher final Results | Integrator, 2026-11-20 |
| ![18-phone1-teams-locked-out.jpg](18-phone1-teams-locked-out.jpg) | Phone 1 locked out (teams) | Integrator, 2026-11-20 |
| ![19-phone1-teams-wrong.jpg](19-phone1-teams-wrong.jpg) | Phone 1 Wrong (teams) | Integrator, 2026-11-20 |
| ![20-phone2-teams-right.jpg](20-phone2-teams-right.jpg) | Phone 2 Right (teams) | Integrator, 2026-11-20 |
| ![28-phone1-teams-continue.jpg](28-phone1-teams-continue.jpg) | Phone 1 team place with Continue: =1st, Red team, 100 | Integrator, 2026-11-20 |
| ![29-phone1-teams-place-phone1.jpg](29-phone1-teams-place-phone1.jpg) | Phone 1 team place: =1st, Red team | Integrator, 2026-11-20 |
| ![30-phone2-teams-place-phone2.jpg](30-phone2-teams-place-phone2.jpg) | Phone 2 team place: =1st, Blue team | Integrator, 2026-11-20 |
| ![31-phone3-teams-place-phone3.jpg](31-phone3-teams-place-phone3.jpg) | Phone 3 team place: =1st, Red team, score 0 (own score under the team name; follow-up logged with C-30) | Integrator, 2026-11-20 |
| ![32-phone1-teams-final-place-phone1.jpg](32-phone1-teams-final-place-phone1.jpg) | Phone 1 leader final Results in teams: Teams on, Play again; third button cut off (C-30) | Integrator, 2026-11-20 |
| ![33-phone2-teams-final-place-phone2.jpg](33-phone2-teams-final-place-phone2.jpg) | Phone 2 watcher final Results in teams | Integrator, 2026-11-20 |
| ![34-phone3-teams-final-place-phone3.jpg](34-phone3-teams-final-place-phone3.jpg) | Phone 3 watcher final Results in teams | Integrator, 2026-11-20 |

## Strips

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![10-strip-ffa-right-pulse.jpg](10-strip-ffa-right-pulse.jpg) | Right pulse on phone 2 (free-for-all): steady, no layout shift | Integrator, 2026-11-20 |
| ![27-strip-teams-right-pulse.jpg](27-strip-teams-right-pulse.jpg) | Right pulse on phone 2 (teams): steady, no layout shift | Integrator, 2026-11-20 |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| F-11's R-19 script changes run a full free-for-all and teams match with no expected errors | Pass | timings, 01–34 |
| Phone views are correct for every state captured | Pass | 01–34, with the C-30 note on 15 and 32 |

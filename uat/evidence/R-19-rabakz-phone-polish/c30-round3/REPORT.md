# R-19-rabakz-phone-polish UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Every still and strip looked at by the integrator on 2026-11-20.

Command: `node tools/uat/run.mjs -- R-19-rabakz-phone-polish --phones 3 --out c30-round3`
Commit: `41a82dfa4e8548e4762a3092b64a7756b42a3fbf`
Viewports: 844×390

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1100.9 | completed |
| ffa question 1 | 4092.5 | completed |
| ffa question 2 | 2439.5 | completed |
| ffa question 3 | 2436.7 | completed |
| ffa question 4 | 2489.2 | completed |
| ffa question 5 | 3281.3 | completed |
| ffa question 6 | 2548.5 | completed |
| ffa question 7 | 2462.7 | completed |
| ffa question 8 | 2522.9 | completed |
| ffa question 9 | 2471.1 | completed |
| ffa question 10 | 3981.3 | completed |
| teams question 1 | 4520.0 | completed |
| teams question 2 | 2574.2 | completed |
| teams question 3 | 2484.8 | completed |
| teams question 4 | 2444.6 | completed |
| teams question 5 | 3283.0 | completed |
| teams question 6 | 2504.8 | completed |
| teams question 7 | 2427.9 | completed |
| teams question 8 | 2447.4 | completed |
| teams question 9 | 2402.1 | completed |
| teams question 10 | 4009.7 | completed |

Expected errors (count):
None

## Real server

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![01-phone1-ffa-locked-out.jpg](01-phone1-ffa-locked-out.jpg) | Phone 1 locked out after a wrong answer (free-for-all): greyed options, Skip, its own answer; fits 844×390 | Integrator, 2026-11-20 |
| ![02-phone1-ffa-wrong.jpg](02-phone1-ffa-wrong.jpg) | Phone 1 Wrong: +0, streak 0, score 0, its answer | Integrator, 2026-11-20 |
| ![03-phone2-ffa-right.jpg](03-phone2-ffa-right.jpg) | Phone 2 Right: +100, streak 1, score 100 | Integrator, 2026-11-20 |
| ![11-phone1-ffa-continue.jpg](11-phone1-ffa-continue.jpg) | Phone 1 place screen with Continue (leader), =2nd, score 0 | Integrator, 2026-11-20 |
| ![12-phone1-ffa-place-phone1.jpg](12-phone1-ffa-place-phone1.jpg) | Phone 1 place screen, =2nd, score 0; Continue visible | Integrator, 2026-11-20 |
| ![13-phone2-ffa-place-phone2.jpg](13-phone2-ffa-place-phone2.jpg) | Phone 2 place screen, 1st, 100 | Integrator, 2026-11-20 |
| ![14-phone3-ffa-place-phone3.jpg](14-phone3-ffa-place-phone3.jpg) | Phone 3 place screen, =2nd, 0 | Integrator, 2026-11-20 |
| ![15-phone1-ffa-final-place-phone1.jpg](15-phone1-ffa-final-place-phone1.jpg) | Phone 1 (leader) final Results: Teams off, Play again, Back to game picker all visible and 55 px or taller; page fills 390 tall | Integrator, 2026-11-20 |
| ![16-phone2-ffa-final-place-phone2.jpg](16-phone2-ffa-final-place-phone2.jpg) | Phone 2 (watcher) final Results: place, score, Watch the TV; page fills the screen | Integrator, 2026-11-20 |
| ![17-phone3-ffa-final-place-phone3.jpg](17-phone3-ffa-final-place-phone3.jpg) | Phone 3 (watcher) final Results; page fills the screen | Integrator, 2026-11-20 |
| ![18-phone1-teams-locked-out.jpg](18-phone1-teams-locked-out.jpg) | Phone 1 locked out (teams) | Integrator, 2026-11-20 |
| ![19-phone1-teams-wrong.jpg](19-phone1-teams-wrong.jpg) | Phone 1 Wrong (teams) | Integrator, 2026-11-20 |
| ![20-phone2-teams-right.jpg](20-phone2-teams-right.jpg) | Phone 2 Right (teams), +100 | Integrator, 2026-11-20 |
| ![28-phone1-teams-continue.jpg](28-phone1-teams-continue.jpg) | Phone 1 team place with Continue: =1st, Red team, 100 | Integrator, 2026-11-20 |
| ![29-phone1-teams-place-phone1.jpg](29-phone1-teams-place-phone1.jpg) | Phone 1 team place: =1st, Red team, 100 | Integrator, 2026-11-20 |
| ![30-phone2-teams-place-phone2.jpg](30-phone2-teams-place-phone2.jpg) | Phone 2 team place: =1st, Blue team, 100 | Integrator, 2026-11-20 |
| ![31-phone3-teams-place-phone3.jpg](31-phone3-teams-place-phone3.jpg) | Phone 3 team place: =1st, Red team, score 0. The score under the team name is the player's own, not the team's (phone 1 on the same team shows 100). Same on main; not C-30's change; logged for Rabakz | Integrator, 2026-11-20 |
| ![32-phone1-teams-final-place-phone1.jpg](32-phone1-teams-final-place-phone1.jpg) | Phone 1 (leader) final Results in teams: "Teams on ✓" centred with Play again; Back to game picker below; all fit | Integrator, 2026-11-20 |
| ![33-phone2-teams-final-place-phone2.jpg](33-phone2-teams-final-place-phone2.jpg) | Phone 2 (watcher) final Results in teams; summary lines slightly closer than main (review 2 should-fix 4, round 6) | Integrator, 2026-11-20 |
| ![34-phone3-teams-final-place-phone3.jpg](34-phone3-teams-final-place-phone3.jpg) | Phone 3 (watcher) final Results in teams; page fills the screen | Integrator, 2026-11-20 |

## Strips

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![10-strip-ffa-right-pulse.jpg](10-strip-ffa-right-pulse.jpg) | Six frames of the Right pulse on phone 2 (free-for-all): steady, no overshoot, no layout shift | Integrator, 2026-11-20 |
| ![27-strip-teams-right-pulse.jpg](27-strip-teams-right-pulse.jpg) | Six frames of the Right pulse on phone 2 (teams): steady, no layout shift | Integrator, 2026-11-20 |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| PLAT-022: the leader's Results shows every control (Teams, Play again, Back to game picker) at 844 × 390, unclipped | Pass | 15, 32 |
| CTRL-005: every Results control is 55 px or taller | Pass | 15, 32 (and the fit test) |
| Watchers' Results fill the screen with no squeeze | Pass | 16, 17, 33, 34 |
| A full free-for-all and teams match at 844 × 390 runs with no expected errors | Pass | timings above |

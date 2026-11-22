# X-12-rabakz-teams UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs X-12-rabakz-teams --phones 8 --timeout-min 20 --max-mb 32 --out rerun16-1123`
Commit: `8e289b595e59cb3496330ead4c9bb894330e0362`
Viewports: 1920×1080, 844×390, 667×375, 390×844

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1399.9 | completed |
| Right acknowledged | 411.5 | completed |
| Right acknowledged | 230.0 | completed |
| Circle acknowledged | 719.8 | completed |
| Left acknowledged | 222.0 | completed |
| Circle acknowledged | 247.1 | completed |
| Circle acknowledged | 459.3 | completed |
| 6 players default to three fixed quadrants and phone identities (D-349/350/353) | 11104.1 | completed |
| Create room through host page | 171.8 | completed |
| Right acknowledged | 437.0 | completed |
| Right acknowledged | 285.9 | completed |
| Circle acknowledged | 375.8 | completed |
| Circle acknowledged | 274.9 | completed |
| Circle acknowledged | 484.4 | completed |
| Circle acknowledged | 437.7 | completed |
| 3-1-1 full match: clocks, costs, scoreboard and podium | 79972.9 | completed |
| Create room through host page | 180.6 | completed |
| Right acknowledged | 461.4 | completed |
| Right acknowledged | 265.8 | completed |
| Circle acknowledged | 376.6 | completed |
| Right acknowledged | 253.5 | completed |
| Circle acknowledged | 270.6 | completed |
| Circle acknowledged | 577.8 | completed |
| Circle acknowledged | 454.6 | completed |
| 5-1-1-1 full match: clocks, costs, scoreboard and podium | 103910.7 | completed |
| Labelled R-20-style render fixtures: exact 1500 rows and shared first place | 1286.7 | completed |
| Create room through host page | 281.5 | completed |
| Right acknowledged | 461.6 | completed |
| Right acknowledged | 254.1 | completed |
| Circle acknowledged | 352.3 | completed |
| Circle acknowledged | 533.0 | completed |
| D-371: four-player FFA remains FFA after four real running joins | 9414.6 | completed |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- Right acknowledged: Right acknowledged presses: 1
- Right acknowledged: Right acknowledged presses: 1
- Circle acknowledged: Circle acknowledged presses: 1
- Left acknowledged: Left acknowledged presses: 1
- Circle acknowledged: Circle acknowledged presses: 1
- Circle acknowledged: Circle acknowledged presses: 1
- 6 players default to three fixed quadrants and phone identities (D-349/350/353): 15s-question-tv-percent: 100 — retried
- 6 players default to three fixed quadrants and phone identities (D-349/350/353): 15s-question-phone-percent: 100 — retried
- 6 players default to three fixed quadrants and phone identities (D-349/350/353): 15s-last-five-tv-percent: 27 — retried
- 6 players default to three fixed quadrants and phone identities (D-349/350/353): 15s-last-five-phone-percent: 27 — retried
- Right acknowledged: Right acknowledged presses: 1
- Right acknowledged: Right acknowledged presses: 1
- Circle acknowledged: Circle acknowledged presses: 1
- Circle acknowledged: Circle acknowledged presses: 1
- Circle acknowledged: Circle acknowledged presses: 1
- Circle acknowledged: Circle acknowledged presses: 1
- 3-1-1 full match: clocks, costs, scoreboard and podium: 20s-full-tv-percent: 100 — retried
- 3-1-1 full match: clocks, costs, scoreboard and podium: 20s-full-phone-percent: 100 — retried
- Right acknowledged: Right acknowledged presses: 1
- Right acknowledged: Right acknowledged presses: 1
- Circle acknowledged: Circle acknowledged presses: 1
- Right acknowledged: Right acknowledged presses: 1
- Circle acknowledged: Circle acknowledged presses: 1
- Circle acknowledged: Circle acknowledged presses: 1
- Circle acknowledged: Circle acknowledged presses: 1
- 5-1-1-1 full match: clocks, costs, scoreboard and podium: 30s-full-tv-percent: 100 — retried
- 5-1-1-1 full match: clocks, costs, scoreboard and podium: 30s-full-phone-percent: 100 — retried
- 5-1-1-1 full match: clocks, costs, scoreboard and podium: hidden-8s-mid-question-30s-tv-percent: 73 — retried
- 5-1-1-1 full match: clocks, costs, scoreboard and podium: hidden-8s-mid-question-30s-phone-percent: 73 — retried
- 5-1-1-1 full match: clocks, costs, scoreboard and podium: reveal-hide-next-question-tv-percent: 87 — retried
- 5-1-1-1 full match: clocks, costs, scoreboard and podium: reveal-hide-next-question-phone-percent: 87 — retried
- Right acknowledged: Right acknowledged presses: 1
- Right acknowledged: Right acknowledged presses: 1
- Circle acknowledged: Circle acknowledged presses: 1
- Circle acknowledged: Circle acknowledged presses: 1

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
| ![01-host-6-players-settings-15s-tv.jpg](01-host-6-players-settings-15s-tv.jpg) | | |
| ![02-host-6-players-3-teams-default-quadrants-tv.jpg](02-host-6-players-3-teams-default-quadrants-tv.jpg) | | |
| ![03-phone1-6-players-default-3-teams-phone-1-Red-team.jpg](03-phone1-6-players-default-3-teams-phone-1-Red-team.jpg) | | |
| ![04-phone2-6-players-default-3-teams-phone-2-Blue-team.jpg](04-phone2-6-players-default-3-teams-phone-2-Blue-team.jpg) | | |
| ![05-phone3-6-players-default-3-teams-phone-3-Gold-team.jpg](05-phone3-6-players-default-3-teams-phone-3-Gold-team.jpg) | | |
| ![06-phone4-6-players-default-3-teams-phone-4-Red-team.jpg](06-phone4-6-players-default-3-teams-phone-4-Red-team.jpg) | | |
| ![07-phone5-6-players-default-3-teams-phone-5-Blue-team.jpg](07-phone5-6-players-default-3-teams-phone-5-Blue-team.jpg) | | |
| ![08-phone6-6-players-default-3-teams-phone-6-Gold-team.jpg](08-phone6-6-players-default-3-teams-phone-6-Gold-team.jpg) | | |
| ![09-host-6-players-default-3-teams-tv-header-team-chips.jpg](09-host-6-players-default-3-teams-tv-header-team-chips.jpg) | | |
| ![10-host-15s-last-five-tv.jpg](10-host-15s-last-five-tv.jpg) | | |
| ![11-phone1-15s-last-five-phone.jpg](11-phone1-15s-last-five-phone.jpg) | | |
| ![12-host-5-players-settings-20s-tv.jpg](12-host-5-players-settings-20s-tv.jpg) | | |
| ![13-host-5-players-3-teams-default-quadrants-tv.jpg](13-host-5-players-3-teams-default-quadrants-tv.jpg) | | |
| ![14-host-3-1-1-moved-tv-team-quadrants.jpg](14-host-3-1-1-moved-tv-team-quadrants.jpg) | | |
| ![15-phone1-3-1-1-phone-1-Red-team.jpg](15-phone1-3-1-1-phone-1-Red-team.jpg) | | |
| ![16-phone2-3-1-1-phone-2-Red-team.jpg](16-phone2-3-1-1-phone-2-Red-team.jpg) | | |
| ![17-phone3-3-1-1-phone-3-Red-team.jpg](17-phone3-3-1-1-phone-3-Red-team.jpg) | | |
| ![18-phone4-3-1-1-phone-4-Blue-team.jpg](18-phone4-3-1-1-phone-4-Blue-team.jpg) | | |
| ![19-phone5-3-1-1-phone-5-Gold-team.jpg](19-phone5-3-1-1-phone-5-Gold-team.jpg) | | |
| ![20-host-3-1-1-tv-header-team-chips.jpg](20-host-3-1-1-tv-header-team-chips.jpg) | | |
| ![21-phone1-3-1-1-answer-grid-844x390-phone.jpg](21-phone1-3-1-1-answer-grid-844x390-phone.jpg) | | |
| ![22-phone1-3-1-1-answer-grid-667x375-phone.jpg](22-phone1-3-1-1-answer-grid-667x375-phone.jpg) | | |
| ![23-phone1-3-1-1-answer-grid-390x844-phone.jpg](23-phone1-3-1-1-answer-grid-390x844-phone.jpg) | | |
| ![24-host-3-1-1-zero-floor-tv.jpg](24-host-3-1-1-zero-floor-tv.jpg) | | |
| ![25-phone4-3-1-1-zero-floor-phone.jpg](25-phone4-3-1-1-zero-floor-phone.jpg) | | |
| ![26-host-3-1-1-q1-reveal-tv.jpg](26-host-3-1-1-q1-reveal-tv.jpg) | | |
| ![27-host-3-1-1-q2-reveal-tv.jpg](27-host-3-1-1-q2-reveal-tv.jpg) | | |
| ![28-host-3-1-1-q3-streak-tv.jpg](28-host-3-1-1-q3-streak-tv.jpg) | | |
| ![29-host-3-1-1-q4-wrong-cost-tv.jpg](29-host-3-1-1-q4-wrong-cost-tv.jpg) | | |
| ![30-phone1-3-1-1-q4-locked-out-phone.jpg](30-phone1-3-1-1-q4-locked-out-phone.jpg) | | |
| ![31-host-3-1-1-q4-reveal-tv.jpg](31-host-3-1-1-q4-reveal-tv.jpg) | | |
| ![32-host-3-1-1-q5-wrong-cost-tv.jpg](32-host-3-1-1-q5-wrong-cost-tv.jpg) | | |
| ![33-phone1-3-1-1-q5-locked-out-phone.jpg](33-phone1-3-1-1-q5-locked-out-phone.jpg) | | |
| ![34-host-3-1-1-q5-timeout-nobody-right-tv.jpg](34-host-3-1-1-q5-timeout-nobody-right-tv.jpg) | | |
| ![35-host-3-1-1-scoreboard-team-totals-first-tied-player-places-tv.jpg](35-host-3-1-1-scoreboard-team-totals-first-tied-player-places-tv.jpg) | | |
| ![36-phone1-3-1-1-scoreboard-leader-844x390-remote-menu-leave-phone.jpg](36-phone1-3-1-1-scoreboard-leader-844x390-remote-menu-leave-phone.jpg) | | |
| ![37-phone1-3-1-1-scoreboard-leader-390x844-remote-menu-leave-phone.jpg](37-phone1-3-1-1-scoreboard-leader-390x844-remote-menu-leave-phone.jpg) | | |
| ![38-phone2-3-1-1-scoreboard-non-leader-844x390-team-stats-watch-tv-phone.jpg](38-phone2-3-1-1-scoreboard-non-leader-844x390-team-stats-watch-tv-phone.jpg) | | |
| ![39-phone2-3-1-1-scoreboard-non-leader-390x844-team-stats-watch-tv-phone.jpg](39-phone2-3-1-1-scoreboard-non-leader-390x844-team-stats-watch-tv-phone.jpg) | | |
| ![40-host-3-1-1-final-podium-tv.jpg](40-host-3-1-1-final-podium-tv.jpg) | | |
| ![41-phone1-3-1-1-final-results-leader-844x390-compact-heading-phone.jpg](41-phone1-3-1-1-final-results-leader-844x390-compact-heading-phone.jpg) | | |
| ![42-phone1-3-1-1-final-results-leader-390x844-rotate-only-phone.jpg](42-phone1-3-1-1-final-results-leader-390x844-rotate-only-phone.jpg) | | |
| ![43-phone2-3-1-1-final-results-non-leader-844x390-compact-heading-phone.jpg](43-phone2-3-1-1-final-results-non-leader-844x390-compact-heading-phone.jpg) | | |
| ![44-phone2-3-1-1-final-results-non-leader-390x844-rotate-only-phone.jpg](44-phone2-3-1-1-final-results-non-leader-390x844-rotate-only-phone.jpg) | | |
| ![45-host-8-players-settings-30s-tv.jpg](45-host-8-players-settings-30s-tv.jpg) | | |
| ![46-host-8-players-4-teams-default-quadrants-tv.jpg](46-host-8-players-4-teams-default-quadrants-tv.jpg) | | |
| ![47-host-5-1-1-1-moved-tv-team-quadrants.jpg](47-host-5-1-1-1-moved-tv-team-quadrants.jpg) | | |
| ![48-phone1-5-1-1-1-phone-1-Red-team.jpg](48-phone1-5-1-1-1-phone-1-Red-team.jpg) | | |
| ![49-phone2-5-1-1-1-phone-2-Red-team.jpg](49-phone2-5-1-1-1-phone-2-Red-team.jpg) | | |
| ![50-phone3-5-1-1-1-phone-3-Red-team.jpg](50-phone3-5-1-1-1-phone-3-Red-team.jpg) | | |
| ![51-phone4-5-1-1-1-phone-4-Red-team.jpg](51-phone4-5-1-1-1-phone-4-Red-team.jpg) | | |
| ![52-phone5-5-1-1-1-phone-5-Red-team.jpg](52-phone5-5-1-1-1-phone-5-Red-team.jpg) | | |
| ![53-phone6-5-1-1-1-phone-6-Blue-team.jpg](53-phone6-5-1-1-1-phone-6-Blue-team.jpg) | | |
| ![54-phone7-5-1-1-1-phone-7-Gold-team.jpg](54-phone7-5-1-1-1-phone-7-Gold-team.jpg) | | |
| ![55-phone8-5-1-1-1-phone-8-Green-team.jpg](55-phone8-5-1-1-1-phone-8-Green-team.jpg) | | |
| ![56-host-5-1-1-1-tv-header-team-chips.jpg](56-host-5-1-1-1-tv-header-team-chips.jpg) | | |
| ![57-phone1-5-1-1-1-answer-grid-844x390-phone.jpg](57-phone1-5-1-1-1-answer-grid-844x390-phone.jpg) | | |
| ![58-phone1-5-1-1-1-answer-grid-667x375-phone.jpg](58-phone1-5-1-1-1-answer-grid-667x375-phone.jpg) | | |
| ![59-phone1-5-1-1-1-answer-grid-390x844-phone.jpg](59-phone1-5-1-1-1-answer-grid-390x844-phone.jpg) | | |
| ![60-host-hidden-8s-mid-question-30s-resynchronised-tv.jpg](60-host-hidden-8s-mid-question-30s-resynchronised-tv.jpg) | | |
| ![61-phone1-hidden-8s-mid-question-30s-resynchronised-phone.jpg](61-phone1-hidden-8s-mid-question-30s-resynchronised-phone.jpg) | | |
| ![62-host-5-1-1-1-zero-floor-tv.jpg](62-host-5-1-1-1-zero-floor-tv.jpg) | | |
| ![63-phone6-5-1-1-1-zero-floor-phone.jpg](63-phone6-5-1-1-1-zero-floor-phone.jpg) | | |
| ![64-host-5-1-1-1-q1-reveal-tv.jpg](64-host-5-1-1-1-q1-reveal-tv.jpg) | | |
| ![65-host-5-1-1-1-q2-reveal-tv.jpg](65-host-5-1-1-1-q2-reveal-tv.jpg) | | |
| ![66-host-hidden-8s-during-reveal-returned-question-tv.jpg](66-host-hidden-8s-during-reveal-returned-question-tv.jpg) | | |
| ![67-phone1-hidden-8s-during-reveal-returned-question-phone.jpg](67-phone1-hidden-8s-during-reveal-returned-question-phone.jpg) | | |
| ![68-host-reveal-hide-next-question-tv.jpg](68-host-reveal-hide-next-question-tv.jpg) | | |
| ![69-phone1-reveal-hide-next-question-phone.jpg](69-phone1-reveal-hide-next-question-phone.jpg) | | |
| ![70-host-5-1-1-1-q3-streak-tv.jpg](70-host-5-1-1-1-q3-streak-tv.jpg) | | |
| ![71-host-5-1-1-1-q4-wrong-cost-tv.jpg](71-host-5-1-1-1-q4-wrong-cost-tv.jpg) | | |
| ![72-phone1-5-1-1-1-q4-locked-out-phone.jpg](72-phone1-5-1-1-1-q4-locked-out-phone.jpg) | | |
| ![73-host-5-1-1-1-q4-reveal-tv.jpg](73-host-5-1-1-1-q4-reveal-tv.jpg) | | |
| ![74-host-5-1-1-1-q5-wrong-cost-tv.jpg](74-host-5-1-1-1-q5-wrong-cost-tv.jpg) | | |
| ![75-phone1-5-1-1-1-q5-locked-out-phone.jpg](75-phone1-5-1-1-1-q5-locked-out-phone.jpg) | | |
| ![76-host-5-1-1-1-q5-timeout-nobody-right-tv.jpg](76-host-5-1-1-1-q5-timeout-nobody-right-tv.jpg) | | |
| ![77-host-5-1-1-1-scoreboard-team-totals-first-tied-player-places-tv.jpg](77-host-5-1-1-1-scoreboard-team-totals-first-tied-player-places-tv.jpg) | | |
| ![78-phone1-5-1-1-1-scoreboard-leader-844x390-remote-menu-leave-phone.jpg](78-phone1-5-1-1-1-scoreboard-leader-844x390-remote-menu-leave-phone.jpg) | | |
| ![79-phone1-5-1-1-1-scoreboard-leader-390x844-remote-menu-leave-phone.jpg](79-phone1-5-1-1-1-scoreboard-leader-390x844-remote-menu-leave-phone.jpg) | | |
| ![80-phone2-5-1-1-1-scoreboard-non-leader-844x390-team-stats-watch-tv-phone.jpg](80-phone2-5-1-1-1-scoreboard-non-leader-844x390-team-stats-watch-tv-phone.jpg) | | |
| ![81-phone2-5-1-1-1-scoreboard-non-leader-390x844-team-stats-watch-tv-phone.jpg](81-phone2-5-1-1-1-scoreboard-non-leader-390x844-team-stats-watch-tv-phone.jpg) | | |
| ![82-host-5-1-1-1-final-podium-tv.jpg](82-host-5-1-1-1-final-podium-tv.jpg) | | |
| ![83-phone1-5-1-1-1-final-results-leader-844x390-compact-heading-phone.jpg](83-phone1-5-1-1-1-final-results-leader-844x390-compact-heading-phone.jpg) | | |
| ![84-phone1-5-1-1-1-final-results-leader-390x844-rotate-only-phone.jpg](84-phone1-5-1-1-1-final-results-leader-390x844-rotate-only-phone.jpg) | | |
| ![85-phone2-5-1-1-1-final-results-non-leader-844x390-compact-heading-phone.jpg](85-phone2-5-1-1-1-final-results-non-leader-844x390-compact-heading-phone.jpg) | | |
| ![86-phone2-5-1-1-1-final-results-non-leader-390x844-rotate-only-phone.jpg](86-phone2-5-1-1-1-final-results-non-leader-390x844-rotate-only-phone.jpg) | | |
| ![87-host-fixture-3-teams-reveal-one-winner-1500-tied-first-tv.jpg](87-host-fixture-3-teams-reveal-one-winner-1500-tied-first-tv.jpg) | | |
| ![88-host-fixture-3-teams-scoreboard-1500-tied-first-tv.jpg](88-host-fixture-3-teams-scoreboard-1500-tied-first-tv.jpg) | | |
| ![89-host-fixture-3-teams-podium-1500-tied-first-tv.jpg](89-host-fixture-3-teams-podium-1500-tied-first-tv.jpg) | | |
| ![90-host-fixture-4-teams-reveal-one-winner-1500-tied-first-tv.jpg](90-host-fixture-4-teams-reveal-one-winner-1500-tied-first-tv.jpg) | | |
| ![91-host-fixture-4-teams-scoreboard-1500-tied-first-tv.jpg](91-host-fixture-4-teams-scoreboard-1500-tied-first-tv.jpg) | | |
| ![92-host-fixture-4-teams-podium-1500-tied-first-tv.jpg](92-host-fixture-4-teams-podium-1500-tied-first-tv.jpg) | | |
| ![93-host-4-players-settings-20s-tv.jpg](93-host-4-players-settings-20s-tv.jpg) | | |
| ![94-host-ffa-started-with-4-now-8-tv.jpg](94-host-ffa-started-with-4-now-8-tv.jpg) | | |
| ![95-phone8-ffa-eighth-joiner-waiting-phone.jpg](95-phone8-ffa-eighth-joiner-waiting-phone.jpg) | | |
| ![96-host-ffa-8-next-question-tv.jpg](96-host-ffa-8-next-question-tv.jpg) | | |
| ![97-phone8-ffa-eighth-joiner-answering-phone.jpg](97-phone8-ffa-eighth-joiner-answering-phone.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |

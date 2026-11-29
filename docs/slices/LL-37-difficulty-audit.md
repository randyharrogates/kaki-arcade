# Lift Lobby difficulty audit

## What currently earns a win

I examined the input tracks for all 48 recorded co-op clears across the ten jobs. Each trace includes every seat’s stick and buttons. Zero tracks in these 48 clears press Throw. The median clear leaves 71% of the stage clock unused. These are rehearsed, deterministic routes, so their times measure what the course permits. They cannot establish what a first-time group can do.

| Job | Solo clear | Job clock |
|---|---:|---:|
| First Flat | 54 s | 180 s |
| Shophouse Shuffle | 60 s | 205 s |
| Lift Lobby Jam | 64 s | 235 s |
| Pasar Packdown | 66 s | 215 s |
| Office Hours | 124 s | 270 s |
| Wedding Clear-Out | 90 s | 245 s |
| Rain at the Depot | 61 s | 220 s |
| The Last Lorry | 97 s | 270 s |
| Last Orders at the Mall | 90 s | 355 s |
| Keys to the Flat | 118 s | 390 s |

A load counts as soon as it settles wholly inside the lorry. Delivered pieces disappear from subsequent cargo collision checks. Placement therefore has little effect on the next delivery. Most secondary challenges affect the receipt after the job. During ordinary single-crew play the TV header shows the job brief, and the separate challenge text is hidden. Lift Lobby Jam even advertises sending every item through the lift, but the challenge logic disqualifies a throw and does not record whether each item actually rode the lift.

## What Moving Out’s developers observed

A playtest group tried throwing a sofa together before the game even supported it. The developers built a cooperative throw after seeing that behaviour. Their level showcases describe giving players a long normal route and a shorter throw or moving-platform route, with predictable timing that teams could learn. My inference is that a crew needs an opportunity to spot a shortcut, make a plan, mistime it and recover together. Both routes should stay playable. [SMG Studio’s playtest account](https://blog.playstation.com/2020/04/27/how-playtesting-improved-moving-out-out-on-ps4-today/) · [SMG and Team17’s level showcases](https://store.steampowered.com/news/posts/?appids=996770&enddate=1598274630&feed=steam_community_announcements)

## Three changes to try on the existing jobs

- **Shophouse Shuffle:** Keep the rear lane for heavy items. Put a low dispatch counter between the packing room and the loading alley. A carton can go over it to a waiting teammate or land safely on the other side. Measure walking the carton against a clean handoff and a missed throw plus recovery. The shortcut should save a trip while leaving the safer route viable solo.
- **Lift Lobby Jam:** Teach sending one load at a time, let the crew see the landing before dispatch, and show which items still need to ride. Score the stated challenge from successful cargo transfers. A blocked landing should give the receiver a job and the sender a clear retry.
- **Last Orders at the Mall:** Mark the chiller’s parking bay and a separate steamer lane. Parking the heavy piece badly should cost a reposition, while a receiver can keep the lane clear. Show the loading-order challenge during play. Time medals should reward the crew that assigns roles and loads cleanly.

I would playtest those three jobs with an unfamiliar solo player, a pair, and a four-person crew before changing all ten. Record completion, whether the crew found and reused the shortcut, who spent a delivery waiting, and whether they could explain a failed challenge. Tune the medal deadlines only after those routes give players meaningful choices.

## Verification

The solo and team route suites passed all 58 replay checks, including ten asymmetric races. The timing and button counts above use the 48 distinct recorded co-op routes. This audit covers LL-003, LL-004 and LL-005. The proposed stage changes are for a future playtest.

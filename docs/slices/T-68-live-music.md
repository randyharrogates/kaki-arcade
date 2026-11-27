# T-68 Wok Kaki music on replay

TR-063

## Close-out

T-17 now checks the first multiplayer round and its existing Play again in the same room. A trusted keypress in the fresh TV lobby unlocks Web Audio before the phones join. During active first-shift play, the first sample requires Arcade (B) and the replay requires Gamelan (C). Both require the development music player to report the expected requested and playing track, unlocked and unpaused.

T-17 writes `music-first.json` and `music-replay.json` in its run folder. Each includes the room code, expected track, phase, level, tick and observed player state. A timeout preserves the latest observation and the slice continues its independent checks. The test adds no round to the existing paired-room route.

The shared pause panel already has live keyboard evidence for independent Effects and Music levels at both TV widths. Starting from 70/55, decreasing Effects and increasing Music produced 60/65, then 50/75. Chromium separately rendered Wok music with Effects muted and checked the muted kitchen cue. [Pause controls](../../uat/evidence/R-07-pause-levels/round2/REPORT.md) · [Wok audio evidence](../../uat/evidence/T-15-sound/browser-audio-1126/REPORT.md)

The two focused test files passed six tests, including persistence of the last sample on a failed replay. The root TypeScript build, changed-file ESLint, design lint and whitespace check passed.

## Requests

The integrated T-17 run passed all 27 steps with zero recorded room, soft or independent failures. The 43 captures show solo service, five late watchers alongside three active cooks, and all eight cooks moving on replay. The same room played Arcade on the first multiplayer round and Gamelan after Play again. Both observations report unlocked and unpaused playback. TV speaker clarity and audible loop transitions remain for the physical listening session. [First round](../../uat/evidence/T-17-one-level/recipe-work-integrated-1127/music-first.json) · [Replay](../../uat/evidence/T-17-one-level/recipe-work-integrated-1127/music-replay.json) · [Paired report](../../uat/evidence/T-17-one-level/recipe-work-integrated-1127/REPORT.md)

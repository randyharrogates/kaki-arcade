# T-10-tutorial UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs -- T-10-tutorial --phones 3 --out f11-round13`
Commit: `a0f9f908b040f5006b0929a6e3fa3e2e77d54ec8`
Viewports: 1920×1080, 844×390, 1280×720

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1224.3 | completed |
| Start and capture the first lesson | 7294.7 | completed |
| All three cooks move through real phone sticks | 17414.2 | completed |
| All three cooks pick up from the real crate | 18043.1 | completed |
| Every cook places and chops their ingredient with cross and held circle | 24254.2 | completed |
| Every cook places on Serve and the first real round starts | 13413.2 | completed |
| After a completed real round the same room has no tutorial | 215197.8 | completed |
| Create room through host page | 955.5 | completed |
| New room with reduced motion and leader skip at step two | 25326.6 | completed |

Attempt counts (above 1 are retried):
- Start and capture the first lesson: phone1 Ready presses: 2 — retried
- Start and capture the first lesson: phone2 Ready presses: 1
- Start and capture the first lesson: phone3 Ready presses: 1
- All three cooks pick up from the real crate: seat-1 counter square-up pushes: 1
- All three cooks pick up from the real crate: seat-1 picks up a cucumber cross presses: 1
- All three cooks pick up from the real crate: seat-2 counter square-up pushes: 1
- All three cooks pick up from the real crate: seat-2 picks up a cucumber cross presses: 1
- All three cooks pick up from the real crate: seat-3 counter square-up pushes: 1
- All three cooks pick up from the real crate: seat-3 picks up a cucumber cross presses: 1
- Every cook places and chops their ingredient with cross and held circle: seat-1 counter square-up pushes: 1
- Every cook places and chops their ingredient with cross and held circle: seat-1 puts the cucumber on the board cross presses: 1
- Every cook places and chops their ingredient with cross and held circle: seat-1 chop holds: 1
- Every cook places and chops their ingredient with cross and held circle: seat-1 picks up the chopped cucumber cross presses: 1
- Every cook places and chops their ingredient with cross and held circle: seat-2 counter square-up pushes: 1
- Every cook places and chops their ingredient with cross and held circle: seat-2 puts the cucumber on the board cross presses: 1
- Every cook places and chops their ingredient with cross and held circle: seat-2 chop holds: 1
- Every cook places and chops their ingredient with cross and held circle: seat-2 picks up the chopped cucumber cross presses: 1
- Every cook places and chops their ingredient with cross and held circle: seat-3 counter square-up pushes: 1
- Every cook places and chops their ingredient with cross and held circle: seat-3 puts the cucumber on the board cross presses: 1
- Every cook places and chops their ingredient with cross and held circle: seat-3 chop holds: 1
- Every cook places and chops their ingredient with cross and held circle: seat-3 picks up the chopped cucumber cross presses: 1
- Every cook places on Serve and the first real round starts: seat-1 counter square-up pushes: 1
- Every cook places on Serve and the first real round starts: seat-1 places on Serve cross presses: 1
- Every cook places on Serve and the first real round starts: seat-2 counter square-up pushes: 1
- Every cook places on Serve and the first real round starts: seat-2 places on Serve cross presses: 1
- Every cook places on Serve and the first real round starts: seat-3 counter square-up pushes: 1
- Every cook places on Serve and the first real round starts: seat-3 places on Serve cross presses: 1
- After a completed real round the same room has no tutorial: phone1 Ready presses: 2 — retried
- After a completed real round the same room has no tutorial: phone2 Ready presses: 1
- After a completed real round the same room has no tutorial: phone3 Ready presses: 1
- New room with reduced motion and leader skip at step two: phone1 Ready presses: 2 — retried
- New room with reduced motion and leader skip at step two: phone2 Ready presses: 1
- New room with reduced motion and leader skip at step two: phone3 Ready presses: 1

Room creation failure diagnostics (console and pairing requests, including timing):
None

Expected errors (count):
None

## Real server

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![01-host-tv-step-1.jpg](01-host-tv-step-1.jpg) | | |
| ![02-phone1-phone-leader-step-1.jpg](02-phone1-phone-leader-step-1.jpg) | | |
| ![03-phone2-phone-cook-step-1.jpg](03-phone2-phone-cook-step-1.jpg) | | |
| ![04-host-tv-step-1-1280.jpg](04-host-tv-step-1-1280.jpg) | | |
| ![14-host-tv-step-2.jpg](14-host-tv-step-2.jpg) | | |
| ![15-phone1-phone-leader-step-2.jpg](15-phone1-phone-leader-step-2.jpg) | | |
| ![16-phone2-phone-cook-step-2.jpg](16-phone2-phone-cook-step-2.jpg) | | |
| ![17-host-tv-step-3.jpg](17-host-tv-step-3.jpg) | | |
| ![18-phone1-phone-leader-step-3.jpg](18-phone1-phone-leader-step-3.jpg) | | |
| ![19-phone2-phone-cook-step-3.jpg](19-phone2-phone-cook-step-3.jpg) | | |
| ![20-host-tv-step-4.jpg](20-host-tv-step-4.jpg) | | |
| ![21-phone1-phone-leader-step-4.jpg](21-phone1-phone-leader-step-4.jpg) | | |
| ![22-phone2-phone-cook-step-4.jpg](22-phone2-phone-cook-step-4.jpg) | | |
| ![23-host-tv-first-real-round.jpg](23-host-tv-first-real-round.jpg) | | |
| ![24-host-tv-second-round-no-tutorial.jpg](24-host-tv-second-round-no-tutorial.jpg) | | |
| ![34-host-tv-skip-step-2.jpg](34-host-tv-skip-step-2.jpg) | | |
| ![35-host-tv-skipped-real-round.jpg](35-host-tv-skipped-real-round.jpg) | | |

## Strips

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![13-strip-ring-move.jpg](13-strip-ring-move.jpg) | | |
| ![33-strip-ring-move-reduced.jpg](33-strip-ring-move-reduced.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |

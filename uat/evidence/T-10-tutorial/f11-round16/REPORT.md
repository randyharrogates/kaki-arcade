# T-10-tutorial UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Every still and strip looked at by the integrator on 2026-11-20.

Command: `node tools/uat/run.mjs -- T-10-tutorial --phones 3 --out f11-round16`
Commit: `3265e074c4519fb24b90496733f4da9c59e86d24`
Viewports: 1920×1080, 844×390, 1280×720

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1096.0 | completed |
| Start and capture the first lesson | 6182.8 | completed |
| All three cooks move through real phone sticks | 12785.7 | completed |
| All three cooks pick up from the real crate | 13849.9 | completed |
| Every cook places and chops their ingredient with cross and held circle | 21946.6 | completed |
| Every cook places on Serve and the first real round starts | 11156.1 | completed |
| After a completed real round the same room has no tutorial | 214744.6 | completed |
| Create room through host page | 902.2 | completed |
| New room with reduced motion and leader skip at step two | 21024.2 | completed |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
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

Room creation failure diagnostics (console, pairing requests and WebSockets, including timing):
None

Expected errors (count):
None

## Real server

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![01-host-tv-step-1.jpg](01-host-tv-step-1.jpg) | TV step 1 Move: ring at the target, four-step list, leader hint (placeholder kitchen art) | Integrator, 2026-11-20 |
| ![02-phone1-phone-leader-step-1.jpg](02-phone1-phone-leader-step-1.jpg) | Leader phone step 1: Skip tutorial shown | Integrator, 2026-11-20 |
| ![03-phone2-phone-cook-step-1.jpg](03-phone2-phone-cook-step-1.jpg) | Cook phone step 1: no Skip | Integrator, 2026-11-20 |
| ![04-host-tv-step-1-1280.jpg](04-host-tv-step-1-1280.jpg) | TV step 1 at 1280 × 720 | Integrator, 2026-11-20 |
| ![14-host-tv-step-2.jpg](14-host-tv-step-2.jpg) | TV step 2 Pick up: ring on the crate, Move ticked | Integrator, 2026-11-20 |
| ![15-phone1-phone-leader-step-2.jpg](15-phone1-phone-leader-step-2.jpg) | Leader phone step 2: Pick up highlighted | Integrator, 2026-11-20 |
| ![16-phone2-phone-cook-step-2.jpg](16-phone2-phone-cook-step-2.jpg) | Cook phone step 2: Pick up highlighted | Integrator, 2026-11-20 |
| ![17-host-tv-step-3.jpg](17-host-tv-step-3.jpg) | TV step 3 Act: rings on the three boards | Integrator, 2026-11-20 |
| ![18-phone1-phone-leader-step-3.jpg](18-phone1-phone-leader-step-3.jpg) | Leader phone step 3: Act highlighted | Integrator, 2026-11-20 |
| ![19-phone2-phone-cook-step-3.jpg](19-phone2-phone-cook-step-3.jpg) | Cook phone step 3: Act highlighted | Integrator, 2026-11-20 |
| ![20-host-tv-step-4.jpg](20-host-tv-step-4.jpg) | TV step 4 Serve: ring on Serve | Integrator, 2026-11-20 |
| ![21-phone1-phone-leader-step-4.jpg](21-phone1-phone-leader-step-4.jpg) | Leader phone step 4: Pick up highlighted | Integrator, 2026-11-20 |
| ![22-phone2-phone-cook-step-4.jpg](22-phone2-phone-cook-step-4.jpg) | Cook phone step 4 | Integrator, 2026-11-20 |
| ![23-host-tv-first-real-round.jpg](23-host-tv-first-real-round.jpg) | First real round after the tutorial: order, timer 3:30, score 0 | Integrator, 2026-11-20 |
| ![24-host-tv-second-round-no-tutorial.jpg](24-host-tv-second-round-no-tutorial.jpg) | Second round in the same room: no tutorial | Integrator, 2026-11-20 |
| ![34-host-tv-skip-step-2.jpg](34-host-tv-skip-step-2.jpg) | New room, leader skips at step 2 | Integrator, 2026-11-20 |
| ![35-host-tv-skipped-real-round.jpg](35-host-tv-skipped-real-round.jpg) | Real round after the skip | Integrator, 2026-11-20 |

## Strips

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![13-strip-ring-move.jpg](13-strip-ring-move.jpg) | Ring moving between lessons: settles with no overshoot | Integrator, 2026-11-20 |
| ![33-strip-ring-move-reduced.jpg](33-strip-ring-move-reduced.jpg) | Ring move with reduced motion: no tween, state changes only | Integrator, 2026-11-20 |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| The tutorial runs its four lessons on the TV and every phone, then the real round | Pass | 01–23 |
| It does not return after a completed round in the room | Pass | 24 |
| Only the leader can skip, and skipping starts the real round | Pass | 02, 03, 34, 35 |
| Press counts are true: only T-19's Ready retries on phone 1 | Pass | Attempt counts |

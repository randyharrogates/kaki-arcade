# T-10-tutorial UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs -- T-10-tutorial --phones 3 --out f11-round11`
Commit: `c5ebd52460e4663ec302f20c102fa290587a7fdd`
Viewports: 1920×1080, 844×390, 1280×720

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1438.8 | completed |
| Start and capture the first lesson | 6436.7 | completed |
| All three cooks move through real phone sticks | 15282.9 | completed |
| All three cooks pick up from the real crate | 13519.6 | completed |
| Every cook places and chops their ingredient with cross and held circle | 21933.6 | completed |
| Every cook places on Serve and the first real round starts | 11569.6 | completed |
| After a completed real round the same room has no tutorial | 220295.3 | completed |
| Create room through host page | 984.5 | completed |
| New room with reduced motion and leader skip at step two | 25456.0 | completed |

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

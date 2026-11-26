# T-73 · More screen space for the playable kitchens

TR-030, TR-032, TR-042, TR-057 · D-564

## Close-out

The first shift now puts time, score, stars and occasional warnings in a right-hand column. Three full recipe tickets sit at the lower safe margin, with overflow beside the final ticket. The camera compares this arrangement with the existing bottom HUD and chooses the larger uniform scale. All seven wider co-op kitchens and all three versus arenas already fill the safe width. They retain their bottom HUDs and team ownership. The guided tutorial fits the whole practice kitchen inside the existing golden-ratio primary column, above the full bottom-left room-code reservation. The teaching ring uses the same transform as its tiles. The checklist, order steps, recipe icons, 34 px HUD labels and 55 px figures retain their prior sizes. Authored floor plans, tile collisions, cook speeds and timing are untouched.

| Mounted kitchen | 1080p before → after | 720p before → after | Area gain |
| --- | --- | --- | ---: |
| First shift | 1,353 × 717 → 1,476 × 782 | 902 × 478 → 984 × 521 | 19% |
| Practice with checklist | 1,002 × 722 → 1,132 × 815 | 668 × 481 → 755 × 543 | 28% |
| Seven wider co-op shifts | 1,810 × 709 | 1,207 × 473 | 0% |
| Three versus arenas | 1,810 × 701 | 1,207 × 467 | 0% |

[Before and after](../../uat/evidence/T-73-kitchen-space/framing-comparison.jpg) · [720p overview](../../uat/evidence/T-73-kitchen-space/stages-1280.jpg) · [1080p overview](../../uat/evidence/T-73-kitchen-space/stages-1920.jpg) · [Actual kitchen and room-code boxes at both sizes](../../uat/evidence/T-73-kitchen-space/geometry.json)

The retained 24 PNGs cover eight co-op shifts, three arenas and the guided tutorial in Chromium using the packed production levels. Every capture checked the real room code for on-screen readable ink and unobstructed hit-testing. On the first shift its 301 × 89 px box begins at (1,564, 936) on the 1080p board and ends at the 55 px safe margin. During practice it begins at (55, 881), clear of the full practice board and checklist. Both sizes show complete three-ticket co-op queues; the arenas show each team’s order and +4 backlog. The route-pixel tests still distinguish the two team borders and the captions beneath each icon. Physical-TV reading distance and live game performance remain separate acceptance measures.

To reproduce the screenshots, use a checkout with the production `assets/dist` pack and installed Chromium. Set `KAKI_ALL_KITCHENS=1` and `KAKI_EVIDENCE_DIR` to a fresh directory, then run `pnpm exec vitest run games/tabao-rush/host/timber-ticket.dom.test.ts --maxWorkers=1`. To check one stage set `KAKI_KITCHEN_STAGE` to its catalogue ID or `tutorial`. The tutorial capture mounts lesson five with its actual five-row checklist and three-board target. The moving-ring test separately checks all nine lessons and the interrupted arc.

The 28,008-case reference sweep gives C1/C2/C3 = 0, C4 = 84 and C5 = 8,576 (previously 8,578). Both negative controls retain their original failures. All earlier ceilings and the prior exact snapshots remain upper bounds. The separate 360-case sweep of the actual tutorial camera gives C1–C4 = 0 and C5 = 160. The original framebuffer, artwork and ticket texture sizes are reused. The per-tick allocation test, prepared-resource checks, project TypeScript build, changed-file ESLint and design lint passed.

## Requests

Review: clean at `38777d332`. The independent reviewer checked the final camera transforms, HUD reservations, tutorial ring registration and pinned visibility measures. Independent runs with the A-20 and A-19 packed artwork gave identical counts in both the reference and guided-practice sweeps. The integrator owns combined batch verification and live acceptance.

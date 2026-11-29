# LL-39 · Recoverable falls

Requirements LL-003, LL-004, LL-006 and LL-009.

Rain at the Depot has an open inspection pit. Last Lorry has an exposed edge backstage. Both courses retain a route for bulky loads. Each crew races the same hazards and recovers its own movers and furniture. The remaining eight courses retain their existing records and routes.

## Close-out

Two solo controller recordings deliberately leave the safe freight route. In the depot, the mover loses the signature crate, grips it again after rescue and delivers all seven loads. In the theatre, the mover falls and returns to finish all eight deliveries. Both recordings replay from the beginning of the job. [Replays and assertions](../../apps/web/src/games/lift-lobby/src/fall-routes.test.ts)

A rescue releases both grips on paired freight and checks for clear floor for each mover and the full load. A thrown item can fly across the opening. The regular job clock continues during the fall. Independent race arenas keep their own movers, freight and rescues. New runs in these two jobs compare against v5 course times. Earlier records remain in the save.

## Main verification

All 236 Lift Lobby tests passed. The intentional fall replays finished with gold at 67.85 seconds (depot) and 111.40 seconds (theatre). Each recovery took 75 simulation ticks, or 1.25 seconds. The production Lift Lobby payload is 7,322,187 gzip bytes against an 8,000,000-byte budget.

A paired mobile Chrome controller selected job 7, walked into the opening, returned and walked away under player control. The visible lip, falling mover and subsequent movement were checked in the three TV screenshots. The theatre edge was also inspected at a four-crew pane size. [Paired TV session](../../uat/evidence/LL-39-falls/phone/REPORT.md) · [Depot crate](../../uat/evidence/LL-39-falls/job-7-fall.webp) · [Backstage mover](../../uat/evidence/LL-39-falls/job-8-fall.webp) · [Race panes](../../uat/evidence/LL-39-falls/race-falls.webp)

## Requests

Physical TV viewing remains a hardware playtest. Workspace verification passed its workspace and TypeScript checks and then stopped because the separate semantic-word-game prototype file `design-gate/semantic-word-game/table-audio.js` is outside the ESLint TypeScript project.

Review: clean

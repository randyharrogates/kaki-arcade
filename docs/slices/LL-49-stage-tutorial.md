# LL-49 · Skippable stage tutorials

LL-001, LL-002, LL-004 and LL-006.

After character selection, each connected mover can read the selected job’s controls and objective, hazard warnings and counterplay, and route or equipment instructions. The TV follows its local player while they are reading, then the first connected phone still reading. Phones advance independently. A player may skip on any page. The clock, moving obstacles and racing arenas start together when all connected readers are ready.

## Close-out

The ten guides cover the shophouse hoist, wedding stage wing, balcony handoff, marked force lanes, optional roof switches and recoverable drops where applicable. Simulation tests exercise independent Next, Back and Skip inputs, disconnections, save compatibility and the transition to gameplay. Private lesson text and controls fit the tested landscape controller size.

The paired Chrome run selected all ten jobs. In Shophouse Shuffle, the first racing crew skipped while the second read the vent and hoist instructions, returned to the controls, and pressed Ready. The tick stayed at zero and both crews received movement controls together. The remaining nine jobs showed their own named hazards in co-op, then started after both controllers skipped. [TV and phone screenshots](../../uat/evidence/LL-49-stage-tutorial/tutorial.webp) · [Browser playtest](../../uat/evidence/LL-49-stage-tutorial/paired/REPORT.md)

323 Lift Lobby simulation, renderer and replay tests passed on main. The production game payload measured 7,712,290 gzip bytes against the 8,000,000-byte budget. Full workspace verification passed TypeScript and then stopped at the unrelated ESLint project configuration for `design-gate/semantic-word-game/table-audio.js`.

## Requests

None.

Review: clean

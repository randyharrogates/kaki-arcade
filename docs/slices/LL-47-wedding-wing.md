# LL-47 · Wedding stage-wing passage

LL-003, LL-004, LL-006 and LL-009. Wedding Clear-Out.

## Close-out

Deliver both banquet tables to release the piano and the stage-wing latch. Approach the brass latch at the south end of the burgundy partition and press **Use / turn** empty-handed. The six leaves draw north over 48 simulation ticks and stay gathered for that crew. The dotted threshold leads directly from the piano toward the lorry. The central doorway remains usable throughout.

The moving collision envelope and the six fabric leaves share the same easing and dimensions. The swept footprint shrinks throughout the opening. A separate clock is stored in each crew’s arena, including after reconnection. The banquet table beside the delivery route now sits along the north wall. The original cargo manifest, table prerequisite and gold routes remain in place.

The [rendered board](../../design-gate/lift-lobby/art/wedding-wing.webp) compares the latched, opening and open passage, with both players carrying the piano through it. The mechanism uses the existing instanced solid pass. Compared with a fixed doorway, it adds twelve moving block instances, one latch and four threshold marks. The rebuilt stage mesh saves 8,460 uncompressed bytes.

The paired simulation replays the table deliveries from the entrance, walks an operator to the latch, grips opposite piano handles, crosses the new opening at y=4.5 and delivers to the lorry. An independent race checks that opening one partition leaves the rival partition closed. All 120 targeted tests passed, including the original campaign and four-crew deliveries. Workspace TypeScript, scoped ESLint and design lint were checked.

A paired browser controller delivered both tables, opened the stage wing and took the piano through the opening on the dolly. The two-mover regression also delivers it to the lorry. [Integrated controller run](../../uat/evidence/LL-47-wedding-passage/clear-wing/REPORT.md) · [Compared routes](../../design-gate/lift-lobby/art/crew-shortcuts.webp)

The updated chooser photograph ships at both detail settings. The revised job uses v9 best times and retains v8 records. All 299 integrated Lift Lobby and replay tests passed. The game payload is 7,332,226 gzip bytes against the 8,000,000-byte limit.

## Requests

None.

Review: clean

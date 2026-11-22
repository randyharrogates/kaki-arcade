# Round 15 rule audit (PERF-030, NFR-REL, PP-005)

Source evidence: cycle5-1122/perf.json, measurements[0].soak.inputs[4][196].
The reported grid:5 sample has appliedMs=null, clearedMs=1795281946616.3157,
and pressState.reason=null. It contains no layout/private picks or pick-time
phase snapshot. The stored array index is 4 (the harness normally labels that
phone 5); the brief calls it phone 4. No runtime evidence was regenerated.

Rules: games/peek-poker/src/rules/game.ts applyPicks toggles an existing pick
OFF, adds a new pick only if fewer than two are selected, and ignores picks
for locked/waiting players. Picks apply only in the pick phase. Another player's
pick never reserves the cell. views.ts publishes selected states but leaves
all other grid cells plain even with two selected. Thus a third new cell is
visibly enabled yet ignored by rule. The old artifact cannot distinguish this
from a phase/lock transition. No product fault is confirmed, and the old
failure remains unresolved rather than being retrospectively exempted.

New harness eligibility rejects a third new pick, accepts deselection, and
requires the control to remain in the live game layout. Trusted pointerdown
runs the same predicate synchronously before controller event handlers and
records its reason. New observations retain pressLayout for diagnosis.

Validation (sequential; requested environment applied):
- tools/perf/soak.test.ts: 31 non-DOM tests passed.
- pnpm exec tsc -b: passed after correcting exact optional typing.
- ESLint on the three changed code files: passed, zero warnings.
- pnpm run lint:design: passed, 734 files.
No git, browser/DOM tests, perf or UAT run.

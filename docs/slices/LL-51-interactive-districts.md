# LL-51 · Interactive freight districts

LL-002, LL-003, LL-004, LL-006 and LL-009.

## Brief

Expand the walkable footprint of all ten Shift House jobs. A player should be able to leave the original route, operate machinery with a controller, observe what the mechanism does, and earn a reward within their own crew’s match. Show each district in the stage tutorial and make its location discoverable even for a player who skips.

## Close-out

All ten dispatches are reachable from the ordinary loading floor. Each crew can claim 150 points once, before finishing its manifest. Exact union areas grew by 56–93%. [Floor plans and measurements](../../uat/evidence/LL-51-interactive-districts/floor-plans.webp) · [Dispatch gallery](../../uat/evidence/LL-51-interactive-districts/machines.webp)

Use the laundry line, postal sorter, procession float or estate tram to move a light manifest item parked on the work mat. It stays available for delivery when unloaded. The other jobs use a timed cooling drum, scale switch, binding press, priming pump, fly rail and pressure-release steamer. The TV footer points out the optional dispatch, the controller offers local action hints and the skippable tutorial shows the machine for the selected job.

Review: clean. The independent review checked crew isolation, switches, ground-level cargo support, cart and rider motion, stopped machinery, and terminal poses.

Local-main tests passed across 46 game, replay and TV test files (376 tests). A paired browser controller walked from the original First Flat spawn, operated three crank strokes and signed at the receiver. Only Red earned the 150 points. The other crew stayed on the starting floor with its machine untouched. [Playtest and motion strip](../../uat/evidence/LL-51-interactive-districts/laundry-race/REPORT.md)

The local-main game measured 7,675,472 bytes gzip against its 8,000,000-byte transfer budget. TypeScript, design lint and changed-file ESLint passed. Workspace verify still stops at the existing unrelated semantic-word-game/table-audio.js ESLint project error.

## Requests

None.

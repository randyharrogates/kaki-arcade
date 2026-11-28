# LL-09 · Personal crew selection

LL-001, LL-002, LL-003, LL-006 and LL-008. At the start of each job, each phone can tap a portrait to claim a mover. All eight choices fit on both screens. The TV names the owner of each claimed animal. A local player can use their stick and confirm button. The game clock starts when every connected player has a mover.

## Close-out

The [crew selection board](../../design-gate/lift-lobby/presentation/crew-selection.webp) compares a shared four-column sheet with a larger featured animal beside its roster. Matching the phone grid to the shared TV sheet lets eight people choose simultaneously with equal visibility. Both layouts share eight Blender portraits totalling 83,880 bytes. Portraits load when the player enters Lift Lobby.

The host settles competing taps in receipt order. Changing animals frees the previous choice. A disconnected player keeps their selection, and a disconnected player who has yet to choose receives an available animal when the others start. A rematch focuses each seat’s saved choice. Earlier best-time records and in-progress jobs remain readable.

Fifteen targeted tests passed, covering simultaneous claims, offline seats, legacy saves, reconnect, controls and conformance. Workspace TypeScript, changed-source ESLint and design lint passed.

## Requests

Include the phone and TV captures in the merged eight-seat playtest, checking a conflicting choice and a returning phone.

Review: clean

# C-71 · Recover an unattended room

## Close-out

PLAT-001 and PLAT-034. When every controller disconnects, the TV presents the same room QR and code over the current screen. The session remains mounted and a returning seat clears the recovery view. A terminal room exposes the existing new-room action on the TV. The ordinary lobby already displays the QR. Tests cover an empty roster, held seats, returning controllers, menu screens, a manually paused match and terminal pairing.

Review: clean

## Requests

Exercise simultaneous phone disconnects in the integrated playtest.

The room-code chip opens the same QR as a native modal during a game or while choosing one. Close or Escape returns focus to the trigger. The modal consumes menu navigation while game actions and simulation ticks continue. A local Chromium check verified keyboard activation, modal focus, Escape, click dismissal and restored focus. The paired scenario answers a live trivia question behind the QR before closing it.

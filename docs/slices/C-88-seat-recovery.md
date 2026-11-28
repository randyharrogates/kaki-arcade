# C-88 · Recover the same phone seat

PLAT-007, PLAT-009, PLAT-034 and DATA-004.

## Close-out

The active tab keeps the nickname. A second, bounded device record holds room and seat credentials only so a reopened phone link can recover its seat. The backup expires after twelve hours and a stale tab cannot overwrite a newer record during an ordinary disconnect. Existing tab records still load. The phone retries displaced signalling openings with the saved credentials and coalesces duplicate foreground notifications. Replacing a WebRTC peer no longer signals that its successor disconnected.

During a match the host holds the seat. On return to Results or the lobby it gives disconnected players two minutes to reconnect. A manual retry uses the held token. If the host confirms the seat has expired, the phone asks before requesting a new seat. An already claimed seat can be recovered by its current browser and the original phone retains its existing right to retake it.

Focused checks cover eight simultaneous signalling replacements, a lost acknowledgement, a three-player reverse-order return after four minutes away, closed-tab storage, a stale writer and explicit admission after expiry. All 394 targeted tests passed, including the production signalling reducer and simulated WebRTC match coverage. TypeScript, ESLint and design lint passed.

Review: clean

## Requests

Include browser-close and simultaneous return in the integrated room playtest.

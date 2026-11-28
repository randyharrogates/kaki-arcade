# C-118 · Shared selection controls

PLAT-006, PLAT-020, PLAT-022, PLAT-025, TR-053, TR-054, RZ-032.

## Close-out

Connected seats share the game picker, setup, team assignment, level selection, scoreboard and results. The host checks the responding connection, revision and phase. It preserves the acting seat through synchronous TV activation and uses a connected participant for physical TV commands in a spectator-local game. Only the holder's stick moves a held team marker. Disconnected seats and unknown connections cannot submit changes.

The kitchen accepts level inputs in seat order and tracks a held direction per player. Any co-op cook can edit team size. Rabakz gives all seats the scoreboard remote and presents Skip in the header during eligible question turns. Place, score and team points stay visible through rotation. Destructive player removal retains the existing moderation check.

[Rendered comparison](../../design-gate/shared-scoreboard/index.html) · [Mounted phone captures](../../uat/evidence/C-118-shared-selection/)

Review: clean

## Requests

Include a real multi-phone shared navigation pass in the integration UAT.

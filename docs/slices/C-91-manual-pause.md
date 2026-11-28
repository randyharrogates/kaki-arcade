# C-91 · Manual pause and current game setup

## Close-out

PLAT-023, PLAT-034 and PLAT-035. A disconnected seat keeps its place in the simulation. The clock continues and input from that seat stays neutral. Any connected player can pause, resume or choose an exit. The TV pause menu offers **Back to game setup** and **Quit to picker**. Returning to setup keeps the selected game and the paired room. An explicit departure below a game's minimum crew still follows the game's roster rules.

Targeted session, adapter, host, phone and menu tests covered simultaneous disconnects, reconnecting during a deliberate pause, and shared exit commands. Mounted Chromium checked the new TV menu within its safe area at 720p and 1080p. [Rendered options](../../design-gate/pause-return/index.html)

Review: clean

## Requests

Integrate with the reconnect and shared selection changes. Use the updated C-29 paired scenario for the integrated check.

# TT-01 · Turing Terrain

Post-v1 game specification: [Turing Terrain](../games/semantic-word-game.md). The shell lists it as the fourth playable game. A match needs two to eight paired mobile seats. The TV is a spectator. Setup, input and reveal run over the standard arcade session.

## Close-out

The leader chooses the risk level and turns per player. The game schedules unique nouns in setter rotation. Validated one-to-three-word clues go to the local, versioned scoring service. Public scores and private controls use separate views. The table stages the word and score half a second apart while opening eligible guess controls immediately. The show reveals guesses together before awarding points to all correct players or the setter. Timed turns, stable seat assignment, reliable delivery of private turn controls and deterministic receipt replay are covered by regression tests.

The renderer uses a pre-rendered Blender table, individual occupied seat layers, the existing arcade characters and an original 12-second adaptive music loop. It respects the arcade sound settings. The model is installed on the host machine, outside the web payload. See [installation and calibration](../../tools/terrain/README.md).

Independent review verified the private-view delivery gate, punctuation and word matching, score-record replay and transport decoding. The installed model qualifies all three curated clues for each of the 80 nouns at the 95 setting. The production game payload measured 96,009 bytes gzip in the initial integration build.

Review: clean

## Requests

Device play and tuning are separate from simulated phone and host verification. No public deployment is requested.

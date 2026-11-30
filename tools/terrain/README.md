# Turing Terrain scoring

Install Ollama on the Mac hosting the game. Start the Ollama app or run `ollama serve`, install the required model with `ollama pull gemma3:4b`, then start the arcade with `pnpm dev`. Opening Turing Terrain loads Gemma before play. Phones use the existing game server.

Development and local production preview expose the same readiness and scoring endpoints. For a future deployment, run Ollama and the model on the game server and mount the scoring middleware behind the same origin. The default Ollama address is `http://127.0.0.1:11434`. Set the server-side `KAKI_TERRAIN_OLLAMA_URL` for a private Ollama service address if needed. Keep Ollama off the public network.

Gemma receives only the secret and submitted clue. A single Gemma call scores semantic similarity from 1 to 100 using the five relevance ranges in the scorer prompt. The game uses the returned integer directly. A legal equivalent can reach 100. The normal game validator rejects the secret itself. Model or response failures return HTTP 503 and award no clue score.

Every match target draws from the full secret bank. The selected target sets the score a submitted clue must reach. To measure the reference clues with the game server running, use `python3 tools/terrain/check_model.py http://localhost:5150`. It reports the observed scores for each secret. Append new words to the bank to preserve saved draw counts by position. WordNet-derived vocabulary and clues are distributed under the included Princeton license.

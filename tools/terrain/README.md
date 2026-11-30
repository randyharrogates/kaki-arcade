# Turing Terrain scoring

Install Ollama on the Mac hosting the game. Start the Ollama app or run `ollama serve`, install the required model with `ollama pull gemma3:4b`, then start the arcade with `pnpm dev`. Opening Turing Terrain loads Gemma before play. Phones use the existing game server.

Development and local production preview expose the same readiness and scoring endpoints. For a future deployment, run Ollama and the model on the game server and mount the scoring middleware behind the same origin. The default Ollama address is `http://127.0.0.1:11434`. Set the server-side `KAKI_TERRAIN_OLLAMA_URL` for a private Ollama service address if needed. Keep Ollama off the public network.

Gemma receives only the secret and submitted clue. A single Gemma call scores semantic similarity from 1 to 100 using the five relevance ranges in the scorer prompt. The game uses the returned integer directly. A legal equivalent can reach 100. The normal game validator rejects the secret itself. Model or response failures return HTTP 503 and award no clue score.

The first 594 per-secret dealing ceilings were measured with the retired scorer. They are not evidence of Gemma target reachability. With the game server running, run `python3 tools/terrain/check_model.py http://localhost:5150` to audit the stored ceilings against actual Gemma responses. The reference clues are offline audit inputs only. Additional secrets enter the live bank after two legal clues reach 95 in Gemma. Retain the order of the live bank when adding entries because the host saves draw counts by position. The pending expansion pool and the live bank share one uniqueness check across secret words and accepted forms. WordNet-derived vocabulary and clues are distributed under the included Princeton license.

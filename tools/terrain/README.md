# Turing Terrain scoring

Install Ollama on the Mac hosting the game. Start the Ollama app or run `ollama serve`, install the required model with `ollama pull gemma3:4b`, then start the arcade with `pnpm dev`. Opening Turing Terrain loads Gemma before play. Phones use the existing game server.

Development and local production preview expose the same readiness and scoring endpoints. For a future deployment, run Ollama and the model on the game server and mount the scoring middleware behind the same origin. The default Ollama address is `http://127.0.0.1:11434`. Set the server-side `KAKI_TERRAIN_OLLAMA_URL` for a private Ollama service address if needed. Keep Ollama off the public network.

Gemma receives only the secret and submitted clue. It judges their relationship and the strength within it. Unrelated receives 1. For the other categories Gemma selects the integer directly. Associated spans 2–79, identifying 80–99 and equivalent 95–100. A legal equivalent can reach 100. The normal game validator rejects the secret itself. Model or response failures return HTTP 503 and award no clue score.

The existing per-secret dealing ceilings were measured with the retired scorer. They are not evidence of Gemma target reachability. With the game server running, run `python3 tools/terrain/check_model.py http://localhost:5150` to audit the stored ceilings against actual Gemma responses. The reference clues are offline audit inputs only.

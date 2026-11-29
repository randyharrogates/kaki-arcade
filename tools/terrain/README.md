# Turing Terrain local scoring

The Turing Terrain game runs through the standard host and paired phone routes. Only its scoring process needs Python 3, PyTorch, transformers and safetensors. Select an existing Python environment with these libraries. The other games do not start the scoring process.

Using that environment, download the model once:

```sh
python3 tools/terrain/model.py --install
```

Launch the usual stack with `pnpm dev`. If the default Python interpreter differs from the one chosen above, set `KAKI_TERRAIN_PYTHON` to that interpreter's absolute path before starting the stack. `KAKI_TERRAIN_MODEL` optionally overrides the cache directory. Both local Vite development and local production preview host the same scoring endpoints; a future deployment needs the application server and the scoring process together.

The [MiniLM model](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2/tree/1110a243fdf4706b3f48f1d95db1a4f5529b4d41) is Apache-2.0 and pinned by revision and file digests. The worker reads weights from disk, embeds whole phrases, mean-pools non-padding tokens and normalizes each vector. Each secret has three related clues used to calibrate its intended sense. Scores are integers on a game scale. Guesses use the game's explicit answer forms. No downloaded executable model code, external inference API, or per-clue network call leaves the local stack.

A clue earns 90+ when the secret ranks among its five strongest dictionary matches and its calibrated strength reaches 50. For 95+ the limits are top two and 60. A first-place match with strength of at least 95 earns 100. The integer below each qualifying band is capped so strength alone cannot cross the target. Tied words share a rank. Every clue is ranked against the full dictionary, including words ineligible for the selected target.

Each secret's maxTarget is the highest selectable target reached by two distinct legal reference clues in the pinned worker. Run `python3 tools/terrain/check_model.py` after editing the dictionary, scoring rule or weights. This checks reference-clue coverage. Open-ended clue quality needs separate tests using phrases outside the reference set.

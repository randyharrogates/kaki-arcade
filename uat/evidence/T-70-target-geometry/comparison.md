# T-70 target visibility sweep

The comparison varies the kitchen framing and the packed cook artwork independently. Each cell runs `games/tabao-rush/host/target-highlight-constraints.test.ts` against the same game sources at `f456bcc1e`, the same stations and the same reference font. For the earlier framing, replace only `games/tabao-rush/host/card-layout.ts` and `content-bounds.ts` with their versions at `60bfdd547`, the parent of T-66 (`c3baae618`). For the updated framing, use both files from `f456bcc1e`. Point `assets/dist` at the indicated packed manifest and its adjacent WebP pages, then run the unchanged sweep with `pnpm exec vitest run games/tabao-rush/host/target-highlight-constraints.test.ts --maxWorkers=1`.

C5 counts target/camera/seat-count/lane combinations in which at least one sampled foreground position leaves too few seat-colour pixels visible. Its required area is the smaller of 30 reference pixels² and the visible ink area of the target word. `kitchenFit` supplies the area scale and also sets the prepared plaque typography. The body, registered head and carried-item alpha union determines which pixels the cook covers. Both inputs affect the measure. The sweep samples contact boundaries and centres on eight neighbouring tiles. Physical TV readability requires separate observation.

| Framing | Packed art | Cases | C1 | C2 | C3 | C4 | C5 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Before T-66 | T-62 with A-18 carries | 28,008 | 0 | 0 | 0 | 84 | 8,629 |
| T-66 | T-62 with A-18 carries | 28,008 | 0 | 0 | 0 | 84 | 8,578 |
| Before T-66 | T-62 plus A-19 poses | 28,008 | 0 | 0 | 0 | 84 | 8,629 |
| T-66 | T-62 plus A-19 poses | 28,008 | 0 | 0 | 0 | 84 | 8,578 |

The framing accounts for the net reduction of 51 failed cases. Across all four runs, the round-3 control found one C2 violation at iteration 325 and the displaced edge-4 control found one C1 violation on iteration 1. All their other counters were zero. The second row reproduces the original snapshot assertion failure. The fourth row passes all four tests with the new exact expectation.

| Packed input | Manifest SHA-256 | Full cook body WebP filename hashes (pages 0–3) |
| --- | --- | --- |
| T-62 | `f9670aaa395cbbd17bf405b4a2e2cc3b3d5ea86968144a3341ed90ca9ba20d98` | `b1d0acac561f9be6`, `7cf910e7559fe917`, `3ab86933a7d77c24`, `e71ebabc06f4d757` |
| T-62 plus A-19 | `8bf2740f8179f61212af2a62a61b3f36692914749473ea4ea9ad14362437b33d` | `b7f7238412bc9d11`, `e2e3a1128bfc8122`, `aec73d65d9e7418e`, `03d119bbe46deb70` |

The head and item full pages retain `ec97fd317ed3ba08` and `a34c638acc3026d0`. With each pack, `python3 -I tools/t36/masks.py` given `[]` produces 43,140 cook/carry coordinates. Joining its sorted `cook` strings with LF and no trailing LF gives identical SHA-256 `0101c4863aa6b6c7913230c416bca28e7dab4cb07b72dd0eefbfd65791a45cbd`. The changed body pages therefore leave the sampled union intact. Both runs use Pillow 11.1.0 and the macOS SFNS reference font with SHA-256 `44890958f3e0b997028121ed7c7a789f3f5cce227c7a93ce8f86ec0db26da571`.

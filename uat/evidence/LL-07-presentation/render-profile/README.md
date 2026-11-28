# Lift Lobby TV rendering

The Last Lorry diagnostic moves eight players. After warm-up it samples 120 draws, including a synchronous pixel read. Full-detail p95 was 4.5 ms for one co-op canvas and 5.3 ms for two versus canvases. The half-detail figures were 1.6 and 2.1 ms. A separate two-mover replay took the sofa through the doorway and back to its exact starting position with both grips intact. [Draw measurements](render.json) · [Doorway replay](doorway.json)

## Full production rounds

The Mac drove the external Beyond TV in 1920 × 1080 mode. CoreGraphics confirmed 60 Hz on both active displays and WindowServer located the headed Chrome host on the external display before and after each match. Eight paired browser controllers sent stick and action input throughout stage 8. Chrome's pre-round frame interval was 33.3 ms. A separate visible Chrome window drawing a single moving rectangle measured the same 33.3 ms median and a 35.2 ms p95 on the same TV. [Baseline with native window and display evidence](tv-baseline.json)

| Mode | Round | Frames | Median | p95 | Longest | Over 50 ms |
|---|---:|---:|---:|---:|---:|---:|
| Shared co-op | 272.48 s | 8,164 | 33.3 ms | 35.1 ms | 182.7 ms | 2 |
| 4 versus 4 | 272.70 s | 8,180 | 33.3 ms | 35.1 ms | 35.4 ms | 0 |

The runs missed the 16.7 ms reference target. The repository guard recorded PERF-001 as unassessed because macOS system_profiler omitted the built-in panel's rate. The supplemental CoreGraphics snapshots record both actual modes. The 182.7 ms frame remains unexplained. PERF-002 and the speaker/listening check still require the TCL's own browser and an in-room observer. The original 3840 × 2160, 30 Hz mode and 1920 × 1080 desktop scaling were restored after the runs. [Co-op report](../production-tv-coop/PERF.md) · [Versus report](../production-tv-versus/PERF.md)

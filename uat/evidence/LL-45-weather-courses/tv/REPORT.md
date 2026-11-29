# Lift Lobby TV picture and presentation measurements

On 29 November 2026 a separate headed Chrome kiosk ran on the connected Beyond TV, using the Mac’s Apple M3 Metal renderer over HDMI. The display reported 1920 × 1080 logical pixels at double density and 30 Hz. macOS reserved 30 logical rows for its menu bar. The measured Chrome content area was 3840 × 2100 physical pixels at screen X −1920, Y 30. A 16:9 co-op view fits inside that area.

| View on the Beyond TV | Previous buffer per crew | Revised buffer per crew | Revised samples per pixel | Revised p95 presentation interval | Revised p95 draw and readback |
|---|---:|---:|---:|---:|---:|
| Co-op, Lower | 1872 × 1053 | 3744 × 2106 | 4 | 34.8 ms | 17.1 ms |
| Co-op, Full | 3744 × 2106 | 3744 × 2106 | 4 | 34.8 ms | 18.6 ms |
| Four crews, Lower | 800 × 450 | 1472 × 828 | 4 | 34.7 ms | 27.9 ms |
| Four crews, Full | 1472 × 828 | 1472 × 828 | 4 | 35.1 ms | 19.1 ms |

Both previous Lower configurations had zero multisamples. The [before/after HDMI capture](beyond-tv-team.webp) shows the upper-left crew’s drawing area at physical screenshot scale. [Raw display, GPU and timing measurements](beyond-tv-hdmi.json)

The kiosk rendered job 2 using production WebGL scene code, geometry, cameras and race layout CSS. Each sample used 32 idle display intervals, 105 warmed display intervals with the scene animating, then 55 draws timed through a one-pixel GPU readback from every pane. Idle p95 on the revised build ranged from 33.8 to 35.0 ms on the 30 Hz output. The interval includes browser scheduling. The separate readback forces completion of queued drawing commands. These are short renderer diagnostics on a Mac driving an external display. They do not establish the platform’s 180-second gameplay milestone, TV-internal browser performance, or screen processing latency.

A second Chrome run used exact-sized 16:9 viewports. At 1920 × 1080 Lower changed from 960 × 540 with zero samples to 1920 × 1080 with four samples. At 3840 × 2160 Lower changed from 1920 × 1080 with zero samples to 3840 × 2160 with four samples. Full rendered the complete physical buffer at both 3840 CSS pixels and 1920 CSS pixels at double density. The detached Auto benchmark generated four independent 960 × 540 canvases at 1080p and four 1920 × 1080 canvases at 4K. [Buffer measurements](chrome-buffers.json) · [1080p detail comparison](tv-detail.webp) · [Mac draw-cost comparison](mac-draw-cost.json)

# Lift Lobby live 3D gameplay

The four recordings use the production host, original meshes, music and sound effects. Controller inputs advance the real simulation. Each recording has a matching input log with the cargo position, height and pitch on every simulation tick. The [frame strip](live-contact/contact-sheet.jpg) shows three cropped moments from each film.

| Clip | What happens |
|---|---|
| [Clear the low wall](live-contact/over.mp4) | A carton leaves the mover, clears the 1.22 m bedroom partition and lands beside the bed. |
| [Hit the taller cabinet](live-contact/blocked.mp4) | The same carton strikes the 1.67 m television cabinet six simulation ticks after the throw. It comes back down on the approach side. |
| [Stack a carton](live-contact/stack.mp4) | The carton lands on the fruit crate and settles with its base 0.859 m above the floor. |
| [Lift and lower a sofa](live-contact/tilt.mp4) | Two movers hold opposite handles. One raises their end, both lift, and then their hands descend with the sofa through floor contact. |

Each clip contains 1080p H.264 video and a two-channel AAC track. Decoded audio peaks range from −13.0 to −10.3 dBFS. Listening on the TCL's own speakers remains part of the owner's playtest.

In two 4v4 recordings, all eight species take turns carrying the sofa. In each pane the pair pivots the long side through the doorway, turns outside, lowers the load and opens its hands. The far mover passes behind the sofa while its player marker stays visible. [First cast](cast/crew-a.mp4) · [Second cast](cast/crew-b.mp4) · [First cast frames](cast/crew-a-doorway.jpg) · [Second cast frames](cast/crew-b-doorway.jpg)

The [stage contact sheet](eight-jobs.webp) shows each co-op job. The [eight-controller campaign report](../LL-01-lift-lobby/first-webgl-1128/REPORT.md) includes both versus arenas for every job, independent crew scoring and the shared results. The [controller-driven delivery frames](phone-delivery-strip.jpg) follow the carton from the flat to the lorry.

## Latest camera and performance

The [co-op gameplay film](../LL-15-crew-camera/playback/coop.mp4) shows the new camera and footwork on integrated main. The [campaign report](../LL-01-lift-lobby/follow-camera-1129/REPORT.md) covers all eight stages in both modes.

| Stage 8, eight paired controllers | Frame p95 | Longest frame |
|---|---:|---:|
| [Co-op](follow-camera-1129-perf-coop/PERF.md) | 17.6 ms | 17.8 ms |
| [4v4](follow-camera-1129-perf-versus/PERF.md) | 18.2 ms | 18.8 ms |

Both 270-second production rounds had zero frames over 50 ms. Both exceeded the 16.7 ms p95 target. An [empty headed Chrome window](reference-empty-window.json) on this desktop measured 17.3 ms p95. macOS omitted the built-in display refresh from its report, so the hardware guard recorded “not assessed”. The TCL's native browser and speakers remain for the owner's playtest.

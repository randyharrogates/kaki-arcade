# LL-45 · Weather, moving machinery and rooftop jobs

LL-003, LL-004, LL-005, LL-006 and LL-009.

## Playtest brief

Add a distinct active hazard to each job. Give crews a visible warning, room to avoid it and a way to recover when someone or something goes over an edge. Test an unattended mover being pushed into a fall, a voluntary detour to a third-storey work area, and a competing crew playing through the same job independently.

Trace TV image quality from the host's automatic detail selection to the WebGL pixels in each pane. Exercise Full and Lower on a 1080p screen, a high-density screen and a 4K screen.

## Courses

| Job | Active obstacle | Route choice |
|---|---|---|
| First Flat | Crosswind on the laundry line | Time the grille shortcut or use the wider door. |
| Shophouse Shuffle | Roaster pressure vent beside the bean hopper | Climb to the rooftop exhaust to give the floor crew a quiet interval. |
| Lift Lobby Jam | Powered parcel sorter | Keep clear of the roller strip while positioning loads for the lift. |
| Pasar Pack-Up | Produce sweeper | Pass after the head lifts clear of the lane. |
| Office Hours | Studio tracking rig beside a cable vault | Wait for the moving rig or take the longer turn. |
| Wedding Clear-Out | Floral arch blower | Carry heavy furniture around the stream of air. |
| Rain at the Depot | Lightning surge beside the inspection pit | Stay outside the marked lane until the discharge ends. |
| The Last Lorry | Moving scenery beside the exposed loading deck | Wait for the head to lift before bringing both ends of a load across. |
| Last Orders at the Mall | Dish return belt beside a tray chute | Keep to the side when the belt is running. |
| Keys to the Flat | Service-yard wash | Restore the third-floor pump to give the crew below time to cross. |

The two rooftop stations pause the hazard for 20 seconds in the servicing crew’s arena. Other crews continue on the shared hazard cycle. Movers receive lane warnings on their phones. The TV shows the hazard and plays a warning and contact sound in the corresponding crew’s stereo field. Three lamps signal the onset before the effect changes the position of a mover or load. The hazard tests include a two-person sofa sliding over the exposed edge, grip release, recovery and continued play in the three other arenas.

## Close-out

On integrated main, all 297 Lift Lobby, replay and automatic-detail checks passed. Four paired browser controllers entered separate racing arenas in Rain at the Depot. One mover walked into the lane and released its stick. The discharge pushed that mover into the pit, followed by rescue, while the other three crews stayed in place. The Lift Lobby production payload measured 7,333,017 gzip bytes against an 8,000,000-byte allowance. [Four-controller playtest](../../uat/evidence/LL-45-weather-courses/storm-race/REPORT.md)

The course boards show each warning and active phase, and both rooftop routes. [Jobs 1–5](../../uat/evidence/LL-45-weather-courses/jobs-1-5.webp) · [Jobs 6–10](../../uat/evidence/LL-45-weather-courses/jobs-6-10.webp) · [Third storeys](../../uat/evidence/LL-45-weather-courses/third-storeys.webp)

The Beyond TV reported 3840 × 2160 at 30 Hz. The Chrome window provided a 1920 × 1050 CSS viewport at double density. The Lower co-op framebuffer increased from 1872 × 1053 to 3744 × 2106, and each four-crew pane increased from 800 × 450 to 1472 × 828. Lower went from zero multisamples to four. The revised Lower median presentation interval was 33.3 ms in both modes, with p95 of 34.8 and 34.7 ms respectively. [HDMI test and captures](../../uat/evidence/LL-45-weather-courses/tv/REPORT.md)

The workspace check and full TypeScript build passed. Workspace-wide verification stopped during ESLint because the separate semantic word game prototype `design-gate/semantic-word-game/table-audio.js` is outside the configured TypeScript project.

## Requests

The connected Beyond TV was tested over HDMI with the Mac driving Chrome. The TV’s internal browser and panel post-processing were outside this test.

Review: clean

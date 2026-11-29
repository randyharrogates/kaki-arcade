# LL-38 · Moving crossings, upstairs deliveries and hidden rooms

LL-001, LL-002, LL-003, LL-004, LL-005, LL-006 and LL-009.

## Close-out

Each of the ten courses has a timed, solid traffic crossing. The two largest jobs have a second crossing. Controllers can wait, walk around a trolley or pass behind it. The courses share the same movement rules in co-op and two- or four-crew races. The updated courses have separate best times. Earlier course records remain readable.

| Job | What the crew can discover or master |
|---|---|
| First Flat | Throw a carton into the lorry for the Air delivery stamp while the laundry cart crosses. |
| Shophouse Shuffle | Carry stock down the upstairs stairway and time the coffee cart. |
| Lift Lobby Jam | Use the disguised mail door, explore the Dead Letter Office and collect its lost postmark. The lift challenge checks that each load rode the lift. |
| Pasar Packdown | Toss a crate over the standing market counter for a Market relay stamp, or fold the counter for a heavy load. |
| Office Hours | Send loose light cargo toward the skybridge on the powered dispatch rollers. |
| Wedding Clear-Out | Bring cargo down the bridal gallery stairs and coordinate the piano move around the flower trolley. |
| Rain at the Depot | Operate the drain to gain twelve seconds of dry traction on the wet apron. |
| The Last Lorry | Find the stage-flat dungeon door, enter the Dragon Prop Vault and recover its seal. |
| Last Orders at the Mall | Time two crossing trolleys and park the chiller behind the marked line to earn Cold bay parking. |
| Keys to the Flat | Carry family belongings down the maisonette stairs through two separate traffic lanes. |

Secret rooms open from an empty-handed Use on a nearby clue. Use at the collectible recovers it and Use at the return pad brings the mover back. Each crew can discover its own room. Optional stamps appear on the receipt and do not affect competitive placing.

Full detail renders to the displayed physical pane size up to 3840 × 2160. At 4K, lower detail uses 1920 × 1080. The engine observes canvas size and display density and sizes each split independently.

## Evidence

The 48 new recorded co-op clears, ten asymmetric races and ten four-crew replays exercised the actual controller inputs. Two additional rehearsals check the paired sofa turn and the moving crossing. Independent tests exercise the three upstairs loads, actual discovery, collection and return from both bonus rooms, conveyor operation, wet/dry braking and all three optional stamps.

Integrated Chrome checks observed 3840 × 2160 in Full at native 4K and on a 1080p viewport at device pixel ratio two. Lower on a 4K viewport rendered 1920 × 1080. Four emulated phone controllers selected movers on the local main server, launched four separate crews and delivered a carton to the green lorry. The 223 Lift Lobby and rehearsal tests passed. Workspace verification stopped at an unrelated ESLint project configuration error for `design-gate/semantic-word-game/table-audio.js`.

[Native 4K capture](../../uat/evidence/LL-38-moving-stages/stairs-native-4k.webp) · [Drawing buffers](../../uat/evidence/LL-38-moving-stages/render-buffers.json) · [Hidden rooms](../../uat/evidence/LL-38-moving-stages/hidden-rooms.webp) · [Landings](../../uat/evidence/LL-38-moving-stages/landings.webp) · [Service controls](../../uat/evidence/LL-38-moving-stages/service.webp) · [Jobs 1–5 traffic](../../uat/evidence/LL-38-moving-stages/traffic-first.webp) · [Jobs 6–10 traffic](../../uat/evidence/LL-38-moving-stages/traffic-last.webp) · [Paired race](../../uat/evidence/LL-38-moving-stages/four-phones/REPORT.md)

## Requests

Physical television viewing and native TV browser frame-time acceptance require a hardware playtest.

Review: clean

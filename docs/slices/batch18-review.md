# Batch 18 visual review

Reviewed 2026-11-26. All four captures are from `8bdc5d8f6`, before the Rabakz
fact-graph merge. Each `run.json` reports `completed-awaiting-visual-review`,
with zero step, soft or independent failures. Opened 228 image files across
the four runs, including all strip frames and the generated PNG crops. Checked
the bracket, fire, trolley and 1280 px HUD regions at native scale.

| Slice | Steps | Images | Evidence |
|---|---:|---:|---|
| T-10 tutorial | 24 | 32 | [Run](../../uat/evidence/T-10-tutorial/batch18-3p-1126/REPORT.md) |
| C-29d production chip | 150 | 44 | [Run](../../uat/evidence/C-29d-production-chip/batch18-3p-1126/REPORT.md) |
| X-13 Wok Kaki versus | 60 | 58 | [Run](../../uat/evidence/X-13-wok-kaki-versus/batch18-8p-1126/REPORT.md) |
| T-19 Wok Kaki coverage | 278 | 94 | [Run](../../uat/evidence/T-19-wok-coverage/batch18-8p-1126/REPORT.md) |

## T-19 Wok Kaki coverage

| Capture | Observation |
|---|---|
| 01–02 | Level 2 at 1920 and 1280. Wash and rack labels and the order cards remain in frame. |
| 03–04 | Level 3 at both sizes. Side crates and the top station run remain visible. |
| 05–06 | Level 4 at both sizes. The trolley and side racks fit. At 1280, two order cards occupy the left side and the timer, score, stars and code occupy the right side. No order card over the HUD. |
| 07–08 | Level 5 at both sizes. Extinguisher and both station rows in view. Satay and chicken rice show icons at the individual route steps. |
| 09–10 | Level 6 at both sizes. Trolley, side stations and the three order cards stay within the frame. |
| 11, strip 20, 21 | Burnt food before ignition, followed by smoke and the origin fire status. The cook partly covers the origin flame in the front-on view. |
| Strip 30 | Origin continues burning and the adjacent Chop station has a visible flame. |
| 31, strip 40 | Cook 1 holds the extinguisher at the origin cooker. Its status glyph is empty and the adjacent Chop and Wok stations are still burning. The origin stays unlit in all eight frames. The put-out is at tick 3016, strip ends at 3058, and the next eligible spread tick is 3068. |
| Strip 49, 50 | The origin displays the flame glyph again after the spread event. This matches D-503's legal relight from a burning neighbour. |
| 51 | Burnt food on level 4 with no fire glyph or flame. |
| 52, `glow-pixels.png` | Raw chicken in Cook 1's hands. Seat-coloured numbered brackets at Chop and Bin. In the native crop the two unobstructed Chop stations each have all four corners; Cook 3 overlaps part of the third. The pixel sample lists all four accepting stations, with 7–20 accent pixels on each sampled arm. |
| 53 | Empty-handed cook targets the Chicken crate, with a blue frame. |
| 54 | The held chicken and the target frame remain visible before the press. |
| 55 | Chicken is at the selected station and its marker changes after the press. |
| 56–57 | Feet remain on the kitchen floor on the north and south counter approaches. Target highlights do not move the cook onto a station. |
| 58–63 | Reviewed the labelled kitchens for levels 1 to 6. Crate, appliance and service labels are identifiable. Cooks can naturally occlude part of a plaque when standing close to it. |
| 64–67 | The picker starts with no filled stars. Results award one star for 242 points, and the first level retains one star in the picker after play again and after host reload. |
| 68–70 | Dirty plate in hand, rejected at Plate, then reused after washing. Dirt is visible in the return and refusal captures. |
| 71, strip 84 | Caught raw chicken, with the strip showing transfer from blue to red. The independent rendered arc samples are in `throw-raw-samples.json`. |
| 85, strip 98 | Caught chopped chicken, with the same transfer visible and a different food silhouette. The independent rendered arc samples are in `throw-chopped-samples.json`. |
| 99–100 | An uncaught item is visible on the floor, then in the cook's hands. |
| 101–102 | Counter hand-off, then the second cook holding the item. |
| 103–105 | Service shows `+100` and `Tip +5`; expiry reduces the displayed score to 80; the rejected plate leaves a `Missing rice` notice. |
| 106–109 | Raw and processed rice in hand and on the cooker. The four rice crops distinguish loose grains from the cooked mound. |
| 110–113 | Raw and processed chicken in hand and on Chop. The four chicken crops distinguish the raw shape from the cut pieces. |
| 114–115 | Cucumber slices at Chop and in hand. Both cucumber crops preserve the green ring and pale interior. |
| 116–117 | Plated chicken rice on Plate and in hand. Both plated crops show the three components, with part of the station view occluded by the cook. |
| 118–119 | The burnt form is dark at the cooker and in hand. Both burnt crops show the altered silhouette or scorch detail. |
| 120, strip 133, 134 | Eight cooks enter by two routes and converge on the east corridor. The strip shows motion and a cluster at the common destination. Randy approved the pre-contact give-way step in D-553. |
| 135–137 | Cucumber plaque remains readable in the single-, two- and eight-seat frames. The native crops show the dark halo behind restored letters where the lower strokes enter the seat-colour band. The separate `rice-{1,2,8}-cooks.png` captures preserve the plain Rice word. |
| 138 | Unlabelled counter uses a plain coloured frame. Its matching crop has no text or restoration halo. |
| `empty-hand-ring-3x.png`, `carrying-ring-3x.png` | Target frame and foreground cook remain legible through the empty-hand and carrying states. |

The label, depth and ingredient screenshots show the tested browser scenes.
The real-TV three-metre checks remain open.

## X-13 Wok Kaki versus

| Capture | Observation |
|---|---|
| 01, 15, 29, 44, 58, 72 | All six team selection captures show the expected 2–2 split and separate side names and player chips. |
| 02, 16, 30, 45, 59, 73 | All six corresponding cook pickers keep portraits, seat indicators and control instructions in view. The same `Pick your cook` title wraps after `your`. |
| 03, 17, 31, 46, 60, 74 | Both detail modes show each arena corner to corner, with two score chips and one central timer. The centre treatment changes with the arena. Order cards sit below the two kitchens. |
| 04, 47 | Pantry stock, plates and the gold order plaque are visible in arena 1. |
| 05, strip 12, 48, strip 55 | Gold offer is visible at both detail modes, separate from the side order cards and the room code. The cook holding the dish has red numbered brackets on Plate, Serve and Bin on the red side. No red bracket on their unreachable blue counterparts. The permanent team-colour outlines remain visible on both sides. |
| 13, 56 | The red chip and the pop-up both show 100 after serving. The outgoing gold card is fading below the kitchen, clear of the score chip. |
| 14, 57 | Both final results show red 13, blue 0, with matching team rows. `run.json` records seven expiries per kitchen. Seven 25-point expiries reduce the red raw score from 200 to 25, which displays as 13 on the two-cook scale. |
| Strips 26, 69, stills 27, 70 | The green trade item crosses the centre gap and appears in the receiving kitchen in both modes. Its position rises and falls across successive strip frames. |
| 28, 71 | Trade arena results display a 0–0 tie and both side markers. |
| 32, 75 | Shared pantry counters and both Sabo hatch signs in view. |
| Strips 41, 84, stills 42, 85 | Dirty plate crosses the centre via the hatch and appears by the opposing Wash. Source red chip shows 54 during this play. |
| 43, 86 | Sabo results show a 0–0 tie. `run.json` records six red and seven blue expiries, consistent with the red score reaching zero after the mid-round capture. |
| 87–88 | Team screen and picker show 3 humans against 1 before Ready. No bot visible while choosing. |
| 89 | Round begins with Bot 5 and Bot 6 on the blue side. |
| 90–91 | New phone shows `Watch until the next round`, with gameplay buttons disabled. TV retains both bots, but their labels change to Bot 6 and Bot 7. This is the handoff's bot-identity cosmetic fault. |
| Strip 100 | Both bots move, collect ingredients and work at their blue stations. Neither uses the Sabo hatch in the strip. |
| 101–102 | Results show the winning side and human rows. The next picker removes the bot roster and shows the former watcher as a chooser. |
| 103–104 | Eight-cook picker shows seven ready bots, then the eight cooks appear in the full-house kitchen. |
| Strip 113 | Trolley sits by Bowls in frames 1–5, then moves north in frames 6–8. Frames 3–5 wrap `Trolley coming` into the narrow HUD cell. Native trolley crops retain the canopy, cups and label. Frame 6 puts that assembly between the Cook and Extinguisher plaques. The strip lacks trolley position telemetry for a tile-by-tile layer comparison. |
| 114 | Full-house run records 974 points and zero stars. The separator hangs at the end of the first line. |
| 115–116 | Three-cook picker shows two ready bots, then the kitchen shows the three cooks. |
| Strip 125 | Two bots move from the top crates towards the preparation counters and work on ingredients. |
| 126 | Toast shift records 668 points and one star. The same separator hangs at the end of the first line. |

A second review compared native frames 5 and 6 with the source sprite and batch 17. The cart advances one tile and its opaque name plaque hides both front wheels. T-54 tracks the plaque placement under D-346.

The scores are automated bot runs with an idle human. The results are evidence of
play and scoring presentation. Human star calibration remains open under OQ-071.

## T-10 tutorial

| Capture | Observation |
|---|---|
| 01–04 | Pick up Satay on the TV at both sizes. Leader and cook phones highlight Cross. The skip control is visible only to the leader. |
| 05–07 | Chop prompt and three target boards on the TV. Both phones highlight Circle. |
| 08–10 | Grill prompt and target on the TV. Both phones retain Circle for the action. |
| 11–13 | Cucumber pickup prompt and crate highlight. Both phones return to Cross. |
| 14–16 | Chop side prompt and the two Circle highlights. The ring fits within the phone frame. |
| 17–19 | Get a plate prompt and rack target. Both phones highlight Cross. |
| 20–22 | Add satay prompt and Plate target. Both phones retain Cross. |
| 23–25 | Add side prompt, with cucumber at Chop. Both phones retain Cross. |
| 26–28 | Serve prompt and highlighted service counter. Both phones retain Cross. |
| 29–30 | First real round starts after the tutorial. Second round goes straight to the kitchen. |
| 31–32 | Reduced-motion room at step 2, followed by the real kitchen after Skip. |

## C-29d production chip

| Capture | Observation |
|---|---|
| 01–02, 17–18 | Code remains readable below the tutorial board at both resolutions. |
| 03–12 and strip 13 | In the 1920 transition the first frame shows the tutorial chip at bottom left. Frames 2–10 show it at bottom right, clear of the kitchen and HUD. |
| 14–16 | Kitchen code remains visible at 1920 and 1280 and with three order cards during the 1920 round end. |
| 19–28 and strip 29 | The 1280 transition preserves the same clear placement in all ten frames. |
| 30–31 | Kitchen code and single order card are clear at 1920 and 1280 in the second room. |
| 32–35 | Ali Bomb memorise and pick screens retain a code-only chip above the right column at both sizes. |
| 36–38 | Rabakz question at both sizes and pause overlay. The bottom-right code is clear of question, answers and volume controls. |
| 39–40 | Reveal retains the bottom-right code. The correct answer is visible. |
| 41–44 | Mid-match scoreboard and reduced-motion captures place the code in the top right at both sizes. |

The capture proves the chip layout before the Rabakz merge. The production
request evidence samples an idle cooking round. Active gameplay request coverage
for PERF-023 and an audio playback check still need their own evidence.


## Gameplay requirements carried over from earlier batches

Reviewed the rule implementations and their assertions against the T-19 evidence.

| Requirement | Browser observation and assertion |
|---|---|
| TR-004 | Stills 103–105 show the serve and separate tip, the expiry deduction and the reason for refusal. The scenario also checks that refusal leaves the incomplete dish in hand. |
| TR-008 | Stills 68–70 follow a served plate back to the return, a refused dirty plate and its reuse. The assertions track the same plate ID through washing and adding prepared food. |
| TR-023 | Stills 101–102 show the counter handoff. The second player's held item has the original ID. |
| TR-022 | Stills 120 and 134 and strip 133 cover the eight-cook corridor. The test checked motion and opposing groups passing the one-tile throat over at least 1,200 simulation ticks, with the pairwise overlap bound enforced. D-553 settles the pre-contact steering question raised by the independent T-39 review. |

Review: clean. The rules, automated checks and observed T-19 outcomes cover TR-004, TR-008, TR-023 and TR-022.

## Knife and extinguisher visibility

A follow-up compared A-02b round-seven pose boards and the current packed body sprites with batch 18. The southeast chopping pose exposes the blade on frames 1 and 2. On the other four frames the cap covers it. The east-facing extinguisher leaves a small strip of red exposed. The props are present on the body sprites, and the renderer draws the head above the body. See `uat/evidence/A-02b-cook-alternatives/round7/chop-composed-light-1x.jpg` and `extinguish-composed-light-1x.jpg`.

T-19 stills 111, 112 and 114 show a north-facing cook after processing. The fire strip 40 shows the extinguisher held overhead after the fire is out. The two active poses at game size are still unverified in this batch. D-177 retains the existing poses subject to Randy’s review.

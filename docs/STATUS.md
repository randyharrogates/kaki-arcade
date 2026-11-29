# Kaki Arcade — Status

What actually works today. Kept honest: if it has not been seen working in UAT, it is not
listed as working. Updated in the same slice as any change (`WORKFLOW.md` step 5). One short
bullet per feature; the detail is in `docs/slices/`, `CHANGELOG.md` and `DECISIONS.md`.

Each Shift House job has a connected freight district with its own dispatch machinery. In a two-controller race, Red walked from the original loading floor to the new laundry crank, wound a hamper across the yard and collected 150 points. Blue’s score and cargo stayed unchanged. [Dispatch playtest](../uat/evidence/LL-51-interactive-districts/laundry-race/REPORT.md) · [Ten floor plans](../uat/evidence/LL-51-interactive-districts/floor-plans.webp)

Shift House now uses the revised mover and freight models in solo and team play. A local-main playtest confirmed the title in the landing page and picker, displayed all eight movers, and delivered a carton in a four-crew race. [Four-controller playtest](../uat/evidence/LL-50-shift-house/four-crew/REPORT.md) · [Hear a delivery](../design-gate/lift-lobby/audio/lift-delivery.flac)

Each Shift House job has a skippable tutorial on the TV and phones. The two-controller playtest selected all ten jobs and confirmed that one player can skip while the other reads, with the clock stopped until both are ready. [Tutorial screens](../uat/evidence/LL-49-stage-tutorial/tutorial.webp)

Two paired browser controllers sent the kopi tins between floors in Shophouse Shuffle and caught the family chest in Keys to the Flat. A solo wedding mover loaded both banquet tables, opened the wing and took the piano through on the dolly. All 299 integrated Lift Lobby and replay tests passed. [Shophouse handoff](../uat/evidence/LL-46-kopi-hoist/shop-crew/REPORT.md) · [Wedding piano](../uat/evidence/LL-47-wedding-passage/clear-wing/REPORT.md) · [Balcony catch](../uat/evidence/LL-48-balcony-receiver/downstairs-catch/REPORT.md)

Lift Lobby Jam and The Last Lorry have working upper and lower floors. First Flat and Last Orders at the Mall have timed shortcuts with independent crew crossings. A paired browser controller carried the postal tote down the gallery and a carton through the laundry grille. [Gallery playtest](../uat/evidence/LL-43-dispatch-gallery/tote-downstairs/REPORT.md) · [Grille playtest](../uat/evidence/LL-44-laundry-grille/carton-through-grille/REPORT.md)

Lift Lobby crews can open a dispatch shortcut in **Office Hours** by throwing light furniture through the striped pane. Empty-handed movers can vault the opening. In **First Flat**, two paired phone controllers earned a Relay stamp by catching and delivering the same airborne carton. Paired carriers can pivot a wedged load around a planted partner and receive a shared direction to back away when the pivot stalls. [Office playtest](../uat/evidence/LL-40-office-window/tossed-shortcut/REPORT.md) · [Relay playtest](../uat/evidence/LL-41-relay-delivery/waiting-receiver/REPORT.md) · [Doorway regression](slices/LL-42-wedge-recovery.md)

A single phone can unlock all sixteen Wok cooks for the room during character selection. Two controllers selected Mei and Jun and moved them on Pasar trade. [Shared roster](../uat/evidence/T-87-room-kitchen/picker.png) · [Paired play](../uat/evidence/T-87-room-kitchen/teams.jpg)

Wok Kaki’s tutorial, eight co-op levels and three Teams arenas render live in WebGL. A paired Teams playtest exercised original and passcode-selected cooks. [Stage gallery](../uat/evidence/T-86-kitchen-comparison/3d-only-maps/catalogue.jpg)

Lift Lobby has ten active course hazards and two jobs with a third storey. The roof switches give the same crew 20 seconds of hazard relief downstairs. [Course and TV verification](slices/LL-45-weather-courses.md)

The original depot and theatre drops are among the five jobs with recoverable falls. [Depot and theatre playtests](slices/LL-39-falls.md)

Lift Lobby has moving traffic in all ten jobs, three playable upstairs landings, two discoverable rooms, working print rollers and a timed depot drain. The 3D view can render to a native 4K framebuffer in Full detail. [Stage changes and 4K checks](slices/LL-38-moving-stages.md)

Eight phone controllers selected their Lift Lobby movers with the stick and ○ on the TV roster and started First Flat. The revised stages add 138 solid furnishings and three larger venues. One- and two-person heavy carries now cover 1.56 and 3.6 metres per second respectively. [Controller playtest](../uat/evidence/LL-10-crew-playtest/stick-crew-nov29/REPORT.md) · [Stage checks](slices/LL-35-carrying-challenge.md)

Lift Lobby supports a four-crew race on all ten jobs. With Teams on and at least four players, select **Crew count → 4 crews**. The TV assigns a camera, lorry, score and delivery receipt to each quadrant. A four-single race keeps separate bests from a race in four pairs. An eight-controller production run on The Last Lorry measured 16.7 ms median and 18.5 ms p95 with four simultaneous cameras, against a 16.7 ms p95 target. [Frame timings](../uat/evidence/LL-33-four-crews/four-pair-perf/PERF.md) [Four-crew campaign](../uat/evidence/LL-33-four-crews/all-stages-current/ten-quad-races.webp)

Lift Lobby now has ten selectable jobs. The mall F&B clear-out has six connected areas over 812 m². The family HDB move has seven over 730 m². The eight returning stages have new indoor displays and exterior landmarks. The new jobs have dedicated music and machinery. All 16 recorded clears for jobs 9 and 10, covering every crew size from one to eight, earned Gold and the delivery-order bonus. [Job photos](../design-gate/lift-lobby/art/expanded-stages.webp) · [Route checks](slices/LL-25-mall-hdb.md) · [Mall walkthrough](../uat/evidence/LL-25-mall-hdb/food-court/walk.webm) · [Flat walkthrough](../uat/evidence/LL-25-mall-hdb/family-flat/walk.webm)

The ten-job production build uses 5,671,835 gzip bytes of the 8,000,000-byte game allowance. The eight-controller Stage 8 benchmark measured 16.7 ms median and 18.6 ms p95 in both modes, above the 16.7 ms p95 target. [Co-op](../uat/evidence/LL-14-live-proof/ten-jobs-perf-coop/PERF.md) · [Versus](../uat/evidence/LL-14-live-proof/ten-jobs-receipt-perf-versus/PERF.md)

The original eight Lift Lobby stages have connected workplaces around their loading floors. The expanded jobs cover 504–710 m² apiece. The eight signatures include a kopitiam roasting drum, a working print press and a wayang stage. All 24 rendered solo, co-op and versus replays cleared the moving crew’s manifest. [Eight floor plans](../design-gate/lift-lobby/art/expanded-floor-plans.webp) · [In-game pickups and manifests](../uat/evidence/LL-21-neighbourhood-plans/campaign/README.md)

The expanded final job ran for 4:30 with eight paired controller browsers in each mode. Median frame time was 16.7 ms and p95 was 18.3 ms in both modes, above the 16.7 ms target. The longest frames were 85.3 ms in co-op and 33.4 ms in versus. The operating system did not report the refresh rate. [Co-op measurements](../uat/evidence/LL-14-live-proof/expanded-campaign-perf-coop/PERF.md) · [Versus measurements](../uat/evidence/LL-14-live-proof/expanded-campaign-perf-versus/PERF.md)

Lift Lobby’s setup shows all eight stages in a named photo grid. Paired phones selected every job and started The Last Lorry and Lift Lobby Jam from the same room. [Stage chooser playtest](../uat/evidence/LL-20-job-board/paired-eight/REPORT.md)

Lift Lobby animates crew claims, carrying and handoffs, cargo contacts, stage mechanisms and the final delivery. Eight paired browsers opened every job in co-op and four versus four. A returning phone recovered its original mover and controls. All eight recorded routes reached the correct team receipts. [Paired campaign](../uat/evidence/LL-01-lift-lobby/round-animations-1129/REPORT.md) · [Seat return](../uat/evidence/LL-17-round-presentation/confirmed-return-1129/REPORT.md) · [Eight stage clears](../uat/evidence/LL-19-prop-motion/integrated-campaign/README.md)

Lift Lobby now pans and adjusts its framing independently for each crew. Movers lean and kick up small heel scuffs on starts, turns and braking. [Camera comparison](../design-gate/lift-lobby/motion/crew-camera.webp) · [Footwork comparison](../design-gate/lift-lobby/presentation/footwork-board.jpg)

Before the floor-plan expansion, full eight-controller Stage 8 rounds measured 18.3 ms p95 in co-op and 18.5 ms in versus. Both medians were 16.7 ms. Maximums were 18.8 ms and 33.3 ms respectively. The target remains 16.7 ms p95. The operating system did not supply a refresh rate for certification. [Co-op](../uat/evidence/LL-14-live-proof/round-animations-1129-perf-coop/PERF.md) · [Versus](../uat/evidence/LL-14-live-proof/round-animations-1129-perf-versus/PERF.md)

Lift Lobby draws real 3D movers, cargo and environments on all eight jobs. Eight paired browsers exercised every job with both camera layouts. First Flat awarded 100 points for loading the carton in each mode. The live recordings show paired sofa tilt, wall clearance, cabinet impact and a stable stack. With the November 29 animation update the measured game download is 4,865,227 gzip bytes of the 8,000,000-byte allowance. [All stages](../uat/evidence/LL-01-lift-lobby/follow-camera-1129/REPORT.md) · [Contact recordings](../uat/evidence/LL-14-live-proof/README.md)

Eight controllers played the [crew selection and reconnection test](../uat/evidence/LL-10-crew-playtest/ready-clearance-final/REPORT.md). Both [4v4 sofa recordings](../uat/evidence/LL-08-neighbourhood-crew/sofa-casts/README.md) use non-default casting and cover all eight species.

Lift Lobby's eight furnished stages ran through the arcade picker with eight paired browsers in co-op and four versus four. A joined phone loaded the lorry, the right crew kept its independent score, and both modes returned to the arcade results after expiry. On First Flat, eight recorded movers carried six loads at the same time. Revised real-time footage covers a catch, a paired sofa pivot and a controlled set-down. The corrected room-code position clears both cargo lists. Production Chrome was measured on the connected TV. Both full rounds had a 35.1 ms frame-time p95 with a 33.3 ms browser baseline. The 60 fps release target and TV-native check remain open. [Physical-display measurements](../uat/evidence/LL-07-presentation/render-profile/README.md) [Campaign and 24 screenshots](../uat/evidence/LL-01-lift-lobby/furnished-campaign-1128/REPORT.md) · [First Flat film](../uat/evidence/LL-05-mover-motion/merged-build/coop.mp4) · [Eight moving carriers](../uat/evidence/LL-07-presentation/crew-dispatch/README.md) · [Versus layout](../uat/evidence/LL-07-manifest-clearance/both-crews-1128/REPORT.md)

Three browser profiles rejoined the same Rabakz room concurrently in Chromium and WebKit. Names, seat numbers and earned score were preserved. A guest picked the game, another started it, the TV showed its QR after the last phone left, and a manual pause returned to the same game’s setup. The tests used isolated loopback services. [Chromium](../uat/evidence/C-29-rejoin-seat/shared-recovery-1128/REPORT.md) · [WebKit](../uat/evidence/C-29-rejoin-seat/shared-recovery-webkit-1128/REPORT.md)

A three-phone Turing Terrain match confirmed 150 points per correct guess after a low clue, then 200 on the next correct guessing turn. The level-eight cook received the location of a usable clean cup. Rabakz reopened only untried answers after both phones missed. The running kitchen now uses the updated Blender atlas, worktops and level previews. [Kitchen and trivia](../uat/evidence/X-55-arcade-feedback/settled-retry-1128/REPORT.md) · [Turing match](../uat/evidence/X-54-terrain/single-award-1128/REPORT.md) · [Food comparison](../uat/evidence/A-21-food-and-appliances/dishes.png)

The default lint process exhausted its Node heap. On the tracked snapshot, a larger heap passed TypeScript and lint. The full test run was stopped after the cooking balance suite reported that two eight-cook simulations earned three stars on level one where the fixture expects two, and the cross-crew star-spread check failed. Both legacy framebuffer probes uncovered in this run were repaired and passed on main.

The printed Wok Kaki tickets were checked at 720p and 1080p. Automated checks cover cooking clues across eight co-op levels and three team maps. A paired Chromium cook followed the kopi and rojak prompts through service. The workspace verify stopped on an unrelated untracked semantic-word-game board script at ESLint. [Paired playtest](../uat/evidence/T-76-recipe-controls/stamped-clues-playtest-1128/REPORT.md)

Wok Kaki’s mounted renderer passed all 12 kitchen layouts at 720p and 1080p. The first shift uses 19% more screen area and the tutorial uses 28% more. [Rendered stages](../uat/evidence/T-73-kitchen-space/stages-1920.jpg)

The eight-controller Wok Kaki co-op run completed 331 steps. Its 74 stills and strips cover all eight stocked kitchens, fire and extinguishing, plate washing and reuse, and a 367-point shift whose earned star remained visible after host reload. [Paired co-op run](../uat/evidence/T-19-wok-coverage/ring-final-1127/REPORT.md)

The integrated rojak and kopi guidance passed mounted phone checks at three landscape sizes. Worktop animation passed mounted checks for co-op, tutorial and versus. The private paired scenario follows a single cook through both recipes to service. Its result is pending. [Recipe guidance](slices/T-76-recipe-controls.md) · [Station animations](slices/T-77-station-animations.md)

**Last updated:** 2026-11-27 · **Milestone:** M0 complete; build started 2026-11-16 on Randy's go
(D-043). Design gate closed 2026-11-16 (table below).

## Works

- The Timber rollout merged locally across all 13 authored kitchen backgrounds. The combined renderer shows stocked ingredient bins, compact team tickets, action progress and the corrected tutorial checklist at 720p and 1080p. The full project verification and paired-room acceptance for this revision are pending. [Integrated captures](../uat/evidence/timber-kitchens-final/)

- The first chicken-rice shift uses the Timber stall. Rice, chicken and cucumber are visible in their bins. Station symbols match the smaller written recipe steps. Facing a reachable station shows its name. Three combined Chromium checks passed, and the 720p and 1080p captures were inspected. The paired browser cook served the dish for 106 points, and all eight cooks moved after replay. Physical TV readability remains pending. [Combined kitchen](../uat/evidence/T-61-timber-playtest/combined-chromium/facing-chop.png)

- Closed PERF-023 on the batch 20 production run. The host and all three phones recorded zero app requests through the eight-cook kitchen’s 988-point Results screen. Rabakz resumed and reached its final podium. T-55 cleared the six station-marker occlusions. T-57 merged the Timber first-shift art and kitchen picker image.

- Full verification passed on the merged A-18, T-56 and X-47 build. All 538 files passed with 7,585 tests passing and one skipped. The controller measured 272,267 bytes gzip, the shell 948,495, and the largest Wok Kaki level 7,396,035. [Verification results](../uat/evidence/A-18-rice-vessels/merged-1126/verify.txt)

- T-56 merged the numbered tabs for occupied stations. Sixteen mounted scenarios passed with the A-18 artwork across both screen widths and detail modes. See D-560 and the T-56 board.

- A-18 and X-47 merged locally. D-559 selects distinct cooked rice, plates and bowls. The Rabakz question timer passed its focused Chromium test after rounding fractional wake delays up. C-29d must now capture foreground Wok Kaki Results and the resumed Rabakz finals.

- The largest Wok Kaki level measured 7,390,558 bytes gzip against the 8,000,000-byte budget. The production kitchen scored 988 with zero app requests on four pages over 219.630 seconds. The final still shows three seconds left. X-47 extends observation through foreground Results and repairs the Rabakz question timer. PERF-023 remains pending.

- Closed NET-001 after observing all three Wok Kaki phones during the complete tutorial, alongside the reviewed Ali Bomb and Rabakz privacy runs.

- DATA-002 passed the production host reload check. The paired phone changed all three preferences and the TV restored them from its local record. Full merged verification passed with 7,583 tests and one skip.

- The first combined verification found two test faults. X-46 fixes extraction of the real X-13 observer. K-23 waits for the phone’s visual viewport before measuring an unchanged confirmation column. The original stability and clock assertions pass in their targeted runs. X-45 adds a production check of host preference persistence across a real reload.

- Closed RZ-028 under D-558. Rabakz screens new additions against the entire bank and preserves the trusted base. In-game reporting is deferred beyond v1 (D-557).

- Closed RZ-027. The merged build enforces source-backed fact records on new in-house questions, and the intake dry run and trusted base passed review.

- Closed CTRL-003 and CTRL-005 after reviewing optional phone controls, simultaneous stick and button input, and 55 px target measurements at both supported landscape widths.

- The three approved fonts, Wok Kaki star factors, stable bot badges and HUD layout are merged locally. The eight-player simulation timing assessment passed for all three games at load 2.51 to 2.54 (PERF-040). The largest measured p99 was 0.0228 ms in Wok Kaki. See `uat/evidence/simulation/codex-post-merge-1126/PERF.md`. Browser frame time is measured separately.

- After the Rabakz fact-graph merge, the full baseline verification passed with 7,559 passing tests, one expected failure and one skip. A three-phone browser run passed all 75 Rabakz steps across individual and team play. See `uat/evidence/R-19-rabakz-phone-polish/codex-baseline-3p-1126/`.

- The merged Rabakz validator builds the 2,734-question bank. The base source tree and generated bank digest match their baselines (RZ-022/036).

- Wok Kaki awards service points and tips, returns dirty plates for washing and supports counter handoffs. Eight cooks passed through the narrow corridor under opposing inputs (T-19 batch 18, TR-004/008/022/023).

- Rabakz picture questions use credited photographs. The R-13 browser run confirmed that selected pictures loaded before play and credits appeared on reveal (RZ-025).

- The standard phone controller and its private-pick exceptions passed cross-game review (CTRL-001/002). See `docs/slices/controller-cross-game-review.md`.

### Platform and console
- Landing: title, Host a game, the three games, a picture and links to Put this on your TV,
  Privacy and Credits; one scrolling column with 55 px targets on phones; arrow keys, Enter and
  Space work it from a TV keyboard or remote (A-09, X-01).
- Put this on your TV help page (laptop over HDMI first, the TV browser as fallback, how phones
  join), Privacy page in plain words, and Credits with a download of our adapted questions
  (CC BY‑SA 4.0) (X-02, X-03, X-10; D-268).
- Host lobby: room code, QR code, eight seats with colour, name, link quality, leader mark and a
  held seat's countdown; screens for restoring, unreachable, expired and taken-over rooms (C-07;
  D-088, D-090, D-092).
- The whole TV works from the keyboard (arrows, Enter, Esc; P or Esc pauses); J seats a keyboard
  player and a game pad one more (C-12; D-162, D-165).
- The TV seat watches Ali Bomb and Rabakz ("Watching", no hand or scores) and plays Wok Kaki; a
  connected phone always leads (C-27; D-230, D-231, D-282).
- Players see the games as Wok Kaki and Ali Bomb everywhere (C-32; D-316).
- Game picker: the leader picks on the phone; games that cannot be played say why; the tile grows
  into a start screen with the game's picture, settings mirrored from the leader's phone and the
  seats (C-09, A-09, R-04; D-174). The roster is one row of seat chips with the seat badge as a tab
  and the seat state as an icon; names wrap to two lines and end in "…"; the start heading has its
  own row with the count and hint below (X-28, X-30; D-492–D-496, D-499; C-09 and A-09 passed in
  batch 11, C-12 and C-16 in batch 10).
- TV text at the 3 m size: 34 px reading text, narrowed to 80 % width at most, long kitchen names
  hyphenated; lobby removal, picker, setup and cook picker reflowed to fit (X-25, X-28; D-489,
  D-491). Not yet checked on a real TV at 3 m.
- Team setup: Teams on, players tap Red or Blue, the leader can move anyone in a "Move players"
  grid; teams carry over to Play again (C-11, C-11b; D-143, D-149, D-152, D-153).
- Up to four teams (C-35, merged 2026-11-21, UAT pending): Red, Blue, Gold and Green. The count is
  automatic (two teams for 2–4 players, then pairs: 5–6 → 3, 7–8 → 4, capped by the game's maximum;
  Rabakz 4, Wok Kaki and Ali Bomb 2). The TV shows four quadrants and "n teams · m players", and
  results fit with two-letter team marks (D-349, D-350, D-353, D-360). Sides are chosen on the TV
  (C-37b, merged 2026-11-21, UAT pending): each phone's stick moves its own marker; the leader's
  D-pad focuses a player, Circle picks up and drops, and game settings are set on the TV (D-355,
  D-375, D-376, D-377).
- Start loads the chosen game behind "Starting…", runs it and sends each phone its controller;
  nothing loads after Start; pause and quit go back to the picker with the same players (C-16, P-06).
- Pause from the keyboard or any phone; the pause panel sets Effects and Music levels, saved on the
  TV (C-15, R-07; D-168). Wherever the choice is on the TV (pause, game picker, settings, results)
  every phone is a menu controller: D-pad or stick moves the TV's focus, Circle chooses, Cross goes
  back; anyone drives the pause panel, Quit stays the leader's (C-34; D-348, D-352, D-355).
- Sound: Host a game turns the TV's sound on; a TV opened directly says how to turn it on, and
  the first click or key does (C-24; D-229, D-294).
- Final screens show one hand-off line ("The leader continues on their phone" or "Enter:
  Continue"), fading in with the screen; results name winners and ties (C-16, C-18, C-28; D-304).
- Late join: a phone joining a running Rabakz or Ali Bomb match is seated with 0 and plays from
  the next question or round; in Rabakz teams it joins the smaller team (C-17, C-21; D-234, D-285).
- Rejoin: a phone gets its seat, name, score and private view back; another browser can claim a
  disconnected seat; a player gone over 3 s pauses play until they return or the leader carries
  on (C-05, C-29; D-298, D-301, D-310).
- A host reload keeps the room, seats, teams, leader, last results and completed scores per game,
  and returns to the lobby; the running match is lost (C-05, C-22; D-226, D-270, OQ-031).
- Removing a player from the TV lobby or the leader's phone frees their seat. The same phone can choose **Join again** for a new seat, and leadership passes on as for a leave (C-119, D-583).
- The TV keeps scores, bests and settings in a safe store; the detail benchmark picks Full or
  Lower on the first Start of a game with a benchmark scene (C-13 part 1, C-25; D-111, D-113, D-289).
- A browser that cannot run the game sees "This browser can't run Kaki Arcade" with what is
  missing, also with old browsers and JavaScript off (C-14).
- The TV sends anonymous daily counts after results or when hidden, never in play; phones send
  nothing (X-04).
- Underneath: pairing server with per-client limits, protocol, WebRTC netcode, room state,
  session runner, reconnect and the game interface with its conformance kit (C-01, C-03, C-04,
  C-06, C-10, F-02, F-02b, F-04; D-070, D-095).

### Phone controller
- One standard controller on every screen (K-15, merged 2026-11-24, final UAT batch pending): the
  left stick and the four faces in fixed places, unused faces dimmed and disabled, a motion row on
  every landscape screen (D-465); the Ali Bomb reveal sits clear of the stick and faces; button,
  option and grid labels use the body line height so their text fits its box. Portrait shows the
  rotate prompt on game screens and Results; lobby, TV picker, team setup and pause stay usable
  (D-454). A team cook picker header fits at 360 px, the nickname yielding first (K-16; D-470).
- Phone pages keep the screen's height after a rotation, a rejoin or a new page, and the leader's Results controls all fit in short landscape, 55 px or taller (C-30).
- Join page: code typed, pasted or from the link, a name, then the lobby with seat, colour, leader
  mark, Change name and Leave, and a screen for every failure; eight phones seat in under half a
  second each (C-08; D-095).
- A phone that never reaches the TV shows "This phone can't reach the big screen" after 15 s
  with Wi-Fi advice and Try again (K-11; D-250, D-267).
- Controller frame: header with seat, name and link state; no scroll, zoom or pull-to-refresh;
  asks to stay awake; "Turn your phone sideways" in portrait (K-01).
- Floating stick that tracks the thumb 1:1; shape, D-pad, L, R and Start buttons with a 0.97
  press and a short vibration; several held at once (K-02, K-03; D-116).
- Layout engine draws only what a game asks for and fills the play area; lone options take their
  own width; face-down cards show the striped back (K-04, K-09; D-117, D-118, D-122, D-125, D-127,
  D-160, D-164, D-166).
- Private panel per phone (text, stats, cards, choices, grid) that crossfades and turns cards in
  perspective; the phone takes each game's theme in play (K-05, C-16b; D-056, D-140).
- On Android Chrome a landscape phone hides the browser bar after the first touch; a web app
  manifest lets "Add to Home screen" open full screen, the only route on iPhone (K-12; D-297, D-307).
- Results phones keep one 50 px header bar with their own place and score on a line below it, matching the TV podium (C-68; seen in P-07 rerun 8b); the felt meets the bar edge to edge (C-66; seen in P-08).
- After a rejoin countdown every phone returns to its controls (C-73; seen in C-29 rerun 9; D-412).
- On narrow phones the leader's menu header keeps Menu and Leave full size and shows ✓ without the word (C-74, C-75, merged 2026-11-22, UAT pending in rerun 9; D-413, D-414).
- A second finger tapping while another touch is held counts as its own tap; every refused tap is recorded by name in development builds (C-79, C-80, merged 2026-11-22, UAT pending in rerun 11; D-417, D-421).
- A Menu press is no longer refused after the TV's clock steps backwards (C-85, merged 2026-11-22, UAT pending in rerun 11 C-17; D-425).
- The phone header's team chip keeps its padding and ends in an ellipsis (C-83, merged 2026-11-22, UAT pending; D-420).

### Ali Bomb
- Rules: deal, memorise, swaps, secret picks, lock in, random fill, hand evaluator, speed-bonus
  scoring; ties ranked by round points, then lock-in order, then seat (P-01, P-02, P-11; D-223, D-261).
- Full match in the console at 1, 3 and 8 phones: memorise, swaps on arcs, pick, reveal,
  scoreboard every round and a podium; no pick reaches the TV or another phone early (P-04, P-07;
  D-155, D-158, D-241).
- Shared cards lie face down while memorising and turn up with the grid (P-12; D-296, D-309).
- Phone: "Watch the TV" while memorising, a private face-down 4 × 4 grid to pick two (tick on a
  chosen card), Lock in, then your five cards, hand name and points (P-03, K-10).
- Scoreboard after each round and podium at the end; each phone shows its place and score; solo
  bests ("Best N", "New best · N") kept on the TV (P-05, P-10).
- Setup: Rounds 3/5/7 and Difficulty Rising or Steady (20 s every round, no twist); solo bests kept
  per difficulty (R-04, P-13; D-299, D-308).
- Production build ships every card atlas at both detail levels and starts Ali Bomb (P-08).

### Rabakz
- Question bank: 2,342 Open Trivia Database questions (CC BY-SA 4.0) and 305 original Singapore
  questions, 2,660 in all, in a validating, seeded bank (R-10, R-11, R-12).
- Rules: buzzer race with tie window, lock-out, leader skip, a timed question (20 s by default; 15, 20 or 30 s; R-22, D-351) with TV and phone clocks, a 50-point team cost for a wrong answer, streaks and a
  doubled final round, teams, a scoreboard every five questions (R-01).
- Teams from two to four (R-23, D-371, D-373). With 5 to 8 players the game is always in teams. The TV footer keeps each team in its own corner. With three or four teams, each row reads "⊘ 1500" / "✓ 1500". The scoreboard and podium show "=N" places. Batch UAT is pending.
- Full match in the console with 1 phone, 8 phones and 8 in teams; a reloaded phone keeps its seat
  and score; no other nickname reaches a phone (R-08).
- TV: question with four lettered, shaped options, who has answered, lock-outs and the reveal;
  the reveal names a streak and its bonus (R-03, R-18).
- A 4 s "Final round" card before the double-points block, a "Double points" chip on each final
  question, and "Final round · Double points" on phones (R-16; D-217, D-290).
- Phones: four shape buttons with the option text; reveal shows Right, Wrong, Skipped or No answer
  with points, streak and total; only "Right" pulses; places labelled above Score, "=2nd" for ties,
  team place in teams (R-02, R-17, R-19; D-221, D-222, D-235, D-312).
- Scoreboard and final podium: one step per place, ties together, team columns with totals in
  teams, "No team" for a teamless late player (R-05, R-20; D-221, D-233, D-295).
- Picture questions: 74 credited photographs; at least two fresh pictures a match when the filters allow, never first; credits shown from the reveal (R-13; D-320). Merged, UAT pending (D-318).
- Teams during play: a Red team or Blue team chip in every phone header; on the TV each team keeps its half of the footer (1.618 : 1 when unequal) with colour bars, the team total and each player's points; long names end in "…" (R-15; D-216, D-283). Merged, UAT pending (D-318).
- Setup: Questions 10/30/50, Categories with Mixed, Difficulty, Teams; too few questions is
  refused with the count and a fix (R-04; D-174).
- Solo score attack against a best kept on the TV per length; recently seen questions avoided
  until the pool runs out (R-06).
- Sounds on the TV: answers open, buzz-in notes, right and wrong, through a limiter (R-07;
  D-168, D-169).
- Categories on the TV are two tabs (Around the world, Singapore) inside the setup panel (C-86, merged 2026-11-22, UAT pending in rerun 11 R-04; D-424). Winner headings keep a name whole (C-82, merged, UAT pending; D-419).

### Wok Kaki
- **Batch 13 on main (2026-11-25, code as f6a02f90; verify batch13c passed, 508 files and 7,290 tests):** passed with stills looked at: T-10 (3 phones): T-40's parking fix (the Serve plaque shows at step 5), no bots in the tutorial kitchen, all nine steps, and the second round without a tutorial. X-13 (8) completed every arena step with the clock at 0.999–1.004, then hit a 30-minute run limit on its last step; that limit was the integrator's configuration error (the slice's limit is 50), and a rerun is pending. T-19 (8) still fails (steps 3, 7 and 9, and D-480) and is being classified in T-42.
- **Batch 12 on main (2026-11-25, code as 75abad56; verify batch12c passed, 506 files):** passed with stills looked at: T-08 (2 phones), T-10 (3), T-07 (8), T-18 (8), T-17 (8) and X-11 (8). X-11 confirms the room code at 1280 and 1920 with 8 phones, with no resize retries needed. Failed: X-13 on a slow clock under memory pressure from other apps (environment), and T-19 on "Cook stays at waypoint" at level 5 and above under load.
- **Merged since batch 11:** T-39 (Wok Kaki movement: a blocked cook slides sideways, never against its stick, D-498), X-33 (X-11 waits for the room-code crossfade to settle), 400ebb46 (platform `Results.clearsFirstRun` and snapshot `firstRunDone`), X-34 (a settled fallback room code stays through a TV resize, which closes the X-31 Rabakz follow-up; resize sampling retries only inconclusive samples), T-40 (the first-run tutorial follows the first completed co-op round, no bots in the tutorial kitchen, the ring arc starts where it is; D-402 amended), T-41 (T-19 waypoint trace, diagnostic), the integrator fixes 1c2fe553 and 2b4a8fe9 (tests), and X-35 (crossfade-aware clock test). Each issue's slice note carries `Review: clean`.
- **Batch 11 on main (2026-11-25, code as ef27a1d6):** passed with stills looked at: C-27 (1 phone), R-07 (1), C-09 (2), T-08 (2), T-10 (3), C-29d production (3), T-09 (4; the cook picker's room code at 1280 is back after X-31), A-09 (8), T-17 (8). Failed: X-11 (8), only on three stale room-code settle checks at 1280; its eight-phone cook move passes. X-33 fixes that expectation and is not merged.
- **Batch 10 (2026-11-25):** passed C-12, C-09, C-16, C-11, T-09 (room-code gap at 1280, since fixed by X-31), T-10, C-07, T-07. Failed: A-09 (stale roster waiter, fixed by X-32, passed in batch 11), X-11 and X-13.
- **Merged since batch 6:** K-22 (shared tutorial skip; K-04 and K-06 pass in batch 7), X-24 (reduced-motion guards, numbered acceptance discs), X-25 (TV typography), X-26 (test margins), X-27 (dev host watch), X-28 (typography fallout), X-29 (versus plaques as floor tags; no live UAT yet, X-13 pending), X-30 (batch 9 verify fallout), X-31 (room code republishes on resize; the Ali Bomb and Rabakz resize paths have browser and unit tests but no UAT in batch 10 or 11), X-32 (UAT roster sweep, X-11 diagnostics) and the integrator fix ef27a1d6 (resize sampler timer checks). Each issue's slice note carries `Review: clean`.
- **Pending:** the X-13 rerun with its 50-minute limit (versus teams and bots; PLAT-025, TR-053, TR-058 notes). T-19 is being classified in T-42 after failing in batches 12 and 13, so TR-021, TR-022, TR-033, TR-036, TR-054 and the other T-19 rows stay open. The tutorial perf run (`pnpm perf -- tabao-rush-tutorial --phones 8`) has not run since T-40, so TR-055 stays open. OQ-077 (may a cook leave its stick line just before contact, TR-022) and OQ-071 (star crew factors for larger teams) wait on Randy. Quiet `pnpm perf` runs and the C-112 soak have not run. X-34's Rabakz final-phase fix has DOM tests but no UAT.
- **Batch 6 (2026-11-24):** K-19, T-35, C-112, R-32, X-23 and T-37 merged together after clean reviews (D-475); their UAT batch ran on main (results in the next bullet). T-36 (TR-021 plaque frame that keeps every station word intact, D-480) merged after it; TR-021 and TR-036 await batch 7.
- **Batch 6 UAT on main (2026-11-24):** passed (the stills named in TRACEABILITY.md looked at): T-09 (4 phones), R-08 (1, and 8 in teams), C-08 (8), P-07 (3 and 8), C-29d (3, production; the round expires naturally and no request is made from tutorial to Results). Failed and rerun in batch 7: K-04 and K-06 (fixed by K-21) and T-19 (fixed by T-38). Tracker: PLAT-005, PP-022, NET-002 and CTRL-008 done; T-36 merged (TR-036, TR-021), UAT in batch 7.
- **Batch 5 (2026-11-24):** T-33, T-34, X-21 and X-22 merged together after clean reviews (D-475); TR-021's target ring is built and awaits the batch UAT on main (C-27, C-08, T-09, T-10, P-07, R-08, T-07, T-17, C-29d, T-19). The rule guards are live: `core.hooksPath tools/git-hooks`.
- Rules: movement, carrying and throwing, stations with burning and fire, seven recipes, orders,
  patience, scoring and stars, and two test kitchens (kopitiam, zi char) (T-01–T-06; D-091, D-093).
- TV renderer: kitchen, stations with shape cues and a count, cooks with seat markers, rejection
  notes, a pulse on a finished station; served dishes built from their layers (T-07, T-07b,
  T-18; D-271–D-276, D-286, D-291).
- Phone: stick on the left, Pick up, Act, Dash and Throw on the right; the cook moves on the next
  step with no smoothing; Dash one tile with a 1 s cooldown (T-08; D-280, D-306).
- Cook picker on the TV before each round (C-37a, merged 2026-11-21, UAT pending; D-355, D-362): eight cook
  cards with large portraits; each phone steers its numbered cursor with the stick, takes a cook with
  Circle (taking readies it) and releases with Cross; the leader sets Team size from the rail; the
  round starts when all are ready.
- Versus arenas start with teams off as well as on; the room code is placed clear of both teams' HUD, including the gold-order plaque, before the round (C-70, C-71, C-88, merged 2026-11-22, UAT pending in rerun 11 X-13; D-409, D-410, D-428).
- First-run tutorial in a practice kitchen (four lessons, each waits for every cook); only the
  leader can skip; it does not return once a round has finished in the room (T-10; D-311). It now
  follows the first completed co-op round, so a room that starts with versus still gets it, and the
  tutorial kitchen has no bots (T-40, D-402 amended; T-10 passed in batches 12 and 13, tutorial perf
  run still to do).
- The level select starts at the top of the TV with every card visible (C-84; seen in rerun 10b C-12; D-422).
- From Randy's 2026-11-23 play-test (D-450), merged 2026-11-23, final UAT batch pending (D-318):
  items drawn to be recognisable, an overhead carry pose with hands on the item, and cooks drawn
  behind counters (A-16; TR-034, TR-035, TR-041, TR-042); order cards show the whole route in
  station words, stations that take the held item glow in the holder's colour, a guided first
  dish, and the versus HUD per DESIGN §4 (T-26; TR-032, TR-033, TR-055; D-462–D-464); the
  tutorial's Cucumber crate stands on open floor and is drawn whole (T-27; D-464). Closing the TV
  screen no longer throws (33c23051). Kitchens and the tutorial re-rendered and packed.
- Main's full check after these merges: stale art and test expectations fixed, tutorial test
  pages bundle to one file again, and the tutorial walk avoids the moved crate (T-28, T-29).
  The two long Wok Kaki simulations pass alone well inside their limits (16 s of 60 s, 114 s of
  526 s); their earlier timeouts were machine contention.

### Art and assets
- Asset pipeline: `pnpm assets` packs atlases at full and half size with a manifest and fails over
  budget; render jobs re-render only when their stamp changes (A-01, A-01b, A-01d).
- Cooks: one shared body doing nine actions in eight directions, eight distinct heads, colour on
  cap and apron, a walk that rocks and bobs; WebP q90 sheets (S-02, A-02, A-02b, A-02d, A-03;
  D-142, D-144, D-167, D-293).
- Dishes and ingredients in every state, with order-card icons (A-04, A-10; D-173).
- Station art for 12 kinds and a crate with state plaques (A-05; D-278, D-279); steam, sparks,
  fire, spray and shadow effects readable on the light counter (A-07, A-07b).
- Level backgrounds for the kopitiam and zi char kitchens in three looks, with collision maps and
  anchors (A-06; D-281, D-292). Eleven recipe step icons (A-11; D-284).
- Full Ali Bomb deck: 52 faces, back and flip frames (A-08; D-150). Shell pictures for the
  landing and each game (A-09).
- Blender 5.2 LTS runs headlessly on the dev Mac.

### Tooling and performance
- Shared UAT helpers: paused-clock waits, press until pressed, Ready for every phone, true press counts with retries flagged in REPORT.md, room-creation diagnostics (F-11; D-313).
- `pnpm verify` runs workspace, types, ESLint, design lint, unit tests, budgets and the trace
  check, and fails on each (F-01); `trace_check.py` tracks 166 requirements, 94 done (2026-11-25).
- `pnpm dev` stops with a message when its `KAKI_HOST` address disappears, and warns once for
  `0.0.0.0` (X-27; unit-tested only).
- The long bot, station-cue and budget tests are split so each has real time to spare, with every
  case kept; the in-suite PERF-040 check times each step once and takes the best of up to three
  passes (X-26, D-490).
- Design tokens and motion helpers in `packages/ui` with reduced-motion handling (F-06); every
  effect has its own reduced-motion guard, held by a static check (X-24). NFR-A11Y stays open:
  3 m reading and a live reduced-motion check are still to do.
- Sim core (seeded RNG, fixed step, input buffer, replay) and a headless dev harness with bots
  (F-03, F-03b, F-03c, F-05).
- `pnpm uat` drives a TV and up to eight phones, with Chromium, Chrome or WebKit TVs and Chromium
  or WebKit phones (F-07, X-05; D-212).
- `pnpm perf`: game step at 1, 4 and 8 players (PERF-040 assessed from 10,000+ samples), browser
  scenarios incl. a full scored Ali Bomb match, and `pnpm perf -- controller` (F-08, F-10,
  P-09, K-08; D-148, D-277, D-305).
- Each conformance test has its own time limit (4× its slowest run alone); no budget changed
  (C-20; D-259).
- Network spike: 8 emulated phones over WebRTC on one Mac, p95 27 ms, no loss; one touch-driven
  phone was over budget (S-01, in progress; OQ-028).
- Docs, `HANDOFF.md`, `PLAN.md` and the backlog of 97 issues across 10 tracks.

## Does not exist yet

- Rabakz fact graph and verified question intake (R-24 to R-30, RZ-027, RZ-028, RZ-029, RZ-036). Built and reviewed on branch `issue/R-24-fact-graph`; merged to main on 2026-11-26 at Randy's request (D-550, closing D-528's hold). No AI-written question has entered the bank yet; the first batch waits for Randy's seeded sample (D-539).

- Music playback, styles chosen (A-12; D-314). Tilt, shake and swipe are built (K-06) and pass
  K-06 in batch 7 after K-22; a real iPhone check is still to do (K-07, OQ-064).
- The wok shake (T-08b)
  (ring contrast, step-row offset, larger leader hint).
- Wok Kaki level select (T-13, merged 2026-11-21, batch UAT pending): after co-op is chosen the TV shows the eight levels as a 4 × 2 grid with thumbnails and each level's best stars saved on this TV; the leader picks on their phone with the stick, Circle and Cross, other phones say who is choosing; Play again highlights the level just played.
- Wok Kaki: bots fill short-handed rooms to the leader's chosen team size (T-12) and cook useful dishes on all eight levels at teams of 2, 4 and 8 (T-12b, merged 2026-11-21, UAT pending; star thresholds for larger teams: T-16 merged 2026-11-21 fixed two-bot crews and kept 200/400/600, larger-crew factors wait on OQ-071). Level 1 is the real round (T-17, merged, UAT pending) and the TV draws its baked Blender background (T-20, merged 2026-11-20; the bake's flat margin and plated racks are re-baked in A-06b, D-331), with T-07's placeholder cues instead of the
  A-05 sprite and step words instead of the A-11 icons; the eight co-op levels with twists, a moving trolley and fires from level 5 (T-11) and a
  trimmed Blender bake for every level (A-06b) are merged, UAT pending (2026-11-21); level select (T-13)
  and sound (T-15) are merged; the versus rules (T-14a) are merged (2026-11-21), the versus screen
  (T-14b) is merged (2026-11-21); the arena bakes (A-15) are merged (2026-11-21), drawn in Blender with team trim and each arena's twist prop; bots in versus (T-14c) are merged (2026-11-21), so every versus slice is in; it waits for the batch UAT.
- No real game has a benchmark scene, so Auto means Full (until T-17); no settings screen for Full
  or Lower (C-13 part 2).
- No save when the page closes mid-match (Rabakz solo, R-06). Relay credentials (C-02) are merged; they are not yet tried against a real Cloudflare TURN account.

## Design gate

| Board | Status |
|---|---|
| 0 Art finish | Done: route D (Blender) |
| 0B End-goal vision | Published 2026-11-16 for Randy to see before the build starts |
| 1A Modelling approach | Done: chunky toy, scripted, one body with 8 heads (D-037) |
| 1 3D art style | Done: C, matte finish, daylight, camera at 60° (D-044) |
| 2 Visual identity | Done: C Marble table as the general rule (D-042) |
| 2B A theme for each game | Done: R1 Bandung, K1 Green baize, T1 Order chit (D-043) |
| 3 Big-screen layouts | Done: 1B, 2A, 3A, 4B, 5A; versus interactions rotate (D-046) |
| 4 Phone controller | Done: 1A with shape buttons in our colours, 2B, 3A, 4B (D-047, D-048) |
| 5 Motion | Done: 1B, 2A, 3A, 4A (D-051). **Gate closed 2026-11-16.** |

## Performance numbers

Latest figure per budget, on the dev Mac (Apple M3). Only PERF-020 has been assessed, in an
emulated browser.

- **PERF-001 frame (16.7 ms p95):** Ali Bomb taken as passed by Randy (D-317); measured full match, 8 phones, production
  Chrome: median 16.7, p95 18.3 (over budget), max 33.3 ms, no long tasks; macOS reported no
  display rate (P-09).
- Diagnostics, development build: Wok Kaki tutorial-to-round p95 18.0 ms, max 18.8
  (T-10); Ali Bomb 8 phones p95 18.2 ms (P-12); Rabakz screen 8 phones, headless, p95 16.8 ms,
  max 33.3 (R-20).
- Wok Kaki after K-15/K-16 (2026-11-24, merge-1124): production Chrome, 8 phones, console round:
  median 16.0, p95 18.0, max 33.0 ms over 13,207 frames; TV screen scenario (development) p95 18.1.
  PERF-001 not assessed: macOS reports no fixed display rate on this Mac (OQ-074).
- Game clock (D-467, D-469): X-13's eight-phone versus rounds drop no time; step-and-publish cost
  0.45–1.69 ms per frame on average (max 9 ms).
- **PERF-010 input (50 ms p95):** 32.2 ms at 8 phones, every press shown on the next frame
  (P-13, development build, Chromium).
- **PERF-020 controller start-up (2,000 ms):** 174.4 ms (R-19, production build, headless
  Chromium slowed 4x). Controller page about 165 KB gzip of 300,000 B (165,356 B at T-19's check, 2026-11-20).
  TV deploy shell (PERF-022) 1,494,443 B gzip of 1,500,000 with menu music and the Settings screen on main (2026-11-20); about 5.5 KB of headroom, so the next shell change must find bytes first.
- **PERF-040 game step (3.34 ms):** not assessed, run under contention (load about 20 on 8 cores):
  p99 Ali Bomb 0.0031, Rabakz 0.0048, Wok Kaki 0.0406 ms (F-10).
- **Transfer and decoded size:** deploy shell 684,398 B gzip of 1,500,000 (X-10); Wok Kaki
  kopitiam round 2,643,604 of 8,000,000 B sent and 68,600,688 of 256,000,000 B decoded; cook
  portraits 53,018 of 60,000 B (T-09).
- Allocation per step at eight players about 27 KB (Wok Kaki), 10 KB (Ali Bomb and Rabakz)
  (2026-11-17, rough). Reconnect 151.8 ms, host recovery 2,181.6 ms, 8 phones (C-15).

## Real-device checks

None run yet (`UAT.md` §5).

## Known gaps and risks

**Batch 18 close-out (2026-11-26)**

- Batch 17 fixes carry into batch 18: matched versus serve delta and score chip, restored label ink with halo, and order-card icon spacing (D-509–D-511).
- Batch 18 on `8bdc5d8f6` passed 24 tutorial, 150 production room-code, 60 versus and 278 Wok Kaki coverage steps. All 228 images were reviewed. The stills and strips show extinguishing, reachable acceptance brackets, readable label restoration and a clear 1280 HUD. Nine Wok Kaki rows closed. See `docs/slices/batch18-review.md`.
- Follow-ups include a bot badge changing after a watcher joins, the hanging results separator, the wrapped trolley notice and picker title, and the spacing between HUD labels and values. The trolley moves north in strip 113. The strip lacks the per-frame tile geometry needed to diagnose the earlier drawing report.
- Still open: active production asset requests, playback of kitchen effects and both music loops, and the real-TV three-metre check. Batch 18 was captured before the Rabakz fact-graph merge.
- Randy approved the separate Wok Kaki star thresholds. T-50 applies D-552 while keeping the current order cadence. Browser and human playtest evidence still need to be collected for the revised thresholds.

**Everywhere**
- Real phones (Android and iPhone, incl. home-screen installs and vibration), a real TV and its
  browser at 3 m, a real game pad and remote (OK key), real Wi-Fi and a relay: none tested
  (K-07, S-05, S-03b, X-09).
- PERF-001 never assessed: needs the lid closed and the display or TV at 60 Hz before a
  milestone run (D-277). PERF-040 has not passed on a quiet machine. No Chrome launch run.
- Pairing server and counts not deployed or proven on Cloudflare's edge; a staging probe comes
  first (D-089, X-06, OQ-030).
- Browsers: Playwright WebKit phones never seat locally (D-212); Edge, real Safari, Firefox, old
  Android and TV browsers untested (OQ-051). TCL Q65's browser is unknown (REL-005).
- Performance budgets are targets, not measurements, until M2. Names: X-07's web check flags Wok Kaki and
  Ali Bomb (medium risk), register searches by hand still due; Randy decides (OQ-001). Rabakz phones' departures from board 4 still open for Randy (OQ-050).

**Platform and console**
- Sound: a real TV's autoplay block, sound after the TV sleeps and pad-only TVs (one click or key
  needed) are unproven (C-24, X-09). Effects volume needs Randy's ear (D-168).
- Rejoin: C-29 passed in batch 7. The room code stays on the TV during play as a corner chip
  showing the code only (D-489), and the waiting panel shows the code large (C-29d, D-321); C-29d
  production passed in batches 6 and 11, T-09 in batch 11 shows it at 1280 after X-31, and X-11
  in batch 12 confirms it at 1280 and 1920 with 8 phones after X-33 and X-34. PLAT-034 stays open:
  the T-30 to T-32 notes lack a `Review: clean` line, and there is no console perf run yet (C-29). A private window or cleared data can rejoin after removal (accepted v1 limit, C-23).
- Occupied TV lobby cards now use 34 px status, Remove and confirmation text (X-25, D-489;
  OQ-054 asked about the earlier 21 px text). A keyboard or pad leader
  cannot change settings (OQ-042). Totals kept across reloads are shown on no screen (OQ-044).
- Privacy limiter wording (OQ-030) and how the adapted bank is offered (OQ-045) are open; serving
  the questions file on production hosting is unproven (X-06).
- The Results Play again / Continue still carries a cross (OQ-056).
- Wok Kaki: one level-select Choose took the leader's cook in the production build (rerun 10b T-08, T-10); C-87 merged 2026-11-22; rerun 11 T-10 passed (stills seen), T-08 re-runs in rerun 12 after a script fix (D-427).
- Wok Kaki co-op results named one cook the winner and showed no stars; C-90 shows the kitchen's stars and shared score (merged 2026-11-22, UAT in rerun 12 T-17; D-430).
- Phone header: the cook picker said "1 cooks"; the portrait results status cut off with no ellipsis; the portrait cook-picker remote printed its status over "Connected" — C-91 and C-92 merged 2026-11-22 (UAT in rerun 12 X-11, T-09; D-431, D-432).
- Traceability reconciled after the final batch (2026-11-23): 92 of 160 requirements done (69 moved to done with code, tests, final-batch evidence and clean reviews; PERF-040 and PERF-024 pass). Not yet: real-phone and TV checks (K-07, S-03–S-05, X-09), deployment (REL-001, NET-006), relay latency (PERF-011), PERF-001 (OQ-074 and the Wok Kaki round-end frame, C-110), and rows a batch slice does not assert by name.
- Third UAT batch on main after the standard controller (2026-11-24): 60 slices passed with stills looked at. Faults found and fixed, all merged: production TV screens drew no room code (T-30); the tutorial chip overlapped the kitchen at a switch and on first entry (T-31, T-32; D-472, D-473); public-domain photographs missing from /credits (C-111); face captions at 10 px (K-18); eight long answers beside a text panel could not fit at 667×375 (K-17, D-471); stale UAT expectations (X-19, X-20, T-09 faces, T-07 seat windows). X-13's slow clocks were machine load: 0.998–1.000 on a quiet machine. Full verify passed on cf34656f (6,888 tests). Final reruns of C-29d (production) and T-07 on main after T-32 in progress. Open: OQ-076, the chosen lettering (DM Serif Display download waits for Randy's yes); PERF-001 waits for a 60 Hz display (OQ-074; console p95 18 ms, no frame over 50 ms).
- Final D-318 UAT batch on main (2026-11-23): 48 of 64 slices passed first time; 15 reran after setup corrections and the X-15/X-16 script fixes, and all pass, so every browser slice passes on main. One app fault found and fixed: the Rabakz scoreboard header overflowed its box by 3 px (C-106, D-448). D-449 accepts the phone stats' main/secondary sizes. Stills seen. Full verify and the quiet-machine perf runs follow.
- X-14 merged (2026-11-23): the UAT batch scripts now make every selection on the TV (D-355). R-04, R-06, R-19, A-09, C-09, C-11, C-17, C-25, T-08, T-09, T-17, X-11, X-12 and X-13 pass in the browser on main's code, including C-104 (Rabakz worth timing) and C-105 (short stick flicks). Stills seen. The remaining slices that share the changed TV-selection and cook-picker helpers run in the final D-318 batch on main.
- The 30-minute development soak passes PERF-030 on the reviewed code (soak30q, 2026-11-23, X-08 r31): no crash, heap +3.1 % (<10 %), 6,957 presses applied, 24 named game refusals (all "closed") acknowledged, none lost or unacknowledged, no release needed the D-445 round-end rule, all eight phone views converged within 1 s. Stills seen. X-08 merged to main (2026-11-23) after clean reviews.
- Results places shared by two or more players or teams now show "=1" (C-98, D-440, merged; UAT in rerun 14 R-19 passed). The short-landscape leader remote keeps Choose clear of Leave (C-100, D-441, merged; rerun 15 C-09 passed, stills seen). A Wok Kaki bot holding food with nothing to do no longer stands still (C-101, merged; X-13 rerun pending).
- A backgrounded TV tab cannot be made genuinely hidden in UAT, so X-12 simulates it (D-443); a real TV browser check is open (OQ-073).
- Under heavy machine load Wok Kaki's game clock ran at about 0.69× real time (rerun 9 X-13); to be checked against PERF-001 on a quiet machine.
- A tap made just before a pause ends can still land as play restarts (F-03).

**Ali Bomb**
- When five or more players pick one card, both marker rows remain visible and the corner rank and suit stay readable. D-241 accepted that layout (OQ-043).
  Late join and an all-locked early end are not covered by UAT (P-07).

**Rabakz**
- Singapore pack facts unchecked against any source; Randy's spot-check is outstanding (R-12,
  R-14). The reveal's chosen option is unlabelled on the phone (R-19).
- Reduced motion, shared title size, the teamless player, 30- and 50-question cards, streak ties
  and teams: unit or DOM tests only (R-16, R-18, R-19). Question-to-results crossfade cuts at about
  400 ms (R-05).

**Wok Kaki**
- Every movement, dash and scoring number is provisional, set by arithmetic not play (D-091,
  D-093, OQ-032). T-06 notes the game still starts on the old fixture kitchen.
- A held dish reads poorly; no timed eight-cook tutorial; versus team colours in play and a still
  of the badge fade missing (T-09, T-10, T-18). T-07 review 8's minor should-fixes not all closed.

**Art**
- No 3 m TV check of stations, effects, step icons, dishes (chicken look, cup contents) or the
  level looks; Randy has not chosen the level look; Golden differs only by a counter band (A-06).
- The knife hides behind the cap facing SE and the E-facing extinguisher is mostly hidden (A-02b);
  D-172 selected the side-raise chop and one-handed extinguisher. D-177 records the remaining occlusion. Makcik's face and uncle's band keep cut edges (A-03).
- Spray rotation and nozzle fit untested; some grain in steam and spray (A-07b). Step icons on
  light cards only; spread is the weakest (A-11). Baked plates on racks (OQ-055).

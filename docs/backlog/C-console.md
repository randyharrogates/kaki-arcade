# Track C — The console

The platform players never think about: host a room, scan to join, sit in a lobby, pick a game, split into teams, play, see results, pick again. It knows nothing about any particular game.

**Owns:** `apps/signal`, `apps/web` (host and join routes), `packages/netcode`, `packages/platform`

Rules for working an issue are in `../PLAN.md` §5 and §6. Status: `todo` · `doing` · `review` · `merged`.

## Story C1 — I open a page on the TV and my friends join by scanning



| ID | Issue | Requirements | Depends on | Wave | Status |
|---|---|---|---|---|---|
| C-01 | Pairing server: Worker and one Durable Object per room, unguessable codes, handshake forwarding, idle expiry, hibernation | PLAT-001, NET-002, DATA-005 | F-02 | 1 | merged |
| C-02 | Relay: short-lived TURN credentials, monthly usage tracking, cut-off at the limit with the same-Wi-Fi message | NET-003, NET-004 | C-01 | 1 | merged 2026-11-21; real-service checks pending (Randy's Cloudflare account) |
| C-03 | Rate limits on room creation and joins | DATA-005 | C-01 | 1 | merged |
| C-04 | Netcode: WebRTC data channels, sequenced input state, repeated release, link-quality measurement | NET-001, NET-002, NET-005, PERF-010 | F-02 | 1 | merged |
| C-06 | Room state (pure): seats, colours, nicknames with the blocked-words filter, leader and hand-over, capacity of 8, joining from the lobby | PLAT-003, PLAT-004, PLAT-005, PLAT-006, PLAT-008 | F-02 | 1 | merged |
| C-07 | Host lobby screen: room code and QR, seated players, connection quality | PLAT-001, PLAT-004, PLAT-010, PERF-022 | C-04, C-06, F-06 | 2 | merged |
| C-08 | Join page on the phone: scan or type the code, nickname, seat and colour, room-full message | PLAT-002, PLAT-003, PLAT-004, PERF-021 | C-04, C-06, F-06 | 2 | done |

## Story C2 — We pick a game together and can always get back



| ID | Issue | Requirements | Depends on | Wave | Status |
|---|---|---|---|---|---|
| C-09 | Game picker: every installed game with name, player range and blurb; unavailable games say why; the chosen tile expands into its start screen | PLAT-020, PLAT-021 | C-07 | 2 | merged |
| C-10 | Session runner: runs a `GameModule` in the host loop, routes inputs, sends layouts and private views only when they change, pause and quit, results then back to the picker | PLAT-022, PLAT-023, PLAT-030, PLAT-031, PLAT-033, NET-001 | C-04, F-04 | 2 | merged |
| C-11 | Team setup: balanced split, players switch on their phones, team colour themes | PLAT-025 | C-10 | 2 | done |
| C-11b | Team setup polish: grid labels on one line or with a team mark instead of "· Red" at 667 and 844; a visible pressed style for the Teams on/off toggle (D-151) | PLAT-025 | C-11 | 1 | done |
| C-13 | Settings and host-device storage for scores and stars; the detail-mode benchmark on the lobby | DATA-002, PERF-002 | C-07 | 2 | merged, UAT pending (D-318) |

## Story C3 — Nobody gets stuck



| ID | Issue | Requirements | Depends on | Wave | Status |
|---|---|---|---|---|---|
| C-05 | Reconnect: a phone returns to its seat within 2 minutes; the host page reloads and the room, players and scores come back | PLAT-007, PLAT-009 | C-04, C-06 | 1 | merged |
| C-12 | Keyboard on the host for setup, and a keyboard or gamepad as one extra player | PLAT-024, CTRL-009 | C-10 | 2 | merged (CTRL-009 open: real game pad, held keys with T-07) |
| C-14 | Unsupported-browser message | REL-006 | C-07 | 2 | merged |
| C-16 | Start a game from the picker: Start loads the chosen game's module, runs it in the session runner, shows its TV screen and sends phones their controller; quit and results return to the picker | PLAT-022, PLAT-023 | C-09, C-10, R-03, K-01 | 2 | merged |
| C-16b | Phones draw the game's private view beside the controls and take the game's phone theme while a game is playing or paused (console otherwise); kit surfaces on panels use the panel ink | CTRL-003, PLAT-031 | C-16, K-05 | 2 | merged |
| C-15 | Console end to end with a test game: 8 emulated phones join, pick, play, pause, a phone reloads, the host reloads | PLAT-030, PLAT-033, NN-1, NN-2 | C-05 to C-14, C-16, K-08 | 3 | done (merged 85e6bb48, 2026-11-18) |
| C-17 | Late join for games that allow it: a game declares mid-match joining; a phone that joins during such a game is seated at the game's next join point with its starting score, instead of waiting for the lobby; other games keep the lobby wait; and a phone held on "Waiting for the lobby" is let in when the TV returns to the picker or lobby (today it never is, although its copy says "You can join when the current game ends"; found in R-06) | RZ-014, PP-013, TR-056, PLAT-008 | C-15, R-01 | 3 | done (merged 2026-11-18; D-201, D-202, OQ-048) |
| C-18 | Scale the shell's final-screen hint (`apps/web/src/game-final-hint.tsx`, `style.css`) with the 1920 × 1080 board so at 1280 × 720 it is not drawn at 1080 size beside a scaled podium (Peek Poker, Rabakz); then drop Peek Poker's 89 + 55 bottom reserve (D-209); decide whether Rabakz's own "Leader can continue" goes too | PLAT-022, PLAT-024, PP-032, RZ-032 | — | 1 | done (merged 2026-11-19; C-18 round 4; D-258) |
| C-19 | The label-cost test (`apps/web/src/kit-label-performance.dom.test.ts`) timed one pass and failed 1 in 3 verify runs at load 5 with 4.0 ms; it now takes the median of 7 fresh mounts per game against the unchanged 4 ms at 4x CPU, with every sample at most 3× the budget | PERF-012, CTRL-003 | R-02 | 3 | done (merged 2026-11-18; D-213) |
| C-20 | Conformance and pipeline test limits: verify failed at load 7–12 when a conformance attack test (5.7–6.7 s) hit Vitest's default 5 s and the Python asset suite was killed at 60 s; the kit now reuses its per-step graph walk, caches phone placement after full validation and builds borrowed-object paths only on a hit (fixture tests about 2× faster, same checks and cases); each of the 62 conformance tests carries `conformanceTimeout(measured ms)` = max(15 s, 4 × slowest measurement taken alone, load under 8); the asset-pipeline child is limited to 156 s (4 × 39 s at load 10.9), its test 13 s longer, and a killed child reports status, signal and timeout | PLAT-030, PLAT-031, PLAT-032, PLAT-033, PERF-023, PERF-024 | F-04, C-19 | 2 | done (merged 2026-11-19; D-259) |
| C-21 | Late joiner's team: a phone joining a running team match goes to the smaller team (equal: the team behind on points; still equal: Red) and plays from the next question with 0, its phone naming its team; conformance test; R-08's teams joiner assertion flipped (D-234) | RZ-014, PLAT-025, PLAT-008 | C-17, R-15 | 3 | done (merged 2026-11-19; round3, R-08 c21-teams8; D-285) |
| C-22 | Split the host snapshot's carried scores by game id (D-186): a host reload loses the running match and restores the room, seats, teams, leader and last results; no new screen draws the scores in v1 (D-226) | PLAT-009 | C-15 | 3 | done (merged 2026-11-19; D-270) |
| C-23 | Host kick with rejoin block: a seat-card action on the TV and on the leader's phone, with a confirm step, removes a player, and the removed phone cannot rejoin that room; built before any deploy (D-247) | PLAT-011 | C-15 | 3 | done (merged 2026-11-20; D-302) |
| C-24 | Sound on a TV nobody has touched: the landing's "Host a game" becomes a same-document navigation whose click starts the shared sound engine; while sound is still blocked, the lobby hint row reads "Click or press a key on this screen to turn on sound" and the pause panel's volume row says sound is off; nothing drawn during play (D-229) | RZ-033, TR-063 | R-07, X-01 | 3 | done (merged 2026-11-19; C-24 round5; D-229, D-294) |
| C-25 | Detail benchmark in Start preparation: an optional benchmark scene in the game contract (ARCHITECTURE §3 updated), about 1 s of the game's busiest scene drawn off-screen behind "Starting…" once per game per TV, judged by D-111/D-113, half atlases decoded before Ready on "lower"; the Tabao Rush scene is supplied by T-07/T-17 (D-228) | PERF-002, PERF-023 | C-13, C-16 | 3 | done (merged 2026-11-19; scene owed by T-17; D-289) |
| C-27 | Local seat: watches games with private views (marked "Watching"; with only the TV seat the heading reads "Waiting for a phone" and Start is refused with "⟨game⟩ needs a phone. Go back and scan the code in the lobby to join."; declared per game in `GameMeta.localSeat`); a connected phone leads in seating order, and the TV seat leads only while no phone is connected (D-230, D-231, D-282) | CTRL-009, PLAT-006, PLAT-021, PLAT-024 | C-12 | 3 | done (merged 2026-11-19; D-282) |
| C-28 | The shell's final-screen hint ("The leader continues on their phone", `apps/web/src/game-final-hint.tsx`) enters with the game's final screen: it fades in on the crossfade's entrance timing instead of appearing at full strength over the outgoing screen (R-16 review 3); reduced motion shows it at once | PLAT-022 | C-18 | 3 | done (merged 2026-11-20; c28-ffa3, c28-r5; D-304) |
| C-29 | Rejoin your own seat: a phone joining again (code, QR or link) goes back to its seat with name, score and state; the same device automatically, another browser by choosing its name from the disconnected seats; a disconnected seat is held until the match ends; the room code stays readable on the TV during play (placement chosen by Randy from an artifact) (D-298); a disconnect pauses a running game with "Waiting for ⟨name⟩ to rejoin" and the code large, resumes after a 3-2-1 when everyone is back, or the leader carries on without them (D-301) | PLAT-034, PLAT-035, PLAT-007 | C-23 | 3 | merged, UAT pending (C-29 merged 2026-11-20, D-310; C-29d room code chip and waiting panel merged 2026-11-20, D-321; batch UAT and console perf run, D-318) |
| C-30 | Phone Results for the leader: the third button ("Back to game picker") is cut off at the bottom at 844 × 390; all Results controls fit at every supported phone size, with a DOM test at 667, 844 and 932 wide (found in R-19 round7 15, 32; D-312) | PLAT-022, CTRL-005 | — | 3 | merged 2026-11-20 |
| C-31 | The C-16 start-game UAT still expects placeholder game screens ("This game’s screen is not built yet") and an empty controller, so it fails now that Peek Poker has real controls (found by T-19's UAT, 2026-11-20). Update it to check each game's real first screen and controller, or retire the step. Also: C-09's picker UAT fails "Player count is not level with header first line" (C-32 rounds 1 and 2, 2026-11-20; picker header changed on main since C-09 last passed at 014a48b5); find whether the layout or the check is wrong and fix that one | PLAT-020, PLAT-031, PLAT-033, CTRL-002, CTRL-008 | — | 1 | merged, UAT pending (D-318) |
| C-32 | Players see the new game names: Wok Kaki (was Tabao Rush) and Ali Bomb (was Peek Poker) in every UI string, title, results screen, dev page, specimen and test expectation; internal ids and folders unchanged | PLAT-001 | — | 1 | merged 2026-11-20 (start-screen and results stills via C-31) |
| C-33 | A `contentBounds()` method on the game screen interface, so each game reports where its content is and apps/web stops measuring game-specific selectors for the room-code chip (`room-code-measure.ts`, the `kaki-measure-content` and `kaki-host-screen-ready` events; C-29d review S8) | PLAT-034 | C-29d | 4 | merged, UAT pending (D-318) |
| C-37c | C-37b review 4 follow-ups: drop the constant phone `data-dimmed` and its dead CSS; limit the in-play "Watch the TV" heading to the scoreboard (D-377); memoise `controllerLayout` so a view update reuses the layout; `PickerHeading` keeps its fitted text in state and trims by code point, with tests for no separator and an empty name; grow the focus ring's corner radius with its 5 px offset; portrait 390 × 844 screenshots of paused, picker/start and leader-scoreboard phones | PLAT-020, PLAT-022, PLAT-023, PLAT-025 | C-37b | 4 | merged, UAT pending (D-318) |
| C-40 | Lobby at 1280 × 720 (batch UAT C-07): a named seat wraps its name to two lines and its status row drops below the others; "Scan to join" wraps on empty seats. Seat names and status rows align at 720p and 1080p | PLAT-004 | C-37c | 2 | merged 2026-11-21 (C-07 rerun in the batch; join-reveal check open) |
| C-41 | Credits page scrolls at 1280 px and wider (batch UAT X-10): fit every credit, including the R-13 photo credits, on one screen at 1280 × 720 and 1920 × 1080 without scrolling, as X-10 and legal.dom measure (D-232) | RZ-021, DATA-004 | X-10 | 2 | closed unmerged (D-381: R-13 scrolls Credits on purpose) |
| C-42 | Phone remote presses dropped in a fresh room (batch UAT X-11, debug 2026-11-21): the phone sends console-menu (and console-settings-*) actions with `viewRev: null`/`0`; `view-channel.ts` passes a null revision only for remove-player and rejoin-seat, so the leader cannot move the TV picker until a game view has been sent. Let room/shell console controls through the view channel; test the real browser.ts path | PLAT-020, PLAT-025, PLAT-006 | C-37b | 1 | merged b361eeeb |
| C-43 | C-07's seat-reveal check read the nested Remove control's `.incoming` layer (unmasked) instead of the seat's own; the mask was never removed (D-090(e), D-092(e)). Script now reads `:scope > .overlap` layers; keyframe regression test added. Batch UAT triage. | PLAT-004 | C-07 | — | merged |
| C-44 | TV settings focus jumps when settings finish loading: the focus is a row index, so a Down to ○ Start during "Loading settings…" lands on Categories once four fields load, and Circle opens Categories (debug run 2026-11-21; batch rerun A-12, C-16b, C-17). Keep focus on the same item across the load. | PLAT-020, PLAT-025, PLAT-006 | C-42 | — | merged ded1b1b3 |

## Carried from reviews

- **From C-12 (2026-11-18):** a 12-letter name with no spaces ("WWWWWWWWWWWW") breaks mid-word over three lines in its lobby seat (main's `overflow-wrap: anywhere`); fit long names by size or ellipsis instead.

- **C-06b nickname filter follow-ups (D-067):** known misses: `sh it`, `sh-it`, `dick`, `cb`
  with a surname, joins of two ordinary words, and unlisted words (spaz, tard, fag, sb, 屎,
  `kn n`). Known wrong blocks: Dykes, Ji Bai, Ka Nina, Cuntapay. Add names as they are found.
- **For C-04 and C-05:** the transport supplies each phone's identity (connection and device);
  the reducer never reads a seat from a message. Seat tokens stay out of `publicRoom`.
- **For C-07 and C-11:** the `team` and `link` fields on a seat are inert hooks. C-08 shows the
  name actually given (`name-suffixed`, `nameReplaced`).
- **For C-10:** the phase event carries the game's mid-game join policy; joiners are marked
  `joinedMidGame`.
- **From C-01:** C-02 swaps the single `iceGrant()` in `apps/signal/src/core/room.ts`. C-03 adds
  admission at room creation in `worker.ts` and counts failed joins (404, wrong code, 429) per
  client in the Worker before the room object is reached; shortening codes to 6 characters is
  reconsidered then (D-065). C-04 offers both subprotocols, keeps the host socket open, and
  does not depend on a close event after a host replacement or an opening deadline; check on
  the real edge whether server-initiated closes complete. Before any deploy: confirm logging is
  off and headers are not recorded (the host secret travels in `Sec-WebSocket-Protocol`).
- **F-02b (protocol):** merged 2026-11-16 (D-070).
- **C-03 must also close this (security review of C-01):** anyone who knows a room code can
  keep the four unidentified phone slots full with silent sockets (each lasts 10 s) and so stop
  new phones joining; the host is unaffected. Count unidentified slots and connection attempts
  per client in the Worker (by `CF-Connecting-IP`) before the room object is reached, and back
  off a client whose sockets are repeatedly closed without a `join`. The pairing server is not
  to be deployed publicly before C-03 merges.
- **From C-04:** C-05's reducer must verify the seat token before accepting a resume as an
  identity. C-10 needs the resume acknowledgement on the wire (a protocol change, allowed until
  the first deploy, D-070). C-03 sizes the server's rate bucket for eight phones joining at
  once. F-07 and the real-phone test carry the browser checklist in the slice note. When F-08
  measures garbage, decide on an `expandInput` that fills a reused buffer. Offers take priority
  over candidates in the pacing queue; `take()` copies the queue per send (fine at signalling
  volumes).
- **From C-10 (session runner):** the shell must send room expire events while paused, keep
  frames advancing, check `Action.viewRev`, bind callbacks to the current authenticated
  connection, preload assets and draw the pause, results, error and picker events. Open: an
  optional resume-fence wire message (wording in `docs/slices/C-10-session-runner.md`); a
  per-game mid-match join flag in `GameMeta`; a way for a game to learn a changed name or
  colour mid-match. Tidy: `c10r2-replay.test.ts` imports two games by relative path from the
  platform package (move it); a type-level check that `compare.ts` covers every layout field.
  The per-step allocation of about 500 bytes sits in the input buffer and `drive.ts`: F-08
  measures it.
- **From C-05 (reconnect):** `rejoin()` in `phone.ts` sends hello without trying resume first,
  so a rejoin in the 15 s before the host notices the drop holds two seats until the old one
  expires: resume first, then hello. Invalid settings also discard valid results in the
  snapshot (`host-store.ts`): drop each part on its own. Add a test that an invalid typed code
  keeps a stored seat (fixed at merge without one). Game tests import `findSecret` and
  fixtures by relative path across packages: give tests a proper shared entry point. The shell
  wiring list for C-07 and C-08 is in `docs/slices/C-05-reconnect.md`. Real phones and browsers
  must prove: sessionStorage across reload and reopen-closed-tab, the page lifecycle events, a
  Wi-Fi drop with no online event, duplicate tabs, re-pairing time for 8 phones after a host
  reload.
- **From C-03 (rate limits):** netcode should retry once on `opening-timeout` and honour
  Retry-After on room creation, and the host page should show the wait. The shell needs a host
  kick that blocks rejoining (anyone with the code can take all 8 seats). Before a public
  deploy: the staging probes in D-089 and the eight-point checklist in
  `docs/slices/C-03-rate-limits.md`. Accepted trade-offs: someone on the same address can push
  out a housemate's fresh connection; one abuser with several /64s in a carrier's /48 can keep
  that /48's joins backed off. Every change to `apps/signal` is smoke-tested on a real local
  server before merge (`scripts/smoke.mjs`, needs `ADMISSION_SECRET` in `.dev.vars`).
- **Automated security review of the C-03 merge, acknowledged:** (1) memory-only counters can
  be lost if the edge drops an idle limiter: known, D-089, staging probe before deploy with
  storage of offenders as the fallback. (2) A phone silent for 1.5 s can be pushed out by
  another client while the room's pool is full and is charged one failure: accepted in the
  third review (one failure against a budget of 16, only under attack; not charging would
  make holding a room's pool full free again). Revisit both at the staging probe.
- **From C-09 (game picker), merged 2026-11-17 after ten Codex fix rounds, four reviews and
  two integrator fixes found in a browser.** **For C-10:** a successful Start still stops at
  "Starting…" (no input is accepted in `starting` and there is no timeout); use the loaded
  module, await preload and setup, wire `returnToPicker` and settings (PLAT-022, PLAT-023).
  **Start screen is layout B (D-109):** remove the development-only options A and C
  (`apps/web/src/picker-demo.css`, the `layout` demo parameter) in C-15.
  **For C-15 (motion polish):** focus moves travel in straight lines (DESIGN §3 asks for arcs);
  during expand and collapse half-glyphs of the two header sentences abut at the mask edge and
  the focus ring loses its right side, snapping back at the end of collapse; the outgoing
  heading dims before the incoming one shows (collapse frame 3); the status line is revealed
  last; still 04 clips the focused tile's blurb mid-move; add a UAT check that the focus ring's
  `::after` box-shadow is drawn (round 8 passed with the ring missing); assert the interrupt
  step read some animations; `--picker-heading-size` is written but no longer read.
  **For the K track:** the leader's phone keeps four buttons (Previous, Next, Select, Back)
  until the stick and Pick/Back exist (D-098). **For A-09:** (resolved by A-09, 2026-11-18) picture slots are not 1.618 : 1
  (the primary about 2.05 : 1, expanded about 2.36 : 1, side slots collapse when a reason
  shows); pictures must be preloaded. **For the F follow-up (packages/ui):** make
  `GOLDEN_COLUMNS` and `GOLDEN_COLUMNS_REVERSED` `minmax(0, …)` so `.picker-stage` can use the
  token again (D-107 b); other users are `style.css` (expanded tile grid) and `phone.css`.
  **Measure (PERF-001, PERF-002):** 20 focus moves, expands and collapses at 1080p on the Mac
  and on the TV: tile width and height animate every frame and the masks repaint about 1.7
  megapixels. There is no picker `pnpm perf` scenario yet.
- **From C-07 (host lobby).** **For C-08:** the phone's probe adapter must return
  `{status, gone, retryAfterMs}` with `gone` true only when the reply carries
  `X-Kaki-Room: gone`; use `apps/web/src/join-link.ts` for the code and link; add a `/play`
  route reading `?code=`; dev phones need a LAN-reachable `KAKI_SIGNAL_URL` (production
  defaults to same origin); decide whether the controller shares the host entry against the
  300 KB budget; add the root `pnpm dev` launcher (web, pairing server with its local secret
  and allowed origin) and keep the command table in CLAUDE.md true; retake the lobby
  evidence with real phones seated, including an outage with phones connected. **For C-09:**
  `createHost` exposes only start and stop and `validateSelection` is fixed to false: it needs
  room and leader input, selection and session hooks and an app-level screen state machine
  with the 4A crossfade; `Overlap` can be reused with the surface kept outside it. **For
  C-10/C-15:** D-099, ruled by Randy: when the server says the room is gone while phones are still linked, keep the game and its links, refuse new joins, offer a new room after the game.
  **For C-13:** a place for the lobby benchmark. **Polish, optional:** reach the ghost
  opacity sooner in the wipe; put the card edge on the list item; assert in the smoke that a
  Worker-made 404 has no gone header; tidy the netcode test that passes `gone` with 426.
  **Edge check (OQ-030):** the WebSocket pass-through in the CORS wrapper is proven only on
  `wrangler dev`.

- **From C-08 (phone join page).** The controller shares the host's entry for now (45 KB gzip);
  give it its own entry when a game's controller code would push it towards 300 KB.
  **For C-09:** the leader's phone says the same waiting line as everyone until the picker
  gives the leader something to do; "Watch the TV." is for a player a running game accepted.
  **For C-10 and C-15:** the host side of D-095 f (a room reported gone keeps playing while
  links are open, stops offering the code, offers a new room after the game); a grace period
  before an ICE "disconnected" counts as loss; the mid-game controller layout. **For C-07
  polish:** an empty seat's "Scan to join" wraps to two lines at 1080p and crowds the leader
  mark. **For F-07:** a DOM render test for the phone route and the name component
  (`phone-message.test.ts` matches source text today). Not done anywhere: real phones, a QR
  scan, Safari, Firefox, the on-screen keyboard, a screen reader on the announcement region.
### From C-15's reviews (2026-11-18)

- **C-15a · Menu overlap against every game's layout (PLAT-023, D-051).** Check the 89 × 68 Menu target against Tabao Rush's diamond and stick, the Rabakz answer grid and the Peek Poker grid at 667 × 375, 844 × 390 and 932 × 430. Depends on T-*, R-*, P-*.
- **C-15b · Non-leader Paused copy and state (PLAT-023).** A non-leader sees "Waiting for Phone 1 to resume" with no live-looking buttons, instead of disabled buttons at 0.92 opacity (C-15 round6-p8 stills 27, 29).
- **C-15c · Reconnect backoff resets when the host returns (PLAT-009).** Phones mid-backoff (cap 30 s) retry promptly once the host is back.
- **C-15d · Host restore first paint (PLAT-009, DESIGN §3 "never a blank frame on the TV").** Show "Restoring your room" and the held seats from the first frame; hide "J: join" and "Enter: pick a game" until pairing is ready; never show "8 of 8" over placeholder seats (strip 78).
- **C-15e · Closed-room copy and seat badge (D-099).** Phones keep their seat badge; copy matches what the TV offers before and after "Create a new room" (still 91).
- **C-15f · D-099 signal reset can surface as ERR_CONNECTION_RESET (UAT harness).** The C-15 slice expects REFUSED and ABORTED when the signal server goes away; round7-p8 saw a host `requestfailed net::ERR_CONNECTION_RESET` instead. Expect it, or find why the reset sometimes shows as RESET. Until then a full re-run can fail at the same point.
- **C-15g · Raw z-index values in `apps/web/src/phone.css` (veil stack).** Move to tokens or DOM order.

### C-02 parked (2026-11-17, D-128)
Four review rounds did not converge, so C-02 is parked with its branch `issue/C-02` and worktree
kept (round 4 is commit 9c6153a). Resume before release (M8); the relay only matters for phones
that cannot reach the host directly. The fourth review's open items, to brief on resuming:
- **M1:** the join's fallback grant (`room-object.ts:150`, STUN only, ttlS 60) is not refreshed
  before the host's first offer (`netcode/src/transport.ts:131, :141` refresh only 30 s before
  expiry), so a phone that needs TURN times out at 15 s and every redial falls back again while
  the provider is slower than 500 ms. Use a fallback TTL of 30 s or less, or refresh on the first
  offer when relay is off; add an end-to-end test that the peer is rebuilt with TURN servers.
- **S1:** test 60 back-to-back relay messages all get `ice` (the `bucketReserved: false` mutant
  survives). **S2:** test grants equal the messages the bucket allowed. **S3:** reuse one grant
  per room for a short window (also closes the redial gap). **S4:** slice note is stale (round 4
  commit exists; `*.log` evidence is git-ignored).
- Still needs Randy's real Cloudflare check before NET-003 and NET-004 can be done.
| C-45 | After a finished game the leader's phone cannot open another game on the TV: the lobby settings view moved the phone-action revision fence and the phone never records that revision, so every picker press was dropped (batch rerun C-15; diagnosed 2026-11-21). Send `console-settings` outside the game revision space. | PLAT-011, CTRL-001 | C-44 | — | merged c5182b5c |
| C-46 | A clock resync (≥ 100 ms of dropped frames, one ~200 ms frame) fell into host.sessionEvent's catch-all and ended the running match, returning the TV to the picker with no message (X-08 soak dry run: Wok Kaki at 8 phones bounced three times). Handle every session event explicitly; resync and waiting are presentation only. | NFR-REL, PLAT-020, PERF-030 | C-45 | — | merged 63cf9d52 |
| C-47 | After the TV reloads, the leader's Circle no longer opens the highlighted game (C-15 rerun 4: five acknowledged presses, the TV stays on "Phone 1 is choosing") | PLAT-020, PLAT-023, NFR-REL | C-45 | — | merged 510c4040 (UAT: C-15 host-reload step in the batch) |
| C-48 | Picker tiles jump when the highlight moves twice within an animation (C-09 rerun 4: about 370 px in one frame at 175 ms against 105 allowed) | PLAT-020 | — | — | merged 5c2df170 (UAT C-09 in the batch) |
| C-49 | A phone tap is silently dropped when the host advanced its layout or view revision while the tap was in flight (X-08 soak: Rabakz answer:3, twice) | NFR-REL, PLAT-008 | — | — | merged 7968ef6a (D-392; recheck in the X-08 soak) |
| C-50 | The final-results hint stays on keyboard copy after any key press, even while a phone leads (C-18 rerun 4) | PLAT-022, PLAT-024, D-352 | — | — | merged 4140376e (D-393; UAT C-18 in the batch) |
| C-51 | At 667 × 375 the phone controller overflows its play area when the header shows a second line (R-04: remote content 288 px in a 254 px box, Up and Choose cut; R-02: answer row clipped) | CTRL-001, CTRL-002, PLAT-006 | — | — | merged f177fa54 (D-394; UAT R-04, R-02 in the batch) |
| C-52 | Picker tiles still jump on two quick moves after C-48 (C-09 rerun 5: same 175 ms jump, size and position; new jumps at 427 ms) | PLAT-020 | — | — | merged, UAT pending (C-09) |
| C-53 | After C-51, long phone status text overprints "Connected" at 667 × 375 (C-11 rerun 5: team refusal and "Stick to move") | CTRL-001, PLAT-025 | — | — | merged, UAT pending (C-11) |
| C-54 | A new pointerdown on the same option is swallowed when an earlier release was missed (X-08 r19 audit of the soak's lost Rabakz answer) | CTRL-001, CTRL-002 | — | — | merged, soak pending (X-08 soak30c) |
| C-55 | Rabakz scoreboard hint "automatic after N s" runs under the TV room-code panel (C-21 rerun 5) | PLAT-034 | — | — | merged, UAT pending (C-21, R-08) |
| C-56 | Rejoin-wait panel title is not a heading and covers live controls; final hint says "The leader chooses with their phone" instead of D-400's "○ Leader continues" (X-14 r29: C-29, R-19) | CTRL-001, PLAT-034, PLAT-008 | — | — | merged, UAT pending (C-29, R-19) |
| C-57 | The session sends the rejoin-wait view to every phone on every room update, even with nothing waiting (X-14 r30, P-07: 16 null views in round 1) | PLAT-008, PLAT-034 | — | — | merged; UAT seen (P-07 rerun 7 passes: 8-phone Ali Bomb to podium) |
| C-58 | Selection remote overflows 667 × 375: controls area scrolls 42 px, Up key cut, Leave hangs over Circle (R-04 rerun 5) | CTRL-001, CTRL-002 | — | — | merged, UAT pending (R-04) |
| C-59 | Rabakz 4-team footer row runs under the TV room-code panel (R-15 rerun 5, 77-host-failure.png) | PLAT-034, RZ-012 | — | — | merged; UAT seen (R-15 rerun 7: 4-team footer clears the room-code panel, 63-host-split4-question-1920-tv.jpg) |
| C-60 | A tap is lost when its layout revision was pruned although only cosmetic resends happened (c10-round3 Q4 failing since C-49) | PLAT-030, CTRL-001 | — | — | merged (c10 session tests pass) |
| C-61 | Motion status says "Use the Shake button" though the fallback is a face button (T-08 rerun 5) | CTRL-007, TR-020 | — | — | merged, UAT pending (T-08) |
| C-62 | Wok Kaki cook-picker phone status cut by the C-53 header ellipsis (cook-picker.dom.test.ts l.114 on main) | CTRL-001, TR-061, TR-064 | C-53 | — | merged; UAT seen (T-09 rerun 7: "Ready · × to release" fits at 667, 02-phone1-phone-remote-667.jpg) |
| C-63 | Wok Kaki setup on the TV draws no Teams or Start row after T-25 (no settings fields hid the slot); a solo leader presses Circle on an invisible Teams row (A-12 rerun 6) | PLAT-020, PLAT-025, TR-052 | T-25 | — | merged; UAT seen (C-16 rerun 7 still 110: Teams Off, ○ Start, × Back; A-12 rerun 7 starts Wok Kaki) |
| C-64 | Game picker tiles still jump on two quick Next presses after C-48 and C-52 (C-09 rerun 6); real-browser diagnosis first | PLAT-020 | C-52 | — | merged (no product fault; C-09 check fix in X-14 r39) |
| C-65 | Rejoin 3-2-1: phone keeps "Waiting for … to rejoin" and "Carry on without them"; Resume gone (C-29 rerun 7; regression from C-56) | PLAT-035, PLAT-023, CTRL-001 | C-56 | — | merged, UAT pending (C-29 rerun 8) |

| C-66 | Ali Bomb phone felt surface no longer aligned with the shell after C-58 (phone-coverage.dom.test.ts l.142; bisected to d13724cc) | PP-005, CTRL-001 | C-58 | — | merged (phone-coverage.dom passes); P-08 seen in rerun 8b (felt meets the bar edge to edge, production atlas cards render); R-02 due in rerun 9 |
| C-67 | Phones link the web-app manifest twice: index.html (D-327) and the older runtime installer in phone-route (K-12 rerun 7) | CTRL-002, CTRL-004 | — | — | merged by the integrator; UAT seen (K-12 rerun8-1122: pass; stills 01–03 looked at, landscape and portrait controller, one manifest) |
| C-68 | Results phone heading runs above the screen in some states; two phone DOM tests measure pre-C-58 geometry (phone-results-fit, rabakz-phone badge) | PLAT-022, CTRL-001, CTRL-005, RZ-012 | C-66 | — | merged (phone-results-fit, rabakz-phone, phone-coverage DOM pass); UAT seen (P-07 rerun 8b: single bar, own place and score on its own line, matching the TV podium) |
| C-69 | DEV-only passive team-Start receipt so R-08 observes team Start without patching source (X-14 r42) | PLAT-025, PLAT-006 | — | — | merged (R-08 to use it in the next script round) |
| C-70 | Wok Kaki with Teams On: TV "Settings could not be loaded", Start disabled; versus cannot start (X-13 rerun 7) | PLAT-025, TR-052, TR-058 | T-25 | — | merged (D-409); X-13 UAT pending after X-14 scripts |
| C-71 | Wok Kaki versus TV header: the room code box covers the Blue team score chip label (X-13 c70-fix still 03) | TR-058, PLAT-002 | T-25 | — | merged (D-410); room-code DOM tests 8/8, stills looked at; X-13 UAT pending |
| C-72 | DOM regressions found by the main sweep: Rabakz header fit (from C-55), team rows (from C-59), tutorial Skip test (stale after C-66) | RZ-009, RZ-012, PLAT-034, TR-055 | — | — | merged (D-411); 4 DOM files pass; UAT seen (R-15 rerun8-1122 pass: 3- and 4-team rows, marks, scores, names and room code clear at 1920, stills 11, 77; T-10 rerun8-1122 pass: Skip tutorial on screen beside Menu, still 02) |
| C-73 | After a rejoin countdown the TV resumes but every phone stays on the waiting panel ("Carry on without them"); C-29 rerun 8 | PLAT-035, PLAT-023, CTRL-001 | C-65 | — | merged (D-412); 16 rejoin/pause DOM files pass; UAT seen (C-29 rerun 9: TV Back in 3-2-1, rejoined phone back on its answer controls with seat, name and score) |
| C-74 | Rabakz scoreboard: leader phone header "✓ Connected" clipped under Menu beside Leave (R-19 rerun 8) | PLAT-022, CTRL-001, CTRL-005 | C-66 | — | merged (D-413); UAT due in rerun 9 (R-19) |
| C-75 | Cook-picker phone heading overflows after C-74's header column rule (cook-picker.dom.test.ts l.114; DOM sweep on main, bisected to C-74's phone.css) | CTRL-001, CTRL-005, TR-061, TR-064 | C-74 | — | merged (D-414; cook-picker, leader-header, results-fit, coverage, rabakz-phone-polish, tabao-tutorial DOM pass); UAT due with T-09 after rerun 9 |
| C-76 | Host heap grows ~3.9 MB per all-games cycle in the 30-minute soak (PERF-030 fail, soak30f) | PERF-030, NFR-REL | X-08 | — | closed (soak30q: 0.21 MB/cycle, heap +3.1 %) |
| C-77 | TV focus ring drawn at full strength while the pause menu is still fading in (rerun 9 C-17 still) | PLAT-024 | — | — | merged (D-415; focus-ring-fade DOM test pauses entrance/exit and requires ring opacity ≈ panel; 12 focus DOM files pass); UAT due with C-17 in rerun 10 |
| C-78 | Rabakz team final podium: member columns touch on shared steps with 3 or 4 teams (scores run into the next team's seat badges; C-18 rerun 9) | RZ-012, RZ-032 | — | — | merged (D-416; rabakz-podium DOM adds 2/3/4-team shared steps with ≥ 21 px between columns); UAT due with C-18 in rerun 10 |
| C-79 | A second pointer on the same discrete option is suppressed by the controller pointer router (X-08 round 19) | CTRL-001, CTRL-003, PLAT-030 | — | — | merged (D-417) |
| C-80 | Taps sent on the open reliable control channel with no host record (soak30f: 3 of 5 lost inputs); make every host-side tap drop observable and fix any valid-tap drop | CTRL-001, PLAT-030, PERF-030 | X-08 | — | merged (D-421) |
| C-81 | One Choose on the Wok Kaki level select also takes the leader's cook (rerun 9 T-10, T-17) | TR-061, TR-064, CTRL-001, PLAT-030 | — | — | merged (D-418) |
| C-82 | Rabakz winner heading breaks a name mid-word on the TV (rerun 9 R-19) | RZ-032 | — | — | merged (D-419) |
| C-83 | Phone header team chip clips ("Re" in portrait; text flush at 667×375) in Rabakz teams (rerun 9 X-12) | RZ-012, CTRL-002 | — | — | merged (D-420) |
| C-84 | Wok Kaki level select renders 540 px too low on the TV; cards run off the bottom (rerun 10 C-12 geometry) | TR-064, PLAT-006, PLAT-025 | — | — | merged (D-422) |
| C-85 | The phone's Menu (pause) is ignored during a Rabakz team match (rerun 10 C-17: five presses, no pause) | PLAT-020, CTRL-001, RZ-012 | — | — | merged (D-425) |
| C-86 | Rabakz categories list on the TV overflows the setup panel over the seat cards; show D-157's two tabs (rerun 10b R-04) | RZ-010, RZ-011, PLAT-006, PLAT-025 | — | — | merged (D-424) |
| C-87 | In the production build one level-select Choose still takes the leader's cook (rerun 10b T-08, T-10) | TR-061, TR-064, CTRL-001, PLAT-030 | C-81 | — | merged (D-427) |
| C-88 | Wok Kaki versus: the room-code chip covers the gold-order plaque when it appears mid-round (rerun 10b X-13 arena-1 half, 56-host-failure.png) | TR-058, PLAT-034, PLAT-002 | C-71 | — | merged (D-428) |
| C-89 | TV picker start state: expanded copy starts 28 px above the picture at 1280×720, "Who's in" gap 21 not 13 (rerun 11 C-09, A-09 / D-199) | PLAT-005, PLAT-006, PLAT-025 | A-09 | — | merged (D-429) |
| C-90 | Wok Kaki co-op results read "Cook 1 wins!" with no stars (rerun 11 T-17) | TR-005, PLAT-025 | T-17 | — | merged (D-430) |
| C-91 | Cook picker "1 cooks"; portrait phone results status clipped without ellipsis (rerun 11 X-11) | TR-061, TR-064, PLAT-022 | X-11 | — | merged (D-431); header fit to be seen in rerun 12 |
| C-92 | Portrait cook-picker remote header prints "Cap · ○ to take" over "Connected" (rerun 11 T-09) | CTRL-001, CTRL-002, PLAT-022, TR-064 | T-09 | — | merged (D-432) |
| C-93 | Rabakz answers on the current layout refused as "superseded" (soak30k, 12 taps) | PLAT-030, PERF-030 | X-08 | — | merged (D-435); confirmed by soak30q (0 superseded) |
| C-94 | Header priority: cook status keeps full text, nickname yields; header-fit test anchored (verify9) | CTRL-001, PLAT-022, TR-064 | C-92 | — | merged (D-434) |
| C-95 | Rabakz teams Results phone drops the own score; "Questions: 10" status on Results (rerun 12 R-19) | RZ-012, PLAT-022, CTRL-001 | R-19 | — | merged (D-436); also platform Results status, co-op score line, follower Watch the TV |
| C-96 | Teams scoreboard leader header: team chip overlaps or is clipped behind the status at 390×844 (C-95 DOM check) | PLAT-022, CTRL-001, RZ-012 | C-95 | — | merged (D-438) |
| C-97 | Wok Kaki versus: a mid-round joiner waits for the lobby instead of watching (TR-056; rerun 12 X-13) | TR-056, TR-052, PLAT-034 | X-13 | — | merged (D-439) |
| C-98 | Tied placings on the platform Results and phones show a bare place, not "=" (rerun 13 R-19) | RZ-016 | — | — | merged (D-440) |
| C-99 | Rabakz answers pressed on the displayed layout are refused as superseded when the question has just closed; RZ-006's 0.25 s simultaneous-correct window never reaches the game (X-08 soak30m round 25) | RZ-006, PERF-030 | C-93 | — | merged (D-442) |
| C-100 | Short-landscape leader remote: Choose sits within ~9–18 px of the header Leave's 89×68 target (21 px decided) (rerun 14 C-09, round 89) | CTRL-005, PLAT-022 | — | — | merged (D-441) |
| C-101 | Wok Kaki bot holding an item makes no progress for >300 steps in zi-char full house (7 bots + idle human, seed 808; rerun 15 X-13 round 95) | TR-053 | — | — | merged |
| C-102 | Full check after C-99: Rabakz session hash, game-setup receipts and C-60 pruned-revision refusals regressed (8 tests) | RZ-006, PLAT-006, PLAT-030, CTRL-001 | — | — | merged (D-444) |
| C-103 | Rabakz free-for-all after a team match carries two team scores ([0,0]) in the public view (rerun 15 X-12, D-371) | RZ-012, D-371 | — | — | merged |
| C-104 | Rabakz worth drops 5 s too early: 60 at 20 s where D-351 gives 70 (X-14 r106, C-17 independent award) | RZ-007, D-349, D-351 | — | — | merged |
| C-105 | A short stick flick can be lost: a release arriving before the host samples overwrites the excursion (X-14 r110, X-13 cook picker) | NET-005, PLAT-032, TR-064 | — | — | merged (D-447) |
| C-106 | Rabakz results header scrolls its two rows by 3 px at 1920 since D-399 (batch UAT R-20): the header box must contain its line boxes | RZ-012, RZ-016, RZ-032, PLAT-034 | — | — | merged (D-448; R-20 and X-12 pass) |
| C-107 | PERF-040 headless Wok Kaki match stalled on the cook picker (harness drives the real setup) | PERF-040 | — | — | merged (PERF-040 passes) |
| C-108 | Wok Kaki order cards re-rasterised on every patience change (PERF-001 frame time) | PERF-001 | — | — | merged (frames >20 ms 47 → 2) |
| C-109 | Wok Kaki round end: one 52–64 ms TV frame as the round finishes (PERF-001 no frame over 50 ms) | PERF-001 | C-108 | — | merged (round-end frame 52–64 → 47 ms) |
| C-110 | Wok Kaki round end: results layer prepared in the last 3 s and promoted in place, game screen disposed after the results paint (PERF-001 no frame over 50 ms) | PERF-001 | C-109 | — | merged (max frame 33 ms through teardown; two reviews, five slices) |

### Shared control and seat recovery · 2026-11-28

[Seat recovery](../slices/C-88-seat-recovery.md), [manual pause](../slices/C-91-manual-pause.md), [unattended QR](../slices/C-71-empty-room-qr.md) and [shared selection](../slices/C-118-shared-selection.md) implement D-570.

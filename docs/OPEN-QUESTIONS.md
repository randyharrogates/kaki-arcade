# Kaki Arcade — Open Questions

Things only Randy can decide, and assumptions Claude made that he has not confirmed. Claude
adds here instead of guessing. When answered, move the answer to `DECISIONS.md` and delete the
entry.

## Waiting on Randy

**OQ-001 · Names not checked.** Kaki Arcade, Tabao Rush, Peek Poker and Rabakz were not checked for **Answered 2026-11-20 (D-315): rename Tabao Rush and Peek Poker now; Claude brings checked shortlists. Kaki Arcade and Rabakz stay.**
trademarks or existing games of the same name. Check before public release (M8). Needed by: M8.
Decided 2026-11-18 (D-245): keep the names through v1. Still open: Randy's name check before M8.

**OQ-006 · Music source.** Randy wants effects and music in v1 (D-050). Effects are synthesised
in code. Music needs a source: tracks under a free licence with credit, or loops composed in
code. Claude will put two or three candidates per game to Randy to hear. Needed by: M6.
Closed 2026-11-18: D-236 — Tabao Rush loops composed in code; no music for Peek Poker or Rabakz without a requirement.

**OQ-028 · Network spike (S-01): needs Randy's real phones, and a ruling on PERF-010.** On one Mac **Answered 2026-11-20 (D-315): Randy runs the real-phone check this week.**
with emulated phones the network costs 1 to 4 ms and scripted input reaches the simulation in
17 to 31 ms at the 95th percentile with 8 phones, inside the 50 ms budget. But the one emulated
phone driven by real touch events measured **54 to 59 ms**, because the browser took up to 35 ms
to hand the touch to the page; whether real phones do that is unknown. (1) Randy runs
`spikes/s01-network/README.md` §2 with his iPhone and Android for about 10 minutes and sends the
host table. (2) If real phones are also over, Randy decides: start the PERF-010 clock when the
page receives the touch, or raise the figure, or accept a 120 Hz host step. (3) The HTTPS tunnel
(§3) and the relay run for PERF-011 (§4) are prepared, not run: both are his call. (4) A phone
held at 60 Hz measured about 22 MB an hour through a relay, against the 10 MB an hour assumed
behind the 800 GB limit in NET-004; the send policy for C-04 (on touch plus a 30 Hz tick) roughly
halves it. Needed by: C-04, S-04.
Decided 2026-11-18 (D-246): PERF-010 unchanged; 120 Hz host step if real phones are over; 60 Hz sends kept (D-058); 22 MB/h replaces the 10 MB/h estimate. Still open: Randy's real-phone run (§2); the tunnel and relay runs (§3, §4) on his go.

**OQ-029 · Tabao Rush: can dirty plates be thrown?** TR-009 says plates and finished dishes
cannot be thrown; the versus sabo in TR-058 has "dirty plates thrown across". Claude builds to
TR-009 for now (D-078 i) and will treat the sabo as plates arriving in the other kitchen by
the game's own action, not by a player's throw, unless Randy says otherwise. Needed by: T-14.
Closed 2026-11-18: D-225 — no; a centre-line sabo hatch sends the plate across.

**OQ-030 · Pairing server deploy: plan, cost and checklist.** Nothing is deployed. Before a
public deploy Randy must: approve the Workers Paid plan (the "1 million Durable Object requests
included" in `ARCHITECTURE.md` §6 is a Paid-plan figure and nothing caps spending: set a
billing alert); set the `ADMISSION_SECRET` secret; apply the limiter's binding and migration;
confirm logging, Logpush, Tail and trace sampling are off; approve the DNS route; and agree
the privacy page wording for the limiter (addresses are hashed with a rotating key and held in
memory only, D-081 e). The full checklist is in `docs/slices/C-03-rate-limits.md`. **Cost of the limiter (D-089):** up to
about US$60 a month in duration charges if all 16 limiter shards are kept alive all month
(steady traffic or a deliberate trickle of about 2,300 requests a day); nothing for a few game
nights. A two-minute hold instead of ten costs about US$12 a month and allows about 500
guesses an hour instead of 138. **Before any public deploy:** a staging deploy and probe on the
real edge (shard memory after 590 s idle; the address header for IPv4 and IPv6; the rate-limit
binding), which needs Randy's go. Also for the
shell: anyone with a room code can take all 8 seats; the host needs a kick that blocks
rejoining. Needed by: first deploy (M8).
Decided 2026-11-18 (D-247): recommendations and conditional privacy wording set; kick added as PLAT-011, built in C-23. Still open: Randy's go on plan and spend, secret, staging, DNS and deploy (M8).

**OQ-031 · What a host reload keeps mid-match.** PLAT-009 says "A running round is lost; the
room, players and scores so far are restored." Built today (D-086 a): the whole running match
is lost and the room returns to the lobby with everyone seated. For Peek Poker, where a match
is several rounds, "scores so far" could instead mean: lose only the current round and carry
on with the match totals. That needs a checkpoint and resume hook added to the game contract.
Recommendation: keep today's behaviour for v1 and revisit after the first real game night.
Needed by: M4 (Peek Poker playable).
Closed 2026-11-18: D-226 — keep today's behaviour; the match is lost.

**OQ-033 · A room the pairing server has dropped while a game is running. Closed: Randy confirmed the recommendation on 2026-11-17 (D-099).** After an
outage longer than the ten-minute idle limit, or at the twelve-hour limit, the pairing server
answers "gone". Today the host then ends the room and closes every phone link, although the
links still work. Recommendation (Claude and the reviewer): keep the game and its links,
stop accepting new joins, and offer a new room after the game. Built when the session
is wired to the host: C-10, C-15.

**OQ-032 · Tabao Rush tuning.** The spec leaves star thresholds and the order-rate curve
open (§7). Every number for orders, patience, points, tips, penalties, scaling and stars is
provisional (D-091), worked out by arithmetic, not by play. To settle once a round can be
played on a screen: whether patience and the warning feel right; whether orders at 8 cooks
flood; whether plates are the bottleneck (4 plates cap an 8-cook round near 34 to 46 dishes);
whether three stars is fair at every cook count. Needed by: T-16 (tuning).
Decided 2026-11-18 (D-248): baseline and acceptance lines set. Still open: playtests (T-16).

**OQ-036 · 2026-11-17 · Lower-detail benchmark needs a real workload (PERF-002).** An idle lobby
holds the display's cadence on any TV, so a lobby benchmark cannot tell a slow TV from a fast
one (C-13 review). Working rule (D-111): the benchmark measures dropped frames under an injected
workload; until the game renderer exists (T-07) there is no representative workload, so "auto"
stays on full detail and the setting can be changed by hand. Randy: is a short off-screen draw
of the busiest scene on the lobby acceptable (a second or two before the room code shows), or
should detail be chosen from the first seconds of the first round instead?
Closed 2026-11-18: D-228 — benchmark during Start preparation; threshold check on the real TV stays with PERF-002's manual run.

**OQ-037 · 2026-11-17 · DESIGN §4.4 wording for D-122.** Your D-122 lets face buttons shrink
below 110 px on phones narrower than 844 px (never under 89 px). `DESIGN.md` §4.4 still says
faces are "at least the 110 px"; only you edit that section. Suggested wording: "Face buttons
are at least 110 px on phones 844 px wide and wider; narrower phones scale them down with the
width, never below 89 px (D-122)." Needed by: K-04 merge (the code follows D-122 meanwhile).
Closed 2026-11-18: D-239 — wording applied.

**OQ-038 · 2026-11-18 · PERF-001 on this Mac's display (S-03a).** PERF-001 asks for a **Answered 2026-11-20 (D-315): Randy sets the display to 60 Hz and runs the real-phone check this week.**
95th-percentile frame time of at most 16.7 ms on the dev Mac in Chrome at 1080p. In the S-03a
stress runs every renderer, even with under 1 ms of work per frame, measured p95 18.6 to 18.7 ms,
because the browser's animation callbacks here run at 59.9 Hz with jitter on a panel macOS reports
at 75 Hz. So the first real PERF-001 round (T-07) will probably fail on timing jitter, not on our
work. Options: (a) measure frame time as the work per frame plus dropped refreshes, not the raw
callback interval; (b) set the Mac to a 60 Hz mode for measured runs; (c) keep the wording and
accept a fail until run on the TV. Recommended: (a) with (b) for the runs. Only you change the
budget wording. Needed by: T-07.
Decided 2026-11-18 (D-249): (b), 60 Hz mode as reported by the system; harness refuses other modes. Still open: setting the Mac to 60 Hz; Randy decides only if a 60 Hz run still fails on jitter.

**OQ-041 · A keyboard or pad player cannot play games with private phone views (raised 2026-11-18 at C-12's merge).**
CTRL-009's extra player sits at the TV, so it has no private screen: in Peek Poker it cannot pick
secretly, and in Rabakz its answers would be seen. Options: allow the local seat only in games
without private views (Tabao Rush), or show its private view on the TV and accept that others can
see it. Built today: the seat joins, but those games do not give it a private view. Needed by: M6.
Closed 2026-11-18: D-230 — local seat plays Tabao Rush only; watches the others.

**OQ-042 · A leader on the TV keyboard or game pad cannot change a game's settings (raised 2026-11-18 at R-04's merge).**
When the leader is CTRL-009's local seat, the start screen accepts only Enter (start with the
defaults or the kept values), Esc and T; nothing moves between or changes settings. Options: arrow
keys and the d-pad move through the settings and change them on the TV, or the leader role always
goes to a phone player when one is present. Built today: start with defaults or kept values.
Needed by: M6.
Closed 2026-11-18: D-231 — a phone leads whenever one is seated.

**OQ-053 · PLAT-006 wording after C-27.** PLAT-006 says the TV seat leads "only while no phone is seated". Since C-27 (D-282) a disconnected (held) phone no longer blocks the TV seat from leading, so the host is never stuck (PLAT-024). Proposed wording: "…while no phone is connected". Only Randy edits the PRD. Needed by: M8 review. **Answered 2026-11-20 (D-315): PLAT-006 now reads "while no phone is connected".**

**OQ-054 · TV lobby status text beside Remove (C-23).** To fit Remove on an occupied seat card, its status line ("Good", "Away") drops from 34 px to 21 px, and Remove and its confirmation ("Remove ⟨name⟩?", Remove, Cancel) are 21 px; empty seats and the TV seat keep 34 px "Scan to join". This changes an approved board, so it goes to Randy as a built comparison with the C-23 stills before v1 closes. Needed by: M8 review. **Answered 2026-11-20 (D-315): accepted for now; a built comparison comes to Randy before v1 closes.**

**OQ-055 · Tabao Rush: plates baked into the level backgrounds (TR-050, TR-030; A-06, T-17).** A-05's static bodies for the dish rack, plating station and return counter include plates, so A-06 bakes them into each background. The rules count plates: a rack can be empty and dirty plates come back to the return counter, but the baked plates always show, so the TV could show plates the team does not have. Claude proposes that A-05 adds plate-free variants of those three bodies for baking, that levels.py bakes those, and that T-17 draws the plates the rules hold as sprites. The other choice is that T-17 covers the baked plates when the count is low, which costs extra sprites and looks wrong. Related: a baked wall or south counter cannot hide a live sprite behind it (in zi char the south-west wall covers part of the fourth west rack), so T-17 should check that cooks standing behind a south counter look right. Waiting on Randy; T-17 is blocked on the answer before it closes. **Answered 2026-11-20 (D-315): bake plate-free variants of the three stations and draw the plates the rules hold as sprites.**

**OQ-076 · The chosen lettering never ships (2026-11-24).** DESIGN §4.2 sets DM Serif Display for
headings, DM Sans for text and JetBrains Mono for codes, and packages/ui/src/type.ts planned to
self-host them as woff2 (Latin subset, about 120 KB; D-188 "re-measured when fonts ship"). No
`@font-face` exists, so every screen draws in device fallback fonts. Found by the K-17 review.
DM Sans (variable TTF) and JetBrains Mono are already on this Mac under the SIL Open Font
License; DM Serif Display is not, and must be downloaded (Google Fonts' OFL repository,
DMSerifDisplay-Regular.ttf, about 75 KB), along with fontTools to subset to woff2. Downloads
need Randy's yes. Claude's recommendation: yes — ship all three in one issue, then one sweep of
the screens they reflow. Needed by: v1.

**OQ-078 · 2026-11-25 · Rabakz: a player "report this question" control (raised from the fact-graph plan §3; RZ-029; renumbered from a duplicate OQ-077 at the 2026-11-26 merge).** The fact graph lets one wrong question be pulled from its fact, but nothing lets a player flag a question during a match. A control on the phone or TV would change both screens, so it needs the design gate and the phone-as-controller rule (D-355). Waiting on: whether you want it in v1. It is not part of R-24 to R-30.

## Assumptions Claude is working to (say if wrong)

Confirmed 2026-11-18: D-244.

- "Correct movement" means proper walk and action animation in 8 directions with no foot
  sliding (ART-PIPELINE §4), not physics simulation.
- "Strictly no lag" is met by the numeric budgets in `PERFORMANCE.md`; these are targets until
  the M2 spike measures them.
- Bots are for Tabao Rush only. Peek Poker and Rabakz with 1 player are score attacks.
- Eight phones are tested by emulation until Randy's UAT session; he has an iPhone and an
  Android phone and up to 3 players for now, so input delay over real Wi-Fi is not signed off
  before that session.
- Players are in the same room in v1; a phone on mobile data may still join through the relay.

**OQ-034 · Where the performance budgets are enforced, and a simulation budget.** CLAUDE.md
rule 6 and `PERFORMANCE.md` say `pnpm verify` fails when a budget is exceeded. The frame-time
and input-delay budgets need a real browser, a visible window and minutes of running, so the
performance harness (F-08) keeps them in `pnpm perf`, with only a short smoke in verify.
Decided by Claude under D-057 as D-100 (verify keeps the size budgets and the smoke; `pnpm
perf` is a gate before a slice with a game screen closes); Randy may overrule. Still his to
set, not decided: (a) a simulation budget (Codex proposes 95th percentile at most 1.67 ms and
99th at most 3.34 ms per step at eight players; measured today about 0.005 ms, so it would
catch only gross regressions); (b) a game-only allocation guard for Tabao Rush (about 19 KB
per step measured, about 1.1 MB a second); (c) whether frame time is accepted on a production
build or the dev build (the timing hooks exist only in development builds, so a production
run can assess frames but not input delay); (d) which display rate is the reference for
PERF-001: the dev Mac's main display runs at 75 Hz, where a frame is 13.3 ms, not 16.7 ms;
(e) PERF-001 says Chrome and the harness runs Playwright's Chromium: accept that, or run real
Chrome. Needed by: T-07, the first game screen.
Closed 2026-11-18: D-227 — PERF-040 added (1.67 / 3.34 ms); no allocation budget; production build for frames; 60 Hz; Chrome at milestones.

**OQ-035 · Rabakz: does the TV show that someone has answered correctly before the reveal?**
RZ-005 says the big screen shows "who has answered". A correct answer ends the question within
0.25 s (RZ-006), and showing "Answered" for it names the winner before the reveal. Decided by
Claude under D-057 as D-101 (d): a correct answerer's seat keeps reading "Thinking" until the
reveal; only a wrong answer changes a seat, to "Locked out". This reads RZ-005 narrowly; only
Randy changes the game spec, so its wording is left as it is until he confirms or overrules.
Needed by: R-03 (built this way), R-04 (the phone's own feedback).
Closed 2026-11-18: D-238 — D-101(d) confirmed; RZ-005 reworded.

**OQ-039 · Rabakz setup wording in the game spec (raised 2026-11-18 by R-04's review).**
`docs/games/rabakz.md` §3 lists "Setup (leader only) | D-pad and cross … 'The leader is setting
up'", but D-157 (the decided board) has the leader tap settings on the phone and watchers read
"⟨leader⟩ is setting up". Built as D-157. Only Randy changes the spec: update §3 to match D-157, or
say if the D-pad form was meant. Needed by: M6.
Closed 2026-11-18: D-240 — §3 updated to D-157.

**OQ-040 · A TV nobody has touched plays no sound (raised 2026-11-18 by R-07's review).**
Browsers only start audio after a click or key press on that page. If the room is created and the
whole game is run from phones, the TV may never get one, and RZ-033's sounds (and later Tabao
Rush's) stay silent. A game pad does not count either: browsers do not treat game-pad input as a
gesture, so a TV played only by a pad (C-12) also stays silent. Options: a one-line "Press any key for sound" note on the TV (a visible change,
so it would go to Randy as an artifact), or accept silence until someone touches the TV. Needed by:
M6.
Closed 2026-11-18: D-229 — unlock on "Host a game"; lobby hint while blocked.

**OQ-043 · Peek Poker reveal: seat markers when many players pick one card (raised 2026-11-18 by P-06's review).** When five or more players pick the same card, the two-row marker block covers the lower half of its face; the rank and corner suit stay readable (P-06 round5-p8/22, P-04 round5/15). Keep it, or choose an alternative: markers in a strip outside the card, smaller pips, or a count badge? Options to be shown as rendered boards with their performance cost.
Closed 2026-11-18: D-241 — keep the two-row block.


**OQ-044 · Where do "scores so far" show after a host reload? (raised 2026-11-18 by C-15's review).** PLAT-009 restores them, but no screen shows cumulative scores, and they currently add up across different games. Options: a running total on the lobby seat cards, a per-game total on the results screen, or per-game storage only. Needed by M3 close.
Closed 2026-11-18: D-226 — per-game storage only; no new screen in v1.

**OQ-045 · How is the adapted Rabakz bank "offered under the same licence"? (raised 2026-11-18 by X-03's review).** Credits says our adapted questions "are shared under the same licence (CC BY‑SA 4.0)", and RZ-021 requires the offer, but no separate download exists. Assumption until Randy answers: the questions shipped in the game bundle are the shared copy, and no separate download is needed in v1.
Closed 2026-11-18: D-232 — Credits links to the shipped bank files.

**OQ-046 · Transfer budget for round assets of games other than Tabao Rush (raised 2026-11-18 by P-08's review).** PERF-023 names only "One Tabao Rush level", but the asset pipeline applies the same 8 MB per round to every game (Peek Poker is 915,460 B full and 235,742 B half), and D-193 relies on that to keep round atlases out of the shell budget. Should PERF-023 read "one round of any game, all assets", or should Peek Poker and Rabakz get their own budgets? Assumption until Randy answers: the 8 MB / 256 MB round budgets apply to every game.
Closed 2026-11-18: D-242 — every game's round.

**OQ-047 · Rabakz podium when every player ties, or a tie spills past the podium (raised 2026-11-18 by R-06's review).** With one occupied place the step stretches across the TV with only "=1" in serif (R-06 `round6/40` at two players; R-05 `round11/1920-podium-ties-4` at four, where two tied players also appear below as "=1" rows). Keep it, or choose one of: a step capped at 1 : 1.618 width; "Tied for first" copy; every tied player on the step; no step surface when everyone ties. Options to be shown as rendered boards with their performance cost.
Closed 2026-11-18: D-233 — tied players on the step; "Tied for first" when all tie.

**OQ-048 · Which team does a phone joining a running team match get? (raised 2026-11-18 by C-17's review).** RZ-014 says a mid-match joiner enters at the next question with 0, but PLAT-025 balances teams only before the game, and D-079(f) keeps a joiner out of the game until the room gives them a team. Options: put them automatically on the smaller team (a tie goes to the team behind on points); let the phone choose Red or Blue before the next question; or hold them until the match ends. Assumption until Randy answers: hold them on "Waiting for the lobby" (D-202).
Closed 2026-11-18: D-234 — smaller team, then team behind, then Red.

**OQ-049 · TV setup feedback band and two-line player tiles (raised 2026-11-18 by A-09).** (1) The TV's Rabakz setup feedback moved from under the settings rows to a band at the foot of the start card (D-200), so "Who's in" never jumps. To show: rendered stills with a refusal showing, side by side: the reserve kept (the strip drops on entry), the reserve hidden (the strip snaps on refusal) and the band (A-09 uat-r16/63); the first two must be rendered. (2) TV player tiles cut long names to one line ("WWWW…" for a 12-character wide name, uat-r16/74) with "Seat held" on a second line. Assumption until Randy answers: the band and the two-line tile.
Closed 2026-11-18: D-243 — band and two-line tiles kept.

**OQ-050 · Rabakz phone: departures from board 4, and the title pulse (raised 2026-11-18 by R-02's review).** The built phone differs from board 4 in five ways: Locked out shows a pill and a note instead of a veil over the answers; the reveal says "Right" at 34 px instead of "Correct" with +150 at 89 px; the header says "Connected" with the Menu chip instead of "Question 7 of 10"; Skip is a play-area target instead of "Skip question" in the header, which cannot meet the 89 × 68 floor; and at 667 the status title drops a size for "Locked out" but not for "Locked in", because the strip is split into equal thirds (uat-r21-p2 09 vs 21). The kit also pulses every new status title, including Locked out, Wrong and Skipped, where DESIGN §3 and RZ-031 say the pulse confirms success. Keep the built versions or restore board 4, and pulse only on Right? To be shown as rendered options side by side, each with its performance cost. Assumption until Randy answers: the built versions.
Closed 2026-11-18: D-235 — built versions kept; pulse on success only; one title size per strip.

**OQ-051 · Do Safari and iPhone phones connect, and what covers Firefox? (raised 2026-11-18 by X-05's review).** Playwright WebKit 27.2 on macOS gathers no ICE candidates with the local pairing grant and never opens a data channel, so no automated run here can seat a WebKit phone or drive a WebKit TV past the lobby (D-212). Real Safari normally offers mDNS host candidates, and the production relay grant may add relay candidates, but neither has been seen. Also unseen is what a phone shows if a connection never opens: in WebKit it stayed on "Joining the room… Connecting to the host." for the whole 15 s step, which matters for REL-006 ("not a broken page"). Needed: a real iPhone in Safari, and a Mac in Safari as the TV, on the LAN and through the relay (K-07, X-09). Firefox has no runner option, so its REL-006 message is unseen; Randy to decide whether Firefox gets a runner option or a manual check at X-09. Assumption until then: Safari is supported per REL-004, but unproven.
Decided 2026-11-18 (D-250): Firefox by hand at X-09; 15 s "could not connect" state (K-11). Still open: real iPhone and Safari runs (K-07, X-09).

**OQ-052 · Peek Poker reveal: order of tied hands (raised 2026-11-18 by P-07's review).** Hands of equal strength were listed by seat, so the +3 speed winner could sit below a +1 player (P-07 round3-p8/55). Closed 2026-11-18: D-223 — by points, then lock-in time; seat last.

**OQ-056 · Phone Results: should Play again and Continue keep the cross shape? (raised 2026-11-20 by R-19's review; PLAT-022, CTRL-005).** On the platform Results screen the leader's Play again carries the red cross, the platform's "confirm" shape from the game picker. D-222 made Rabakz's own Continue words only. Recommendation: keep the cross on platform controls for one shape language across games, and change it only if Randy prefers words-only buttons there too; a board with both would go to Randy as an artifact before any change. Seen in R-19 round7 15 and 32. **Answered 2026-11-20 (D-315): keep the cross on platform buttons.**

**OQ-057 · Wok Kaki: the TV does not draw the baked level background yet (raised 2026-11-20 by T-17's review; TR-051, PERF-024).** Level 1 is the real round and its baked Blender background is loaded and counted, but the TV still draws T-07's generated placeholder kitchen. Plan (D-323): a Wok Kaki issue draws the baked background under the cooks, after Randy's go-ahead for the remaining Wok Kaki work. Also: the golden variant looks almost the same as terrazzo.
Closed 2026-11-20: T-20 merged; the TV draws the baked background (margin and rack plates follow in OQ-060, OQ-061).

**OQ-058 · TV sound stays off when nobody touches the TV (raised 2026-11-20 by Randy's play session; PLAT-036, PP-034, RZ-035).** Browsers keep the TV page silent until a click or key press on that page; phone taps cannot unlock it. The lobby hint says so, but it disappears once a game starts, so a phones-only room plays in silence. A headless probe confirmed music starts after one TV click. Options to put to Randy as built variants: keep a "click for sound" reminder on game screens until sound runs; a one-time TV prompt before the first Start; both.

**OQ-059 · Level 1 twist (raised 2026-11-20 by T-11; TR-050, D-330).** Level 1 now has a lunch-rush twist (faster orders in the last 60 s) so that every level has one without changing its baked layout. Alternatives: a visible spatial twist (a wet patch drawn over the bake), or ruling level 1 the twist-free introduction (a PRD change, Randy only).

**OQ-060 · Wok Kaki: the baked dish racks and plate station show a plate that never goes away (raised 2026-11-20 by T-20's review; TR-051, ART-PIPELINE).** The level 1 bake paints a white plate on every dish rack and on the Plate station, so an emptied rack still looks full, and the real plate items read as thin outlines over the baked one. ART-PIPELINE says carried or consumable item bodies stay out of the bake. Plan: re-bake level 1 with empty racks and an empty plate station in the asset lane (A-06 fix, with A-06b). Until then the batch UAT must show an emptied rack.

**OQ-061 · Wok Kaki: the margin around the baked kitchen is flat grey (raised 2026-11-20 by T-20's review; DESIGN §2, §6).** The bake fills the whole 1920 × 1080 TV, so the console dot backdrop that framed T-17's kitchen is hidden and the margin has no treatment (luminance stddev 1.2–2.7). Options to put to Randy as a rendered board: trim the bake to the kitchen so the console backdrop shows; a margin treatment baked in; a golden-ratio variant. Assumption until Randy answers: trim the bake (D-331). Board: https://claude.ai/artifact/9u9W3MCx73Nhy7j6hGFsb3 **Closed by the integrator's recommendation under D-345 (D-346).**

**OQ-062 · Wok Kaki team size: the leader's control, and does it survive Play again? (raised 2026-11-20 by T-12's review; TR-053).** The leader picks the team size with one header pill on the phone, "Team: N → N+1", which counts up and wraps from 8 back to the number of phones; going down means cycling through 8, other phones do not show the size (the TV picker heading does), and on the TV keyboard K or pad button 8 also cycles it. Play again may reset it (T-12 round 2 reports whether the game can carry it). Options to put to Randy as built variants: keep the pill; a − / + pair; the size shown on every phone. Assumption until Randy answers: the pill as built. **Closed by the integrator's recommendation under D-345 (D-346).**

**OQ-063 · Wok Kaki twists for levels 2 to 8 (raised 2026-11-20 by T-11's review; TR-050).** TR-050's examples are spatial (split kitchen, moving trolley, rain-slick floor, shared single wok). D-334 picks lunch rush (levels 1–2), a pass-counter divider (3, 5, 7) and a moving trolley (4, 6, 8); a split kitchen waits on T-14's per-kitchen floors, a rain-slick floor would add momentum (DESIGN §3), and a single shared wok changes nothing with today's recipes. Randy to confirm or swap; the trolley's look goes to Randy as a board before its final art. As built (T-11 round 2): the trolley borrows the plating-counter body, so on levels 6 and 8 only its plaque tells it from a third plating counter; and the pass counters have gaps, so they invite a hand-over without forcing one (a forced hand-over needs split kitchens, T-14). Trolley look board (2026-11-21): https://claude.ai/artifact/WPwiMMRzozmVdp8GrNjLNa — A hawker push-cart, B dim-sum trolley, C kopitiam drinks cart, D golden-ratio push-cart (length : height φ : 1, shelf gaps φ : 1); about 154 KB decoded at full detail each. Integrator recommends C (the awning and cup tray read as moving stock, unlike any counter). Waiting on Randy. **Closed by the integrator's recommendation under D-345 (D-346).**

**OQ-064 · Phone motion needs HTTPS (raised 2026-11-21 by K-06's review; CTRL-007, K-07).** Browsers give tilt and shake only to secure pages, so on the plain-HTTP LAN dev stack every motion part shows "off" and falls back to its button. Randy's real-phone check (K-07) must use an HTTPS address (the production deploy, or a local certificate). PERF-022 headroom: superseded by D-338/D-339 (F-07 measures the landing-to-lobby shell, about 835 KB of 1.5 MB).

**OQ-065 · Wok Kaki sound effects: which set? (raised 2026-11-21 for T-15; TR-063).** Three playable synthesised sets, each covering 25 kitchen events with a busy-kitchen audition: A Kitchen percussion, B Soft synth, C Golden ratio (φ frequency steps, 55/89 ms gaps). About 1.2 KB of code each, no audio files. Board: https://claude.ai/artifact/1Zf6twc3EArNaTAVSMNaCj. T-15 builds the chosen set; the integrator recommends A (cues stay distinct when eight cooks are busy). Waiting on Randy. **Closed by the integrator's recommendation under D-345 (D-346).**

**OQ-066 · Wok Kaki: how much faster should a wok shake finish a dish? (raised 2026-11-21 by T-08b's review; TR-020, CTRL-007).** The rule says a shake "finishes a wok dish faster" and Circle always works instead. As built, one shake equals one Circle tap: a wok cooks at double rate on any step it is worked, a shake counts for one step, and the kit accepts at most one shake per 500 ms, so constant shaking is about 3% faster and weaker than holding Circle. Options for Randy (T-16 tuning): leave it as a gesture equal to a tap; or let one shake count as a fixed toss (for example 0.5 s of working the wok) so shaking is a real alternative to holding Circle. Assumption until Randy answers: equal to a tap. **Closed by the integrator's recommendation under D-345 (D-346).**

**OQ-067 · Wok Kaki: stars for teams of 4 and 8 (raised by T-12b, logged 2026-11-21; TR-006). Closed by D-366.** Level-1 bot runs give teams of 2 two stars on every seed, but teams of 8 earn one star (scores and stars by seed 808 / 809 / 810: team 2 819/2, 793/2, 788/2; team 4 1558/2, 1536/2, 1421/2; team 8 1694/1, 1705/1, 1462/1). TR-006 asks that 1 and 8 players face a fair challenge. The separate stars assertion in `bots.test.ts` is `it.fails` until T-16 retunes the per-team-size star thresholds; mean-dish growth stays strict. Decided under rule 10 (D-366); Randy may overrule.

**OQ-068 · Wok Kaki level select: which layout? (raised 2026-11-21 for T-13; TR-054, DATA-002).** No board covered this screen, so it waits on Randy's pick (CLAUDE.md rule 5). Four built options, each a 1920 × 1080 TV screen beside the leader's phone (floating stick, Circle to choose, Cross to go back; no new controls), with saved stars per level and every level selectable (no locks; TR-054 asks only for stars): A Grid of cards (4 × 2), B Venue rows, C One big preview with a strip, D Golden ratio (preview : list 1.618 : 1, media 1.618 : 1). Thumbnails are cropped from the real level bakes; per option, 8 thumbnails cost 1.8–25.9 MB decoded at full detail (PERF-024, 256 MB) and 42–283 KB transferred, loaded with the game (PERF-023). Board: https://claude.ai/artifact/R7zBKY1ayKfzfgU6raSqjY. The integrator recommends A: every level's stars are readable at TV distance at once, which is what TR-054 is for, at the lowest cost after B. **Closed: Randy chose A (D-343).**

**OQ-069 · Wok Kaki: mid-round joiners in versus (raised 2026-11-21 at the T-14a merge, D-358; TR-056).** `docs/games/tabao-rush.md` says players who join mid-round "watch and share the team score". As built (D-358) that holds in co-op; in versus a watcher scores 0, as the platform contract requires for competitive games. Randy: please add "in co-op" to that line, or overrule D-358. Nothing waits on this.

**OQ-070 · Wok Kaki: where the cook is picked (raised 2026-11-21 at the C-37a review, D-362; TR-064).** `docs/games/tabao-rush.md` TR-064 says each player picks a cook "on their phone". Your D-355 rule (selection on the TV, phone as controller) moves that choice to the TV: each phone steers its own cursor over the TV's cook cards with the stick and takes one with Circle. Randy: please change "on their phone" to "with their phone on the TV" in TR-064, or overrule D-362. Nothing waits on this.

**OQ-071 · Wok Kaki: star crew factors (raised 2026-11-21 at T-16; TR-006, OQ-032, OQ-067).** `docs/games/tabao-rush.md` ("Orders and scoring") fixes the crew factors at 1, 1.74, 2.41, 3.03, 3.62, 4.19, 4.74, 5.28 and sets star thresholds to the level's solo base times that factor. Bot runs give teams of 2 and 4 two stars on level 1, but teams of 8 only one (OQ-067), so the same factor cannot give every crew size the same stars. The fix needs a change to that section, which only you make (CLAUDE.md rule 1). T-16 keeps the formula as written, measures every level at 1, 2, 4 and 8 cooks, and proposes a star-factor table (separate from the order-rate factor, or a new single table) in `docs/slices/T-16-tuning.md`. Waiting on you: accept the proposed table into the game doc, or keep the current one. Until then the `it.fails` stars assertion in `bots.test.ts` stays.

**OQ-072 · Ali Bomb: team play at 5–8 players (raised 2026-11-22 at the X-08 soak; PLAT-025, D-349).** `docs/PRD.md` PLAT-025 (your D-349) says Ali Bomb uses two teams, and D-349 says 5–8 players always play in teams. But `docs/games/peek-poker.md` has no team rules (how a team's hand or score is formed, who picks for a team, what the TV shows), and Ali Bomb ships declaring no team play, so at 8 players it starts free-for-all with no team screen. Only you change `docs/games/*.md`. Until you add Ali Bomb team rules, Ali Bomb stays free-for-all at every count (D-389). Options for you: (a) add team rules to `docs/games/peek-poker.md` (e.g. team score = sum of members' hands, each member still picks privately); (b) drop Ali Bomb from PLAT-025's team games.

**OQ-073 · Play test: a backgrounded TV tab (raised 2026-11-22 at X-12, D-443; RZ-005, PLAT-030).** UAT cannot make the TV page genuinely hidden (Playwright keeps pages visible and switches off background throttling), so X-12 simulates the hidden state. Please check once on a real TV browser: during a Rabakz question, switch the TV to another tab for about eight seconds and back; the question clock, the reveal and the scores should carry on correctly. Unconfirmed until then.


**OQ-074 · PERF-001 on this Mac: display rate and timer resolution (raised 2026-11-23 at the final perf runs; PERF-001, D-249, D-277).** The production Chrome run of the whole Ali Bomb match (8 phones; `uat/evidence/peek-poker-console/perf-8-final2-1123/`) recorded 13,649 frames: median 16 ms, p95 17 ms, p99 19 ms, max 35 ms, none over 50 ms. PERF-001 is reported "not assessed" because macOS does not report a fixed refresh rate for the built-in Retina display (system_profiler lists no Hz), and D-249/D-277 assess PERF-001 only when every online display reports 59.94–60.06 Hz. Two things need you: (1) for an assessed run, set the display to a fixed 60 Hz (System Settings → Displays → Refresh rate) or connect a 1080p 60 Hz display — I must not change system settings; (2) Chrome's frame clock here ticks in whole milliseconds (clockTickMs 1), so a true 16.67 ms frame reads as 16 or 17 and a p95 of 17 may be rounding rather than a slow frame. The budget and its assessment in docs/PERFORMANCE.md are yours: say whether a p95 at the next whole millisecond above 16.7 counts as within budget at 1 ms resolution, or whether the harness should measure frames another way. Until then PERF-001 stays open. Update after C-108 (same conditions, `uat/evidence/tabao-rush-console/perf-8-final3-1123/`): the 13,124 Wok Kaki frames read 14 ms ×683, 15 ×3148, 16 ×5320, 17 ×3127, 18 ×691 — symmetric about 16.67 ms, the signature of 60 Hz vsync read through a 1 ms clock (a late tick on one frame is an early tick on the next), so p95 18 is measurement jitter, not slow frames; only 2 frames exceed 20 ms. The one real over-50 ms frame (52 ms at 209.7 s, the round end) is C-109.
Update 09:43 (2026-11-23): from about 09:00 the Mac drives two external displays (LG FULL HD 1920×1080 as main, Samsung S27H85x 1440×2560), the main display reports 60 Hz, and PERF-001 is now assessed. Both games fail on p95 alone; no frame is over 50 ms. Ali Bomb on main: p95 18 ms, max 30 ms, `uat/evidence/peek-poker-console/perf-8-control-1123/` (frames ≥19 ms: 189 of 13,627, against 75 before the display change). Wok Kaki on main: p95 20 ms (`tabao-rush-console/perf-8-final5-1123`, the same code as `perf-8-final4-1123` four minutes earlier, which had 163 frames ≥19 ms and now has about 1,900, spread evenly over the round), and on the C-110 branch max 43 ms. The budget is Randy's: whether PERF-001 is judged on this display set-up, and how a 1 ms frame clock is read against 16.7 ms, are still his calls. Meanwhile C-110 round 2 keeps working on Wok Kaki's real costs.
C-110 merged (10:55): Wok Kaki on the same display set-up, capture running through the deferred teardown — 13,202 frames, median 16 ms, p95 17 ms, p99 18 ms, max 33 ms, none over 50 ms (`uat/evidence/tabao-rush-console/perf-8-c110r3b-1123/`). Both games now fail PERF-001 only on p95 (17 and 18 ms against 16.7 ms), which rests on how the 1 ms frame clock is read: Randy's call.

**OQ-075 · 2026-11-23 · Rabakz fact graph: approve the requirement wording (rule 1).** Randy asked (via his Jarvis session, 2026-11-23) for the plan in `docs/plans/rabakz-fact-graph.md`: questions added incrementally with AI, no repeats, no wrong answers. Its §3 proposes three new MUST rows for `docs/games/rabakz.md` §2, using the free IDs RZ-027 (every in-house question tests a sourced fact record), RZ-028 (no two questions test the same fact or its reverse; new questions are compared by meaning with the whole bank, OTDB included) and RZ-029 (AI-written questions enter only after independent checks by a different model). Waiting on: Randy's yes or his edit of that wording. Nothing in the plan's issues R-24 to R-31 (free IDs) starts before then. The plan also adds one dependency (`@huggingface/transformers`, local embeddings, no cost), to be logged in DECISIONS.md with the build. A player "report this question" control is out of scope here; it would need the design gate and D-355. **Closed 2026-11-24 (D-525):** Randy approved RZ-027 to RZ-029 as written, then amended RZ-027 to questions added after 2026-11-23, and added RZ-036 (no base question is removed).

**OQ-077 · 2026-11-25 · Wok Kaki: may a cook leave its stick line just before bumping another? (TR-022, DESIGN §3, D-498; renumbered from a duplicate OQ-076).** To keep eight cooks from jamming in a corridor (TR-022), a cook held by a player may leave its stick line just before contact in three ways:
1. a small lane bias (at most 0.14 of a step) when an oncoming or standing cook is about to meet it;
2. its contact side-step starting up to about 0.16 tiles early when it is closing on a slower, oncoming or blocked cook;
3. one sideways give-way step when a crossing or oncoming cook is on a collision course close by.

None ever moves a cook against its stick or faster than walking, and a cook walking behind a team-mate at the same speed is untouched. Measured with all three: corridor 81/81. Earlier rounds that removed or narrowed them deadlocked the corridor (57/81, 80/81).

A strict reading of DESIGN §3 ("a cook's position follows the stick directly every simulation step") may forbid any step before contact. Decided under rule 10 to allow them (D-498, T-39 round 12). Randy: confirm, or say that DESIGN §3 wins and the TR-022 corridor floor should be revisited.

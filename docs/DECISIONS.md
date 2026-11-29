# Kaki Arcade — Decision Log

Append-only. Newest at the bottom. A decision that changes a requirement is made by Randy;
Claude records it here and then edits the affected doc.

Format: **D-NNN · date · who decided** — decision. *Why.* Affects.

---

**D-001 · 2026-11-15 · Randy** — Build a browser games platform where phones are the
controllers and one big screen shows the game. *Family and party play on the TV with no
installs.* Affects: whole PRD.

**D-002 · 2026-11-15 · Randy** — Public release, not family-only. Affects: REL, DATA, NET-004,
PLAT-005.

**D-003 · 2026-11-15 · Randy** — Up to 8 players. Affects: NN-2, PLAT-003, performance budgets.

**D-004 · 2026-11-15 · Randy** — Remote players are wanted; ship them in phase 2 as
single-device players, but design for them from the start. Affects: NET-007, PLAT-032,
ARCHITECTURE §3.

**D-005 · 2026-11-15 · Randy** — The host browser runs the simulation; phones connect by
WebRTC through a small pairing server we own (not AirConsole, not a server-run game). *Near-zero
running cost for a public game, lowest delay in the room, no third-party platform or
subscription.* Trade-off accepted: a round is lost if the host tab closes. Affects: NET-001 to
003, PLAT-009.

**D-006 · 2026-11-15 · Randy** — The phone mimics a console controller built from a standard
kit, so future games can be added. Each game declares the parts it uses. Affects: CTRL-001 to
003.

**D-007 · 2026-11-15 · Randy** — v1 is a platform with a game picker and two games: an original
hawker-centre co-op cooking game and a memory poker game. Affects: PLAT-020, PLAT-033, both
game specs.

**D-008 · 2026-11-15 · Randy** — Hawker game modes at launch: co-op for 1 to 8, team versus,
solo with bots. Launch size 8 co-op levels, 3 versus arenas, 7 dishes ("slightly more" than
the 6 / 2 / 5 first proposed). Affects: TR-040, TR-050 to 053.

**D-009 · 2026-11-15 · Randy** — Memory poker rules: 4 × 4 grid shown for 20 seconds then
hidden; 3 shared face-up cards; each player secretly picks 2 from memory; best five-card hand
wins; two players may pick the same card; a match is several rounds of rising difficulty with
scores added up. Affects: PP-001 to 011. *The exact difficulty ramp and point values are
Claude's proposal, see OQ-002 and OQ-003.*

**D-010 · 2026-11-15 · Randy** — Art route D: Blender, pre-rendered. Must look finished, with
correct character movement, and must not cause lag. *Chosen after comparing four finishes on
the art samples board.* Affects: NN-4, ART-PIPELINE, PERFORMANCE §2.

**D-011 · 2026-11-15 · Claude, following D-010** — Blender output is pre-rendered sprites and
baked backgrounds, not live 3D in the browser. *Live 3D is the likeliest cause of stutter on a
TV-class chip; flat sprites are the cheapest thing to draw.* Affects: ARCHITECTURE §4,
ART-PIPELINE §3. To be confirmed by the M2 spike.

**D-012 · 2026-11-15 · Randy** — Randy's design rules (golden ratio, motion, no flat
backgrounds) are binding and are written into the repo rules. They apply to gameplay as well
as the interface. Affects: NN-5, DESIGN §1 to §3, TR-062, PP-031.

**D-013 · 2026-11-15 · Randy** — Design and art direction are decided at the start from
artifact option boards he chooses from. Affects: NN-6, DESIGN §5, ROADMAP M1.

**D-014 · 2026-11-15 · Randy** — Relay on. The pairing server stops issuing relay access at
800 GB a month to stay inside Cloudflare's free 1,000 GB. *Prices checked the same day: first
1,000 GB free then US$0.05/GB; Randy is on the US$5/month Workers plan.* Affects: NET-003,
NET-004, REL-001.

**D-015 · 2026-11-15 · Randy** — No accounts in v1; nickname only; scores on the host device;
anonymous error counts only. Affects: DATA-001 to 004.

**D-016 · 2026-11-15 · Randy** — Names: platform **Kaki Arcade**, hawker game **Tabao Rush**,
memory game **Peek Poker**. *Trademark and domain availability not checked, see OQ-001.*

**D-017 · 2026-11-15 · Randy** — English only in v1. Hosted on a subdomain of `leeseidon.com`.
Supported devices: current Chrome, Edge and Safari on the big screen; phones from about the
last four years; nothing older needed. Affects: REL-001, REL-004.

**D-018 · 2026-11-15 · Randy** — Built entirely by Claude. Codex only for image generation or
for something Claude cannot do. *This overrides Randy's usual Claude-plans, Codex-implements
split, for this repo only.* Affects: NN-9, AGENTS.md.

**D-019 · 2026-11-15 · Randy** — Work runs as a continuous loop of code, verify, test (UAT with
screenshots), review, code, with implementation strictly tracked against the PRD in local repo
docs. Affects: NN-7, NN-8, WORKFLOW, TRACEABILITY.

**D-020 · 2026-11-15 · Claude** — Repository at `~/projects/personal/web-apps/kaki-arcade`,
private on GitHub under `randyharrogates` (Randy chose location and visibility). pnpm
workspace, TypeScript. Renderer PixiJS and shell Preact are provisional pending the M2 spike.
Affects: ARCHITECTURE §2, §4.

**D-021 · 2026-11-15 · Claude** — Peek Poker is built before Tabao Rush. *It is small, uses
private phone screens, and proves the game interface cheaply.* Affects: ROADMAP. Randy can
reverse this at the M3 demo.

**D-022 · 2026-11-16 · Randy** — Every design or graphics choice is put to him as an artifact
with real options, and each option states its performance cost (no lag is allowed). Written
into `CLAUDE.md` rule 5 and `DESIGN.md` §5. Affects: NN-6, all later boards.

**D-023 · 2026-11-16 · Randy** — Tabao Rush presentation: several different cook characters,
not one cook in eight colours (how many is choice C on board 1A); no customer characters,
orders are cards at a serving window; strictly no scrolling, every arena fits the screen,
including team versus. Affects: TR-060, TR-061, TR-001, TR-050, TR-052, PERFORMANCE §2 ("one
cook, eight colours"), ART-PIPELINE §2. *Doc edits pending, OQ-013.*

**D-024 · 2026-11-16 · Randy** — Audience is any age. Affects: difficulty tuning, tutorial,
text size.

**D-025 · 2026-11-16 · Randy** — Peek Poker: the proposed difficulty ramp (20, 16, 12, 10, 8
seconds; swaps from round 3) and hand points are confirmed, and the leader chooses 3, 5 or 7
rounds (default 5). Closes OQ-002, OQ-003, OQ-007. Affects: PP-001, PP-009, PP-011. *Spec edit
pending, OQ-013.*

**D-026 · 2026-11-16 · Randy** — Two rule additions accepted in principle, details still to
agree: Tabao Rush gets throwing items and kitchen fires in v1 (OQ-009); Peek Poker scoring
counts speed (OQ-010). Affects: both game specs, CTRL layouts, ART-PIPELINE cook actions.

**D-027 · 2026-11-16 · Randy** — Process: gate boards one at a time in order, mixing options
allowed, then one confirmation render; no deadline; the TV's own browser is tried first, with
this MacBook on HDMI as the fallback; real-phone HTTPS in development uses a Cloudflare quick
tunnel that Claude sets up itself (closes OQ-005), with `arcade.leeseidon.com` going live only
at M8 (DNS confirmed on Cloudflare by lookup, closes OQ-004); push to GitHub only when all is
done; **no implementation starts until Randy confirms the plan.**

**D-028 · 2026-11-16 · Claude** — Board 1A added ahead of board 1 to settle the modelling
approach. It uses one third-party file for comparison only: Kenney "Mini Characters" 2.0
(CC0), downloaded to a scratch folder, rendered once, not committed and not used in the game.

**D-029 · 2026-11-16 · Randy** — Board 1A: "the ones that take least resources, and the
cutest". Read by Claude as A1 chunky toy, B1 scripted by Claude, C2 one shared body with
different heads (several characters at about the memory of one). *Reading to be confirmed by
Randy; board 1 then refines the toy look.* Affects: DESIGN §4.6, TR-060, ART-PIPELINE §2.

**D-030 · 2026-11-16 · Randy** — Tabao Rush v1 stays in the Singapore hawker world, with the
venue varying by level (kopitiam, hawker centre, pasar malam, roadside zi char). Other worlds
are later content. Affects: TR-050, board 2.

**D-031 · 2026-11-16 · Randy** — Throwing (closes OQ-009): Y throws the held raw or chopped
ingredient about 4 tiles on an arc in the facing direction; a teammate in its path catches it,
otherwise it lands on a counter or the floor and can be picked up; plates and finished dishes
cannot be thrown. Fires: food left burning 5 more seconds catches fire; fire spreads to a
neighbouring station every 6 seconds; a burning station is unusable and its food is lost; any
cook puts it out by holding B with the extinguisher, kept at a fixed spot in the level. Fires
appear only in the more difficult levels. *Spec edit pending, OQ-013.*

**D-032 · 2026-11-16 · Randy** — Peek Poker speed (closes OQ-010): among players tied for the
round's best hand, the fastest to lock in gets +3 and the rest +1. Affects: PP-009.

**D-033 · 2026-11-16 · Randy** — Players choose their cook in the lobby, with a default by
seat. Push to GitHub only when the whole of v1 is done; commit locally along the way. The TV is
confirmed as the TCL Q65. Eight real phones are only available at a UAT session with his other
players, so Claude tests 8 players by emulation first.

**D-034 · 2026-11-16 · Randy** — A third game joins v1: a simple trivia night game. *Rules,
question source and name not yet agreed, OQ-015.* Affects: PRD §1, §5, ROADMAP, PLAT-033.

**D-035 · 2026-11-16 · Randy** — The trivia game (closes OQ-015): named **Rabakz**; bundled
question bank from the Open Trivia Database plus a Singapore pack written by Claude, no live
generation; a mix of multiple choice, true or false and picture questions, no typed answers;
correct plus speed scoring with a streak bonus and a double-points final round; 10, 30 or 50
questions; all ages; free-for-all and teams; solo allowed; cook characters are not used
outside Tabao Rush. *Point values, final-round lengths, bank size and the Easy / Mixed / Hard
difficulty choice are Claude's proposals, OQ-020.* Affects: `games/rabakz.md`, PLAT-025.

**D-036 · 2026-11-16 · Randy** — Build all three games, the controller and the console at
once, with concurrent agents in git worktrees, in a continuous loop until the whole game is
done; the work is documented as stories and issues. *Replaces D-021 (Peek Poker first).*
Affects: `PLAN.md`, `backlog/`, ROADMAP, WORKFLOW.

**D-037 · 2026-11-16 · Randy** — Confirms board 1A as A1 chunky toy, B1 scripted by Claude,
C2 one shared body with different heads (closes OQ-017), with **at least 8 heads so every
player has a unique character**, and **team colour themes** (for example red and blue) in team
play. Versus uses two mirrored kitchens side by side, designed so the two kitchens interact.
Randy has an iPhone and an Android phone and can test with up to 3 players for now. Affects:
DESIGN §4.6, TR-052, TR-058, TR-060, TR-061, TR-064, PLAT-025, PERFORMANCE §2, ART-PIPELINE §2.

**D-038 · 2026-11-16 · Claude** — PRD raised to v1.1 with the changes in D-023 to D-037: new
IDs PLAT-025, TR-009, TR-010, TR-057, TR-058, TR-064 and RZ-001 to RZ-034; reworded PLAT-033,
TR-001, TR-050, TR-052, TR-060, TR-061, PP-001, PP-009. 152 requirements tracked. Closes
OQ-013.

**D-039 · 2026-11-16 · Randy** — (1) Code that draws nothing may be written while the design
gate is open; PRD NN-6 amended (closes OQ-018). (2) The proposed values for Rabakz, Peek Poker
rounds 6 and 7, and fires from level 5 are accepted (closes OQ-020). (3) For concurrency, free
memory is checked before every agent, UAT run, render or performance run is started; written
into `PLAN.md` §5. (4) Before the build starts he wants an artifact showing what the games
will look like and the end goal, as detailed and real as possible: published as board 0B.

**D-040 · 2026-11-16 · Randy** — Rabakz picture questions use real photographs, not Blender
renders: either freely licensed photos or images generated with Codex. RZ-025 reworded. Which
source (or a mix) is choice 2 on board 2. He also asked that colour scheme, patterns and the
like are put to him as an artifact with variations; board 2 was published ahead of board 1 for
that. Affects: RZ-025, R-13, G-02.

**D-041 · 2026-11-16 · Claude** — Codex used once for image generation (permitted by D-018),
for a comparison sample on board 2 only; the image is not used in the game. Model
`gpt-6.1-sol`, run in a scratch folder outside the repo. Prompt: "Generate one photorealistic
photograph ... a bowl of Singapore Katong laksa on a hawker-centre table, seen from about 45
degrees above, natural daylight, shallow depth of field, thick rice noodles in orange coconut
curry broth with prawns, fishcake slices, cockles and laksa leaf. No text, no logos, no
people. Landscape, about 1200x900 pixels." Output: 1200 × 900 PNG, embedded in
`docs/design-gate/02-visual-identity.html`. The real-photo sample beside it is "Bowl of Katong
Laksa" by JaventheAlderick, Wikimedia Commons, CC BY-SA 4.0.

**D-042 · 2026-11-16 · Randy** — Board 2: direction **C, Marble table**, is the general rule,
and **each game has its own theme variant** within it. Trivia photos: **P1, freely licensed
real photographs; P2, Codex-generated, only when no photograph can be found.** He asked to see
the per-game themes before anything else; published as board 2B. Closes OQ-022. Affects:
DESIGN §4.2, RZ-025, R-13, G-02, G-03, G-04.

**D-043 · 2026-11-16 · Randy** — Board 2B: Rabakz **R1 Bandung**, Peek Poker **K1 Green baize**,
Tabao Rush **T1 Order chit** (closes OQ-023). **Go to start the build** (closes OQ-021), with
standing orders: Claude builds everything, Codex only for image generation; concurrent
sub-agents where needed; memory checked before each; the loop applied to every issue; a
10-minute check that no sub-process is stuck; do not stop until v1 is up and playable, asking
him whenever a decision is his. Affects: DESIGN §4.2, PLAN.

**D-044 · 2026-11-16 · Randy** — Board 1: **option C**, matte finish, daylight, camera tilted 60°
("go with C as recommended"). He did not answer whether light should change by venue, so every
level uses daylight until he says otherwise (Claude's assumption). Closes OQ-024. Unblocks S-02
and the art track. Affects: DESIGN §4.6, ART-PIPELINE, A-02 onwards.

**D-045 · 2026-11-16 · Claude** — F-01 dependencies (all dev-only, exact versions): `typescript`
6.0.3 (held below 7 because typescript-eslint 8.72.2 supports only below 6.1), `vitest` 4.1.12
(held below 5, which would make Vite a direct dependency before the S-04 decision; Vite 8.3.8
is present only as Vitest's own dependency), `eslint` 10.15.0, `typescript-eslint` 8.72.2,
`@eslint/js` 10.0.1, `@types/node` 24.19.2. Also: issue branches may register their own new
package and add `workspace:*` dependencies (PLAN §5 amended), and code that cannot draw is
exempt from the design lint. Affects: PLAN §5, WORKFLOW §2.

**D-046 · 2026-11-16 · Randy** — Board 3: lobby **1B**, picker **2A**, Rabakz question **3A**,
Peek Poker table **4B** (he typed "4v" and confirmed 4B), Tabao Rush HUD **5A**; versus
interaction: **all four forms, not all at the same time**. He did not comment on the versus
screen or the single-design screens; taken as accepted. **Rabakz rules changed by Randy:** not
timed; the question moves on once someone answers correctly and that player scores; players
answering at the same time all score; a wrong answer locks the player out until everyone else
has taken a turn; scoring stays in hundreds with the streak bonus and the double final round;
the leader can skip and the game moves on after 30 s with no answer. Claude's own readings,
to be confirmed (OQ-026): the same-time window is 0.25 s; wrong options are marked on the TV;
team mode gives the question to the winner's team; solo scores only a first answer; the streak
counts questions won in a row. Closes OQ-019. Affects: `games/rabakz.md`, TR-058, DESIGN §4.3,
R-01 onwards, PRD §1 wording.

**D-047 · 2026-11-16 · Randy** — Board 4: Tabao Rush buttons **1A** (diamond of four equal
buttons) "use playstation buttons instead of xbox", so the buttons carry cross, circle, square
and triangle, not letters; stick **2B** floating; button style **3A** filled; Peek Poker picker
**4B**. Claude's reading: the shapes sit where that layout puts them (triangle top, circle
right, cross bottom, square left), drawn by us in the kit's colours, not copied artwork or
that maker's colours (rule 7). The golden-ratio variant 1B was offered and not chosen.

**D-048 · 2026-11-16 · Randy** — (1) Shape buttons are drawn in Kaki Arcade's own colours, not
the PlayStation colours. (2) `PERFORMANCE.md` §2 amended: a simulation step may return a new
state that shares unchanged parts ("allow it, then measure"); Tabao Rush must prove it in the
performance harness. Closes OQ-030. (3) Rabakz: "same time" is within 0.25 s of the first
correct answer, and a wrongly chosen option is marked wrong on the TV for everyone (RZ-005,
RZ-006 stand as written).

**D-049 · 2026-11-16 · Randy** — Rabakz: (1) **no true-or-false questions**; the bank is
multiple choice and picture only (RZ-002 rewritten). (2) Team mode: a question's points go to
the winner's team once (RZ-012 stands). (3) Nicknames: 12 visible characters (PLAT-004).
(4) Singapore questions use romanised names only. Closes OQ-029 and OQ-026 items 3 and 6.

**D-050 · 2026-11-16 · Randy** — (1) Rabakz answers carry the same four shapes (cross, circle,
square, triangle) with a colour each, no letters. (2) Sound for v1: **effects and music**
(TR-063 and RZ-033 are to be built, not skipped); effects are synthesised in code; the music
source is still to be chosen (OQ-006). (3) Spacing may also use 144, 233 and 377 px, plus 0,
and 1 to 3 px on corner radii (closes OQ-025; `DESIGN.md` §1 updated). (4) Rabakz solo: only
the first answer scores; a wrong answer reveals the correct one and the match moves on
(RZ-013 stands).

**D-051 · 2026-11-16 · Randy** — Board 5: "go as recommended", so tempo **1B** (144, 233,
377 ms), easing **2A**, card reveal **3A** (turn over), screen change **4A** (crossfade).
"note the buttons just not be too small": Claude's reading is a floor of 110 px for the four
face buttons at 844 × 390, 89 px for other in-play controls and 55 px for anything tappable
(`DESIGN.md` §4.4). **The design gate is closed**; `DESIGN.md` §4 is locked.

**D-052 · 2026-11-16 · Randy** — "please also use codex for subagent work from now on", and
"Please use opus 5.5 for subagents where you deem better". Supersedes D-018 and the Claude-only
part of D-043: issues may be built by Claude sub-agents (Opus 5.5 where it fits) or by Codex
(`gpt-6.1-sol`, workspace-write, in the issue's worktree). Claude still leads, briefs and
merges; every issue keeps an independent Claude review. `CLAUDE.md` rule 8, `AGENTS.md` and
`PLAN.md` updated.

**D-053 · 2026-11-16 · Claude** — Correction to my reading in D-051: the floor for an in-play
control other than a face button is 89 px wide by 68 px tall, not 89 px square. A square floor
would have made the Peek Poker grid Randy chose on board 4 (4 × 4 cells of 89 × 68 px) 380 px
tall, which does not fit a 390 px phone. Found by the F-04 review.

**D-054 · 2026-11-16 · Randy** — No Git LFS. Every model is built by a script, so the scripts
are the source and `.blend` files are not committed ("go with ur recommendation"). Closes
OQ-008; `ART-PIPELINE.md` §1 and §7, the A-01 backlog line and `.gitignore` updated.

**D-055 · 2026-11-16 · Randy** — "Use codex only for implementation." Narrows D-052: every
builder is Codex from now on, including fix rounds on issues a Claude agent started. Claude
plans, briefs, reviews (Opus 5.5 where it fits), runs and looks at UAT, integrates and merges.

**D-056 · 2026-11-16 · Randy** — Token-review fixes: **1C** dark seat numbers on all eight
seats, **2C** marble secondary text `#706151`, **3B** Peek Poker panel secondary `#597469`,
**4B** stick outline in the theme's secondary text colour, **5B** bold small text on team
colours, **6B** phone type 13/21/34/55/89, **7A** icon swaps crossfade with no blur anywhere.
Closes OQ-033. Also by Claude under PERF-012: a press shows at once (no ease into 0.97); the
release eases.

**D-057 · 2026-11-16 · Randy** — Standing order: "From now on, please go with everything as
recommended by fable 5.2 best reocmmendation." Claude decides open design and product choices
by its own recommendation without waiting, records each in this log, and still publishes
design choices as artifacts for the record so Randy can overrule. Claude's reading: this does
not lift the hard gates in `CLAUDE.md` rule 9 (spending money, publishing publicly, DNS,
pushing the repository) or the real-device tests only Randy can do.

**D-058 · 2026-11-16 · Claude (under D-057)** — Closes OQ-026 and OQ-032 by recommendation:
the Rabakz streak counts questions won in a row; static question files that a determined player
could read are accepted for a game played in one room; phones send 60 ticks a second always,
including through the relay (a 30-a-second tick caused false releases in review).

**D-059 · 2026-11-16 · Claude (under D-057)** — Dependency: Pillow 11.1.0 (with libwebp 1.5.0),
pinned in `tools/assets/requirements.txt`, for packing and encoding atlases in `pnpm assets`.
A build tool only; nothing ships to the browser.

**D-060 · 2026-11-16 · Claude (under D-057)** — Room state (C-06), where the PRD is silent:
(1) the nickname filter is our own curated list in the repository (English, Singlish and
Hokkien, Malay, romanised Tamil, pinyin and Chinese), not a third-party list, matched after
normalising look-alike and invisible characters; common Singapore names (Kok, Fook, Sim, Wang,
Dick Lee) must never be blocked, and `dick` is a known, accepted gap. (2) Leadership passes at
once when the leader leaves, and after 10 seconds when the leader's phone drops; a returning
ex-leader does not take it back. (3) A host reload keeps the same leader. (4) Names that look
the same are treated as the same name.

**D-061 · 2026-11-16 · Claude (under D-057)** — Dependencies for the pairing server
(`apps/signal`, dev only): `wrangler` 4.162.0 to run and bundle the Worker locally and
`@cloudflare/workers-types` 4.20251014.0 for types. Install scripts are allowed for `esbuild`
and `workerd` only (`allowBuilds` in `pnpm-workspace.yaml`); every other package's install
script stays refused. Nothing is deployed and no Cloudflare account is touched until Randy
says so (rule 9).

**D-062 · 2026-11-16 · Claude (under D-057)** — Game interface (F-04) rulings from its second
review. (1) Mid-game joiners: results mark them `joinedMidGame`; in co-op they share the team
score and a join must not change it; in competitive play they start at 0. (2) Button bits follow
the wire order in `packages/protocol`; the protocol's letter names `a/b/x/y` mean bottom, right,
left, top and are to be renamed to positions (F-02b). (3) Each player's private view carries its
own revision so the host can tell cheaply that it changed. (4) The determinism promise is "same
inputs, same result on the same browser engine"; `Math.sin` and friends stay allowed because the
host alone runs the simulation. (5) Peek Poker's picker is tap-to-pick with a Lock in button
(board 4, 4B); the D-pad cursor in its spec does not fit beside the grid at the size floors and
is dropped, and letter button names in the game specs are replaced by the shapes. (6) Bots
(TR-053) live inside the game's own state; the interface does not know about them.

**D-063 · 2026-11-16 · Claude (under D-057)** — Pairing server (C-01) rulings from its review.
(1) A room is created by an HTTP POST, not by a `create` message on a socket: it is the natural
place for the rate limit (C-03). `ARCHITECTURE.md` §5 and the protocol's comments are amended
at merge; the protocol's socket `create` message is retired in F-02b. (2) The host keeps its
signalling socket open for the whole life of the room (free while hibernating), so reloads and
re-pairing always work; a room is deleted 10 minutes after its last socket closes and at most
12 hours after creation. (3) Room codes are 6 characters from the 28-character alphabet (about
480 million), shown as two groups of three; the QR code is the main way in, and the join rate
limit in C-03 is what makes guessing impractical. (4) Seat accept and refuse stay on the data
channel; signalling gets no new messages.

**D-064 · 2026-11-16 · Claude (under D-057)** — Refines D-060 (3): after a host reload the
leader is kept, but if their phone has not come back 20 seconds after the first other phone
returns, leadership passes on, so a lobby never waits two minutes for an absent leader. The
nickname filter matches strong words anywhere in a name and across spaces and hyphens; short
or ambiguous words only as whole words; protected names are checked per word.

**D-065 · 2026-11-16 · Claude (under D-057)** — Reverses D-063 (3): room codes stay at 8
characters (shown as two groups of four) until the per-client limit on failed joins exists
(C-03). Six characters leaned on a rate limit that is not built yet; shortening the code is
reconsidered when C-03 merges.

**D-066 · 2026-11-16 · Claude (under D-057)** — The host proves its secret when it opens its
socket, not in a first message: it offers the WebSocket subprotocols `kaki.v1` and
`kaki.host.<secret>`; the server checks the secret before accepting and answers with `kaki.v1`.
So no unproven connection can ever hold or block the host's place. Phones offer `kaki.v1` only.
The protocol's `reopen` message is retired with `create` in F-02b.

**D-067 · 2026-11-16 · Claude (under D-057)** — Nickname filter, final matching rule after four
review rounds (refines D-064). A strong root blocks when it lies inside one word, or spans
neighbouring words of which at least one has two letters or fewer (a split-up swear word);
it does not block when it only appears by joining two ordinary words ("Habit Change", "Mother
Fong", "Bit Chan"). `porn` and `phuk` match whole words only (Thai names, Phuket). A run of three
or more single letters anywhere is checked as a word. A protected name excuses only its own
match. Accepted: a filter of this kind is never complete; what it misses is a follow-up list,
and names it wrongly blocks are fixed as they are found.

**D-068 · 2026-11-16 · Claude (under D-057)** — Input buffer (F-03b): a deferred button tick
waits at most 4 simulation steps (about 67 ms). After that the rest of the queue is collapsed
to its net state, keeping at most one press and one release per button. A tap lost after a long
network stall is better than a burst of second-old taps replayed late, above all for the
Rabakz buzzer.

**D-069 · 2026-11-16 · Claude (under D-057)** — Peek Poker rule details the spec left open
(review of P-01): (a) the +3 speed bonus goes only to the earliest player who pressed Lock in
among those with the round's best hand; a best hand that was never locked in earns +1, and
seat order never breaks a tie. The same rule applies to a lone best hand and to solo play.
(b) Pick time is fixed at 20 seconds; there is no leader setting for it (no requirement asks
for one). (c) Each swap takes 2 seconds, one after another, and the pick timer starts after
the last. (d) The reveal lasts 8 seconds, then a scoreboard phase of 5 seconds before the next
round or the end. (e) A player who joins before the first step plays round 1; later joiners
wait for the next deal. (f) Grid faces are secret whenever face down. (g) A personal best is
saved only for a match that ended with one player and never admitted another.

**D-070 · 2026-11-16 · Claude (under D-057)** — The protocol version stays 1 (`kaki.v1`)
through the F-02b clean-up, although two socket messages were removed and an error code added:
nothing is deployed and no client exists, so a bump would protect no one. Version 1 is frozen
at the first deploy; any wire-visible change after that needs a version bump.

**D-071 · 2026-11-16 · Claude (under D-057)** — Rabakz rule details the spec left open (review
of R-01): (a) after a reveal the game moves on by itself after 4 seconds; the final-round
announcement shows for 4 seconds; the leader continues only from the scoreboard (every 5
questions) and the end, and a scoreboard continues by itself after 20 seconds so a match can
never hang. (b) Disconnected players and players who joined during a question are not waited
for. (c) The 30 seconds run from when the question appears; a wrong answer does not restart
them. (d) When team-mates tie, the team receives the largest of their awards once. (e) A
question skipped or revealed with no winner does not end a streak. (f) A player who leaves and
rejoins is a new joiner and cannot win the question in progress; a joiner during the
final-round announcement plays its first question. (g) Answers arriving in the same step as
the leader's skip are counted before the skip. (h) If a multiplayer match falls to one player,
solo rules apply from that question. (i) The game takes questions in the bank's own shape,
including picture file, alt text and credit, so credits can be shown (RZ-025).

**D-072 · 2026-11-16 · Claude (under D-057)** — Tabao Rush movement (review of T-01): facing
keeps its current direction until the stick is more than 8 degrees past the edge of its
sector, so the highlighted station does not flicker with ordinary thumb noise (TR-021). This
is not movement smoothing: position still follows the stick on the next step (TR-020). A cook
steps aside only when another cook blocks it, never because of a wall. All movement constants
(walk speed 3 tiles a second, dead zone 0.12, cook radius 0.20, reach 0.85 and the rest) are
provisional until they can be judged on a screen and shown to Randy.

**D-073 · 2026-11-16 · Claude (under D-057)** — Replaces D-071 (g), which broke the game
interface contract: taps in a step are taken in the order the host received them; a leader's
skip reveals at once and later taps in that step do nothing. Also (Tabao Rush, refining
D-072): on the first press from rest a cook faces the nearest direction; the 8-degree hold
applies only while the stick was already deflected.

**D-074 · 2026-11-16 · Claude (under D-057)** — Adds to D-073: in Rabakz a leader's skip has
no effect once someone has answered correctly, so the 0.25 s tie window always runs out
(RZ-006).

**D-075 · 2026-11-16 · Claude (under D-057)** — The game dev harness (F-05) lives in
`packages/platform/src/harness`, imported as `@kaki/platform/harness`, so it needs no new
package. F-05 is split: F-05 builds the headless runner (scripted and recorded controllers,
replay, text dumps of views) now; F-05b adds the bare dev page with keyboard controllers once
a game has a big-screen view to draw, since a page with nothing to draw proves nothing.

**D-076 · 2026-11-16 · Claude (under D-057)** — Netcode (review of C-04): a phone's identity
across reconnects is its seat token, already carried in the resume message; no separate device
id is added. The host paces its own signalling below the pairing server's rate limit; sizing
the server's bucket for eight phones joining at once is part of C-03. A peer that has not
connected within 15 seconds is abandoned. Both signalling sockets send the protocol's
keep-alive ping.

**D-077 · 2026-11-16 · Claude (under D-057)** — `packages/netcode` takes a test-only
dependency on `@kaki/signal` (workspace link, no new external package) so its tests run
against the pairing server's real room logic instead of a stand-in; the first build's
stand-in hid five connection faults.

**D-078 · 2026-11-16 · Claude (under D-057)** — Tabao Rush item rules the spec left open
(review of T-02), all provisional until seen on a screen: (a) a crate gives one raw item per
cross press to an empty-handed cook, never takes one back, and gives nothing while 24 items
lie on the floor, so a round cannot grow without bound (PERF-001); (b) counters hold one item,
no swapping; (c) cross never puts an item down on the floor; an empty-handed cook with nothing
highlighted picks up the oldest item on its own tile, and the public view says which; (d) a
throw flies for the `slow` motion token, 377 ms (23 steps, D-051), up to 4 tiles, passes over
counters and stops at walls and stations; (e) a throw is never caught on the step it is
thrown, so every throw is seen in flight; the thrower cannot catch its own throw; full hands
let it pass; (f) an uncaught throw rests on its endpoint counter if that is free, otherwise on
the last free floor tile back along its path; (g) presses by several cooks in one step resolve
by ascending seat, cross before triangle (buttons are never taps); (h) a leaving cook's item
drops by rule (f) from where it stood; (i) plates and finished dishes cannot be thrown
(TR-009); the conflict with the sabo "dirty plates thrown across" in TR-058 is OQ-029.

**D-079 · 2026-11-16 · Claude (under D-057)** — Session runner (review of C-10), where the
PRD and the game contract were silent or the first build was wrong:
(a) **Layout delivery.** A game's layout revision covers only what a player can tap, so
greying out or selecting must still reach the phone. The host keeps the last layout and private
view sent to each phone and sends again whenever the content for that phone differs, found by
an allocation-free structural comparison (not JSON text). Each phone has its own wire revision
that goes up by one per layout sent; a tap's wire revision is translated back to the game
revision it was drawn from, and the game contract's rule then applies unchanged. This amends
"the host compares revisions, never JSON" in `ARCHITECTURE.md` §3.
(b) **Pause and resume.** Any player can pause; only the connected leader resumes; quitting
to the picker needs a second press to confirm (PLAT-023 says only who may pause and quit).
Taps arriving while paused are dropped; on resume the input buffers discard their edges and
play continues at once. No acknowledgement from the phone is waited for; a wire
acknowledgement may tighten this later but must have a step-count timeout.
(c) **Reconnect.** A returning phone's buffer is reset and it plays at once.
(d) **Host is the authority on inputs.** Buttons and axes the phone's current layout does not
draw are cleared before the game sees them. A disconnected player sends no frames, as the
game contract says; the dev harness and the runner must agree on both.
(e) **Short of players.** The match pauses. If the game's minimum is not restored within the
two-minute seat hold, the match ends with results; the leader quitting while short also ends
it with results.
(f) **Teams.** In a team match a mid-match joiner is not seated in the game until the room
has given them a team; the game's player details are rebuilt from the room on every update.
(g) Recordings of a console match use the dev harness's event format and never contain seat
tokens.

**D-080 · 2026-11-16 · Claude (under D-057)** — Tabao Rush station rules the spec left open
(review of T-03), all timings provisional until seen on a screen: (a) stations hold one item,
no swapping; chopping, pulling a drink and washing take 3 s of circle with empty hands, and
progress is kept when interrupted; cooking takes 5 s; the grill waits half-way for one turn;
stirring doubles the wok's speed; a tap of circle counts as well as a hold. (b) Finished food
warns for 2 s from 3 s after it is done, then is burnt; burnt food can only be binned; food
left burnt for 5 more seconds sets its station on fire (TR-010 read as burnt plus 5 s). (c)
While any fire burns, one more station catches fire every 6 seconds, on one clock for the
whole kitchen, not one per fire: the lowest-numbered unlit neighbour of the oldest fire.
Neighbours are typed stations on the same counter run with at most one plain counter between;
crates never burn; T-06 lets a level state its fire neighbours. Fire destroys food and keeps
plates. (d) A fire is put out by 1 s of circle with the extinguisher, restarting if let go.
There is one extinguisher, kept on its rack; it cannot be thrown, binned or loaded, and its
rack is not a place a throw can land. A level with fires must have an extinguisher. (e) The
bin takes food only; plates cannot be binned and a plated dish leaves its plate. (f) An item
records the steps done to it in order (chopped, grilled, and so on), so recipes can check
order (TR-003). (g) Everything recipes need beyond this — plates that hold several things,
pots with two ingredients, mixing, spreading, cups, a clean-plate supply, a serving counter —
belongs to T-04.

**D-081 · 2026-11-16 · Claude (under D-057)** — Pairing server limits (review of C-03).
(a) Clients are counted by IPv4 address or IPv6 /64, with a second failure counter per IPv6
/48. (b) A full limiter never refuses a client it has not seen: it evicts the
least-recently-seen clean entry, and if none is clean new clients share one generous overflow
bucket. No refusal asks a client to wait more than 60 seconds (600 for room creation). (c) A
room that is full of unidentified sockets closes the oldest one for a newcomer; an
unidentified socket has 3 seconds to send its join. A room's own "full" answer is never
counted against the client. (d) A guess is charged when admitted and refunded on success, so
parallel guessing gains nothing. Only real failures count; a refused request is not a
failure. (e) The limiter keeps its counters in memory only: nothing about a client is written
to storage, which also removes the storage cost. Counters are lost when an idle limiter is
evicted; that only helps a client who was quiet anyway. (f) If the limiter fails, room
creation and joins answer 503 with a short retry, and a room never fails because the limiter
did. (g) A request with no client address is refused with 400. (h) Room codes stay at 8
characters (D-065 confirmed: about 2 in 10,000 over a 12-hour room against 1,000 addresses;
6 characters would be about 774 times worse). (i) Cloudflare's rate-limiting binding goes in
front where it is available, so repeated refusals cost nothing. Deploy remains Randy's call
(OQ-030).

**D-082 · 2026-11-17 · Claude (under D-057)** — Session runner (C-10 review round 2): a
seated player's team is fixed for the rest of the match; a team change in the room takes
effect at the next match. Only a player's name and colour are refreshed mid-match, without
calling the game's join again. While paused the runner does not sample the input buffers, so a
button released or pressed during a pause is seen correctly on resume. The layout comparison
of D-079 (a) first checks whether the game returned the very same object as last time and
only then compares by shape; it must not allocate.

**D-083 · 2026-11-17 · Claude (under D-057)** — Pairing server limits, second review of C-03;
replaces D-081 (b) and (c) and extends (a). (a) Room creation and connection attempts are also
metered per IPv6 /48 (64 rooms at once, then one a second), checked before the /64. (b) A full
limiter evicts the least-recently-seen entry whose meters are full; failing that, the entry
with the fewest failures that has no live block or lease; only when every entry is blocked or
leased do new clients go to overflow buckets, split by key bits, with normal budgets, never
larger. An entry that has used up its room creations is not clean. (c) A room full of
unidentified sockets closes one for a newcomer only if it belongs to the same client or has
been silent for at least 1.5 seconds, and that closure counts as a failure for its owner;
otherwise the newcomer is refused, not charged. (e) stands: counters stay in memory only. An
attacker who waits for an idle limiter to be dropped gets at worst about 500 guesses an hour,
about 2 in 100,000 over a 12-hour room against 1,000 clients; storing offenders would bring
back an attacker-driven storage write and long retention.

**D-084 · 2026-11-17 · Claude (under D-057)** — Pairing server limits, third review of C-03;
narrows D-083 (b). A limiter entry may be evicted only when its expired leases have first been
settled into failures, its failures after quiet-time decay are zero, it has no lease, live
probe or block, and its creation meter is full; least recently seen first; otherwise new
clients use the overflow buckets. The edge rate limit is keyed like the first-seen client
(IPv4 address or IPv6 /64), never by /48, so a university or carrier is not refused by it.
Accepted and recorded: anyone on the same address as a phone (a housemate, or a stranger on a
shared mobile-carrier address) can push out its fresh connection, since they could already
take the seats; and one abuser with several /64s in a carrier's /48 can keep that /48's joins
backed off.

**D-085 · 2026-11-17 · Claude (under D-057)** — Tabao Rush recipe rules the spec left open
(review of T-04); counts and timings provisional until seen on a screen. (a) A crate press
gives one raw portion. A station takes an ingredient only when that station is the next step
in its recipe, so food cannot be ruined by a press the game allowed. (b) Each rack holds one
kind of container, set by the level: plates, bowls or cups (4, 2 and 2 to start). A plate
holds 4 portions, a bowl 2, a cup 1. Things are combined only at plating counters; emptying a
container leaves it clean in hand; binning a dish leaves its container clean in hand. (c) The
order in a recipe applies to each ingredient, not across ingredients. Cucumber is chopped in
every dish that uses it, satay included. Char kway teow's noodles are chopped, then tossed in
the wok. Rojak's three ingredients are pineapple, turnip and cucumber. (d) Laksa: adding
noodles to finished broth completes it, with no second cooking. (e) Mix (rojak) and spread
(kaya toast) are circle work on the plating counter with the food already on its plate, 1 s,
shown as station progress like chopping; spread applies only to grilled bread; adding food
undoes a mix. (f) Kopi and teh are interchangeable. The kaya toast set is the toast on a plate
with a filled cup standing on the same plate; a plate may carry one cup. (g) A served dish's
containers come back dirty at the kitchen's return counter 5 s later, not in the server's
hand; a level has one return counter per kitchen, which holds any number and does not burn.
(h) Serving counters, racks and return counters do not burn. A dish caught in a station fire
loses its food and its container comes out dirty. (i) Rejection reasons, checked in this
order: nothing to serve, dirty, burnt, wrong container, not a dish we serve, missing
ingredient, extra ingredient, missing step (names the ingredient and the step), extra step
(names the ingredient); shown for 3 s; a rejected dish is never consumed or changed.

**D-086 · 2026-11-17 · Claude (under D-057)** — Reconnect (review of C-05). (a) PLAT-009 is
read as: a host reload loses the running match for all three games and restores the room,
seats, names, colours, teams, leader and the results of the last finished match, then returns
to the lobby. The game contract has no checkpoint or resume hook, so the totals of an
interrupted Peek Poker or Rabakz match are not kept; whether "scores so far" must include
them is OQ-031. (b) Reconnect data is stored in sessionStorage under
`kaki.phone-reconnect.v1` and `kaki.host-reconnect.v1` at format version 1; any other version
is discarded. Caps are 2 KiB per phone record and 64 KiB per host snapshot, and what is kept
is bounded (the last results only) so a legal session never reaches the cap; a good snapshot
is never erased because a newer one could not be written. (c) Host checkpoints write at most
once a second, coalesced, plus a flush at every page exit; nothing runs per step. (d) A host
restore waits 15 s for the server; a timeout or network error keeps the snapshot for another
attempt, and only a definitive refusal erases it. A snapshot older than the room's 12-hour
life is discarded. (e) A host reload keeps each phone's original drop time; only phones
connected at the reload start a new two-minute hold. (f) Phone retries start at 250 ms and
double to 8 s, each attempt abandoned after 15 s, within the two-minute hold; after the hold
the phone shows a distinct state with a rejoin action and retries slowly. (g) A code the
player has just entered always wins over a stored seat for another room. (h) The hold is
inclusive: a return at exactly 120,000 ms keeps the seat.

**D-087 · 2026-11-17 · Claude (under D-057)** — Tabao Rush recipes, second review of T-04;
adds to D-085. (a) A container takes food only when that food's steps are complete apart from
a final mix or spread, so half-prepared food cannot be trapped on a plate. Noodles may be
added to finished broth in the pot or in a bowl. (b) A cup can be lifted off a plate with an
empty-handed cross press at a plating counter; binning or washing a plate that carries a cup,
or a fire under it, puts the cup down beside it (in the cook's free hand, else on the
counter, else the floor), never fused to the plate. (c) Toast without its filled cup is
rejected as missing ingredient: drink.

**D-088 · 2026-11-17 · Claude (under D-057)** — The web app starts now, on the laptop, ahead
of the TV spike. `apps/web` is a Vite app with Preact for the shell screens (landing, lobby,
join, picker, results), as `ARCHITECTURE.md` §4 proposed; S-04 still decides the renderer for
game scenes from the TV numbers and may replace Preact if the TV cannot carry it (the shell is
small, so the risk is a few days). *Why now:* every rules-side dependency of the lobby and
join page has merged and the design gate is closed; waiting for the TV test would idle the
build. Dependencies added: `preact` (shell, about 5 KB compressed), `vite` and
`@preact/preset-vite` (build only), `qrcode-generator` (the lobby's QR code, MIT, no
dependencies, about 4 KB compressed; drawing a QR code by hand is not worth the risk of a code
phones cannot scan). Screens are checked by the integrator in a real browser through
Playwright until the UAT harness (F-07) exists.

**D-089 · 2026-11-17 · Claude (under D-057)** — Pairing server limits, fifth review of C-03.
A smoke test on a real local server showed that an idle limiter was dropped from memory after
about ten seconds, forgetting its failures (D-081 e assumed minutes). The limiter keeps its
counters in memory only and now holds each touched shard in memory for its ten-minute
retention window with one bounded timer. Whether Cloudflare's edge honours that is unproven
(the reviewer puts it at about 40%): before any public deploy, a staging probe must show a
shard still remembers failures after 590 seconds idle. If it does not, the fallback is to
persist only entries with confirmed failures or a live block, at most one coalesced write per
shard every 5 seconds, deleted at expiry. Even with no fix at all, 8-character codes hold
(about 2 in 10,000 over a 12-hour room against 1,000 clients at ten seconds). The keep-alive
is billed by duration: nothing for a few game nights a month, up to about US$60 a month if
every shard is kept alive all month, which an attacker can force with about 2,300 requests a
day; this is added to OQ-030. Lesson recorded: the pairing server's fakes are not the runtime;
every signal issue is smoke-tested on a real local server by the integrator before merge.

**D-090 · 2026-11-17 · Claude (under D-057)** — Host lobby (review of C-07): readings of
board 3 option 1B where it was silent or could not hold what the requirements ask. (a) The
seat strip is taller than on the board (about 305 px at 1080p against 178) so each seat can
show link quality, the leader mark and a held seat's countdown, which the board itself noted
it had no room for; the join panel and seat strip split 1.618 : 1. (b) Seat badges are 55 px
with a dark numeral and no white ring (board 6, D-056). A held seat keeps its seat colour as
a ring round a panel-coloured badge, with the name dimmed and the seconds left shown. (c) The
room code is shown as two groups of four at 233 px with a 144 px gap (on the large-gap scale,
D-050) and no letter-spacing: the board's .08em tracking does not fit eight characters. (d)
Empty seats show "Seat N" and "Scan to join" at the 3 m reading size. (e) Seat and panel
changes use a mask wipe so two labels never show in one place; the outgoing and incoming
halves share one duration, so this one exit is not 20% shorter. (f) A single join or leave
animates at once; the 30 ms stagger applies only when several seats change together. (g) The
landing page is not part of C-07: `/` is a plain link to the host page until X-01 builds
REL-002. (h) Status icons are inline SVG, not font glyphs, so a TV's font cannot drop them.
These are shown to Randy in the lobby artifact with the screenshots; he can overrule any.

**D-091 · 2026-11-17 · Claude (under D-057)** — Tabao Rush orders and scoring (review of
T-05). The spec gives no numbers for these, so all are provisional until the game can be
played (OQ-032). (a) Base points follow effort: kopi or teh 40, laksa 80, char kway teow 80,
chicken rice 100, satay 100, kaya toast set 120, rojak 120. The speed tip is up to 20% of the
base, in proportion to the patience left. No combos. (b) Patience depends on the dish: kopi or
teh 40 s, laksa and char kway teow 55 s, chicken rice and satay 60 s, kaya toast set and rojak
75 s; a warning in the last quarter. (c) An expired order loses 25% of its base points; the
score never goes below zero (a kind reading of "expired orders lose points" for a party
game). (d) Crew factor e = n^0.8 for n cooks (1, 1.74, 2.41, 3.03, 3.62, 4.19, 4.74, 5.28):
a new order every 24/e seconds; the queue holds n+1 orders, at most 6; star thresholds are
the level's solo base (200, 400, 600 by default) times e. (e) The n used for stars is the
time-weighted average of cooks over the round, so leaving near the end cannot earn stars. (f)
When the board is empty the next order arrives within 3 seconds. (g) The first order opens at
step zero; orders are drawn uniformly from the level's dishes on a seeded stream per kitchen;
service takes the oldest matching order, by seat, and beats expiry on the same step; kopi and
teh are one order; mid-round joiners watch and share the team score; no penalty for orders
still open at the end. (h) In versus each kitchen will scale by its own cooks (T-14).

**D-092 · 2026-11-17 · Claude (under D-057)** — Host lobby, second review of C-07. (a) Once
a room is open, a dropped connection to the pairing server never closes the links to the
phones: the host reconnects to the pairing server in place, paced by the one back-off (1 s
doubling to 30 s), and the game carries on over the open links. (b) A room is declared gone
only on the pairing server's own signed reply (a 404 carrying the header `X-Kaki-Room: gone`);
a bare 404 or any 5xx, for example from a proxy or a static host, means unreachable. (c) A
name too long for two lines at the 34 px reading size takes a third line at 34 px; names
never step down in size. (d) Seats in a state that is not live (restoring, unreachable,
expired, taken over) use the secondary ink at full opacity and keep their badges at full
strength; nothing is dimmed by opacity. Empty seats say "Scan to join" only while a join code
is on screen. (e) During a seat change the card's surface stays put and only its contents
wipe; the outgoing contents fade to the new token `--ka-opacity-ghost` (0.08). (f) New tokens
in `packages/ui`: `--ka-type-233` (the room code, DESIGN §4.3) and `--ka-opacity-ghost`.

**D-093 · 2026-11-17 · Claude (under D-057)** — Tabao Rush levels (review of T-06); all
provisional until levels are seen and played. (a) Screen fit: the validator reserves 144 px at
the bottom for the 5A HUD and 120 px for prop height at the fixed 120 px tile and 0.866 depth,
so a kitchen is at most 15 by 6 tiles; T-07 confirms this on a rendered frame. (b) Level
rounds are 60 to 600 s; the default stays 210 s. (c) Seed levels use the D-091 default solo
star base (200, 400, 600) until tuning (T-16); a level sets its own only with a stated reason.
(d) Supply: each kitchen starts with at least one clean container of every kind its dishes
need, and at least 6 clean plates when it serves plated dishes (the board's largest size);
supply beyond that is tuned in T-16. The "no reuse" plate rule is dropped. (e) Chopping: boards
times round length divided by 3 s must cover the worst chop count of the orders that can
arrive at 8 cooks; a floor for sanity, not a fairness proof. (f) Until the floor fallback is
made kitchen-aware (T-14), every level has one connected floor; split kitchens and separated
versus arenas wait for that. (g) A twist counts toward TR-050 only once its behaviour exists:
the validator refuses a twist kind that has no behaviour, which today is every kind, so the
seed levels declare none; the twist data shapes stay in the format for T-11. (h) Levels carry
a venue (kopitiam, hawker centre, pasar malam, zi char) for the background and music.
(i) Extinguisher within 15 four-way steps of every burnable station's access tile; fires only
on levels with ordinal 5 or more. (j) The two seed levels are test kitchens, not final
levels: with one chopping board and one plating counter, three stars is out of reach at
8 cooks; the eight real layouts are T-11's work.

**D-094 · 2026-11-17 · Claude (under D-057)** — Dependency: `playwright` 1.64.0 (dev only,
pinned, released 2026-10-07) for the UAT harness (F-07). It drives the Chromium build already
on this machine; nothing is added to any shipped bundle. WebKit and Firefox are not installed
yet: Safari and Firefox UAT wait for K-07 and Randy's real devices.

**D-095 · 2026-11-17 · Claude (under D-057)** — Phone join page (review of C-08). (a) The join
and lobby screens on the phone work held upright as well as sideways, stacking board 4's
landscape composition; the turn-sideways prompt applies only once a game controller is shown.
(b) An occupied seat whose link quality is not yet measured says "Connected" with no quality
icon; "Good", "Weak" and "Relayed" appear once measured (amends D-090). (c) A phone whose data
channel is lost paces its attempts to rejoin at 1 s doubling to 30 s, honouring Retry-After
capped at 30 s; each attempt's 15 s deadline starts after that wait; while a phone's data
channel is open it ignores whether the pairing server is reachable (amends D-086 f, extends
D-092 a to phones). (d) Host and controller share one entry for now; the 300 KB controller
budget counts that whole entry and everything in `public/`; the controller gets its own entry
before any game renderer or art joins the host's. (e) Changing a name is its own screen: the
name only, "Save name" and "Cancel"; it can never leave the room or dial another. (f) OQ-033
decided: while its links to the phones are open, a room the pairing server reports as gone,
expired or not allowed keeps playing. Phones with an open data channel ignore those reports.
The host stops offering the join code and offers a new room once the game is over. The phone
side is built in C-08; the host side is carried to C-10 and C-15. (g) Players are never told
about "the pairing server": the phone says "Can't reach the room. We'll keep trying."

**D-096 · 2026-11-17 · Claude under D-057** — (a) RZ-003 and RZ-030 still said Rabakz options
carry a letter; D-050 (Randy) and DESIGN.md §4.2 say shapes and colours with no letters, and the
phone row of the game spec already agreed. The two requirement lines are corrected to match
D-050; nothing is decided anew. Found by Codex stopping on the conflict in R-03. (b) Harness run
folders (`uat/evidence/<slice>/auto/`) are regenerable and are not tracked in git; evidence a
person has looked at is copied or kept in a named folder beside them. (c) `@kaki/game-rabakz`
depends on `preact` (the version the web app uses) and `@kaki/ui` for its big-screen view; games
draw their own host views (ARCHITECTURE §2).

**D-097 · 2026-11-17 · Claude under D-057** — Rabakz big screen, four design readings after the
R-03 review; a board with real screenshots of each goes to Randy so he can overrule. (a) No
clock-like icon beside "Thinking": a quarter-filled clock face reads as a countdown, and RZ-031
says no timer. Three dots are used. (b) The reveal does not re-lay the screen out. The options
stay in their 2 × 2 grid and the players strip stays where it is; each seat in the strip gains
its result (a tick and "+100", then its total). Nothing is unmounted and re-entered, which is
the "same object" rule, and it costs no layout work at the reveal. This replaces the
single-column options with a separate awards column. (c) Between questions the surfaces stay
and only their contents change, each with the outgoing copy ghosted and masked as the lobby
does (D-092 e); no full-frame crossfade, so old and new text are never both legible. (d) A
picture stays on screen at the reveal, which follows from (b). (e) RZ-031's "a correct answer
pulses once" means the correct option's card pulses once after its mark is revealed; the
outcome sentence does not pulse.

**D-098 · 2026-11-17 · Claude under D-057** — Game picker, readings after the C-09 review; the
start-screen board with real screenshots of each option goes to Randy so he can overrule.
(a) Start screen: "Who's in" is a seat strip along the bottom of the grown tile, as the lobby
does, with the picture and the game text above it split 1.618 : 1 (option B). Options A
(picture and text 1.618 : "Who's in" 1 at the side) and C (picture fills the tile, text on a
panel) are built behind a demo parameter only so the board can show them. Cost of all three:
DOM only; the per-game picture counts against PERF-022 and is preloaded with the host shell.
(b) The tile grows and shrinks by a clip mask at its final layout, as board 5 shows, never by
scaling its text; focus moves shift the surface by transform and crossfade the text. The mask's
frame time on the TV is unmeasured until PERF-002 is run on the set. (c) The other tiles stay
visible under the growing tile and are hidden when it finishes. (d) The picker and start
headers are 89 px, as board 3. (e) The leader's phone keeps four buttons (Previous, Next,
Select, Back) until the K track builds board 4's stick with Pick and Back; this is interim.
(f) With nobody seated the TV returns to the lobby, so the join code is always on screen.
(g) The picker's state machine lives in `packages/platform`, as ARCHITECTURE says.
(h) PLAT-020 is read as: the picker is opened from the lobby by the leader.

**D-099 · 2026-11-17 · Randy** — "go as recommended" on OQ-033. When the pairing server says a
room is gone while a game is running over working phone links (after an outage longer than
the ten-minute idle limit, or at the twelve-hour room limit), the host keeps the game and its
links, stops accepting new joins, and offers a new room after the game. This confirms
D-095 (f). The host does not yet do this: today it ends the room. It is built with C-10 and
C-15, where the session is wired to the host.

**D-100 · 2026-11-17 · Claude under D-057** — Where performance budgets are checked (OQ-034).
`pnpm verify` enforces the budgets it can measure without a browser (transfer sizes) and runs
a short smoke of the performance harness. Budgets that need a real browser (PERF-001, PERF-010,
PERF-012, PERF-030) are checked by `pnpm perf`, which the integrator runs on a quiet machine
before any slice that draws a game screen is closed; a failure there blocks the slice exactly
as a verify failure does. No budget is changed. "Not assessed" and "insufficient samples" are
never a pass. Sample minima (180 s and 600 visible frames inside the round for PERF-001; 100
observations for PERF-010 and PERF-012) are measurement-validity rules, not budgets. Randy may
overrule; rule 6's wording in CLAUDE.md is his to change and is left as it is.

**D-101 · 2026-11-17 · Claude under D-057** — Rabakz big screen, readings after the second
R-03 review; they go on the same board as D-097 for Randy to overrule. (a) An option's shape
sits to the left of its text in every layout, as on the phone's answer buttons (RZ-003); the
picture layout no longer puts it underneath. (b) Answers are at most one step of the TV type
scale below the prompt (prompt 89 px, answers 55 px), except where both are at the 34 px
floor; spare height goes to padding. This replaces the round-4 request to grow answer text to
89 px. (c) The correct card does not pulse when nobody got it right: the pulse confirms a
success. (d) While a question is open a seat that has answered correctly keeps reading
"Thinking" until the reveal, which follows within 0.25 s (RZ-006); only a wrong answer changes
a seat, to "Locked out" (RZ-005). The TV therefore never names a winner before the reveal.
(e) Each seat keeps its own place in the strip by seat number; a player leaving does not move
the others. (f) When the layout differs between two questions (a picture appears or goes, text
sizes change) the picture is masked in or out and the boxes move and resize with an
ease-in-out move over `duration.slow`; nothing cuts.

**D-102 · 2026-11-17 · Claude under D-057** — Rabakz answer size, replacing D-101 (b) after
the third R-03 review. Answers take the largest step of the TV type scale that fits, never
larger than the prompt and never more than one step below it (89/55, 55/55, 55/34, 34/34).
D-101 (b) alone left 34 px answers in 212 px cards beside a picture, which read small. Layout
changes between questions animate transform only, with boxes laid out at their final geometry
and size differences shown by a clip; nothing animates width, height or grid tracks, so the
cost on the TV is compositor work (still to be measured for PERF-002).


**D-103 · 2026-11-17 · Claude under D-057** — Performance harness readings (F-08). The
simulation layer measures complete default matches with seeded bots; this is repeatable
diagnostic coverage, not a claim that defaults or random bots exercise the busiest level. The
timing hook is opt-in and absent from production; game, controller and shell code may import
it only behind `import.meta.env.DEV`, and it adds no bytes to the wire. Frame budgets are
assessed only in a visible browser; headless frame timing is unproven. A run under detected
contention never reports a pass. The harness's bot driver bypasses `expandInput`, so its
allocation figures cannot justify a reused input buffer; that is decided from a real session.

**D-104 · 2026-11-17 · Claude under D-057** — Game picker, readings after the second C-09
review. (a) Picker and start headers are 89 px, or 55 px when 89 does not fit; never a size
between the two. (b) Content inside a tile changes with the lobby's timing (D-092 e): both
masks start together on one boundary, the outgoing copy starts at full ink, and a tile whose
content does not change does not wipe. (c) The host accepts one picker press per `fast`
duration; presses inside the window are kept as a bounded count of Previous/Next plus the
latest of Select, Back and Start, and applied in order when it ends. (d) A failed game load
is an explicit flag in `picker-state`, not read from the message text. (e) The host event
that set the leader directly is removed; leadership passes on only through the existing
election when the leader leaves (PLAT-006). (f) The leader's lobby phone reads "Pick a game
when everyone's in."; other phones read "Waiting for the leader to pick a game."
(g) The `picker-input` and `picker-state` messages on the control channel are accepted as
part of the protocol contract; ARCHITECTURE §5 records them when C-09 merges.

**D-105 · 2026-11-17 · Claude under D-057** — Rabakz big screen, after the round-7 browser
check. (a) When the layout differs between two questions (picture to no picture, or a
different text size), nothing travels: the whole question block (picture, prompt, four
answers) changes by one mask boundary, old wiped out and new wiped in together, at final
layout. This replaces the transform-only rule in D-102 for layout changes; D-102's size rule
stands. (b) The success pulse is one pulse of the whole correct card's edge that ends
invisible; nothing is left drawn on the card. (c) A winner's tick sits after the name, so the
name does not move when it appears.

**D-106 · 2026-11-17 · Claude under D-057** — Rabakz big screen, after the fourth R-03 review.
(a) The success pulse is drawn in the correct option's own shape colour, 8 px wide, peaking at
full strength: the panel-ink ring built under D-105 b could not be seen (1.16 : 1 against the
background). Accent and secondary pink are not used; they are under 2 : 1 on the card.
(b) The block wipe of D-105 a plays only when the question itself changes. A re-measure of the
same question (fonts arriving, the first measurement replacing the estimate) installs the new
layout with no motion. (c) The winner's tick always occupies its place after the name and is
masked in at the reveal, so a name that fills its line never re-wraps.

**D-107 · 2026-11-17 · Claude under D-057** — Game picker, after the browser runs of fix
rounds 6 to 9. (a) When a tile grows to the start screen or shrinks back, its two layouts sit
either side of one boundary, so the game's title may be visible once in each for part of the
move; text from the two layouts never overlaps. During a focus move a tile shows one copy of
its text at full strength. This matches D-105 a for Rabakz. (b) The picker stage's columns are
`minmax(0, 1.618fr) minmax(0, 1fr)`: a golden split that does not grow with its content.

**D-108 · 2026-11-17 · Claude under D-057** — Game picker, after the third C-09 review.
(a) The TV heading and its status line change together by the lobby's shared-boundary mask,
never by a cross-fade: two sentences are never printed over each other. (b) The picker header
always reserves one 89 px line plus the status line; a 55 px heading sits inside that band, so
the tile area is in the same place on the picker and on the start screen. (c) Queued Previous
and Next presses count modulo the number of games. Inside one `fast` window only the latest
of Select, Back and Start is kept; that is accepted at human tap rates. (d) The interrupted-
move check does not depend on frame time: pause, read the rectangles, send the interrupting
change, seek the new animations to their start, and require the rectangles to match within
2 px.


**D-109 · 2026-11-17 · Randy** — Picker start screen: layout **B** ("go with B", chosen from the board) (picture on
the left, name, blurb and range beside it sharing its bottom edge, picture : text 1.618 : 1,
seats in one row of cards along the bottom). Options A (seat list first; as built its picture
does not show) and C (full-width picture under a text panel) stay in the development build
only. Board: https://claude.ai/artifact/AXvSn8hMfRUDRa6g1A67E8. Why: B keeps the picker tile's
reading order, so nothing jumps during the grow, and it is the golden-ratio variant. None of the three is measured for frame time yet (PERF-001, PERF-002).

**D-110 · 2026-11-17 · Claude (integrator)** — `packages/controller-kit` depends on `preact`
11.2.0, the same pinned version `apps/web` and `games/rabakz` use, so the kit can render its
shell; one Preact instance in the bundle. No new package enters the repository.

**D-111 · 2026-11-17 · Claude (under D-057)** — Lower-detail benchmark measurement rule
(PERF-001, PERF-002; no budget changed). Frame times come from the browser's frame timestamps
(the `requestAnimationFrame` argument, as `pnpm perf` uses), not a clock read in the callback;
the first frames after the lobby paints are discarded; a frame counts as dropped when its
interval exceeds 1.5 × the display's median interval. "Full" holds when the share of dropped
frames meets the 95th-percentile reading of the budget (at most 5 % dropped) and no frame
exceeds 50 ms; otherwise "lower" is checked the same way against 100 ms. Why: a fixed 16.7 ms
line misjudges healthy 60 Hz screens because timers are rounded to 1 ms or 0.1 ms (C-13 review
M1). The benchmark takes an injected workload; until one exists, "auto" means full (OQ-036).

**D-112 · 2026-11-17 · Claude (under D-057)** — Rabakz scoreboard layout A, one list (RZ-032;
R-05). Board: https://claude.ai/artifact/HG5drCHVwaxyf5V5CGBC1S (A, B golden-ratio variant,
C). Why: placing order reads top to bottom, names are largest (55 px at 1080p), and nothing
wraps or clips at 720p, 1080p or 4K; B breaks long names mid-word and its list sits at the
reading floor; C puts last place beside first. The podium is common to all three. Randy may
overrule; B and C stay buildable from the round-4 commit.

**D-113 · 2026-11-17 · Claude (under D-057)** — Addendum to D-111 (PERF-002; no budget
changed). "Full" also requires the median frame interval under the workload to be at most
20.5 ms, so a steady 50 Hz display (TVs in 50 Hz mode) counts as full and a steady 40 to 48 Hz
cadence does not. The refresh rate kept with a cached verdict is the idle display cadence,
measured by a short idle probe, never the median under the workload, so a slow TV that drops
frames under load is not re-measured at every launch (C-13 review round 2).

**D-114 · 2026-11-17 · Randy** — "one list, but make it more aesthetic please. do with ur
design judgement and my rules." Confirms D-112 (layout A) and asks for a visual pass decided by
Claude within DESIGN.md §1 to §4. Direction taken (Claude): rows sit on the plum, not in eight
white slabs; the leader's row alone is a white panel; columns split name : score at 1.618 : 1;
"pts" moves to one column heading; the change since the last scoreboard is a rose chip; team
totals as two panels split 1.618 : 1, leader first; rows enter staggered 30 ms, ease-out,
and each non-zero chip pulses once; reduced motion drops both. The result is published as an
artifact for Randy to see.

**D-115 · 2026-11-17 · Claude (under D-057)** — How PERF-020 (controller download) is measured;
the 300 KB budget is unchanged. The check counts what a phone loads: `index.html`, the entry
chunk and its static import closure (JS, CSS and assets, following `imports` recursively in
the Vite manifest), any chunk the phone route imports, and public files that CSS references.
It does not follow host-only dynamic imports (game modules, the TV game screens, the Rabakz
question bank). Why: counting the whole deploy put the controller at 291 KB when a phone
downloads 67 KB (C-16 review), and would fail as the bank grows. The whole deploy stays
measured against PERF-022.

**D-116 · 2026-11-17 · Claude (under D-057)** — The floating stick near the edge of its
area. The base is drawn where the thumb lands but kept wholly inside the area (inset by the
outline), so it never spills off the phone or over the header. The knob is always under the
thumb, from the first frame: a landing near the edge, where the base had to be moved inward,
reads at once as a push toward that edge, and every later move is measured from the same
base. In the deep corner, more than one radius from the moved base, the knob is rubber-banded
toward the thumb like any drag past the edge. Why: K-02's re-review found that measuring from the moved base but starting at zero made
the first 1 px move jump from nothing to nearly full speed, which breaks "tracks the thumb
1:1" (CTRL-005). The other choice, not moving the base, puts part of it off the phone for a
thumb within 42 px of the edge and cannot reach full deflection toward that edge.

**D-117 · 2026-11-17 · Claude** (under D-057) — The phone's play area keeps a 13 px margin to
its edges and to the "Keep your screen on" note. Where a layout cannot keep 13 px at the
control floors (D-051, D-053), the margin falls to the next spacing step, 8 px, and never
lower; controls never shrink below their floors to keep a margin. Why: K-04's UAT found the
Peek Poker grid (4 × 4 cells of 89 × 68 px) and its Lock in fit a 667 × 375 phone only with an
8 px margin above the note; the alternatives were cells below the D-053 floor or dropping the
note.

**D-118 · 2026-11-17 · Claude** (under D-057) — Extends D-117: when a layout still does not fit
at the floors with an 8 px margin, the gaps between controls fall from 8 px to 5 px (the next
spacing step), and never lower. Controls still never go below their floors. Why: measured on
a 667 × 375 phone, the play area is 307 px tall and the Peek Poker grid needs
8 + 4 × 68 + 3 × 8 + 8 = 312 px; with 5 px gaps it needs 303 px.

**D-119 · 2026-11-17 · Claude** (under D-057) — Relay cut-off when usage is unknown (NET-003,
NET-004). The pairing server withholds relay access only when the last good usage reading is
over the monthly limit, or when no good reading has arrived for longer than the grace period
(30 minutes) since the meter's last good reading or first attempt. While there is no reading
yet, it offers the relay and retries the reading on a short backoff. Why: C-02's review found
that failing closed on "no reading yet" left every new room's host without a relay and let one
failed analytics call withhold it for ten minutes, which defeats NET-003 (a MUST). The cost
risk is bounded: the 800 GB limit sits 200 GB under the 1,000 GB monthly free allowance
(D-014), far more than a few unknown minutes can use.

**D-120 · 2026-11-17 · Claude** (under D-057) — Console results (board 3) use the board's
sizes: the chip names the game ("Rabakz · final scores") and sits at its own width; headline
144 px, winner badge 144 px, score 89 px mono bold. A tie headline ("A and B share first",
"3 players share first") keeps 144 px when it fits in three lines in the winner column and
otherwise steps down to 89 px, never smaller. Why: C-16's re-review found the build at
89/55/55 with a full-width chip, against board 3 as chosen (D-046), and long tie headlines
cannot hold 144 px in a 1 : 1.618 column.

**D-121 · 2026-11-17 · Claude** (under D-057) — Narrows D-119. Relay usage is metered per room
in v1, so "no reading yet" is every new room's starting state. A room's first relay grant
waits up to 2 seconds for the room's first usage reading: it offers the relay if that reading
is under the limit, fails, or times out, and withholds it if the reading is over the limit.
After that, D-119 applies. A shared account-wide meter stays a later choice. Why: C-02's
re-review showed that under D-119 alone every new room's host got a one-hour relay credential
even when the account was far over the limit, so any room shorter than an hour bypassed
NET-004.

**D-122 · 2026-11-17 · Randy** — Phones are for controls only; the main play area is on the big
screen (as designed). On phones narrower than 844 px, face buttons scale down with the phone
but never below 89 px; at 844 px and wider the 110 px floor of D-051 holds. Peek Poker keeps
its private pick grid on the phone (PP-005): it is a control, only private. Asked because
board 4's square diamond with 110 px faces needs 316 px of height and a 667 × 375 phone's play
area is 307 px (K-04). C-16 and R-05, past three review rounds, continue to a final review
(Randy's answer to the WORKFLOW §4 stop).

**D-123 · 2026-11-17 · Claude** (under D-057) — Amends D-120: any console results headline,
not only a tie, steps from 144 px to 89 px when the winner column would otherwise overflow the
screen's safe area; never smaller than 89 px. Why: C-16's final review rendered "Cloud Noodle
wins!" at 144 px and the column ran to 1,139 px on a 1080 px screen, cutting off "Back to game
picker".

**D-124 · 2026-11-17 · Claude** (under D-057) — Browser-backed unit tests (a Vitest test that
launches headless Chromium, such as `apps/web/src/Overlap.dom.test.ts`) are allowed in the main
suite when a DOM behaviour cannot be tested otherwise (no DOM environment in Vitest). Costs
accepted: `pnpm verify` needs Playwright's Chromium installed, as `pnpm uat` already does; Codex's
sandbox cannot launch Chromium, so issue briefs exclude these files and the integrator runs
them. Each such test must close its browser in a `finally`.

**D-125 · 2026-11-17 · Claude** (under D-057) — Disabled controls on the phone use an opaque,
greyed fill and reduced-contrast ink from `@kaki/ui` tokens: no CSS `filter` and no element
opacity, so the play surface's dots never show through and nothing is drawn with a runtime
filter. Board 4's `.lockd` look (opacity 0.4 plus `grayscale(1)`) cannot meet PERFORMANCE §2
("no blur or filter effects at runtime"), so it is ruled out by that budget, and it stacked
the surface treatment under the control (DESIGN §2). Found by K-04's re-review. To be shown
to Randy as a before and after.

**D-126 · 2026-11-17 · Claude** (Randy approved the round) — Amends D-123. The console results
winner column must end inside the 55 px safe margin in every case, including a tie of two
12-character names with the keyboard hint. It frees room in this order: the keyboard hint sits on
one line and the two action hints share a row; then the headline steps 144 → 89 → 55 px (55 is
the last step on the type scale and only used when 89 cannot fit). The fit compares the column's
first and last child with the safe area rather than `scrollHeight`. The ranking list fits its
grid row (`minmax(0, 1fr)`) at 8 players in teams by using smaller spacing-scale gaps.

**D-127 · 2026-11-17 · Claude** (under D-057) — A phone control label that does not fit its
button at 34 px steps down to 21 px (the next step on the type scale) and wraps there; the layout
engine decides the size by measurement before the control is shown. Rabakz answers run to 40
characters (RZ-022), and "Modular Interface of Digital Instruments" breaks into four lines at
34 px in a 667 px phone's answer button and is cut. Same approach as D-123 on the TV. Found by
K-04's final review and confirmed in the UAT.

**D-128 · 2026-11-17 · Randy** — "Can you do this autonomously. Make ur decisions based on your
jusgement", asked whether R-05 gets another round past WORKFLOW §4's three rounds. Claude now
decides what happens to an issue whose review does not converge (one more round, a follow-up
issue, or parking it), logs the choice here, and reports it. Claude's choices under it:
R-05 gets one small round 22 (prompt descender room and prompt overflow checks); C-02 gets a
round 4 (credentials fetched only after validation, role and rate checks, at most one in flight
per socket; the first-reading wait once per room, kept across hibernation); if C-02's fourth
review is not clean it is parked as a follow-up before release (M8), since the relay is only
needed for phones that cannot connect directly.

**D-129 · 2026-11-17 · Claude** (under D-057) — How PERF-020's start-up half is measured until a
real phone is tested. "A mid-range phone on Wi-Fi" is Chromium with CPU throttling 4× (the
common mid-tier mobile setting) and a network of 30 Mbit/s down, 15 Mbit/s up and 20 ms
round-trip, loading the production build with an empty cache, at 844 × 390. "Interactive" is the
first moment the controller's controls are drawn and a press on one is accepted (its handler
fires). The check takes the median of 5 cold loads and fails above 2 s. Randy's real-phone test
(K-07, X-09) remains the final word.

**D-130 · 2026-11-17 · Claude** (under D-057, D-128) — On the console results screen, names in the
ranking list stay on one line and end with an ellipsis when they do not fit; the two columns keep
their 1 : 1.618 split whatever the names (`minmax(0, …)` tracks), so a wide 12-character name
cannot squeeze the winner column. The winner column shows at most 4 player badges; with 5 or
more tied it shows 3 badges and a "+N" badge. The keyboard hint reads "Enter: play again · Esc:
game picker". Found by C-16's round 8 review with valid wide-script names (for example Tamil
conjuncts) at the 12-character limit.

**D-131 · 2026-11-17 · Claude** (under D-057, D-128) — Amends D-126. If the console results
headline does not fit at 55 px with the names in it, it drops the names: a tie reads "N players
share first" (team ties "Both teams share first" stays as is if it fits) and a single winner reads
"Player N wins!" with their seat number, stepping 144 → 89 → 55 again for that text. The names
are always in the ranking list beside it. This bounds the column for any valid name, whatever
the script. The "+N" badge for 5 or more tied players uses the chip's brown surface, not the
accent, so it never reads as a seat colour, and is announced as "N more players".

**D-132 · 2026-11-17 · Claude** (under D-057) — Private panel space on the phone. Controls keep
priority: the layout engine places the game's controls first (with D-118's margins and gaps), and
the private panel takes the space left. In that space the panel grows its parts to fill it like
the engine does (cards up to their natural size, text at 34 px); when space is short, panel text
steps 34 → 21 → 13 px and wraps, and cards scale down to a 55 px-wide floor. A layout plus private
view that still cannot fit at a 667 × 307 play area fails the game conformance check, so a game can
never send it, and the engine never draws a clipped panel.

**D-133 · 2026-11-17 · Claude** (under D-057, pending Randy) — Peek Poker card faces (A-08,
PP-030, PP-031): **B "TV first"**: one large central rank over a large suit, small two-way
corner indices, standard card proportions, on the K1 baize with the decided red back and the 3A
flip (face changes edge-on). Chosen over A "Classic" (small pips and indices read poorly at 3 m)
and C "Golden ratio" (the 1 : 1.618 card is narrower on the table, so its rank is smaller at the
same table height: 127 vs 150 px wide at 1080p). Board: https://claude.ai/artifact/8TSLSGhH5LdE2EvdxfyjQy
(Blender renders from tools/blender/board_cards.py in the A-08 branch). Cost: one 2048² atlas page,
about 1.2 MB lossless WebP estimated, within budget. Randy may overrule; until then A-08 stage 2
builds the 52 faces in style B.
*Amended 2026-11-17:* the stage 2 court cards add a small original badge under the suit (Jack a
pennant, Queen a crown, King a battlement), not shown on the options board. Final rendered deck,
with a greyscale check, the back and the flip frames: https://claude.ai/artifact/NTj5G1mnDyevGiVNeF9RRX.
Measured cost: one atlas 1926 × 1100, 958 KB; 8.5 MB decoded plus 2.1 MB half size.

**D-134 · 2026-11-18 · Claude** (under D-057) — Tabao Rush order-card icons (A-04) use a 55°
camera tilt instead of the decided 60° (D-044). They are HUD pictures on a white ticket, never
beside kitchen sprites, and from 60° flat food (noodles, rice, cucumber) read as slivers at 55 px.
Recorded as an exception in ART-PIPELINE §3.

**D-135 · 2026-11-18 · Claude** (under D-128) — A-04 continues to a sixth Codex round past PLAN
§5's three-round limit: every round has fixed real, measured problems and none has repeated. Two
scope choices from the round-5 review: (1) the 12 ingredient-step icons are dropped; the decided
order card 5A shows one 55 px dish icon with the steps as 21 px text, and step icons would need
Randy's word; (2) partly built dishes are drawn by the renderer from container sprites plus
smaller portion sprites placed on named slot anchors per container in the asset manifest, so
every reachable partial plate can be shown (T-07 consumes them).

**D-136 · 2026-11-18 · Claude** (Randy asked why the renderer could not be unblocked with his
laptop) — S-03 is split. PERF-001 (MUST) is measured on the dev Mac in Chrome at 1080p; the TV's
own browser is REL-005 (SHOULD), and a laptop on HDMI is its supported fallback (PRD REL-005). So
the renderer decision (S-04) needs only the laptop numbers: S-03a builds the sprite stress page and
runs it on the dev Mac now; S-03b runs the same page on the TCL Q65 when Randy is at the TV and
decides only whether the TV can run the host without the laptop. Dependency for the spike:
`pixi.js` 8.22.0 (exact, released 2026-10-01, more than two weeks old), a root dev dependency
until S-04 decides where the renderer lives.

**D-137 · 2026-11-18 · Claude** (S-04, from the S-03a numbers on the dev Mac, D-128) — Tabao Rush
draws with **PixiJS 8** (WebGL), not Canvas 2D; Preact stays the shell. Stress scene: 8 cooks (body,
tinted apron mask, head), 80 items, 10 stations with timer rings, 6 order cards, fire, 200
particles, HUD digits; 1920 × 1080; headed Playwright Chromium; 60 s capture after 5 s warm-up.
| Run | Frames over 16.7 ms p99 / max | Update + draw work median / p99 / max | Draw calls | Decoded textures |
|---|---|---|---|---|
| PixiJS full | 18.7 / 18.8 ms, 0 long tasks | 0.5 / 0.8 / 1.1 ms | 1 | 126 MB |
| PixiJS lower | 18.7 / 18.8 ms, 0 long tasks | 0.5 / 0.7 / 1.1 ms | 1 | 38 MB |
| Canvas full | 18.7 / 18.8 ms, 0 long tasks | 0.9 / 1.7 / 2.3 ms | 373 | 663 MB |
| Canvas lower | 18.7 / 18.8 ms, 0 long tasks | 0.6 / 1.2 / 1.4 ms | 273 | 172 MB |
Both keep every frame on the display's refresh (measured 59.9 Hz in the test browser although macOS
reports 75 Hz), so frame intervals do not separate them. They are separated by memory: Canvas keeps
a tinted copy of every cook sprite per player, 663 MB at full detail against the 256 MB of
PERF-024, while PixiJS tints on the GPU (126 MB). PixiJS also does about half the main-thread work
with one batched draw call. Cost: 168 KB gzip (657 KB raw) against Canvas's 1 KB, loaded only when
Tabao Rush starts (lazy chunk, as the Rabakz bank), so the first page (PERF-022) is unchanged.
Caveats: the work time is main-thread submission, not GPU completion; the frame intervals are the
end-to-end check and show no frame over 18.8 ms. S-03b (the TV's own browser) still decides only
TV against laptop on HDMI. `pixi.js` moves from a root dev dependency to a dependency of the Tabao
Rush renderer package when T-07 builds it.

**D-138 · 2026-11-18 · Claude** (D-057) — A-04 gets a seventh round. The round-6 re-review found
three measurable defects: the rim ink is written as linear values into a display-space buffer, so
every outline is (6, 4, 2) instead of #2B2118; the portion composition check passes with no portions
at all (the container alone scores IoU 1.0) and composed partial dishes carry their own rims and a
different layer order from the finished dish; and the slice note describes an earlier tree. These
change what players see on every plate, so they are fixed before merge rather than deferred. Round 7
also covers the loose drink that looks served, rojak sauce drawn before the mix, the kway teow
pinwheel, the faint burnt-rice cue, per-container anchors and a guard that the item folder matches
the manifest. Test-only rule duplication and the non-atomic publish are recorded as known limits.

**D-139 · 2026-11-18 · Claude** (correcting D-137 after the S-03a review) — PixiJS 8 stays the Tabao
Rush renderer, but D-137's main reason was wrong. The Canvas run's 663 MB came from the spike's
tinting method (a full tinted copy of every mask page for all 8 seats), not from Canvas 2D:
recolouring each cook's current frame into one small scratch canvas when it changes would cost
about 0.66 MB and put Canvas near PixiJS's 126 MB. The decoded figures are estimates computed by the
page, and PixiJS's real footprint is nearer twice 126 MB (source canvases plus GPU textures), which
still fits PERF-024. The reasons that stand: about half the main-thread work (0.5 against 0.9 ms
median, 0.8 against 1.7 ms p99), one batched draw against 373 per frame, and tinting on the GPU
through the mask sprite with no per-cook canvases to manage. The cost is about 150 KB gzip (an
app-mode build of the spike entry; the 168 KB in D-137 was a lib-mode upper bound), to be loaded
as a lazy chunk when Tabao Rush starts; that chunk is a plan for T-07, not built yet. Also
corrected: the frame columns in D-137 are animation-callback intervals, p95 was 18.6 to 18.7 ms in
every run (OQ-038), and the lower-detail rows did not hold 30 fps (the cap rendered about 26 fps; to
be fixed before S-03b).

**D-140 · 2026-11-18 · Claude** (D-057) — K-05 gets a seventh round, past the three-round limit: the
round-6 re-review found that a second private-view change during a crossfade leaves a stray copy of
the dotted background on live blocks for good (236 of 624 live transitions), a visible defect on
every phone. Two smaller choices decided by recommendation: (1) the labels in one private grid step
down together, to the largest size that fits every label, so peers keep one size (today "Dumplings"
drops to 13 px beside five labels at 34 px); option buttons keep stepping one by one, since each is
its own control. (2) A card-perspective token of 610 px joins `@kaki/ui`, matching the approved
specimen, and replaces the one-off value in the private panel.

**D-141 · 2026-11-18 · Claude** (D-057) — A-04 gets an eighth round. The round-7 re-review confirmed
the rim colour, layering, unique states and pruning, but found visible defects players would meet:
the finished rojak reads as a grid of dark bars and hides the turnip; a served teh is drawn as kopi
when the kopi-teh order completes; drinks placed on a plate become a puddle and plate-sized food
overflows a cup; the completion check still passes a dish with one portion missing. Decided by
recommendation: drinks on a plate use the side-cup slot (no liquid on a bare plate); food in a cup
or bowl is drawn scaled to that container's opening; kopi-teh is drawn as the cup plus the served
drink's portion, never from one fixed dish sprite. If round 8 is not clean on these, the remaining
art polish moves to a follow-up issue and A-04 merges with the defects listed.

**D-142 · 2026-11-18 · Randy** — "Please always go with ur recommendations." Claude now goes ahead
with its own recommendation on design and graphics choices too, after building the options as an
artifact (CLAUDE.md rule 5), instead of waiting; Randy may overrule after seeing it. Under this rule
OQ-039 is decided as recommended: cook sprites are stored as lossy WebP at quality 90 with exact
alpha (outlines, colour masks and head anchors unchanged), projected at about 2.0 MB for all cook
animations against the 8 MB level budget (PERF-023); other sprites stay as ART-PIPELINE says.
Comparison: https://claude.ai/artifact/8zURC9EUKPeTs6Ajaxz5t6.

**D-143 · 2026-11-18 · Randy** — Team setup (PLAT-025, C-11) uses **option C, the centre line**: one
field split down the middle by a line, red on the left and blue on the right, players standing on
their side; the phone shows two big team buttons in equal halves, the current team ticked. Board:
https://claude.ai/artifact/DdL2wQo2WGzNH6aFnfHCZw (Claude had recommended B; Randy chose C).

**D-144 · 2026-11-18 · Claude** (correcting D-142's numbers after the S-02 re-review) — The cook
storage comparison was first encoded with Pillow's default exact=False, which the pipeline never
uses (`tools/assets/pipeline.py` emits WebP with exact=True so the edge padding under transparent
pixels survives). With the pipeline's settings, all cook animations project to about 7.3 MB stored
lossless as packed today (not 6.3 MB) and about 2.8 MB at lossy quality 90 (not 2.0 MB); quality 95
is 3.4 MB and quality 85 is 2.5 MB. Option C, lossy quality 90 with exact colour and alpha quality
100, still stands. "Outlines exact" was an overclaim: transparency, masks and anchors are exact, but
opaque edge pixels may change by up to 44 levels. The comparison page now shows images made with
the pipeline's settings: https://claude.ai/artifact/8zURC9EUKPeTs6Ajaxz5t6.

**D-145 · 2026-11-18 · Claude** (under D-057 and D-141) — A-04's round-8 review was not clean.
Two defects break decided behaviour or the art's own frame, so they are fixed before merge in a
round 9: kaya toast served with teh was drawn with kopi, and the side cup and satay sticks crossed
the plate rim with no check to catch it. The rest is polish and moves to a follow-up issue, A-10:
rojak not yet a mixed heap; chopped turnip reading as white shards; chicken in chicken rice reading
as pegs at 1×; broth on a bare plate drawn as a puddle; food in a cup barely legible at 0.36
scale; the new manifest fields (servedComposition, contentCompositions, portionScales) to be
documented in ART-PIPELINE.md and read by the game (track T); and a 1× evidence sheet.

**D-146 · 2026-11-18 · Claude** (under D-057) — The Tabao Rush recipe conformance test
(`games/tabao-rush/src/rules/recipes.test.ts`) runs the kit at 1 and 8 cooks in one run, which the
kit requires (its min-players rule fails if the two counts are split), and takes about 90 s of
work. At a 120 s test-runner timeout it failed under load (121.5 s), so its timeout is now 240 s.
This is the test runner's limit, not a performance budget in PERFORMANCE.md; no budget changes.

**D-147 · 2026-11-18 · Claude** (under D-142) — Peek Poker card ranks (A-08) are drawn in
**JetBrains Mono Bold**, DESIGN §4.2's numbers face, instead of Blender's built-in font, which the
A-08 review found was an unrecorded one-off. Source asset, not a code dependency:
`assets/src/fonts/jetbrains-mono/JetBrainsMono-Bold.ttf` from the official JetBrains Mono v2.304
release, with its `OFL.txt` (SIL Open Font License 1.1) beside it; the file is identical to the one
installed on the build Mac. D-133 is settled under D-142 (no longer pending Randy). Randy may
overrule after seeing the re-rendered deck.

**D-148 · 2026-11-18 · Claude** (under D-142; amends D-129, keeps D-100) — PERF-020's start-up half
(median of 5 throttled cold loads of the join page, K-08) runs as a **blocking `pnpm perf` check**
(`pnpm perf -- controller`), not inside `pnpm verify`. Reasons from the K-08 review: verify must
stay browser-free under D-100; Chromium cannot launch in the Codex sandbox, so a browser step in
verify would fail every issue agent's verify; and a fixed port and the 3 GB browser memory gate
would make verify fail for reasons unrelated to the budget. PERF-020's size half (transfer size of
the phone closure, D-115) stays in verify. Like other browser budgets, the start-up check must
pass before any slice that changes the phone's entry or controller closes; the budget itself is
unchanged.

**D-149 · 2026-11-18 · Claude** (under D-142; C-11 review) — Team setup (PLAT-025, D-143):
(1) No team-size cap. The only rule is that each team keeps at least one player; teams may be
uneven (TR-052). The cap of ceil(max / 2) came from Claude's C-11 brief, not from a requirement,
and at 8 players it refused every switch and leader move. (2) Only a chip that changes team moves
on an arc; chips that reflow within their side move straight with ease-in-out, so nothing passes
its rest position. (3) The TV screen uses the TV type and spacing tokens at true size, not a one-off
`zoom` scaling the 1440 board to 1920. (4) A refused switch is shown only on the phone that tapped,
naming the team, with the picker's refusal style; the TV names who was refused. Showing team names
and colours during play is for the games' own issues (Rabakz R-04/R-08, Tabao Rush versus), so
PLAT-025 stays in progress after C-11.

**D-150 · 2026-11-18 · Claude** (under D-142; replaces D-147's face) — Peek Poker card ranks are
drawn in **DM Sans Bold** (DESIGN §4.2, "DM Sans for everything else"), not JetBrains Mono Bold.
The re-review of the JetBrains render measured the cost: bold monospaced glyphs are width-limited,
so central ranks fell from 49 to 40 px cap height (33–36 px for the 10s) and the 10's corner index
fell to 8 px, unreadable; the dotted zero also read as a code font. DM Sans is narrower, is the face
the phone already uses for card text, and has a plain zero. Source asset:
`assets/src/fonts/dm-sans/DMSans-Bold.ttf` from the official googlefonts/dm-fonts repository with
its `OFL.txt` (SIL Open Font License 1.1); the JetBrains files are removed from A-08. Indices are
fitted to one shared cap height and central ranks to another, the 10 included.

**D-151 · 2026-11-18 · Claude** (under D-142; C-11 round-4 review) — Team setup's Start button, on
the TV and the phone, uses the console primary (kopi brown `--ka-chip`, as on "Ready to start?"),
not team red: on the phone a red Start sits under the Red team button and reads as a team colour.
Team colours are kept for teams only. Notices on the team phone (moved by the leader, refusals) use
21 px. Follow-up C-11b (backlog): grid labels that wrap at 667 and 844, and a visible pressed style
for the Teams on/off toggle.

**D-150 correction · 2026-11-18 · Claude** — D-150's measurements came from a mismeasured review.
Measured by ink runs at 1080p: round 2 (Blender's default font) central ranks 56 px, indices
24–27 px (10: 21 px); JetBrains Mono central 56 px (the 10: 44 px), indices 15–19 px (the 10:
7 px); DM Sans central 49 px and indices 19 px for every rank. The decision stands (one shared
height, a readable 10 index, a plain zero, the phone's face); its cost is central ranks 56 → 49 px
and indices 24–27 → 19 px, both above PP-030 and the 34 px rule.

**D-133 cost note · 2026-11-18 · Claude** — D-133's "958 KB" was an earlier render. The merged deck
(A-08, DM Sans, D-150): one atlas 1926 × 1100, 915,460 B full and 235,742 B half transferred;
8,474,400 + 2,118,600 B decoded. PERF-023/024 pass.

**D-152 · 2026-11-18 · Claude** (under D-142; C-11b review) — The leader's "Move players" grid on
the phone is split into two labelled halves, Red and Blue, mirroring the TV's centre line (D-143),
so a player's team reads without colour (DESIGN §6). Each grid button fits its own label, as D-140
says for option buttons, and never goes below 21 px: a name that does not fit at 21 px is truncated
with an ellipsis (the full name is in its accessible label and on the TV). The pressed Teams toggle
does not use the console-primary fill (that reads as a second Start); it shows a tick with the
panel's pressed style.

**D-153 · 2026-11-18 · Claude** (under D-142; C-11b review) — A refusal in the leader's "Move
players" grid takes the heading row. At 667 × 375 with 8 players in a 7-1 split the grid needs
three rows, so a refusal line between the grid and the action row pushed Done, Back and Start past
the phone's clipped edge (C-11b rounds 5 and 6). While a refusal shows it replaces the "Red" and
"Blue" heading row at the same height, so the grid and the action row never move; the headings
return 3 seconds later or at the next tap. Each button still names its team in its accessible
label and carries the team colour on its seat disc. Crossfade with the motion tokens; reduced
motion swaps instantly. Randy may overrule.

**D-154 · 2026-11-18 · Claude** (under D-142; A-02 plan) — The cook body (A-02). (1) Walk cadence:
stride 0.72 tiles per 8-frame cycle with 3 stance frames and one flight frame per step (option B of
three: 0.48 / 0.72 / 0.96), so feet do not slide at the provisional 3 tiles/s (D-072) while the
legs reach only slightly further than the S-02 spike's; walk frames advance by distance
(`floor(distance × 8 / strideTiles) mod 8`), not by a fixed fps. The two numbers are constants in
`tools/blender/cook_poses.py`; the integrator renders all three options side by side as an
artifact after A-02's first renders, and Randy may overrule. (2) Cook sprites ship lossless for
now: the packer refuses lossy pages with more than one frame (A-01b), which conflicts with D-142's
lossy q90 for cook sprites. Estimated 6.0–7.0 MB of the 8 MB level budget at full size, so a
storage decision (for example lossy pages with frames on a 32 px grid, or fewer frames) is needed
before A-05 and A-06 add stations and backgrounds. (3) One render job per action plus one head
job, each publishing only its own folder and writing its own `frames.json`; cook jobs no longer
write `pipeline.json`. The S-02 spike set is retired (its evidence stays). A-02 publishes the cap
head; A-03 adds the other seven. (4) A-02 may edit A-01's `tools/assets/pipeline.py`, its tests and
`manifest.d.ts` for `frameFiles`, animation fields and `--no-pack`, and ART-PIPELINE §5 and a new §9.

**D-155 · 2026-11-18 · Claude** (under D-142; P-04 review) — Peek Poker swaps. (1) A swap uses one
ease only: the motion token's in-out curve over the rules' 2 seconds, with linear progress along the
arc, so the movement is visible and slow across the whole swap (peak speed at most about 3 times the
average). (2) In a row swap the two rows set off 20% of the swap apart, and the row moving up is
drawn lifted: above the other, 5% larger, with a deeper baked-style shadow, so it reads as passing
over the other row instead of a single band of overlapping cards; arcs stay within the grid and
its 55 px gaps (P-04 round 3). (3) `perpendicularArcPoint` joins the shared motion helpers in
`packages/ui` (any game may use it). Randy may overrule; the round-4 strip is put to him as an
artifact.

**D-156 · 2026-11-18 · Claude** (under D-142; C-12 review) — The host keyboard and gamepad add no
persistent action bar to the TV. They move focus through the controls each screen already shows.
One hint line in the D-130 style (34 px, bottom-left at the 55 px safe margin) appears on the
lobby ("J: join from this keyboard · Arrows and Enter: choose"), picker and team setup, and
results (the existing D-130 hints); nothing keyboard-related is drawn during play. Escape during
play opens a centred "Paused" panel (K1 panel surface and edge, Resume and Quit to picker at the
34 px type with targets of at least 89 px, focus on Resume; enters from 0.95 ease-out 200 ms,
exits 160 ms; none under reduced motion). The TV's own results actions call the host directly, so
results never need a connected leader. Reason: the review found the round-3 bar inside the safe
margin, over seat cards, with 21 px text during play, and new UI without a choice. The rendered
screens go to Randy as an artifact after the round; Randy may overrule.

**D-157 · 2026-11-18 · Claude** (under D-142; R-04 plan) — Rabakz setup is chosen on the leader's
phone and mirrored read-only on the TV's setup slot (one row per setting at 34 px); other phones
read "<leader> is setting up". There is no setup phase or setup controller layout in the game: the
console draws a generic settings form from `settingsSchema` before `init`, which also makes Peek
Poker's Rounds (PP-001) reachable. Categories use layout B of board
https://claude.ai/artifact/8ayoa7P7swXm9oJbWdqiuK (`tools/boards/board_r04_setup.html`): two tabs,
"Around the world" (10, with Mixed) and "Singapore" (6, short names, an "All of Singapore" button
that ticks or clears all six), 3 across at 667 × 375 and 4 across at 844 × 390, Done in the heading
row (choices apply as tapped), every button at least 55 px with 21 px text, measured with nothing
cut off. Layout A needs scrolling at 667; C bends RZ-010; the golden-ratio variant (choices to
summary 1.618 : 1) loses two buttons at 667, so it is not used. A choice that would leave too few
questions is refused with the reason in the heading row (D-153 pattern); a category change is always
accepted, and Start is then disabled with the reason until the match can be filled. Settings are kept
per game in host memory for the room's life, not in the host snapshot. Contract additions (by the
integrator before Codex): `MultiField.noneLabel` and `ChoiceOption.group`. Randy may overrule.

**D-158 · 2026-11-18 · Claude** (under D-155; P-04 review) — A row swap's peak speed may be up to
3.5 times its average (card swaps stay at 3): each row moves over 0.8 of the swap with the 20%
stagger, which measures 3.43 times. The lifted row's shadow uses the ink colour, not the panel
edge.

**D-159 · 2026-11-18 · Claude** (under D-142; amends D-156; C-12 review) — The host keyboard adds no
buttons to the lobby or picker: the board-3 layouts (D-046) stay as decided. In the lobby, Enter
opens the picker once a player is in (hint "Enter: pick a game · J: join from this keyboard", which
becomes "L: leave" once the keyboard player has joined, and "Start on a game pad: join"). In the
picker, Left and Right move between games, Enter selects and then starts, Escape goes back (hint
"Left and Right: choose · Enter: select · Esc: back"). Team setup, results and the pause panel keep
their focusable controls; there, Enter or Space runs the focused control, and a screen-wide Enter
acts only when nothing is focused. Quit keeps the keyboard player's seat and leadership, as it does
for phones. Reason: round 4 added a lobby button and a picker button row that no board covers.

**D-160 · 2026-11-18 · Claude** (under D-142; R-02 plan) — On a phone, a one-option `options` part
placed beside other parts (Rabakz's leader Skip, a lone Continue) takes only the width its label
needs, at least 89 px, instead of an equal share of the spare width; the spare width goes to the
other parts. When an option label would still not fit 3 lines at 21 px, the gap steps from 13 to
8 and then 5 px. Reason: as an equal-share column, Skip shrank the leader's four Rabakz answers to
190 px at 667 × 375, where 107 real bank options cannot fit; at its own width they are about
276 px and none fails (R-02 planner's measurement with the kit's own placement, to be confirmed).

**D-161 · 2026-11-18 · Claude** (under D-142; C-16b review) — While a game is playing or paused, a
Tabao Rush phone uses the `tabao-rush` token block (console marble with red accents: red stick
outline, chip and dashed edge), which is what DESIGN §4.2 describes, not the plain `console` block.
Every controller-kit surface drawn on a panel (targets, kit buttons, cards, grid cells) uses
`--ka-panel-ink`, so text stays dark on light in every game theme.

**D-162 · 2026-11-18 · Claude** (under D-142; C-12 round 5 review) — Amends D-156/D-159 for hint
placement. On the lobby and the picker the host's keyboard hint line sits in the header row,
right-aligned before the player count (lobby) or under it (picker), not bottom-left: there the
lobby hint sat about 8 px under the seat cards, and in the header it keeps at least 21 px from every
other element (C-12 round 5 shots 02, 03, 11). Team setup keeps its phone sentence ("Tap your side on
your phone. ⟨leader⟩ starts.") with the keyboard hints beside it; results keep D-156's place. A hint
names only keys that act on that screen: no "Enter: pick a game" with no player seated; the start
screen shows "Enter: start · Esc: back", with "T: teams" only when the game has teams (T is D-159's
Teams key). The game-pad hint reads "Start on a game pad: join" (D-159 wording).

**D-163 · 2026-11-18 · Claude** (under D-142; D-154(1) follow-through) — The cook walk stride
comparison D-154 promised is published: https://claude.ai/artifact/644EAwnxQzuatXbfCNRh9S (three real
renders at 0.48, 0.72 and 0.96 tiles, animated at 3 tiles/s with frames advanced by distance). 0.72
stands: 0.48 turns frames over at 50 a second and judders on a 60 Hz TV; 0.96 reads as lunging for a
short-legged cook; all three cost the same atlas and memory. Randy may overrule. A-02 evidence ships as
JPG contact sheets at 1× (UAT.md), not full PNG strips, to limit repository growth while cook frames are
lossless.

**D-164 · 2026-11-18 · Claude** (under D-142; P-03 plan) — Peek Poker's phone (P-03). (1) Grid cells
may be drawn face down: `GridCell.faceDown?: boolean` joins the layout contract and its checker; a
face-down cell carries no label or mark, is named "Card N" (row by row, 1–16) for assistive tech, and
its selected outline must reach 3 : 1 against both the card back and the felt at 667 × 375. (2) A large
lone option (Lock in) keeps at least the 144 × 144 large-button size (DESIGN §4.4) under D-160's lone-
option sizing. (3) There is no D-pad cursor on the pick grid (D-062(5)); the backlog wording "tap and
D-pad" is corrected to "tap". (4) Seconds show on the phone only while memorising; a one-line note at
the reveal says when picks were filled at random; locked, scoreboard and over states read "Locked in /
Watch the TV for the reveal", "Scores on the TV" and "Match over", never "Your hand". (5) Whether Lock
in carries the cross shape is put to Randy as an artifact at P-03's first render; until then, no shape.


**D-165 · 2026-11-18 · Claude** (under D-142; C-12 round 8 review) — Amends D-156 and D-162 for the
host keyboard. (1) The paused panel's entrance and exit use the motion tokens (entrance
`duration.base`, exit by `EXIT_FACTOR`), not D-156's 200 ms and 160 ms: a Claude decision cannot set a
one-off timing under DESIGN §4.5. (2) L (leave as the keyboard player) acts only in the lobby and on
the picker and start screen, never during play, pause or results, so a stray press cannot drop a
player from a running game. (3) The picker header is built as D-162 says: heading left with main's
fitter (89 px, down to 55 px), player count right, the hint right-aligned directly under the count,
the game stage where main has it. Round 8's extra row was the integrator's brief, not a decision, and
is withdrawn. (4) The lobby header keeps one height: the game-pad and keyboard hints share one line,
so seats never move when a pad connects. Randy may overrule.
Addendum (C-12 round 10): the heading and its subtitle are 21 px apart, not 8, because the 89 px
display face's descent otherwise reaches the subtitle line; the picker stage therefore starts 13 px
lower than main's (≈ 243 px at 1080p, not 230).
Addendum (C-12 round 11): the heading block's 21 px inset is real layout space inside both crossfade
bands, not a visual offset, so the copy band is 175.2 px and the picker stage starts at ≈ 264 px at
1080p, with the subtitle's drawn text at least 21 px above it. When a game pad is connected, phones
are seated and there is no keyboard seat, the lobby's hints share one line and the "Kaki Arcade"
title steps down to the 55 px display size so the header stays one line inside the safe margin.

**D-166 · 2026-11-18 · Claude** (under D-142; K-09 round 3) — Completes D-164(1). The selected
outline on a face-down card is drawn in the card back's own border colour (`--ka-card-back-border`,
white, the same in every theme), inset 8–13 px so it lies only on the card back: 5.95 : 1 against
the red back and 4.46 : 1 against its stripe. No single colour can clear 3 : 1 against both the felt
and the marble backgrounds, and the inset outline never touches either, so only the card back
counts. The rendered pick grid is shown with P-03's Lock in artifact (D-164(5)). Randy may overrule.

**D-167 · 2026-11-18 · Claude** (under D-057 and D-142) — A-02 merges after its round-6 review
was clean of blockers. Two visible art points are carried to Randy rather than fixed before merge,
because neither breaks a requirement and the cook body unblocks the big-screen renderer (T-07):
(1) in chop, the knife hand passes behind the torso for one frame (about 100 ms per loop) in most
directions; (2) extinguish is a one-handed hold with the arm out to the side, not two-handed,
because the fixed shoulders cannot keep a two-handed grip at a reach that shows from the north.
Both go to Randy as an artifact with the current frames beside the alternatives, together with
the cook-art storage choice (lossless now, 5.14 MB of 8 MB). Randy may overrule.

**D-168 · 2026-11-18 · Claude** (under D-057 and D-050) — Rabakz sound effects (RZ-033, R-07):
set **A, Mallet**, chosen from three playable sets (A Mallet, B Studio chime, C Golden ratio) in the
artifact https://claude.ai/artifact/TfLhgkcpWUR6HUHTJuUQT5. Warm wooden notes with a 4 ms attack and
short decay: answers open = two notes up; buzz in = one note, each seat on its own note of a major
pentatonic scale (C5 D5 E5 G5 A5 C6 D6 E6) so eight seats never clash; right = four notes up 89 ms
apart; wrong = two low notes down 144 ms apart, never a harsh buzzer. Synthesised in code (D-050),
0 KB download, scheduling well under 1 ms. Volume controls: placement **1**, Effects and Music
levels in the TV pause panel under Resume and Quit, shared by every game (TR-063 needs both), kept
on the TV's own device. Randy may overrule.

**D-169 · 2026-11-18 · Claude** (under D-057; R-07 review) — When Rabakz's sounds play (RZ-033,
D-168): (1) a wrong answer plays that seat's buzz note, then "wrong" 233 ms later; (2) a skip, or a
reveal with no winner after the time runs out, plays nothing, because it is not a wrong answer (as
D-071 treats it); (3) a correct buzz is not heard when it is pressed: the winner's seat note plays
at the reveal, then "right" 233 ms after the last seat note, because before the reveal the TV
must not show or sound who was right; (4) seat notes that land together are staggered 30 ms apart,
and the effects bus has a limiter created with the engine, so eight seats plus "right" never
distort; (5) the last wrong press that unlocks everyone again is heard, so the public view carries
the seats that pressed wrongly in that step (public anyway: the TV shows who has answered,
RZ-005). Volume levels are read and saved from the TV's device before any sound has played.

**D-170 · 2026-11-18 · Claude** (under D-057 and D-157; R-04 review) — Choices R-04 made that D-157's
board does not cover: (1) the TV shows a settings refusal too (the board shows it only on the
phone), on its own line under the summary with the value kept visible, because everyone at the TV
needs to know why Start is blocked; (2) the leader's phone header is hidden while setting up, so the
settings panel has the whole screen (D-157); watchers keep their header (round H); (3) no new line
height: headings use the display line-height token, not 1.05; (4) the group chip ("All of …")
shows its on state by fill and border only, with no tick, so it stays on one line; (5) the chosen
value always shows a tick, never a cross, even when another setting has made it unavailable.
Randy may overrule.

**D-171 · 2026-11-18 · Claude** (under D-057; closes D-164(5)) — Peek Poker's Lock in carries **no
shape**: a 144 × 144 option with only its words (option A of three real renders: A no shape, B the
cross, C a golden-ratio 144 × 233, at 844 × 390 and 667 × 375, before and after two picks;
https://claude.ai/artifact/J5bbQJhLzmMi7bJNLSvKxq). The phone is tap-only (D-062(5)); with the cross
the enabled button fills with the cross's red, the same red as the card backs, and grows wider. The
memorise phone reads "Watch the TV" with the seconds, as docs/games/peek-poker.md §2 says (P-03's
brief wrongly asked for "Memorise the grid"). Randy may overrule.

**D-172 · 2026-11-18 · Claude** (under D-057 and D-142; resolves D-167) — Cook art choices, from the
artifact https://claude.ai/artifact/2PQqWkkwd2uykNRRaUBU8N (real renders, current beside alternative):
(1) **chop: B, the side raise** (A-02b round 4): the knife hand is visible in all eight facings, the
head stays still, hand travel 17–26 px; it replaces the current overhead chop. (2) **extinguisher: A,
keep the current one-handed hold**: the two-handed alternative hides the canister from N, NE and NW,
and reading who is fighting the fire matters more than the grip. (3) **cook sheets: B, lossy WebP at
quality 90**: 4.90 MB → 1.40 MB for the cook sheets, level art about 1.6 of 8 MB, no visible change at
3×; the pipeline gains a check that each lossy sheet stays within a set difference of its lossless
source. A follow-up issue (A-02c) makes the side raise the default chop and switches cook storage.
No golden-ratio variant applies (art and storage, not layout). Randy may overrule.

**D-173 · 2026-11-18 · Claude** (under D-057 and D-142; for D-145) — Rojak's chopped turnip
(TR-041, A-10): **B, cream**, from the artifact https://claude.ai/artifact/2R3vwa8mZnQyt4g3f9zkfE
(three Blender renders on both counters: A tan, B cream, C cream with a faint purple edge). Cream
top face with darker warm-beige sides and edge: it matches the raw turnip, and the darker edge
keeps it visible on the white plate. Round 2's tan matched the peanuts and fried dough and read
as croutons. All three cost the same (same pixels, same atlas size). No golden-ratio variant
applies to a colour. Randy may overrule.

**D-174 · 2026-11-18 · Claude** (under D-057 and D-142; amends D-157) — On the phone's start
screen a refused choice (too few questions for that difficulty or length) shows its reason in the
footer status line, at full text width, the same line that gives the start-blocked reason; not in
the field's heading row as D-157 said. A heading row at 667 px has room for a few words only and
cut the count and the fix in half; one status line also means one place to look. The TV mirror
shows the refusal as D-170 records. Evidence: `uat/evidence/R-04-setup/roundL-p8/19-phone1-difficulty-refused-leader-667.jpg`.
Randy may overrule.

**D-175 · 2026-11-18 · Claude** (under D-057 and D-142; refines D-164(4) and D-056) — Notes in a
phone's private panel stay at 13 px on a 21 px line (`packages/controller-kit/src/layout.css`,
`packages/platform/src/game/private-placement.ts`). Board 4 drew notes at 15 px, but D-056 removed
15 px type and private panels are narrow, so the note keeps the smallest step instead of growing
with the panel. First used by Peek Poker's random-fill note (P-03). Randy may overrule.


**D-176 · 2026-11-18 · Claude** (D-057, A-09; image generation logged as AGENTS.md requires) — Codex
generated eight shell pictures in the A-09 worktree (prompts in `assets/src/images/shell/prompts.json`,
all original, nothing copied from an existing game or brand). Chosen by recommendation: landing **B**
(friends holding real phones as controllers; A's handheld consoles misstate how the product works and
lean toward a console's look), Tabao Rush **B** (the whole kitchen from the game's own angle, cooks
working together), Peek Poker **A** (the face-down 4 × 4 grid on felt, as played; no chips or money),
Rabakz **B** (standing answer cards and a phone buzzer). They ship as compressed WebP at 1× (about
0.3–0.5 MB for the four, inside PERF-022), never as the 2–3 MB source PNGs. The start-screen picture
slot becomes 1.618 : 1 (about 656 × 405 at 1080p) and the start screen must still fit without
scrolling. Board: https://claude.ai/artifact/Jc2My5M8t4J4XoikpY8mr2. Randy may overrule.

**D-177 · 2026-11-18 · Claude** (A-02b; corrects D-172) — After round 6's attached shoulder, the
side-raise chop's knife is hidden by the cap facing SE during the hold frames (0, 3, 4 and 5 of 6);
it shows only in the raise. The cook sheets are 1.79 MB at full size (0.81 MB more at half size),
not 1.40 MB; still well inside PERF-023's 8 MB per level, and about 49 MB decoded against
PERF-024's 256 MB. The one-handed extinguisher is mostly hidden facing E. A-02c's scope (side raise
as default chop, lossy cook storage) landed in A-02b, so A-02c is closed as absorbed. The walk meets
TR-060 (feet do not slide: 0.0 px; each foot 19–22 px with a 9 px lift; each hand 10–12 px; the
1.2 px "hands" figure is the midpoint of two arms swinging in opposite phase), but carry-walk reads
weakly from N, NE and NW; A-02d adds gait sway and a walk gate, shown to Randy as rendered strips
first. Randy may overrule after seeing the SE and E strips
(`uat/evidence/A-02b-cook-alternatives/round7/chop-composed-light-1x.jpg`,
`extinguish-composed-dark-1x.jpg`).

**D-178 · 2026-11-18 · Claude** (D-057, X-03; DATA-004, RZ-021) — The Privacy and Credits pages
split their sections into columns at 1.618 : 1 (option B), not two equal columns. On a 1080p TV
the wider left column lets the longest section (anonymous counts) read in five lines instead of
six, both columns end at a similar depth, and the page clears its bottom edge by 122 px (equal:
78 px; 34 px needed); at 1280 × 720, 81 px (equal: 52 px). Phones keep one scrolling column either
way. Static pages loaded only when opened, so neither option has a frame or transfer cost worth
noting. Board with both options from the round-4 run:
https://claude.ai/artifact/NHhKG9eiGbGD495MXQpuYT. The limiter wording stays open under OQ-030.
Randy may overrule.

**D-179 · 2026-11-18 · Claude** (X-02; REL-003) — The help page's phone advice says only "Phones need an internet connection. If a phone cannot join, connect it to the same Wi-Fi as the big screen and scan again.", which holds both with today's empty ICE-server list and after C-02's relay, and promises no NET-004 prompt. The TV-browser line shows `location.host` in the mono face after an "Address:" label in DM Sans; on a loopback host it says "the address in this laptop's address bar" in DM Sans (DESIGN §2: mono for codes and numbers only). The route uses the same useState + import() pattern as the other lazy routes, so preact/compat stays out of the shared entry.

**D-180 · 2026-11-18 · Claude** (X-04; DATA-003, DATA-001) — Anonymous counts: (a) exactly eight kinds: `error:host:session`, `error:host:load`, `error:signal:unavailable`, `reconnect:signal` and `perf:host-frame-p95:{le17,le34,le50,gt50}`; controller start-up and touch latency are not counted, because phones send nothing. (b) `reconnect:signal` counts outages: one each time the TV's signalling goes from connected to reconnecting, not the retry notifications, which netcode sends twice per attempt and which would grow with outage length and backoff; a first connection that never succeeds is left to `error:signal:unavailable`. (c) Only the TV sends: once after results, and with one keepalive fetch when the page is hidden or left; every request omits credentials and referrer; nothing is sent during play, a batch is never retried, and the first failure switches collection off. (d) The pairing server keeps daily totals in reserved `ROOMS` objects named `counts:YYYY-MM-DD`, with a limit separate from the pairing budgets and keyed by rotating HMAC; no new binding or product. (e) Daily totals never expire: a few bytes a day, with no way to tell users apart; revisit at X-06. (f) Additive contract change to `packages/protocol` (`counts.ts`). (g) The UAT harness accepts `--signal-var` for local worker variables and treats only the web origin's `/favicon.ico` 404 as expected, rather than routing it, so the HTTP cache stays on. Randy may overrule.

**D-181 · 2026-11-18 · Claude** (P-06; PLAT-033, PP-031; ARCHITECTURE §4) — Host screens may be mounted renderers ({ mount(root, props) → { ready, update, destroy } }) as well as Preact components. Start publishes the initial public view, waits on ready before subscribing simulation frames, rejects Start on failure and destroys the renderer on cancel. The preparation root stays paintable behind the opaque "Starting…" picker, not hidden, so the browser actually rasterises it. Why: Peek Poker's canvas table must fetch and decode its atlas, load fonts and warm its draws before the round, so nothing loads during play.

**D-182 · 2026-11-18 · Claude** (P-06; PERF-001) — P-06 closes on a headed diagnostic run of one console round (no budget assessed), as P-04 did. The assessed full-match run, with a round of at least 180 s on a quiet machine and a production build, is P-09. Randy may overrule.

**D-183 · 2026-11-18 · Claude** (C-15; PLAT-023) — The phone Paused veil says "Quit to picker", not board 4's "Quit to lobby": it matches PLAT-023's wording, the TV's Paused panel and where the quit lands. Chosen by recommendation; Randy may overrule.

**D-184 · 2026-11-18 · Claude** (C-15; PLAT-023, D-051) — Phone Menu is an ink pill inside the 47 px ID bar over an unpainted 89 × 68 target that no game control intersects at the three phone sizes; it is disabled and covered while a veil shows. Opening a veil moves focus into it (Resume for the leader, the dialog otherwise, with no visible ring on the dialog); closing it returns focus to Menu. Board 4 draws no Menu control. Chosen by recommendation; Randy may overrule.

**D-185 · 2026-11-18 · Claude** (C-15; PLAT-007, D-095 f) — An ICE "disconnected" state counts as link loss only after 3 s; failed, closed or data-channel close stay immediate. This rides out brief Wi-Fi blips without dropping a seat.

**D-186 · 2026-11-18 · Claude** (C-15; PLAT-009) — The host snapshot keeps cumulative per-seat scores from completed rounds, counted once per results screen; an interrupted round adds nothing, and a freed or expired seat loses its score. Not yet split per game (OQ-044).

**D-187 · 2026-11-18 · Claude** (X-03; DATA-004, DATA-003; follows D-180) — The privacy page's counts section names D-180's kinds in players' words: "matches stopped by an error", "games that fail to load", "times it cannot reach our server (under-counted, as counts go there too)", "lost connections (one per outage)" in place of the backlog's "signalling outages" (X-release.md), and "one of four smoothness bands: nearly every frame within 17, 34 or 50 milliseconds, or slower" in place of the p95 band notation. A 720-character cap per section replaces the three-sentences-per-section test; rendered fit in legal.dom stays the real guard. The OQ-030 limiter sentence is unchanged. Randy may overrule.

**D-188 · 2026-11-18 · Claude** (X-03; DATA-004; corrects D-178's figures) — D-178's clearances (122 px at 1080p, 81 px at 720p) were measured on the round-4 copy; the round-6 copy measured 77.9 and 52.0 px. With today's copy, Privacy clears the panel bottom by 47.4 px at 1080p and 31.6 screen px at 720p against 34 and 22.7 needed (uat-r9/fit.txt). The 13.4 px margin is under one 44.19 px body line, so added Privacy text must remove as much, and fit is re-measured when fonts ship and on X-09's laptop. D-178's 1.618 : 1 columns stand.

**D-189 · 2026-11-18 · Claude** (X-03; DATA-004, DESIGN §6) — Until A-09's landing merges, the placeholder landing has a phone flow: at ≤ 1000 px it drops the scaled TV board for an unscaled scrolling column (`.landing-page`), so the Privacy and Credits footer sits in normal flow below the content with 55 px targets, 34 px below the content. A portal was tried and rejected, because the transformed board painted over the footer and took its taps. A-09 must keep `<LegalFooter/>` and a phone flow that passes legal.dom's centre-point hit test. The legal pages focus their back link on mount only on the TV layout (≥ 1001 px).

**D-190 · 2026-11-18 · Claude** (A-07; TR-010; ART-PIPELINE §3) — The effect fire is rendered
unlit (an Emission shader) with the Standard view transform, an exception to "one light rig for
every asset". Why: fire is a light source. Under the matte day rig the round-1 fire washed to
peach and did not read as fire, while the unlit palette colours (#E0A63A, #F07C2A, #B5371F) read
from 3 m and in greyscale. Steam, sparks, spray and shadow keep the shared rig for now. The same
exception may extend to sparks in A-07b, since the rig dulls #F2B21B to about #CEA865. ART-PIPELINE
§3 gains this exception under D-134. Cost: none against PERFORMANCE (the same pixels and atlas).
Randy may overrule.

**D-191 · 2026-11-18 · Claude** (A-07, A-05, T-07; TR-010) — A-07's `effect-fire` is the only
animated fire. T-07 draws it at the station's effect point, A-05 drops its animated flame samples,
and A-05 keeps its static on-fire cue and its burnt-food smoke. Why: two animated fires stacked
on one station would double the draws and clash. Randy may overrule.

**D-192 · 2026-11-18 · Claude** (A-07b; TR-010, DESIGN §6) — Sparks on the light counter are fixed
in A-07b without a board: render sparks unlit like the fire (D-190), give each spark an edge-red
#B5371F rim (4.97 : 1 on cream), and grow the dots to 6×8 px, at no atlas cost. Why: their best
contrast on cream is about 1.9 : 1 and they nearly vanish at 3 m; no rule clause rests on sparks,
so it is a readability fix within D-057. The rendered strips on both counters go in A-07b's
evidence. Randy may overrule.

**D-193 · 2026-11-18 · Claude** (P-08; PERF-022, PERF-023, PERF-024) — PERF-022 counts the host
shell, not round atlases. PERF-022 is "Host shell (landing to lobby)"; the atlases a pipeline
manifest (`manifest-*.json`) names are fetched only after Start, from a lazy host chunk. So
`tools/check_budgets.mjs` excludes those `.webp` files from the 1.5 MB shell figure, still reports
the whole deployment total, and fails on a missing, malformed, non-WebP or undeployed atlas. Round
atlases stay bounded per round at pack time by `tools/assets/pipeline.py` (8 MB transfer, 256 MB
decoded). The threshold is unchanged; only the measured scope now matches the requirement's
wording. Randy may overrule (OQ-046).

**D-194 · 2026-11-18 · Claude** (P-08; PP-005, PP-031) — The controller kit repaints its layout
surface when the shell theme changes. `LayoutEngine` copies the shell paint onto an opaque
surface; in production the layout arrived before the playing/theme update, leaving console paint
under Peek Poker's cream text (prod-r2). A `MutationObserver` on the shell's `data-theme` in
`packages/controller-kit/src/layout-renderer.ts` re-copies the paint in place. It is game-agnostic;
held controls, revision history and crossfade ghosts survive, and the swap is a hard cut, like the
shell's.

**D-195 · 2026-11-18 · Claude** (R-06; RZ-013, DATA-002) — A game opts into host-device records
through `SessionRegistration.record` (version, validate, empty, savedView). The shell keeps one key
per game, `kaki.host-device.game.<id>.progress-v1`, and reads it into `context.saved` in
`prepareMatch` on every Start, never from the cached setup. A missing or corrupt record arrives as
`empty()`; an unreadable one arrives as `null`, and that match writes nothing. The shell writes
`save(state)` once, after the results frame or on quit to the picker when results have not fired;
the game's pure `savedView(view, state)` claims a best only after a successful write. Why: one key,
a pure codec, and the store stays in the shell. P-05 reuses this, so its `empty()` must not be null.

**D-196 · 2026-11-18 · Claude** (R-06; RZ-015) — Question history is capped at 200 unique ids of at
most 64 characters, oldest first; an id seen again moves to the newest end. Once fresh questions
run out, the oldest recent ones win over Mixed difficulty quotas. Questions shown up to a quit
count; a final question that is still hidden does not.

**D-197 · 2026-11-18 · Claude** (R-06; RZ-013) — "Best N" follows the category in the header's
right-hand slot as "Category · Best N" at 34 px, same ink, a middle dot and an 8 px gap. The reveal
reads "+N · N pts". The solo final shows "New best · N" or "Best N" at 34 px beneath the score. The
success pulse waits for the results crossfade (`duration.slow`) so it plays on the settled screen.
Chosen by recommendation; Randy may overrule with a rendered board.

**D-198 · 2026-11-18 · Claude** (R-06; PERF-001) — R-06 closes on the diagnostic `rabakz-screen`
run (perf-r5), as R-05 and P-06 did; the run now includes the solo header and the solo final with
its pulse. Development build, headless, no budget assessed: max 33.4 ms, 0 frames over 50 ms, 0 long
tasks. The assessed Rabakz run comes with the full-match performance issue. Randy may overrule.

**D-201 · 2026-11-18 · Claude** (C-17; PLAT-008, ARCHITECTURE §3) — Mid-game joining is a per-game declaration, `GameMeta.midGameJoin: boolean`, required by the conformance kit. Each game owns its join point and keeps the joiner on a safe waiting layout and private view until then. Rabakz, Peek Poker and Tabao Rush declare true; the development console fixture declares false so the holding path stays testable. The reconnect host keeps a refused `hello` for each live connection and replays it through the same reducer when the room becomes eligible (lobby, results, or `allowRunningJoin`), so admission does not depend on the phone sending again; Leave, disconnect and stop cancel the request.

**D-202 · 2026-11-18 · Claude** (C-17 review; PLAT-008, RZ-014, PLAT-025, D-079(f)) — Until Randy answers OQ-048, a running match that uses teams holds a new phone on "Waiting for the lobby", even when the game declares `midGameJoin`; the phone is let in when the TV returns to the picker or results. `teamsInUse` comes from the host's confirmed team setup, with no game ids, and RZ-014 stays in progress for team mode. The host captures the running game's admission (`midGameJoin && !teamsInUse`) when Start succeeds and reuses it for pause and resume, instead of rereading `picker.focus`. A held-hello replay re-checks, after every synchronous callback, that the request is still pending and the room still eligible, and skips connections already seated, so one held phone gets one new seat; a later duplicate hello from that phone gets only a `resumed` seat acknowledgement. Chosen by recommendation; Randy may overrule.

**D-199 · 2026-11-18 · Claude** (A-09; REL-002, REL-003, DATA-004, PLAT-020, PERF-020/022; extends D-176 and D-189) — Shell pictures are WebP q82 at 1× (landing 678 × 419; tiles 656 × 405), 148,452 B in all, made by `tools/assets/shell_images.py` with the already-declared Pillow; no new dependency. At 1000 px wide or less the landing is an unscaled scrolling column with no picture, the legal footer in flow below the TV help link and every link at least 55 px; this replaces X-03's interim `.landing-page` flow (D-189). "Put this on your TV" is a secondary link below the games line; X-01 keeps arrow and remote reach. The picker mounts after all three pictures decode: they are preloaded with the lobby and kept for the session, a ready flag gives later mounts a ready first frame, and a failure offers Try again. The landing and host pages are lazy routes, as in D-179; a cold load shows "Loading…". "Loading settings…" is plain status text; problems and refusals keep the warning icon. The picker wipe has one frame at about 100 ms showing a sliver of the outgoing picture and possibly a cut-off word of the outgoing copy (uat-r16 strip 19); it is accepted as part of the tile-local mask, and the frozen columns stay clipped to their own boxes. Chosen by recommendation; Randy may overrule.

**D-200 · 2026-11-18 · Claude** (A-09; PLAT-004, PLAT-006/025, PLAT-020; DESIGN §1, §3, §4.3; amends R-04 item 7 and refines D-170(1)) — The TV safe margin is 55 board px at every size. Every start card uses one grid: content-sized rows, 13 px top and bottom padding, 34 px sides, and "Who's in" 13 px below the taller of the picture and the visible copy. An empty feedback row takes no height (the three-line reserve made the Rabakz strip drop about 130 px on every entry). The TV's setup feedback is drawn in a band across the card's content width, 13 px above its bottom padding and outside the flow, so the strip never moves when a refusal or problem appears, changes or clears; it stays below the settings rows as D-170(1) requires. It fades in with ease-out over `duration.base` and out over `exitDuration('base')`; a change of text crossfades, the old text being a decorative `aria-hidden` copy anchored to the band's bottom so it fades where it stood; under reduced motion it changes instantly and the live region stays mounted. On the TV a player tile is at most two lines: the name on one line, cut short with an ellipsis (full name in `title`), and "Seat held" on its own second line in place of the " · Seat held" suffix, so the strip stays clear of the band for 8 players with 12-character names at 1080p and 720p. Chosen by recommendation; Randy may overrule (OQ-049).

**D-208 · 2026-11-18 · Claude** (P-05; PP-012, DATA-002) — Peek Poker's solo best uses the shell's record store (D-195): version 1, record `{ best }` (non-negative safe integer), `empty()` = `{ best: 0 }`, schema in `games/peek-poker/src/records.ts`. The best is read once at match start into pure state (`bestAtStart`); `save(state)` improves it only for a completed match that was one player from start to finish, otherwise returns `bestAtStart`. An unreadable store sets `recordable: false`: no Best line, no New best, nothing written. `publicView.newBest` is always false; the pure `savedView` sets it only after a successful write, and the TV updates the best line in place without replaying the podium. Review 1's identity `savedView` was withdrawn because it claimed a best before the write. The New best pulse waits until the podium's row entrance has settled, as Rabakz does (D-197). Chosen by recommendation; Randy may overrule.

**D-209 · 2026-11-18 · Claude** (P-05; PP-032) — Peek Poker draws its own final podium (`finalScreen: true`), as Rabakz does. On final screens only the shell's hint ("The leader continues on their phone") gives the hand-off; Peek Poker drops its own line (the scoreboard keeps "Next round in 5 seconds"). Because the shell hint is not scaled with the 1920 × 1080 board, the final board reserves 89 + 55 artboard px at its foot; scaling the hint is C-18.

**D-210 · 2026-11-18 · Claude** (P-05; PP-032) — Phones keep their own Place and Score from the last private view on Results and clear them on the next match, the lobby or a disconnect. The shell selects them by the stat labels "Place" and "Score" (ARCHITECTURE §4) until the private-view contract gains a declared result-stat flag. Tied places travel as string values ("=2"), with no contract change.

**D-211 · 2026-11-18 · Claude** (P-05; PERF-001) — P-05 closes on the diagnostic `peek-poker-console` run at 8 phones through five scoreboards and the podium (perf-r7), as D-198 did for R-06: development build, headless, load 3.1–6.2, median 16.7 ms, max 33.3 ms, 0 frames over 50 ms, 0 long tasks; the slow frames fall in Start preparation and round-1 memorise. Round 8 adds no per-frame work. The assessed full-match run is P-09's. Randy may overrule.

**D-203 · 2026-11-18 · Claude** (R-02; RZ-003, CTRL-003) — When the visible controls are exactly one four-option grid plus at most one single option without a face glyph, and every private block is text, the text blocks go in a 55 px strip above the grid, with 13 px margins and separation and 8 px gaps; the strip reserves the action's width plus 34 px, or 5 px when there is no action. This layout is preferred over side-panel packing, not used as a fallback, and is accepted only if every box lies inside the area and overlaps no other box; other combinations keep side-panel packing. It replaces Rabakz's CSS overrides of placed boxes, so the type-step cap and the conformance check measure the box that ships. Chosen by recommendation; Randy may overrule (OQ-050).

**D-204 · 2026-11-18 · Claude** (R-02; CTRL-003) — Option-label metrics break after ASCII and Unicode hyphens, figure, en and em dashes, slashes and zero-width spaces, and before an em dash; they do not break between a hyphen, dash or slash and a following digit ("Catch-22", "A350-1000", "3/4"), and non-breaking spaces and hyphens stay whole. This keeps the estimate at or below browser wrapping.

**D-205 · 2026-11-18 · Claude, integrator** (R-02 rounds 17–20; CTRL-003; PERF-012; refines D-127) — All targets in one placed options group or interactive grid share one label step: the smallest any of them needs. Each label is measured at 34 px in a hidden probe sized from the placed cell box, with borders, padding, shape and the drawn gap removed (5 or 8 px for grids), at most three lines; the group applies 21 px if any label needs it. Separate controls such as Skip and Lock in are measured on their own. The group container owns the measurement: it measures once, synchronously before paint, when installed; the install is keyed on the group's labels, faces, colour, disabled state, grid size and placed box, so a selection-only update does not reinstall it; ResizeObserver's initial notification is ignored and an already-resolved `fonts.ready` adds no pass; later triggers (placement, font, viewport, group size, shell theme) are batched to at most one pass per frame, each writing all probes, then reading them all, then applying the step; targets with empty labels (face-down cards) are skipped. Measured at 4x CPU in Chromium: Peek Poker 4 × 4 grid 0 ms, Rabakz 1.4–2.1 ms per pass. Reason: a grid mixing 34 px regular and 21 px bold looks broken (R-02 round 16). Cost: one long answer shrinks its short neighbours.

**D-206 · 2026-11-18 · Claude** (R-02; DESIGN §6, D-056) — The bold weight for 21 px option labels applies only to shape-coloured targets and targets with an explicit background colour, not to every 21 px target.

**D-207 · 2026-11-18 · Claude** (A-07b; TR-009, TR-010, TR-062, ART-PIPELINE §3) — The thrown-item shadow is no longer rendered through Cycles. The effect script writes it as an analytic soft ellipse: 23 × 11.5 px radius, alpha .5·(1−r²)², which falls to zero with zero slope at the rim, in palette #2B2118 written as sRGB bytes. The PNG is exactly RGB (43, 33, 24) with peak alpha 127/255. That gives 3.00 : 1 on the light counter and 1.39 : 1 on dark (main: 4.67 and 1.38), with no grain or banding (largest alpha step between neighbouring pixels: 9 horizontally, 17 vertically). The A-07 metadata height rule (scale and opacity 1/(1+height)) is unchanged; at one tile the shadow measures 1.64 : 1 and 1.18 : 1.

Sparks render unlit per D-192 but larger than D-192 said: a 7×9 px #B5371F ring around a 4×6 px #F2B21B core, peak alpha 1. Measured best contrast on cream is 4.4–4.8 : 1 per frame, with 20–38 px at 3 : 1 or more (main: 1.8–2.0 : 1 and none). On dark it is 4.2–4.6 : 1.

Steam and spray gain a faint #2B2118 edge (+.5 px, 18% alpha) that greys the whole lobe slightly. Peak contrast on light rises from about 1.7 to about 2.2 : 1; on dark it falls from about 5.1 to about 4.4 : 1.

Every PNG text chunk is stripped. A full re-render gave byte-identical fire, steam and spray.

Cost: effects atlas +1,278 B transferred and +6,944 B decoded at full size (39,096 B and 181,184 B), and 14,666 B at half. The Tabao Rush round is 2.06 MB (PERF-023 limit 8 MB) and 51.0 MB decoded (PERF-024 limit 256 MB). Randy may overrule.

**D-212 · 2026-11-18 · Claude, integrator** (X-05; REL-004, REL-006) — X-05 part 1 is the automated
half of the browser matrix on this Mac: Playwright Chromium 156 and branded Chrome 157 (channel
"chrome") on the TV, and Playwright Chromium (Pixel 7) or Playwright WebKit 27.2 (iPhone 13) on the
phones. No package is added; the owner installed the WebKit binary. Playwright WebKit cannot stand
in for Safari's networking here. With the local pairing grant (no ICE servers), a same-page loopback
in WebKit gathers no ICE candidates and its data channel never opens, while Chromium opens at once
with an mDNS host candidate (`uat/evidence/X-05-browser-matrix/webkit-rtc-diagnosis/`). In the
matrix, no WebKit phone is ever seated, whether the TV is WebKit or Chrome. The cause inside the
build is not established, and whether real Safari connects is unproven either way. The WebKit runs
therefore show only that supported pages load without the unsupported message, and C-14 shows the
message itself in WebKit. REL-004 and REL-006 stay in progress until Edge, real Safari, iPhone,
Android and TV browsers (K-07, X-09) and Firefox (no runner option yet) are checked. The UAT harness
excuses no request failure for being "cancelled" by an engine; a cancelled request is fixed at its
cause in the slice (X-05 review 2: C-14 had waited for the route's loading placeholder).

**D-213 · 2026-11-18 · Claude, integrator** (C-19; PERF-012, CTRL-003) — The label-cost test measures `measureLabelGroup` and the `observeLabelGroup` install once on each of 7 fresh mounts per game (new container and Preact tree each time; code and font caches are warm, because the renderer's own install pass has run first), and checks the median against the unchanged threshold: under 4 ms at 4x CPU, or 1 ms unthrottled. Every sample must also be at most 3× that (12 ms, inside PERF-012's one frame). The threshold and the throttling are unchanged; the estimator change means a single sample between 4 and 12 ms no longer fails on its own, which is intended: one interrupted sample failed 1 run in 3 at load 5, at a 0.1 ms timer resolution. Precedent: D-148 (median of 5 at 4x CPU). Load shifts the whole distribution (Rabakz median 1.5 ms at load 2, 3.4 ms at load 10), so this check is valid only on a quiet machine; it is a component check and not the 100-observation PERF-012 assessment. Verify evidence (D-213 note): on C-19 at 012ecc93 the full `pnpm verify` test stage ran 4,030 tests green; its one failure was `tools/assets/pipeline.test.ts` killed by its 60 s child-process limit at load 8 (status null; C-20 sizes those limits), which then passed alone (5 of 5), and the stages after the test stage (`pnpm run build` with transfer budgets, `pnpm run trace`) passed when run directly. Every verify stage has therefore passed on this commit, though not in one invocation.

**D-214 · 2026-11-18 · Claude (delegated by Randy, 2026-11-18: "make the decisions for all outstanding questions")** (A-03; TR-061, TR-064) — Of the three committed head renders, round 6 ships for bun, turban and specs; rounds 4 and 5 fail the review gate on bun/specs (0.027–0.178 and 0.008–0.227 against 0.20). The options board (rounds 4, 5, 6 side by side, colour and greyscale, heads 198,428 B vs 202,586 B, round 5 marked failing) is published for the record. Randy may overrule.

**D-215 · 2026-11-18 · Claude (delegated by Randy, 2026-11-18: "make the decisions for all outstanding questions")** (A-05; TR-030, TR-031, TR-010; replaces the "recorded only from Randy's answer" entry drafted in A-05 review 6) — Station cue board: bar A (under the cue) with gold cells on an ink track and the empty-cell outlines kept; the drawn 42 px square cue with a three-tongue flame for on fire; burnt-food smoke as one still frame that rises from the food to below the plaque (the four-frame loop only if the re-rendered still does not read as rising smoke). The 42 px plaque, 4 px border and 10.5 px cell pitch are accepted as sprite geometry at 120 px per tile, not interface spacing. Steam, sparks and smoke are not clipped; the painter order (body, food, fire, effect, progress, cue) draws them behind the bar and the plaque. All options cost within 1 KB of 2.26 of 8 MB and 52.1 of 256 MB. Board: `design-gate/A-05-station-cues/` (published for the record after the round-6 render). Randy may overrule.

**D-216 · 2026-11-18 · Claude (delegated by Randy, 2026-11-18: "make the decisions for all outstanding questions")** (R-15; PLAT-025, RZ-012, DESIGN §6) — Teams during play are shown with one team chip: a full pill in the team colour with ink bold text "Red team" or "Blue team" (phone 21 px on 34 px, TV 34 px on 55 px). Phones carry it in the header beside the nickname on every play view. On the TV the "Answered" row splits at the centre line, red left and blue right as on team setup (D-143), each half led by its chip with the team total; the header is unchanged; reveal names carry their chip and the award reads "+100 to Red team"; scoreboard team panels use the same chip. The word is the non-colour cue, because team colours equal seat colours 1 and 2. Rendered for the record before R-15 merges. Randy may overrule.

**D-217 · 2026-11-18 · Claude (delegated by Randy, 2026-11-18: "make the decisions for all outstanding questions")** (R-16; RZ-009, D-071) — The final round is announced for 4 s on a full TV card: "Final round" at 144 px, "The last question scores double" (or "The last 3 / 5 questions") at 55 px and a "×2" badge, on a 1.618 : 1 panel, crossfading in and out at `slow`. Each final question's header carries a "Double points" chip; phones show "Final round · Double points" during the card. Rendered for the record before R-16 merges. Randy may overrule.

**D-218 · 2026-11-18 · Claude (delegated by Randy, 2026-11-18: "make the decisions for all outstanding questions")** (K-10; PP-005, D-164, D-166, DESIGN §6) — A selected face-down card on the phone keeps the white inset frame and adds a centred tick (34 px cream disc, 21 px ink tick, 5.1 : 1 on the red back), crossfading in from 0.95 over `fast`. A gold outline (2.75 : 1) and a lift (needs blur) were rejected. D-164(1)'s "no mark" means nothing that identifies the card. Randy may overrule.

**D-219 · 2026-11-18 · Claude (delegated by Randy, 2026-11-18: "make the decisions for all outstanding questions")** (T-07; TR-001, TR-004, TR-005, DESIGN §4.3 5A) — The Tabao Rush HUD is board 5A as chosen: Time (m:ss), Score and Stars panels and no Tips line. The tip shows in a 34 px score pop rising from the served card ("+100 · tip +12") and as a line in the round results. Order cards carry no seconds; the patience bar is coloured by urgency and adds a warning triangle in its last quarter. Randy may overrule.

**D-220 · 2026-11-18 · Claude (delegated by Randy, 2026-11-18: "make the decisions for all outstanding questions")** (A-11, T-07; TR-001; supersedes T-07 review's interim text-placeholder entry) — Recipe steps are icons as TR-001 says: each card shows its dish's processes in order, then the container, as 34 px one-colour glyphs (print red-brown #8E2A18) 13 px apart, at most four per card. Eleven glyphs (chop, wok, pot, grill, rice, drinks, mix, spread, plate, bowl, cup) are rendered by a Blender script in A-11 and packed with the round (about 51 KB decoded). T-07 shows a labelled text placeholder until then. Randy may overrule.

**D-221 · 2026-11-18 · Claude (delegated by Randy, 2026-11-18: "make the decisions for all outstanding questions")** (R-19, R-20; RZ-012, RZ-016, RZ-032; supersedes R-08 review's OQ-0xx assumption) — In Rabakz team mode only teams are placed. The TV shows each team's place with its total; the podium has a step per team place (one shared "Tied for first" step when the teams tie), each listing its players by score with no place numbers, names at 34 px or more. The phone's Place reads "1st · Red team". In free-for-all, phones mark shared places with "=" as the TV does. RZ-016 is reworded. Randy may overrule.

**D-222 · 2026-11-18 · Claude (delegated by Randy, 2026-11-18: "make the decisions for all outstanding questions")** (R-19; RZ-032, PLAT-022) — Rabakz's Continue carries no shape, only its words, like Peek Poker's Lock in (D-171); the red cross read as "close". `docs/games/rabakz.md` §3 is updated to match. Randy may overrule.

**D-223 · 2026-11-18 · Claude (delegated by Randy, 2026-11-18: "make the decisions for all outstanding questions")** (P-11; PP-008, PP-009, D-069; closes OQ-052) — Equal hands at the reveal are ordered by this round's points, then by lock-in time (random fills last); seat order is used only between hands equal in all three. The speed winner therefore always sits above the players it beat. Randy may overrule.

**D-224 · 2026-11-18 · Claude (delegated by Randy, 2026-11-18: "make the decisions for all outstanding questions")** (C-18; RZ-032, PP-032, DESIGN §6) — Final and results screens keep ranked names at 34 px or more at 1080p; no game may scale its results body below the type tokens. Space for the hand-off band is found within φ tokens. DESIGN §6's reading-distance line is clarified to say so. Randy may overrule.

**D-225 · 2026-11-18 · Claude (delegated by Randy, 2026-11-18: "make the decisions for all outstanding questions")** (T-14; TR-009, TR-058; closes OQ-029) — Plates and dishes are never thrown. Versus sabo is a hatch on the centre line: a cook places a dirty plate on it and it travels on an arc into the other team's sink. TR-058's wording is changed to match. Randy may overrule.

**D-226 · 2026-11-18 · Claude (delegated by Randy, 2026-11-18: "make the decisions for all outstanding questions")** (C-22; PLAT-009, D-086, D-186; closes OQ-031 and OQ-044) — A host reload loses the running match in every game and restores the room, seats, teams, leader and the last results. Scores carried across a reload are kept per game, not added across games, and no new screen draws them in v1. PLAT-009's wording is changed to match. Randy may overrule.

**D-227 · 2026-11-18 · Claude (delegated by Randy, 2026-11-18: "make the decisions for all outstanding questions")** (F-10; PERF-001, PERF-010, PERF-012, new PERF-040; closes OQ-034; keeps D-100) — New budget PERF-040: a simulation step at 8 players takes at most 1.67 ms at the 95th percentile and 3.34 ms at the 99th (10% and 20% of a 60 Hz frame; measured about 0.005 ms), assessed by `pnpm perf` and blocking. No allocation budget; §2's Tabao Rush no-GC-pause rule stands as written. PERF-001 is assessed on production builds, input delay on development builds. The reference display rate is 60 Hz. Milestone PERF-001 runs use branded Chrome; slice gates may use Chromium. Randy may overrule.

**D-228 · 2026-11-18 · Claude (delegated by Randy, 2026-11-18: "make the decisions for all outstanding questions")** (C-25; PERF-002, PERF-023, D-111, D-113, D-181; closes OQ-036) — The detail benchmark runs once per game per TV during Start preparation behind "Starting…": about a second of the game's busiest scene drawn off-screen, judged by D-111/D-113; "lower" loads half atlases before the round. Games declare an optional benchmark scene in the game contract (ARCHITECTURE §3 updated in the same slice). Randy may overrule.

**D-229 · 2026-11-18 · Claude (delegated by Randy, 2026-11-18: "make the decisions for all outstanding questions")** (C-24; RZ-033, TR-063, D-168; closes OQ-040) — The TV unlocks audio on the landing's "Host a game" click, which becomes a same-document navigation. If audio is still blocked, the lobby header's hint row reads "Click or press a key on this screen to turn on sound" until it runs, and the pause panel's volume row says sound is off; nothing is drawn during play. Rendered for the record. Randy may overrule.

**D-230 · 2026-11-18 · Claude (delegated by Randy, 2026-11-18: "make the decisions for all outstanding questions")** (C-27; CTRL-009, PLAT-021, PP-005, RZ-005; closes OQ-041) — The TV's keyboard or pad seat plays only games with no private phone view (Tabao Rush); in Peek Poker and Rabakz it watches, marked "Watching". If it is the only seat, those games refuse Start with "⟨game⟩ needs a phone. Scan the code to join." Games declare whether a local seat may play. Randy may overrule.

**D-231 · 2026-11-18 · Claude (delegated by Randy, 2026-11-18: "make the decisions for all outstanding questions")** (C-27; CTRL-009, PLAT-006, PLAT-024, D-157; amends D-159; closes OQ-042) — When a phone is seated, the leader is always a phone player (the earliest seated); the TV's keyboard or pad seat leads only when no phone is in the room and then starts with defaults or kept values. The TV keys of D-159 keep working under a phone leader. PLAT-006 is reworded. Randy may overrule.

**D-232 · 2026-11-18 · Claude (delegated by Randy, 2026-11-18: "make the decisions for all outstanding questions")** (X-10; RZ-021, DATA-004; closes OQ-045) — The adapted bank is offered by a "Download our questions (CC BY-SA 4.0)" link on Credits to the files the game already ships; no separate package. Randy may overrule.

**D-233 · 2026-11-18 · Claude (delegated by Randy, 2026-11-18: "make the decisions for all outstanding questions")** (R-20; RZ-016, RZ-032; closes OQ-047) — On the Rabakz free-for-all podium every player tied for a place stands on that step at 34 px or more, the step sized to them within the safe area, and tied players are not repeated below. When everyone ties for first the single step is labelled "Tied for first". Built on C-18 round 4's layout. Rendered for the record. Randy may overrule.

**D-234 · 2026-11-18 · Claude (delegated by Randy, 2026-11-18: "make the decisions for all outstanding questions")** (C-21; RZ-014, PLAT-025, PLAT-008; replaces D-202's hold; closes OQ-048) — A phone joining a running team match is put on the smaller team (equal: the team behind on points; still equal: Red) and plays from the next question with 0; its phone names its team. Randy may overrule.

**D-235 · 2026-11-18 · Claude (delegated by Randy, 2026-11-18: "make the decisions for all outstanding questions")** (R-19; RZ-031, DESIGN §3, §4.4, D-203; closes OQ-050) — The Rabakz phone keeps its built departures from board 4 (Locked out pill and note, "Right" at 34 px, the "Connected" header with Menu, Skip in the play area). The kit pulses a status title only on success (Right, New best). Titles in one status strip share the smallest size any needs at that width. DESIGN §4.4 records the departures. Randy may overrule.

**D-236 · 2026-11-18 · Claude (delegated by Randy, 2026-11-18: "make the decisions for all outstanding questions")** (T-15; TR-063, RZ-033, D-050; closes OQ-006) — Music is synthesised in code: one loop per Tabao Rush venue, 0 KB to download, default Music level 0.4 under Effects 0.8, chosen from a playable artifact by recommendation. Peek Poker and Rabakz have no music in v1, since no requirement asks for it. Randy may overrule, including by adding a music requirement for them.

**D-237 · 2026-11-18 · Claude (delegated by Randy, 2026-11-18: "make the decisions for all outstanding questions")** (R-08; RZ-006) — Only the leader may skip a Rabakz question; in solo that is the player. The R-08 sighting of Skip on every phone did not reproduce. No change. Randy may overrule.

**D-238 · 2026-11-18 · Claude (delegated by Randy, 2026-11-18: "make the decisions for all outstanding questions")** (RZ-005, RZ-006, D-101(d); closes OQ-035) — Before the reveal the TV marks only wrong answers ("Locked out"); a correct answerer reads "Thinking" until the reveal, which follows within 0.25 s. RZ-005 is reworded to say so. Randy may overrule.

**D-239 · 2026-11-18 · Claude (delegated by Randy, 2026-11-18: "make the decisions for all outstanding questions")** (DESIGN §4.4, D-122; closes OQ-037) — DESIGN §4.4 now states D-122's floor for narrow phones. Randy may overrule.

**D-240 · 2026-11-18 · Claude (delegated by Randy, 2026-11-18: "make the decisions for all outstanding questions")** (RZ-010, RZ-011, D-157; closes OQ-039) — `docs/games/rabakz.md` §3 now describes setup as built under D-157: the leader taps settings on the phone; watchers read "⟨leader⟩ is setting up"; teams are chosen in the lobby. Randy may overrule.

**D-241 · 2026-11-18 · Claude (delegated by Randy, 2026-11-18: "make the decisions for all outstanding questions")** (P-06, P-07; PP-008; closes OQ-043) — The reveal keeps the two-row seat-marker block on a shared card; with up to eight markers the rank and corner suit stay readable (P-06 round5-p8/22; P-07 8-phone reveals). Randy may overrule.

**D-242 · 2026-11-18 · Claude (delegated by Randy, 2026-11-18: "make the decisions for all outstanding questions")** (PERF-023, PERF-024, D-193; closes OQ-046) — PERF-023's 8 MB per round applies to one round of any game, with all its assets; RZ-020's 2 MB for a Rabakz match stays as well. No budget is loosened. Randy may overrule.

**D-243 · 2026-11-18 · Claude (delegated by Randy, 2026-11-18: "make the decisions for all outstanding questions")** (A-09; PLAT-004, PLAT-006, PLAT-025; confirms D-200; closes OQ-049) — The setup feedback band and two-line player tiles stay as built. The comparison stills (reserve kept, reserve hidden, band) are rendered for the record. Randy may overrule.

**D-244 · 2026-11-18 · Claude (delegated by Randy, 2026-11-18: "make the decisions for all outstanding questions")** — The five working assumptions in OPEN-QUESTIONS.md are confirmed as working rules; the real-device sign-off of input delay stays with Randy's UAT session (OQ-028). Randy may overrule.

**D-245 · 2026-11-18 · Claude (delegated by Randy, 2026-11-18: "make the decisions for all outstanding questions")** (part of OQ-001) — The four names stay as working names through v1 and nothing is renamed pre-emptively; the trademark and existing-game check stays with Randy before public release (M8). Randy may overrule.

**D-246 · 2026-11-18 · Claude (delegated by Randy, 2026-11-18: "make the decisions for all outstanding questions")** (PERF-010, PERF-011, NET-004, D-014, D-058; part of OQ-028) — PERF-010's clock and 50 ms figure are unchanged; if real phones exceed it, the host moves to a 120 Hz step with step-based rules re-expressed in time. Phones keep sending 60 ticks a second (D-058). D-014's relay estimate is corrected to the measured 22 MB an hour per phone; the 800 GB limit is unchanged. The real-phone run, the HTTPS tunnel and the relay run wait for Randy. Randy may overrule.

**D-247 · 2026-11-18 · Claude (delegated by Randy, 2026-11-18: "make the decisions for all outstanding questions")** (PLAT-011 new, NET-002, DATA-004, D-081, D-089; part of OQ-030) — Recommended for the first deploy: Workers Paid with a US$10 billing alert, the ten-minute limiter hold, all logging off, and a staging probe first. The privacy sentence stays as shipped if the probe shows memory holds; otherwise it gains the stored-for-ten-minutes clause of D-089's fallback. A host kick that blocks rejoining is added as PLAT-011 and built in C-23, rendered for the record. Plan, spend, secrets, staging and public deploy and DNS wait for Randy. Randy may overrule.

**D-248 · 2026-11-18 · Claude (delegated by Randy, 2026-11-18: "make the decisions for all outstanding questions")** (TR-005, TR-006, D-091; part of OQ-032) — D-091's tuning stays as the baseline, judged at T-16 against: 1 star for a first-time crew of 2 to 4 on level 1, 3 stars for clean play, the board not full for over 30 s at 8 cooks, plates a bottleneck only where a level intends it. Settled by playtest. Randy may overrule.

**D-249 · 2026-11-18 · Claude (delegated by Randy, 2026-11-18: "make the decisions for all outstanding questions")** (PERF-001; part of OQ-038 and OQ-034(d)) — Assessed PERF-001 runs need the display in a 60 Hz mode as reported by the system, and the harness assesses PERF-001 only then; the budget and wording are unchanged. Counting work plus dropped refreshes was rejected as a loosening. If a 60 Hz run still fails with no dropped frames, it goes to Randy. Randy may overrule.

**D-250 · 2026-11-18 · Claude (delegated by Randy, 2026-11-18: "make the decisions for all outstanding questions")** (REL-004, REL-006, D-179, D-212; part of OQ-051) — Firefox is checked by hand at X-09; no runner option. A phone whose link has not opened after 15 s says "This phone could not connect to the big screen. Connect it to the same Wi-Fi as the big screen and scan again." with Try again (K-11). Safari and iPhone remain unproven until Randy's real-device runs. Randy may overrule.

**D-251 · 2026-11-18 · Claude (delegated by Randy, 2026-11-18: "make the decisions for all outstanding questions")** (C-15; PLAT-023, DESIGN §6) — The Paused veil tells the leader "Resume or quit to the picker." and others "Only the leader can quit."; disabled buttons are drawn at half opacity with a "Leader only" note. Rendered for the record. Randy may overrule.

**D-252 · 2026-11-18 · Claude (delegated by Randy, 2026-11-18: "make the decisions for all outstanding questions")** (X-01; D-180(g)) — No favicon is added in v1, as no requirement covers it; the UAT harness keeps treating the web origin's `/favicon.ico` 404 as expected. Randy may overrule.

**D-253 · 2026-11-18 · Claude (delegated by Randy, 2026-11-18: "make the decisions for all outstanding questions")** — Every open-question placeholder drafted in issue reviews up to 2026-11-18 is decided in D-219 to D-252; none is added to OPEN-QUESTIONS.md except OQ-052, opened and closed at once. Randy may overrule.

**D-254 · 2026-11-18 · Claude, integrator** (R-08; RZ-001–RZ-016, RZ-032, PLAT-025, PLAT-033) — R-08 closes with two recorded known gaps: PLAT-025 (no team colour during play) and RZ-009 (no final-round announcement). They are named UAT steps that write JSON evidence instead of failing, so the rest of the match is still tested; every other assertion stays a hard failure. In teams, seven phones are seated so the late joiner has a free seat (D-202). The RZ-008 TV streak was found missing at review and moved to R-18. Team-mode placings are D-221. Randy may overrule.

**D-255 · 2026-11-18 · Claude** (X-01; REL-002, follow-up from X-02 review) — The landing's four links (Host a game, Put this on your TV, Privacy, Credits) form one linear list in reading order on both axes: Down and Right go forward, Up and Left go back, and the ends stop without wrapping; there is no spatial (2-D) navigation. An arrow with no landing link and no editable field focused focuses Host a game; Space with the page body focused opens Host a game (as D-156). Enter is the browser's own; Space activates the focused link and ignores key repeat. Arrows and Space with Alt, Ctrl or Meta pass through to the browser. Host a game is focused on mount on the TV layout only (≥ 1001 px, preventScroll), as the legal pages do (D-189), so phones show no ring at load. The landing keeps the shared 5 px ink focus ring (style.css); DESIGN.md names no focus token. The ring crossing the footer pill's edge is left for X-09. Merged without a second verify after main moved on: main's commits since the branch's last merge of main touch no file the branch changes and nothing in apps/web, and the merge was conflict-free (verify passed on the branch at 7a95ec26). Chosen by recommendation; Randy may overrule.

**D-256 · 2026-11-18 · Claude, integrator** (P-10; PP-032; refines D-209) — The Peek Poker scoreboard shown after the last round says "Final scores in 5 seconds"; earlier scoreboards keep "Next round in 5 seconds"; the podium shows neither, leaving the shell's hint as the only hand-off (D-209 otherwise stands). Five seconds matches the rule (scoreboard 5 s after every reveal, `SCOREBOARD_STEPS`). Phone copy stays "Scores on the TV". The hint is a fixed line and does not count down (P-05 behaviour, unchanged). Randy may overrule.

**D-257 · 2026-11-19 · Claude, integrator** (T-07; TR-001, TR-030, DESIGN §6; exception to the 34 px in-play floor for station names only) — On the Tabao Rush TV, a station or crate name that will not fit its tile at 34 px is drawn at the largest TV type token that fits, never below `tvType.label` (21 px). It is never split, never overflows its tile and is never omitted; two-word names wrap first where the band has room (station bands have one line). Names are inset 5 px on each side facing another labelled tile. Dish names on cards, station state words, rejection notes and HUD text stay at 34 px. `tvType.label` is documented as for text nobody must read in play, so this is an explicit, temporary exception: single words such as "Extinguisher", "Cucumber" and "Pineapple" cannot fit a 120 px tile at 34 px without splitting or overflowing, and the A-05 station art and A-06 baked levels are what identify a tile in play. Revisit when A-05/A-06 land. Randy may overrule.

**D-258 · 2026-11-19 · Claude, integrator** (C-18; PLAT-022, PLAT-024, PP-032, RZ-032; refines D-209) — Game-drawn final screens share one hand-off line from the shell, drawn on a 1920 × 1080 layer at the board's `--screen-scale` in an 89 artboard px band at the foot (55 px inset plus a 34 px line, `FINAL_HINT_BAND`). Games keep every final row above the band without scaling text below 34 px at 1080p; Rabakz drops its own "Leader can continue" on the final screen (the scoreboard keeps its automatic-continuation line) and, for an all-tied team final, sets the podium's member and player gaps and the group-label extra gap to 0 (allowed by DESIGN §1) to recover 46 px, keeping the body centred with 55 px margins. Peek Poker's 89 + 55 reserve is replaced by the band. Review 1's top-left body scale was rejected. Untied 8-player team lists sit at a 0 px row gap (legal; carried to OQ-047 polish). Randy may overrule.

**D-259 · 2026-11-19 · Claude, integrator** (C-20; PLAT-030–033, PERF-023, PERF-024; supersedes D-146 for the recipe conformance test) — Conformance tests run whole simulated matches; their run time grows with machine load, and verify failed at load 7–12 when an attack test hit Vitest's default 5 s and the Python asset suite was killed at 60 s. Each conformance test now carries `conformanceTimeout(measuredMs)` from `@kaki/platform/kit`: max(15 s, ceil(4 × the slower of two single runs taken alone at load under 8) s), with the measurement written beside the test and the table in `docs/slices/C-20-conformance-timeouts.md`. The asset-pipeline child gets 156 s (4 × 39 s at load 10.9), its test 13 s more so a kill is reported as a kill, and every Python child in that file reports status, signal and timeout. These are test-runner wall-clock limits for correctness tests, not performance budgets; no PERFORMANCE.md threshold and no global Vitest timeout changed, and no conformance check or scenario was removed. The kit was made cheaper where that was safe (one graph walk per step for size and sharing; phone placement cached after full validation; borrowed-object paths built only on a hit), which roughly halves the fixture tests; the whole-match game tests were not measurably cheaper and rely on the larger limits. Vitest fails a synchronous test only after it returns, so these limits bound slow runs, not hangs. Randy may overrule.

**D-260 · 2026-11-19 · Claude, integrator (delegated by Randy, 2026-11-18: "make the decisions for all outstanding questions")** (R-18; RZ-008, RZ-009, RZ-012, D-216) — The TV shows the streak in the reveal's full-width outcome line, not in seat tiles (a seat tile at 8 players has about 133 px and the name plus points already take 132.6 px). When exactly one player won and their streak is 2 or more, the line adds " · Streak N"; from 3 on it also adds " · +B bonus", where B is 50, or 100 in a final-round question (RZ-009). The text is measured with the line's own 34 px bold token; if it does not fit, the bonus goes first, then the streak; the winner's name is never shortened or squeezed. Several simultaneous winners (a tie, or team-mates together), nobody-won reveals and streak 1 show no streak on the TV; every player's streak stays on their phone. This meets RZ-008's "the big screen shows the streak" for a single winner by this decision rather than to the letter. In team matches a single winner's streak shows as in free-for-all, because streaks are individual (RZ-012); R-15's team chip and team award must keep this line and its measurement. Randy may overrule.

**D-261 · 2026-11-19 · Claude, integrator** (P-11; PP-008, PP-009, PP-010; D-223) — In D-223's tied-hand order, "random fills last" puts a hand with any randomly filled pick after every hand its owner picked in full, including a full pick that was never locked in. Among unlocked hands with equal hand and points, full picks come before random fills, and seat decides only between hands equal in all of these. Randy may overrule.

**D-262 · 2026-11-19 · Claude, integrator** (R-17; RZ-006, RZ-007) — On a Rabakz reveal, a phone with no pick this question reads "Skipped" only when that player's own accepted leader Skip ended the question; every other phone without a pick (idle players, guests when the leader skips, mid-game joiners) reads "No answer". A recorded pick still reads Right or Wrong and takes precedence. The flag is one private boolean per seat, reset each question, and never in `publicView`. Same-step rule: an accepted solo wrong answer from a connected player reveals inside the step's tap loop, so a later Skip in that step does nothing (rabakz.md rule notes: taps in the order received; conformance repeat-taps). Picks, points, streak and reveal timing are unchanged. Considered: "Skipped" for everyone on a skipped question (RZ-007's "a skipped question"); rejected because a guest's own outcome was no answer, and only the leader skipped. Randy may overrule.

**D-263 · 2026-11-19 · Claude** (A-03; TR-061, TR-064) — Only the cap head carries the player or team tint. The board-1 bun's accent ribbon sits wholly inside its hair (kalib.py:208 against :206), so no facing shows it and the seven new heads' masks are empty; the apron carries the colour for every character (DESIGN §4.6). From behind no apron shows, so only the cap cook shows colour there; the seat marker (T-07) carries TR-061's colour clause. Heads are added as sibling `pipeline.*.json` extensions so the published body, cap and items stamps stay unchanged. The review gate also scores the cap tinted in each PLAYER_COLOURS entry (lowest 0.241, seat-3 yellow against specs s).

**D-264 · 2026-11-19 · Claude** (under D-142; A-03; TR-061, DESIGN §6) — The bun is enlarged to radius 0.45hr at 1.35hr above the head centre (head-local in cook_heads.py; kalib.py unchanged), making the cook 1.86 tiles tall. Its knob breaks the outline from s, se and sw, slightly from e and w, and shows as a knob inside the dome from ne, n and nw. Review gate: every pair of heads at least 0.20 greyscale difference in every facing (lowest bun/songkok n 0.230; the 0.25 margin target is missed by that pair and auntie/bun sw 0.249). Board: https://claude.ai/artifact/UBC7KrsbjrgXn5uRMRH4ty (rounds 4, 5, 6). Randy may overrule.

**D-265 · 2026-11-19 · Claude** (under D-142; A-03; TR-061) — The turban is kopi brown #6B4426 (the DESIGN §4.2 console token) instead of board 1's #2F5FA8, which was close to team blue #2F7FD6; it is outside PLAYER_COLOURS and reads brown beside orange, red and blue caps. Board: https://claude.ai/artifact/UBC7KrsbjrgXn5uRMRH4ty. Randy may overrule.

**D-266 · 2026-11-19 · Claude** (under D-142; A-03; TR-061, DESIGN §6) — Specs hair is muted brown #997C63 (a new art colour, not a §4 token) instead of #1F1A17, because bun and specs read as one black dome from behind (round 5: 0.008–0.227). Authored luma 129.8/255 against bun 35.4, uncle 182.0 and turban 76.2; rendered bun/specs 0.927–0.984. The existing secondary #706151 was too close to the turban. Board: https://claude.ai/artifact/UBC7KrsbjrgXn5uRMRH4ty. Randy may overrule.

**D-269 · 2026-11-19 · Claude** (K-10; PP-005, D-218, DESIGN §6) — D-218's 5.1 : 1 is measured against the card back's base colour (#B5371F); over the lighter stripes the disc measures about 4 : 1, above the 3 : 1 needed for non-text marks. K-10's own two-phone stills at 667 × 375 and 844 × 390 replace the planned P-07 re-shoot as the evidence for selected backs. Randy may overrule.

**D-270 · 2026-11-19 · Claude** (C-22; PLAT-009, D-186, D-226) — The host snapshot stores `scores[seat-N][gameId]` under the unchanged key `kaki.host-reconnect.v1`. A results screen adds to the selected game's total once. On read, a snapshot whose scores are one number per seat (from before C-22) keeps its room, seats, leader and last results and has its scores emptied, because those totals may mix games and nothing says which game earned them. Any other score shape fails validation and the snapshot is discarded. ARCHITECTURE updated to match. Left for later (not a v1 risk, since only registered game ids are written): a cap on game ids per seat so the write fallback can never be blocked by scores, and a non-empty guard on the UAT's captured score string. Randy may overrule.

**D-267 · 2026-11-19 · Claude, integrator** (K-11; REL-006, D-250) — The 15 s could-not-connect window is measured from the start of a join, and only for a phone that has never been seated in that page. A phone that was seated keeps Host disconnected and the hold-over states. For a never-seated phone, the driver's host-absent signal shows Joining the room…, not Host disconnected, since there is no seat to rejoin. Once shown, the advice stays through automatic retries and the reconnect hold window ending; it gives way only to a seat or a terminal state (room closed, room full, out of date, cannot connect, replaced). Can't reach the room (pairing server unreachable) keeps its own copy and does not start the window. A screen lock during connecting keeps the original deadline. Try again starts a new window. Randy may overrule.

**D-268 · 2026-11-19 · Claude, integrator** (X-10; RZ-021, DATA-004; applies D-232) — The game ships its question bank only inside a hashed JS chunk, so the build also writes `/rabakz/questions.json`, which Credits offers as `kaki-arcade-rabakz-questions.json`. It is made from the same validated bank in the same build (no second build or validation, no separate package), a second copy in another format. It holds only the adapted Open Trivia Database (`otdb-`) questions, 2,342 today, and their CC BY-SA 4.0 notice (source, licence link, what was changed, same-licence offer), because CC BY-SA 4.0 covers only those (CREDITS.md). The Singapore pack and other Kaki Arcade-written questions are not in the file and are not offered under that licence unless Randy says so. The file is never preloaded. It counts against the PERF-022 deploy-shell figure (+151,868 B gzip, 684,398 of 1,500,000) and is not exempted. Serving the path on production hosting is checked when web hosting exists. Randy may overrule, including by licensing the Singapore pack too.

**D-271 · 2026-11-19 · Claude, integrator** (T-07; TR-030, TR-031; closes D-215 on the TV) — Each station shows a 44/42/34 plaque with five glyphs (empty, working, done, fire, burnt) and an eight-cell bar, with no text or ring. Draw order: fire 19999.5, cue 20000, rejection note 20002, seat markers 30000. Randy may overrule.

**D-272 · 2026-11-19 · Claude, integrator** (T-07; TR-030, TR-061; A-05 anchors) — Cue anchors are taken relative to the A-05 root [96,128] at tile/120 scale on the tile centre. North-wall cues sit above the counter in the screen margin, as in the A-05 art; their pulse box is clamped to the 5 px screen safe area, all other cues to the level box. The seat marker's x always equals its cook's x. Its y is min(normal + 54.5, max(normal, band + 26)), where the band is the lowest cell bottom over every north station that can show a cue; the cap keeps the disc's centre at feet −62 or higher, above every head socket, and the disc may then touch the bar's border. The fallback is used only by levels of 8 rows or more; no fixture level uses it, and a 7-row level would bring a north cue near the dev caption. The disc has a 2 px ink edge, at least 3 : 1 by token against caps and floor; it renders at about 2.9 : 1 at 1280 (JPEG), left open as a should-fix. Why: rounds 10 and 11 showed a per-cue push either jumps or covers the cook. Randy may overrule.

**D-273 · 2026-11-19 · Claude, integrator** (T-07; TR-004) — The rejection note is sized to its text at 34 px and placed once when the rejection appears, inside the level, clear of cards, HUD, cooks, every visible cue at pulse size and every counter-item spot; then it holds. The text is the round-7 sentence for each code. Randy may overrule.

**D-274 · 2026-11-19 · Claude, integrator** (T-07; TR-001; extends D-220) — Recipe steps use `tvType.label` (21 px), up to two lines, until A-11's step icons. Randy may overrule.

**D-275 · 2026-11-19 · Claude, integrator** (T-07, A-05; TR-030) — The cue gold is #E0A63A, taken from `THEMES['peek-poker'].accent.fill`, equal to A-05's unlit cells (round 8), until A-05's packed cue sprite replaces the drawn placeholder. Risk: a change to Peek Poker's accent would recolour Tabao Rush cues until then. Randy may overrule.

**D-276 · 2026-11-19 · Claude, integrator** (T-07; TR-001) — Placeholder steps are capitalised words separated by a single space; " · " needs three lines on a 123 px card by mock measure (not checked in the real font). Placeholder until A-11. Randy may overrule.

**D-277 · 2026-11-19 · Claude, integrator** (F-10; PERF-040, PERF-001; keeps D-100, D-227, D-249) — **Sample minimum:** PERF-040 is judged per game on at least 10,000 eight-player step samples (about 100 in the top 1%), gathered after one warm-up match by repeating complete matches on successive seeds from 808. This is a validity minimum, not a budget. A module that cannot seat eight players fails. **Contention:** contention is read at the start and end of the run. If either is detected (one-minute load above the logical CPUs), a pass becomes "not assessed" and a fail stays a fail. Either way the run exits non-zero, as browser scenarios and the controller check do. "Unknown" contention does not block; a quiet machine remains the integrator's duty. **60 Hz guard:** a 60 Hz mode is a reported rate within 59.94–60.06 Hz inclusive. The guard passes only when every online display reports a rate, all report the same qualifying rate, and the rate is unchanged at round end. A display with no reported rate (the built-in panel) gives "not assessed". A Chromium pass is slice-gate evidence only. No budget changes. Randy may overrule.

**D-278 · 2026-11-19 · Claude, integrator** (under D-142; A-05, A-07, T-07; TR-010, TR-030, TR-031; amends D-191) — Station art covers only the states the rules reach (wok, pot, grill, rice: all five; chop, drinks, sink, plating: empty, working, done, on fire; bin: empty, on fire; serving, dish rack, return counter: empty). Fire has its own anchor [96,120], so A-07's fire origin [48,77] lands low on the station and the flame clears the plaque by at least 4 px. D-191's 'effect point' now means this fire anchor. Steam and sparks start at the effect anchor [96,77] and are not clipped. The painter order (body, food, fire, effect, progress, cue) draws the bar and plaque over them, so working steam is mostly hidden (114 / 170 / 150 / 179 of 187 px visible on wok / pot / grill / rice). Closed vessels show no food. The bin has a light lip. All overlays share root [96,128]; named anchors are feature positions, not offsets; half detail halves every anchor and draws at 2×. The convention is in docs/ART-PIPELINE.md, Station frames. Randy may overrule.

**D-279 · 2026-11-19 · Claude (delegated by Randy, 2026-11-18)** (A-05; TR-030, TR-031; closes D-215's open conditions) — Burnt-food smoke ships as the four-frame loop at 8 fps, because the still did not read as rising smoke; reduced motion shows smoke-2. The bar's cells, track and marks are rendered unlit, so the gold is #E0A63A, matching T-07's placeholder (D-275), and the ink is #2B2118. In greyscale, filled cells read about 171 and empty cells about 230 with an ink mark of about 37. The 42 px plaque, 4 px border and 10.5 px cell pitch are sprite geometry. The φ plaque is for the board only and is not packed. Accepted as-is from review 9: the plaque ring stays lit, a slight brown step from the unlit track; the crate's ink rails fade on a very dark floor (for the A-06 scene review); kalib's AgX look assignment still fails and is caught, guarded by test_committed_progress_palette. Randy may overrule.

**D-280 · 2026-11-19 · Claude (delegated by Randy, 2026-11-18)** (T-08, T-08b, T-17; TR-020, CTRL-007) — The Tabao Rush controller (T-08) ships with the stick and the A, B, X, Y and Start buttons on K-04's parts, without waiting for tilt and shake (K-06), which needs Randy's real-phone capability check (S-05). The optional wok shake moves to a new issue, T-08b, after K-06; the button stays its fallback, so no rule changes. This unblocks the first end-to-end round (T-17) and everything after it. Randy may overrule.

**D-281 · 2026-11-19 · Claude (delegated by Randy, 2026-11-18)** (A-06, A-06b; TR-050, TR-052, TR-057) — A-06 is split. Only two level layouts exist today (the kopitiam first shift and the zi char test kitchen in `games/tabao-rush/src/levels/catalogue.ts`); the other six co-op levels and the three arenas are designed in T-11 and T-14. A-06 now builds the background pipeline (bake from a level definition, export and check the collision map and anchors) and those two backgrounds, with the venue look put to Randy as a board, so the first end-to-end round (T-17) has real art. A-06b renders the rest through the same pipeline after T-11 and T-14. Randy may overrule.

**D-282 · 2026-11-19 · Claude (integrator, C-27 review; delegated by Randy, 2026-11-18)** (C-27; CTRL-009, PLAT-006, PLAT-021, PLAT-024; amends D-230 and D-231) — (1) Copy: with only the TV seat, a watch game's start screen heading reads "Waiting for a phone", the hints drop "Enter: start", and the feedback band carries the one message "⟨game⟩ needs a phone. Go back and scan the code in the lobby to join." (replacing D-230's "Scan the code to join.", because no code shows on the start screen; Back goes start → picker → lobby, where the code is). The tile shows no minimum-player reason and is not aria-disabled; Select and the tile use the same participation count; "N of 8 players" still counts every room seat. (2) Leadership: after the leader grace (10 s) or restore wait, the leader is elected from connected phones in seating order; when no phone is connected, any connected seat, the TV seat included, leads, and a connected phone takes the lead back. For leadership, "seated" in D-231 and PLAT-006 means connected: a held (disconnected) phone neither leads nor blocks the TV seat from leading, so the host is never stuck (PLAT-024). Snapshot capture uses the same rule. (3) A held phone still counts as a game player for Start (held seats count as seated), so a TV seat beside a held phone may start a watch game; the refusal applies only when no phone seat exists. PLAT-006's wording ("leads only while no phone is seated") should read "while no phone is connected": logged in OPEN-QUESTIONS for Randy. Randy may overrule.

**D-284 · 2026-11-19 · Claude, integrator (A-11 review; delegated by Randy, 2026-11-18)** (A-11; TR-001; extends D-220) — Step icons take only their coverage (alpha) from Blender; `ink_png` writes the RGB as exact #8E2A18, and the packer gives half detail exact ink and normalises each frame's alpha to a 255 core, with the ink read from the set's options rather than hard-coded. Glyphs sit inside a 2 px clear margin (1 px at half) and are centre-anchored at [17,17]. The distinctness gate requires at least 6% of the 34 × 34 box to differ between every pair, after aligning for shifts, at full detail and at half detail reconstructed to 34 px; it catches near-duplicates, it does not prove recognition. The glyphs are for light order cards only (1.87:1 on the dark ground), so T-07/T-18 never draw them on a dark ground. Spread is the weakest glyph and is the first to redraw if the 3 m check finds it unclear. D-283 is reserved for R-15. Randy may overrule.

**D-286 · 2026-11-19 · Claude, integrator (T-18 review; delegated by Randy, 2026-11-18)** (T-18; TR-040, TR-041; reads ART-PIPELINE §10). (1) The TV renderer reads `composition`, `servedComposition`, `contentCompositions` and `portionScales`. `containmentFootprints` is validation data and is not read; `bakedOutline` means the picture already carries its ink, so no outline is added — the T-18 backlog row's "containment footprints, outline flags" therefore add no code. (2) The reader works only in full-resolution source coordinates (89 × 89 canvas, anchor [44.5, 44.5], manifest `rect` and `trim`); no anchor is halved, and half-detail textures draw at twice the sprite scale. (3) Item layers share one depth with a small per-layer offset; held items keep the cook's hands-in-front convention. (4) Each pooled item has a fixed number of draw records, derived from the largest reachable composition (9); layers past it are counted as overflow, not dropped silently. A held dish is mostly hidden by the cook's cap and hand at game size; that is carried to T-17 and the 3 m TV check, and any fix (larger or offset held items) goes to Randy as a board. Randy may overrule.

**D-289 · 2026-11-19 · Claude, integrator (C-25 review; delegated by Randy, 2026-11-18)** (C-25; PERF-002, PERF-023; amends D-113's cache key; under D-228). The benchmark scene is an optional host-only `GamePresentation` (`benchmarkScene`, `loadBenchmarkAssets`), separate from the pure `GameModule`; each frame it forces its drawing work at viewport × devicePixelRatio. Start runs it after round assets and before the host screen mounts, through the platform's `runDetailBenchmark`: 1 s of rAF intervals after 5 warm-up frames, with a 1.4 s wall time-out. A visible run with fewer than two intervals counts as Lower with the Lower budget unmet, and is cached. A hidden page, an invalid sample, a cancel or any benchmark error falls back to Full, uncached; a failed half-atlas load still fails Start. The verdict is cached per game in the platform host store (`detail-benchmark-<id>-v2`), keyed by user-agent hash, screen width × height and devicePixelRatio. Unlike D-113 it does not run the idle-cadence probe or key on refresh rate, because the probe costs about 0.5 s on every Start; a TV that switches between 50 and 60 Hz keeps its verdict until the setting changes. On Lower, a real game's scene must release its full benchmark resources before Ready (owed by T-17). Randy may overrule.

**D-290 · 2026-11-19 · Claude, integrator (R-16 review; delegated by Randy, 2026-11-18)** (R-16; RZ-009, RZ-030; settles D-217's open details; DESIGN §4 4A, §6) — The final round as merged. (1) The ×2 badge is plain text in the mono face at 144 px, with no chip or extra treatment, so the panel keeps one surface treatment. (2) The "Double points" chip (34 px, chip tokens) stays on each final question's header through its reveal, not only while the question is open, so the doubled award is explained when it lands. (3) Into and out of the card, the screen change is DESIGN 4A's paired crossfade at `slow`: the incoming screen fades 0 → 1 above the outgoing screen, which stays fully drawn and is removed when the fade ends; reduced motion has no fade. This departs from DESIGN §6's "exits about 20% shorter": a shorter fade-out of the outgoing screen would expose the plum ground mid-change and break §6's "no blank frame". Randy may ask for a timed exit instead. (4) Every Rabakz screen change isolates its screen layers (`.rz-block { isolation: isolate }`), so the incoming screen always draws above the outgoing one; before this the outgoing question's z-indexed option layer could draw over an incoming card or podium. Crossfade timing is unchanged. (5) Eight-phone R-08 full-match runs may use `--max-mb 18` instead of docs/UAT.md's default 12 MiB (the four 1920 × 1080 card and podium strips are about 1.8–1.9 MB each; the r16 runs used 16.8 and 15.9 MB); single-phone runs keep the default; superseded run folders are removed when their replacements are committed. The hand-off line drawing over the outgoing screen before the final-results crossfade belongs to C-28. The screen's outgoing exit animation is dead code (the outgoing layer is inert) and its unit test mocks `closest`; a follow-up removes it. Randy may overrule.

**D-291 · 2026-11-19 · Claude, integrator (T-07b review; delegated by Randy, 2026-11-18)** (T-07b; TR-061, TR-001; amends D-271, D-272, D-276) — Seat markers draw at z 30000 plus the cook's screen y, so the nearer cook's marker is on top; everything else in D-271's draw order is unchanged. The disc has a 3 px console-ink edge at radius 19.5 (outer 21), replacing D-272's 2 px edge; on lossless 1280 captures the edge/cap contrast is 3.58:1 (seat 1) and 3.30:1 (seat 5). The numeral is centred on its measured canvas ascent and descent. At the rules' minimum cook separation (0.36 tile) two markers may overlap: a vertical pair at the north band sits 33.66 px apart, an 8.3 px overlap with both numerals clear; swept over every angle, the nearer disc's edge covers the far numeral's glyph box by at most 1.92 px. This is accepted because the numerals stay legible, and pushing markers apart would break "marker x equals cook x" (D-272). Recipe-step placeholders are now checked in the real browser font (`text.dom.test.ts`), closing D-276's "not checked in the real font". Randy may overrule.

**D-292 · 2026-11-19 · Claude, integrator (A-06 review 3; delegated by Randy, 2026-11-18)** (A-06; TR-050, TR-057; extends D-281) — (1) Default look. The two level backgrounds ship the Terrazzo look until Randy chooses from the A-06 board (https://claude.ai/artifact/P83XXGhgt7WvVbrHAuzzYX). Tile and Golden stay rendered but are never preloaded. Choosing a look changes only the set's folder and look in assets/src/pipeline.levels.json; the render jobs stay. Golden differs from Terrazzo only in the counter-front band (cream : jade 1.618 : 1 against about 1.86 : 1, about 3 px on screen; 3,320 and 3,809 pixels differ by more than 12 levels). (2) Floor band. A Terrazzo or Golden render passes only if its empty floor at full resolution, measured by tools/assets/level_floor.py --crop 800 450 1100 550, has a greyscale standard deviation of 3–9 levels (0–255): visible depth, never louder than cooks and items. test_level_pipeline.py checks the committed renders. Measured: kopitiam 4.78, zi char 4.35. The band does not apply to Tile, whose treatment is its joints (2.36 and 1.51). A new venue picks a crop clear of fixtures and shadow. (3) Venue colours. Trim jade #5E9C84 (VENUE_JADE) and the zi char floor #E6DCC3 are defined in tools/blender/levels.py and kept out of station_geometry.PALETTE, so A-05's approved station renders and stamps do not change. They are art colours, not UI tokens (DESIGN §4.2). (4) Bodies. Only static fixture bodies are baked. Carried and consumable items (the extinguisher today) are never baked; their tile keeps a counter with an inset steel top inside the trim edge. Low bodies (the crate) have no counter surround. Plates inside A-05's static bodies are baked for now (OQ-055). (5) Frame. The floor top ends at y=826; the slab's front edge shows to about y=835, about 46 px above the HUD cards. Randy may overrule.

**D-293 · 2026-11-19 · Claude, integrator (A-02d review; delegated by Randy, 2026-11-18)** (A-02d; TR-060; amends the A-02d backlog wording). The cook's walk and carry-walk take the proposed gait from the rendered current-against-proposed board (artifact 7rXBPszMUUozLTHPRgprtz; source docs/design-gate/A-02d-cook-gait/). As built in tools/blender/cook_gait.py: (1) the spine translates on a once-per-stride circuit of ±0.05 tiles sideways and ±0.05 tiles fore-and-aft and rotates ±0.04 rad in pitch and yaw (no roll); the backlog's "about ±0.10 rad" was not used, because the torso shift carries the sideways read and larger rotation broke the 6 px head-anchor limit. (2) Bob 0 to 0.03 tiles, once per stride (lowest frame 0, highest frame 4), so the two steps differ by about 3.6 px at 120 px per tile. (3) Walk arm swing falls from ±0.18 to ±0.06 rad, so the arms do not cancel torso travel in the east-facing projection; carry arms keep the fixed hold and ride the torso. (4) Keys smoothstepped with zero velocity at each key: no overshoot; head upright. Feet, stride, counts, fps and frame size unchanged. (5) The gait lives only in the walk jobs: cook_walk.py loads cook_poses.py into a private namespace; cook.py, cook_poses.py and the other cook jobs stay byte-identical, so none is restamped. (6) Walk gate (cook_strips.py --check-motion): each foot ≥ 15 px, each hand ≥ 8 px, head sideways ≥ 8 px, opposite-phase change ≥ 1.5 × idle, 8 facings, both walk actions; all pass (E/W head sideways 8.8 px). Cost: cook sheets +62,440 B transferred and +1,838,304 B decoded; Tabao Rush round 2,491,936 of 8,000,000 B and 57,289,584 of 256,000,000 B decoded. Cook-body page 2 grows from 1560 × 1954 to 2046 × 1954. The walk gate also holds each head-anchor step within 6 px (largest 5.56 px) and fails on a missing walk landmark. Randy may overrule; the board's alternative is main's current gait.

**D-294 · 2026-11-19 · Claude, integrator (C-24 review; delegated by Randy, 2026-11-18)** (C-24; RZ-033, TR-063; settles D-229's open details; DESIGN §4.2, §6)

The TV sound unlock as merged.
1. Host a game stays an `<a href="/host">`. Only an unmodified primary click is intercepted: it starts the shared engine synchronously, then calls `pushState` and fires `popstate`. The engine is module-scoped and survives landing → host and Back. It is never closed by the lobby's unmount.
2. One capture-phase callback on click and keydown is removed while the context runs. It is re-armed on any other state (suspended, or WebKit's interrupted). A game pad is not a gesture, so a pad-only TV stays blocked until a click or key.
3. While blocked, each pause level row keeps its grid:
   - the number column (`--ka-space-55` + `--ka-space-13`, enough for "100") is left empty;
   - "Sound is off" (body font, `aria-valuetext`) takes the row's second line, which is `--ka-type-34` × `--ka-line-body` tall in both states;
   - the bar is hidden.
   So nothing moves on unlock. In return, the running row is about 37 px taller than R-07's, and the 1080p panel is about 740 px instead of 668 px. The bar sits centred in that line.
4. The swap is a same-frame state change, with no new motion.
5. Chromium 156 in UAT does not block a context created without a gesture. The block is shown by DOM and unit fakes, and by suspending the context programmatically. A real TV is checked on X-09.
6. The UAT measures pause rects only after finite animations finish, because the popover's 0.95 entrance gave sub-pixel differences. The DOM test compares rects with no wait under reduced motion.

Shown to Randy as a side-by-side board (https://claude.ai/artifact/6M8MpCePLFZ5yfXzCiSc31). Randy may ask for R-07's tighter running row or a placeholder in the empty column instead. Chosen by recommendation; Randy may overrule.

**D-295 · 2026-11-19 · Claude, integrator (R-20 review; delegated by Randy, 2026-11-18)** (R-20; RZ-012, RZ-016, RZ-032; refines D-221 and D-233; supersedes D-258's zero-gap clause)

The Rabakz final podium as merged:
1. One step per place holds all its players in 55 px rows at 34 px with a 0 px row gap. This replaces D-258's tied-team zero member and player gaps and its untied 0 px list gap; steps keep 144, 89 and 55 px surfaces.
2. In teams only teams are placed, by authoritative team totals. A total may be lower than the sum of its members, because a question scores once per team (RZ-012). The screen never adds up members.
3. The team header stays C-18's 55 px colour mark plus the 34 px bold name, with the total in "pts" below. The full-width team-colour pill tried in round 1 was dropped rather than put to Randy. Whether the podium takes R-15's team chip is left to Randy as a rendered board.
4. Podium individual scores drop the repeated "pts" (kept in the accessible label); team totals keep it.
5. Team totals count up from the previous standings, like player scores.
6. Every results title, scoreboard included, reserves 13 px below its 55 px line, because the display face's scroll box measured 65 px in Chromium.
7. The final header is an `h1`, as on the other results screens (R-16).

8. The 8-player free-for-all and late-joiner scoreboards are checked at 1920 and 1280 (round 5). Randy may overrule.

**D-287 · 2026-11-19 · Claude, integrator (T-09 review; delegated by Randy, 2026-11-18)** (T-09; TR-064, TR-056, CTRL-003, CTRL-009, PLAT-008; reads D-231, D-282).
1. **TV seat in pickers.** A keyboard or pad seat at the TV takes part in a phone picker through the generic local mapping.
   - A press of Space, Enter or pad A taps the first single-option control whose audience includes the seat, if that control is not disabled.
   - Each press counts once. Key auto-repeat is ignored. A key or button already held when the seat's input is bound is not counted until it is released. Presses count only once round preparation has finished.
   - A fresh key press is kept until the next input sample, so a quick tap between two samples still counts once.
   - The tap goes through the same authenticated, revision-checked action path as a phone.
   - In the Tabao Rush cook picker the seat keeps its seat-order default and readies.
   - No game-specific code goes into apps/web or the packages.
2. **Picker joiners.** They play the whole first round but are marked joinedMidGame, because platform conformance treats any join after step zero as mid-game; results may flag them.
3. **Kit selection crossfade.** It applies to every cell of a grid in which any cell declares a picture, and to single-option controls.
   - Its outgoing snapshots are inert and aria-hidden and carry `ka-layout-ghost`.
   - They lose `aria-pressed`, `data-state`, `data-target` and `data-control`.
   - Other grids and option groups change state without a crossfade, as before.

Randy may overrule.

**D-285 · 2026-11-19 · Claude, integrator (C-21 review; delegated by Randy, 2026-11-18)** (C-21; RZ-014, PLAT-008, PLAT-025; implements D-234; replaces D-202's hold for games that name a team). (1) A game may implement optional, pure `joinTeam(state) → TeamId`; only a game that declares `midGameJoin` and implements it admits a phone to a running team match, and a team game without it keeps D-202's hold. No `GameMeta` field is added; the host reads admission from the loaded module when Start succeeds (`allowsRunningJoin`) and keeps it for pause and resume. (2) The session leaves an unassigned newcomer out of the game, asks `joinTeam` for one newcomer at a time after the normal joins and output, remembers the request by seat token until the room seat carries a team, and the host records it with the room's existing `team` event; `join` then runs with `player.team` set and is recorded with it, so replays stay deterministic. (3) Rabakz counts the players in its state (including any within their two-minute hold) for team size and uses `teamScores` for points; ties go to Red. (4) Until R-15's team chip lands, a late team joiner's private view ends with "You're on Red team" / "You're on Blue team" in every phase; R-15 removes this line when the chip appears. (5) The conformance kit places newcomers through `joinTeam` when a game has it, and a team request that has not landed by the next sync is asked again, so it cannot block later newcomers. (6) The C-21 UAT advances the paused TV clock to apply answers and settle the count-up before stills. Randy may overrule.

**D-296 · 2026-11-20 · Randy (home test, 2026-11-20)** (P-12; PP-004) — Randy, after playing on the TV: "The common cards should be covered until the countdown finishes. Only when the grid cards are covered then the common cards are open." PP-004 now reads: the 3 shared cards are face down while the grid is shown, flip face up as the grid flips face down, and stay face up for the rest of the round. Built as P-12. (Integrator's note: Randy asked for this change in chat; this entry records his words.)

**D-297 · 2026-11-20 · Randy and Claude, integrator** (K-12; CTRL-004) — Randy asked whether the browser's top bar can close by default when the phone turns sideways. Browsers allow a page to hide its bar only after a touch, so on Android Chrome the controller's first touch in landscape enters fullscreen with navigation UI hidden, and turning back to portrait leaves it. A web app manifest (`display: fullscreen`, landscape) makes "Add to Home screen" open with no bar. iPhone Safari offers no page fullscreen, so on iPhone only the home-screen route hides the bar. This falls within CTRL-004 ("fills the screen"); no PRD change. Randy may overrule.

**D-298 · 2026-11-20 · Randy (home test)** (PLAT-034, PLAT-007) — Randy: "I couldn't find the qr anymore because the game was on going. But I entered the same code and my name became randy 2 instead of randy. We need it make it easier for players to reconnect." New PLAT-034: joining again never makes a new player. The same phone (device id from C-23) goes straight back to its seat; another browser can pick its name from the room's disconnected seats (only seats that are disconnected, so nobody can take a connected player's place). A disconnected seat is held until the running match ends, beyond PLAT-007's 2 minutes. The room code stays readable on the TV during play; its placement is a design choice put to Randy as an artifact. Built as C-29 after C-23 merges.

**D-299 · 2026-11-20 · Randy** (PP-033, PP-011) — Randy: "we could have two modes, one where it gets more difficult each round (which is currently how it is) or one where the timing stays constant for each round." Asked what stays constant, Randy chose round 1 every round: Steady mode gives every round 20 s to memorise and no twist. Rising stays the default. A setup choice for the leader beside Rounds. Built as P-13.

**D-300 · 2026-11-20 · Randy** (PP-034, RZ-035, TR-063) — Randy asked for background music in the games and chose original music for all three: one loop each for Peek Poker and Rabakz and one per Tabao Rush venue (TR-063), composed for Kaki Arcade by a script in the repo so every track is original and reproducible, played through the existing Effects and Music levels. Two or three style samples go to Randy as an artifact before the full set is made. Built as A-12 (composer and samples), then wired per game.

**D-301 · 2026-11-20 · Randy, details by Claude, integrator** (PLAT-035; PLAT-023, PLAT-034) — Randy: "Maybe we should also pause the game if someone disconnects." Built with C-29. Details (Claude's recommendation, delegated 2026-11-18): the pause starts after 3 seconds without the phone, so a Wi-Fi blip does not stop play; the TV shows "Waiting for ⟨name⟩ to rejoin" with the room code in large type (this also gives PLAT-034's code during play); when every missing player is back the game resumes after a 3-2-1; the leader can choose "Carry on without them" (in Tabao Rush their cook stands still; in Peek Poker and Rabakz they are skipped as today); their seat stays held until the match ends. The lobby, scoreboards between rounds and the final screen do not pause; a drop there is shown only on the seat. The paused simulation does not step, so `step` stays pure. Randy may overrule.

**D-302 · 2026-11-20 · Claude, integrator (C-23 review; delegated by Randy, 2026-11-18)** (C-23; PLAT-011, PLAT-024, CTRL-009; settles D-247's build details; DESIGN §4.3, §6; OQ-054)

Removal as merged:

1. **Who can remove.** The host can remove any phone player, including the leader. The connected leader can remove anyone but themselves. Each request is bound to the sender's connected seat and checked against current leadership; a request from anyone else is ignored and reaches neither the game nor team setup. Removal frees the seat through the ordinary leave path: the running game's leave hook, then leader election. The TV's own keyboard seat has no Remove.
2. **Contract.** `hello` and `resume` carry an optional `browserId`: a random 32-byte hex id in localStorage `kaki.device`, with a per-tab id when storage is denied. `refused` gains `removed`. The leader receives a `room-players` view containing only seat numbers and names, never the TV's own seat. `room-players` is a reserved view kind and sits outside the private-view revision space: the view channel neither bumps nor stores its revision, and netcode's `sendHost(message, revisioned = false)` neither de-duplicates nor fences it. Removal is an `action` whose data is `control: 'remove-player'`. There is no new wire message and no pairing-server change.
3. **Block list.** The host keeps removed browser ids and seat tokens in a private block list in the room snapshot, keeping the last 64. A match on either is refused on join and on resume. A connected removed phone is sent the refusal before its channel closes, and its phone stops retrying.
4. **Accepted v1 limits.** A private window, cleared site data, or a modified client that omits `browserId` can join again. The block is per room. This meets PLAT-011 against ordinary rejoining only.
5. **TV layout.** The confirmation opens inside the same seat card. The card rows, in board px:
   - seat number 55;
   - name, up to three 34 px body lines (135.34 available against 132.6 needed);
   - status with Remove 55;
   - Leader 44.2 (34 × 1.3);
   - 5 px gaps and no block padding.

   Card height (310.54) does not change and the card ends at 1025, inside the 55 px safe margin. Remove and the confirmation buttons are at least 55 px tall with 21 px type and an inset focus ring. Occupied-seat status text, Remove and the confirmation text are 21 px: below DESIGN §6's 34 px reading floor, which is written for play, results and final screens. This is legible on a large TV from 3 m but small, and goes to Randy with OQ-054. Empty seats and the TV seat keep 34 px text and icons.
6. **Phone.** The phone list is a column of 55 px rows that scrolls natively (secondary column, 1.618 : 1 in landscape). The selected row expands into the column through a mask, starting at scale 0.95 with ease-out base timing; the exit is shorter; reduced motion has no animation. The leader's own row is listed but cannot be removed; whether it should look different waits on a copy decision.

Randy may overrule.

**D-303 · 2026-11-20 · Claude, integrator (A-12; delegated by Randy, 2026-11-18)** (A-12; PP-034, RZ-035, TR-063; D-300) — Tool dependency: the music composer (`tools/music/`) is pure Python 3 standard library and renders WAV itself; the system `ffmpeg` (Homebrew 8.x, libopus and AAC) encodes the loops to Opus in WebM and AAC in M4A at build time only, as Blender is used for art. Nothing ships ffmpeg and no npm or Python package is added. Each loop must stay well inside PERF-023 (≤ 8 MB a round, all assets). Randy may overrule.

**D-304 · 2026-11-20 · Claude, integrator (C-28 review; delegated by Randy, 2026-11-18)** (C-28; PLAT-022; DESIGN §4 4A, §6; follows D-290)
- The shell's final-screen hint enters with the game's final screen on DESIGN 4A's crossfade entrance: opacity 0 → 1 at `slow` with the in-out curve, started when the hint mounts. It is not a separate ease-out entrance.
- On Rabakz the final screen is a 4A crossfade, so the hint and the podium fade together (strip 86 in `c28-ffa3`). On Peek Poker the final board redraws with ease-out row entrances. There the hint keeps the crossfade timing so it looks the same in both games. This departs from §6's "entrances ease out" for this one line.
- The hint fades only once while the final screen is up. When the screen leaves, it stays at full strength with the outgoing screen, as in D-290 (3).
- Reduced motion shows it at once. The finished entrance keeps `fill: both`, and the layer rests at opacity 1.
- Randy may overrule.

**D-305 · 2026-11-20 · Claude, integrator** (P-09; PERF-001, PERF-010, PERF-012; keeps D-100, D-227, D-249, D-277)
- Peek Poker has no single round of three minutes: one round is about 45–60 s. For PERF-001 its marked window is the whole match, from the first memorise phase appearing on the TV until the final podium appears. This is a measurement window, not a rules or budget change. The 180 s and 600-frame minimums still apply.
- The scenario holds each pick phase open for 15 s of its 20 s timer.
- Two runs are needed: a production build in branded Chrome for frames only, which assesses PERF-001; and a development build for PERF-010 and PERF-012, using timing hooks that exist only when `import.meta.env.DEV` is set and the perf harness installs them.
- Local browser contexts do not prove phone or Wi-Fi delay.
- P-09 merges as in progress: the production p95 (18.3 ms) is over PERF-001's 16.7 ms on the built-in panel and cannot be assessed until a 60 Hz display run.
- Randy may overrule.

**D-306 · 2026-11-20 · Claude, integrator (T-08 review; delegated by Randy, 2026-11-18)** (T-08; TR-020, CTRL-004, CTRL-005; follows D-280)
- A layout with a stick and exactly four face buttons and no private panel has its own placement in `@kaki/platform/private-placement`. The conformance kit and the phone use this one function, so they always agree on whether a layout fits. Other layouts keep the general packer.
- The stick sits on the left and the four buttons form a diamond on the right. Every ring, and the stick, keeps 13 px from the header rule and the screen edges.
- When the play area is too short, things give way in this order: first the gap between rings shrinks (34 → 21 → 13 px); then the buttons shrink from their preferred size down to the floor; then the edge space shrinks (13 → 8 → 5 px). The button floors never give way: 110 px at widths of 844 px or more, 89 px below (the in-play control floor). The stick must also be at least the button floor in width and height. Only when even 5 px of edge space with floor-size buttons cannot fit does the layout report that it does not fit.
- At 844 px wide this means a play area of 310 px or more keeps 13 px of edge space. A real iPhone in landscape (about 301 px after its bottom inset) gets 8 px, and below about 290 px the layout does not fit.
- The reported gap is the gap actually used between rings.
- The phone takes its play-area size from its own controller's board. It reads the size live on mount, on ResizeObserver, on window resize and on visual-viewport resize, and an unchanged size causes no re-render. Nothing runs per frame.
- T-08 merges with TR-020 in progress: it still needs real phones and T-08b (wok shake), which also traces to TR-020.
- Randy may overrule.

**D-309 · 2026-11-20 · Claude, integrator (P-12 review; delegated by Randy, 2026-11-18)** (P-12; PP-004, PP-020, PP-031, CTRL-003; follows D-296; keeps D-305)
- **Public view in memorise.** Peek Poker's public view gives the shared cards as `shared: null` with `sharedCount` and `sharedFaceDown: true`. The faces are declared secrets and scrambled while hidden. From the first view after memorise they are public for the rest of the round.
- **The TV turn.** The TV draws three backs, then turns them face up at the moment the grid hides, using the grid flip's atlas frames, `slow` duration, in-out curve and face mask through one shared helper. Reduced motion swaps to faces at once. Layout and the "Shared cards" label are unchanged; no new copy.
- **The lift token.** The 6 px lift during a card turn comes from A-08's turn and is now the token `cardLift.turnY`. It is motion geometry, not spacing, so it sits outside the φ spacing scale.
- **Phone exits.** A layout or private-panel exit is removed when its fade ends. If the animation timeline stops moving (a background browser window, seen in UAT), it is removed after the fade's duration and delay plus one frame; a late first frame only delays removal and never shortens a fade. A new screen replaces any running exit rather than stacking on it. When layout and private panel change together, only the layout keeps an outgoing copy. A private-view change alone never ends a running screen crossfade, so a layout exit and a private exit may briefly overlap.
- **P-07's privacy check** allows the leader's `room-players` view (C-23, D-302) only to seat 1, and only as `{kind, players:[{seat, name}]}` with whole-number seats from 1 to 8 and string names, which the TV already shows.
- **Perf at 8 phones** (development build, Chromium, slice gate only): frame p95 18.2 ms, max 33.4 ms, no long tasks; PERF-010 pass; PERF-012 160 of 160; unchanged from P-09's development run. PERF-001 stays not assessed, as in D-305.
- Randy may overrule.


**D-310 · 2026-11-20 · Claude, integrator (C-29 review)** (PLAT-034, PLAT-035, PLAT-007, PLAT-011, PLAT-023; D-298, D-301, D-302)
- **Rejoining.** Joining again keys on the browser id first: the same browser always retakes its seat and closes any other connection.
- **Name claims.**
  - A claim is allowed only for disconnected seats and only from a phone that sends a browser id.
  - It gives the seat a fresh token. The game player is kept through a private seat key that is set at admission and never rotated, so score, eligibility and private view survive.
  - The claiming browser is recorded privately as `claimedBy`, and the TV shows "⟨name⟩ is back on a new phone" for 5 s.
  - When the owner's browser retakes the seat, the token rotates again and the claimer moves onto a private former-claimers list.
  - Removal blocks the owner, the claimer, every former claimer and the current token.
  - Browser ids, tokens, seat keys and claimer records never reach a phone or the TV.
- **Holds.** Running and paused matches hold disconnected seats until results.
- **Pausing.**
  - The session pauses after more than 3 s without a phone, when the game's new optional, pure `pauseOnDisconnect(state)` allows it. This keeps game phases out of the platform; all three games exclude scoreboards and final screens.
  - The 3-2-1 button reads Resume.
  - A chosen pause is never auto-resumed.
- **Views.**
  - The reserved view kinds `rejoin-seats` (seat, colour and name only) and `rejoin-waiting`, and the `rejoin-seat` action, sit outside the private-view revision space.
  - `room-players` now goes to every phone, with only seat, name and a connected flag.
  - ARCHITECTURE §3 and the networking section are updated.
- **Accepted risk.** Anyone with the room code can take a disconnected seat, and with it its score and private view. Randy accepted this under D-298; the safeguards are the fresh token, owner win-back, removal of every browser involved, and the TV notice.
- **Open.**
  - PLAT-034 and PLAT-035 stay in progress until Randy chooses, from an artifact, the room code's placement during play and the waiting-panel layout.
  - A console perf run is still to come.
- **T-10's "phones follow the TV into a new room".** This is the PLAT-009 restore of the same room, because the step cleared localStorage while the host snapshot lives in sessionStorage. A phone joins only the code it holds (signal `core/room.ts:208`).
- Evidence: round4 UAT ran before main's P-12 merge; after merging main, tsc and the overlapping unit and DOM tests passed (2029 and 4). Randy may overrule.

**D-307 · 2026-11-20 · Claude, integrator (K-12 review; delegated by Randy, 2026-11-18)** (K-12; CTRL-004; D-297) — K-12 merged. The phone page asks for fullscreen (`navigationUI: 'hide'`) only on `/play`, while seated, in landscape, when the browser offers fullscreen and the page is not already fullscreen. A touch asks when the last finger lifts, not when it lands: browsers grant a touch its user gesture only on release, so a request on touch-down is refused on a real first touch (Playwright's own page scripts count as gestures and hid this in the first UAT). Waiting for the last finger also keeps the resize from cancelling a held stick. A mouse asks on press; a cancelled touch never asks. Turning to portrait leaves fullscreen. A refusal is ignored and the next touch tries again; after a player leaves fullscreen themselves in landscape, it is not asked for again until they turn to portrait and back. The manifest (`display: fullscreen`, landscape, start `/play`, scope `/`, colours `#EFEAE2` = `THEMES.console.background.colour`, tested) and the two home-screen meta tags are added only by the phone page, because the app shares one `index.html`. No icons: installs use the browser's generated icon (Chromium 156 reports no installability errors). A home-screen launch opens on code entry. Controller transfer 162,006 B gzip of 300,000; start-up 175.5 ms of 2,000 on the merged tree. Evidence is Chromium Android emulation only (`uat/evidence/K-12-fullscreen/round4/`). Still to check on real phones (S-05): Android hides the bar and keeps a held stick through the resize; Android and iPhone home-screen launches open with no bar, including iPhone reading tags added at runtime. CTRL-004 stays in progress. Randy may overrule.

**D-308 · 2026-11-20 · Claude, integrator (P-13 review; delegated by Randy, 2026-11-18)** (PP-033, PP-011, PP-012; builds on D-299) — P-13 merged as built.
1. **Setting.**
   - Peek Poker's settings gain "Difficulty" beside "Rounds", with "Rising" (the default) and "Steady".
   - It uses the generic setup controls: it shows on the leader's phone and as a mirror row on the TV setup card, with no layout or copy hint.
   - The TV keyboard does not edit settings.
   - Settings with no difficulty (older fixtures and states) count as Rising. The host snapshot store still checks saved selections strictly.
2. **Rules.**
   - Steady uses round 1's row of the difficulty table every round: 20 s to memorise, no twist, then pick.
   - Rising is unchanged and is now pinned by literal expectations.
   - The simulation stays pure and seeded.
3. **Solo bests.**
   - The host-device record keeps one best per difficulty, `{ bests: { rising, steady } }`. Round counts share a best within a difficulty, as before.
   - Record version 1 accepts the old `{ best }` and the new shape. An old best counts as Rising, and Steady starts at 0.
   - Saving keeps the other difficulty's best. An unreadable record still makes no best claim. The registry's empty record is the new shape.
4. **Copy (integrator's choice, P-13 round 3).**
   - In Steady the TV reads "Steady best N" and, after a successful save, "New steady best · N". Rising keeps "Best N" and "New best · N".
   - The public view carries the match difficulty for this. The phone shows no best.
5. **Merge.** The `Screen.tsx` conflict with P-12 kept both the shared-card face-down update and the difficulty-aware best label. The stills show both working.
6. **UAT note.** Playwright's fake clock does not advance Web Animations. A still taken on a paused host clock must wait for `document.getAnimations()` to finish in real time. P-13's solo stills wait for animations to finish in real time (solo5).
7. **Status.** PP-033 is done: the merged-tree perf runs pass as Chromium slice gates (8-phone `peek-poker-console`, development build: PERF-010 input p95 32.2 ms, PERF-012 160 of 160, frames p95 18.2 ms and max 33.3 ms, PERF-001 not assessed; `pnpm perf` PERF-040 Peek Poker p95 0.000208 ms). The scenario plays Rising, the heavier case. PP-011 stays in progress; PP-012 stays done.

Randy may overrule.

**D-311 · 2026-11-20 · Claude, integrator (T-10 review; delegated by Randy, 2026-11-18, D-057)** (TR-055; PLAT-030, PLAT-031, CTRL-005, CTRL-008, CTRL-009, TR-056) — (1) Layout: the first-run tutorial follows board B of docs/design-gate/T-10-tutorial.html (golden-ratio step rail, kitchen 1187 : rail 733), chosen by recommendation; Randy may overrule. (2) First run: "first run" is per room and game: true until the room's completed-round totals hold an entry for the game (zero counts), derived from the C-22 snapshot with no new storage; a TV reload before any completed round shows it again. (3) Cucumber: the practice ingredient is cucumber, not rice, because rice cooks in the rice cooker and cannot be chopped. (4) Serve: the last lesson places the chopped portion on a counter labelled Serve, because the real serving station accepts only a finished dish; serving a full dish is learnt in the first real round; Randy may overrule, for example with serving-station art and a tutorial-only rule. (5) Pace: each lesson waits for every connected cook (a disconnected cook counts as done); three chop boards keep eight cooks near the 60-second aim. (6) Skip: only the seated, connected leader may skip: Skip tutorial on the phone, or K or gamepad Back on the TV seat; Pick up (Space, Enter, pad A) never skips. Escape stays pause, and pad Back now leaves the TV seat only in the lobby, in every game. (7) Joiners: players who join during the tutorial play from the first real round. (8) Highlight token: a shared token, `Theme.highlight` / `--ka-highlight` (#805700 on light themes, #E0A63A on dark), contrast-tested at 3 : 1 or more against each theme's background, replaces any borrowed game accent. (9) Rail text: the rail's "Tutorial · about 60 seconds" stays at 21 px as a label; the leader hint is raised to 34 px in the T-10b follow-up, because a TV-seat leader must read it from 3 m. (10) Card stamp: the Peek Poker cards job lists `packages/ui/src/themes.ts` as an input, so the new highlight token made the cards stale; they were re-rendered with unchanged pixels (58 of 58 identical), and T-10b moves the card tokens into their own file. (11) Level textures: the screen falls back to the test level's texture for a level it did not pre-draw; T-17 makes that an error before ready. Evidence: uat/evidence/T-10-tutorial/round14/; perf uat/evidence/T-10-tutorial/perf-tutorial/ (development build, slice gate; p95 18.0 ms, max 18.8 ms); PERF-040 pass.

**D-312 · 2026-11-20 · Claude, integrator (R-19 review; delegated by Randy, 2026-11-18)** (R-19; RZ-016, RZ-031, RZ-032, PLAT-022; refines D-221, D-235, D-210) — The controller kit no longer pulses a status title on every change; a game opts a title into the existing `pulse()` token with `--ka-status-pulse: success` in its own stylesheet (Rabakz: "Right" only, since its phone never shows "New best"), so the kit matches no text. Titles in one private status strip share their smallest fitting type step, measured on content, box and font changes, never per frame. D-221's "1st · Red team" exceeds the 13-character stat value, so the phone shows Place as a `Place` stat holding the team's place ("=1st" when level) with the team name on its own line; this keeps D-210's label-based Results selection working in both modes, and Results show the team's place beside the player's own score. A player without a team in a team match sees "No team" and no place, matching the TV's "No team" (R-20). The locked-out phone's bare option text is the player's own answer and is labelled "Your answer: …". A late team joiner's "You're on <team> team" note is left off the scoreboard and Results, which already name the team. The leader's clipped third Results button is C-30; the cross on the platform Results Play again is OQ-056. Evidence: uat/evidence/R-19-rabakz-phone-polish/round7/ and perf-controller/ (median 174.4 ms). Randy may overrule.

**D-313 · 2026-11-20 · Randy (approved Claude's self-review, items 1–5)** (NFR-TEST; process) — (1) The critical path takes the first free Codex slot: T-17, then T-11 with A-06b, then T-12; polish fills spare slots only. (2) F-11 adds shared UAT helpers to `tools/uat` covering the known harness pitfalls, and new slice scripts use them. (3) Slices run a per-slice verify (every check, unit tests for the touched areas; shared packages run all); the full `pnpm verify` runs on `main` after each batch of merges and never beside more than one Codex round. (4) Open branches take `main` once per batch of merges. (5) Shorter trackers: paths only in TRACEABILITY cells, one short STATUS bullet per feature, decisions in at most five lines. Why: rework loops (T-10 took 14 UAT runs), hour-long fix cycles and growing tracker files were slowing v1 more than the code. Details in `WORKFLOW.md` §0, §2 and §5.

**D-314 · 2026-11-20 · Randy** (PLAT-036, RZ-035, PP-034, TR-063; A-12; refines D-300) — Music styles from the A-12 samples board: style A, "Kopitiam lo-fi", for the menus and for Rabakz; styles B, "Arcade bright", and C, "Gamelan pop", on rotation for Peek Poker and Tabao Rush. Menu music is new (PLAT-036), and Tabao Rush's music changes from one loop per setting to the B and C rotation. Integrator's reading of "rotation", which Randy may overrule: the room alternates B and C, starting with B, at each new Peek Poker match and each new Tabao Rush round, kept per game in the room's snapshot.

**D-315 · 2026-11-20 · Randy ("go with all your recommendations", on the decisions page)** (many) — Accepted every recommendation:
- **OQ-055:** plate-free station bodies baked, plates drawn as sprites.
- **C-29 follow-up:** room code in the first free corner during play (w); golden-ratio rejoin panel (c).
- **R-15:** golden-ratio team footer (C).
- **R-13:** download free-licence photos, Wikimedia Commons first, licence and credit per image; a Codex image only where none is found.
- **Names (OQ-001):** rename Tabao Rush and Peek Poker, from shortlists Claude checks.
- **Cloud pilot:** yes, issue branches only, no GitHub Actions.
- **R-14:** a page of 30 sampled questions with sources.
- **Hardware:** Randy sets the display to 60 Hz and runs the real-phone check this week.
- **OQ-056:** keep the cross. **OQ-053:** PLAT-006 says "connected". **OQ-054:** accepted, comparison before close.
- **At M8:** OQ-030 checklist. **At T-16:** tuning playtests (OQ-032). **At X-09:** browser checks (OQ-051).
Randy also asked that the work outside Tabao Rush goes first.

**D-316 · 2026-11-20 · Randy, in chat ("go with all ur recommendations except for peek poker (please just rename to Ali Bomb)"; "the singapore based are all correct"; "from now on please just go with ur recommendations")** (PLAT-001, RZ-021, RZ-023, DATA-002, PERF-002)
- **Names:**
  - Tabao Rush is now **Wok Kaki**, Claude's recommendation from the names page.
  - Peek Poker is now **Ali Bomb**, Randy's own pick.
  - Kaki Arcade and Rabakz are unchanged.
  - Players see only the new names. Internal ids (`tabao-rush`, `peek-poker`), package and folder names, and historical records (slice notes, this log, the CHANGELOG history, design-gate boards, evidence) keep the old names, so history stays accurate and the code avoids churn.
  - The living docs (PRD, game specs, CLAUDE.md, STATUS, DESIGN and the rest) now use the new names.
  - **Clash check (X-07, for the two new names):** a web search found no game called "Wok Kaki" or "Ali Bomb". The nearest are Wok-King, a deck-builder, and "Ally Bomb", a redirect to a Yu-Gi-Oh card name. Neither is close.
- **R-14:** Randy checked the Singapore pack's 30-question sample and found every one correct. For the rest of the bank, Claude recommends no separate spot-check: those questions are Open Trivia Database "verified" questions, screened at import (R-11).
- **Settings screen (C-13b):** option C, Claude's recommendation: the golden-ratio 1.618 : 1 list beside a live preview.
  - The bars must use design tokens, not the browser's default meter colour.
  - On every option, the heading must not touch the subtitle.
- **Standing rule:** Claude decides open choices by its own recommendation from now on, and records each one here. The hard gates still stop: money, publishing, DNS, deploys and pushing main.

**D-317 · 2026-11-20 · Randy, in chat ("assume that ali bomb works on the performance check")** (PERF-001; P-09; refines D-305) — Ali Bomb's PERF-001 frame check is taken as passed on Randy's word, so P-09 is closed. The measured figure stays on record: p95 18.3 ms on the built-in panel, which reported no display rate. The 16.7 ms budget is unchanged. Wok Kaki and Rabakz still need their own PERF-001 runs, and the v1 milestone run (D-277) still applies.

**D-318 · 2026-11-20 · Randy, in chat ("can we do the implementation for all these first then do a UAT at once instead of doing repeated UATs?")** (NFR-TEST; WORKFLOW §3) — For the rest of v1, open issues go through code, the fast checks, the full check and review, then merge without their own UAT. One batch of UATs and performance runs on main follows, and every still is looked at; failures go back as fix issues. Why: UAT runs one at a time and was the queue's bottleneck, and today's faults were caught by the fast checks. A requirement stays `merged, UAT pending` until the batch passes, so the definition of done is unchanged. The queued UATs for T-19, R-13 and C-29d were cancelled; T-19's run, already started, was left to finish.

**D-319 · 2026-11-20 · Claude (D-316 standing rule)** (X-07 part 2) — "Kaki Arcade" and "Rabakz" are clear of clashes on a web search. No game, app or trivia product uses either name. The nearest are KiKi KaiKai, a 1986 Taito arcade shooter whose name is different in spelling and sound, and Rabbit Rabbit, a trivia card game. X-07 is closed. A web search is not a registered-trademark search; that, and any filing, is Randy's call before a public release.

**D-320 · 2026-11-20 · Claude (D-316 standing rule)** (RZ-002, RZ-021, RZ-024, RZ-025; R-13 review 1) — Three rulings on Rabakz picture questions:
- **Credits:** the photo credit shows on the TV only from the reveal on, and in full on /credits. Shown during the question, one credit gave its answer away ("Getfunky Paris" under the Eiffel Tower).
- **At least two pictures per match:** a match includes at least two picture questions whenever its filters leave two in the bank, spread through the match and never first. The two come from pictures the room has not seen recently; RZ-015 wins. When fewer than two fresh pictures remain, the match has fewer. Without this, most 10-question matches drew none, so RZ-002's two mixed types was rarely met.
- **Grades:** pictures are regraded honestly to medium and hard where they are specialised or easily confused. 73 of 74 were easy, so Hard matches had almost no pictures.

**D-321 · 2026-11-20 · Claude (D-316 standing rule)** (PLAT-034, PLAT-035; C-29d) — The pause veil over a paused game is #2B2118 at 0.3, not board c's 0.92 as Randy chose it, so the paused game shows through. It gets its own scrim tokens in packages/ui. The room-code chip hides while the waiting panel shows the code large. If Randy prefers the darker veil, it is one token change.

**D-283 · 2026-11-20 · Claude, integrator (R-15 merge; D-316 standing rule)** (PLAT-025, RZ-012, RZ-014, RZ-030, RZ-031; extends D-216, D-285) — How Rabakz shows teams during play:
- **Header badge contract:** `PrivateView.headerBadge` is generic: short text and a team colour token, with no other keys, checked by the platform. The phone shell draws it beside the nickname and knows nothing of games or teams. Rabakz sends it in every team phase, including the first waiting view, lock-out, scoreboard and results; free-for-all omits it.
- **RZ-014 correction:** the badge replaces C-21's interim "You're on Red team" line, so a late joiner reads their team from the same badge as everyone else (D-285 point 4).
- **TV footer C (Randy's choice, D-315):** each team keeps its half of the footer, split 1.618 : 1 when the teams are unequal, larger team first, and evenly when equal. Each row has a colour bar, a 55 px seat disc, the name at 34 px, and a fixed status column with the mark, the award and the player's points.
- **Question space:** round 7 let names wrap to two lines, which grew the footer to 534 px and cut the question area to 347 px at 1080. Round 8 went back to one 34 px line in 55 px rows, so the footer stays within its 377 px reserve and the question keeps 504 px, as in free-for-all. The worst reveal footer is 55 + 8 + 60 + 235 = 358 px.
- **Counted points:** team totals and player points reuse the Score count-up, so points count up at the reveal as in free-for-all. Team totals start from the total minus the once-per-team award.
- **Ellipsis trade-off:** long names end in "…" on the TV rather than wrapping or shrinking. The full name is on the player's own phone and in the accessible text. Name room never falls below six average characters plus "…"; a layout that cannot give that fails its fit check and needs review, it does not squeeze further. The status column width is fixed per question from "✓ +300" and the widest possible score, so the cut point never moves between question and reveal.
- **Reveal outcome:** one line at body leading in a 55 px band. When the winners' names do not fit it reads "N got it".
Randy may overrule, for example to wrap names and give up question space instead.

**D-323 · 2026-11-20 · Claude, integrator (T-17 merge; D-316 standing rule)** (TR-040, TR-051, PERF-024; T-17) — Level 1 ("Kopitiam first shift") allows only chicken rice. Its unused drinks station and cup rack become plain counters, and its kopi crate becomes a third chop board so eight cooks have enough chopping; every other station and the walkable floor stay where they were. The baked level background is loaded before Ready and counted in PERF-024, but the TV still draws T-07's generated placeholder kitchen; drawing the baked background is a Wok Kaki issue still to do (OQ-057). The golden variant looks almost the same as terrazzo; noted for Randy.

**D-324 · 2026-11-20 · Claude, integrator (D-318 batch; D-316 standing rule)** (NFR-TEST) — A branch whose full check passed and then took a conflict-free merge of main is re-checked with `tsc -b`, the unit tests of its own packages plus the apps/web non-DOM tests, and the build with its budgets, not a second full check. Every merge made each queued branch stale again, so serial full re-checks never caught up. A conflicted merge still gets the full check, and the full suite runs on main in the D-318 batch.

**D-322 · 2026-11-20 · Claude, integrator (C-13b; D-316 standing rule)** (PLAT-006, CTRL-009) — The TV's Settings control is the "S: settings" hint in the lobby hint row, clickable but not in the Tab or arrow order (tabIndex -1); a button in the 55 px TV safe margin is not allowed. While the game-pad hint shows, "S: settings" is left out of the row so it stays on one line; the S key and the phone's Settings button still work. Closing Settings focuses the lobby board, never the hint, so Enter still picks a game.

**D-325 · 2026-11-20 · Randy, in chat ("can you just merge everything then do one full check")** (D-318) — Amends D-318 and D-324: the remaining branches (R-21, C-33, C-31, A-12, C-13b) were merged into main without their own full checks, and one full check runs on main. Conflicts were resolved at merge: Rabakz view tests kept from both sides, Wok Kaki screen keeps T-17's strict kitchen lookup with C-33's content bounds, and the TV sound code keeps A-12's music player with C-13b's settings record saving the levels.


**D-326 · 2026-11-20 · Randy, in chat (iPhone controller cut off in landscape Safari; "we need this fix fast", no tests)** (CTRL-002; D-051) — When the browser leaves less play height than the 110 px face-button diamond needs (landscape Safari with its tab bar), the four face buttons shrink to fit the height there is, never under the 55 px tap floor. Untested hot-fix; the batch UAT must cover a short landscape viewport (about 844 x 270) on Wok Kaki.

**D-327 · 2026-11-20 · Randy, in chat ("can we remove the bar when in game?")** (CTRL-002, PLAT-002) — A page cannot hide iPhone Safari's bars, so the existing full-screen manifest (`display: fullscreen`, landscape, start at /play) is now linked from the page head with the iOS web-app tags. A phone that adds Kaki Arcade to its Home Screen opens the controller with no browser bars and joins by typing the room code. Untested on a real iPhone; check at X-09.

**D-328 · 2026-11-20 · Randy, in chat (iPhone 16 Pro Safari: Wok Kaki buttons and the Ali Bomb card grid cut off)** (CTRL-002; D-051, D-326) — When a browser leaves less room than a layout's floors need, the controller renderer shrinks the whole layout evenly to fit (CSS scale on the layout engine, from the top centre), so no game's controls are cut off; face icons and labels scale with their button. Checked in Chromium at 874 x 290 and 874 x 402 (stick and faces, Ali Bomb pick grid); not yet on a real iPhone. The batch UAT must cover a short landscape phone for every game.

**D-329 · 2026-11-20 · Claude, integrator (D-316 standing rule)** (CTRL-002; D-326, D-328) — D-326's per-button shrink is withdrawn: it broke three placement tests that hold D-051's floors. D-328's even scale of the whole controller alone handles a short landscape phone, so placement keeps its floors and reports what it needs, and the renderer scales that to the area. Checked in Chromium at 874 x 290 and 874 x 260 (stick and faces, Ali Bomb pick grid): everything on screen; the placement, controller and kit tests pass (333).

**D-330 · 2026-11-20 · Claude, integrator (T-11; D-316 standing rule)** (TR-050, D-093) — Every co-op level needs a twist (TR-050), but level 1 had none (D-093) and its layout and baked art must not change (D-323, T-20). Level 1's twist is a lunch rush: the order rate doubles for the final 60 s, announced on the TV with the existing pop text. It changes no tile, station, spawn or anchor. Randy may prefer another twist for level 1 (OQ-059).

**D-331 · 2026-11-20 · Claude, integrator (T-20 review; D-316 standing rule)** (TR-051, PERF-024; OQ-060, OQ-061) — The kitchen margin board (https://claude.ai/artifact/9u9W3MCx73Nhy7j6hGFsb3: as built, trim, wall tiles, golden rim) goes to Randy; until Randy picks, option B applies: level bakes are trimmed to the kitchen and its shadow with a transparent film, so the console dot backdrop frames the kitchen (one treatment per surface; about 3.8 MB less decoded texture per level). The same re-bake leaves plates off the dish racks and the Plate station (OQ-060). Both go into A-06b, which re-bakes level 1 with the new levels; T-20 merges with today's bake, as its code already follows `frame.trim`.

**D-332 · 2026-11-20 · Claude, integrator (T-20 re-review; D-316 standing rule)** (PLAT-034, TR-051) — On Wok Kaki level 1 the baked walls fill the top corners and the order card and HUD fill the bottom ones, so during play the room chip takes its compact top-right fallback: the code stays readable and the join address shows in the lobby and picker, not in play. Kept rather than shrinking the kitchen; the chip sits on the bake's blank margin, touching the right wall block by about 8 px.

**D-333 · 2026-11-20 · Claude, integrator (T-12 round 2; D-316 standing rule)** (CTRL-006, TR-053) — In the Wok Kaki cook picker a step stops processing taps once everyone is Ready: the round starts and the new layout offers no picker controls, so a later tap in the same step is refused, as the conformance kit's `repeat-taps` check requires. T-12 review item 3 (process every tap first) is withdrawn; conformance tests are never relaxed to fit a change.

**D-334 · 2026-11-20 · Claude, integrator (T-11 review; D-316 standing rule)** (TR-050, TR-040, D-093, D-330; OQ-063) — The eight co-op levels get genuinely different floor plans (islands, pass counters with gaps, L-shapes, narrow aisles; one connected floor, D-093(f)) and three twist kinds, no venue pair sharing one: lunch rush on levels 1 and 2 (D-330), a pass-counter divider on levels 3, 5 and 7 (data only: a counter spine with one or two gaps, items handed across), and a moving trolley on levels 4, 6 and 8 (a seeded, pure path that blocks the tiles it occupies, announced before it moves; drawn with the existing counter body until A-06b or an art issue gives it its own sprite, put to Randy then). Levels with five or more dishes get a second plating counter (D-093(j)). Rain-slick floors are out (momentum breaks DESIGN §3). A-06b bakes the level JSONs only after T-11 merges.

**D-335 · 2026-11-21 · Claude, integrator (K-06; D-316 standing rule)** (CTRL-003, CTRL-007) — A refused, unavailable or silent tilt part sends a neutral tilt and says tilt is off; the kit invents no directional buttons. Instead the platform's layout checks require a layout with tilt to also offer a stick, pad or buttons, as shake already requires its button alternative, so no game depends on motion alone. K-06 may change apps/web/src/phone.ts to route tilt and shake onto the wire.

**D-336 · 2026-11-21 · Claude, integrator (T-11 review 3; D-316 standing rule)** (TR-050) — The Wok Kaki trolley waits for a cook until the cook moves, but an item or a reserved landing on its next tile makes it wait at most 2 s and then reverse along its path, so a dropped plate can never park it for good. Level validation checks chokepoints with the trolley at every position on its path.

**D-337 · 2026-11-21 · Claude, integrator (T-11 review 4; D-316 standing rule)** (TR-050, TR-051, PERF-024) — Dropped and thrown items never come to rest on any tile of the trolley's path (they settle on the nearest free tile off it, as for the trolley's own tile), so loose items cannot pin the trolley between them; D-336's 2 s reverse stays as the guard for reserved landings. Every counter keeps at least one access tile off the trolley path. A level's baked background is matched to its stations by tile through the station-anchors data file, which the production build now publishes beside the atlases (it was missing, so production fell back to the generated kitchen).

**D-338 · 2026-11-21 · Randy (asked by the integrator when K-06's check failed PERF-022)** (PERF-022, PERF-023) — PERF-022 is measured as written, "host shell (landing to lobby)": the files the TV loads from landing until the lobby shows, plus one menu-music encoding at the larger transfer. Code and data a game loads when its round is prepared (its lazy chunks, the Rabakz question bank) count with that game's round under PERF-023 (≤ 8 MB, loaded before the round, never during it), as round atlases, round music and Rabakz photographs already do. The credits page's questions download loads only when a player asks for it and counts toward neither. The thresholds are unchanged. The check must classify every lazy import as shell or as one named game, and fails on any it cannot classify, so nothing slips out of both budgets. Until F-07 merges, K-06 waits (its shell is 1,106 B over the old count).

**D-339 · 2026-11-21 · Claude, integrator (F-07; D-316 standing rule, within D-338)** (PERF-022) — Pages reached by their own address and not on the way to the lobby (privacy, credits, TV help) are each measured as a landing of their own: that page's static closure plus its lazy route, plus anything the landing shell already loads, must fit PERF-022's 1.5 MB on its own. They are not added to the lobby shell, and no page goes unmeasured. The check classifies every lazy import as lobby shell, a named standalone page, a named game's round, or the credits download by exact path, and fails on anything else.

**D-340 · 2026-11-21 · Claude, integrator (T-08b review; D-316 standing rule)** (CTRL-007, CTRL-002, TR-020) — A controller layout with a motion part keeps K-06's 21 px status row on every phone for the whole round, so the note ("Shake on." or "Shake off. Use the Circle button.") is always readable and nothing reflows when motion turns on or off mid-round. On Wok Kaki this moves the stick and face ring by about 10–21 px and lets the faces settle at their 110 px floor at 844×390; every control keeps its floor (D-306) and D-328's fit. The alternative, drawing the note over the controls, would cover a touch target.

**D-341 · 2026-11-21 · Claude, integrator (T-08b review 2; D-316 standing rule, narrows D-340)** (CTRL-007, CTRL-002, TR-020) — Review 2 showed that on a real iPhone held sideways (about 301 px of play area, D-306), reserving the 21 px motion status row across the full width forces D-328's shrink, and the face buttons fall to about 105 px, below their 110 px floor. A short landscape phone is the very phone the motion parts are for, so the floor wins: the status row must never push a control below its floor. Where the controls fit with the full-width row, the row stays as D-340 says. Where they do not, the row takes its 21 px only from the stick's column (the stick shortens and keeps its own floor), and the faces keep the full height. Placement owns this: `placeController` takes the status row as an input, and the kit and the conformance fit checks call it the same way, so they agree again (D-306). Built as K-06b; T-08b merges after it with a test at the 301 px sideways area.

**D-342 · 2026-11-21 · Randy (asked by the integrator when A-06b's check failed PERF-023)** (PERF-023, D-242, D-338) — PERF-023 is measured as written, "one round of any game … all assets": for Wok Kaki, the game's code and data closure, the round assets every level shares, and the largest single level's (or arena's) own files: its background bake atlases, station anchors and collision map. The other levels' own files are not added to that round. Both atlas resolutions and both music encodings are still retained (conservative), the 8 MB threshold is unchanged, every emitted file must still belong to a measured closure or round, and the check fails if any single round exceeds 8 MB. With all eight co-op levels baked the worst real round was about 6.88 MB where the all-levels count was 8.20 MB.

**D-343 · 2026-11-21 · Randy ("go with your recommendation")** (TR-054, DATA-002; closes OQ-068) — The Wok Kaki level select is option A from the board (https://claude.ai/artifact/R7zBKY1ayKfzfgU6raSqjY): eight equal cards in a 4 × 2 grid on the TV, each with a thumbnail cropped from the level's bake, the level name, its venue and 0–3 saved stars; the leader's phone moves the highlight with the floating stick, Circle chooses, Cross goes back; every level is selectable (no locks). Thumbnails 416 × 234 full / 208 × 117 half (8 per detail; about 3.1 MB decoded full, 61 KB transferred), loaded with the game (PERF-023/024).

**D-344 · 2026-11-21 · Claude, integrator (asked by Randy: "we are spending too much time and resources on tests")** (process; amends D-313, D-318, D-325 for the rest of v1) — Tests run once per layer instead of three times per issue. (1) Codex rounds run only the tests for the files they change (plus any test the brief names), `tsc -b` and ESLint on changed files, never the whole game or workspace suite. (2) Reviewers read the code and may run at most one targeted test file. (3) The full check (verify-gate plus slice-check) runs once per merge batch on main, not once per issue: issues whose reviews are clean are merged together, then one full check runs; a failure is fixed at merge (or bisected by issue if unclear) before the next batch. Merges stay local (D-033). No threshold or conformance check is loosened; the D-318 batch UAT/perf at the end is unchanged. Randy may overrule.

**D-345 · 2026-11-21 · Randy ("Yes please apply it from now on … this is important rule")** (process; amends CLAUDE.md rules 5 and 9, D-316; makes D-344 binding) — Two standing rules for the rest of the project:
1. **Decide by the integrator's recommendation.** Every open choice, including design and graphics choices, is decided by the integrator's recommendation without waiting for Randy, logged in DECISIONS with the options and the reason, and Randy may overrule later. Design and graphics choices are still built as real options side by side and published as an artifact board (with a golden-ratio variant and the cost of each against PERFORMANCE), and the board link goes in the decision, but work continues on the recommendation at once. Still hard stops: anything that costs money, publishes publicly, deploys or touches DNS; making the repo public or pushing main; and changes to `docs/PRD.md`, `docs/DESIGN.md` §1–4, a budget in `docs/PERFORMANCE.md` or `docs/games/*.md`, which stay Randy's.
2. **Tests once per layer (D-344).** Codex runs only the tests for the files it changes plus `tsc -b`, ESLint and the design lint; reviewers read code and run at most one targeted test file; the full check runs once per merge batch on main. No threshold or conformance check is loosened.

**D-346 · 2026-11-21 · Claude, integrator, under D-345** (closes OQ-061, OQ-062, OQ-063, OQ-065, OQ-066; TR-050, TR-051, TR-053, TR-063, TR-020) — Open questions decided by the integrator's recommendation:
- **OQ-061 margin:** the bake is trimmed to the kitchen so the console backdrop frames it (D-331; A-06b's bakes are already trimmed). Board: https://claude.ai/artifact/9u9W3MCx73Nhy7j6hGFsb3
- **OQ-062 team size:** the leader's header pill as built.
- **OQ-063 twists and trolley:** the twists of D-334 stand; the trolley's own look is option C, the kopitiam drinks cart (compact steel frame, wood tray, empty cream cups, red-and-cream awning strip, visible wheels): it reads as moving and differs most from the plating counter. Board: https://claude.ai/artifact/WPwiMMRz (A-14 builds the sprite).
- **OQ-065 sound set:** A, kitchen percussion (cues stay distinct when eight cooks are busy). Board: https://claude.ai/artifact/1Zf6twc3EArNaTAVSMNaCj (T-15 builds it).
- **OQ-066 shake strength:** one shake stays equal to one Circle tap; T-16 may tune it with playtests.

**D-347 · 2026-11-21 · Claude, integrator, under D-345** (TR-052, TR-058, TR-057, PLAT-025; plans T-14) — Wok Kaki versus is built in three parts: **T-14a** rules and the three arenas (two mirrored kitchens, teams from PLAT-025's team setup, cross-kitchen interactions, normalised score), **T-14b** the TV versus screen from board 3 (`vs`: team scores in the top corners, each team's orders under its kitchen, one clock in the middle, team colours on aprons, caps, kitchen trim and score), **A-15** the three arena bakes through the A-06 pipeline once T-14a's layouts exist. Bots in versus (TR-053) follow in **T-14c** after T-12b merges, filling each team to the leader's chosen team size; until then versus needs at least one person per team. Arenas and their interactions (TR-058: one or two forms each, all four used across the three): **Arena 1, Hawker face-off** (hawker centre): shared pantry and gold order. **Arena 2, Pasar trade** (pasar malam): trade across. **Arena 3, Zi char sabo** (zi char): sabo and shared pantry. Score is normalised per player: each team's points ÷ its number of cooks (people, and bots once T-14c lands), so uneven teams compete fairly; the screen shows the normalised score. Reason: one interaction per arena keeps the first arena readable, and pairing sabo with the pantry gives the last arena the most contact.

**D-348 · 2026-11-21 · Randy, details by Claude, integrator** (PLAT-023, PLAT-030, CTRL-001; builds C-34) — Randy, from his own tests: "When pausing, I am unable to select the sound adjustments etc that is on screen because my phone doesn't have the controller icons on pause. This is also why I wanted the controller on phone all the time (except for gameplay which requires selection to be on controller and not on tv, e.g. the grid to select cards, and options to select for the trivia game)." Rule: on every screen where the choice is made on the TV (the pause panel with its volume controls, Resume and Quit; the game picker and start screen; settings; results, scoreboards and podiums with their buttons), every phone shows a menu controller: a D-pad (and the stick where the game's layout has one) to move the TV's focus, Circle to choose, Cross to go back. The phone keeps its own selection controls only where gameplay puts the choice on the phone (Ali Bomb's card grid, Rabakz's answer buttons, the cook picker, the level select's leader view). During pause any player may move the focus, change the volumes and resume; Quit to picker stays the leader's (PLAT-023). Focus moves follow DESIGN §3 (ease-in-out, 150–250 ms, reduced motion keeps the state change).

**D-349 · 2026-11-21 · Randy, details by Claude, integrator** (RZ-007, RZ-012, PLAT-025; builds C-35, R-22, R-23) — Randy: "If there are more than 4 players, it should default to team mode. Meaning there can only be maximum 4 teams at all times. Also, for the point scoring system, there should be lesser points given for players who answers later as compared to the earlier. To disincentivize players waiting for elimination of answers. But there should also be a balance to disincentivize players from randomly choosing too." Claude's design, applied to RZ-007, RZ-012 and PLAT-025 at Randy's request:
- **Teams:** 1–4 players free-for-all (teams optional, two); 5–8 players always teams, at most four, by default pairs (5–6 → 3 teams, 7–8 → 4 teams), auto-balanced and changeable. The platform's team support grows from two to up to four teams (contract `TeamId` widened; each game declares its maximum: Rabakz 4, Wok Kaki and Ali Bomb 2). The team setup screen for three and four teams goes to a board first (rule 5).
- **Worth that falls with elimination:** 100 while all four options are open, 60 after one wrong option is marked, 30 after two, 10 after three. Waiting for others to knock out options is what Randy wants to discourage, so this is the main lever, and it is visible (the TV shows the current worth beside the question), so it is fair.
- **Worth that falls with time:** −10 every 5 s after the first 5 s, never below half of the current step, so speed matters a little without a visible countdown (RZ-004 stays: no answer timer).
- **Wrong answers cost 50** (totals never below 0), keeping the lock-out. A blind guess at the start is worth 0.25 × 100 − 0.75 × 50 = −12.5 on average, so random pressing loses points, while a player who has it down to two options gains (0.5 × 100 − 0.5 × 50 = +25) and is encouraged to answer early. Streaks (RZ-008) and the doubled final round (RZ-009) stay and multiply the worth.

**D-350 · 2026-11-21 · Claude, integrator, under D-345** (PLAT-025, TR-061; builds C-35) — Team setup for three and four teams, board https://claude.ai/artifact/SUYcyeHq2qi33Pf8ehUfVy (rebuild `python3 tools/boards/board_team_setup.py` in the C-35 worktree). Options: A Columns (one column per team, unassigned strip below), **B Quadrants** (2 × 2 team panels, unassigned strip through the middle), C Rows (one seat row per team), D Golden ratio (main field 1.618 : 1, unequal panels). All four keep today's two-team screen (D-143) unchanged and cost nothing against PERF-022 beyond CSS (no images, fonts or animation loops). **Chosen: B**, the integrator's recommendation: every team keeps a fixed corner whatever the count (Red top left and Blue top right as now, Gold and Green below), each panel has room for four names, and three teams leave the fourth panel visibly empty instead of re-flowing. A narrows names at four teams; C moves the teams away from the centre-line look; D makes team size look unequal. Team colours: Red `--ka-team-red`, Blue `--ka-team-blue`, Gold `--ka-seat-3`, Green `--ka-seat-4` (existing tokens, no new colours). Phone: the 2 × 2 team choice buttons as shown in option B. Randy may overrule.

**D-351 · 2026-11-21 · Randy, details by Claude, integrator** (RZ-004, RZ-006, RZ-031, DESIGN §4 Rabakz question; builds R-22 round 2) — Randy: "There should also be a time limit for each question so that players don't end up taking forever to choose. Also, please prioritize these changes first." Applied at Randy's request:
- **Time limit 20 s per question by default; the leader may pick 15, 20 or 30 s** before the match. 20 s fits the falling worth of D-349 (at 20 s an untouched question is worth 70, so the limit ends the question well before the half floor) and is long enough for a picture question; 15 s suits quick groups, 30 s children (Easy).
- **Shown as an emptying bar** on the TV (under the question) and on phones, with the seconds left for the last 5; it moves steadily (linear, as a clock) and never flashes or shakes. Reduced motion: the bar steps once per second instead of gliding.
- **On time-out** the question closes and the answer is revealed; nobody scores; wrong-answer costs stand; a time-out does not end a streak (as a no-winner reveal today). The hidden 30 s auto-reveal is replaced. The leader's skip stays.
- **Priority (Randy):** Randy's own change requests (C-34 pause controller, R-22 scoring and time limit, C-35 four teams, R-23 Rabakz teams) go ahead of other v1 work; Wok Kaki versus and tuning rounds wait for free slots.

**D-352 · 2026-11-21 · Claude, integrator, under D-345** (PLAT-006, PLAT-011, PLAT-020, PLAT-023; refines D-348; builds C-34 round 2) — The C-34 review found that letting every phone drive the TV menus bypasses the leader's rights (picker, start, settings, results). Ruling: during **pause** any player drives the menu as D-348 says (Quit stays the leader's). On the **leader's screens** (game picker, start, settings, results, scoreboards and podiums) only the leader's phone drives the TV focus and choices; other phones still show the menu controller (D-348) but dimmed with "<leader> chooses", and their presses are refused on the host. Phones keep what they had beside the controller: each player's place and score and Leave on results (D-210), Leave elsewhere, and the leader's player list with Remove during pause (PLAT-011). TV glyphs follow the controller: Circle chooses, Cross goes back. Options considered: anyone moves focus but only the leader confirms (rejected: players fight over one shared highlight); hide the controller from non-leaders (rejected: D-348 asks for it on every phone).

**D-353 · 2026-11-21 · Claude, integrator, under D-345** (PLAT-025, RZ-012; refines D-349/D-350; builds C-35 round 2) — The C-35 build added leader "+ Team / − Team" controls that no board showed (CLAUDE.md rule 5). Ruling: no team-count controls. The number of teams follows D-349 automatically: two teams for 2–4 players, then pairs (5–6 players → 3, 7–8 → 4), capped by the game's `maxTeams`; players still move between teams as before. This also keeps 2–4 players at two teams as RZ-012 says, with no extra game rule. Options considered: keep the controls and put them on a board (adds a choice nobody asked for and lets 3 players make 3 teams against RZ-012); a lobby setting for the team count (same problem). Randy may overrule.

**D-354 · 2026-11-21 · Claude, integrator, under D-345** (TR-054, DATA-002, CTRL-002; T-13 merge) — The Wok Kaki level select runs as a pre-round selection module swapped in the app session (ARCHITECTURE §3, "Pre-round selection modules") rather than a change to the GameModule contract: the selector is an ordinary module whose public view names the chosen level, and the registry hooks hand over to the selected round without a blank frame. The leader's phone uses a new game-neutral compact placement for a stick plus two face buttons with a header heading (gaps give way 13 → 8 → 5 before the 110 px faces shrink, D-306 order), proven unchanged for every existing layout by a snapshot written against main. The phone shell now shows a `header-heading` only to its audience. Options considered: a GameModule `preRound` phase (contract change for one game); a separate app screen outside the session (loses the room's leader and input routing).

**D-355 · 2026-11-21 · Randy** (PLAT-020, PLAT-023, CTRL-001; extends D-348) — Randy: "please also save the principle where as much as possible the mobile phone should be a controller and selection should only be done on screen (except for scenario where privacy is explicitly needed. like rabak answering of questions and the memory poker selection of card on grid." Rule (CLAUDE.md "Phone is a controller"): the phone moves a highlight on the TV and confirms with Circle / backs out with Cross; selections are made on the TV. Only choices that must stay private are made on the phone: Rabakz answers (RZ-005) and Ali Bomb's card grid. This narrows D-348's list of phone-side selections: the Wok Kaki cook picker, the level select's leader view and the phone team choice (C-35) are to be checked against it and moved to TV selection where they put a choice on the phone (audit issue C-37).

**D-356 · 2026-11-21 · Claude, integrator, under D-345** (PLAT-020, PLAT-023, PLAT-025, TR-061; D-355; builds C-37) — Selection on the TV with the phone as a controller, board https://claude.ai/artifact/1nbBNYyWiyURA48nhF7uET (rebuild `python3 tools/boards/board_tv_selection.py` in the C-37 worktree). Three options per screen, all CSS/DOM only (nothing against PERF-022/024 beyond code; cursor moves on input only, no per-frame loop). **Chosen:** cook picker **A, grid + ready rail** (closest to today's eight-head grid; each player's numbered cursor moves over the 2 × 4 grid with the stick, Circle takes and readies, Cross releases; a ready rail lists every seat; the leader reaches Team size below the grid); team setup **B, outlined markers** on the D-350 quadrants (each player moves only their own outlined marker with stick/D-pad, Left/Right between columns, Up/Down between rows, no wrap; the leader starts with Circle); game settings **C, golden expanded tile** (settings : identity = φ : 1; the leader moves the focus ring over the rows with Up/Down, changes a value with Left/Right, Circle on Start confirms, Cross backs out; everyone sees the focus), built into the existing expanded game tile rather than a separate screen. Phones show only the controller with a one-line status. Options not taken: cook bench B and golden picker C (move the cooks away from today's grid), team names-in-quadrants A (markers less clear about who moves), settings A/B (less room for four rows plus the identity). Randy may overrule.

**D-357 · 2026-11-21 · Randy; Claude, integrator** (PLAT-020, TR-061; withdraws D-356) — Randy: "Can you please recheck if your suggestions even make sense. Users should be able to see the avatar of the cook they are picking right?" He is right: the C-37 board drew the cooks as words instead of their rendered portraits, invented Wok Kaki settings ("Level / Team size / Mode") that do not exist, and left the game tile's picture empty, and D-356 chose from it without noticing. D-356 is withdrawn. The board is being rebuilt with the real portraits (and apron tint masks), the real game pictures and the real Rabakz and Ali Bomb settings, and the choice will be made again from it. Rule for every board from now on: it shows the real screen with real content (real art, real copy, real settings); any placeholder is named as such on the board and is a reason not to choose from it.

**D-358 · 2026-11-21 · Claude, integrator** (TR-052, TR-056, TR-058; T-14a review 4) — Two rulings at the T-14a merge. (1) A sabo plate in flight is left out of `publicView.items` (it is drawn only from `publicView.sabo` on its arc), so the TV never shows it still in the launching cook's hands and the cook leaves the carry pose at launch; fixed at merge with a test. (2) In versus, anyone who watches — the extras when teams are uneven and mid-round joiners — scores 0 and is ranked by that score, as the platform contract requires for competitive games (`packages/platform/src/game/types.ts`, conformance). `docs/games/tabao-rush.md` says mid-round joiners "watch and share the team score"; that holds for co-op. The file is Randy's (rule 1), so the co-op qualifier is left for him (OQ-069). Options not taken: give watchers the team score in versus (fails conformance and lets a late joiner rank with a team they did not play for).


**D-359 · 2026-11-21 · Claude, integrator** (PLAT-020, PLAT-023, PLAT-025, TR-053, TR-061; replaces D-356 after D-357) — Chosen again from the rebuilt C-37 board, version 2 at https://claude.ai/artifact/1nbBNYyWiyURA48nhF7uET. I checked it against D-357 before choosing: every cook card shows its real rendered portrait with its apron tint mask (assets/dist portraits), the game tiles use the real Rabakz and Ali Bomb pictures, and the settings rows are the real ones. Rabakz: Questions, Categories, Time per question 15 / 20 / 30 s (default 20, D-351, from R-22's schema), Difficulty, Teams. Ali Bomb: Rounds, Difficulty, Teams unavailable (its metadata declares no teams). Wok Kaki has no settings tile; its team size (TR-053) is the leader's row under the cook grid. Choices:
- **Cook picker A, grid + ready rail.** 2 × 4 portrait cards, one numbered cursor per player moved by stick/D-pad, Circle takes and readies, Cross releases, and a rail lists every seat's status. Closest to today's eight-head grid, with the largest portraits (300 × 233 px on the TV).
- **Team setup B, outlined markers** on the D-350 quadrants. Each phone moves only its own marker, and the leader starts with Circle.
- **Game settings C, golden expanded tile.** Settings : identity = φ : 1 inside the existing expanded game tile. The leader moves the focus with Up/Down, changes a value with Left/Right, Circle on Start confirms, Cross backs out, and everyone sees the focus.

Phones show only the controller and a one-line status (D-355). Not taken:
- cook bench B: a 144 px silhouette at sofa distance;
- golden picker C: moves the cooks away from today's grid;
- team names-in-quadrants A: less clear about who moves;
- settings A and B: less room for five rows beside the identity.

Cost per the board: 0 B new portrait transfer on the TV, since the portraits already ship with Wok Kaki. Runtime budgets are measured at the batch UAT. Randy may overrule.

**D-360 · 2026-11-21 · Claude, integrator** (PLAT-025, TR-052, TR-058, TR-061; C-35 review 3, T-14b review 3) — Three small design rulings, logged because no board shows them.
1. **Team marks.** On results and team chips, two teams keep the one-letter marks R and B. Three or four teams use the two-letter marks Re, Bl, Go and Gr, so Gold and Green differ without colour. All marks are bold, at least 21 px, in the team's paired ink, and team rows keep the 55 px badge so two letters sit inside the circle (C-35 round 4).
2. **The versus gold-order chip uses Ali Bomb's accent** (`THEMES['peek-poker'].accent.fill`, #E0A63A), with its paired `accent.ink` for text.
   - It is the only gold named in DESIGN §4.2, and the Wok Kaki host already uses it for station cues (A-05).
   - Seat gold (`--ka-seat-3`) is not used, because seat colours identify players (TR-061).
   - A shared gold token in packages/ui is left for later; it changes nothing visible.
3. **Versus kitchen top.** The 8 px gap from the kitchen trim to the order cards holds, and the gap above the kitchen, under the score chips, gives way from 21 px to 13 px. Both cannot hold on the 1080 px screen: they are 0.52 px short. Options not taken:
   - a 13 px trim gap, which crowds the cards that players read;
   - a smaller camera, which shrinks every cook.

**D-361 · 2026-11-21 · Randy; split by Claude, integrator** (PLAT-020, PLAT-025, TR-053, TR-061; confirms D-359) — Randy: "Go as recommended for C37." The choices in D-359 are confirmed: cook picker A, team setup B and settings C. C-37 is built in two parts so it can start now:
- **C-37a** is the Wok Kaki cook picker on the TV. It is game-only and is under way.
- **C-37b** is team setup by controller, game settings on the TV (including Rabakz's "Time per question") and the Rabakz scoreboard Continue by Circle. It starts once C-34, C-35 and R-22 have merged, because it builds on their screens.

**D-362 · 2026-11-21 · Claude, integrator** (TR-064, TR-061; D-355, D-359) — The C-37a review found that TR-064 still says the cook is picked "on their phone", while D-355 puts the choice on the TV. Options: (a) keep the phone grid for the cook pick as a D-355 exception; (b) build the TV picker and ask Randy to amend TR-064's wording; (c) leave the conflict unrecorded. Chosen (b): the cook pick is not private, so D-355 applies, and Randy already chose option A on the board (D-359, D-361). The picker tests are tagged TR-064 again, PLAT-020 is no longer cited for the cook picker (D-355 is), and OQ-070 asks Randy for the wording change.

**D-363 · 2026-11-21 · Claude, integrator** (TR-053, TR-006; D-333, OQ-067) — T-12b's bot comparison matrix kept one cell below the round-1 − 1 floor after rounds 4 and 5: level 2, seed 809, team of 8 serves 16 dishes against round 1's 18. Round 4 recovered six of the seven short cells. Round 5 tried two policy changes for this one: having the cup fetched while the kopi waits for the counter, and parking the food. Both served 15 dishes, so they were reverted. The per-tick trace shows the counter contention is specific to this seed. The level-2 team-of-8 total across seeds rose from 56 to 63. Options: (a) more policy rounds; (b) pin this one cell at an exact floor of 16 so any further drop still fails, keeping round 1 − 1 for all other 65 cells; (c) compare level totals instead of cells. Chosen (b). (a) made things worse twice, and (c) would weaken every cell's check. The pin is in `bots-round2-matrix.test.ts` (`PINNED`), and T-16 tuning revisits it. Randy may overrule.

**D-364 · 2026-11-21 · Claude, integrator** (DATA-002, RZ-015, PLAT-030; D-351) — R-22 adds Rabakz's "Time per question" setting. Settings saved before that change, such as a console's cached Rabakz settings, have no value for it, and the platform's `validateSettings` rejects them before any game code runs. Options: (a) add a per-game settings migration hook to the game contract; (b) fill missing fields from each schema field's own default wherever saved or cached settings are read back, then validate as before; (c) let a missing field fail and make players set it again. Chosen (b): it is game-neutral, needs no contract change, and works for any setting added later. Live leader input is still validated strictly, and an invalid saved value (e.g. 25 s) is still rejected, not clamped. ARCHITECTURE gains one sentence about it.

**D-365 · 2026-11-21 · Claude, integrator** (TR-058, TR-009; D-225) — The A-15 review noted that arena 3's sabo hatches sit at columns 6 and 8, one on each side of the centre counter in column 7. TR-058 and D-225 describe "a hatch on the centre line". Options: (a) keep a hatch for each team against the centre line, as built in T-14a; (b) move a single hatch into column 7. Chosen (a). Column 7 is the shared counter strip, where no cook can stand, so a hatch inside it could not be reached. With a hatch on each side, each team reaches its own from its own kitchen, and the plate still arcs across the centre line into the other team's sink. This matches the wording's intent; no rule or layout changes. Randy may overrule.

**D-366 · 2026-11-21 · Claude, integrator** (TR-006, TR-053; amends D-363, closes OQ-067) — The T-12b review found three tracking gaps.
1. **OQ-067** was cited but never written. It is now logged and closed. Star thresholds scale too steeply for teams of 4 and 8. T-16 tunes the per-team-size star thresholds, using the level-1 bot table in OQ-067 as its baseline. Until then, the one stars assertion stays `it.fails`, and mean-dish growth stays strict. Options: (a) tune now inside T-12b, mixing bot work with scoring; (b) defer to T-16, which owns tuning. Chosen (b).
2. **The bot comparison floor** ("every round-1 cell matched or bettered within 1 dish", i.e. round 1 − 1 per cell) was ruled in T-12b's round-3 brief. Briefs and commits wrongly cited D-333, which is about cook-picker taps. The floor itself is recorded here.
3. **D-363 addendum.**
   - Six cells stay below their round-3 counts: 2/810/8 (15 → 13), 3/809/4 (13 → 12), 5/808/4 (17 → 16), 5/809/4 (17 → 16), 6/808/4 (10 → 9) and 8/808/4 (7 → 6). All are still within round 1 − 1 and are carried to T-16.
   - D-363's "specific to this seed" is softened. The trace shows the kopi waiting behind the single counter on 2/809/8 and does not prove the cause is unique to that seed. Round 5's attempt 2 moved 2/810/8 from 13 to 17, so T-16 should treat single-counter contention as a general cause.


**D-367 · 2026-11-21 · Claude, integrator** (DATA-002; amends D-364) — The R-22 review found two places where D-364's wording does not match the code.
- **Where the fill runs.** No production path reads saved settings back today: the host snapshot keeps no selection. The fill runs in `prepareMatch`, which every Start goes through. There it receives either live leader settings, already filled and checked, or settings from a restarted round, already checked. So it changes nothing for those and protects any future saved-settings reader.
- **Unknown keys.** `withSettingDefaults` drops keys the schema does not know, so an obsolete saved key passes instead of failing.
- **Options:**
  - (a) keep the fill in the Start funnel and record both points;
  - (b) remove the fill and fix only the test fixture.
- **Chosen:** (a). A future saved reader gets the same tolerance, and dropping obsolete keys is the right behaviour for saved data. Live leader input is still checked strictly before it reaches Start.

**D-368 · 2026-11-21 · Claude, integrator** (TR-053, TR-052, TR-058; T-14c) — TR-053 says bots fill a team "to a chosen team size". Versus has no Team size control (C-37a), and T-14a requires a human on each team. Options:
- (a) Bots top up the smaller team to the size of the larger one, so 3 against 1 plays as 3 against 3 with two bots.
- (b) Add a versus team-size control that fills both teams.
- (c) No bots in versus.

**Chosen: (a).** It makes every versus match fair with no extra choice on the TV. C-37b may add a size control later on top of it.

**What versus bots do:**
- work their own team's kitchen;
- use the twist where cooking needs it: take from the shared pantry, throw trade ingredients across, serve the gold order;
- never use the sabo hatch, so a human is never sabotaged by a machine.

They count for their team's score like any cook. Randy may overrule.

**D-367 note · 2026-11-21 · Claude, integrator** — The defaults fill applies only in `prepareMatch` (Start). The stored-selection check (`validGameSelection`, PLAT-020) stays strict and still rejects unknown keys, as its test requires.

**D-369 · 2026-11-21 · Claude, integrator, from R-22** (RZ-004, RZ-007, RZ-031, PERF-001; D-351) — Choose local linear timer animations on TV and phones, with authoritative event snapshots and whole-second reduced-motion updates. Alternatives were per-step layout delivery and per-step TV public remaining counts; both cause avoidable network/render work at 60 Hz. Pause/resume must invalidate every connected phone’s cached layout so wall time during a pause cannot exhaust another phone’s bar. TV play text stays at 34 px: use a 34 px heading/clock row and elide category text rather than shrinking Worth. Keep the phone clock row at 21 px with 21 px digits at a one-em line height, preserving the required 34 px answer-label fit at 844 × 390. The integrator runs the Rabakz performance scenario and inspects batch UAT before closure.

**D-370 · 2026-11-21 · Claude, integrator, from R-22** — Amends D-203 — four-option private strips and timer floors (RZ-004, RZ-005,
RZ-031, CTRL-002; D-122, D-351). Apply the review-3 ruling: preserve the 55 px
private strip and 34 px Locked in/Locked out title at 844 × 390 by trying a landscape-only 5 px
outer margin. Keep the original 13 px-margin strip first, followed by the compact
8 px-margin / 5 px-gap-and-separation / 13 px-action-gap strip, then the landscape-only 5 px-margin
candidate. Landscape may fall back to a compact 34 px strip with 8 px margins, 5 px gaps and zero vertical title padding
and at least 21 px title type; retain 21 px horizontal pill padding. Prefer this over
13 px status titles, which would make the primary locked status the same size as notes.
Portrait stacks panel, four answers and optional action at 13 px margins / 8 px gaps,
with panel heights 55/89/144/233 px; it also works without timers. All games' option
cells pass `controlContentFits`: 89 × 68 px minimum, plus the scaled face floor for
face-bearing landscape options at every width, never in portrait. Reserve the timer's
21 px row and 5 px separation before packing content. These choices preserve targets
and readable status before spare padding. Normal frames add no render or network work; dropped-time corrections emit immediately when accumulated dropped time reaches ≥ 100 ms; only phone resends are throttled to once per second; batch visual UAT and performance evidence remain required before closure.

Record alongside D-351: TV question/reveal headings use the original CSS rule at
34 px, matching the 34 px timer row; category text elides before required play text
shrinks. Local clocks resynchronise after dropped host simulation time and on pause
or resume. Timer restarts change layout revision; increasing remaining time also
triggers delivery. This corrects the earlier incomplete architecture paste blocks.

**D-371 · 2026-11-21 · Claude, integrator, from R-23 review 1** — Rabakz with three or four teams (RZ-006, RZ-008, RZ-012, RZ-016, PLAT-025; under D-345).
- **Running joins in free-for-all.** A match keeps the mode it started in. A free-for-all started with 1–4 players stays a free-for-all when players join mid-match, up to 8. RZ-012's "5 or more play in teams" is applied when the match starts.
  - Options were: refuse a fifth running join, or allow it.
  - Allowing it was chosen because refusing would lock friends out of a party game for a reason they cannot see.
  - One eight-player free-for-all fixture stays in the tests.
- **TV footer during a question.** Teams keep their own corner in team-id order (D-350) and never reorder mid-question.
- **Scoreboard and podium.** These rank teams by place. With three or four teams, player rows show each player's overall place, ordered by score, beside the team colour bar.
- **Reveal line.** At every team count the TV keeps the reveal line, including the streak ("Streak N · +50 bonus") and "Nobody got it right".
- **Uneven splits.** Every legal split from 5 to 8 players must fit the footer at 1920 × 1080, for example 3-1-1, 3-2-1-1 and 5-1-1-1. This is a fit requirement, not a cap on team size.
- **Full-tie wording.** "Tied for first" stays for two teams, where the sentence reads naturally. Three or four teams use "=1" places.

**D-372 · 2026-11-21 · Claude, integrator, from C-02 review 5** — Relay fallback choices (NET-003, NET-004; amends D-179 wording; under D-345).
- **Degraded grants refresh quickly.** When the provider is slow or failing, a grant carries STUN only. It now has a TTL short enough that the phone fetches a real grant within seconds of joining, so redials no longer go out with STUN only. Per-room grant reuse is not built, because the short TTL closes the same gap with less state.
- **One piece of advice.** When the relay limit is reached, the phone shows the existing "could not connect" advice: "This phone could not connect to the big screen. Connect it to the same Wi-Fi as the big screen and scan again.", with Try again (D-250). There is no separate "relay-limit-reached" wording. This applies to phones that were seated before and to phones that never were.
- **Local development stays offline.** Without TURN settings, the pairing server sends an empty ICE-server list, as before. Local, UAT and performance runs make no outbound STUN requests. The STUN-only grant is used only when TURN is configured but a grant cannot be given.
- **A host upgrade for an expired room spends no credential.**
- **Still to check against the real service (Randy's Cloudflare account; does not block merge):** the response shape, the usage query, the rate limit, whether a host-side relay alone gets a phone through when UDP is blocked, how long real browsers take to report "failed", and current pricing. These are listed in docs/slices/C-02-relay.md.

**D-373 · 2026-11-21 · Claude, integrator, from R-23 review 3** — Rabakz winner rows at three and four teams (RZ-012, RZ-016, RZ-031, PLAT-025; under D-345).
- **What a member row shows.** With three or four teams, the TV shows the status glyph and the score on one 34 px line: "⊘ 1500", "••• 1500", "→ 1500", and "✓ 1500" for a reveal winner. The row drops "pts" and the "+N" gain.
- **Where the gain still appears.** The team header, the reveal outcome line and the accessible text (which keeps "pts").
- **Options considered:**
  - (a) keep "✓ +N 1500 pts" and shrink names below six characters;
  - (b) stack a 21 px glyph above the score, which was unreadable at TV distance;
  - (c) the single line above.
- **Chosen:** (c), so every name keeps at least six characters and an ellipsis.
- Two teams are unchanged.

**D-374 · 2026-11-21 · Claude, integrator, from T-14c review 2** (TR-053, TR-056, TR-061; D-368) — Wok Kaki versus bots.
- **Bot seats.** Bots added to top up a versus team exist only during play: they are added at Ready and removed when the round ends.
- **Late joins.** When a phone joins mid-round, it watches and never takes a bot's place. The next round's Ready rebalances the teams.
- **Seat 9 and above.** If every seat is full, a bot moves to seat 9 or above and keeps its old colour token. During play the TV marks versus cooks by team colour, so nothing visible shows. A bot can never reach a pick screen. Options were a team-neutral token, or this note. This note was chosen, because nothing visible changes.
- **Carried to T-16.** The review's test findings move to T-16, which works in the same bot code:
  - N1: a same-seed replay and a `publicView` key check for versus.
  - N2: served floors per configuration, and failing a holding bot that the recovery rescues.
  - N4: arena-derived goals in the scripted human.

**D-375 · 2026-11-21 · Claude, integrator, from C-37b review 1** (PLAT-006, PLAT-023, PLAT-025; D-355, D-359) — TV team setup and settings.
- **Leader pick-up and drop.** The leader's D-pad focuses a player on the TV, Circle picks up their marker and the stick moves it, Circle drops it. This refines board B ("each player moves their own marker") so the leader can still place a player whose phone is idle. Options were: drop the leader move, or keep it with pick-up/drop. Keeping it was chosen, because PLAT-025 lets the leader move players.
- **Own-marker moves** are accepted while the team screen is open, gated by a team-screen epoch, not the whole-view revision, so presses at the same moment from several phones all apply. Leader-only actions keep the strict revision check.
- **Leader focus** moves spatially: Left/Right between team columns, Up/Down within one, Down from the bottom row reaches Start. Cross drops a held marker before it backs out.
- **Multi-select settings** use one column: Up/Down move, Circle toggles.
- **Rabakz scoreboard.** Every phone keeps the Menu (pause) button; only the leader's phone gets the menu remote for Continue.
- **Main's Tabao Rush bot tests.** C-37a's merge replaced the action-driven cook picker, and the bot matrix tests on main still sent the old `header-action` and `ready` actions, so their rounds never started (65 of 66 matrix tests fail on main). T-14c round 3 ports them to the frame picker before T-14c merges, with every floor unchanged. Merge layers must include `games/tabao-rush` whenever its picker changes.

**D-376 · 2026-11-21 · Claude, integrator, from C-37b review 2 and T-16 round 1** (PLAT-025, TR-006; D-375, OQ-071).
- **Leader moves on the team screen.** Stick moves of a held marker and D-pad focus steps are gated on the team-screen epoch (plus a hold token for held moves), like players' own moves. Only Circle and Cross keep the strict revision check, and a refused press tells the leader's phone to press again. This replaces D-375's "leader-only actions keep the strict revision check". Reason: a held move or a focus step cannot hit the wrong target, because the host holds the target, and dropped presses broke PLAT-025.
- **Phone bundle.** Phone code never imports `game-registry`. Per-game phone facts (the Continue control) live in small modules such as `apps/web/src/menu-continue.ts`, because the registry pulled Rabakz's question bank into the phone.
- **T-16 scope.** The star crew factors and order rate are fixed in `docs/games/tabao-rush.md`, which only Randy changes. T-16 measures every level, proposes a star-factor table in its slice note and waits on OQ-071 for the change. The `it.fails` stars assertion stays until then. Options were: edit the game doc (not allowed), tune only the per-level bases (cannot fix crew-size fairness), or measure and propose. Measure and propose was chosen.

**D-377 · 2026-11-21 · Claude, integrator, from C-37b rounds 11–12** (PLAT-022, PLAT-023, PP-005, TR-020; D-355).
- **Phone Menu during play keeps board 4's chip.** Round 11 ruled one Menu button style for every phone, and Codex removed the board 4 Menu chip and the header-action pill from gameplay. That broke the controller's fit and coverage tests and went against a chosen board. The ruling is withdrawn for gameplay. In play, the header, Menu chip and header action stay exactly as board 4 drew them. On menu screens (Results, lobby, team setup, waiting, and the leader's scoreboard remote), the header has two rows and Menu sits beside Leave as a bordered button. Options were: one style everywhere (breaks board 4 and the fit budgets), or keep board 4 in play and use the action row on menu screens. The second was chosen.

**D-378 · 2026-11-21 · Claude, integrator, from X-12 round 1** (RZ-032, PLAT-022; D-355, D-375; amends R-21's phone layout).
- **The leader's scoreboard phone is the remote only.** Since D-375 the leader's phone on the Rabakz scoreboard shows the menu remote (Continue by Circle, Menu beside Leave) and no longer shows R-21's Place, team name, Team score and Your points. Non-leaders keep R-21's view. Results phones show the shell's compact stats (PLAT-022). Options were: put R-21's stats back above the remote (crowds the two-row header at 667 × 375 and repeats the TV), or keep the remote only, with the standings on the TV under D-355. The second was chosen. The batch UAT (X-12) checks the layout as it is now.

**D-379 · 2026-11-21 · Claude, integrator, from T-16b round 1** (TR-053, TR-006; D-376).
- **Served floors for the small-crew bot tests.** Round 1 held every team-2 and team-3 cell to the minimum two-cook dish count from T-16's three seeds. That was the integrator's brief error: team 2 with one idle human is one bot, and a three-seed minimum is no floor for unseen seeds. Floors are now: one bot (team 2), 3 dishes on levels 5–8 (T-16's one-cook cells served 3–6); two bots with an idle human (team 3), 70% of the two-cook minimum, rounded down: level 5 7, level 6 6, level 7 5, level 8 4. Seed 813 serving 1 dish with one bot on levels 5 and 6 is treated as a fault and fixed, not floored. Options were: keep the brief's floors (fails on normal seed spread), drop the unseen seeds (hides the seed-813 stall), or the floors above with the stall fixed. The last was chosen.

**D-380 · 2026-11-21 · Claude, integrator, from C-40** (PLAT-004, PLAT-011).
- **Lobby status rows align by their top edge.** The batch UAT found seat status rows out of line: empty seats' "Scan to join" at reading size (type-34) wraps to two lines and, centred in its track, starts higher than a named seat's one-line status (type-21 beside Remove). The TV board scales as one piece, so 720p and 1080p wrap alike. Options were: one small size for every seat (breaks the reading size PLAT-011's layout test pins for empty seats), or keep both sizes and anchor every status to the top of its track. The second was chosen. The header hints may wrap inside the fixed 89 px header with at least 13 px to the player count.

**D-381 · 2026-11-21 · Claude, integrator, from the batch UAT (X-10) and C-41 round 1** (RZ-021, DATA-004; R-13).
- **Credits scroll on the TV.** The batch run of X-10 (written 2026-11-19) failed because Credits scrolls at 1280 px and wider. R-13 (2026-11-20) made that scroll deliberate: its 74 photo credits stay at reading size, and `legal.dom.test.ts` asserts the scroll and reaches the last credit. C-41 round 1 grouped the credits into a compact one-screen layout, but that reverses R-13's choice for a page nobody plays on. Options were: compact one-screen credits (smaller type, renamed links), or keep R-13's scrolling credits and correct X-10's stale assertion. The second was chosen; C-41 is closed unmerged and X-10's script is fixed in X-14.

**D-382 · 2026-11-21 · Claude, integrator, from the batch image review (C-08)** (PLAT-011, PLAT-021; D-302, D-355).
- **The leader's phone keeps the lobby removal list.** D-355 keeps lists off the phone when the TV shows the same thing. The TV lobby shows Remove on each seat, but in the lobby the phone is not a remote (it shows Pick a game, Settings and Change name), so in a phone-only room the TV's Remove can be reached only from a keyboard at the TV. Options were: drop the phone list (a phone-only room could no longer remove a player), or keep D-302's list on the leader's phone as a logged exception. The second was chosen until the lobby is driven by the remote.

**D-383 · 2026-11-21 · Claude, integrator, from the K-13 review** (CTRL-007; D-132, D-203).
- **Titled private-panel body text steps 21 → 13 and never exceeds its title.** When a private block has a title, its body text takes the type step 21, falls to 13 when the block is too short, and is capped at the title's step. The renderer has done this since b485254e (D-203 to D-206); D-203 named only "the type-step cap". This records the steps so the K-05 check traces to a decision.
- Options: (a) record the renderer's behaviour (chosen; it reads correctly in the K-05 images 16 and 33); (b) make titled body text follow D-132's 34 → 21 → 13 (34 body text would be larger than many titles).

**D-384 · 2026-11-21 · Claude, integrator, from the K-13 reviews** (CTRL-002; amends D-328's wording; D-306, D-122).
- **A scaled controller layout is centred on both axes.** D-328 scaled a layout that cannot fit "from the top centre"; with parts placed for a box wider than the play area, that left controls off the right edge (K-04 `every` at 667 × 375). The renderer now scales from the top left and translates by the fit offsets, so the scaled layout is centred horizontally and vertically inside the play area. For layouts limited by height whose width already fills the area (D-328's real cases, 874 × 290 stick and faces, the Ali Bomb grid) the result is the same as before.
- **The stick + four-face ring starts from the D-122 preferred face (`buttonSizes(viewport).face`) and shrinks its gap first (D-306), with face offsets rounded up to 1/64 px so the realised rim gap is never under the chosen gap.** Wok Kaki's play controller therefore changes: 13/108 at 667, 21/110 at 844 (was 13/112.2), 21/121 at 932 (was 21/123.2).
- Follow-up noted, not in K-13: when a layout is scaled, `.ka-layout-surface` shows a second, smaller dot texture in a band (DESIGN: one treatment per surface); it predates K-13.
- Options: (a) centre on both axes (chosen; nothing cut off, same result for D-328's cases); (b) keep top centre and shift only horizontally (leaves an empty band below short layouts on tall phones).

**D-385 · 2026-11-21 · Claude, integrator, from X-08 round 1** (NFR-REL, PERF-030; D-100, D-249).
- **The 30-minute soak runs on the development build and uses the existing development-only hooks** (session-adapter game wrapper and callbacks, action timing, data-revision) to prove applied inputs, released holds and phone/host view agreement. PERF-030 is a stability requirement (no crash, memory growth under 10 %, no stuck input), not a frame-time budget; the development build carries more instrumentation, so its memory growth is a conservative bound. No production observer is added: production code stays free of test hooks (CLAUDE.md, D-100). Frame-time budgets remain assessed on production builds (D-249).
- **Between games the soak drives the TV with the host keyboard** (a real control since C-37c), and plays each game with every phone's controller. This keeps X-08 independent of the X-14 remote helper; the phone remote is covered by X-11 and the console slices.
- Options: (a) development build with existing hooks (chosen); (b) add an opt-in production observer (ships test code, widens the attack surface of the production bundle); (c) black-box production run (cannot prove stuck input or desync).

**D-386 · 2026-11-21 · Claude, integrator, from T-21 round 8** (TR-058; D-220; A-11).
- **Versus order-card step icons: 34 px for up to three icons, 28 px for four**, drawn from the 34 px A-11 frames (downscaled, never upscaled from the 17 px half-detail frames), in one row centred in the band between the title and the urgency mark / patience bar. The 144 px versus card stays as it is: widening it to 167 px would push the five-card versus rows into the centre clock band (VERSUS_CLOCK_WIDTH).
- Options: (a) 34/28 px on the 144 px card (chosen); (b) widen cards to 167 px for 34 px everywhere (breaks the versus band layout); (c) 17 px half-detail frames (too small to read from the sofa).

**D-387 · 2026-11-21 · Claude, integrator, from the T-21 round 6–9 review** (TR-058; DESIGN §6; D-220, D-386).
- **Versus order-card dish titles are 21 px (tvType.label), on up to two lines, with the canvas width squeeze as a last resort.** DESIGN §6 asks for 34 px for text read in play; on the 144 px versus card a 34 px dish name plus one 34 px icon row and the patience bar cannot fit (a 34 px title must end by y 40; even "Chicken rice" needs two 34 px lines). The step icons carry the recipe at 34 px (28 px for four), and the co-op cards keep 34 px titles. This was main's fallback behaviour before T-21; it is now logged.
- **Icon gaps: 13 px (D-220) for two or three icons, 5 px only for four** (4 × 28 + 3 × 5 = 127 within the 128 px inner width).
- Options: (a) 21 px versus titles (chosen); (b) widen the card to fit 34 px titles (breaks the versus band layout, as in D-386); (c) drop the icon row on versus cards (loses the recipe steps players cook from).

**D-388 · 2026-11-21 · Claude, integrator, from the X-08 dry run** (PERF-030, NFR-REL, NET-005; D-385; PERF-010).
- **In the PERF-030 soak, a stuck input is one never applied, never cleared, or applied or cleared more than 250 ms after the press or release.** PERFORMANCE.md gives PERF-030 no millisecond figure ("no stuck input"); X-08 had borrowed PERF-010's 50 ms as a hard maximum on every sample. PERF-010 is a 95th-percentile latency budget measured on production builds on direct Wi-Fi; D-385 runs the soak on the development build with eight driven headless phones, where the press time also includes the driver's dispatch. In the 2-minute dry run all 272 inputs applied and cleared (median 22 ms, max 68 ms apply, 76 ms clear) and none stuck. The soak still reports median, p95 and max apply/clear latency as diagnostics; PERF-010 stays assessed by its own production run. No written budget changes.
- Options: (a) stuck = missing or > 250 ms (chosen; catches a held button that never releases or an input that never lands, and anything a player would feel as stuck); (b) keep 50 ms per sample (fails on driver jitter in a dev build, measuring PERF-010 in the wrong conditions); (c) stuck = missing only (would miss a release that lands seconds late).
- **D-388 addendum (2026-11-22, from the fifth X-08 dry run).** With phone touch timestamps and per-page calibration, 18 of 256 samples still showed the host applying or clearing up to 13 ms *before* the phone's touch time, against a calibrated uncertainty of 2 ms. The host can only apply an input after the phone's handler has sent it, so an inversion is clock-measurement error between headless pages, not a stuck input. For PERF-030: an observed apply or clear with an inversion counts as observed (latency recorded as 0); the soak reports the count and the largest inversion; the run is **invalid** (fails) if any inversion exceeds 50 ms, because then the measurement itself cannot be trusted. Stuck stays "never applied, never cleared, or more than 250 ms late".

**D-389 · 2026-11-22 · Claude, integrator, from the X-08 soak** (PLAT-025, D-349; OQ-072).
- **Ali Bomb stays free-for-all at every player count until its team rules exist.** PLAT-025 names Ali Bomb as a two-team game, but `docs/games/peek-poker.md` defines no team play, and only Randy changes that file (CLAUDE.md rule 1). Building team scoring without rules would invent game design. Ali Bomb therefore keeps `teams: 'none'`; the X-08 soak and the UAT scripts follow the app (no team screen for Ali Bomb); Rabakz keeps D-349's teams at 5–8; Wok Kaki keeps its versus split. Raised as OQ-072.
- Options: (a) free-for-all until rules exist (chosen); (b) invent team scoring (outside the rules file Randy owns); (c) block v1 on the answer (stops work the rest of the release does not need).

**D-390 · 2026-11-22 · Claude, integrator, from the X-08 soak** (PERF-030, NFR-REL; D-385, D-388).
- **PERF-030 memory growth compares the host heap at matching points, after every game has loaded once.** The 15-minute all-games run (cycle3-1122) took its baseline after Wok Kaki, before Rabakz had ever loaded. The heap stayed at 22.6–23.9 MB through Ali Bomb, then rose to 34.4 MB when Rabakz started and stayed there. That 55.8 % rise is the third game's working set, not growth over time. From now on, the warm-up is one complete cycle of every installed game. The baseline is the host heap after a forced GC at the game picker once that cycle ends. The end value is the same reading at the picker after the last completed cycle. Growth is end ÷ baseline − 1, and the 10 % threshold is unchanged. The 30 s samples remain for the gap rule and the report.
- Options: (a) cycle warm-up and picker-to-picker comparison (chosen: it compares like with like and keeps the threshold); (b) first sample to last sample (counts loading a different game as a leak); (c) per-game baselines (more complex; a leak that spans games could hide between baselines).

**D-391 · 2026-11-22 · Claude, integrator, under D-345** (TR-001, TR-003, TR-041; builds T-23) — **What a Wok Kaki order card shows: one picture per part of the dish, as it goes on the plate (option E).** Randy asked whether the step icons make a dish plain. They did not: chicken rice showed rice pot · chop · chop · plate and never said chicken or cucumber, and recipes with more than three steps merged repeats (rojak's three chops became one icon). Board: https://claude.ai/artifact/X5ioWNJUtKB4imsjXdGwfy (rebuild `python3 tools/boards/board_order_cards.py` in the T-23 worktree). Every option is drawn from the real items and step-icon atlases.
- **Chosen: E, result icons in one row** on today's 178 × 144 co-op and 144 × 144 versus cards. Each card shows the dish's parts in their finished state from the items atlas (`portion-<ingredient>-<state>`), with no merging, then rojak's mix step, then the container if the row still fits. The rows:
  - chicken rice: rice · chicken · cucumber · plate;
  - rojak: pineapple · turnip · cucumber · mix (the plate is dropped because the row is full);
  - satay: satay · cucumber · plate;
  - kaya toast set: bread with kaya · drink · plate;
  - laksa: broth · noodles · bowl;
  - char kway teow: kway teow · plate;
  - kopi / teh: the cup.
- Icons are 34 px (D-386 floor), or 28 px on four-icon versus cards (D-387 gaps). The HUD band and kitchen view are unchanged: 47 px co-op and 42 px versus clearance, as today.
- Cost: no new art. At most 32 uncached icon draws per frame at eight orders, or one cached blit per card. Half-detail hosts must also load the full-detail items page (+236,252 bytes, PERF-023). The process now shows in the state of each part (chopped, grilled, cooked), which TR-003's station order still drives; the game doc's §4 already names the parts ("chop chicken → chop cucumber").
- Options not taken:
  - A, today's process icons, does not say what to bring.
  - B, the same pictures on a 233 px card, covers the kitchen's bottom edge and crates.
  - C, ingredient → station lines, needs 377 px cards.
  - D, a golden 233 × 144 card, wraps the co-op row and covers 157 px of kitchen.
- Randy may overrule.

**D-392 · 2026-11-22 · Claude, integrator, under D-345** (NFR-REL, PLAT-008; C-49; found by the X-08 soak) — A phone tap made against an older layout or view revision is kept when the same control is still in the phone's current layout with the same tappable meaning (`tapSignature`: ids, option and card labels, grid cells) and is enabled now; it is delivered against the current revision. Otherwise it is dropped as superseded and counted for diagnostics only. The game still rechecks every tap against its current state and the real leader (`drive.ts`), so an answer after a question closes is still refused. The host bridge keeps one previous layout per phone, the session the last four. Why: the soak lost two valid Rabakz answers because the host sent an unrelated layout update within 2 ms of the press. Options considered: keep exact-revision matching and make the harness forgive it (rejected: hides a real lost press); accept any stale tap (rejected: a late tap could mean something else).

**D-393 · 2026-11-22 · Claude, integrator, under D-345** (PLAT-022, PLAT-024, D-352; C-50; found by C-18 rerun 4) — The TV's final-results and results hints follow whoever drives the TV now: keyboard copy when the keyboard leads, or after a real (trusted, non-repeat) key press on the TV; phone copy after any seated phone's press and at the start of each final screen. Synthetic key events (the phone remote's navigation) do not count. Why: the old flag turned on for good at the first keydown, including the remote's synthetic ones, so phone-led rooms saw "Enter: Continue". Options considered: keyboard copy only when the keyboard leads (rejected: an operator at the TV keyboard can always continue, and C-18 checks the switch).

**D-394 · 2026-11-22 · Claude, integrator, under D-345** (CTRL-001, CTRL-002, PLAT-006; C-51; found by R-04 and R-02 rerun 4) — In landscape the phone keeps Board 4's single 50 px identity bar: any status text (setting being changed, "Paused", ready prompts, team badge) sits on that bar between the name and the right-hand buttons on one line, ellipsised, with the full text as its accessible name; the controller lays out in its own measured box and re-lays out when that box changes. The control floors stand (D-051 face 110 px, D-053 in-play 89 × 68, 55 px tappable). Why: a second header line took about 34 px from a 667 × 375 play area and the remote overflowed (288 px of content in a 254 px box). Options considered: shrink controls to 55 px when space runs out (tried in round 1 and reverted: breaks D-051/D-053 and D-341 conformance); keep two lines and scroll (rejected: controls must not scroll).

**D-395 · 2026-11-22 · Claude, integrator, under D-345** (TR-055, D-311, D-355) — The Wok Kaki tutorial keeps the leader's "Skip tutorial" action in the phone's header during play, and the TV keeps "Leader: Skip on your phone". D-355 asks for a logged reason for any phone button outside the private-choice exception: during the tutorial the phone is the cook's controller (stick, Take/Release), the TV has no focus highlight to move, and Skip is a single in-play action like Menu, not a choice among items the TV lists. Options considered: move Skip to the TV behind a pause menu (rejected: adds a pause step to leave a 60-second tutorial); hold Cross to skip (rejected: Cross releases items during play).

**D-396 · 2026-11-22 · Claude, integrator, under D-345** (PLAT-020; C-52) — The game picker captures every tile's painted box (getBoundingClientRect, transform and animated size included) during render, before Preact commits the new focus attributes, and the retarget animation starts from those boxes. Options: (a) reconstruct the in-flight box from the saved destination plus the computed matrix (C-48; the browser still jumped because the layout had already changed under it); (b) capture before commit (chosen: it reads what is drawn, with no model of the layout). Codex's model could not reproduce the exact browser numbers, so the C-09 UAT decides closure.

**D-397 · 2026-11-22 · Claude, integrator, under D-345** (CTRL-001, PLAT-025; C-53) — In landscape every phone header (game page, selection remote, menu) uses one grid: name · status (own column, min-width 0, ellipsis) · connection · actions, the last two never shrinking. The selection remote's own two-row header rules apply in portrait only. Phone team-setup copy is shortened to fit 667 px: refusals read "Red needs a player" or "Team limit: N" (the TV keeps the full sentence), the team line reads "Blue · Stick to move", and setting rows drop "· ← → change" because the TV hint line shows it (D-355). Options: ellipsis only (refusals lost their meaning), a second header row (breaks D-394), shorter phone copy (chosen).

**D-398 · 2026-11-22 · Claude, integrator, under D-345** (CTRL-001, CTRL-002; C-54; X-08 r19 audit) — A pointerdown always starts a new press on the phone: any ownership the router still holds for that pointer id is released first, and a primary down drops stale entries of the same pointer type, so a missed release can never swallow a later press of the same option. Genuine multi-touch keeps one press per control until its last finger lifts. Options: keep the router and rely on release events (a missed release silently loses presses, matching the soak's lost answer); reset per layout revision (does not cover a stale pointer within one layout); reset on every pointerdown (chosen).

**D-399 · 2026-11-22 · Claude, integrator, under D-345** (PLAT-034; C-55) — Every game TV header reserves the in-game room-code panel's footprint (377 + 89 + 21 artboard px to the right) instead of letting copy run under it: the Rabakz header keeps its text left of the panel and the scoreboard's "automatic after N s" hint wraps under the heading; Peek Poker results pad below the panel; the Wok Kaki level select and cook picker headers stop short of it. Options: shrink or hide the room code during play (breaks D-298's readable code), let copy ellipsise under it (loses the hint), reserve the panel's column (chosen). Also fixed at merge: the TR-051 test still asserted no tutorial background although 28003164 bakes one (TR-055).

**D-400 · 2026-11-22 · Claude, integrator, under D-345** (RZ scoreboard, D-355; X-14 r23 question) — The Rabakz scoreboard and final screens need no focusable TV "Continue" button: there is one action, so the TV shows the hint "○ Leader continues" (and the automatic timer) and the leader's Circle on the phone remote performs it. D-355 puts *selections among options* on the TV; a single confirm is a remote button press with a TV hint, as on the game picker's Start. Options: add a one-item TV focus marker (adds a control with nothing to choose), keep the hint (chosen). UAT asserts the hint and that Circle advances, not a TV focus marker.

**D-401 · 2026-11-22 · Claude, integrator, under D-345** (CTRL-001, CTRL-002, PLAT-008, PLAT-034, D-394, D-400; C-56, C-57, C-58) — (1) While the game waits for a player to rejoin, the phone shows a full rejoin veil titled by an h2 ("Waiting for Randy to rejoin") with Carry on without them, Players and Leave, and the game controls underneath are hidden and inert. (2) The platform's remote final hint reads "○ Leader continues" (D-400); the results screen keeps "The leader chooses" because it offers two choices. (3) The session sends the rejoin-wait view only when it changes or a phone reconnects. (4) Every phone remote uses one header geometry: actions sit inside the 50 px bar with their 55 px targets reaching only into the play margin; the controls area never scrolls (C-58 found the 42 px overflow was the decorative surface extending past its box). 667 × 375 is the smallest supported phone; 568 × 320 cannot hold Ali Bomb's 4 × 4 grid at D-053 minimums and is out of scope. Options for (2): keep "chooses with their phone" (contradicts D-355), "○ Leader continues" everywhere (wrong where two choices exist), per screen (chosen).

**D-402 · 2026-11-22 · Claude, integrator, under D-345** (TR-052, TR-058, TR-061, PLAT-025, PLAT-030, PLAT-034, RZ-012; T-25, C-59, C-60, C-62) — (1) T-25 merged: Wok Kaki teams are optional (two teams of up to four) and the TV level select offers the versus arenas; co-op results carry team rows when players have teams. Its merge checks ran only games/tabao-rush and platform game tests, which missed five apps/web setup tests that still assume Wok Kaki starts without team setup; T-25 round 3 settles whether the tests or the flow are wrong, matching Rabakz. Merge checks for a game-meta change now include every non-browser apps/web test. (2) C-59 merged: the Rabakz team footer reflows around the room-code panel (compact team status when four teams). (3) C-60 merged: a tap signature keeps labels, so a late answer to an earlier question can never apply to the next one; cosmetic resends keep a tap valid only within the same view revision. (4) C-62 opened: the Wok Kaki cook-picker status is cut by the C-53 ellipsis; options were a shorter phone copy or a second header row in portrait; chosen: shorter copy that keeps the meaning, and every Wok Kaki selection-remote status added to the pure header-fit test.

- **Amended (TR-055 review, 2026-11-25; Claude, integrator, rule 10):** the first-run tutorial follows the first **co-op** Wok Kaki round in a room, not the first round of any mode. A room that plays versus first still gets the tutorial before its first co-op round, because the tutorial teaches co-op and versus players are new to it too. Only a completed co-op round clears `firstInRoom`.
  - **Options:** keep today's behaviour (versus-first rooms never see the tutorial), or count only co-op (chosen).
  - **Reason:** TR-055 says "on first run". T-14a and T-25 flagged this gap and it was never decided. Fixed in T-40.

**D-403 · 2026-11-22 · Claude, integrator, under D-345** (CTRL-001, TR-061, TR-064; C-62) — Wok Kaki cook-picker phone statuses become "<cook> · ○ to take", "Ready · × to release" and "Team: N · ○ to confirm" so they fit the 667 px landscape status column without an ellipsis (C-53's short-copy style). Options: these short strings, or a second header row in landscape (rejected: D-394 keeps a single 50 px bar). The fit test lives in games/tabao-rush (moved at merge from packages/controller-kit, which must hold no game code).

**D-404 · 2026-11-22 · Claude, integrator, under D-345** (PLAT-020, PLAT-025, TR-052; C-63, T-25) — The TV setup slot appears whenever a game offers a Teams choice, not only when it has settings fields, so Wok Kaki shows Teams, ○ Start and × Back. Found by A-12 in rerun 6: the phone said "Teams off" while the TV showed no rows. Fixed directly at merge (one condition in picker-route.tsx); the TV browser tests that asserted "no mirror for Wok Kaki" now assert its three rows and that the card still fits, and a game with neither settings nor teams still keeps its original geometry. C-62's copy was also updated in the apps/web tests its checks had not covered.

**D-405 · 2026-11-22 · Claude, integrator, under D-345** (PLAT-020; C-48, C-52, C-64, C-09) — The C-09 "picker tiles jump" failures are a measurement artefact, not a product fault. remotePress wraps each press in withClockPaused (Playwright fake clock), which fakes requestAnimationFrame and performance.now but not document.timeline, so the sampler skipped real frames; and dt from performance.now() after an await under-measures a frame. A real-browser diagnosis (Opus sub-agent) logged native frames: every retarget starts from the drawn box and no move exceeds C-09's bound. Options: (a) change the picker again, (b) fix the check. Chosen: (b) — C-09 takes dt from document.timeline, presses without pausing the clock during the sample window, and reports "inconclusive" when it misses frames; thresholds unchanged. apps/web/src/picker-rapid.dom.test.ts (merged) guards real continuity and fails when the retarget starts from the old destination. An optional ease-out for interrupted moves (a 2-frame hold, no discontinuity) is not adopted.

**D-406 · 2026-11-22 · Claude, integrator, under D-345** (CTRL-002, CTRL-004; C-67, K-12) — The phone route's runtime manifest installer (from before D-327) is removed: since D-327 the shared index.html head carries the manifest link and the capability metas on every route, so phones had two manifest links. Options: make the installer skip existing nodes, or remove it. Chosen: remove it, one source of truth; the unit test now asserts the head holds each exactly once.

**D-407 · 2026-11-22 · Claude, integrator, under D-345** (PP-005, CTRL-001, CTRL-005, D-051, D-394; C-66, C-58) — C-58 clipped the phone's felt painter to the play box, so its texture no longer lined up with the shell (a seam); and its header actions had 89 × 55 targets, under DESIGN's 89 × 68 for anything tapped during play. Fix: the painter is shell-sized again inside a clipping wrapper (C-58's no-scroll kept), and header actions keep the single 50 px visible bar with 89 × 68 hit areas; the play area reserves 21 px (φ token) above its controls so no target overlaps. The coverage test now measures each action's real hit area (button plus ::after). Found by running browser tests the merge checks had skipped; a browser-test sweep of main runs before the final verify.

**D-408 · 2026-11-22 · Claude, integrator, under D-345** (RZ-002, RZ-021, RZ-024; R-13, X-14 r42) — R-13's UAT needed "three different pictures in the first five questions", which production can never give: the selector excludes question one and spaces picture questions at least two slots apart (bank: 74 picture questions of 2,734), so three pictures first fit at questions 2, 4 and 6. Options: change the selector to allow it, or widen the UAT window. Chosen: widen the seed search to the first six questions; the UAT still proves three different real pictures are preloaded and credited in a two-phone match. The game is unchanged.

## D-409 — DEV level override accepts arenas; setup rejection logs its cause (C-70, 2026-11-22)

X-13's "Settings could not be loaded" with Teams On was `Unknown round level: arena-1`: the DEV-only `?level=` override
reaches `createRound({ levelId })` with no mode, and its pre-check searched kitchens only. Options: (a) let the pre-check
accept either catalogue when no mode is given, init still choosing by Teams; (b) have the registry pass `versus` from the id
prefix; (c) change the UAT script to stop using the override. Chosen (a): smallest, keeps the override useful for every
arena, and init already compiles by the TV Teams choice (TR-058). Production never passes the override. The host setup
boundary now logs the rejected loader's error and lets its own follow-up errors surface instead of relabelling them as a
settings failure. Evidence: `/tmp/claude-502-c70-evidence/X-13-wok-kaki-versus/ (c70-diag, c70-fix), copied before the worktree was removed.

## D-410 — Versus room code is placed against reserved HUD regions (C-71, 2026-11-22)

The room code covered the Blue team chip because the Wok Kaki HUD published one combined box, which blocked every corner and forced the fallback. Measuring visible leaves fixed the chip but placed the code at the bottom right, over Blue's order row, where orders 2–5 arrive mid-round. Options: (a) reserve each team's full five-slot order row, the clock and both chips before the round, so the code is placed once and never covers later content (chosen: PLAT-034 says it never covers content and nothing jumps mid-round); (b) re-place the code whenever orders change (it would move during play); (c) shrink the order row (changes the designed HUD). Result: the compact code sits in the free top band between the chips, ≥21 px clear (stills arena-1/2/3 at 1920 in issue/C-71 evidence). Co-op reserves its six slots the same way without moving an already clear code.

## D-411 — DOM regressions after C-55, C-59 and C-66 (C-72, 2026-11-22)

A one-off run of all 59 DOM tests on main found five failures the per-merge checks had skipped. Bisected: C-55 let Rabakz header items flex-shrink (fixed: header items keep their measured width; one comparison allows sub-pixel rounding only); C-59 dropped the two-team " pts" units, assigned a title to every name and its test still scaled by an old 1810 px footer (fixed in the view model; the test now scales by a stable reference); C-66 gave the phone Skip tutorial button an absolute position rule meant for menu buttons, so at 667×375 it hung off the left edge (fixed: the in-flow rule is scoped to menu actions). Refused in review and reverted: hiding the status mark in compact two-team rows; marks (⊘ ••• → ✓) stay visible and the width budget includes them. Options were per failure: fix app vs update a stale test; chosen per the measured cause. A sweep of every DOM test runs again before the final verify.

## D-412 — Phones treat the host's empty waiting snapshot as "not waiting" (C-73, 2026-11-22)

C-29 (rerun 8) found every phone left on the rejoin waiting panel after the TV's 3-2-1 countdown resumed play. The host ends a rejoin by sending `{ message: null, countdown: null }`; the phone kept that object as a truthy `waiting` state. Options: (a) the phone clears `waiting` when both fields are null (chosen: the host's explicit clear is already the protocol; smallest change; C-65's "Back in N" and leader Resume unchanged); (b) the host stops sending the empty snapshot and omits the field (changes the wire contract for every phone build); (c) clear on any phase change to play (would hide a real waiting state that starts during play). Unit tests reproduce both the rejoined and the other phones; `apps/web/src/phone-rejoin-resume.dom.test.ts` passes with 15 related DOM files.

## D-413 — Compact phone headers drop the status word, not the actions (C-74, 2026-11-22)

R-19 (rerun 8) found the leader's "✓ Connected" clipped under Menu beside Leave on the Rabakz scoreboard. Two causes: the kit's portrait `:has()` rule outranked the app's column placement, so status shared the shrinking heading track; and the menu buttons kept a `right` offset from their absolute rule. Options: (a) at 667 px and narrower, while the menu bar shows, hide the word "Connected" and keep the ✓ mark, with the full link state kept as the accessible name (chosen: actions keep their full target width; the mark still shows the state); (b) shrink Menu and Leave below the in-play width floor (breaks CTRL-005 targets); (c) wrap the header to two rows (takes play height from the remote). Stills at 390×844, 667×375 and 844×390, leader and follower, show no overlap. At merge the integrator widened `header-fit.test.ts`'s tail window of `phone.css` from 4,000 to 6,000 characters: the new block had pushed the D-394 token rules outside it; the assertions are unchanged.

## D-414 — C-74's status column rule applies to the menu remote only (C-75, 2026-11-22)

A full DOM sweep on main (62 files) found one failure: the Wok Kaki cook-picker phone heading ("Songkok · ○ to take") overflowed (cook-picker.dom.test.ts l.114). Bisected to C-74's phone.css: its high-specificity `:has(.ka-controller-heading) .ka-controller-link` selector, added to beat the kit's portrait rule on the leader's menu header, also gave the status its own track on gameplay remotes and narrowed their heading. Options: (a) scope that selector to `.phone-game-page[data-menu="true"]` (chosen: C-74's problem only exists on the menu remote; gameplay headings return to their pre-C-74 track); (b) shorten the gameplay heading copy (changes copy that fits before C-74); (c) hide the status on gameplay remotes (loses the connection state). The six affected DOM files pass, and a text guard in header-fit.test.ts keeps the selector scoped. Lesson: header CSS changes run the whole set of header-measuring DOM tests at merge, not only the issue's own.

## D-415 — TV focus rings take their surface's opacity while it enters or exits (C-77, 2026-11-22)

Rerun 9's C-17 still showed the pause menu fading in over a Rabakz question with its Resume focus ring already fully opaque: a crisp empty box over the answers for the length of the entrance (also rerun 8's "dark outlined box"). Both focus followers (`TVSelectionFocus`, `MenuFocus`) are separate overlay elements, so they did not share the entering surface's opacity. Options: (a) each frame while an ancestor animates, the ring takes the product of the computed opacity of the focused control's ancestors up to the ring's own container (chosen: one mechanism for every surface, follows each surface's own timing, easing and reduced-motion state; moves inside a settled panel are unchanged); (b) hide the ring until the entrance ends (a ring popping in after the panel breaks "overlap old and new states"); (c) move the ring inside each panel (per-screen patches and clipping). On exit the menu ring keeps its last target while the surface turns inert, so it fades out with it. `apps/web/src/focus-ring-fade.dom.test.ts` pauses the entrance and exit animations at fixed points and requires ring opacity ≈ panel opacity.

## D-416 — Shared team podium steps keep the team column gap (C-78, 2026-11-22)

Rerun 9's C-18 stills showed the Rabakz team final podium with three or four teams sharing a step: each team's member scores ended flush against the next team's seat badges ("1002", "06"). The members grid gets its column count inline, and screen.css gave a column gap only to two-column steps. Options: (a) every multi-column shared step uses `--rz-column-gap`, the gap the podium already uses between team titles (chosen: columns stay aligned under their titles; one rule for 2, 3 and 4 teams); (b) a wider gap only for 3–4 columns (misaligns members under titles); (c) drop names to fit (loses who scored). With four columns, 12-character names end in an ellipsis, the TV convention from D-200 (full name in `title`); totals always show in full. At merge the integrator let the new test accept only "name ellipsised" overflow entries: it had required no overflow at all while also asserting the ellipsis.

## D-417 — A second finger on the same option is a fresh choice; a repeated down is a lost up (C-79, 2026-11-22)

X-08 round 19 traced one lost soak input to the controller pointer router: while one pointer owned an option, a fresh press by a second pointer on the same option emitted nothing. Options: (a) discrete targets (answers, picks, grid cells — not held buttons) emit one choose for every fresh pointerdown, and release only when the last owner leaves (chosen: a tap is a choice; held-button semantics unchanged); (b) per-option debounce (drops a real second tap); (c) leave it (inputs lost). Games that must accept only one answer keep their own guard (Rabakz locks the first answer; its tests pass). At merge the integrator removed a guard Codex added at the brief's request that ignored a repeated pointerdown from an already active pointer: a repeated down without an up means the up was lost (C-54), and a mouse or pen always uses one pointer id, so the guard would have dropped every later tap after a single lost up. A repeated down is now a fresh tap.

## D-418 — The selected-round hand-off keeps each seat's input history (C-81, 2026-11-22)

Rerun 9's T-10 and T-17 showed one Choose on the Wok Kaki level select also taking the leader's cook: with one player a single tap went level select → cook picker → tutorial. Cause: starting the selected round removed every seat's input-buffer slot and the new session reset them, so the phone's next frame, with Circle still held, read as a fresh press in the picker. The layout-revision guard covers reliable actions, not sampled held-button frames. Options: (a) keep slots, sequence numbers and held state across the hand-off, discard pending edges, and skip only the new session's initial registration resets (chosen: one press is one edge across a module swap; reconnect resets unchanged); (b) make the picker ignore presses for its first steps (a timing guess that also drops a real fast tap); (c) send held bits with a layout revision (protocol change for one hand-off). Unit tests cover one and three players; the session-adapter DOM tests pass. Rerun 10 re-runs T-10 and T-17.

## D-419 — Winner headings never break a name inside a word (C-82, 2026-11-22)

Rerun 9's R-19 TV still showed "R19Noodl / e wins!": the shared results heading (Rabakz and Wok Kaki) and Ali Bomb's summary heading used `overflow-wrap: anywhere`. Options: (a) normal word wrapping with no hyphenation, so the existing ink-fit steps the heading down through the type tokens until whole words fit; Ali Bomb, at its fixed 55 px token, ellipsises the name and keeps " wins!" whole, full name in `title` (chosen: names stay whole or ellipsise per D-200, the outcome stays readable); (b) always ellipsise long names (loses names that fit at a smaller size); (c) leave the break (unreadable name). `apps/web/src/winner-name.dom.test.ts` checks 8- and 12-character names, including twelve W's, for players and teams at 1920 × 1080 inside the safe area, and fails on the old CSS. At merge the integrator fixed the test's own build (bank plugin, no code splitting).

## D-420 — The phone header's team chip ellipsises inside its padding and the name keeps a minimum width (C-83, 2026-11-22)

Rerun 9's X-12 phone stills showed the Rabakz team chip cut to "Re" at a hard edge in portrait (the player's name gone) and its text flush against the chip edge at 667 × 375. Options: (a) the name keeps a minimum visible width and ellipsises first, the chip shrinks and its inner label ellipsises inside the chip's padding, both carry full-text titles (chosen: D-200 naming convention; never a hard cut, never a vanished name); (b) drop the chip in narrow headers (players lose their team); (c) shrink the header type (below the phone type floor). A badge-only identity may use the empty heading track; the C-74/C-75 heading and menu-remote tracks are unchanged. All 12 header-measuring DOM files pass, including the new `phone-team-chip-fit.dom.test.ts` at 844 × 390, 667 × 375 and 390 × 844 for all four team names; stills seen (full name and chip at 667 × 375; "w…" and "Gree…" inside their padding in portrait).

## D-421 — Every host tap drop is named; valid taps survive unrelated control traffic and newer private views (C-80, 2026-11-22)

Three soak30f Rabakz answers were sent on an open control channel with no host record. The audit (slice note table) found two reproducible valid-tap drops on the host's entry path, neither proven to be the soak cause: (1) the peer's single receive allowance let non-action control frames exhaust capacity for actions; (2) the view channel discarded any action pressed on an older private-view revision before the layout validator could judge it. Options for (1): (a) bypass the allowance for actions (round 1; refused at review: unbounded actions on the authoritative host and parsing ahead of any limit loosen a protection); (b) keep the pre-decode aggregate ceiling (240 burst, 60/s, unchanged) and, after decoding, give non-actions 200 burst / 40/s and actions their own 40 burst / 20/s (chosen: every path bounded, non-action traffic can no longer starve taps; no normal phone path sends more than a handful of non-action control messages, per the audit). For (2): translate consecutive older view revisions with one constant-space offset so the existing validator decides eligibility; shell controls stay strictly fenced. Every refusal now emits one named development receipt (peer, view channel, host entry, session queue, game filter). The next soak reads these receipts beside host-forward for any lost input. At merge the integrator resolved a conflict with C-81 in session-adapter.ts (both kept: C-80's runner disposal and C-81's preserved input history) and found the one failing DOM test was the worktree missing packed assets, not the change.

## D-422 — The mounted game screen's attachment fills the stage (C-84, 2026-11-22)

Rerun 10's C-12 geometry diagnostic showed Wok Kaki's level select with its box at y = 540–1620 on a 1080 TV: header at y ≈ 595, cards off the bottom; seen in earlier reruns too. Cause: `MountedScreen` attached the imperative game renderer to an unstyled div inside the transition layer, and `.incoming` is a grid with `align-items: center`. The renderer's content is absolutely positioned, so the div had no height and was centred at half the stage; every percentage-height descendant collapsed with it. Options: (a) give the attachment (`.mounted-game-content`, and the preparation layer) `position: absolute; inset: 0` (chosen: fixes the cause for every mounted game screen; no per-game offsets); (b) set `top: 0` on the level select only (leaves other screens exposed); (c) change `.incoming` alignment globally (moves every shell transition). `apps/web/src/level-select-offset.dom.test.ts` mounts the production Wok Kaki screen through HostGameScreen/MountedScreen, enters by keyboard and by phone, checks the untransformed position mid-crossfade and the settled geometry; it fails on the old CSS (`layoutTop: 540`). The integrator corrected the test three times across rounds (see the slice note).

## D-423 — Development receipt checks tolerate a missing `import.meta.env` (C-80 follow-up, 2026-11-22)

Rerun 10's C-29d crashed in the UAT's own Node process with "Cannot read properties of undefined (reading 'DEV')" at `packages/platform/src/game/tap-receipt.ts:5`: C-80's receipt module read `import.meta.env.DEV` at load, and `import.meta.env` exists only under Vite and Vitest, not in plain Node, where UAT scripts and the `pnpm perf` simulations import platform modules. Every Wok Kaki slice imports the shared `chooseLevel`, so rerun 10 was stopped after R-02 and the rest rerun as 10b on the fixed tree. Options: (a) `import.meta.env?.DEV === true` in the two shared-package reads (`tap-receipt.ts`, `peer.ts`) (chosen: Vite still replaces it in the browser; Node reads false; no behaviour change); (b) move receipts out of shared packages (C-80's receipts belong at those points); (c) define `import.meta.env` in every Node entry (fragile). Game host files read it only in the browser and are unchanged. Separately, the full verify on d1c4e0e7 failed lint on an always-true guard in `phone-coverage.dom.test.ts` (from C-66), removed in 8b86ae70.

## D-424 — Rabakz TV categories in two tabs inside the setup panel (C-86, 2026-11-22)

Rerun 10b R-04 showed the TV's category list painting all 30+ rows below the setup panel over the seat cards: the multi-choice overlay was a single grid with no row limit. D-157 had already chosen two tabs (Around the world, Singapore). Options: (a) restore D-157's two tabs, with "All of <group>" first in each and a list viewport that scrolls only itself to keep the focused row in view (chosen: matches D-157 and the phone-as-controller rule, D-355; ← → switches tab, ↑ ↓ moves within one); (b) shrink the type until every row fits (unreadable at 1280 × 720); (c) a two-column list (still overflows with every category). `multiRows` in `game-setup.ts` is the one row model for the TV drawing and for `settingsKey`, so the TV and the input agree. `game-setup.dom.test.ts` checks each tab's last row inside the panel and clear of eight seat cards at 1920 × 1080, 1280 × 720 and 3840 × 2160. At merge the integrator restored the reduced-motion check on the row focus (Codex had replaced it with a check that the ring is hidden while the list is open). Visual check of both tabs is in the next batch UAT (R-04, D-318).

## D-425 — Peer receive buckets ignore a backwards clock (C-85, 2026-11-22)

Rerun 10's C-17 Menu presses during a Rabakz team match were refused as `peer-rate-limit` ×3, then `peer-action-rate-limit`, then accepted on press five. Round 2 found no flooding sender (0.1 control messages/s per seated phone, none from the held phone). The cause is in `peer.ts`: refill used signed elapsed time, so a host clock that steps backwards (the C-17 script installs and moves the browser clock; NTP can do the same in a real room) subtracted tokens from every bucket. A nine-second rollback reproduces the exact drop sequence in `team-match-menu.test.ts`. Options: (a) clamp elapsed time to zero and rebase (chosen: a rollback grants nothing and removes nothing; every burst and rate limit is unchanged); (b) switch the peer clock to a monotonic source (larger change across the clock interface; can follow); (c) raise the bursts (a loosened protection; rejected). The held late phone's "not admitted" was a stale UAT selector (`.phone-badge`, now `.ka-controller-seat`); its screenshot already showed seat 3. Confirmation is C-17 in rerun 11.

## D-426 — Full verify on main: three stale tests and one purity break fixed at merge (2026-11-22)

verify6 (main at C-85/C-86) failed five tests in three files. (1) `packages/netcode/src/review.test.ts` still expected 240 hellos through; since C-80 (D-421) non-action control messages stop at their own 200 burst, so 200 is the stricter, correct result. (2) `packages/platform/src/game/purity.test.ts`: C-80 put `tap-receipt.ts` (it reads `performance` and `globalThis`) inside the pure `game/` folder. Options: (a) move it to `session/` and pass it to `acceptedActions` / `stepChecked` / `driveStep` as an optional observer argument (chosen: the purity rules stay as they are; the session passes its existing `dropTap`); (b) a module-level observer in `drive.ts` (refused by the purity rule against module-level `let`); (c) exempt the file (a loosened check; rejected). (3) `tools/blender/test_levels.py`, `tools/assets/test_level_select.py` and `test_trolley.py` counted levels before the tutorial kitchen was baked (22 Nov 01:10): 13 sources, 12 level backgrounds, 17 level render jobs. Earlier verifies stopped at lint, so these went unseen. Targeted runs: game and session folders 377 passed, netcode review 44, asset pipeline 7.

## D-427 — Production Choose no longer takes the cook (C-87, 2026-11-22)

Rerun 10b T-08 and T-10 (production build) showed the leader Ready on the cook picker after one level-select Choose, despite C-81 (D-418). Cause: C-81's guard wrapped only the buffer handed to `createSession`; the real transport's receiver registration called `buffer.reset` on the adapter's own buffer, outside that guard, clearing sequence and held state so the retransmitted Choose became a new edge. C-81's test used a fake transport, so the development build passed. Options: (a) guard the adapter's one buffer for the whole registration window (chosen); (b) give the transport its own reset fence (two places to keep in step); (c) drop resets during every round start (would break later reconnects). The integrator wrapped registration in try/finally so a throwing setup cannot leave later reconnect resets suppressed. `production-choose.test.ts` reproduces the ordering and fails before the fix; the controller-lock-swap, cook-picker and phone-coverage DOM tests pass (34). Confirmation is T-08, T-10 and T-17 in rerun 11.

## D-428 — Versus reserves the gold-order plaque before the round (C-88, 2026-11-22)

Rerun 10b X-13 (arena-1, half detail) showed the compact room code in the top band covering the left of the gold-order plaque, which appears about 30 s into the round. D-410 places the code once against reserved HUD regions, but the plaque was not among them. Options: (a) add the plaque's full box (`GOLD_BOX`, shared with the renderer, independent of dish text and detail) plus D-410's 21 px clearance to `hudContentBounds` whenever the level has a gold-order twist (chosen: keeps D-410's place-once rule; nothing moves mid-round); (b) re-place the code when the plaque appears (moves during play, against PLAT-034); (c) shrink or hide the plaque (changes the designed HUD). `room-code-versus.dom.test.ts` now offers gold in every arena at 1920, 1280 and 3840 with 2, 3, 4 and 8 players and requires no intersection; the integrator split it into one case per detail level (full, half) so each keeps the original 240 s harness timeout after Codex doubled the cases (the first run timed out beside a full verify). Both cases and 44 targeted tests pass. Visual confirmation is X-13 in rerun 11.

## D-429 — Expanded start cards return to D-200's grid (C-89, 2026-11-22)

Rerun 11 C-09 measured the copy 28 screen px above the picture top at 1280×720 and "Who's in" 21 design px below. The expanded grid had `grid-template-rows: minmax(0, 1fr) auto`, 21 px gap and 34 px padding, so the picture inherited vertical centring in a stretched row, against D-200 (content-sized rows, 13 px top and bottom padding, 34 px sides, "Who's in" 13 px below the taller of picture and copy) and A-09 item 7 (copy top-aligned). Options: (a) restore D-200 exactly: `max-content` rows with start alignment, 13 px padding top and bottom, 13 px row gap, picture `align-self: start` (chosen; unused height stays below the strip, as A-09's budget records); (b) keep the stretched row and pin the picture to the top (the "Who's in" gap would still vary with the row); (c) shrink the picture (changes the 1.618 media ratio). D-200 does not set the picture-to-copy column gap; Codex had also cut it to 13, and the integrator kept it at 21 (`column-gap`) and tightened the CSS guard to match. `picker-copy-alignment.dom.test.ts` checks all three games, 1, 2 and 8 players, start, starting and error states at 1920, 1280 and 3840; with the setup, host, picker and shell-imagery DOM tests, 7 files pass. The integrator looked at 1920 and 1280 screenshots of all three games (fixture without pictures or fonts). Visual confirmation with real pictures is C-09 in the next rerun.

## D-430 — Wok Kaki co-op results show stars and the shared score (C-90, 2026-11-22)

Rerun 11 T-17's solo results read "Cook 1 wins! · 3 points" with no stars: the console results screen ranked co-op players (all place 1) as a contest and ignored `results.score` and `extras.stars` (TR-005: 0 to 3 stars). Options: (a) copy and data only in the existing layout; (b) a new star graphic on a design board. Chosen (a) under D-345: headline from the stars ("Three stars!", "Two stars", "One star", "No stars this time"; "Kitchen closed" when no stars, e.g. the tutorial), score line "N points · S of 3 stars" from the shared score, a "Cooks" badge group with every cook, and the list below shows cooks without places or per-cook scores. No new visual treatment, so no board. 'players' and 'teams' modes unchanged. Checks: Codex targeted tests and both type-checks; integrator ran winner-name, four-teams and host-keyboard DOM tests (pass) and both type-checks at merge. Seen on screen in rerun 12.

## D-431 — Cook plural; phone header status bounded track (C-91, 2026-11-22)

Rerun 11 X-11: the cook picker footer read "1 cooks", and the portrait (390×844) Rabakz results phone status measured clientWidth 115 / scrollWidth 204 with no ellipsis. Fixes: plural by count; the heading that holds `.phone-menu-status` becomes a one-column `minmax(0, 1fr)` grid so the status box itself shrinks and ellipsises (all orientations). Open: the visible text ("Questions: 10", ~82 px) fits the 115 px box, so the 204 px may come from non-text content; rerun 12 X-11 step 07 decides, and if it still fails the cause is found in a browser. X-11's `labelClipped` also rejects ellipsis overflow, so step 07 accepts only a status that fits; that is kept (strict) until the browser check shows which applies. "=1st" tied place is intended (D-312). Checks: Codex targeted tests; integrator ran phone-results-fit, phone-leader-header-fit and cook-picker DOM tests (pass) and both type-checks.

## D-432 — Portrait selection-remote header columns (C-92, 2026-11-22)

Rerun 11 T-09 (passed its script) showed the 390×844 cook-picker remote header overprinting "Cap · ○ to take" and "✓ Connected". Cause: the controller kit's portrait selection-remote rule (specificity 0,5,0) put the connection link in grid column 2, the heading's column; the app's own link rule (0,4,0) lost. Fix in apps/web phone.css: a more specific rule keeps the link in column 3, and on portrait phones up to 667 px wide the connection word is hidden (✓ mark and accessible name kept, as D-413 allows); the heading ellipsises with its full text in title. Checks: header-status.test.ts guard; phone-leader-header-fit.dom.test.ts now measures seat, name, heading, link and buttons for cook picker (short and long), Rabakz and Ali Bomb selection, scoreboard and results at 667×375, 844×390, 390×844, 375×667, 360×780 — it fails on main without the fix (heading/link overlap at 390×844) and passes with it; phone-results-fit DOM test passes; both type-checks at merge.

## D-433 — Compact phone header nicknames may ellipsise (rerun 12 C-09, 2026-11-22)

Rerun 12 C-09 reached, for the first time, its phone-header check "Full nickname fits without clipping" and failed at 390×844: the picker remote header shows "1 · Clo… · Watch the … · ✓ · Leave". The check dates from the original C-09 phone picker list (before D-355 made the phone a remote with the shared compact header). Options: (a) the nickname may ellipsise in a full compact header, with the full name in its title and the seat badge fully visible, as every other compact header already does (D-413); (b) give the nickname priority so the status yields first (still cannot fit 14-character wide names at 320×568 without a second row); (c) a two-row header (takes play height from the remote, rejected in D-413). Chosen (a) under D-345; the C-09 script is updated in X-14 round 71. Randy may overrule.

## D-434 — Compact header: the instruction keeps its text, the nickname yields (C-94, 2026-11-22)

verify9 on main failed cook-picker.dom.test.ts: at 390×844 "Songkok · ○ to take" is 9 px short (120 vs 111 px) now that C-92 keeps the connection link out of the status column. Options: (a) the instruction keeps its full width and the nickname ellipsises first (D-433 already allows nickname ellipsis with title); (b) let the instruction ellipsise (loses "○ to take"); (c) shorter copy. Chosen (a) under D-345; C-94 changes the track sizing. Also in C-94: header-fit.test.ts's fixed tail window of phone.css is anchored on the D-394 block (assertions unchanged).

## D-435 — Tap continuity across expired layout snapshots (C-93, 2026-11-22)

soak30k refused 12 Rabakz answers as "superseded", all within ~600 ms of a question opening. Round 1 fixed a synchronous-send ordering gap (a view counts as known while it is being sent). Round 2 reproduced, with the real Rabakz module, session and session links and eight seats, the question-start burst: other players' wrong answers send each phone two more layouts within 33 ms, and a tap on the opening layout with the previous view was refused because the bridge keeps one previous layout and the view had changed. Fix: for an expired snapshot, admit a known-view tap only when its wire is at or after that control's last label-sensitive change (TapContinuity.wire) and the target is present and enabled now. C-60's fences hold (previous question, disabled or missing option refused; cosmetic resends unchanged). The soak attribution is not proven; superseded drops now carry host wire/view/layout diagnostics, and soak30l settles PERF-030. Checks: 32 session-links tests (negative controls recorded), both type-checks at merge.

## D-436 — Results phone: personal score in teams, "○ Continue" status (C-95, 2026-11-22)

Rerun 12 R-19 (classified by X-14 round 74): on the Rabakz final Results in teams mode the leader's phone showed "Place =1st" with no score and the header status "Questions: 10". D-312 already requires the team's place beside the player's own score; the shell kept only stats labelled Place or Score and Rabakz sends "Your points" in teams. The status came from a retained setup focus because selectionStatus() ignores the phase. Decided under D-345: the Results phone shows "Place <team place> · Score <own points>" in both modes; on the game's final Results (before Continue) the leader's status is "○ Continue" (matching the TV's "○ Start" style; options were "Continue", "Circle to continue", "○ Continue"); selectionStatus is limited to the setup/selection phases. Fix in C-95.

## D-437 — Fast UAT loop (Randy, 2026-11-22)

Randy asked whether the loop could be made faster and for the approach to be kept as a standing rule. Where time went: each 1.5-hour rerun found one stale expectation per slice (scripts written before D-355/D-413), because slices stop at their first failure; fix rounds were chained; the integrator hand-traced some failures. Adopted (CLAUDE.md rule 12, WORKFLOW standing rules): slices collect independent failures and fail at the end (X-14 round 78 adds harness soft checks); one sweep round fixes all stale expectations after a screen-changing decision (round 77); fix rounds on different files run side by side; reruns cover failing slices only, shortest first, holding out a slice that fails twice on the same fault; failures are classified and fixed by Codex after one integrator look. Rule 11 gains: the integrator's review runs only the browser tests for the changed code, once per issue after its last round. Unchanged: one UAT at a time, one full check per merge batch, every still looked at, no threshold loosened. Moving the full check to cloud verify (pushing issue branches only) waits for Randy's yes.

## D-438 — Team chip in the compact phone header (C-96, 2026-11-22)

C-95 was merged while one of its three DOM checks failed: the integrator's test command piped through grep and its exit code was masked, so the merge step ran. phone-leader-header-fit at 390×844 (leader, teams scoreboard) found the team chip overlapping the status; round 69 had found the same chip clipped out of sight inside the player track. Fixed forward in C-96 (main is local; no history rewrite); verify10 was stopped and is re-queued after C-96. Decided under D-345: in compact portrait the team chip stays fully visible in its short form (colour and initial, full name in title and accessible name, as the TV's team badges abbreviate), the status ellipsises after the nickname has yielded (D-433/D-434), seat and actions keep their size; the DOM test also fails on a present part clipped out of sight. Process fix: the integrator's test runs check the test command's own exit status before any merge (no exit code masked by a pipe).

Merged after three Codex rounds: round 2 fixed the cook screen and the 390×844 session button; round 3 the leader Rabakz selection header at 667×375 (the grid reserves the full identity, the nickname alone clips; at 667 px and below the chip is a 34 px colour disc with the team's initial, full name as title and accessible name, and the connection word hides). The fixture now gives every screen a team chip and the DOM test checks seat and chip for any clipping. Checks: integrator ran phone-leader-header-fit and phone-team-chip-fit (2 pass, exit 0) and both type-checks at merge.

## D-439 — Versus late joiners get a team seat (C-97, 2026-11-22)

Rerun 12 X-13: a fifth phone joining a running 3v3 versus round (two bots) stayed on "Waiting for the lobby" (TR-056 requires watching until the next round). Cause: Wok Kaki declared midGameJoin but had no optional joinTeam hook; the session adapter only admits running team joins when the hook exists, so the joiner never reached the game's watcher path. Fix: joinTeam picks the side with fewer humans (watchers counted; Red on ties); the joiner watches with score 0 (D-358), bots stay this round, and they cook next round. Co-op unchanged. Checks: Codex targeted tests (7); integrator ran late-join-session.test.ts (3 pass, exit 0) and both type-checks at merge.

## D-440 — Shared placings on the platform Results (C-98, 2026-11-22)

Rerun 13 R-19 (round 82) found the platform Results after a Rabakz teams game listing tied rows as a bare "1" (RZ-016 is MUST: level players and teams share the placing, shown with "=" on the big screen and on phones, D-221). Fix: the platform Results ranking prefixes "=" to any place the game reports for more than one row, for teams and players; the game still owns the ranking (the platform does not re-rank or compare scores; the integrator changed Codex's score-equality test to place-equality at merge so a game's own tie-break is respected). The Rabakz TV podium and phone "Place" stat ("=1st") already complied; a regression test now holds them. Checks: results.test.ts (52) and rabakz views.test.ts (Codex, 91 with results), both type-checks, ESLint, and four-teams.dom.test.ts (2 pass, exit 0) at merge.

## D-441 — Header action clearance is a zone, not a strip (C-100, 2026-11-22)

Rerun 14 C-09 (round 89) found the leader selection remote's Choose within ~8 px (568×320) / ~18 px (667×375) of the header Leave's 89×68 target where 21 px is decided (D-407, D-413). C-100 round 1 showed a full-width play-inset increase (34 or 50 px) would newly force D-328 uniform scaling of Ali Bomb's 4×4 grid at 667×375 and 844×390, where it fits today, and found headerAction() models the target 3 px high (0–68 instead of 3–71). Options: (a) full-width inset — rejected, it shrinks layouts that fit; (b) shrink Leave — rejected by D-413; (c) per-action exclusion zone. Decided under D-345: (c). Each header action reserves its true border-relative target plus 21 px as an obstacle the phone placement engine keeps every play control out of, while the rest of the width stays usable; headerAction() is corrected to the true target. D-328 uniform scaling stays the fallback only where a layout cannot fit at its floors even without the zones (today Ali Bomb at 568×320) and must never newly start for a layout that fits now.

Merged 2026-11-22 (C-100). Integrator fixes at merge: when no zone-clear packing exists the baseline placement is kept unchanged (fits not lowered, so a private panel such as the Ali Bomb grid is never hidden); the placement search is bounded (20,000 candidate checks) so a dense layout cannot stall a frame. Unit tests (101), both type-checks and the four DOM files (phone-leader-header-fit, phone-page-height, phone-controller-resize, phone-coverage) pass.

## D-442 — Rabakz answers around the first correct one (C-99, 2026-11-22)

The C-99 review raised two rule questions. (1) A wrong answer that reaches the host after the first correct answer: today an ordinary tap is applied and costs 50, a retired tap is refused "closed". Decided under D-345: RZ-006 ends the question at the first correct answer and its 0.25 s window keeps only correct answers, so any wrong answer after the first correct one is refused "closed" with no penalty, ordinary or retired alike. (2) RZ-004's time limit against RZ-006's window: when the first correct answer reached the host before the deadline, correct answers within 0.25 s of it still score even if they arrive after the deadline (RZ-006 is the more specific rule); with no correct answer before the deadline, the deadline closes the question as before. Also: each all-wrong unlock (RZ-005) starts a new answer cycle with its own identity, and a retired answer from an earlier cycle is refused.

Round 4 ruling and merge (C-99, 2026-11-22). A wrong press refused "closed" after the first correct one costs nothing (no −50, no change to wrong presses or worth) but uses up that player's turn for the question (RZ-004: a press cannot be changed), so a later press by them is refused "closed". Every session refusal sends a named action-receipt only to the tapping connection; taps the room shell has already handled (team setup, settings, rejoin-seat) get no receipt, so a receipt never contradicts a press that worked. Pre-session drops that still know the tapping connection send a named receipt; the slice note lists those that cannot. A development-only phone observer reports receipts for the X-08 soak, which counts a named refusal as acknowledged but never as applied. Reviewed three times (Opus reviewer); unit tests and the four-teams and local-seat DOM files pass.

## D-443 — A backgrounded TV is simulated in UAT; real throttling is a play-test check (X-12, 2026-11-22)

Rerun 15 of X-12 failed its "real background TV" steps ("Cover must be a tab in the host window"; "Host never became hidden"). The integrator probed this harness's browsers: in Playwright's Chromium headless shell every page has its own window; in full headless Chromium and in headed Chromium a cover tab shares the window, but the TV page stays visibilityState "visible" after the cover is brought to the front, and minimising the window over the DevTools protocol leaves it visible too. Playwright keeps every page visible and launches Chromium with background throttling switched off, so no UAT here can produce a genuinely hidden TV. Options: (a) keep demanding a real hidden tab — rejected, it can never pass and blocks the rest of X-12; (b) drop the steps — rejected, the app's own visibility handling would go untested; (c) simulate: override document.visibilityState/document.hidden and dispatch visibilitychange on the TV page for the same eight seconds, then restore, and keep every clock, cost, reveal and return assertion strict. Decided under D-345: (c). The browser's own timer throttling of a background tab cannot be exercised by this harness; it is added to the open play-test list (OQ-073) for a real TV browser.

## D-444 — The retired-tap admission window is opt-in per game (C-102, 2026-11-22)

The full check after C-99 showed its retired-tap window (a tap on the layout the phone was still showing, within RETIRED_TAP_WINDOW_MS of a layout change, is forwarded to the game) had changed behaviour for every game: C-60's guarantee that a tap on a pruned revision (control removed, kind changed or audience changed) is refused as superseded no longer held. Options: (a) keep it platform-wide and rewrite C-60's tests — rejected, other games never asked for late taps and C-60 protects them from acting on a control that no longer exists; (b) remove the window — rejected, RZ-006 needs it; (c) make it an optional, game-neutral member of the game interface, enabled only by games whose rules decide late taps themselves. Decided under D-345: (c), enabled for Rabakz only. Every other game keeps C-60's strict refusal.

Merged 2026-11-22 (C-102): GameModule.retiredTaps (optional, default false; Rabakz only); the session keeps a tap's recorded host receive time so replays hash identically; settings, teams, rejoin, console and remove-player controls never get a session refusal receipt. 452 targeted tests and the game-setup-host, four-teams and local-seat DOM files pass; ARCHITECTURE §3 updated.

## D-445 — A release whose round ends before its clear can be seen (X-08, 2026-11-22)

soak30n passed every PERF-030 input check but two: each was a phone's last Wok Kaki press of a round, applied in about 13 ms, its release received by the host, and no clear observed. If a round ends within the clear budget after the release reached the host, no gameplay clear can follow and the control is not stuck. Options: (a) count it as a failure — rejected if the round really ended inside the budget, since nothing was stuck; (b) raise or relax the 250 ms budget — rejected, never loosen a threshold; (c) extend phase-end accounting narrowly. Decided under D-345: (c), only when the round ended within 250 ms after the release reached the host, the press was applied in time, and the sample is listed in the report; a release followed by more than 250 ms of continued play without a clear still fails. X-08 round 27 checks which case the two samples are before any change.

D-445 addendum (X-08 branch review, 2026-11-22): a named phone refusal counts as acknowledged for PERF-030 only when its reason is a game rule refusal (an explicit allowlist derived from the games' own rules, e.g. closed, wrong-cycle, wrong-question, disabled, invalid-answer). Platform or transport drops (superseded, no-layout, invalid-*, player-disconnected, session-*) and unknown reasons fail PERF-030 and are listed by reason. The released-at-round-end exemption also needs host evidence that the release arrived before the round ended, and a host game-filter refusal is never counted as applied. soak30o (all 27 refusals "closed", none released at round end) is re-run after the fix to confirm.


D-445 addendum 2 (soak30p, 2026-11-22): the host's own calibrated receipt of the release message also counts as evidence that the release reached the host, alongside a neutral step frame, when it falls between the phone release and the round end. soak30p's only failure was a held Wok Kaki move released 17 ms (about one simulation step) before the round ended, with no step left to show it neutral. A release with neither host record before the end still fails; the driver's own marker never counts.

**D-447 · 2026-11-23 · Claude, integrator (C-105 review; D-345 standing rule)** (NET-005, PLAT-032, TR-064, D-355) — A short stick flick whose press and release both reach the TV before a simulation step must not be lost (X-14 round 110 found the host kept only the newest axes, and the phone replaced unsent axes the same way). The host keeps such an excursion for one extra sample only when it started from rest since the last sample; when several happen between samples, the first that started from rest is kept, once. A stick already sampled as held is never replayed, so a release costs no extra step of movement and no latency (PERF-010). The phone sender applies the same rule against the last stick it sent. Alternatives: newest state wins (rejected: loses deliberate flicks on real phones); keep the largest excursion regardless of origin (rejected by C-105 review: it replays held input after every release). Buttons keep their existing edge latching.


**D-448 · 2026-11-23 · Claude, integrator (batch UAT R-20; D-345 standing rule)** (RZ-012, RZ-016, RZ-032, PLAT-034; D-399) — The Rabakz results header must contain its own line boxes, not only its ink. Since D-399 put the "Leader continues · automatic after 20 s" hint on its own row, the 1920 team scoreboard header lays out 113 px of content in a 110 px box (scroll overflow 3 px; nothing visibly clipped), and the overflow checker (`games/rabakz/host/overflow.ts`) fails R-20. Options were: (a) make the checker ignore scroll extents when no ink is clipped, or (b) keep scroll containment as a conformance rule and make the header box contain its rows. (b) is chosen: a checker is never loosened (CLAUDE.md rule 6 spirit, D-437), and a box that scrolls its own content is the fault the checker exists to catch. Fix in C-106.

**D-449 · 2026-11-23 · Claude, integrator (batch UAT K-05 rerun; D-345 standing rule)** (CTRL-007; D-132, D-203, D-441) — On the phone's empty private stats panel at 667×375, Points now shows at 89 px and Streak at 55 px; at K-13 both showed at 89. Each value still takes the largest type step that fits its own box (the K-05 rule, re-measured exactly as the app fits); Streak's box became shorter with later layout work (C-100's Leave clearance zone, D-441). Options were: (a) a follow-up to give both stat boxes equal height so the figures match, or (b) accept the step-down as a main/secondary hierarchy. (b) is chosen: Points is the figure players look for, nothing is clipped, and equalising would shrink Points or crowd the controls. Evidence: uat/evidence/K-05-private-panel/batch2r-1123/05-phone1-private-empty-stats-667x375.jpg.

**D-450 · 2026-11-23 · Randy (play-test, approved text in chat)** (CTRL-001, CTRL-002, CTRL-006, TR-032–TR-036, TR-041, TR-042, TR-055; D-355) — After his first real-phone play-test of Wok Kaki, Randy asked for clearer recipe guidance, a standard controller and tactile feedback, and approved this requirement text: CTRL-001/002 rewritten so every screen in every game shows a left stick plus ○ ✕ □ △ in fixed places with unused buttons dimmed, except the private pick screens (Ali Bomb's card grid, Rabakz's answers), which show only the private panel (his words: "for Ali Bomb grid and Rabakz answer selection specifically, no need for the controller"); CTRL-006 extended with an iOS 18+ haptic tick and distinct Android press/success/error vibration; TR-055 replaced by a guided first dish; new TR-032 (route on the order card in station words with arrows), TR-033 (accepting stations glow in the holder's colour), TR-034 (held item readable from 3 m), TR-035 (cooks never look as if standing on counters), TR-036 (station labels say what they do), TR-042 (every ingredient and dish recognisable in each state). He chose these over a recipe-book screen, step ticks, "who's on it" badges and a phone hint. Android vibration was not felt on his phone although phone-route.tsx calls navigator.vibrate: a bug to classify first. TR-041 and TR-055 reopened; CTRL-001/002 reopened.

**D-451 · 2026-11-23 · Claude, integrator (D-345 standing rule)** (CTRL-001, CTRL-002; D-355, D-450) — The four face buttons keep one meaning across the console: ○ (face-right) confirms/acts, ✕ (face-bottom) goes back/picks up, □ (face-left) and △ (face-top) are game actions. Wok Kaki stays ✕ Pick up, ○ Act, □ Dash, △ Throw; menus use ○ Choose, ✕ Back with □ and △ dimmed; the stick replaces the D-pad for menu movement (the D-pad part leaves the standard controller). Options considered: keep the D-pad in menus (rejected: D-450 asks for one layout); remap Wok Kaki to ○ Pick up (rejected: breaks what players learned and the tutorial). Reason: one meaning per button, least change.

**D-452 · 2026-11-23 · Claude, integrator (T-26 board; D-345 standing rule)** (TR-032, TR-033, TR-055; D-450) — Order-card route: option A, two-row station-word chips (437×270, 1.618:1, 34 px words, four cards plus a "+n" stack, +4.57 MB decoded texture, no per-frame work), with two fixes before merge: the kitchen leaves room for the taller card row so no station label is covered (A and B both covered the bottom plaque row), and every chip uses the station's own plaque word ("Cook rice", "Soup pot", not "Rice", "Pot"). Options: B next-step (+10.34 MB, hides the rest of the route), C golden icon-only glyphs (+2.88 MB, icons without words are what confused Randy). Glow: cook-colour corner brackets (ring dropped). Tutorial: styled TV prompt panel kept; its kitchen waits for the A-16 rebake. Board: https://claude.ai/artifact/4m6o6ntkHgMkG93hwJcngE

**D-453 · 2026-11-23 · Claude, integrator (A-16 board; D-345 standing rule)** (TR-034, TR-041, TR-042; D-450) — Wok Kaki item art: option A, the current style rendered larger and with stronger value contrast and state cues (+0 MB decoded texture), with held items drawn larger above each cook's head. Options: B bolder outlined (+2.11 MB), C golden-ratio footprint (+2.11 MB); both looked indistinguishable from A at 1080p native scale, so they cost memory for no gain. To confirm on the real TV before merge: items on counters and in hands at 1920/1280, the cook-over-counter depth fix, and PERF-001. Board: https://claude.ai/artifact/HLicWwNqyMzXdTTHdTBe2k

**D-454 · 2026-11-23 · Claude, integrator (K-15 review; D-345 standing rule)** (CTRL-001, CTRL-002, CTRL-004, CTRL-006, PLAT-011; D-306, D-377, D-450, D-451) — Calls left open by the standard-controller change: (1) the lobby leader keeps Remove on the phone, inside the lobby Options panel (PLAT-011; C-23 unchanged); (2) the visible stick slot is fixed, but in Wok Kaki play (no private panel) the stick's touch capture still covers the free left/centre area, keeping D-306's feel; (3) portrait stays out of scope: gameplay, private picks and Results keep the D-377 "turn your phone sideways" prompt (CTRL-004 names landscape); (4) a dimmed button or an unused stick gives no vibration and no press scale (a silent refusal, so nothing reads as a successful press), with aria-disabled and the disabled tokens; (5) screens where the player has no seat (join, removed, could-not-connect, rejoin chooser, rename, disconnected lobby) show no controller because there is nothing to control; (6) on screens where every player moves their own marker (X-11 team setup), the leader's stick moves the leader's own marker like everyone else's; (7) the private-pick exception is a declared layout flag set by the game (privatePick), read by one platform function that both the phone and conformance use. Options considered for (3): portrait controller for all screens (rejected: never on a board, CTRL-004 is landscape); for (4): error buzz on dimmed presses (rejected: Randy wants feedback for real presses; a buzz on dead buttons reads as a fault).

**D-455 · 2026-11-23 · Randy (chat, play-test follow-up)** (TR-034, TR-035; D-450, D-453) — Randy: "i want the items to be shown carried by the characters., if its on top of them, then their hands needs to be on top too". A held item must read as carried: drawn in the cook's hands, and if shown above the head, the cook's arms are raised holding it. This needs a carrying pose for the cooks (every facing, every cook look) from the Blender pipeline; options (arms-up overhead carry vs. held in front at chest with hands over the item's edges) go on an A-16 board with texture costs, decided by the integrator under D-345. He also asked why items are not made in Blender: they are; the pipeline pre-renders Blender models to sprites because live 3D in the TV browser (TCL Google TV) would not hold PERF-001.

**D-456 · 2026-11-23 · Claude, integrator (T-26 review; D-345 standing rule)** (TR-032, TR-033, TR-036, TR-055; D-200, D-450, D-452) — (1) The TV keeps DESIGN §4.3's 55 px safe margin (Randy-owned): every HUD box, card and badge sits inside 55..1865 × 55..1025; the kitchen takes whatever is left (as large as possible, ≥90% of main's scale) — round 4's edge-to-edge trade is reversed. (2) TR-032: arrows are drawn between chips. Chips name the plaque word first plus the ingredient or container where it tells players something ("Chop cucumber", "Plate: mix", "Plate · bowl"); different operations are never merged into one ×n chip; same-station same-ingredient repeats still collapse. (3) TR-033 as approved: every station that accepts the held item glows, Bin included (D-452's Bin exclusion is withdrawn; plain counters are not stations and stay unlit). (4) Plating counters are not numbered: all plating counters do the same thing, so they share the plaque word "Plate" (round 1's numbering was reverted in round 3; recorded here). (5) The card is 411 wide with a two-row route band; its proportion follows from the safe margin and the four-card row rather than 1.618:1 (D-452's 437×270 card no longer fits once the kitchen keeps its scale). Options for (1): edge-to-edge cards (rejected: breaks a Randy-owned rule); an OPEN-QUESTIONS item (not needed: the margin can be kept by fitting).

**D-457 · 2026-11-23 · Claude, integrator (A-16 carry board; D-345 standing rule)** (TR-034; D-455) — Carry pose A, both hands up, holding the item overhead, hands drawn over the item and the item anchored to the Blender hand socket. Board: https://claude.ai/artifact/DCkWeyPHkz7b49Dj6p9dSD. Options: A overhead (renders and passes every cook guard; +16.8 MB decoded upper bound, projected 100.0 of 256 MB, PERF-023/024 pass); B chest grip (fails the cook canvas guard in side facings; fitting it needs a larger frame for every cook animation, and from the top camera the item would sit under the head, which is what Randy reported). Reason: A shows what each cook carries with the hands on top, inside budget.

**D-458 · 2026-11-23 · Claude, integrator (T-26 r6 TV capture; D-345 standing rule)** (TR-032, TR-036, TR-055; D-452, D-456) — (1) Order cards never page: the whole route is visible at once (D-452 chose the full route; paging is the rejected option B). When a route needs more than two chip rows, the card grows a third row and the kitchen fits the remaining space inside the 55 px safe margin; words stay at 34 px. A leading arrow never starts a row; arrows sit only between chips. (2) The rice-cooking station's plaque is "Cook", so its chip reads "Cook rice" and never collides with the raw-rice crate "Rice" (same pattern as "Chop cucumber" at Chop and "Grill satay" at Grill). (3) The tutorial overview uses the station words the plaques use (satay: Pick up, Chop, Grill, Plate, Serve), and the skip hint names the controller button rather than an on-phone control (D-355). Options for (1): paging (rejected: hides half the route, what Randy complained about); three visible cards with wider chips (rejected: hides an order with 8 cooks); a third chip row with a slightly smaller kitchen (chosen).

**D-459 · 2026-11-23 · Claude, integrator (T-26 r7 stop; D-345 standing rule)** (TR-032, TR-055; D-355, D-458) — Measured at 34 px on a 411 px card, single-line chips need 4 rows (chicken rice, satay) and 5 (rojak), so D-458's third row alone cannot show whole routes. Amended: (1) consecutive steps at the same station form one chip naming every ingredient ("Chop chicken, cucumber"; rojak "Chop pineapple, turnip, cucumber"); (2) a chip may wrap onto two lines; (3) at most three rows; (4) only if a route still does not fit, chip icons are dropped (station word kept); never smaller than 34 px, never paging. (5) Tutorial skip stays the leader's header Skip (a session action like Options and Leave, not a selection; △ is Throw in play); the TV hint says "Leader: Skip at the top of your phone".

**D-460 · 2026-11-23 · Claude, integrator (T-26 card layout board; D-345 standing rule)** (TR-032, TR-034; D-452, D-458, D-459) — Card layout B: three wide order cards plus a "+n" count in co-op, one card per team plus "+n" in versus; chips may wrap to two lines and every route fits in two rows at 34 px; the Time/Score/Stars HUD (team scores in versus) sits beside the cards, so the kitchen gains the top band. Board: https://claude.ai/artifact/4Ra7KZrkszdEyZmomWiEh7. Options: A four cards, three chip rows (kitchen 75.3%/76.9% of main: too small for TR-034); B (kitchen 95.0%/97.1%, 8.5/11.4 MB decoded card rasters); C icon route with one ingredient line (92.1%/94.2%, but six ingredient lines overflow and the route is icons only). Reason: B is the only option with whole routes in words and the kitchen above the 88% target. A and C are deleted from the code.

**D-461 · 2026-11-23 · Claude, integrator (T-26 r10 stop; D-345 standing rule)** (TR-032, PLAT-002; D-332, D-460) — Under card layout B the kitchen keeps the top of the screen, so every HUD item lives in the right-hand HUD column beside the card row: time, score and stars (co-op) or team scores (versus), the gold-order box, and the room-code chip. If they do not all fit at 34 px within the 55 px safe margin, the cards narrow (routes still ≤2 chip rows; a third row is not allowed) to widen the column; the kitchen scale is never reduced for HUD items. Options considered: room chip over the kitchen corner (rejected: covers stations); smaller kitchen (rejected: D-460's reason).

**D-462 · 2026-11-23 · Claude, integrator (T-26 re-review; D-345 standing rule; corrects D-461)** (TR-032; DESIGN §4 `trA`, `vs`) — D-461's versus HUD column broke DESIGN §4 (Randy-owned): versus shows "team scores in the top corners, each team's orders under its kitchen, one clock in the middle". Versus therefore keeps main's arrangement: team scores top left (red) and top right (blue), one clock in the middle, each team's order card (plus its team-coloured "+n") under its own kitchen and marked in the team colour; the gold box and room chip take free space between or beside the cards, inside the 55 px margin, without covering a card, the kitchen or a score. The versus kitchen may give back the top band (target ≥ 94% of main). Co-op stays as D-460/D-461 (cards bottom left; time, score and stars bottom right, which matches §4 `trA`). HUD text gets a 13 px inset and boxes wide enough for the longest value ("9:59", "9999") at 55 px.

**D-463 · 2026-11-23 · Claude, integrator (T-26 r13 stop; D-345 standing rule)** (TR-032; D-462, DESIGN §4 `vs`) — With §4's corner scores and centre clock, 267 px versus cards leave the versus kitchen at 83.2% of main (76.7 px short). Versus regains height instead of shrinking the kitchen: team score panels and the clock are 55 px tall in versus (values ≥ 34 px, labels may drop to the team colour alone), and each team's card spans up to its kitchen's width so routes need fewer rows; the versus card height is the smallest that fits the worst-case route on every arena at 34 px. Target ≥ 94% of main; if the measured best is lower, the best configuration ≥ 90% is taken and the number recorded here. Co-op is unchanged.

**D-464 · 2026-11-23 · Claude, integrator (T-26 r18 review; D-345 standing rule)** (TR-055, TR-032; D-458) — To keep the tutorial Cucumber crate label 13 px clear of the step rings, round 18 renamed it "Cuke" on the plaque and in the instructions. Rejected: ingredient words must be the same on every level, on the plaque and on the card chip (D-458), and UI copy is plain. The tutorial instead moves the Cucumber crate so it is not beside any ring target (the tutorial kitchen is re-rendered on main after the merge anyway); its steps, overview and recovery test follow the new tile.

**D-465 · 2026-11-23 · Claude, integrator (K-15 r5–r6 review; D-345 standing rule; supersedes D-384's figures)** (CTRL-001, CTRL-002; D-306, D-340, D-341, D-454) — K-15 made three controller geometry and copy changes without a decision; they are settled here.
1. **Motion row on every landscape standard screen.** CTRL-001 fixes the stick and button slots on every game, so the 21 px motion row is reserved on every landscape standard layout, not only those with a motion part (extends D-340). The new figures replace D-384's: 667 wide gap 13 / face 100; 844 gap 13 / face 110 / margin 8; 932 gap 13 / face 121. The D-306/D-341 inset ladder stands at 13/8/5 (844×318 gives 5).
2. **Shoulder gaps.** Auxiliary controls (shoulders) may sit 5 px from each other and from the edge of the free centre. The core stick and face buttons keep the full margin between them (13, or 8 on the ladder).
3. **Lobby line.** The phone heading shows the whole instruction "Pick a game when everyone's in." with no cut-off: it wraps to two lines, or the type steps down within the phone type scale. A hidden screen-reader copy does not count as showing it.

**D-466 · 2026-11-23 · Claude, integrator (K-15 r7 review; D-345 standing rule)** (PLAT-025, TR-005, TR-055; D-355, D-454) —
1. **Leader focus across team columns from the phone.** On team setup the leader's Up/Down on the phone moves focus within a column; Down past the last row continues to the top of the next column, Up past the first row to the bottom of the previous one (reading order, like a TV menu). No TV keyboard is needed for any leader selection (D-355). Horizontal stick input still moves the leader's own marker (D-454(6)).
2. **UAT round clock.** A UAT round that runs slower than 0.95 game seconds per real second over any sample of at least 5 s of running clock fails with the measured rate, as does a round-state read that stays empty for 15 s. A slow clock is a fault to find, not a timeout to wait out.
3. **Scoreboards between questions are gameplay.** D-454(3)'s portrait rotate prompt covers Rabakz's in-match scoreboard as well as questions; the Results screen keeps its own D-454 rule.

**D-467 · 2026-11-23 · Claude, integrator (K-15 r9 review; D-345 standing rule; refines D-466(2))** (TR-005, RZ-004, RZ-006, PP timers, PERF-001) — The session clock keeps time owed after a long frame (K-15 r9) only up to **1,000 ms**. Time beyond that ceiling is dropped through the existing dropped-time path, which fires the clock resync that corrects the TV and phones, so after a long freeze or a hidden TV tab the game resumes at normal speed instead of racing ahead. While owed time is repaid the cap of 6 steps per frame stands. A machine that cannot keep up for a sustained period therefore still runs slow, and that shows up as a PERF-001 failure, not as a burst of fast play.

**D-468 · 2026-11-23 · Claude, integrator (K-15 r10–r11 review; D-345 standing rule; follows D-467)** (RZ-006, RZ-004; ARCHITECTURE §3) — Because the session clock now repays up to 1 s of owed time at 6 steps per frame (D-467), windows counted in simulation ticks shrink in real time during repayment. Rabakz's 0.25 s same-time window (RZ-006) is therefore measured in **host time**: each step's `StepInputs` carries a deterministic host timestamp for that step (the frame's host time spread evenly across the steps it runs), which is recorded with the inputs so replays stay exact, and Rabakz reveals once `hostTime − firstCorrectAt > 250 ms`. `step` stays pure: it reads the time only from its inputs. Other games keep tick-based timing; any later window that must hold in real time uses the same field. ARCHITECTURE.md is updated in the same slice.
**D-469 · 2026-11-23 · Claude, integrator (K-15 r17 review and measured X-13 run; D-345 standing rule; follows D-467)** (TR-005, TR-052, PERF-001) — D-467's clock debt policy stays unchanged; X-13's slow game clock was not a catch-up spiral. Rerun k15f-1123 (round-12 code, diagnostic wrapper on every step, heavy machine load) measured 0.83, 0.38 and 0.49 of real time. Round 18 added an allocation-free development clock hook, and rerun k15g-1123 (`uat/evidence/X-13-wok-kaki-versus/k15g-1123/REPORT.md`) passed every X-13 scenario: in the two heaviest rounds dropped time was 0 ms with no resyncs, and step-and-publish cost averaged 0.45 and 1.69 ms per frame (max 6 and 9 ms) while most frames ran 6 steps, because the headless host under Playwright's installed clock delivers animation frames about 100 ms apart. Options: (a) keep D-467; (b) repay at most one extra step per frame (review suggestion); (c) drop owed time as before K-15. Chosen (a): measured simulation cost leaves ample room and rounds finish at real rate. (b) is the fix if a later run shows advance cost near the frame time.

**D-470 · 2026-11-24 · Claude, integrator (K-16 review; D-345 standing rule; refines D-438)** (PLAT-022, CTRL-005, TR-064) — On the portrait cook picker of a team game, at phone widths of 375 px and below, the leader's header keeps the full cook instruction, the team chip, the connection mark and full-size Menu and Leave; the team nickname is the part that yields, down to a 5 px minimum (below the kit's 21 px nickname floor in C-96/D-438), where it may show nothing. The player stays identified by the seat disc and the full-name title. Options: (a) let the nickname yield to 5 px; (b) shorten the instruction; (c) drop the team chip. Chosen (a): D-438 already makes the nickname yield first, and the instruction and team are what the leader needs on that screen. The strict heading-fit browser check covers 390 px, and 375 and 360 px with teams.

**D-472 · 2026-11-24 · Claude, integrator (T-30 review; D-345 standing rule)** (PLAT-034; D-461, D-462, D-332) — (1) C-29d's kitchen chip-in-slot check rounds both sides to 1/64 px (the browser's layout unit) before comparing: an allowance of at most 1/64 px, the same as R-04's −1/64. The measured excess at 1280 was 4e-5 px of float noise (chip right 1243.333374 against 1243.333333). Options: (a) round to 1/64; (b) keep the exact compare, which cannot be met at 1280 because the slot edge is not representable. Chosen (a). (2) The Wok Kaki tutorial chip follows D-462's rule that the code never covers the kitchen: at 1920 the compact tutorial chip sat top-centre over the north wall (the content bounds published the floor, not the wall). The chip uses the free-corner rule against the kitchen's full bounds, wall included, at every size, and at a screen change the outgoing chip must not cover the new screen's cards (it covered the first order card for about 0.5 s). Options: (a) apply D-462 to the tutorial and the switch; (b) leave the tutorial as it is (no decision covered it). Chosen (a): players read the tutorial kitchen and the first order card at exactly those moments. T-31 builds it, with per-frame overlap checks in C-29d's strip and a cap on simulated settle time.

**D-471 · 2026-11-24 · Claude, integrator (K-17 rounds 1–10, two reviews; D-345 standing rule; amends D-132 and D-205's insets)** (CTRL-001, CTRL-002, CTRL-003; D-051, D-132, D-205, D-306, D-328, D-329, D-341) — Option and grid labels on the phone fit by one rule shared by placement (host conformance) and the renderer. (1) Insets are the drawn ones: 2×(EDGE_WIDTH + space[5]) = 16 px horizontally and vertically, 32 px across for a lone option; a label's line boxes (lines × step × lineHeight.body, at most three lines) must fit inside them, which keeps every letter inside the selected outline's inner edge. Grid and text controls round line-box heights up to whole pixels; option labels keep exact thresholds (two 21 px lines need 70.6 px). (2) Width estimates count graphemes with a deterministic approximation (marks, ZWJ sequences and flag pairs joined; no Intl, so the host and every phone agree, as the purity rule requires): emoji 1.25 em, CJK and fullwidth 1 em, accented Latin as its base letter. (3) When a private layout cannot fit the play area but does fit the 314 px design height, it is packed there and drawn with D-328's uniform scale, panel included, instead of the no-panel fallback; this amends D-132's 667 × 307 conformance gate. At 307 px the eight-long-option fixture draws 243 × 69 px rows (≥ 89 × 68); on a ≈301 px sideways iPhone (D-341) the same rows draw ≈ 67.8 px, which D-329 allows (placement keeps design-coordinate floors). Options considered: (a) compact zero padding with an ink-clearance model — withdrawn: measured DM Sans metrics (half-leading 1.65 px, tall ink 21/5 px at 21 px) left at most 0.65 px to gain and accented capitals would touch the outline; (b) 71 px rows — not needed once (3) applies; (c) the normal 5 px band as a hard line-box rule — chosen; (d) redraw the selected state — a visual change, not needed. Final audit (30,120 inputs, five phone sizes, both leader states): every bank answer set fits; no bank row is newly unfit or scaled; 26 private-grid geometry changes, none in acceptance or scale; the two eight-option leader rows at 667 × 375 move from the no-panel fallback to the scaled panel. Evidence: K-05 k17r9-1124 (selected line-box gaps 9.08 / 10.38 px against 8), K-04 k17r9-1124, uat/evidence/K-17/round10/AUDIT.md.

**D-473 · 2026-11-24 · Claude, integrator (T-32 rounds 1–6, one review; D-345 standing rule)** (PLAT-034, TR-030, TR-031; D-461, D-462, D-472) — Two faults found on main after T-31. (1) Room code: a measurement may only use content bounds registered for the screen on show — bounds carry a screen key (phase, round, question, tutorial step) and an outgoing screen's provider returns no bounds, so the chip stays hidden until the incoming screen publishes; a key mismatch hides the live chip without dropping the outgoing crossfade (DESIGN §3); Wok Kaki leaves the cook picker out of its bounds once the phase is not 'pick', so the tutorial always reserves its kitchen on first entry. C-29d checks first-entry clearance before the settle. (2) T-07's seat-colour check samples fixed 1280-px windows derived from the fixture's kitchen fit (cap x1012–1016 / y140–144, edge x1017–1021 / y81–83; T-31's fit 0.9466). Options considered for (2): (a) a development hook deriving the point from the cap mask's bounds — fell on the mask's translucent shadow; (b) from the mask's opaque alpha — no fully opaque 5×5 area (alpha-254 speckle) and the held chicken covers the cap centre in this fixture; (c) occlusion-aware sampling — more test-only code in the renderer for one check; (d) fixed windows with the derivation in a comment — chosen: deterministic, no production code, and they fail loudly if the fit changes again. Exact seat colour and contrast ≥ 3 unchanged for seats 1 and 5. Evidence: C-29d t32-1124 (production), T-07 t32r6-1124 (seat 1 [217,72,59], seat 5 [142,91,208]), nine browser test files.

**D-474 · 2026-11-24 · Claude, integrator (D-345 standing rule; board https://claude.ai/artifact/LMSSa4CozyXzEMELqXxXJy)** (TR-021, TR-033; D-072) — TR-021's TV half was never built: the simulation publishes each cook's target station, but the TV drew nothing, and TR-033's glow (corner brackets on every station that accepts the held item, only when holding) cannot say which one a press will act on (found by T-33's review). Options, composited on real kitchen stills with the renderer's geometry and seat tokens (T-34 round 1): (A) seat-colour rounded outline on the target station's front face, 3 / 5 / 8 px; (B) floor caret toward the station — hidden by feet; (C) lift and tint the existing plaque — one plaque cannot show two seat colours, fails a shared target; (D) A in golden-ratio steps, stroke 5 : inset 8 : radius 13 — chosen: strongest at 3 m, nested seat lanes for a shared target, clearly unlike TR-033's brackets. Cost: 8 pooled sprites built before ready, repositioned only when a target changes, no per-frame work (PERF-001 already measures 18 ms p95, so the perf run after the build must show no change); 144 ms ease-out enter, 115 ms exit, no bounce, instant with reduced motion. Built as T-34. Shared target (T-34 round 3): the front face is 41 px tall, so the lowest seat's outline sits on the face as designed and each further cook's ring is drawn one stroke outside the last (as TR-033's concentric lanes); outer rings may overlap neighbouring tiles. Counters (T-34 review): included — the simulation targets counters and Cross acts on them (place or take), so the same ring announces a counter press; options were stations only (the game doc's word) or counters too; chosen for "a press never surprises". The ring is drawn just above the station's word plaque and the south tile's occluder, below cooks and held items.

**D-475 · 2026-11-24 · Randy, in chat ("okay please go ahead with ur recommendations on the rules")** (NFR-TEST; WORKFLOW §3; CLAUDE.md rule 13) — Why the process rules kept bending (integrator's investigation, 2026-11-24): on 23–24 November there were 124 UAT run folders (C-29d 14, K-05 9, T-07 6), most of them on issue branches or reruns made stale by one-at-a-time merges, against D-318; 27 of 254 slice notes record a review verdict; three test or harness commits went onto main outside a merge. The causes found: (1) D-318 conflicts with rule 3's per-slice loop and rule 12's "fix rounds as failures arrive", and nothing said which wins, so the faster path won; (2) the standing check-in prompt rewards activity, so an idle slot got filled with a run; (3) rules held only in the agent's context fade across compactions; (4) no tool enforced the rules that bent, while the tool-enforced ones (thresholds, budgets) held; (5) merging one issue at a time made each earlier UAT stale. Decided: D-318 overrides rules 3 and 12 for the rest of v1; reviewed issues merge together and one UAT batch runs on main per merge batch; three guards are built as X-22 (`pnpm uat` refuses issue worktrees without a logged `--branch-ok` reason; a commit-msg hook refuses non-merge code commits on main without `integrator-fix:`; `trace_check.py` fails a newly done row whose slice note lacks `Review: clean`, with rows already done listed in a baseline the check skips, never backfilled); a check-in with a batch pending holds and says what for; the integrator re-reads the rules after every compaction. Options considered: guidance only (has already failed); guards (chosen).

**D-476 · 2026-11-24 · Claude, integrator (D-345 standing rule)** (PERF-023) — X-21's new C-29d request listener flagged three cook portrait masks in a production Wok Kaki round. Two independent reviews (X-21, T-35) agree that the cook picker's tint mask-images fetch them while the phones ready, which is before the round starts, and the listener began before the phones readied. PERF-023 forbids loads during the round, not before it. Options: (a) keep T-35 and preload the masks as data: URLs, which costs nothing in transfer but builds something no requirement asks for; (b) start the listener at tutorial entry, record every request with its phase, and reopen T-35 only if the batch run on main shows a load inside the round. Chosen: (b), under CLAUDE.md rule 1. T-35 round 1 (crossOrigin on the mask preloads) is not merged: a review showed it cannot guarantee reuse. Its worktree is kept until the batch evidence is in.

**D-477 · 2026-11-24 · Claude, integrator (D-345 standing rule)** (PERF-023; amends D-476) — The batch run of C-29d on main recorded every app-origin request with its phase. The last cook's portrait mask (portrait-auntie-mask) was fetched in the tutorial phase: readying the last cook starts the tutorial while its tint mask is still loading. That falls inside the "nothing loads from tutorial to results" window, so it is a PERF-023 fault after all. Option (a) of D-476 is taken: T-35 round 2 preloads every portrait mask as a data: URL decoded before ready, never a network or blob: URL, at no transfer cost. C-29d is rerun on a quiet machine after the merge; its round-end driver timed out at load 43, which is a load fault and not counted.

**D-478 · 2026-11-24 · Claude, integrator (D-345 standing rule; board https://claude.ai/artifact/6jxkkLo8eB5hafcU7EhWD5)** (TR-021, TR-036; amends D-474) — Seen in the batch-5 T-07 stills, D-474's ring sits on the word plaque and its stroke strikes through the station's word ("Wash"), breaking TR-036's plain words at 3 m. The T-34 board drew over a photo and missed it. T-36 built a board from real renderer stills: (A) the ring encloses the whole station footprint, top face and plaque, so the word is inside, never crossed (stroke 5 · pad 8 · radius 8); (B) a band just outside the plaque, which clears the glyphs but reads weaker and competes with adjacent plaques; (C) an underline plus ticks, which fails because the ticks look like TR-033's corner brackets; (D′) a golden-ratio enclosure (5 · 8 · 13 · 21), larger, with outer lanes spilling further into neighbouring tiles. Chosen: A. The word is never crossed, all values are on the φ scale, and it overlaps neighbours least. Cost is unchanged: 8 pooled sprites built before ready, no per-frame work. Motion and lane order as D-474. TR-021 closes only after the drawn ring has been seen in UAT stills.

**D-479 · 2026-11-24 · Claude, integrator (D-345 standing rule; board https://claude.ai/artifact/6jxkkLo8eB5hafcU7EhWD5, updated with round 3 crops)** (TR-021, TR-036; amends D-478) — Review of the option A build found two faults that board A did not show. (1) The top stroke rises above the station top face and draws over cooks standing one row north, against D-474's "below cooks". (2) Outer shared lanes reach into the next tile and cross the neighbour's word, moving the TR-036 fault one tile over. Options: split the top edge into its own lower sprite; clamp lane growth at the tile edge (then lanes 3+ collapse); or keep the top stroke inside the top face and draw the ring just below the plaques, so a neighbour's opaque plaque hides any lane that reaches it. Chosen: the last, as it fixes both faults without new sprites and keeps every lane distinct. Correction to D-478: texture memory is not unchanged; it grows by 794,880 bytes to 1.83 MiB, well inside PERF-024 (level 1 measured about 89 MB against 256 MB). TR-021 closes only after the drawn ring has been seen in UAT stills, including a shared target and a cook north of it.

**D-480 · 2026-11-24 · Claude, integrator (D-345 standing rule; board https://claude.ai/artifact/6jxkkLo8eB5hafcU7EhWD5, version 4; amends D-474, D-478, D-479)** (TR-021, TR-033, TR-036) — Every ring that enclosed the station (D-474, D-478, D-479) crossed a neighbour's word or drew over cooks somewhere. T-36 round 4 added a constraint harness: every target tile in every level and arena, both cameras, 1 to 8 cooks, checking C1 (no word crossed), C2 (no cook covered), C3 (distinct from TR-033's corner brackets), C4 (lanes readable) and C5 (visible wherever the word is). Round 3's ring failed C1 in 6,408 cases and C2 in 12,600. Options on boards 4 and 5: top-surface rim (P, P-φ), nested rim (Q), front band (R), split round 3 edges (S), plaque frame (V1, V1-φ), plaque seat fill (V2, which fails WCAG AA at 21 px for seats 1, 2 and 8), and frame plus rim (V3, a stacked treatment). Chosen: V1-φ with P on unlabelled tiles. A seat-coloured 8 px frame sits inside the station's own word plaque, above the plaque fill and below the text, split into equal seat segments in seat order when shared. Tiles without a plaque get P's top-surface rim. It scores C1 0, C2 0, C3 0, C4 60 and C5 10,689. TR-021 asks only that the next station be highlighted, and seat colour and lanes are kept. Trade-off accepted: a cook standing right in front can hide part of the frame, as it hides the word itself. Cost: 16 sprites, 11.8 MB prepared RGBA, no per-frame allocation, within PERF-024. Motion as D-474. TR-021 closes only after UAT stills show the frame at 1, 2 and 8 cooks, on a labelled station and an unlabelled counter.

**D-481 · 2026-11-24 · Claude, integrator (D-345 standing rule)** (NFR-A11Y, DESIGN §3; X-24) — Under prefers-reduced-motion, Wok Kaki cook animation holds on frame 0 of each action instead of cycling. The X-24 review compared the real atlases: frame 0 of chop, stir, wash, extinguish, throw and serve is each a distinct pose from idle, and the throw and serve arms-up pose lasts its full 30 ticks. The last frame of throw and serve shares idle's image, so frame 0 is the right pose to hold. The state change stays visible and the motion is dropped, as DESIGN asks. Walking cooks glide with their feet still. With motion on, nothing changes.

**D-482 · 2026-11-24 · Claude, integrator (D-345 standing rule)** (NFR-A11Y, TR-021; D-480) — For D-480's shared plaque-frame segments, NFR-A11Y is met by fixed seat order and the numbered cook. Segments always run in seat order, at fixed positions for each cook count, and each targeting cook stands beside the station carrying its numbered seat badge. A numeral inside the 8 px frame would compete with the station word (TR-036) on a 34 px plaque. Revisit if UAT stills show a shared target that can't be read without colour.

**D-483 · 2026-11-24 · Claude, integrator (D-345 standing rule)** (NFR-A11Y; DESIGN §5 checklist "minimum 34 px at 1080p") — How the 3 m text floor is measured: 34 px per 1080 lines of the rendered screen. A 1280×720 host window shown full-screen keeps the same proportion, so its ×0.667 window scale is not a breach. Scaling within the screen is a breach: kitchen-fit (co-op ×0.9466 → 32.2 px at 1080p; versus ×0.9826 → 33.4 px), 21 px fallbacks, and any fixed 21 px text a player must read in play or on results. The X-24 review's list (cook picker, picker setup roster, game-setup refusal, settings preview, lobby player removal, compact room-code address, versus twist plaques, and Wok Kaki world text after kitchen fit) goes to X-25. X-25 fixes it through a design board, because the fixes change what screens show. Captions nobody must read keep tvType.label (21).

**D-484 · 2026-11-24 · Claude, integrator (D-345 standing rule)** (TR-021; amends D-480) — The T-36 round 6 review found that the D-480 harness and board treated 29 co-op pass counters as having twist plaques, which panels draws only in versus. Corrected in round 7, which uses the same predicate as panels. The built V1-φ frame with the rim fallback then scores C1 0, C2 0, C3 0, C4 84 and C5 9,456, against the previously recorded C4 60 and C5 10,689 measured on the wrong map. The harness pins the corrected figures and allows C4 ≤ 84. This is a correction of the baseline, not a loosening. Round 7 also: outlines the restored word ink in the plaque fill colour, giving 8.47:1 on all eight seat colours (was 1.88:1 on seat 3); splits segments along the band centreline so seats get equal visible area; ties the frame to the panels constants; and adds negative controls that must fail. Measured textures: 11,413,440 bytes, 16 sprites (correcting D-480's 11.8 MB).

**D-485 · 2026-11-24 · Claude, integrator (D-345 standing rule)** (TR-033, NFR-A11Y; X-24) — Seat discs on the acceptance glow use option B: a 21 px seat-coloured disc with the numeral in SEAT_NUMERAL ink, centred at the top of its own lane box. The eight lane boxes, in a 4×2 grid on the top face, replace the nested arms, which collided with the numerals. Board: https://claude.ai/artifact/XRo7HmVxJ1hRS2jxhzbhiZ (real kitchen stills at 1, 2 and 8 seats, stacked stations and versus). Options:
- A, inside corner: arm gap 3.26 px.
- B, top centre: arm gap 5.69 px, chosen. It has the widest gap to the arms and reads as one row of four.
- C, golden ratio, 34 px disc: rejected, because it overlaps the station word to the north by 3.08 px (TR-036).
B keeps station words clear by 3.24 px in co-op and 3.36 px in versus. Cost: 16 more prepainted rasters (+1.44 MiB); sprites per station are unchanged. The disc is a second identifier beside each cook's 34 px seat badge. Its 21 px numeral is under D-483's floor, so its size is settled on the X-25 board. A geometry test holds the placement.

**D-486 · 2026-11-24 · Claude, integrator (D-345 standing rule)** (TR-021; amends D-480 and D-484) — The T-36 round 8 harness models the 5 px outline on the restored ink (a 2.5 px dilation) and leaves restored-ink pixels out of C4's visible set, as C5 already did. With the frame code unchanged, C4 goes from 84 to 92 and C5 from 9,456 to 9,780. The test pins these exactly. The 8 extra C4 cases are the cost of the outline, accepted in return for 8.47:1 word contrast on all eight seat colours. The restored ink now stays at scale 1, inside a 10 px band (TARGET_FRAME + 2), so it never drifts from the plaque text while the frame scales.

**D-487 · 2026-11-24 · Claude, integrator (D-345 standing rule)** (TR-033, TR-036; amends D-485) — The acceptance glow uses X-24 round 3's option B: each accepting station gets a whole-station bracket, in the accepting seat's colour or neutral when seats are mixed. The numbered lane discs sit inside it on a 29 px pitch that stays within the tile. Board: https://claude.ai/artifact/XRo7HmVxJ1hRS2jxhzbhiZ (version 2: 1, 2 and 8 seats, side-by-side, stacked and versus, on real kitchen stills).
- A, narrow lanes: one seat showed only a weak cue, so it fails TR-033's "the station glows".
- B, chosen: station word clearance (C1) 0.50 px (0.47 co-op, 0.49 versus); cost 35 rasters, 3.16 MiB, 9 sprites per station.
- C, full-face adaptive grid: rejected at 77.95 MiB of textures.
B's clearance is thin but above zero, and the geometry test holds it in both cameras against the side-by-side and stacked neighbours. If a UAT still shows the bracket touching a station word, widen the inset.

**D-488 · 2026-11-24 · Claude, integrator (D-345 standing rule)** (PLAT-034, D-298; D-355 exception) — A browser that is not seated picks "Are you one of these players?" or "I'm new" on the phone. This is an allowed exception to D-355: an unseated browser has no controller yet, so it cannot steer a TV highlight, and PLAT-034's wording and D-298 place the claim on the phone. The list shows only disconnected seats, by name and seat number, so nothing private appears.

**D-489 · 2026-11-24 · Claude, integrator (D-345 standing rule)** (NFR-A11Y; D-483; X-25) — TV typography at 3 m. Board: https://claude.ai/artifact/Vm86gJMVsyZEUEZ6TRxYNq (real development-build captures at 1920, options A, B and A-φ per screen, and kitchen K1, K2 and K-φ).
- **One rule:** text players must read uses tvType.body (34) or larger, per 1080 lines. Captions nobody needs stay at tvType.label (21).
- **Layout:** A-φ wherever the options differ. Copy is kept, the layout reflows, and spacing follows 5/8/13/21/34/55. Settings uses B: optional captions stay 21, everything else is 34.
- **Room code:** no full-width address bar. Round 4 added one and it duplicated the chip. D-332 stands: in play the chip shows the four-and-four code only, at ≥ 34, inside its existing 301 × 89 reservation. The join address shows at ≥ 34 in the lobby and the picker screens. (Corrected 2026-11-24: X-25 round 5 found that the address cannot fit the reservation at 34.)
- **Kitchen:** K1, which counter-scales world text so it renders at 34 px per 1080 in both cameras, using the game's full names (docs/games/tabao-rush.md). Round 3 invented short names ("Chick", "Cuke", "Used"), which contradict the order cards; they are rejected. A word that does not fit is condensed horizontally to no less than 80% width at full height. Any word still too wide gets its own board. K2 rendered identically to K1, and K-φ adds nothing visible.
- **Choices overlay:** the tagline, player count and Who's-in chips rise to 34.

**D-490 · 2026-11-24 · Claude, integrator (D-345 standing rule)** (PERF-040; X-26) — The in-suite PERF-040 check in bots-every-level.test.ts times each step once and cold, as tools/perf/headless.ts does. If the first whole pass is over budget, it may take up to two more whole passes, and it asserts on the best whole pass; samples are never mixed across passes. The thresholds (1.67 / 3.34 ms) are unchanged. This gate is looser than main's single pass: it is the same as rerunning a quiet pnpm perf up to three times, which keeps a parallel unit suite from failing because other processes are busy. PERF-040 is still formally assessed only by `pnpm perf`, which has no retry. Round 1's minimum-of-three per step was rejected because it measured a warm lower bound. Reviewer note: the retry path could hit the 120 s case timeout under heavy load. That would show as a red timeout, never a false pass.

**D-491 · 2026-11-24 · Claude, integrator (D-345 standing rule)** (NFR-A11Y, TR-001, TR-030; D-489; X-25) — Long Wok Kaki names: **hyphen**. A name wider than its plaque at 34 px breaks across two lines at a syllable (Chick-en, Cu-cumber, Extin-guisher, Noo-dles) on its own tile. It is condensed horizontally to no less than 0.8, and is never smaller than 34 px tall. Board: https://claude.ai/artifact/Vm86gJMVsyZEUEZ6TRxYNq (real captures after X-25 round 10, co-op and versus, at 1920).
- **Options:** hyphen; stagger (labels alternating above and below the counter, up to two tiles wide). Both keep the full name at 34 px. Neither costs anything against PERFORMANCE.md: both are prepared once per round, with no per-frame text.
- **Reason:** stagger's bands cover the station art (pans, wok, sink, bin) that players use to find stations, and in versus they hide most of the counters. Hyphen keeps every station visible.
- **Follow-up:** remove the stagger mode and the `?labels` switch, and give hyphenated labels a neighbour gap ("cumber" currently touches "Chop").

**D-492 · 2026-11-25 · Claude** (rule 10; X-28 round 2): **lobby seat-card clearance is measured in two dimensions.**
- **Context:** D-489 raised the lobby seat status to 34 px. On an eight-seat card (208.9 design px inside), the status line ("Connected" with its icon) and Remove cannot share a row. They now sit on different rows. `host-kick-layout.dom.test.ts` checked only `button.left − statusInk.right ≥ 5`, which assumed one row.
- **Options:**
  - shrink the status below 34, which D-489 forbids;
  - drop the check, which loosens it;
  - measure the same 5 px clearance on whichever axis separates the boxes.
- **Choice:** the third. Status ink and the Remove button must be at least `space[5]` apart horizontally or vertically, and must never overlap. Every other PLAT-011 assertion is unchanged. **Amended (X-28):** the lobby focus-ring gap against the status ink (`host-kick-layout.dom.test.ts`) uses the same two-axis separation, still including the ring's outline growth.

**D-493 · 2026-11-25 · Claude** (rule 10; X-28 round 3b board https://claude.ai/artifact/R5rr4WPYNpjfhbNvgLs9n9): **the picker's Who's-in roster is a single row of stacked seat chips.**
- **Context:** with reading text at 34 px (D-489) and the header fixed at 175.2 (D-165), the two-row roster left the stage 64.6 design px short of the ≥ 656 × 1.618 picture when eight players had joined.
- **Options:** both are captured on the board. Both keep the settings : details split at 1.618 : 1.
  - **R1, stacked chip:** one row, badge above the name.
  - **R2, inline chip:** one row, badge beside the name, held state as an icon.
- **Choice:** R1. Each chip reads as a seat, matching the lobby seat cards. In R2 the badge touches the name and leaves each chip half empty.
- **Fixes:**
  - the badge sits inside the chip's padding, not over its top border;
  - chips keep a one-eighth width with fewer players, never stretching across the stage.
  - **Amended (X-28 round 4):** equal one-eighth tracks leave a twelve-W name 188.6 px, and it then needs three lines. Chips are instead sized to their content: at least one-eighth wide, they never grow to fill the row, and long names take the width they need for two lines. With fewer players the chips stay left-aligned at their own width.
  - **Amended (X-28 round 5):** eight one-eighth minimums fill the row exactly, and the two twelve-W fixture names then need 42.4 px more at 1920. The minimum is therefore `space[89]`, a fixed floor that holds the 55 px badge with padding, not one-eighth of the row. Chips shrink to their content and grow only as far as a two-line name needs.
- **Follow-up:** remove R2 and the `?roster` switch.

**D-494 · 2026-11-25 · Claude** (rule 10; X-28 review): **the picker's Who's-in names are capped at two lines.**
- **Context:** PLAT-004 allows 12-character nicknames. Eight wide 12-character names need 1,912–2,001 design px at 34 px in two lines each, against a 1,742 px row (D-493). The stage has no height for a second roster row (D-165, D-489).
- **Options:**
  - a second roster row, which breaks the picture floor;
  - smaller text for long names, which D-489 forbids;
  - two lines and then an ellipsis.
- **Choice:** two lines and then an ellipsis (`-webkit-line-clamp: 2`), with the full name as the chip's accessible name.
  - This is a summary row. Each full name still shows on the lobby seat card and on the player's own phone.
  - Names that fit, which covers every fixture except the all-wide worst case, show in full.
  - Chips still shrink to their content with an 89 floor and never grow past it. When the row overflows, they shrink evenly to share it.
  - The seat badge stays 55 px, like every other TV seat badge (amends the round-6 implementation; D-493 says the 89 floor holds the 55 badge).

**D-495 · 2026-11-25 · Claude** (rule 10; X-28 round 7): **the picker's Who's-in seat badge is a tab on the chip's top edge.**
- **Context:** with the 55 px badge (D-494) stacked above a name, the one-player card with a two-line blurb leaves the picture 647.8 wide against the 656 floor. The eight-player settings reserve is 498.8 against the 516.4 needed.
- **Options:**
  - drop the "Who's in" heading, which D-200 keeps;
  - a smaller badge, against D-494 and every other TV seat badge;
  - a looser picture floor, which is loosening;
  - the badge as a tab centred on the chip's top border.
- **Choice:** the tab. The 55 px disc's centre sits on the chip's top border line: half above the chip, half inside it, clear of the name by at least `space[5]`. The chip keeps its two-line name area. The roster row gains half a badge (27.5) of height, which covers both shortfalls. The tab rides in the 8 px gap under the heading plus space it reserves above the chips, so it never touches the heading.
- **Board:** the final captures are added to the X-28 board (https://claude.ai/artifact/R5rr4WPYNpjfhbNvgLs9n9) once built.

**D-496 · 2026-11-25 · Claude** (rule 10; X-28 round 7c): **the picker's Who's-in chip shows seat state as an icon.**
- **Context:** after D-495, the eight-player settings reserve is 511.8 against the 516.4 needed. The chip holds a 55 tab badge, two name lines and a third "Watching" / "Seat held" line (5 + 34). No token spacing is left to reclaim.
- **Options:**
  - shrink a floor, which is loosening;
  - set the state line at 21, against D-489 for text that matters;
  - drop the state, which loses information;
  - show the state as a 34 px icon.
- **Choice:** the icon. It sits in the chip's top inner corner, opposite the side the tab leans to, clear of the tab and the name by at least `space[5]`, and it carries the words as its accessible name. Both states can show together. The roster saves 39 px.
- **Precedent:** the R2 option on the X-28 board drew the held state as an icon. The full status text stays on the lobby seat card (PLAT-011).

**D-497 · 2026-11-25 · Claude** (rule 10; X-29 board https://claude.ai/artifact/LQobeTyWPR4ZsVpm1j4uVD): **versus middle-counter and twist plaques become tags beside the tile, mirrored for each team.**
- **Context:** at 34 px (D-489), the plaques on versus's one-tile middle counter and on the twist props hid 50.5–91.7 % of the props both teams contest (TR-058).
- **Options (all captured):**
  - **a.** a wide one-line band;
  - **b.** a golden 1/φ² band, which misses its own 61.8 % visibility goal;
  - **c.** a tag beside the tile.
- **Choice:** c, the only option where the contested props are clearly visible. Refinements:
  - **Mirrored:** each team gets the tag on its own side of the middle counter.
  - **One tag per run:** adjacent pieces with the same name share one tag.
  - **Count inline:** the stock count joins the name ("Chicken 4").
  - **Clear of stations:** a tag never overlaps a counter or station, and keeps the neighbour gap of at least `space[5]`.
- **Unchanged:** co-op labels, the 34 px text, full names and the D-491 hyphen rule.
- **Follow-up:** remove a, b and the `?plaques` switch.

**D-498 · 2026-11-25 · Claude** (rule 10; T-39 review): **a cook blocked in a narrow passage is freed by a sideways slide, never by moving against its stick.**
- **Context:** T-19's eight-cook corridor push (TR-022) deadlocked at the throat. T-39 round 1 freed the jam by moving held cooks backwards against their stick for up to 1 s, while their `vx`, `vy` and facing still reported the stick. That breaks DESIGN §3 (a cook's position follows the stick directly; feet match ground speed) and TR-020.
- **Options:**
  - a backward retreat, which breaks DESIGN §3;
  - letting cooks overlap in the throat, which breaks TR-022's separation floor;
  - a sideways slide perpendicular to the stick, the usual "slide along what you bump" behaviour, at no more than walk speed and never with a component against the stick.
- **Choice:** the sideways slide. While blocked, the cook may move only along the axis perpendicular to its stick (or along the stick when the way clears), never backwards. The reported `vx`, `vy` and facing equal the real displacement, so the walk animation matches the ground. TR-022's "at least six cross" and the 0.355 separation floor are unchanged.

- **Amended (T-39 review, 2026-11-25; corrected after T-39 round 4 measured it):** TR-022's "soft enough that 8 players never deadlock" allows a soft collision to include a small perpendicular lane bias for a **stick-driven** cook, but only when an oncoming cook, or a stationary cook in the path, is predicted to make contact within 1.5 tiles of the held path.
  - A cook merely ahead, beside, crossing safely ahead or stationary off the path does not trigger it: the step is exactly along the stick (probes: dy = 0).
  - The bias never has a component against the stick, and the step stays at or below the walk step. At a blockage, the swept perpendicular slide and normal forward and wall slides apply. A held cook never moves against its stick.
  - **Bots keep main's movement unchanged:** no give-way retreat and no new speed cap. Their 66 matrix records equal main's. Main's existing soft push can exceed walk speed by up to about 0.35 % (3.0104 tiles/s); that is pre-existing and accepted.
  - **Measured (T-39 round 4):** corridor matrix 81/81 (≥ 6 crossings, 0.355 floor); TR-006 floors 66/66; every-level step p99 ≤ 0.714 ms against 3.34.
  - **Options considered:**
    - strict contact-only for humans: corridor 35/81, failed;
    - round 2's lane bias for any nearby cook: drifted cooks that would never touch, failed DESIGN §3;
    - bounded bot retreat: TR-006 floors failed;
    - the narrowed trigger (chosen).
  - This replaces the earlier text of this amendment, which round 3's numbers contradicted.
  - **Follow-up (T-39 rounds 6–7, 2026-11-25):** the review found that a cook directly behind a team-mate who is moving away (within 0.515 tiles) was stopped and slid sideways. Narrowing that by stick-relative closing speed gave corridor 80/81.
    - **Decision:** do not amend D-498 to allow it, because it would break DESIGN §3 ("position follows the stick"), which only Randy changes.
    - **Instead:** judge "closing" and "stationary in the path" from the other cook's real displacement, not its stick. A blocked leader is physically stationary. This is being tried in round 7.
    - If that cannot hold 81/81, the conflict goes to OPEN-QUESTIONS for Randy.
  - **Round 12 result and decision (2026-11-25; supersedes the round 7 "adopt A" text, which failed the seeded cramped test, as round 11's bisect showed):**
    - **How motion is judged.** For a stick-driven cook, another cook's motion is read from its selected stick, except for a cook whose last held step ended shorter than its walk step (`lastStepBlocked`). For that cook its real displacement is used, so a blocked cook counts as stationary. A cook just starting from rest is not counted as blocked.
    - **Contact zone.** Within 0.515 tiles, a cook treats another as in contact only when all of these hold:
      - the other is holding its stick (round 5's eligibility; an idle cook never triggers it);
      - it is ahead and in line;
      - this cook is physically closing on it: the other is slower, oncoming or blocked.

      The cook then makes the swept sideways contact slide early, by up to about 0.16 tiles.
    - **Same-speed follower.** A cook following a team-mate at the same speed is never affected (probes: dy = 0 at gaps 0.45 and 0.40, from rest and moving, both priority phases).
    - **Small lane bias.** It is at most 0.14 of a walk step, with the total step capped at a walk step, and applies only when an oncoming or stationary cook is predicted to make contact within 1.5 tiles.
    - **Give-way step.** When a cook within 0.515 tiles presses on one side and a crossing or oncoming cook roughly in line is on a predicted collision course, the cook may take one walk-step sideways before contact. This has been in place since round 2.
    - **Limits on every path.** No path moves a held cook against its stick or beyond a walk step, and reported vx, vy and facing equal the real displacement. Bots keep main's movement exactly (66/66 records).
    - **Measured (round 12):** corridor 81/81; probes 20/20; movement 47/47; stations 22/22; 417 Node tests plus 1 existing expected failure.
    - **Open question.** The three pre-contact cases (lane bias, early contact slide, give-way step) are in OQ-077 for Randy to rule on against DESIGN §3.

**D-499 · 2026-11-25 · Claude** (rule 10; X-28 round 7i review): **amends D-165 item 3. On the start screen, the heading has its own row, and the player count and controls hint wrap on a row below it.**
- **Context:** with the in-game room chip in the header's right column (D-332, PLAT-034) and leader names up to 12 wide characters (PLAT-004; fixtures go to 14), "<name> starts with ○" at 89 px collided with the count and hint ("8 of 8 players" was drawn over the heading).
- **Options:**
  - shrink the heading for long names only (`fitPickerHeading`), which varies the size and still collided at 14 W;
  - put the count under the room chip, which the chip column has no room for;
  - give the heading its own row at 55, with the count and hint on a wrapping row below.
- **Choice:** the third. The start heading is 55 px (the display size), and the count leads the row below, followed by the hint. The header stays D-165's 175.2 with the 21 `.incoming` inset, and every text clears the chip.
- **Scope:** the picker list keeps D-165's layout, with the count level with the first heading line.
- **Error line:** it may wrap but is never cut off with an ellipsis.
- **Amended (X-30, 2026-11-25):** the 55 px display face's content box is about 75 px, so a 55 px heading row with an 8 row gap let it overlap the count and hint row by 2 px (probe: heading bottom 141, count top 139).
  - **Options:** keep the 21 inset and grow the header (21 + 76 + 8 + 2 × 44.2 = 193.4 > 175.2, which breaks D-165); shrink the row gap (no token closes 2 px); or fold the 21 inset into the heading's line box.
  - **Choice:** the third. On the start screen the incoming layer's top padding is 0 and the heading line and first grid row are 55 + 21 = 76, so the 21 inset now lives inside the heading line. The header stays 175.2 (D-165) and the heading's content top sits at header +0.5 rather than +11.
  - **Scope:** only the incoming (start) layer. The outgoing crossfade layer keeps its own screen's geometry so nothing jumps mid-fade.

**D-486 amended · 2026-11-25 · Claude, integrator (D-345 standing rule)** (TR-021; D-480, D-484, D-489; T-42) — The T-19 UAT check that restored word ink is visible on a labelled station used a proxy: at least 13 cores of 3×3 opaque native pixels inside the 10 px restoration band. T-42 round 2 measured the real kitchen at D-489's 34 px type and found no station label reaching it (best: Noodles, 1 core), so the check could never pass. Counting 2×2 cores, or capturing at 4K (a 2× upscale of the 1920×1080 backing store, rejected in T-39 round 2), would loosen it.
- **Options:** keep the proxy and hold TR-021 indefinitely; count smaller cores or upscale (a loosening, rejected); compare against the native reference directly (chosen).
- **Chosen:** at 1920 with one capture pixel per backing-store pixel, and the existing colour tolerances:
  - every reference pixel of fully opaque word ink in the band forms the ink set, and every fully opaque outline pixel with zero ink alpha forms the outline set; anti-aliased ink edges are in neither;
  - a pass needs ≥ 13 ink pixels, ≥ 95% of ink pixels matching the ink colour, ≥ 95% of outline pixels matching the plaque fill, and no seat colour at an ink position;
  - negative controls must fail: ink scored against the fill ≤ 50%, outline scored against the ink ≤ 50%, and the reference shifted 3 px must not pass.
- **Reason:** this tests the requirement itself, that the word stays readable over the frame with its outline, on every ink pixel rather than a sample of cores. Rice is kept as the fixture (46 ink pixels offline).
- **Review:** Opus reviews of T-42 rounds 1–3. Their must-fixes (the 4K probe, outline-set edge pixels, a probe crash on reload) are closed. Validated on capture in the next T-19 UAT on main.

**D-500 · 2026-11-25 · Claude, integrator (D-345 standing rule)** (TR-055, CTRL; T-43) — The phone's tutorial highlight is a ring that hugs the round button, not a square outline. The square 5 px outline at controller-kit layout.css:148 cut about 9 px into the Throw, Dash and Act rims at 844 × 390 (T-10 batch 13 stills 02, 15, 16), which the retrospective review found and the new outline-extent DOM check confirmed.
- **Options:** a box-shadow ring on the pill-radius face, with the same --ka-highlight colour and --ka-space-5 width (chosen); a square outline with a smaller offset (still overlaps at the diagonals); dropping the highlight (loses the TR-055 phone guidance).
- **Reason:** the only option that keeps the cue and clears every neighbour. 8 px geometry clearance at 667, 844 and 932 widths, held by tabao-tutorial.dom.test.ts. No new token, colour or motion; no cost against PERFORMANCE.md (one static box-shadow).
- **Board:** before stills from T-10 batch 13 and after stills from the next T-10 UAT on main, published as a board when those exist.

**D-501 · 2026-11-25 · Claude, integrator (D-345 standing rule)** (UAT environment; TR-009, TR-052, TR-054; T-45) — UAT and perf Chromium on macOS launch with `--use-angle=metal`.
- **Context:** headless Playwright Chromium on the M3 drew WebGL with SwiftShader (the CPU). With eight phone pages open, the TV host ran at about 14 fps (69–78 ms mean frames), which caused the slow-clock windows (X-13 arena 1 at 0.94; T-19 step 7) and too few throw-flight samples (T-19 step 9). Headed Chromium, or headless with the flag, reports "ANGLE Metal Renderer: Apple M3".
- **Options:**
  - run UAT headed (slower to start; windows take focus);
  - lower the clock or sample floors (a loosening; rejected);
  - add the Metal flag on darwin for Chromium and Chrome, and record the host renderer, with a soft failure if it is SwiftShader or WebGL is unavailable (chosen).
- **Scope:**
  - The pages, inputs, captures and thresholds tested are unchanged.
  - WebKit gets no flag.
  - The renderer is recorded in run.json and perf.json.
  - tools/perf shares the runner, so perf browser runs on darwin get the flag too. No budget changes.

**D-486 amended again · 2026-11-25 · Claude, integrator (D-345 standing rule)** (TR-021; T-45) — the outline set is redefined.
- **Change:** the outline set is every native-reference pixel with zero ink alpha within Chebyshev distance 1–2 of **fully opaque** ink, in the band, and the check now requires ≥ 13 outline pixels. Everything else is unchanged: the ink set, ≥ 13 ink pixels, both 95% matches, no seat colour, and all three controls.
- **Why:**
  - The earlier "fully opaque outline pixel" set held only 2 pixels for Rice, so a 100% match rested on 2 pixels.
  - Seeding the ring from partial ink reached about 3 px past the glyph edge, beyond the app's 2.5 px stroke, and failed correct renders.
  - An independent area-sampled model (2.5 px round stroke at 0.95 scale) passes at 97–100%, while 1 px and no stroke fail.
- **Review:** Opus reviews of T-45 rounds 1–3 (the last was clean).

**D-502 · 2026-11-25 · Claude, integrator (D-345 standing rule)** (TR-010, TR-021, TR-022, D-271, D-291; T-46) — Flames sort with their station, at the north edge of the station's row. Amends D-271's fixed fire depth and D-291's layering.
- **What draws over the flames:**
  - a cook south of the row;
  - a cook beside the station in the same row;
  - the row's plaque word, its D-480 frame and in-flight items.
- **What stays above everything:** seat discs (D-291).
- **Options:**
  - keep the fixed depth, which painted flames over the cook and the extinguisher in their hands (still 40);
  - lift cooks above all fire, which breaks a cook north of a burning station;
  - sort flames with their station (chosen).

**D-503 · 2026-11-25 · Claude, integrator (D-345 standing rule)** (TR-010; T-46) — There is no protection after a fire is put out. TR-010 sets a spread cadence but no grace period, so a burning neighbour may relight the station at the next spread.
- **Options:** add an immunity period (a rules change that only Randy makes); keep the rules (chosen).
- **Test change:** T-19 now proves the origin stays out until a spread is seen on another tile, or for the 360-tick spread interval. It still takes a still and a strip at put-out.

**D-504 · 2026-11-25 · Claude, integrator (D-345 standing rule)** (TR-036, D-334, D-272, D-291; X-39, T-46) — Calls from the batch 15 visual review:
- **Bot name pills stay anchored to their cook's x** (D-272). The whole-screen relocation search was removed. Anchored pills may overlap plaques and each other, as D-291 accepts for discs.
- **The trolley notice keeps main's score-pop placement** and may wrap to two lines.
  - Round 2's one-line slot sat inside the kitchen fit (over the south-east plaques) and broke the score-pop obstacle arithmetic.
  - A new placement needs a design board (rule 5). Cosmetic. If play-testing finds the two-line notice unclear, a placement board (rule 5) follows; nothing is parked.
- **A cook working at a station may hide the station's item and part of its word**, as D-480 accepts.
- **Versus results credit is unchanged** (T-14a contract): bots have no results row, and each human shares the team score.
- **The raw cucumber model** (a single green ball from items.py) becomes a separate art issue.

**D-505 · 2026-11-25 · Claude, integrator (D-345 standing rule)** (TR-001, TR-030, NFR-A11Y, D-491; T-44) — Station label lines are centred in their own plaque, and adjacent identical hyphenated labels align outward.
- **Breaks:** D-491's authored syllable breaks stay (Cu-cumber).
- **Rejected:**
  - "Cucu-mber" (not a syllable);
  - "Cucum-ber" (117.9 px overflows its 112 px plaque at minimum condensation);
  - a Cucumber-only width rule.
- **Proof:** the gap test fails on main (Cucumber/Chop 2.84 px) and passes with the change, with every pair at least 5 px.

**D-500 board · 2026-11-25** — before/after board published (private): https://claude.ai/artifact/RKXGaZaCnLUC18R2HMU7D1 (T-10 batch 13 vs batch 15 stills 02 and 16).

**D-506 · 2026-11-25 · Claude, integrator (D-345 standing rule)** (TR-032, DESIGN §3; T-46) — The co-op HUD draws above the order cards, and the card path is unchanged.
- **Problem:** at 1280 an entering order card crossed the Time and Stars chips (T-19 batch 15 still 06).
- **Rejected:** rounds 1–5 tried clamping or routing the card path. Each one broke DESIGN §3 in a new way: a hard clamp, a one-frame jump, a large frame step, ease-in-out entrances, faster exits, mid-entrance snaps, and off-screen starts.
- **Chosen:** keep main's motion (straight from the serving trigger, ease-out in, ease-in out) and layer the HUD above the cards. A card may pass under the chips for a moment, and they stay readable.

**D-507 · 2026-11-26 · Claude, integrator (D-345 standing rule)** (TR-033; X-40) — In versus, a cook's acceptance brackets and lane discs show only on stations in that cook's own kitchen, using the bots' existing kitchen ownership filter. Every arena station belongs to team-0 or team-1. Shared centre counters never glow, because the existing counter rule excludes them. **Options:** light every accepting station in both kitchens, as before (rejected: it points players at stations they cannot reach); light the centre counters too (a new look; no requirement asks for it); own kitchen only (chosen). Co-op is unchanged. The T-19 TR-033 check now ignores only the holder's own lane box, judges cook coverage per corner by draw order, and requires every uncovered arm, with at least expected − 1 fully clear stations including a Chop.

**D-508 · 2026-11-26 · Claude, integrator (D-345 standing rule)** (D-480, D-486; T-47) — Since T-44 centred station labels, Rice's word no longer reaches the frame band, so the restored-ink steps have no overlapped ink to test. **Change:** the D-480 steps now test the labelled station whose native reference has the most opaque ink in the band, at least 13 pixels. That is Cucumber, tile 3 (23 ink, 20 outline). Every gate, floor and control is unchanged. Rice keeps a separate check: with its frame drawn, at least 95% of its word ink must register with the capture and no seat colour may sit on the word. **Rejected:** lowering the ink floor (a loosening); returning to left-aligned labels (would undo D-505). **Station cue depth stays as D-271 sets it** (fixed 20000, above cooks): status glyphs stay readable over a cook, and main's screen test pins it. Sorting cues with their station was tried in T-47 rounds 1 and 3 and dropped, so a ⊔ cue may draw over a cook (cosmetic; X-13 stills 32, 75 and 91).

**D-509 · 2026-11-26 · Claude, integrator (D-345 standing rule)** (TR-052, TR-058, TR-004; D-347, D-219; X-41) — In versus, the score pop-up shows the change on the team chip's own scale: the same rounded, per-cook normalised standing score (D-347), with the speed tip folded into that one number.
- **Problem:** after a gold serve with 2 cooks, the chip rose 0 → 100 while the pop said "+200" (X-13 batch 17 stills 13 and 56).
- **Supersedes D-219's "+N · tip +N" pop for versus only.** Co-op keeps raw points and its separate tip line under DESIGN §4.3 5A; DESIGN §4.3's versus bullet says nothing about tips. TR-004 is a scoring rule and is still met.
- **Options:** keep raw pop points (rejected: two different numbers for one serve); show a separately normalised tip (rejected: it cannot add up exactly to the chip change); fold the tip into the chip delta (chosen). The order plaque ("Gold · 200") stays the order's value.

**D-510 · 2026-11-26 · Claude, integrator (D-345 standing rule; board https://claude.ai/artifact/R9mP1pcPJ2C2MTqWDhJgrE)** (TR-021; D-480, D-486; T-48) — The halo that separates a restored station word from the seat-coloured frame is a round dilation of the ink restored inside the frame band. Its radius is `RESTORE_OUTLINE_WIDTH/2` with `RESTORE_OUTLINE_WIDTH = space[8]` (8 px, radius 4, about 3.8 native px), in the plaque-fill colour. It is made once at preparation and costs nothing at runtime.
- **Problem:** T-19 batch 17 failed D-480 on Cucumber (outline 0.65–0.76). The old 5 px stroke reached about 1.8–1.9 native px and could not cover the corner pixels of D-486's 2 px Chebyshev ring on curved letters. Where the word meets the frame, those pixels showed frame colour. Rice had passed only because its ring lay over plaque fill.
- **Options** (real browser renders scored with T-19's own check):
  - (A) a 5 px stroke: fails, 0.80 / 0.70;
  - a three-stroke widening (rejected; it fixed condensation, which was not the cause);
  - (B) an 8 px stroke: passes, but notched the frame above words outside the band;
  - a dilation of in-band ink at 5 px: passes, but the worst ring deviation is 73–120;
  - a dilation of in-band ink at 8 px (**chosen**): every gate passes at 1, 2 and 8 seats; worst ring deviation 1.1–2.0; Rice has no stray halo.
- **The D-486 ring definition and every gate are unchanged.** The frame-visibility harness now models the real radius and re-pins unchanged (C4 84, C5 8642) under the existing ceilings.
- **Trade-off:** at Cucumber's "r" arm the right frame thins to 1 native px for 6 rows. Legibility comes first, and the frame still reads. Anti-aliased ink fringes extend the reach slightly.

**D-511 · 2026-11-26 · Claude, integrator (D-345 standing rule; board https://claude.ai/artifact/VbtM423BX2MSmvG1tgqfCG)** (TR-032, TR-036; amends D-459 (4); T-49) — Order-card route chips keep every step's icon.
- **Order of preference:**
  - keep main's layout exactly wherever it already keeps every icon (pinned against main's own output; 8 of 14 cards);
  - otherwise use 34 px icons before 21 px;
  - never squeeze a word that fits, and never below `TV_TEXT_MIN_WIDTH`;
  - then the fewest wrapped chips, then height.
  - D-459 (4)'s icon drop stays as the last resort; no dish needs it.
- **Cards that change:** co-op chicken rice and char kway teow (34 px), co-op satay, rojak and kaya toast (21 px; six icons will not fit two rows at 34), and versus chicken rice.
- **Layout details:** chips are 55 px for one line and 89 px for two; short chips are vertically centred in taller rows (a derived alignment, not spacing); arrows sit on the row baseline; a wrapped second line starts under the text where the row has room; icon strokes keep 1 device px.
- **Accepted:** satay's mixed-height first row, and "Chop chicken," at 0.80.
- **Also in T-49:** the resting extinguisher uses the crate item anchor, so it shows above its own plaque (covered 6–10%, against about 72–75%). Its depth is unchanged and a cook may still hide it.

**Batch 17 cosmetic list (logged, not blocking; later polish batch).** From the X-13 and T-19 batch 17 visual reviews, all unchanged since batch 16:
- the "Missing rice" refusal box is tall with one line;
- the results line ends with a hanging '·';
- HUD chip values sit tight under their labels;
- one bot picker line wraps;
- a bot's number changes after a late watcher takes its seat;
- strip 113's trolley does not visibly move (an evidence gap).

**Renumbering note · 2026-11-26 · Claude, integrator (merge of issue/R-24-fact-graph)** — The Rabakz fact-graph branch (R-24 to R-30) logged its decisions as D-500 to D-524 on 24 Nov, while main later logged different decisions as D-500 to D-511. At the merge, the branch's entries and every reference to them in its files were renumbered by +25, to **D-525 to D-549** (old D-5NN → D-5(NN+25)). Evidence logs under uat/evidence and the branch's commit messages keep the old numbers as recorded.

**D-525 · 2026-11-24 · Randy, in chat (rule 1)** (RZ-027, RZ-028, RZ-029, RZ-036; OQ-075) — Randy approved the plan's §3 wording for RZ-027 to RZ-029 and added two things. (1) A new rule, RZ-036: no question in the base bank (2,734 at `0e852d47`, OTDB and in-house) is ever removed by any tool; a wrong one keeps its id and may be corrected only with his approval, logged here (options: frozen with no edits, no removal by tools only, keep-and-allow-fixes; he chose keep-and-allow-fixes). (2) The base bank is trusted as already checked: RZ-027 is amended to apply to questions added after 2026-11-23 (options: full sourced back-fill, light facts only, no facts for the base; he chose light facts, D-527). OQ-075 closed.

**D-526 · 2026-11-24 · Claude, integrator (D-345 standing rule)** (RZ-027, RZ-028, RZ-029) — The decisions P1 to P8 of `docs/plans/rabakz-fact-graph.md` §2 are adopted as written: a fact graph (P1) kept as committed JSONL and JSON files loaded in memory, with no database server and no SQLite (P2; Randy confirmed this over a graph database server in chat); graph and similarity repeat checks, both required (P3); local embeddings with `@huggingface/transformers` and `Xenova/all-MiniLM-L6-v2`, added in R-25 with the lockfile change made by the integrator (P4); a CLI in `content/rabakz/scripts/` (P5); no LLM called from code, judgements recorded as verdict files (P6); a verifier model different from the writer (P7); the build stays deterministic and offline (P8).

**D-527 · 2026-11-24 · Claude, integrator (D-345; from Randy's D-525 choices)** (RZ-027, RZ-028, RZ-036) — How the trusted base fits the build checks. "Base" is defined by a committed manifest (`content/rabakz/facts/base-manifest.json`) of the 2,734 ids at `0e852d47` (no question file changed between `0e852d47` and branch start `5b6e0101`), pinned by count and hash in a test, never by a self-declared flag. A fact is a base fact only when every question that points at it is in the manifest; a base fact may have no sources and is exempt from `fact-unsourced`, `fact-tier` and `fact-volatile`. `fact-missing` is an error only for an in-house question outside the manifest. `fact-repeat` and `fact-conflict` between two base questions are warnings, listed for Randy, because an error would force a removal RZ-036 forbids; they stay errors whenever a post-base question is involved. A base question that needs a relation used by no other question is left without a fact (warning only). R-28 is reduced from a sourced back-fill to these light facts. Options: errors everywhere (breaks RZ-036), a per-fact `base: true` flag (self-declared, can be abused by a new question), the manifest (chosen).

**D-528 · 2026-11-24 · Randy, in chat** (RZ-027 to RZ-036; R-24 to R-30) — The fact-graph work is built only in one git worktree (`kaki-arcade-wt/R-24`, branch `issue/R-24-fact-graph`), with R-24 to R-30 stacked on that branch and the spec and tracker edits committed there, not on main. Nothing is merged to main until Randy has checked it; nothing is pushed (D-033). Track R's Story R3 coordinates with the controller and Wok Kaki session: D-525 upwards is this work's decision range.

**D-529 · 2026-11-24 · Claude, integrator (D-345 standing rule)** (RZ-028; R-28) — Base light facts resolve their entities to Wikidata ids (`wd:<QID>`) where an item exists, by a read-only search of Wikidata at authoring time, and fall back to `kaki:<slug>`. Otherwise a base fact on `kaki:canberra` and a later candidate resolved to `wd:Q3114` would be different nodes, and the graph would miss the very repeats it is there to catch. Intake also canonicalises a candidate's entities through labels and aliases before the graph lookup. Options: offline `kaki:` slugs only (misses repeats), Wikidata resolution (free, polite, authoring time only, chosen). The build never touches the network (P8).

**D-530 · 2026-11-24 · Claude, integrator (D-345 standing rule)** (RZ-029, RZ-036) — On this branch no new question enters the bank: the generated bank must stay byte-identical to the baseline built at branch start (hash recorded in the R-24 slice note) after every issue. The intake, sampling and bound pipeline is proved on fixtures and one `--dry-run` batch, saved as evidence. The first real batch waits for Randy's seeded sample (RZ-029).

**D-531 · 2026-11-24 · Claude, integrator (D-345 standing rule)** (RZ-027; R-24 review) — A question outside the base manifest may declare `source.kind: "dataset"` only when its dataset is on an approved list kept in `content/rabakz/facts/datasets.json` (today the Open Trivia Database, with the `otdb-` id prefix). Otherwise a new in-house question could escape `fact-missing` by calling itself a dataset question, the same weakness D-527 rejected for a self-declared base flag. Options: trust `source.kind` (open hole), an approved-dataset list (chosen). Adding a dataset is a reviewed edit to that file.

**D-532 · 2026-11-24 · Claude, integrator (D-345 standing rule)** (RZ-028; R-24 review) — A fact's value object is compared by its normalised value, not its kind, for repeats and conflicts, and a new error code `fact-object-type` rejects an object whose entity type or value kind does not match the relation's `objectType`. `fact-conflict` is checked in both directions through `inverse`, so "Sydney is the capital of Australia" conflicts with "Australia's capital is Canberra". Tier-2 independence counts organisations, not domains (`org` key in `sources.json`). Base facts are exempt from `fact-unsourced`, `fact-tier` and `fact-volatile` entirely, as D-527 says; R-28 light facts carry no sources.

**D-533 · 2026-11-24 · Claude, integrator (D-345; dependency line for P4, D-526)** (RZ-028; R-25) — Added `@huggingface/transformers` 4.3.2 (released 2026-10-27) as a devDependency of `@kaki/content-rabakz` for local sentence embeddings with `Xenova/all-MiniLM-L6-v2` (384 dimensions; the model, about 87 MB with its variants, is cached in the git-ignored `content/rabakz/.facts-cache/models/`). It brings 34 packages, including `onnxruntime-node` (113 MB, its macOS arm64 binary ships inside the package) and `sharp`. Its install scripts are refused in `pnpm-workspace.yaml` `allowBuilds` (`onnxruntime-node: false`, `protobufjs: false`): onnxruntime's script only fetches Linux CUDA builds, and protobufjs's is a version notice. Tooling only: nothing in the game, host, controller or build path imports it. Smoke test: "capital of Australia" against its reverse scored 0.942, against an unrelated question 0.017. Options: a paid embeddings API (rule 9, money), no embeddings (misses rewording, P3), local model (chosen).

**D-534 · 2026-11-24 · Claude, integrator (D-345; plan §5.3 calibration)** (RZ-028; R-25) — The similarity thresholds are recalibrated on the real model over all 3,736,011 pairs of the 2,734-question base bank (`uat/evidence/R-25-search-cli/calibration-real-minilm.json`): 88 pairs score 0.75 or more, 35 score 0.80 or more, 3 score 0.90 or more. Read by the integrator, the top pairs show MiniLM measures topic, not fact. All three pairs above 0.90 test different facts: "smallest country" / "Vatican City … enclosed by", "Ingress" / "Niantic", "who painted Starry Night" / "which movement". The base bank's real repeats are reversed questions in the 0.80 to 0.85 band, mixed with ordinary same-topic pairs: Raffles landed 1819 / who set up a post in 1819 (0.851), Rhodesia both ways (0.818), Au / gold (0.796). The plan's 0.90 auto-reject would refuse new questions on a different fact. Only one sameQuestion-flagged pair is left in the bank, because the OTDB import dropped the rest, so that check cannot calibrate the threshold. Chosen:
- **Reject** only at cosine 0.95 or more, a near-verbatim rewrite. Nothing in the base reaches it.
- **Review** at 0.80 or more, or when the word-overlap check flags the pair.
- **A new check, `answer-leak`**, also sends a pair to review when one question's normalised answer appears in the other's prompt (whole words, at least 3 characters). It catches all three reversed repeats above and the Vatican giveaway.
The graph's check-fact (D-529) remains the exact catch for reversed facts. Base-against-base pairs are never acted on (RZ-036). Options: the plan's 0.90/0.80 (refuses distinct facts), cosine only at any threshold (cannot separate the reversed repeats from same-topic pairs), the bands above plus answer-leak (chosen). Recalibrate when the bank doubles.

**D-535 · 2026-11-24 · Claude, integrator (D-345; R-25 review, amends D-534)** (RZ-028; R-25) — On its own, answer-leak fires far too often: 1,307 of the 2,734 base prompts contain another question's answer of 3 or more characters ("country" in 113 prompts, "year" in 104, "two" in 23). It therefore counts only when the pair's cosine is at least 0.70. The three reversed repeats it exists for score 0.796, 0.818 and 0.851, and the Vatican giveaway scores 0.907, so all of them are kept. The calibration report counts answer-leak pairs by cosine band so the floor can be rechecked. Options: a stop-word list (needs upkeep, still noisy for numbers and names), a cosine floor (chosen), dropping answer-leak (misses Au / gold at 0.796, below review). Also logged from R-25's slice note:
- carry-over A: relations may declare `valueKind` (year, number, text) in place of an entity `objectType`;
- carry-over B: a parent map in `types.json` (city and country are places);
- carry-over C: Map lookups;
- `register.ts` rewrites `.ts` specifiers only for `.ts` callers;
- `similar` takes an explicit `--answer` and repeatable `--option`, and returns `{verdict, matches}`, with the verdict the worst over the whole bank;
- rate-limit state is kept in `content/rabakz/.facts-cache/ratelimit/` under a `wx` lock.

**D-536 · 2026-11-24 · Claude, integrator (D-345; corrects D-535)** (RZ-028; R-25) — D-535's note on carry-over B misdescribed what R-25 built. There is no parent map in `types.json`; a relation's `objectType` may be one type or a list of types (`located-in` accepts `place`, `city` and `country`), as the R-25 slice note and README say. The code is right and D-535's wording is wrong. Options: change the code to a parent map (no gain; lists are explicit per relation), or correct the log (chosen).

**D-537 · 2026-11-24 · Claude, integrator (D-345; R-26 review)** (RZ-027, RZ-028, RZ-029, RZ-036; R-26) — How intake settles what the R-26 review raised:
- **Verdicts** live in `content/rabakz/facts/verdicts/<batch>.jsonl`, as plan §4 places everything under `facts/`. Intake keys them by the candidate's `candidateId`, because a question's id does not exist until it is accepted. `explain` matches either the question id or `authoring.candidateId` within the fact's batch. This amends plan §4.6.
- **New ids** continue the category's own prefix, never `pic-` (pictures share one sequence across the bank). A category with no in-house ids takes the prefix in `facts/id-prefixes.json`, and every new id is checked against every id in the bank and the base manifest.
- **Within a batch,** a candidate is compared for similarity with the bank and with the candidates accepted earlier in the same run, not with rejected ones.
- **An explicit entity id is never replaced by a different entity** that shares its label. Different explicit ids with the same label are an `entity` fault for a person to settle (Georgia the country, Georgia the US state).
- **Writes go entities, then facts, then questions,** so an interrupted run cannot leave a question pointing at no fact.
- **A source whose domain is not approved is never fetched.**
- **A preflight build error is charged to its own candidate,** and the rest are preflighted again.
- **A verdict line for an unknown candidate stops the whole batch's acceptance,** because it means the verifier and the candidates file disagree; reasons are given separately (missing, fail, unsure, same model).
- **A dry run shares the real rate limiter** (its timestamps are not bank data) and writes nothing else but fetched pages.
- **`--today` defaults to the date in Asia/Singapore.**
- **`facts:intake` has its own entry point** beside `scripts/facts.ts`.

**D-538 · 2026-11-24 · Claude, integrator (D-345; R-26 re-review, extends D-537)** (RZ-027, RZ-028, RZ-029; R-26, R-27) — Text extraction for quote matching:
- **Block-level and break tags** (p, div, br, hr, li, ul, ol, tr, td, th, table, h1–h6, section, article, header, footer, blockquote, dd, dt) become a space.
- **Inline tags** (a, b, i, em, strong, span, sup, sub, abbr, small, code and any other inline tag) are removed with nothing in their place.
Turning every tag into a space broke whole sentences on real Wikipedia pages: "…Capital Territory." came out as "Territory .", and "Canberra's" as "Canberra 's".

Settled at the same time:
- `explain` falls back to verdict rows keyed by the question id when a fact names no batch.
- A candidate removed at preflight makes the rest of the batch be re-evaluated without it.
- Errors charged to a candidate do not make the run exit 1.
- An unapproved source gets only `source-domain`.
- Under D-537's same-label rule, a candidate that names `kaki:canberra` while the bank holds `wd:Q3114` "Canberra" goes to review. Writers therefore resolve every entity with `facts:resolve` before writing a candidate, and the R-27 runbook says so.

**D-539 · 2026-11-24 · Claude, integrator (D-345)** (RZ-029; R-27) — Every authoring batch runs in its own git worktree and branch (`batch/<batch-id>`), made from main. Intake writes the accepted questions on that branch. The branch merges to main only after Randy has marked the seeded sample (at least 30, or every accepted question if fewer) and the acceptance rule passes: no wrong answer in the sample. If any is wrong, the branch is not merged; the batch goes back for checking and is re-run. Batch questions are therefore never removed from main, and RZ-036's base bank is never at risk. Options: intake straight on main and remove a failed batch afterwards (removal from main, and it mixes with other work), a staging file outside src/questions (a second path for the build to understand), one branch per batch (chosen).

**D-540 · 2026-11-24 · Claude, integrator (D-345; R-29/R-30 review)** (RZ-029; R-29, R-30) — The batch acceptance rule, made exact:
- **The bound and the decision come from the seeded sample sheet only** (`review/<batch>.sample.json`). Exactly one recorded `human-review` verdict per sheet row counts. Other human-review lines (for example, on review-queue candidates) are ignored.
- **`unsure` counts as wrong** (plan §4.6).
- **The batch passes** when nothing sampled is wrong and either at least 30 were sampled, or the sample is a census of every accepted question (fewer than 30 accepted, all of them read). A census reports "census: all n read, none wrong" in place of the bound. This is D-539's rule, and the code follows it.
- **Integrity:**
  - the batch's current accepted count must equal the sheet's, or `bound` refuses;
  - a batch with no accepted questions is refused;
  - the sample order uses code-point sorting, so the same seed draws the same questions on any machine;
  - sheets compare only the question, fact, sources and verdicts, not graph neighbours.
- **The reviewer name** is trimmed and must be a plain name. It may not equal the batch's writer or any model already in that batch's verdict file, so an agent cannot mark its own sheet.
- **Audit `--refetch`** fetches only approved domains. Like intake, it never follows a redirect off the approved list (shared fix with R-26 round 4).
- **A real audit output goes in `content/rabakz/review/`**; development and evidence runs go in `uat/evidence/`.

**D-541 · 2026-11-24 · Claude, integrator (D-345; RZ-036)** (RZ-028, RZ-036; R-28) — Base light facts are linked to their questions through `content/rabakz/facts/base-links.json` (`{questionId: factId}`). Nothing is written into the base question files, which stay byte-for-byte as they were at `0e852d47`. Rules:
- only ids in the base manifest may appear in the file;
- a question may not have both a link and a `factId`;
- the build treats a link exactly like a `factId` for the repeat, conflict, variant and type checks, with D-527's base exemptions.
Options: write `factId` into the base files (an edit to files RZ-036 protects, though it does not change the built bank), or a separate link file (chosen). Picture questions ("Which food is shown?") test recognising an image, not a fact; they are linked only when the picture names a fact-shaped thing (a dish, a species, a place) as `depicts`-style knowledge, otherwise left unlinked (a warning only, D-527).

**D-542 · 2026-11-24 · Claude, integrator (D-345; amends D-540's wording)** (RZ-029; R-29) — The reviewer name may not equal the batch's writer or any model that gave a machine verdict in that batch (entailment, corroboration, distractors, blind-solve). Earlier `human-review` lines are not machine verdicts, so Randy can record review-queue verdicts and the sample under his own name. Recording a sample row is refused only when that same sheet row was already recorded (matched through `sampleQuestion`); a human-review line written earlier on the same candidate for the review queue does not block it. Every fetch the tools make (source pages, Wikidata claims, Wikidata search) uses `redirect: 'manual'`. Wikidata endpoints follow no redirect at all: a 3xx is a fault.

**D-543 · 2026-11-24 · Claude, integrator (D-345; R-28 round 1 read)** (RZ-028; R-28) — Light facts must use real-world nodes. In R-28 round 1, 287 of the 327 facts had a subject made up for that one question ("Stamford Raffles landing in Singapore", "East-West Line map colour", "Second Link Singapore end"), and 472 of the 507 entities were used once. Such nodes never meet a later candidate's resolved entities, so the graph check cannot catch a repeat. Rules:
- **Subject and object are things that exist on their own:** a person, place, dish, species, organisation, line, building, work, named event, or a year or number value.
- **The meaning goes in the relation.** "East-West Line | colour | Green", "Ang Peng Siong | sport | Swimming", "Second Link | connects-to | Tuas".
- **A named event may be a node** when it has its own name (for example "Founding of modern Singapore").
- **A question that cannot be put as one such triple stays unlinked,** with the reason (D-527).
- **Picture questions keep `depicts` from a photograph node** (D-541); that records the object's use for caps and coverage only.
Options: accept round 1 (graph useless against the base), n-ary facts with qualifiers (a schema change for little gain at this size), real nodes with a meaning-bearing relation (chosen).

**D-544 · 2026-11-24 · Claude, integrator (D-345; R-28 code review)** (RZ-028; R-28) — `facts:resolve-entities` rules:
- **Searches** ask for up to 50 results. A truncated result (`search-continue`) goes to review.
- **The rule** is "exactly one exact label or alias match whose description fits the entity's type", so Canberra resolves to Q3114 (the capital), and an electoral division or an aircraft of the same name does not block it.
- **Never accepted, for any type:** a description naming a Wikimedia meta item (disambiguation page, list, category, template, family name, given name). Type `other` always goes to review.
- **Merges:** a replacement that lands on a QID already used by another entity, or by another replacement, is a merge. It goes to review and is never applied silently.
- **The rewritten registry is checked with the build's fact validation before it is written.** Any new error or self-loop refuses the write.
- **The rewrite touches entity ids only.** Fact ids and links never change, and question files are never written.
- **A run that changes nothing writes nothing.** A run whose every fetch failed exits non-zero.
Options for the match rule: "unique exact, then type" (D-529's own Canberra example never resolves), or "unique exact that fits the type" (chosen).

**D-545 · 2026-11-24 · Claude, integrator (D-345; R-28 live resolve)** (RZ-028; R-28) — Results of the live `facts:resolve-entities` runs:
- **Back-off fix.** Wikidata answered 429 (too many requests) to most calls at 1 request a second. The integrator added back-off at merge (`resolve.ts`): it honours Retry-After, otherwise waits 5, 10 and 15 s, and gives up after four attempts. Two new tests cover it.
- **What resolved.** Two runs resolved 72 of the 414 base entities to Wikidata ids. The integrator read every replacement against its Wikidata description and found four wrong matches:
  - Christ the Redeemer, matched to a bust in the Met;
  - Clownfish, matched to a fictional Minecraft species;
  - Uluru, matched to the national park;
  - William Farquhar, matched to an unrelated peerage entry.
  These four were reverted to `kaki:` ids, as recorded in `review/base-entities-integrator.json`, which leaves 68 accepted.
- **Left for a person.** 342 entities stay `kaki:` and are listed in `review/base-entities.json`: 240 ambiguous or unmatched, 59 truncated searches, 43 malformed or rate-limited responses.
- **Conclusion.** The type check alone is not enough. Every future resolve run's replacements are read by a person before commit, as was done here. Options: accept the tool's output (four wrong nodes out of 72), stricter keyword rules per type (still brittle), a human read of each run (chosen).
- **Not needed for correctness.** Because intake reuses entities through labels and aliases, a `kaki:` node still meets a later candidate that uses the same name. The remaining entities can be resolved in later batches.

**D-546 · 2026-11-25 · Claude, integrator (corrects D-545)** (RZ-028; R-28) — D-545 claimed every replacement had been read against its Wikidata description, but only 10 of 72 had been fetched at that point. All 72 have now been fetched and read. Two more were wrong or could not be confirmed and were reverted to `kaki:` ids:
- Dick Lee, matched to an American basketball player;
- Arab Street, matched to a "street" item with no location.
That makes six reverted in all, and 66 Wikidata ids kept. The record is in `review/base-entities-integrator.json`. The other 66 descriptions match the bank's meaning (for example "Singaporean swimmer" for Ang Peng Siong and "national anthem of Singapore" for Majulah Singapura).

**D-547 · 2026-11-25 · Claude, integrator (D-345; final checks)** (RZ-028; R-28) — Corrections from the final checks before hand-over:
- **Seed relations restored.** R-28 round 2 deleted the plan's seed relations (capital, capital-of, independence-date, tallest-building, tallest-building-in), because no base fact used them. They are the relations new geography questions will need, and the intake fixtures depend on them, so they are restored. The "at least two users" rule (D-527) applies to relations added for base facts, not to the seed list. With them back, the intake fixture dry run against the real bank (now holding 278 base facts) again gives 2 accepted, 12 review and 3 rejected, and leaves every bank file unchanged (`uat/evidence/R-26-intake/dry-run-final-graph.log`).
- **Shown on the final graph** (`uat/evidence/R-28-base-facts/graph-demo.log`):
  - check-fact returns `exists` for "East-West Line | colour | Green" and for "Independence of Singapore | occurred-in-year | 1965";
  - it returns `conflict` for 1963;
  - a reworded sg-life-0006 scores 0.972 and is rejected by `similar`.
- **Known limit 1: shape.** The same fact in a different shape ("Singapore | independence-date | 1965") is `new` to the graph and is caught only by similarity and review.
- **Known limit 2: many-valued relations.** 30 of the 35 relations are marked many-valued, which switches off conflict checks for them (colour, located-in, made-from and others). This is deliberately cautious, since a false conflict on the base would block nothing but would add noise. Narrow it when real batches show which relations are single-valued.

**D-548 · 2026-11-25 · Claude, integrator (D-345; final R-28 review)** (RZ-028; R-28) — Rules from the final review of the base light facts:
- **Abbreviations.** A question asking what an abbreviation stands for is written as "<full name> | abbreviation | <the letters as a text value>". For example: "Mass Rapid Transit | abbreviation | MRT". It is never "X | means | X".
- **A fact must state the keyed answer itself.** If it cannot ("keep it in the air by kicking", "eastern end"), the question stays unlinked with the reason.
- **No made-up general claims,** such as "Laundry | performed-with | bamboo poles" from an HDB-specific question.
- **Aliases are other names for the same thing only.** Never a definition, a description from a question, or the name of a different node.
- **The resolver** checks the entity's type against the head of the Wikidata description (the words before the first preposition or comma), not anywhere in it. It reads `review/base-entities-integrator.json` and never re-applies a rejected match. It retries rate-limit errors that arrive in a 200 body. It always rewrites its review file.
- **Intake** reports a Wikidata `somevalue`/`novalue` claim as such, not as malformed.

**D-549 · 2026-11-25 · Claude, integrator (D-345; final checks)** (RZ-028, RZ-021; R-25, R-27, R-28) — Three settled points:
- **Model provisioning.** The similarity tools load MiniLM with remote downloads off, so a fresh batch worktree from main could not run `similar` or intake. `pnpm facts:fetch-model` is now the one command allowed to download. It fetches `Xenova/all-MiniLM-L6-v2` (fp32) into the git-ignored `content/rabakz/.facts-cache/models/` and then checks that an offline load gives 384 dimensions. Run from an empty cache, it fetched files byte-identical to the model used for calibration (D-534, D-535). Runbook step 1 calls it. Nothing at build or play time downloads (RZ-021).
- **Review-file writes (D-544 and D-548 made consistent).** `facts:resolve-entities --dry-run` writes nothing. A real run always rewrites `review/base-entities.json`, even with no replacements, but never registry files on zero replacements.
- **No true-false questions in new batches.** The runbook's rule stands as policy for authored batches. A true-false question tests one claim with a coin-flip answer, so repeat and distractor checks cannot judge it. Base true-false questions stay (RZ-036).

**D-550 · 2026-11-26 · Randy, in chat** (RZ-027 to RZ-036; R-24 to R-30; closes D-528's hold) — "Merge all worktrees into main and prune them now." The fact-graph branch `issue/R-24-fact-graph` is merged to main and its worktree removed. At the merge its decisions D-500 to D-524 were renumbered to D-525 to D-549 (see the renumbering note), and its open question OQ-077 became OQ-078. Both clashed with main's own numbers.

**D-551 · 2026-11-26 · Randy, in chat** (NN-9) — Approved updating NN-9 to record that Claude led the initial build and Codex leads and completes the remainder of v1. This reflects the Claude-to-Codex handoff. NN-9 stays open until v1 is complete.

**D-552 · 2026-11-26 · Randy, in chat** (TR-005, TR-006; OQ-071; T-50) — Approved T-16's star factors for 1 to 8 cooks: 1.50, 2.60, 2.80, 3.00, 3.05, 3.10, 3.15, 3.20. The existing order arrival factors stay in use. The active-crew bot matrix with the approved factors earns two stars on level 1 at all four measured crew sizes. Human playtest calibration remains open.

**D-553 · 2026-11-26 · Randy, in chat** (TR-022; OQ-077; confirms D-498) — "Keep the give-way step." Retain the bounded lateral movement before contact in the D-498 implementation. It preserves forward input and walking speed and passed the 81-case corridor regression. The existing movement rules and tests stay in force.

**D-554 · 2026-11-26 · Randy, in chat** (NN-6, NFR-A11Y, OQ-076) — Ship the three typefaces chosen in DESIGN §4.2 with their SIL Open Font License notices. Randy approved the free, open-source files and the notice requirement. A-17 will check production loading, transfer sizes and layout. The alternative was to use installed fonts.

**D-555 · 2026-11-26 · Codex, integrator under D-345** (TR-005, TR-032, TR-050, TR-064, PLAT-025, NFR-A11Y) — Chose option B from [the rendered Wok Kaki board](../uat/evidence/T-52-hud-polish/layout-board.png). Option A wraps the trolley warning across the serve feedback. Option B keeps the warning on one line, gives concurrent points and tips their own space, and uses 21 px between HUD chips. It keeps the results separator with the star count and the cook picker heading on one line. The three HUD textures use 17,800 fewer RGBA bytes, with the existing sprite pool and draw passes. The approved fonts also keep all five Satay instructions and their icons in two rows at the existing type-height floor. See [the Satay comparison](../uat/evidence/T-52-hud-polish/satay-fonts.png).

**D-556 · 2026-11-26 · Codex, integrator under D-345** (TR-050, D-346) — Chose the name on the trolley’s front shelf. The original station-height label hid both wheel hubs. Moving it 8 world pixels below the wheels restored them but hid the raw chicken on neighbouring counters in level 6. The shelf sign keeps all four cups, both wheel hubs and the adjacent items visible at all twelve authored stops, with a single prepared 120 × 42 sign per trolley level. [Placement options](../uat/evidence/T-54-trolley-plaque/trolley-clearance.png) and [all positions](../uat/evidence/T-54-trolley-plaque/trolley-route-positions.png).

**D-557 · 2026-11-26 · Randy, in chat** (RZ-029, closes OQ-078) — Defer the Rabakz in-game question-report control beyond v1. The existing fact-review process remains available for corrections.

**D-558 · 2026-11-26 · Randy, in chat** (RZ-028, RZ-036, closes OQ-079) — Preserve the 2,734-question trusted base unchanged. Apply the duplicate and reverse-fact rule to every new addition. Intake compares each candidate with the entire bank, including OTDB, base questions and previous additions. D-534’s three existing reverse-question pairs remain in the trusted base.

**D-559 · 2026-11-26 · Codex, integrator under D-345** (TR-041, TR-042) — Selected the glazed plate well, jade bowl and clustered rice. At 720p the individual grains and square plate well remain visible on the worktop and in hand. The original silhouettes overlap, and the middle option’s rice lobes merge at this size. The full item atlas adds 3,608 transfer bytes and 6,096 decoded bytes. [720p options](../uat/evidence/A-18-rice-vessels/options-720p.png) · [1080p options](../uat/evidence/A-18-rice-vessels/options-1080p.png) · [Completed dishes](../uat/evidence/A-18-rice-vessels/completed-recipes.png)

**D-560 · 2026-11-26 · Codex, integrator under D-345** (TR-033, TR-036, TR-042) — Chose the docked seat tabs in option C. Tested at 720p with both neighbours occupied, seat 8 stays on Plate while seat 1 marks Soup. The original disc grid covers the food and the raised eighth tab appears to float above its station. The selected tabs reuse the numbered raster textures and keep the 89 × 55 food space. [Mounted options and native crops](../uat/evidence/T-56-item-visibility/occupied-worktop-options.png)

**D-561 · 2026-11-26 · Randy, in chat** (TR-032, TR-036, TR-041, TR-042) — Selected Timber stall for the Wok Kaki kitchen redesign. The rendered option uses a bamboo rice basket, a round chopping block and a steel cooker. Ingredient bins show their contents. Action stations carry small symbols that match the order tickets. Tickets retain written steps at the smaller size. During the tutorial and first shift, a cook facing a station within reach sees a short hint; hints can be enabled for later shifts. The preview illustrates these states. Gameplay implementation and TV readability checks remain pending. [Idle](../design-gate/wok-kaki-kitchen-preview/B-idle.png) · [In service](../design-gate/wok-kaki-kitchen-preview/B-service.png)

**D-562 · 2026-11-27 · Randy’s manual playtest** (TR-032, TR-036, TR-041, TR-042) — In Pasar rojak night, identical supply crates made chicken and cucumber identifiable only by their large labels. The five-step Satay ticket also wrapped awkwardly. Extend the selected Timber art direction across Wok Kaki kitchens. Show recognizable ingredients in their bins before pickup, use small matching symbols on action stations, and reserve station names for contextual hints. Keep words and icons together on compact recipe tickets with deliberate spacing for longer routes. Verify the reported Pasar rojak night layout with a Satay order, and check tutorial, other co-op levels and versus at both TV sizes. [Reported screen](../uat/evidence/T-62-timber-worlds/pasar-rojak-before.png) · [Selected Timber direction](../design-gate/wok-kaki-kitchen-preview/B-service.png)

Randy subsequently played Kopitiam first shift and confirmed the screen looked good. Use this live kitchen as the visual reference for D-562. It shows stocked ingredient bins, a contextual Wash label and an icon-and-word ticket during service. Feedback on washing cues, sound and viewing distance is still pending. [First-shift playtest reference](../uat/evidence/T-62-timber-worlds/first-shift-playtest-reference.png)

**D-563 · 2026-11-27 · Randy’s first-shift playtest** (TR-030, TR-031, TR-032, TR-042, TR-057, TR-063) — Randy found washing understandable, approved the compact recipe ticket and sound in his session, and requested improved working indicators and greater use of available screen space. Verify both teams' orders and simultaneous station actions in versus play. T-66 replaces the working hourglass and block track with the action pictogram and a filling strip. TV-distance readability and the full device listening checks still require their own playtests.

**D-564 · 2026-11-27 · Randy’s first-shift feedback** (TR-031, TR-032, TR-042, TR-057) — Randy could identify actions and tell when they finished. He chose the filling ring in option A. A gold arc fills around the tool that matches the order ticket. Randy also asked to maximize playable screen space. Keep the full kitchen and legible orders visible at both TV sizes. Randy has yet to play Versus. [Selected ring and alternate gauge](../design-gate/wok-kaki-kitchen-preview/action-progress.png)

Randy confirmed the ready checkmark should persist while the finished item is available, and the idle square above an empty worktop should disappear. Keep each station identifiable by its art and front sign. “Larger” means enlarging the displayed kitchen within the TV layout, preserving the authored floor plan, movement distances and gameplay timing. Apply these choices throughout the tutorial, co-op and Versus. Randy delegated subsequent design decisions to Codex.

**D-565 · 2026-11-27 · Codex under D-564** (TR-030, TR-032, TR-036, TR-042) — Randy could see chopping during the later shifts and asked how to mix rojak and fill a cup of kopi. Keep the recipe route on the TV. Put the next control and destination on each cook’s own phone, based on the item in hand and the contents of that kitchen. For occupied stations, show the action on the worktop. The chosen sink splash is blue and the kopi stream is brown so each reads against the pale counter at 720p. Reduced motion retains the progress ring. The mounted screenshots and motion loop supplied the visual review. Paired recipe acceptance is pending. [Ticket and phone captures](slices/T-76-recipe-controls.md) · [Worktop motion](../uat/evidence/T-77-station-animations/work-motion-720.webp)

**D-566 · 2026-11-27 · Codex under D-564** (TR-032, TR-052) — Randy’s team screenshot showed one dish and a count of two more orders per team. Use three equal-width tickets for each team and six for a shared kitchen. Each ticket keeps its own dish picture, name, station sequence and patience bar. Show the detailed ingredient and control guide below the earliest-due order for each kitchen. A player picking up a later kopi order can still read ‘Brew → Fill cup → Serve’. Two design variants were compared. The equal-width layout preserves space for every visible dish. T-79 passed mounted checks across twelve scenes at both TV resolutions. Local main integration and host UAT are pending.

**D-567 · 2026-11-28 · Codex under D-345** (TR-032, TR-052) — Use the order stamp across shared and team kitchens. It groups the illustration with its number and leaves the lower half for the dish name and route. The alternate continuous team-colour rail gives more weight to the team than the dish. Both options reuse the existing canvas and sprite. [Rendered comparison](../design-gate/wok-kaki-recipe-print/index.html)

**D-568 · 2026-11-28 · Randy, in chat; Codex integrated** (TR-008, TR-020, TR-036, TR-050, RZ-005, RZ-006, RZ-031, TT-02) — Put feedback on the vessel rack, moving cook, table clock or selected answer. A separate notification strip would take space away from play. Show the actual cup, bowl or plate count at zero and the direction of Wash. Animate confirmed cart movement and accepted dashes. Reduced motion settles both. In Rabakz, keep the 250 ms winner window private and use the current retry cycle for the TV count. Turing base awards are 100 and streaks add 50. Compare clue similarity and target on a single scale, and explain each player's award on reveal. Warn at ten seconds and tick at five through one. [Rendered comparison](../design-gate/play-feedback/index.html)

**D-569 · 2026-11-28 · Randy and Codex** — Correct Turing guesses pay 150 once per guessing turn, with a flat 50 after another correct guessing turn. An unsuccessful clue pays zero. The setter earns 100 per wrong or blank guess in the completed guessing phase. Existing saved totals carry forward. Wok the Fudge retains its internal game ID. Show a nearby clean vessel in the cook’s reachable kitchen and briefly outline remaining Rabakz choices when answers reopen. Use the anonymous Blender card lift for public Ali Bomb exchanges. The alternatives were a separate status panel and flat sliding cards. [Feedback comparison](../design-gate/arcade-retry-reveal/index.html) · [Card comparison](../design-gate/ali-bomb-handoff/index.html)

The cooking art uses visible strips of toasted bread, curved rice noodles and coated fruit at order size. Plating has a sage mat and dirty returns have a slotted drainboard. Both are static bakes. [Dishes](../uat/evidence/A-21-food-and-appliances/dishes.png) · [Stations](../uat/evidence/A-21-food-and-appliances/station-audit.png)

**D-570 · 2026-11-28 · Randy, in chat** — A browser disconnect leaves the game running, including when all controllers disconnect. An explicit pause remains in effect until someone resumes or exits. Connected players share game selection, setup and result navigation. The pause menu offers the current game setup as well as the arcade picker. An unattended TV shows the room QR over its existing screen, preserving the running session. A returning browser should reclaim its own seat before offering a fresh join. These instructions replace leader-only selection and automatic disconnect pauses in PLAT-006, PLAT-020, PLAT-023 and PLAT-035. [Room recovery comparison](../design-gate/empty-room-recovery/index.html)

**D-571 · 2026-11-28 · Randy, in chat** — Add Lift Lobby as a post-v1 game. One to eight movers share the full floor during co-op. Team versus gives each crew an equally sized pane with the same job and loading route. The five supplied images set the final presentation standard. Original Blender cutaways and directional sprites keep the cost of drawing the same location twice predictable. An original stage score and action sounds run through the arcade’s separate music and effects controls. Validate both panes with eight participating phones. [Visual options](../design-gate/lift-lobby/art/index.html) · [Music and effects](../design-gate/lift-lobby/audio/index.html)

**D-572 · 2026-11-28 · Randy, in chat** — The first Lift Lobby gameplay examples fell short of the requested graphics standard. Further implementation is paused for motion research and rules. LL-003 and LL-006 now specify grounded steps, hand-to-object contact, cooperative weight and pivot, set-down, throw and catch. Use one normal-speed First Flat sequence to assess the complete interaction at shared-camera and versus size. [Research and animation rules](games/lift-lobby.md#animation-requirements-for-all-eight-jobs)

**D-573 · 2026-11-28 · Randy authorises production to resume.** The approved eight jobs use an original Blender camera at 20° azimuth and 40° elevation. Each stage shares its physical fixture rectangles with the bake. The eight mover rigs use 16 view directions and articulated limbs. Their hands stay attached to individual handles across a turn, then release at the original contact when a load takes the lift. The rig board and camera comparison show the cost and scale of the alternatives. [Camera and stages](../design-gate/lift-lobby/art/index.html) · [Rig comparison](../uat/evidence/LL-05-mover-motion/rig-options.jpg)

**D-574 · 2026-11-28 · Integrator under D-345.** Select the full-room co-op view and two fixed full-room versus panes. Each pane identifies its crew and outstanding furniture. Allow 20 visual ticks for a final delivery to settle, then show the earned medal and the crew’s recorded times. Stage music and physical effects use separate arcade audio buses. Timed contact cues come from the authoritative release, impact and transfer events. The gold clear uses an original illustration of the crew at its loaded lorry. A timeout retains the actual unfinished floor. [TV comparison](../design-gate/lift-lobby/presentation/camera-and-receipt.webp) · [Gameplay and audio](../uat/evidence/LL-05-mover-motion/merged-build/coop.mp4) · [Production audio board](../design-gate/lift-lobby/audio/index.html)

**D-575 · 2026-11-28 · Randy chose eight Singapore neighbourhood animals in workwear.** Each phone claims a unique mover and the TV shows the crew. This applies across both versus teams. Species determine appearance and signature poses. Movement, reach, carrying strength and throw timing are shared. Choices and rejected alternatives are recorded in the [game rules](games/lift-lobby.md#choose-a-mover) and the November 28 selection discussion.

**D-576 · Randy requested live 3D gameplay for Lift Lobby (LL-009).** For this post-v1 game, LL-009 supersedes the sprite-only implementation described in PERFORMANCE §2 and the baked Blender art route for live play. The numerical budgets still apply. The jobs, eight-player modes, menu artwork, phone controls and original score retain their existing requirements. The implementation uses Blender geometry, real-time depth testing and authoritative three-dimensional contact. Verify with a furnished stage capture and simulated contact outcomes. [Game requirement](games/lift-lobby.md#live-3d-gameplay)

**D-577 · 2026-11-29 · Follow the moving crew.** Randy supplied successive office and house gameplay frames and pointed out the changing camera composition and additional movement cues. Keep a constant cutaway angle, follow the crew with bounded pan and zoom, and preserve a stable overview for reduced motion. Show movement effort at boot contact. The former permanently wide gameplay camera is retained as an accessibility option. [Requirements](games/lift-lobby.md#camera-and-footwork) · [Camera comparison](../design-gate/lift-lobby/motion/crew-camera.webp) · [Footwork comparison](../design-gate/lift-lobby/presentation/footwork-board.jpg)

**D-578 · 2026-11-29 · Animate accepted actions across the round.** Randy selected all ten round cues and all eight job refinements. Team ownership, accepted physical contacts and confirmed returns drive the feedback. Keep receipt and replay controls usable throughout the closing animation. [Implementation and acceptance plan](backlog/LL-lift-lobby.md#round-animation-pass) [Round feedback](../design-gate/lift-lobby/presentation/round-feedback.webp) · [Carrier poses](../design-gate/lift-lobby/presentation/carrier-board.jpg) · [Cargo response](../design-gate/lift-lobby/presentation/cargo-response.webp) · [Stage mechanisms](../design-gate/lift-lobby/presentation/stage-response.webp)

**D-579 · 2026-11-29 · Make the eight Lift Lobby jobs visible at setup.** The single large preview made First Flat look like the only job. Give the wider column to a four-by-two photo board with 34 px stage names. Every crew member can use the existing Job setting, and both team modes launch the same selected stage. This reuses the eight existing photos. [Previous and selected layouts](../design-gate/lift-lobby/presentation/stage-chooser.webp)

**D-580 · 2026-11-29 · Build eight larger, recognizably different workplaces.** Randy’s office references make the space between pickup and delivery part of the job. The original shared 20 × 14 footprint constrained those routes. Use per-venue bounds, authored rooms and cargo inside the new spaces, then furnish and animate each venue around its own purpose. Keep the selected eight job identities, controls and independent team views. [Research and acceptance criteria](backlog/LL-lift-lobby.md#multiroom-jobs-and-venue-identity) · [Chosen floor plans](../design-gate/lift-lobby/art/expanded-floor-plans.webp) · [Venue renders](../design-gate/lift-lobby/art/expanded-stages.webp) · [Eight original cargo models](slices/LL-24-venue-cargo.md)

**D-581 · 2026-11-29 · Extend the moving campaign to ten jobs.** Randy requested a commercial F&B move and another apartment clear-out, plus more distinct assets in every venue. Make the mall job about clearing a trading kitchen and terrace and the family move about getting belongings along a shared HDB corridor. Preserve all eight previous jobs and show all ten real venue photographs on the TV. [Venue board](../design-gate/lift-lobby/art/expanded-stages.webp) · [Implementation brief](backlog/LL-lift-lobby.md#mall-and-residential-expansion) · [Original stage interiors](../design-gate/lift-lobby/art/workshop-details.webp) · [Street landmarks](../design-gate/lift-lobby/art/neighbourhood-landmarks.webp)

**D-582 · 2026-11-29 · Four simultaneous moving crews.** Let four players compete individually and eight race in pairs across all ten jobs. Offer two and four crews in setup. Keep four camera positions fixed throughout the race so returning players find their team. Put one timer above the four views and keep scores, cameras and loads local to each crew. [Acceptance criteria](games/lift-lobby.md) · [Four-crew TV layout](../uat/evidence/LL-31-four-crew-host/1080-game.webp)

**D-583 · 2026-11-29 · Room removal and the mover picker.** Randy approved fresh admission after removal and stick-and-button character selection. Removal ends the old admission immediately. A stale tab cannot displace a freshly joined seat. Every active Lift Lobby controller moves its own TV cursor and confirms with ○.

**D-584 · 2026-11-29 · Cargo and carrying routes.** Mark loose cargo with four gold corners and draw full detail up to 1080p. Retain the lower-detail option for slower hardware. Give a coordinated pair a 2.31× straight-line speed advantage over the solo dolly. Furnish all ten venues and extend the parcel hall, print studio and family flat. Version the new course times so players compete against comparable routes. [Render comparison](../uat/evidence/LL-36-cargo-clarity/cargo-render-options.webp) · [Ten venues](../design-gate/lift-lobby/art/expanded-stages.webp)

**D-585 · 2026-11-29 · Randy chose the two ImageGen sheets as the Blender standards for Wok Kaki.** Use the [original crew](../assets/src/images/concepts/original-eight-anime.png) and [festival expansion](../assets/src/images/concepts/hawker-eight-jun-activewear.png) for adult Asian anime character design. Compare the editable rigs to individual references in the [Blender workbench](../design-gate/wok-kaki-anime/README.md). The alternatives were the earlier two-head toy cast and the realistic cast study. Each concept sheet is 1536 × 1024 pixels. The [original sheet prompt](../assets/src/images/concepts/original-eight-anime-prompt.txt) records the built-in ImageGen generation. The packaged Blender studies are work in progress against these standards.

**D-586 · 2026-11-29 · Jun as the likeness pilot.** Fit an individual mesh and skeleton to Jun, using the approved festival illustration as the art standard. The two 1024 × 1536 neutral views interpret the hidden sides and supply paint for the front and back surfaces. Compare the posed Blender geometry with the original before repeating this approach across the cast. The alternative was another roster-wide revision of the shared anatomy. [Comparison](../design-gate/wok-kaki-anime/jun-pilot/comparison.jpg) · [ImageGen prompts](../assets/src/images/concepts/jun-pilot/prompts.txt)


**D-587 · 2026-11-29 · Build the full anime roster against the confirmed turnarounds (TR-060, TR-064).** Randy approved the [revised sixteen-character board](../assets/src/images/concepts/roster-turnarounds/final-roster-revised.png). The original eight wear working clothes. The eight festival cooks use their approved alternate costumes. The latest Mei, Nur, Kavi, Sora, Rani and Yue sheets supersede their earlier outfit studies. Use Jun's individual model as the animation benchmark. The six supplementary ImageGen profile sheets interpret depth where the front and rear leave it ambiguous. Each exact generation prompt is stored alongside its PNG under [roster-turnarounds](../assets/src/images/concepts/roster-turnarounds). The five landscape profile sheets are 1536 × 1024; Yue's profile is 1024 × 1536. Retain the individual height and costume fits and verify the runtime poses against the exported actions.

The studio review used [same-scale portrait and figure pairs](../design-gate/wok-kaki-anime/roster/likeness-1.jpg) and [four pose sheets](../design-gate/wok-kaki-anime/roster/poses-1.jpg). In the final pass, sculpted curls replaced the ridged projection on Mei, individual braid links shaped Kavi’s twin buns, the cuff openings determined Makcik’s hand origins, and Bun’s neck strap terminates at her collar seam. The paired Teams capture and independent comparison against the references cover all sixteen playable skins.

**D-588 · 2026-11-29 · Make live 3D the Wok Kaki game on main (TR-060, TR-064, PERF-022, PERF-023).** Randy wants the original and festival rosters to use their approved 3D models in every kitchen. Both the controller-driven tutorial and the co-op and Teams rounds use WebGL. The normal host presents the cook and level selectors without mounting the earlier sprite scene. The runtime downloads the selected rigs and textures after selection. A separate capability digest lets the host validate a festival selection in the lobby. The production bundle excludes the old Wok atlas art. Offline sources remain available for authoring. The [twelve-stage render board](../uat/evidence/T-86-kitchen-comparison/3d-only-maps/catalogue.jpg) shows the live renderer on every map.

**D-589 · 2026-11-29 · Shared Festival roster and kitchen service (TR-034, TR-050–052, TR-055, TR-064).** Randy requested one unlock per room on the character screen, larger food, additional action sounds, player-count difficulty and bottom-row serving. The host owns the room catalogue and each seat claims a character through the ordinary picker. Use per-human ticket deadlines alongside the existing crew-based arrival and score scaling. Keep existing tickets on their original clocks. The [ingredient board](../design-gate/wok-ingredient-readability/crates.png) compares visibility and silhouettes at the same camera scale.

**D-590 · 2026-11-29 · Distinct routes and sharper TV output in Lift Lobby (LL-001–006, LL-009).** Add moving crossings in all ten jobs, raised freight landings only in jobs 2, 6 and 10, and discoverable rooms in the parcel depot and theatre. Preserve playable solo routes, equivalent arenas and the original clocks. Store the new course bests separately. Use native pane resolution up to 4K for Full detail and half physical resolution on larger displays for Lower detail. See the [ten-course design and checks](slices/LL-38-moving-stages.md).

**D-591 · 2026-11-29 · Recoverable falls on two Lift Lobby courses (LL-003/004/006/009).** The rain depot has a maintenance pit and the theatre has an exposed backstage drop. Keep a safe freight route on each. A fall costs time and releases grips. Lost freight must return so every manifest remains finishable. Keep previous course records and start new comparisons for these two jobs only. [Course evidence](slices/LL-39-falls.md)

**D-592 · 2026-11-29 · Shortcuts, relay catches and jammed furniture.** Office Hours crews can throw light cargo through a striped window in the dispatch partition, then use the opening on foot or vault it with empty hands. Each racing crew opens its own pane. A co-op relay earns a receipt stamp when another mover catches the throw in flight and the crew delivers that item. Ordinary scoring and medals still depend on the delivery. When a long load catches at the jamb, one carrier can plant their feet as the other swings the free end. A stalled pivot gives both players a tested retreat direction or a prompt to set the load down. [Window sequence](../uat/evidence/LL-40-glass-shortcut/office-window.webp) · [Relay playtest](../uat/evidence/LL-41-relay-delivery/waiting-receiver/REPORT.md) · [Pivot recovery](slices/LL-42-wedge-recovery.md)

**D-593 · 2026-11-29 · Playable galleries and timed passages (LL-003/004/006/009).** Build overlapping upper and lower floors in the parcel hall and theatre. Each upstairs job places a required consignment on the gallery, and its lower floor stays open. First Flat has a telescoping bamboo grille and the mall has a rolling serving hatch with a tray-return corner. Keep the wide doors available. Countdown lamps and yielding shutters let a crew judge a crossing while carrying furniture. Preserve earlier course records and compare new runs on the four revised courses separately. Full detail continues to target the displayed physical resolution up to 4K. [Timed passage board](../uat/evidence/LL-44-timed-crossings/timed-crossings.webp) · [Gallery cutaways](../design-gate/lift-lobby/art/upper-storeys.webp)

**D-594 · 2026-11-29 · Weather, recoverable drops and roof work in Lift Lobby (LL-003–006, LL-009).** Stage-specific machinery and weather physically displace movers and freight inside a marked lane. A warning and an alternate path give crews a choice of timing or detour. Jobs 2 and 10 use roof servicing as an optional cooperative job with a 20-second payoff downstairs. Using the same timed cycle in each arena keeps team races comparable, while switches and rescues stay local to each crew. For HDMI output, use the pixels available to each pane and measure the benchmark at its actual display size. [Design board and hardware observations](slices/LL-45-weather-courses.md)

**D-595 · 2026-11-29 · Two ways to move freight (LL-003/004/005/006/009).** Randy chose the overhead kopi stock hoist, banquet stage wing and maisonette balcony pass. Keep the ordinary stairs and central aisle so a solo mover can always finish. Use matching marks at the upper and lower stations. Give each crew its own mechanism state and preserve the roof controls in both residential and roastery jobs. Move the service-yard spray onto the exposed strip beside the laundry stair. Courses 2, 6 and 10 start v9 best times while recorded v8 runs stay readable. [Rendered route comparison](../design-gate/lift-lobby/art/crew-shortcuts.webp)

**D-596 · 2026-11-29 · Stage-specific Lift Lobby tutorials (LL-001/002/004/006).** Offer three short pages between character selection and the first timed tick of every job. Each player reads or skips on their own phone. Give a TV-local player the shared screen while reading. Otherwise follow the first unfinished phone and release all racing crews at the same time. This preserves equal starts and lets newcomers finish reading after experienced players skip. [Tutorial design and playtest](slices/LL-49-stage-tutorial.md)

**D-597 · Shift House presentation (LL-001/004/006/007/009).** Use Shift House as the public title and preserve the internal game ID for saved records. Give the matte miniatures stronger silhouettes, functional surfaces and job-specific lighting. Additional texture sets or post-processing would increase the cost of four simultaneous views. Use original, scheduled arrangements and material-specific cues so the music and effects sliders continue to work independently. [Venue comparison](../uat/evidence/LL-50-shift-house/venues.webp) · [Listening board](../design-gate/lift-lobby/audio/index.html)

**D-598 · 2026-11-30 · Playable freight districts (LL-002/003/004/006/009).** Connect a distinct workshop and moving installation to each loading floor. Offer a one-time 150-point dispatch in each crew’s arena. Four installations accept real light manifest items. A crew can decide how much time to spend on the dispatch before finishing its manifest, preserving existing clear times and records. The selected route layouts and working mechanisms are shown alongside the old footprint. [Floor plans](../uat/evidence/LL-51-interactive-districts/floor-plans.webp) · [Mechanisms](../uat/evidence/LL-51-interactive-districts/machines.webp)

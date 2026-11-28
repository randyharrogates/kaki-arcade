# Track X — Public release

Everything between "works in the room" and "anyone with the link can play". Deploying, DNS and anything that costs money stop for Randy.

**Owns:** `apps/web/src/pages`, deploy config

Rules for working an issue are in `../PLAN.md` §5 and §6. Status: `todo` · `doing` · `review` · `merged`.

## Story X1 — A stranger can find it, understand it and play it safely



| ID | Issue | Requirements | Depends on | Wave | Status |
|---|---|---|---|---|---|
| X-01 | Landing page with one "Host a game" action | REL-002 | F-06, A-09 | 4 | done |
| X-02 | "Put this on your TV" help page | REL-003 | F-06, S-03 | 4 | merged |
| X-03 | Privacy page and credits page, including the question-bank attribution | DATA-001, DATA-004, RZ-021 | F-06 | 4 | merged |
| X-04 | Anonymous error and performance counts only | DATA-003 | C-10 | 4 | merged |
| X-05 | Browser matrix: Chrome, Edge, Safari on the big screen; iPhone Safari and Android Chrome | REL-004, REL-006 | C-15 | 4 | part 1 merged (automated Mac subset: Chromium and Chrome TVs pass; C-14 passes in WebKit; Playwright WebKit cannot seat phones, D-212); Edge, real Safari, iPhone, Android and TV browsers at K-07 and X-09; Firefox needs a runner option (OQ-051) |
| X-07 | Names checked for trademarks and clashes: Kaki Arcade, Wok Kaki (was Tabao Rush), Ali Bomb (was Peek Poker), Rabakz | — | — | 4 | done: all four clear by web search (D-316, D-319); a formal trademark search is Randy's call before any public release |
| X-08 | 30-minute 8-player soak across all three games | NFR-REL, PERF-030 | R-08, P-07, T-14 | 4 | merged (soak30q passes PERF-030) |
| X-09 | Real-device UAT with Randy and his players: the `UAT.md` §5 checklist, 8 real phones, the TV | NFR-REL, REL-004, REL-005, REL-006, PERF-002, PERF-010 | X-08 | 4 | todo |
| X-10 | Credits: a "Download our questions (CC BY-SA 4.0)" link to the question-bank files the build already ships; Credits fit re-measured in legal.dom (D-232) | RZ-021, DATA-004 | X-03 | 4 | done (merged 2026-11-19; D-268) |
| X-06 | Deploy to Cloudflare on `arcade.leeseidon.com` over HTTPS, then push the repository (Randy's go required) | REL-001, NET-006 | X-01 to X-09 | 4 | todo |
| X-11 | Batch UAT script: TV selection and console menus — every phone as a menu controller (pause panel, picker, settings, Results), TV team setup with markers, TV game settings, the TV cook picker, keyboard hints, portrait phone shots, a room team change mid-match (C-34, C-37a, C-37b, C-37c, C-38, C-13b) | PLAT-006, PLAT-020, PLAT-022, PLAT-023, PLAT-024, PLAT-025, TR-064, TR-061, CTRL-001 | C-37c | 4 | merged 2026-11-21 (runs in the D-318 batch) |
| X-12 | Batch UAT script: Rabakz teams and clocks — 6 and 8 players in 3 and 4 teams through reveal, scoreboard and podium with a tie, team chips on phones, TV and phone clocks at 15/20/30 s with a hidden-tab resync (C-35, R-21, R-22, R-23) | PLAT-025, RZ-004, RZ-005, RZ-012, RZ-016, RZ-031, RZ-032 | R-23 | 4 | merged 2026-11-21 (runs in the D-318 batch) |
| X-13 | Batch UAT script: Wok Kaki versus and bots — a versus round on arenas 1–3 with score chips, gold plaque, pantry, trade throws and sabo arcs, 3 humans against 1 topped up by bots, a level-8 bot round at team 8 (T-12b, T-14a, T-14b, T-14c, A-15, T-16) | TR-052, TR-053, TR-056, TR-058, TR-005, TR-006 | T-16 | 4 | merged 2026-11-21 (runs in the D-318 batch) |
| X-14 | Batch UAT script repair: older slice scripts still tap phone picker and list buttons that D-355 moved to the TV (Next, Select and others); a shared TV-selection helper in `tools/uat/` and every failing script moved onto it, plus other script faults the batch run finds | PLAT-020, PLAT-025 | X-13 | 4 | merged (batch passes, reruns 14-16; reviews clean) |
| X-15 | Final D-318 batch fixes on main: C-07/C-08 outage errors scoped to the reopened host page (harness pageLabel), C-08 proves ready after recovery, C-15 pins the six live remote targets, C-16 ligature step-down after D-419, K-05 fitter-matched label oracle, X-10 named steps | PLAT-*, CTRL-007, RZ-*; D-437, D-419 | X-14 | — | merged (reruns pass; reviews clean) |
| X-16 | T-07 versus fixture pins its dishes (font-independent); P-07 secrecy allowlist knows action receipts (D-442/D-445) | TR-030, TR-031, PP-020 | X-15 | — | merged (T-07 and P-07 pass) |
| X-42 | Measure production requests through an eight-cook round with a served order | PERF-023 | C-29d | — | merged, UAT pending |
| X-43 | Check the control channel of every tutorial phone against the Wok Kaki private-view contract | NET-001 | X-23 | — | merged, UAT pending |
| X-44 | Exercise the actual final Rabakz podium and live room-code visibility in the production check | PLAT-034 | X-42 | — | merged, UAT pending |
| X-45 | Verify that changed sound and detail settings survive a real TV reload and remain host-local | DATA-002 | C-13b | — | merged, UAT pending |
| X-46 | Keep X-13 final-round observer regression tied to the intended function | TR-005, NFR-TEST | T-53 | — | merged, UAT pending |

### X-02 review follow-ups for X-01 (2026-11-18)

- Place the "Put this on your TV" link as a secondary or footer link on the final landing page (the
  locked landing board has one action), rename the action "Host a game" (REL-002), and let arrow keys
  and a TV remote reach both links (today any arrow returns focus to the host link); test the Space and
  arrow handling there — done (X-01, D-255).
- When C-02 (relay) resumes, re-check the help page's phone Wi-Fi line against the NET-004 message — done 2026-11-21: both say "connect it to the same Wi-Fi as the big screen and scan again" (C-02 merge).
- X-09 on the TCL Q65: the help page's viewport, readability from 3 m and the TV-browser advice; the landing focus ring crosses the Privacy/Credits footer pill's edge (X-01 review, deferred).

### X-04 review follow-ups (2026-11-18)

- App favicon (needs a design board, rule 5): ship `/favicon.ico` and the icon link for the host and controller within PERF-020 and PERF-022; then remove the harness's favicon-404 exception.
- X-03 privacy page: copy D-180's eight kinds, with `reconnect:signal` worded as "signalling outages"; state that totals have no expiry and that `error:signal:unavailable` under-counts by design.
- X-06: check `/counts` on the real edge (EDGE_LIMIT, origin, costs); confirm no `.leeseidon.com` cookie reaches it and that the keepalive hide fetch is delivered.
- UAT harness: a worker-side request log or context-wide request watcher, so slices can check headers of requests sent while a page unloads.

### X-31 follow-up (2026-11-25)

- PLAT-034: the Rabakz final phase never publishes content bounds, so its room-code chip uses the D-315 fallback placement (top right). After a host window resize, the fallback chip sits at opacity 0 until RoomCode's settled pass (about 377 ms). The integrator's DOM probe in X-31 (round 6) showed every frame hidden from frame 3 to 377 ms at 1920→1280. Make the fallback placement survive a resize without fading (or publish bounds in the final phase), and add a per-frame live-resize check through the real screen in that phase. Check the other phases and games that use the fallback placement for the same fade.

### X-56 · Play feedback

The integrated slice covers the Wok the Fudge title, reachable vessels and the Rabakz retry window. [Slice](../slices/X-56-play-feedback.md)

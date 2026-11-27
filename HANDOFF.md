# HANDOFF.md — Kaki Arcade v1, Claude → Codex (2026-11-26)

This file hands the rest of v1 from Claude (integrator) to Codex. It records where the repo stands,
what is done, what is left, how to run everything, and the traps that cost time before.

Follow the startup and role instructions in `AGENTS.md`.

---

## Timber kitchen integration · 27 November

T-72 through T-74 and A-20 are integrated locally. Mounted stage checks passed for eight co-op kitchens, three Versus arenas and the tutorial at both 720p and 1080p. The pre-burn test collected the meal while the amber warning was visible. Paired multiplayer acceptance is tracked separately. [Combined captures](uat/evidence/timber-ring-final/review-1920.jpg)

The subsequent local co-op run completed all 331 steps, including a natural shift, results and saved stars after reload. The Versus run completed 69 steps with no independent or soft failures. Its captures show both teams’ tickets, trade and dirty-plate throws, team balancing, a late watcher, a moving trolley and bot cleanup. The paired pictures exposed empty shared worktops while the adjacent count signs showed four available. T-75 then added the actual chicken and plate to those shelves. Mounted checks verified independent depletion and refill at 720p and 1080p. The 69-step paired run predates T-75. [Co-op report](uat/evidence/T-19-wok-coverage/ring-final-1127/REPORT.md) · [Versus report](uat/evidence/X-13-wok-kaki-versus/ring-final-8p-1127/REPORT.md) · [Shelf comparison](uat/evidence/T-75-pantry-stock/pantry.jpg)

The next playtest priority is Randy’s solo Rojak and kopi feedback. T-76 is integrated. Rojak and kopi tickets show the action button, and each cook’s phone explains the next step. [Instructions and screenshots](docs/slices/T-76-recipe-controls.md) T-77 is integrated. Occupied stations now show mixing, washing, brewing and heat effects. [Native-speed worktop loop](uat/evidence/T-77-station-animations/work-motion-720.webp) The manual playtest stack was stopped at Randy’s request. The 27 November private tutorial rerun completed all nine Satay lessons with three browser controllers, replayed the shift without repeating the tutorial and skipped from lesson two in a fresh room with reduced motion enabled. The 32 captures show the host and phone steps, replay and skip. [Tutorial rerun](uat/evidence/T-10-tutorial/private-repeat-1127/REPORT.md) The T-17 rerun served chicken rice solo, showed solo results, then seated eight phones in a new room. During the second shift, the host returned to the lobby with all eight connected. Its failure capture was written 18 seconds after a gameplay merge into the checkout served by Vite. The repeat on stable main later passed all 27 steps. All eight cooks moved after Play again, and the room switched from Arcade to Gamelan. [Verified replay](docs/slices/T-68-live-music.md) [Shift rerun](uat/evidence/T-17-one-level/private-repeat-1127/REPORT.md)

## Codex integration update · 26 November

Codex leads local integration under Randy’s handoff. The fact-graph baseline passed full verification, followed by the three-phone R-19 and production C-29d runs. Codex inspected all 26 R-19 images and 44 C-29d images. C-29d’s final-labelled Rabakz capture showed the question-five scoreboard. X-44 adds distinct coverage of the scoreboard, final round and podium.

A-17, T-50 through T-55 and X-42 through X-44 are integrated locally. The three-game eight-player simulation assessment passed. See `docs/STATUS.md`, `docs/TRACEABILITY.md` and the slice notes for current acceptance status.

The next merged build included X-45, X-46 and K-23. All 537 test files passed. The production reload retained Full detail, Music at 60% and Effects at 65%. T-10 completed the nine-step Satay tutorial, served the dish and verified all three browser controllers' traffic. T-55 captured 69 item states on the worktop and in hand at both host widths. Its visual review found numbered station indicators covering six plated samples and weak visual separation between cooked rice, an empty plate and an empty bowl. A-18 has since merged the selected rice and vessels. T-56 addresses the numbered indicators.

X-47 fixed a fractional timer stall on Rabakz Resume. The subsequent production run captured the Rabakz finals and kept observing requests through the foreground Wok Kaki Results screen. The eight cooks scored 988 points. The host and three paired browsers recorded zero app requests over 222.433 seconds, closing PERF-023. [Production run](uat/evidence/C-29d-production-chip/codex-batch20-3p-1126/REPORT.md)

The first Timber playtest covered the chicken-rice shift. T-57 through T-61 integrated the Timber stall artwork, matching station and recipe symbols, smaller written recipe steps, and hints when a cook faces a reachable station. The combined Chromium checks passed at both TV sizes. The T-17 paired-phone shift passed, including serving the dish for 106 points and replay with eight connected cooks. Codex reviewed all 43 captures and brought the manual stack up. [Combined kitchen](uat/evidence/T-61-timber-playtest/combined-chromium/facing-chop.png)

On 27 November the Timber rollout reached all 13 authored kitchen backgrounds. T-62 through T-67 are on local main, including recognisable stocked bins, compact team tickets, working-action pictograms and a tutorial checklist that follows the active ingredient. Combined Chromium captures cover 720p and 1080p, including Pasar rojak night and simultaneous actions in versus. Verify natural-round star persistence in T-19 and the updated versus presentation in X-13. [Combined kitchen captures](uat/evidence/timber-kitchens-final/)

Randy chose to continue local checks and defer physical-device testing. TV readability and sound, native phone motion and vibration, and sleep/rejoin remain open for those devices.

## 1. Repository snapshot when Claude handed off

| Item | State |
|---|---|
| Branch | `main` only. HEAD `101135127` ("Merge branch 'issue/R-24-fact-graph' … D-550") |
| Worktrees | None besides the main checkout. `../kaki-arcade-wt/` holds only `_briefs/` (old Codex briefs and notes) |
| Remote | `origin` = private GitHub repo. **Main has never been pushed and must not be (D-033).** Two stale remote branches (`origin/issue/C-21-late-joiner-team`, `origin/issue/T-19-ready-first-tap`) are left over from the cloud-verify pilot. Ignore them. |
| Uncommitted | Only untracked `uat/evidence/*/batch*` folders from UAT batches 2–18. They are evidence. Do not delete them. Commit the ones a tracker row cites. |
| Hold flags | `/tmp/claude-502-hold` and `/tmp/claude-502-batch-stop` exist. Claude's old gate scripts stop while they exist. You are not using those scripts, so the flags do not matter to you. Delete both if you ever reuse the scratchpad gates. |
| Background jobs | None. Claude's cron loop is cancelled and every verify, UAT and Codex run is stopped. |
| `trace_check` | Passes: 170 requirements; 94 done, 20 merged/UAT pending, 48 in progress, 6 not started, 1 partial, 1 later |
| Backups (`/tmp`) | `claude-502-R-24-backup.bundle` (2.1 GB, fact graph pre-merge), `claude-502-T-10-tutorial.bundle`, `claude-502-C-76-host-heap-growth.bundle`, `claude-502-S-03-stress-page.bundle` (needed for S-03b, the real-TV stress page). Restore with `git fetch <bundle> <branch>:<branch>`. They are in `/tmp`, so a reboot wipes them. |

### What landed in the last session (newest first)

| Commit | What |
|---|---|
| `101135127` | Merge of the Rabakz fact graph (R-24–R-30, RZ-027/028/029/036). Its decisions were renumbered D-500–D-524 → **D-525–D-549**. D-550 records Randy's merge order. |
| `8bdc5d8f6` | Docs: D-509 (versus pop-up uses the chip's scale), D-510 (restoration halo), D-511 (order-card icon layout), batch 17 cosmetic list |
| `63168d180` | integrator-fix: the extinguisher placement test stub gets `getImageData` (T-48's halo needs it) |
| `14ca53c6b` | T-49 order-card route polish (D-511) |
| T-48 merge | Restored-ink halo on labels (D-510) |
| T-47 merge | D-480 tests the station with the most band ink (D-508); versus score chip/results agree |
| X-41, X-40 merges | Versus acceptance brackets only on reachable stations (D-507); TR-033 bracket sampler fix |
| `cb067e158` | X-13's final-view expiry note made a soft check (D-466 order) |

---

## 2. Binding rules (short form — full text in CLAUDE.md)

**Human gates. Stop and ask Randy:**
- anything that costs money, publishes, deploys, or touches DNS or Cloudflare;
- pushing `main`, or making the repo public;
- editing `docs/PRD.md`, `docs/DESIGN.md` §1–4, any budget in `docs/PERFORMANCE.md`, or the rules in `docs/games/*.md`;
- downloads from the internet;
- stopping Randy's own `pnpm dev`.

Never add GitHub Actions.

**Rule 10. Every other choice:** decide by your own recommendation. Log it in `docs/DECISIONS.md`
with the options and the reason, then carry on. A design or graphics choice also needs an option
board (rule 5) with real rendered options, a golden-ratio variant, and each option's cost against
PERFORMANCE.md. Use the next free decision number in `docs/DECISIONS.md`. Open questions go to
`docs/OPEN-QUESTIONS.md`.

**Role change for this handoff.** Codex is the lead as well as the builder. `AGENTS.md` spells
out the responsibilities of the integrator on `main` and the builder in an issue worktree.

**Never loosen anything.** No threshold, tolerance, floor, control, assertion or perf budget is
ever relaxed to make a check pass. Fix the cause. Earlier layout rounds tried to loosen things:
they merged floors, turned gap checks into overlap checks, deleted DOM checks and squeezed text to
fit. All were rejected.

**A row is `done` only with all four:**
1. code paths;
2. an automated test;
3. UAT evidence whose stills you have **opened and looked at** (rule 4);
4. a slice note containing a `Review: clean` line.

`trace_check.py` refuses a newly done row without the `Review: clean` line.

**Batch UAT on main (rule 13, D-318/D-475):**
- no UAT on issue branches; `pnpm uat` refuses a worktree without `--branch-ok "<reason>"`;
- reviewed issues merge **together**, then one UAT batch runs on main;
- a non-merge code commit on main needs `integrator-fix: <reason>` in its message (the commit-msg hook in `tools/git-hooks` enforces this).

**Tests once per layer (rule 11):**
- **Builder:** tests for changed files and their importers, `tsc -b`, ESLint on changed files, and the design lint.
- **Reviewer:** at most one targeted test file.
- **Merge batch:** one full `pnpm verify` on main.

**Design rules** (DESIGN.md, binding):
- Spacing only from 5 · 8 · 13 · 21 · 34 · 55 · 89 px.
- Splits are 1.618 : 1.
- No flat backgrounds: one subtle treatment per surface.
- Motion: ease-out entrances, no overshoot, track 1:1 while held, respect `prefers-reduced-motion`.
- Tokens come from `packages/ui` only.
- **D-355, the phone is a controller:** selections happen on the TV with stick or D-pad plus ○/✕. The only phone-side choices are Rabakz answers and the Ali Bomb grid.

**Architecture:**
- The host is authoritative.
- `step(state, inputs, dt)` is pure: no DOM, timers or `Math.random`.
- No game code in `packages/platform`, `packages/netcode` or `packages/controller-kit`.
- Secrets never appear in `publicView`.
- Nothing loads during play.

**Commits:** Conventional Commits that name the requirement IDs. British English in docs and UI copy.

---

## 3. How to run things

```sh
pnpm install --offline            # new worktree; tools/agents/worktree.sh does NOT install
pnpm dev                          # host + controller + pairing server; KAKI_HOST=<LAN IP> for real phones
pnpm verify                       # full check (~25–40 min). Run once per merge batch, on a quiet machine
python3 tools/trace_check.py      # tracker vs PRD
tools/agents/worktree.sh <ID> <slug>   # issue worktree + ports
tools/agents/memcheck.sh <agent|uat|render|perf>   # run before any heavy job
```

### UAT (one at a time, on main)

Run `node tools/uat/run.mjs <slice> --phones N --timeout-min T --max-mb M --out <name>`
(`pnpm uat -- <slice> …` is the same thing). Evidence goes to `uat/evidence/<slice>/<out>/`:
`run.json` (steps, softFailures, independentFailures), `REPORT.md`, stills and frame strips. A run
ending `completed-awaiting-visual-review` passed its automated steps. **It is not done until you
have opened the stills.**

Settings for the slices still in play:

| Slice | Phones | --timeout-min | --max-mb | Extra |
|---|---|---|---|---|
| T-09 | 4 | 20 | 32 | |
| T-10-tutorial | 3 | 30 | 48 | |
| C-29d-production-chip | 3 | 60 | 32 | `--production --frames` |
| X-13-wok-kaki-versus | 8 | 50 | 64 (128 with `--frames`) | |
| T-19-wok-coverage | 8 | 90 | 192 | |
| X-11 | 8 | 25 | 64 | |
| X-12 | 8 | 20 | 32 | |

For any other slice, take the phone count and flags from the slice's own asserts in `uat/slices/<slice>.mjs`, not from old evidence.

### Perf

- `pnpm perf`: PERF-040 seeded-bot simulation. Needs a **quiet** machine (load < 8) and at least 10,000 samples.
- `pnpm perf -- <scenario> --phones 8 --build production --host-browser chrome`: the PERF-001 milestone run. It is assessed only when macOS reports every display at 59.94–60.06 Hz at the start and end. On 2026-11-26 macOS reported both online displays, LG FULL HD and S27H85x, at 60.00 Hz. The timed runs remain open (OQ-074).
- `pnpm perf -- controller`: PERF-020 cold start.

### Hard-won pitfalls

Each of these broke a run before.

**Concurrency**
- **One UAT at a time.** Two runs kill the second run's pairing server.
- No DOM tests and no verify beside a UAT: they slow the game clock and fail its ≥0.95 real-time check.
- Never merge while a verify runs.
- Before an 8-phone slice, wait until macOS memory pressure has been at level 1 for 5 minutes (`memory_pressure`).

**Running tests**
- Vitest: `VITEST_MAX_WORKERS=2`, always with an **explicit file list**. An empty `$(ls glob)` list runs the whole suite. Build the list first and refuse an empty one.
- Never pipe a test run through `| grep` before checking its exit code. Log to a file and check `exit=$?`. C-95 merged on a hidden failure this way.
- macOS here has no `timeout` command. A wrapped command exits 127 and looks like a silent pass.
- Run `tsc -b tsconfig.build.json` as well as root `tsc -b` at every merge. The root build missed errors that broke `pnpm typecheck`.

**Browser and DOM tests**
- `*.dom.test.ts` files run real Chromium. In the Codex sandbox, Chromium crashes and the crash reports flood the CPU, so run them outside the sandbox.
- **Headless Chromium draws WebGL on the CPU (SwiftShader)** unless given `--use-angle=metal`. The UAT runner already passes it (D-501). Check `hostWebglRenderer` in run.json before blaming the app for slow frames.
- In DOM tests, read Vite lib-build output with `(Array.isArray(bundle) ? bundle[0] : bundle) as {output:{type:string;code:string}[]}`.
- DOM tests write evidence only with `KAKI_WRITE_EVIDENCE=1` (and `KAKI_EVIDENCE_DIR` in restoration-outline.dom.test.ts). Console logs may be swallowed, so write JSON instead.
- Canvas stubs in `games/tabao-rush/host/*.test.ts` need `...imageReadback` (getImageData/createImageData). D-510's halo reads pixels at preparation time.

**Merging and git**
- Before deleting "added" code at merge, run `git show <merge-base>:<file> | grep` to check it isn't already on main. The T-44 close deleted D-491's rule this way.
- When DOM text or classes change, grep `apps/ games/ uat/ tools/` for consumers.
- Back up a file to `/tmp` before a trial edit. A `git checkout` once wiped uncommitted work.
- Before `git worktree remove --force`, copy untracked `uat/evidence`.

**Processes and disk**
- Kill only by an explicit, inspected PID list. `pkill -f` once matched a shared shell line and killed a queued UAT.
- Disk runs near full. Keep at least 3 GB free before a gate.
- `$TMPDIR/node-compile-cache` grows about 2 GB from worktrees. Trim files older than 6 h.
- A stale `pnpm dev` on a vanished LAN IP filled every local port (X-27 now makes dev.mjs exit).
- Blender renders run outside the Codex sandbox. They cannot pass memcheck inside it, and the 300 s render timeout keeps counting through a pause.

---

## 4. Audit — what is done

Source: `docs/TRACEABILITY.md` at `101135127`.

| Area | Done | Other |
|---|---|---|
| Ali Bomb (memory poker) | **21 / 21** | Complete |
| Platform (rooms, picker, interface) | 21 / 24 | 2 in progress, 1 UAT pending |
| Rabakz (trivia) | 24 / 33 | 8 in progress (fact-graph rows, bank screening, readability, sound), 1 UAT pending |
| Wok Kaki (co-op cooking + versus) | 17 / 38 | 13 UAT pending, 7 in progress, 1 partial |
| Controller kit | 1 / 9 | 4 UAT pending, 4 in progress |
| Networking | 1 / 7 | 4 in progress, 1 not started (HTTPS), 1 later |
| Data / privacy | 3 / 5 | 2 in progress |
| Public release | 2 / 6 | deploy rows not started (human gate) |
| Performance budgets | 4 / 12 | 6 in progress, 1 not started, 1 UAT pending |
| Quality (NFR) | 0 / 6 | all in progress (whole-project rows; close last) |
| Non-negotiables | 0 / 9 | 7 in progress, 2 not started (whole-project rows; close last) |

### What works today, end to end, in a browser

**All three games:**
- **Ali Bomb:** done.
- **Rabakz:** 2,734-question bank, teams, timing, results.
- **Wok Kaki:**
  - tutorial;
  - 8 co-op levels with level select and stars;
  - versus in 3 arenas;
  - bots filling a short-handed crew;
  - throws on arcs, fires and the extinguisher, dirty plates;
  - Blender-baked levels and cooks;
  - sound and music.

**The console:**
- QR join;
- lobby;
- picker on the TV (D-355);
- rejoin to the same seat;
- room-code chip;
- results;
- keyboard or pad as an extra controller.

**Last automated proof on main** (batch 18, at `8bdc5d8f6`, the code before the fact-graph merge):
T-10, C-29d, X-13 and T-19 all `completed-awaiting-visual-review` with no step, soft or
independent failures:
- `uat/evidence/T-10-tutorial/batch18-3p-1126/`
- `uat/evidence/C-29d-production-chip/batch18-3p-1126/`
- `uat/evidence/X-13-wok-kaki-versus/batch18-8p-1126/`
- `uat/evidence/T-19-wok-coverage/batch18-8p-1126/` (278/278 steps)

Every other browser slice passed in batches 3–16 (see the STATUS.md "Known gaps" log and
`../kaki-arcade-wt/_briefs/batch-uat-notes.md`). The 30-minute soak passed PERF-030 (soak30q).

---

## 5. Audit — what is left, in order

### P0 — paired acceptance on integrated main

The batch 18 review is complete. All 228 images from T-10, C-29d, X-13 and T-19 were inspected. R-19 and the production C-29d run subsequently exercised the merged Rabakz fact graph. The current requirement rows in `docs/TRACEABILITY.md` record which additional checks each open item still needs. [Batch 18 visual review](docs/slices/batch18-review.md)

The Timber co-op run verified saved stars after a natural shift and reload. Versus verified team tickets and trolley movement, and the tutorial verified the Satay checklist. The integrated T-07 follow-up verified both cap colours and three orders per team. T-76 served and scored kopi and rojak through the paired phone controls. See the [recipe playtest](docs/slices/T-76-recipe-controls.md). [Co-op run](uat/evidence/T-19-wok-coverage/ring-final-1127/REPORT.md) · [Team run](uat/evidence/X-13-wok-kaki-versus/ring-final-8p-1127/REPORT.md) · [Order queue screenshots](docs/slices/T-79-order-queue.md)

The 27 November R-04 solo run reached the bottom of both category groups, started the selected 30-question match, returned to the picker and retained settings across a leader reload. Its final solo Teams focus assertion failed. R-36 corrected the assertion and verified that a solo leader can read the setting and cannot enable Teams. The paired replay completed 290 steps, including the focused Teams row, rejection of the solo toggle, and navigation to Start. [Acceptance evidence](docs/slices/R-36-solo-teams.md) [Paired solo setup run](uat/evidence/R-04-setup/setup-solo-1127/REPORT.md) R-34 and R-35 passed the three-phone test of both Rabakz modes on integrated main. The report includes the exact submitted answer on the winner’s and wrong responder’s phones. [Paired reveal acceptance](docs/slices/R-35-live-reveal-selector.md)

### P1 — cosmetic list from batch 17 (D-509–D-511 entry in DECISIONS)

The 27 November source and capture review found fixes for all six reported defects. The trolley warning fits on one line, the results separator wraps with the star count, the HUD chips have distinct gaps, and “Pick your cook” stays on one line. The late watcher retains the existing bot numbers. The original obscured wheel hubs were in X-13 batch 18 strip 113. The updated shelf symbol clears the cups and wheels across the 12 stops. The subsequent 69-step team run captured the moving trolley on the Timber art. [Paired results and moving strips](uat/evidence/X-13-wok-kaki-versus/timber-versus-1127/) · [Final Timber HUD](uat/evidence/timber-kitchens-final/pasar-active-1280.png)

D-241 accepted Ali Bomb’s two-row card markers. A-19 fixed the southeast chopping blade and east-facing extinguisher occlusions. The registered poses passed checks with all eight heads at both detail levels. [Cook pose comparison](docs/slices/A-19-tool-visibility.md)

D-564 selects the filling action ring, a persistent ready checkmark and bare idle worktops. Enlarge the displayed kitchen wherever the safe area permits, preserving the floor plan. Apply this across tutorial, co-op and team play. Randy delegated remaining design choices to Codex. T-72 and T-73 track implementation and review. The X-13 Versus run named timber-8p-1127 was interrupted when Randy asked to stop the stack. Its early captures are diagnostic. The later ring-final-8p-1127 run completed the paired scenario after integration.

### P2 — performance (needs a quiet machine; some need Randy's hardware)

| Budget | State | What to do |
|---|---|---|
| PERF-040 game step ≤ 3.34 ms | Assessed pass 2026-11-26 at load 2.51 to 2.54. Each game exceeded 10,000 eight-player samples | See `uat/evidence/simulation/codex-post-merge-1126/PERF.md` |
| PERF-001 frame p95 ≤ 16.7 ms | Open. Prior diagnostics show p95 ~18.0 ms on Wok Kaki and Ali Bomb | Check the OS-reported modes at both endpoints. At 10:35 SGT on 27 November, macOS reported 60.00 Hz for both online displays, LG FULL HD at 1920×1080 and S27H85x at 1440×2560. The initial integrated runs sampled Playwright’s synthetic animation clock after menu navigation. X-48 preserves Chrome’s native frame clock for the repeat on both games. The performance runner records the display mode again at each endpoint. Profile any assessed failure (OQ-074) |
| Tutorial perf (TR-055) | Integrated tutorial-to-shift diagnostic completed with eight scripted cooks, 1,199 frames, p95 17.2 ms and max 17.7 ms | [Tutorial results](uat/evidence/tabao-rush-tutorial/integrated-recipe-1127/PERF.md). PERF-001 is assessed separately over full production matches. |
| PERF-012, PERF-020, PERF-021 | In progress | PERF-020 passes emulated (174 ms, 165 KB). Real mid-range phone needed |
| PERF-022 TV shell ≤ 1.5 MB | Batch 19 measured 948,487 B gzip with the three shipped fonts | Check the production budget on every merged build |
| PERF-002 TV-class device, PERF-011 relay | Need the TCL TV and a Cloudflare TURN account | Human gate |

### P3 — needs Randy, his devices or money (do not do these alone)

- **Real devices:**
  - K-07: real iPhone and Android, tilt and shake over HTTPS (OQ-064);
  - S-03b: the archive is restored as local branch `issue/S-03-stress-page`. Local branch `issue/S-03b-tv-readout` at `7cb08da4` adds a TV-readable result. Open the standalone build with `?tv=1` and keep it visible for 70 seconds. Photograph the result, including frame intervals and the texture estimate. The TCL run is pending.
  - S-05;
  - X-09: TV at 3 m, autoplay, pad;
  - REL-005: TCL Q65 browser.
- **Deploy:**
  - REL-001: Cloudflare under the leeseidon.com subdomain;
  - NET-006: HTTPS;
  - pairing server on the edge and a real TURN relay (C-02, OQ-030).

  All are rule 9 gates.
- **Rabakz:**
  - the first AI-written batch waits for Randy's seeded sample (D-539, `.claude/commands/rabakz-write.md`);
  - Randy completed the existing Singapore pack’s 30-question spot-check in D-316. The seeded review above applies to a new authoring batch.

#### One-phone playtest for the deferred device session

Use one phone as the controller and the TV as the host. Record the game, stage, device/browser and what happened if anything is hard to see, hear or do.

- In Wok Kaki, try Coffee break and Pasar rojak night. From your normal TV seat, identify the ingredient before pickup, match the order icon to its station, and watch the action ring while brewing or mixing. At the plating counter the phone should say when to fill the cup or mix the three chopped ingredients. Listen for preparation, readiness and service during play.
- In Ali Bomb, play one solo match and select Play again. Check that you can distinguish the card markers from your seat and hear the music change between matches. Adjust Effects and Music individually in the pause panel.
- In solo Rabakz, check question and option readability, answer feedback and sound. On the physical TV, switch away from the question tab for about eight seconds and return. Record whether the timer, reveal and scores recover.
- For phone sleep/rejoin, lock the phone during a shift, wake it, and check your cook number and input. Record the phone OS and browser. Test motion permission in the HTTPS device session. The local HTTP playtest covers the button fallback.

### P4 — open questions waiting on Randy (do not decide these)

- **Randy-owned:**
  - OQ-078 and OQ-079 were resolved in D-557 and D-558. In-game reporting is deferred beyond v1. Duplicate screening applies to new additions, with the trusted base preserved.
  - OQ-076 was resolved in D-554. A-17 is merged locally with all three fonts and their notices.
  - OQ-074: PERF-001 timer resolution, if the assessed run still fails on p95.
- **Older questions with outstanding action:** deployment (OQ-030), human tuning (OQ-032), real-device browser and motion checks (OQ-051/064), lobby text comparison (OQ-054), and the backgrounded-TV playtest (OQ-073). See each decision in `docs/OPEN-QUESTIONS.md` for its current scope.

  Rule 10 lets you close any that are not Randy-owned by your own recommendation, logged. Leave product rules and anything in PRD, DESIGN §1–4 or games/*.md to Randy.

### Last — whole-project rows

NN-1 to NN-9 and NFR-* close only when everything above is done. NN-3 (no lag) depends on
PERF-001, PERF-002 and PERF-010/011. Randy approved the updated NN-9 in D-551.

---

## 6. Where to look

| Need | File |
|---|---|
| Requirement → status → code → tests → evidence | `docs/TRACEABILITY.md` |
| What works, perf numbers, known gaps (long log) | `docs/STATUS.md` |
| Every decision (append only) | `docs/DECISIONS.md` |
| Recent decisions to know | D-486 (restored-ink check), D-501 (Metal WebGL in UAT), D-507 (versus brackets: own kitchen + centre), D-508 (D-480 station choice), D-509 (versus pop-up = chip delta), D-510 (halo = round dilation of in-band ink, radius `space[8]/2`, built at preparation in `games/tabao-rush/host/restore-halo.ts`), D-511 (route layout preference order; main's pinned layouts in `games/tabao-rush/host/route-main.fixture.json`), D-525–D-549 (fact graph), D-550 (merge) |
| Design boards for D-510 / D-511 | Artifact boards linked in those DECISIONS entries |
| Slice notes with review results | `docs/slices/` |
| Batch run log and per-slice watch-list | `../kaki-arcade-wt/_briefs/batch-uat-notes.md`, `batch-triage.md` |
| Old Codex briefs (style reference) | `../kaki-arcade-wt/_briefs/*.md` |
| Backlog issues per track | `docs/backlog/*.md` |
| UAT slice scripts | `uat/slices/*.mjs` (69 slices); runner `tools/uat/run.mjs` |
| Game rules (Randy-owned) | `docs/games/tabao-rush.md` (Wok Kaki), `peek-poker.md` (Ali Bomb), `rabakz.md` |

**Definition of v1 finished:** every MUST row in TRACEABILITY is `done` (or `later` by Randy's
decision), `pnpm verify` and `trace_check` pass on main, PERF-001 and PERF-040 pass under their
stated conditions, and every game is playable end to end with the finished Blender art.

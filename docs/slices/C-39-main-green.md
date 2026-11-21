# C-39 — main non-DOM suite green

## Goal and scope

Repair the eight failures reported at main `25859591`, preserving assertions and current decisions. Requirements: PLAT-002/003/004/006/007/009/010/025, DATA-002, CTRL-009, TR-053/054. No runtime feature changes, shared trackers, dependencies, thresholds, browser UAT or commits. The explicit round-1 brief replaces full verify with the checks below.

## Failure attribution

History was inspected only with `git log`, `git blame` and `git show`; relevant patches are in `uat/evidence/C-39-main-green/*-history.log`.

| Test | Cause commit | Code or test | Decision |
| --- | --- | --- | --- |
| host-settings: connected current leader | `85a708646` (C-34 round 1) broadcasts settings display to all connected phones, including replay on room updates | Test: expect both display messages; retain the full private-storage-field prohibition on every message and the music/effects prohibition outside the explicitly checked display envelope | D-348/D-352: every phone displays the controller, only leader drives settings |
| local-player: leader selector arrows/Enter/Esc | `b36ef1727` (T-13 review 3) gates selector aliases on `localLeader`; fixture omitted it | Test fixture: explicitly identify the local seat as leader; retain all three mapping assertions | D-354: leader-specific selector; non-leader controls must stay inactive |
| phone-integration: room-not-found | `9c9036a0` (C-34 review 2) adds current `leaderName` to room views | Test: compare all previous stable fields, then explicitly assert every surviving phone names the new leader | D-352: show who chooses after leader transfer |
| phone-integration: room-expired | `9c9036a0` | Test: same correction | D-352 |
| phone-integration: not-allowed | `9c9036a0` | Test: same correction | D-352 |
| team-polish: headed halves/name fitting/pressed Teams | `b4f77724` (C-35 review 3) changes movement's accessible label to “Move to the next team with room.” | Test: update both exact label expectations. Preserve every browser assertion in `team-polish.dom.test.ts`; leave grapheme fitting in the original non-DOM file | D-349/D-350/D-353: multiple teams and automatic team count; movement can no longer promise a fixed opposite colour |
| generated: exact specimen | `c80ec07a` expands TEAM_NAMES to four without regenerating; `b4f77724` also adds paired ink to the renderer without regenerating | Generated artifact: run `node packages/ui/scripts/build.mjs`; no hand edits. Only specimen content differs; tokens.css remains identical | D-350/D-360: four team colours and paired ink |
| bots: human team inherited | `b5a63aef` (T-14a) gives `teams: true` versus semantics and rejects a one-sided human roster | Test: exercise the existing co-op fill with the human's team metadata, retaining the inheritance assertion and adding an exact eight-participant assertion | D-347: versus bots deferred to T-14c; human needed per team |

The phone failures are **test expectations, not environment or runtime code defects**. Despite “live signalling” in the title, all three use `SignalRoom` and `PeerHub` in memory, a fake clock, fake sockets and fake fetch. They neither bind ports nor contact the local pairing server. The failure is the deep comparison after leader grace expires: `roomLeaderName` correctly changes from Player 1 to Player 1 2. The existing leader-transfer assertion remains and a separate exact name assertion now covers all seven surviving phones.

The team test is browser-based despite its original filename. Its initial requested file run attempted Chromium before this was identified; the sandbox rejected Chromium's Mach bootstrap registration (`Permission denied (1100)`). No page ran. The complete browser test is now correctly classified by the repo's `.dom.test.ts` convention, so the requested exclusion works. Its updated browser assertions are **not browser-validated in this round**, per the brief.

## Decision quotations

- D-348: “on every screen where the choice is made on the TV … every phone shows a menu controller”. D-352: “only the leader's phone drives the TV focus and choices; other phones still show the menu controller … but dimmed with \"<leader> chooses\"”. Display values are necessary for that view; raw host preferences and measurement metadata remain prohibited.
- D-354: “The leader's phone uses a new game-neutral compact placement for a stick plus two face buttons with a header heading”. The production keyboard state supplies `localLeader`; the stale fixture did not.
- D-353: “The number of teams follows D-349 automatically: two teams for 2–4 players, then pairs (5–6 players → 3, 7–8 → 4), capped by the game's `maxTeams`; players still move between teams as before.” The updated label describes the actual host's next-team-with-room search.
- D-350: “Team colours: Red `--ka-team-red`, Blue `--ka-team-blue`, Gold `--ka-seat-3`, Green `--ka-seat-4`”. D-360: “All marks are bold, at least 21 px, in the team's paired ink”. The generator consumes the expanded typed team themes.
- D-347: “Bots in versus (TR-053) follow in **T-14c** after T-12b merges … until then versus needs at least one person per team.” The inheritance test is about co-op simulation participants, not a one-sided versus round.

## Checks and evidence

Every test/check invocation exports `KAKI_PORT_WEB=5200 KAKI_PORT_SIGNAL=5201 KAKI_PORT_UAT=5202 VITEST_MAX_WORKERS=2 PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`. Logs are under `uat/evidence/C-39-main-green/`.

Final per-file runs: host-settings 5, local-player 11, phone-integration 3, team-polish 1, generated 12, bots 60 (all passed); the single combined run finished with **142 passed / 2 failed files; 2096 passed / 3 failed / 1 skipped tests (2100 total)** in 81.42 s. TypeScript build, changed-file ESLint with zero warnings, and design lint pass (702 files scanned).

## Close-out

All eight reported failures have targeted passing coverage (the team browser assertions are retained for the DOM layer, not executed successfully). The combined suite is **not green** because it exposed three additional failures:

- `apps/web/src/layout-fixtures.test.ts`: two misclassified browser tests fail at Chromium launch with sandbox Mach bootstrap permission denial. This is an environment/test-classification issue, not a card-layout verdict. Left untouched outside the eight-failure repair.
- `apps/web/atlas-assets.test.ts`: the real-manifest publication test fails with ENOENT for `assets/dist/manifest.json`. The entire `assets/dist/` directory is absent in this worktree. This is a missing generated-asset environment prerequisite, not evidence that publication code is wrong. No generated assets or thresholds were changed.

The required combined command was run exactly once; no broader suite or browser retry was run. TypeScript, ESLint and design lint passed. No commits, push, merge or repository settings changes.

## Requests

Integrator: review the retained browser test during the separately scheduled DOM layer; no browser pass is claimed here. Classify the two layout-fixtures browser tests in that layer, and provide the generated assets before the next combined run. Shared tracker updates remain integrator-owned.

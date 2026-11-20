# C-32 — Game display names

## Goal and acceptance

PLAT-001; D-316: players see Wok Kaki and Ali Bomb throughout the existing surfaces. Kaki Arcade and Rabakz remain unchanged. Internal ids, package names, paths, CSS prefixes, asset references and code identifiers stay unchanged.

## Changes

In 58 existing files, only the two spaced display names were replaced in the following files (including test descriptions, comments, diagnostics and board-template labels). Package JSON edits affect description only. No image assets were regenerated.

- `apps/web/src/game-final-hint.test.ts`
- `apps/web/src/host-keyboard.test.ts`
- `apps/web/src/kit-label-performance.dom.test.ts`
- `apps/web/src/landing-route.tsx`
- `apps/web/src/layout-fixtures.test.ts`
- `apps/web/src/local-seat.dom.test.ts`
- `apps/web/src/phone.test.ts`
- `apps/web/src/picker-announcement.test.ts`
- `apps/web/src/picker-host.test.ts`
- `apps/web/src/poker-results.dom.test.ts`
- `apps/web/src/tabao-renderer.fixture.ts`
- `apps/web/src/team-setup.test.ts`
- `assets/src/images/shell/options.html`
- `games/peek-poker/dev/index.html`
- `games/peek-poker/host/results.ts`
- `games/peek-poker/package.json`
- `games/peek-poker/src/reconnect.test.ts`
- `games/peek-poker/src/rules/game.test.ts`
- `games/peek-poker/src/rules/harness.test.ts`
- `games/peek-poker/src/rules/meta.ts`
- `games/peek-poker/src/rules/views.test.ts`
- `games/peek-poker/src/session.test.ts`
- `games/tabao-rush/dev/index.html`
- `games/tabao-rush/host/assets.ts`
- `games/tabao-rush/host/screen.ts`
- `games/tabao-rush/host/station-cue.ts`
- `games/tabao-rush/package.json`
- `games/tabao-rush/src/harness.test.ts`
- `games/tabao-rush/src/rules/meta.ts`
- `games/tabao-rush/src/rules/movement.test.ts`
- `games/tabao-rush/src/session.test.ts`
- `packages/platform/src/game/benchmark.test.ts`
- `packages/platform/src/game/layout.test.ts`
- `packages/platform/src/game/layout.ts`
- `packages/platform/src/game/lone-option.test.ts`
- `packages/ui/specimen.html`
- `packages/ui/src/buttons.ts`
- `packages/ui/src/specimen.ts`
- `tools/blender/vision_scenes.py`
- `tools/blender/vision_template.html`
- `tools/boards/board1_template.html`
- `tools/boards/board2_template.html`
- `tools/boards/board2b_template.html`
- `tools/boards/board3_template.html`
- `tools/boards/board4_template.html`
- `tools/boards/board_cards_template.html`
- `tools/perf/README.md`
- `tools/perf/cli.ts`
- `uat/perf/peek-poker-console.mjs`
- `uat/slices/C-09-game-picker.mjs`
- `uat/slices/C-16b-private-panel.mjs`
- `uat/slices/C-17-late-join.mjs`
- `uat/slices/C-27-local-seat.mjs`
- `uat/slices/K-10-selected-card.mjs`
- `uat/slices/P-03-phone-pick.mjs`
- `uat/slices/P-07-full-match.mjs`
- `uat/slices/T-09-cook-picker.mjs`
- `uat/slices/X-05-browser-matrix.mjs`

- `docs/slices/C-32-game-names.md` (this note).
- `uat/evidence/C-32-game-names/`: command logs for the five requested checks and report.

## Remaining old names outside the excluded historical directories

- `packages/ui/src/themes.ts:217`: Peek Poker in a non-visible card-token comment. This file is a hashed card-render input; renaming the comment invalidates the existing render stamp. Preserved after the full test run detected the mismatch; all rendered specimen labels are updated.

- `assets/src/images/shell/prompts.json:14,19`: Tabao Rush in the image-generation instructions for tile options A/B. These are image-shaping prompt text, not captions; preserved as requested.
- `assets/src/images/shell/prompts.json:24,29`: Peek Poker in the image-generation instructions for tile options A/B. Same reason. No captions exist in this file; no changes made.
- `docs/HANDOFF.md:65,167,192,263`: historical planning context, explicitly marked historical at the top; includes Randy's quoted words. Line 192 contains both names.
- `docs/PRD.md:24,26`: explicit former-name annotations recording D-316; protected PRD.
- `docs/games/peek-poker.md:3` and `docs/games/tabao-rush.md:3`: explicit former-name annotations recording D-316; protected game specs.

The user-excluded records under docs/slices, docs/DECISIONS.md, CHANGELOG.md, docs/design-gate, docs/OPEN-QUESTIONS.md, docs/backlog and uat/evidence are preserved.

## Fit and integrator UAT

Both replacement names have eight characters. No inspected layout test asserts a ten-character game name or a fixed width calculated from either old name. The picker measures rendered text and selects an 89 px or 55 px token. `uat/slices/C-09-game-picker.mjs` asserts the real and demo headings share typography at the same name/viewport and that headings fit at the existing minimum; its name expectations are updated, with geometry thresholds unchanged. Character count alone does not establish rendered width; visual confirmation remains with the integrator under the no-browser instruction.

DOM tests touched (not run):

- `apps/web/src/kit-label-performance.dom.test.ts` (description only).
- `apps/web/src/local-seat.dom.test.ts` (phone-required message).
- `apps/web/src/poker-results.dom.test.ts` (final-results label).
- `apps/web/src/layout-fixtures.test.ts` (browser-backed despite filename; description only; excluded as requested).

Integrator script: open landing, host picker/start, phone picker/announcements, Wok Kaki canvas accessibility label and Ali Bomb final scores; check new names and fit at existing phone/TV viewports. Run the touched DOM tests and existing C-09 layout UAT. No browsers were launched by this slice.

## Close-out

Implementation complete for the requested name replacement. Sequential checks use VITEST_MAX_WORKERS=2 and a 900-second process-group timeout. Results and exact commands are in `uat/evidence/C-32-game-names/REPORT.md` and adjacent logs. No installs, commits, trackers, requirements, contracts or lockfile changes.

## Check totals

Full Vitest: 269 files passed, 1 failed; 4,415 tests passed, 1 failed, 1 skipped. The failure was a card-render stamp invalidated by a comment rename; restoring that non-visible comment resolved it. Focused asset-pipeline rerun: 1 file / 7 tests passed. Full suite not repeated after that restoration. TypeScript passed; ESLint passed on 43 files; design lint passed on 586 scanned files; node syntax passed on 10 files. No timeouts.

## Requests

Integrator to run browser/DOM verification and review before merge. No additional implementation requests.

## Integrator, after review 1

- Reverted the design-gate board templates (`tools/boards/*_template.html`), `tools/blender/vision_template.html`, `tools/blender/vision_scenes.py` and `assets/src/images/shell/options.html` to the old names: D-316 keeps the boards Randy chose from as they were, and no player sees them.
- C-09's picker UAT (c32-round1, c32-round2) stops at the header alignment check, which the rename did not cause (review 1, item 2); it moves to C-31. The picker tiles, phone picker and announcements show Wok Kaki and Ali Bomb (stills 01 to 06). The start screen heading, "Starting Ali Bomb", the load-failure line, Ali Bomb's results label and the landing line are captured by C-31's C-09 and C-16 runs; PLAT-001's row records that.

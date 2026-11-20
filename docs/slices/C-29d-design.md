# C-29d — production room code and waiting panel

PLAT-034, PLAT-035; D-298, D-301, D-315. Randy chose **w: first free corner** and **c: golden ratio**.

The TV now mounts the room-code chip in production during play. It measures settled screen content once per screen, viewport change or mounted renderer readiness, tries top-right, bottom-right, bottom-left, then top-left, and exhausts the full code/address footprint before trying the compact code-only footprint. Raster Tabao content reserves the complete floor and HUD; DOM measurements also include the new tutorial rail and ring. Corner changes crossfade with the shared ease-in-out token, with no animation under reduced motion; stalled animation timelines still remove the outgoing snapshot.

The waiting panel uses code : controls = 1.618 : 1, vertically centred content, token spacing and the chosen divider. The DEV selector, x/y/z, a/b and choice-capture tooling are removed. The existing game renderer and tutorial fixtures remain because they serve other slices.

Round-3 options6 bounds are preserved in `apps/web/src/room-code-bounds.fixture.ts`: ten screen/viewport cases across Tabao play, Peek Poker memorise/pick and Rabakz question/reveal at 1920×1080 and 1280×720. The production placement test requires a free footprint and no play-area/HUD intersections for every recorded case. These are recorded geometry checks, not new visual evidence for the merged tutorial or additional game phases.

## Close-out

All five merge conflicts resolved. Tabao rules are byte-for-byte main's version. The renderer retains the chip measurement event and main's tutorial/texture cleanup. The rejoin script retains main's leader Continue and reveal wait. No commit, browser, UAT or performance run was made by this agent.

Checks ran one at a time with `VITEST_MAX_WORKERS=2`, all under the 15-minute cap:

- Vitest: apps/web, packages/platform and all three merged/touched games; excluded `**/*.dom.test.ts`, `**/layout-fixtures*`, `**/team-polish*`. 194 files passed; 2,725 tests passed, 1 skipped (459.14 seconds).
- `pnpm exec tsc -b tsconfig.build.json`: passed, including a final incremental check after lint fixes.
- ESLint: 132 changed source files, zero errors/warnings after fixing redundant optional checks and normalising recorded floating-point bounds outward.
- `pnpm lint:design`: passed, 595 files scanned.
- Focused check after conservative bounds normalisation: 2 chip test files, 6 tests passed.

`git diff --check` passed. Conflict markers are removed from all five files, but Git still lists them as unmerged because the sandbox prevented staging. No fresh browser or performance evidence was generated.

## Requests

Integrator: run `apps/web/src/room-code.dom.test.ts`, `apps/web/src/rejoin-panel.dom.test.ts`, and `apps/web/src/pause-panel.dom.test.ts`; then `pnpm uat -- C-29-rejoin-seat --phones 3` with KAKI_PORT_WEB=5105, KAKI_PORT_SIGNAL=5106, KAKI_PORT_UAT=5107. Capture production chip placement across all game phases, including the merged Tabao tutorial, both TV sizes, corner changes and reduced motion. Inspect screenshots before accepting visual fit. No new UAT evidence exists yet. Staging was attempted but the sandbox denied creation of the shared Git directory index.lock; the integrator must stage the resolved files and production additions/deletions before committing the merge.

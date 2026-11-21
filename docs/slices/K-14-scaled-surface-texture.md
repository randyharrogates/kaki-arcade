# K-14 — Scaled controller surface texture

Requirement: CTRL-002. DESIGN §2: one treatment per surface. D-384 follow-up.

## Cause and fix

`packages/ui/src/themes.ts` defines the theme treatments; `packages/ui/src/css.ts`
exports their image and pitch as `--ka-bg-treatment` and
`--ka-bg-treatment-size`. `packages/controller-kit/src/shell.css` paints them on
`.ka-controller-shell`, the unscaled full phone surface behind the play area.
`apps/web/src/phone.css` sizes that shell but does not add the duplicate texture.
`layout.css` only positions `.ka-layout-surface`; the extra paint was inline:
`layout-renderer.ts`'s `refreshSurface` copied the shell's computed background,
size and origin onto that child to cover outgoing layouts during crossfades.
The child sits inside the transformed `.ka-layout-engine`. Its copied texture
therefore shrank with the layout, producing a second pitch over a smaller band.

For a fit scale below one, the renderer now clears the copied surface style and
uses the existing unscaled shell paint. Private-panel crossfade covers also skip
copying the shell texture while scaled. The refresh effect follows fit-scale
changes, clearing stale paint on shrink and restoring the existing opaque
crossfade surface when returning to full scale. Separate card and control
surface treatments are unchanged. `layout-fit.ts`, fit offsets, transform origin,
part placement and control dimensions are unchanged.

## Checks

Run sequentially, with `VITEST_MAX_WORKERS=2` and
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`:

- `pnpm exec vitest run packages/controller-kit/src/layout-renderer.test.ts` —
  passed, 41 tests. Added a non-DOM mocked-hook regression using the K-04 `every`
  fixture at 667 × 375 / 667 × 307 play area. It checks copied paint is removed,
  the shell is not sampled while scaled, the top-left fit transform remains,
  paint returns at full scale, and CSS keeps texture ownership on the shell.
- `pnpm exec tsc -b` — passed.
- `pnpm exec eslint packages/controller-kit/src/layout-renderer.ts packages/controller-kit/src/layout-renderer.test.ts --max-warnings 0`
  — passed after replacing a test non-null assertion with an explicit fixture guard.
- `pnpm lint:design` — passed, 732 files scanned.

No browser/DOM suites, UAT, performance runs, installs, network or git commands
were run. No screenshots were generated under this round's restrictions.

## Close-out

Implemented the scaled-layout duplicate-paint fix and targeted regression.
Full-scale opaque transition behaviour remains covered by the existing renderer
tests. Only the renderer, its unit test and this slice note were edited.

## Requests

Claude to visually review the 667 × 375 `every` fixture and another height-limited
layout, including transitions and resize between scaled and full-scale layouts.
Record integration evidence and shared-tracker updates in the lead workflow.

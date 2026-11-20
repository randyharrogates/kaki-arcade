# T-10b — Tutorial polish

TR-055; T-10 review follow-up, D-311. Branch: `issue/T-10b-tutorial-polish`.

The target uses a tokenised gold core with a 3 px ink edge. Counter contrast is
checked using the core and floor contrast using the edge. A single rounded
rectangle surrounds all three chop boards, without horizontal outset; single
targets retain horizontal clearance and use straight sides to avoid the crate
label. The existing arc and single arrival pulse remain.

Every step row reserves the same border and padding. The leader hint uses 34 px;
the tutorial duration label remains 21 px. An unrun browser test covers both hint
strings, all steps and row alignment at 1280 × 720 and 1920 × 1080.

The unchanged card-token block now lives in `packages/ui/src/card-tokens.ts`,
re-exported by `themes.ts`. The Python reader and cards job input use that file.
The Python test pins all eight pre-extraction palette values.

## Close-out

Validation: scoped Vitest finished with 503 passed and three conformance timeout
failures (`conformance`, `cook-picker-conformance`, `tutorial-conformance`).
The 600-second subprocess deadline was configured, but the run reported 874.82 s;
the limit did not hold. The focused tutorial/contrast/generated-token rerun passed
all 21 tests. Python `test_card_tokens` passed (one test). Build-config TypeScript,
ESLint on changed TypeScript files and design lint passed; `git diff --check` passed.
The final TypeScript rerun after test lint fixes also passed. No browser, UAT,
performance or Blender run was made, and no visual or card-pixel acceptance is
claimed. No commit was made, as requested for this round.

## Requests

Integrator: run `games/tabao-rush/host/tutorial.dom.test.ts`,
`apps/web/src/tabao-tutorial.dom.test.ts` and
`games/tabao-rush/host/text.dom.test.ts`. Review rendered crate and Chop label
clearance, the grouped ring through its arc and pulse, and both hints at both
TV sizes. Re-render cards and compare pixels; palette regression alone does
not prove rendered pixel identity. The cards stamp is intentionally left for
that render. Update shared trackers through the integration workflow.

# T-36 round 5 reproduction (TR-021, TR-036)

No product change. Run from repository root. Python uses the existing Pillow tooling;
no dependencies were added. The experiment invokes `masks.py` before its sweep.

```
VITEST_MAX_WORKERS=2 pnpm exec vitest run games/tabao-rush/host/target-highlight-constraints.test.ts games/tabao-rush/host/target-highlight.test.ts
python3 -I uat/evidence/T-36/board5/build_board.py
pnpm exec tsc -b
pnpm exec tsc -b tsconfig.build.json
pnpm exec eslint games/tabao-rush/host/target-highlight-constraints.test.ts --max-warnings 0
pnpm lint:design
```

Authoritative output is in `*-final.log`; `checks.txt` records exit codes. Earlier
interrupted/failed development attempts are retained. `constraints.json` records the
entire case table, and board5/geometry.json records composition depths and costs.

C1/C2/C4 retain round 4's conservative geometry model. New plaque pixels are between
the opaque plaque fill and its text; the existing opaque fill already hides cooks
below its depth. C3's enclosed-outline proxy is retained for outline options; a V2
fill uses connected filled-panel semantics (the shared union is a solid rectangle).
C3 rejects V3's disconnected union on labelled tiles under its original single-outline definition.
V1/V1-phi/V2 without plaques have no pixels; C3/C4 flag them. V3 retains P on unlabelled tiles. A fallback variant uses P only
when no plaque exists. C5 may vacuously pass an unlabelled tile because its word has
zero ink; C4 still requires an indicator.

C5 compares each seat segment's visible area against min(visible own word ink, 30 px²),
using kitchenFit's actual scale at 1920 for both sides. It samples every existing
legal standing position, including beside/north positions, and applies depth before
alpha occlusion. Fully hidden word => zero required area. Glyphs occlude the frame/fill.
The alpha mask is a conservative union over every cook body/head atlas pose and all
item-atlas sprites fitted to 89×89 at the hands, alpha >=128. It is not an exhaustive
multi-cook, arbitrary flight or resting-item-state sweep. Word masks use the Mac's
system regular SFNS font, matching the renderer's available system-ui fallback family;
Pillow rasterisation/fitting is a reference, not GPU Canvas proof. Other systems fall
back to the bundled DM Sans Bold reference. Twist words are reference labels; stock
and dynamic trolley states are not exhaustively enumerated. Continuous positions,
antialiasing and runtime TV legibility remain integrator checks. A zero count is not
full visual acceptance.

Board5 has 36 labelled composites (four options × three layouts × 1/2/8 seats), plus
nine unlabelled fallback composites, matching board4's 45-cell layout inventory. Every
cell has a native PNG and exact nearest-neighbour 2× detail crop. It reuses real still
and atlas pixels, camera registration and staged geometry from board4, without changing
board4. It is an offline depth-sorted proposal board, not a new runtime capture.

The aggregate 14-option test hit its original 120-second test timeout. The final suite
uses one test per option, retaining 120 seconds per test, with a final aggregate check
and C5 threshold checks; old C1-C4 results are asserted against round4.

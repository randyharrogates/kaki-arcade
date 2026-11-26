# T-58 Timber station symbols and reach hints

TR-032, TR-036, TR-041, TR-042 · D-561

## Close-out

The production first-shift kitchen shows its baked rice, chicken and cucumber bins and live dish stock. The chopping blocks, cooker, plating station and serving station use the same symbol painter as the new tickets. The sink and bin carry utility symbols. Static word plaques and their highlight restoration are removed for this level. If the kitchen bake or its station anchors are unavailable, the generated first shift draws the preloaded raw ingredient at each bin. A missing raw frame falls back to the ingredient name. The existing target frames, cook seat markers and action feedback retain their geometry. The canvas accessibility description names the stations.

The tutorial and first shift show a word beside a station when a cook’s simulation target reaches it. Turning away in place removes the hint. Cooks sharing a tile share a hint. Later kitchens use the TV setup toggle **Hints in later shifts**, off by default. The game carries the choice through level selection and the tutorial reset. Hint lettering and textures are prepared before Ready.

[Idle](../../uat/evidence/T-58-station-hints/idle.png) and [facing the chopping block](../../uat/evidence/T-58-station-hints/facing-chop.png) are 1920 × 1080 Chromium captures of the production renderer and first-shift bake. Both were opened and compared with the [selected service board](../../design-gate/wok-kaki-kitchen-preview/B-service.png). The hint sits beside the cook’s shoulder and the seat numeral remains visible. These station captures retain the ticket HUD from the branch base.

The focused browser test checks first-shift symbols and accessibility text, tutorial hints, both later-shift settings and changing facing at the same position without an asset request. Renderer, target geometry, text, route, level selection, reconnect and tutorial unit checks passed, along with TypeScript, changed-file ESLint and design lint.

## Requests

The integrator owns independent review, combined ticket/station evidence at both TV sizes, the T-17/T-19 paired-phone checks, batch verify and main UAT. T-60 owns shell navigation and restoring the preference from older room snapshots.

Review: clean at `9409577d6`. Integrated locally with the combined first-shift browser checks.

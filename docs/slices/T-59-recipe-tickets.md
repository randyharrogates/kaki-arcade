# T-59 · Timber first-shift recipe tickets

TR-032 · D-561

## Close-out

The first chicken-rice shift uses a 440 × 178 order ticket. Its 34 px dish name
and real order number sit above the patience bar. The written route uses bold
21 px steps and three arrows on one row. The recipe supplies the order and
ingredients. The grouped chop tile reads “Chop chicken & cucumber”. The
rice cooker, cleaver and plate use the preloaded step atlas. Serve uses the
cloche shared with T-58. Every step has the same neutral treatment throughout
an order. The live patience bar and warning retain their own urgency cues.

The first shift prepares its one reachable recipe once. The card pool and route
raster together use 4,213,440 fewer decoded RGBA bytes than the prior layout.
Patience changes reuse the route texture. Other shifts and versus retain the
existing seven-recipe layout and 34 px route lettering.

The accepted [Timber service board](../../design-gate/wok-kaki-kitchen-preview/B-service.png)
and the old T-19 batch 18 service still 103 were opened. The new fixture mounts
the production WebGL screen with a first-shift public view and four seeded
test orders. Both captures show three distinct order numbers, the overflow
badge, a critical warning and the score. The [1920 × 1080 capture](../../uat/evidence/T-59-recipe-tickets/timber-tickets-1920.png)
and [1280 × 720 capture](../../uat/evidence/T-59-recipe-tickets/timber-tickets-1280.png)
were opened. The route words and tile symbols fit at both sizes. Station
labels in these captures predate the T-58 signage merge.

63 targeted Node checks passed across the host screen, card layout and
route painter. Three Chromium checks passed across the Timber screen
and existing card typography, including both fallback and bundled fonts.
TypeScript, changed-file ESLint, design lint and the whitespace check passed.

## Requests

The integrator records Randy’s 21 px exception for first-shift ticket
instructions. Inspect the merged first shift with T-58 station symbols, actual
orders and the TV room code during main-batch UAT. Physical reading distance
remains unverified. The approved board’s step-completion styling would require
authoritative progress for each individual order.

Review: clean at `84556c8a`. Integrated locally with the combined first-shift browser checks.

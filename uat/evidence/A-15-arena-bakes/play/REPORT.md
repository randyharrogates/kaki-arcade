# A-15 arena bakes under the versus HUD — play phase (2026-11-21, integrator)

Captured by `games/tabao-rush/host/arena-bakes.dom.test.ts` with `KAKI_EVIDENCE_DIR` set, at 1920 × 1080, full and half detail, after the round-4 re-render (`f29c461a`, all render jobs fresh, PERF-023/024 pass). Looked at by the integrator:

- **Arena 1:** mirrored kitchens with red and blue trim, the green centre strip. The gold-order plaque is a gold band in the visible gap between the "Plates" and "Gold order" labels (review 1 must-fix 1). The pantry shelf reads between the labels.
- **Arena 2:** four "Throw across" tiles; each counter shows between its labels at both details. Half detail is softer, as expected.
- **Arena 3:** sabo hatches have the steel and ink accent, not red. They sit at columns 6 and 8, beside the centre counter; accepted as built (D-365).
- **All arenas:** no fixture text, the HUD is clear of the kitchen, the floor uses one terrazzo treatment, and the area outside the kitchen is clean.

Not shown here: the cooks moving and the timer counting down. Those are covered by the D-318 batch UAT.

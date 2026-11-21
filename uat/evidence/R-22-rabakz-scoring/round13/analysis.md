# Round 13 root cause (CTRL-002, RZ-003, RZ-005)

Read-only filesystem comparison with main; no git used. The regression originates in
`phone-placement.ts` changing `optionLabelsFit` from a fixed two-column check to
`optionColumns`. The adaptive helper accepts one column when two-column labels overflow.
For ten W glyphs with a face, the compact step needs 235 px per cell
(189 px label + 12 px inset + 34 px face/gap). At 506 px with 13 px margins,
the two-column width is 233.5 px at gap 13, then 236 px at gap 8. At 502 px,
it is 234 px at gap 8 and 235.5 px at gap 5. At 490 px even gap 5 gives
229.5 px and the label must still report overflow. The 520 px case already fits
at gap 13 (240.5 px per cell).

The adaptive one-column check hid this pressure before the gap ladder could run.
The landscape-only 5 px private-strip candidate, 34 px strip, and viewport face
floor beside the timer are not reached by the failing `placeLayout` fixture.

Fix: landscape gap pressure checks the original two-column grid; portrait keeps
adaptive rows. Packing, renderer column selection, private strips, timer reservation,
and face floors are unchanged. No test or snapshot is modified. All existing placement
snapshots pass; there is no conflicting R-22 snapshot case to report.

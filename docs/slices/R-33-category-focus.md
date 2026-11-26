# R-33 — Keep the focused TV category inside the list

Requirements RZ-010, RZ-011, PLAT-025.

## Close-out

R-04 stopped on the fifth downward move in the World tab at 1920 × 1080.
The failure still shows Geography's focus border meeting the list's lower
edge. The panel and all painted rows cleared the roster. The scroll handler
used integer offset and client dimensions to position the focused border, but
the TV's scroll viewport can have a fractional height. A height of 199.75 CSS
pixels, for example, reports a clientHeight of 200.

The category list measures its rendered bounds and those of the focused row,
converts only the overhang into the TV's unscaled coordinates, and rounds the
scroll distance outward. A trailing margin gives the last row enough room to
clear the viewport edge. The UAT scroll and containment assertions are unchanged.

The browser regression traverses both tabs in both directions at 720p, 1080p
and 4K with all eight seats. A fourth pass at 1080p enforces a fractional
scrollport height. It checks the full focused row within the list and panel,
and the painted rows against all seats.

Node tests: game-setup and tv-selection, 50 passed. Changed-file ESLint and
design lint passed. Both TypeScript builds passed. The existing failure evidence is under
`uat/evidence/R-04-setup/timber-settings-1127/`.

## Requests

Run `apps/web/src/game-setup.dom.test.ts` in the serialized browser window.
Rerun R-04 in the main UAT batch and inspect the category captures.

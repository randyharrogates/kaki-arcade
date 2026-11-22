# C-94 — Compact header instruction priority

## Goal and requirements

Preserve the complete selection instruction before nickname ink on compact
portrait remotes (CTRL-001, CTRL-002, TR-064; D-433 and D-434). Preserve
PLAT-022 and CTRL-005 results, scoreboard and menu containment.

## Cause and implementation

The app's D-394 header gives player and heading equal `1fr` shares. At
390×844 the reported heading received 111 px against 120 px of text, while
Player 8 still fitted. The kit supplies the seat, nickname ellipsis and full
nickname title; its portrait rules do not control the app's track widths.
No kit CSS change is necessary.

Only selection remotes in portrait at widths up to 667 px now use a flexible
player track followed by `minmax(0, max-content)` for the heading. The player
minimum reserves the 34 px seat, 8 px gap and 21 px of nickname ink. The
instruction takes its intrinsic width before the nickname receives remaining
space; when space falls below those minima the heading can still ellipsise.
The connection and action tracks remain intrinsic, and their sizes and gaps
are unchanged. Landscape and other header templates retain their rules.
All added dimensions use existing φ spacing tokens.

The D-394 fixture guard now finds its own `/* C-58 / D-394:` marker, asserts
that the marker exists, then reads from it. Every original assertion remains.
A repository search for `slice(-` in tests found no other fixed-tail reads of
phone.css; the other matches slice event, socket or image arrays.

## Acceptance and integrator tests

Run `apps/web/src/phone-leader-header-fit.dom.test.ts`, test named
“PLAT-022 CTRL-001 CTRL-002 CTRL-005 TR-064 C-94 cook-long Cloud Noodle priority,
cook-picker, selection, scoreboard and results headers contain every part”.
The cook-long fixture uses Cloud Noodle for both audiences. At 390×844 it
requires heading scrollWidth <= clientWidth, nickname overflow with computed
hidden/ellipsis, and the full nickname title. All previous containment,
pairwise overlap, status title and action target assertions remain.

Also run `games/tabao-rush/host/cook-picker.dom.test.ts` to confirm the original
Songkok full-copy assertion at 390×844, 667×375 and 844×390, plus relevant
C-91/C-92 results/menu DOM coverage. Inspect screenshots at those sizes and
375×667 / 360×780; the narrowest sizes may ellipsise the instruction last.
Set KAKI_EVIDENCE_DIR to uat/evidence/C-94-header-priority for browser evidence.

## Validation

- Targeted non-DOM files header-status.test.ts and header-fit.test.ts: 22 pass.
- `tsc -b tsconfig.build.json` and `tsc -b tsconfig.json`: pass.
- ESLint on the three changed TypeScript files: pass after removing a
  redundant viewport-height comparison caught by the first lint run.
- Design lint: pass.
- Logs: uat/evidence/C-94-header-priority/.

## Close-out

Implementation and permitted checks complete. DOM geometry and visual review
remain pending with the integrator; no browser fit pass is claimed. No
assertions loosened, dependencies added or shared trackers changed. No git,
network, installs, DOM tests, UAT, performance or full verify commands run.

## Requests

Integrator: run and inspect the named DOM coverage, complete independent
review and integration checks, and commit under the explicit no-git brief.

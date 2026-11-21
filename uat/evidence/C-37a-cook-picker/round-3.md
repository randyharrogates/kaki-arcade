# C-37a round 3 — TR-061; D-357, D-359

Input evidence opened and inspected:
`/Users/randy/projects/personal/web-apps/kaki-arcade-wt/_briefs/shots/C-37a-r2-tv-1920.png`.
Observed: correct taken colours, owner badges and ready cook names; portraits too small
under the reserved two-row cursor band.

Changed to a single row of eight 34 px badges with 5 px gaps and inset outlines.
Portrait reservation shrinks from 102 px to 47 px, returning 55 px to portrait height.
The entire 1920 layout retains uniform 2/3 scaling for 1280 × 720.

Stub-only unit tests: 8 pass. Build typecheck, changed-file ESLint and design lint pass.
Updated DOM assertions cover portrait/card height ≥ 55%, single-row badges, badge size
and gaps, card containment and portrait/peer clearance. DOM/browser tests unrun.

Measured rendered portrait box and new screenshots: pending integrator run; no browser
was launched. The requested 295 px card needs ≥ 162.25 px portrait height. This is the
acceptance floor, not a claimed measurement. See the slice note's Round 3 Requests.
No git commands or commits were made.

# P-14 evidence

Inspected the supplied 1920×1080 eight-player reveal screenshot:
`/Users/randy/projects/personal/web-apps/kaki-arcade-wt/X-14/uat/evidence/P-06-table-in-console/rerun-1121/22-host-tv-reveal.jpg`.
It shows the full top-right chip over the round heading and a faded compact chip below the players.

Automated evidence: targeted non-DOM tests passed (2 files, 6 tests); TypeScript, changed-file ESLint and design lint passed. Geometry checks cover 1920×1080 and 1280×720 and eight-hand vertical fit. Round 3 lifecycle checks permit the outgoing snapshot during the crossfade, then require only the live chip after main's unchanged duration.base + one-frame fallback (about 250 ms), including when finished never settles. Main's restored tests also cover removal on outgoing animation completion. The two fade files were restored byte for byte from main; the screen.css geometry fix is retained. Checks ran sequentially: targeted unit tests, tsc -b, changed-file ESLint, design lint (735 files).

Visual acceptance remains pending integrator batch UAT. No browser, UAT or performance run was authorised for this round; no post-change screenshots are claimed.

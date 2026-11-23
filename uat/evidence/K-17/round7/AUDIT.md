# Round 7 audit

Same round-6 inputs: 6,024 per size, 30,120 total; 27,340 bank rows (2,734 sets × two leader states × five sizes). Viewport height minus 68 px is the play area. All K-05 pairs and the broader catalogue cross-product remain represented. No browser measurements are claimed.

Only K05/eight/text/667x375/{false,true} change. Both were rejected, with a 957 px required width, zero-width panel and a meaningless rejected-canvas scale of 0.6855087358684481. Both now fit: required canvas 667×314, scale 307/314 = 0.9777070063694268, margin 8, gap 5, options 503×298 (249×70.75 cells), panel 143×298. Two lines at step 21 need 70.6 px. All labels stay at 21.

Rows newly changing from scale 1: zero. The two repaired rows previously had a rejected fallback scale below 1. All other records are identical to round 6, including all 27,340 bank rows: zero newly unfit, zero newly scaled, zero changed steps. Compared with the preserved main snapshots, zero rows become newly unfit at every size; the two round-6 newly rejected K-05 rows are repaired. Round-6 main-versus-final label-step counts otherwise remain unchanged.

Sources: audit-source.ts.txt and audit-runner.mjs.txt. Copy each without .txt here, run K17_AUDIT=pre and K17_AUDIT=final with node on the runner, compress the emitted snapshots with gzip, then run python3 on compare.py. The pre plugin reads only private-placement.ts from /tmp/claude-502-k17-r7-pre/; all other source is identical between round 6 and 7. It does not invoke git. Preserved compressed main snapshots are in ../round6. Remove the temporary source/runner afterwards. audit-summary.json lists every scale change, every changed key and per-size counts; audit-changes.json contains complete old/new records.

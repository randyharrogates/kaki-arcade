# Final versus main d186d497 audit

All sizes use the inherited audit play area: viewport height minus 68 px. Both leader states. Values are placement estimates, not browser measurements.

| Size | Inputs | Bank changed rows / label steps / shared group steps | Newly unfit bank / K05 | K05 eight cell width × height | Eight fits / steps |
| --- | --- | --- | --- | --- | --- |
| 667x375 | 6024 | 2470 / 5602 / 1710 | 0 / 2 | 476 × 69 | False / [21, 21, 21, 21, 21, 21, 21, 21] |
| 667x443 | 6024 | 108 / 114 / 53 | 0 / 0 | 249 × 77.5 | True / [21, 21, 21, 21, 21, 21, 21, 21] |
| 844x390 | 6024 | 26 / 29 / 17 | 0 / 0 | 249 × 72.75 | True / [21, 21, 21, 21, 21, 21, 21, 21] |
| 932x430 | 6024 | 10 / 13 / 10 | 0 / 0 | 249 × 74.25 | True / [21, 21, 21, 21, 21, 21, 21, 21] |
| 390x844 | 6024 | 1582 / 2160 / 290 | 0 / 0 | 249 × 82.375 | True / [21, 21, 21, 21, 21, 21, 21, 21] |

Exact K05 loop subset counts (includes both leader states; portrait is an additional audit, outside the UAT landscape loop):
- 667x375: 34 rows; main unfit 0, final unfit 2.
- 667x443: 34 rows; main unfit 0, final unfit 0.
- 844x390: 34 rows; main unfit 0, final unfit 0.
- 932x430: 34 rows; main unfit 0, final unfit 0.
- 390x844: 34 rows; main unfit 6, final unfit 6.


Reproduction: copy audit-source.ts.txt to audit-source.ts and audit-runner.mjs.txt to audit-runner.mjs in this evidence directory. Run `K17_AUDIT=final node uat/evidence/K-17/round6/audit-runner.mjs` and `K17_AUDIT=main node uat/evidence/K-17/round6/audit-runner.mjs` from the worktree. The main plugin reads source modules from frozen commit d186d497 using read-only git show; initial metric-only baseline attempts are superseded by audit-main-full.log. The final run is audit-final2.log (post exact-threshold arithmetic fix). Compress the resulting audit-main/final JSON snapshots with gzip before `python3 uat/evidence/K-17/round6/compare.py`; compress its audit-changes.json afterwards. Preserve summary JSON uncompressed. Remove the temporary .ts/.mjs diagnostics after use. No browser or production-source replacement is involved.

The final fallback-regex edit merely splits the same joiner alternatives to satisfy ESLint; it changes no audited result. Sources differ from rounds 3/5 only by output directory; the comparison reports per-label and shared minimum group steps separately. Intentional catalogue failures are not presented as new regressions. See audit-summary.json for exact K-05 subset keys and category totals. The 476×69 cell in the rejected 667×375 fallback belongs to an over-wide 957 px control and zero-width panel; it is not an accepted two-line layout. The intended 69 px rows need 70.6 px for two lines, so geometry work stops pending integrator resolution.

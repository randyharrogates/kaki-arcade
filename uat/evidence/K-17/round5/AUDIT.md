# CTRL-002 round 5 metrics audit

Adapted round3/audit-source.txt and compare-source.py.txt; run as a standalone Vite SSR module under evidence, outside the test tree. No browser was launched. HMR and websocket server disabled. The baseline plugin runs before TypeScript transformation and substitutes the preserved round-4 metrics only; placement and content are identical in both runs.

Reproduce: copy audit-source.ts.txt to audit-source.ts in this folder; copy audit-runner.mjs.txt to /tmp/k17-audit.mjs; run `K17_AUDIT=round4 node /tmp/k17-audit.mjs` and `K17_AUDIT=round5 node /tmp/k17-audit.mjs` from this checkout. Compress JSON snapshots before running `python3 uat/evidence/K-17/round5/compare-source.py.txt`. The runner contains the exact local Vite module path. Delete the temporary .ts file afterwards. The final ASCII fast path is equivalent to the audited ASCII range check (all ASCII code points only); wide-glyph estimates are unchanged.

Each size has 6,024 inputs (both leader states); total 30,120. Four changes, across three bank questions, all per-label estimates 21 → 34 due to diacritics normalising to narrow Latin base letters. No geometry, columns, fits, gap, margin or panel choice changes. The ♡♪!? set has no changed choice. Full old/new records: audit-changes.json; compact output: audit-comparison.log.

Initial audit setup attempts failed on the Vite package path, then an HMR socket attempt; the slow first audit was interrupted. The initial baseline plugin also ran after TypeScript transformation and failed to parse the substituted TS. Final audit and baseline exit files are both 0. No baseline production source was overwritten.

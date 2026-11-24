# R-30 — Audit and stats, round 1

Requirements: RZ-027, RZ-036; plan §5.5 and §6.2. Shares the supplied worktree and
fast-check batch with R-29. No git, install, dependency changes, `pnpm verify` or
browser tests. Existing tests and assertions are unchanged.

## Built

- `content/rabakz/scripts/facts/audit.ts`: pure supplied-date audit using committed
  `validateFacts` rules, listing overdue facts, conflicting questions and base-only
  repeat/conflict warnings. Filesystem wrapper writes `review/audit-<date>.json`.
  Optional refetch uses committed `politeFetch`, user agent, text extraction and
  quote matching, deduplicating URL requests and reporting each affected fact.
  Recorded HTTP routes use intake's fail-closed fixture fetcher.
- `scripts/facts/review-cli.ts`: registered `facts:audit` with `--today`,
  `--refetch`, `--bank` and hidden `--http-fixtures`. Current date is read only in
  CLI wrappers and defaults to Asia/Singapore, matching D-512.
- `scripts/stats.ts`: existing report and warnings remain byte-for-byte as before;
  appends distinct facts per category, with/without factId, tier-1 fact share,
  base/post-base question counts, and volatile facts due within 90 days.
  Accepts supplied `--today` and fixture `--bank`.
- `scripts/facts/review.test.ts`: overdue/conflict/base-warning coverage, recorded
  successful refetch, failed HTTP, changed quote, no-refetch behaviour, and hashes
  proving all source/question/fact/verdict files unchanged by audit. New stats
  assertions cover category deduplication, mappings, tier share, base counts,
  inclusive date boundaries and zero facts. CLI test asserts the old formatted
  report is still an exact prefix of output. Existing src/stats assertions remain.
- `package.json`: facts:audit script; README “Audit” section and stats usage.

## Command examples

Evidence: `content/rabakz/.r30-logs/`; fixture bank and complete setup are in
`.r29-logs/fixture-bank` and `.r29-logs/evidence-runner.ts.txt` (R-29).

```text
facts:audit --today 2026-11-24 --refetch --http-fixtures <fixtures/http> --bank <fixture-bank>
{"today":"2026-11-24","overdue":[],"conflicts":[],"questions":[],
 "baseWarnings":[],"refetched":true,"sourceFailures":[]}
```

The accepted synthetic fixture has one sourced, non-volatile fact. The refetch
used its recorded source, never the live network. Exit 0 (`audit-example.log`).

```text
stats --today 2026-11-24 --bank <fixture-bank>
[existing report and 35 warnings retained]
Facts in geography: 1
[other fifteen categories: 0]
Questions with factId: 1; without factId: 2734
Facts with tier-1 source: 1/1 (100.0%)
Base questions: 2734; post-base questions: 1
Volatile facts due in next 90 days (2026-11-24 to 2027-02-22, inclusive): 0
```

Exit 0; full output in `fixture-stats.log`.

Real-bank command runs (no facts have been added):

```text
facts:audit --today 2026-11-24
{"today":"2026-11-24","overdue":[],"conflicts":[],"questions":[],
 "baseWarnings":[],"refetched":false,"sourceFailures":[]}

stats --today 2026-11-24
[existing report and 35 warnings retained; all sixteen category fact counts: 0]
Questions with factId: 0; without factId: 2734
Facts with tier-1 source: 0/0 (0.0%)
Base questions: 2734; post-base questions: 0
Volatile facts due in next 90 days (2026-11-24 to 2027-02-22, inclusive): 0
```

Both exited 0 (`real-audit.log`, `real-audit.json`, `real-stats.log`). The audit
writes its review report only; it neither fixes nor removes questions (RZ-036).

## Checks

Each copied check log records starting `uptime`, with one-minute load below 8,
command and exit code. Non-empty `test-files.txt` lists new review tests plus
existing src/stats, src/validate, src/build and scripts/build tests. All Vitest runs
use `PLAYWRIGHT_BROWSERS_PATH=/nonexistent VITEST_MAX_WORKERS=2` and explicit
`--exclude '**/*.dom.test.ts'`. See R-29's slice for initial new-test/lint failures
and corrections; no existing assertion was weakened.

| Check | Exit | Result |
|---|---|---|
| Explicit Vitest list | 0 | 5 files, 129 tests |
| `pnpm exec tsc -b tsconfig.build.json` | 0 | tsc-build-complete.log |
| `pnpm exec tsc -b` | 0 | tsc-complete.log |
| ESLint on six changed/new TS files | 0 | eslint-complete.log |
| Fresh real-bank build | 0 | 0 errors, 35 existing warnings, no new warnings |
| Aggregate bank hash | 0 | Exact baseline match |
| Fixture and real audit/stats examples | 0 | Logs above |

Build output: `/tmp/claude-502-r24/r29-r30-bank`. Sorted per-file SHA-256 aggregate:
`49ded74f93c6e20cdad83951ed8756046bcbb6e7b08add5c378923bcdde215dc`.

## Close-out and Requests

Implementation and authorised checks complete; integrator review pending. Logs
are ready for the integrator to move. No commit was made, per the explicit brief.

Decisions for the integrator to log:

1. Upcoming rechecks include today and day 90; overdue facts are reported by audit,
   separately from the upcoming count. Distinct facts count once per category.
2. An empty registry prints tier-1 share `0/0 (0.0%)` without NaN or division errors.
3. Reuse committed validator diagnostics for base repeat/conflict reporting, keeping
   its inverse and many-valued semantics. The tool reports only and never edits
   the bank. Unrelated D-502/code wording differences are noted in R-29's slice.


## Round 2

RZ-027, RZ-036; D-515. All existing files were backed up before editing to
`/tmp/claude-502-r2930-r2-pre/` and the security backup folder.

Audit refetch refuses unapproved URLs as `source-domain` before any fetch, uses
`source-page.ts` shared with intake for manual redirects, and records changed final
URLs in `fetchedSources`. Empty quotes report `no quote recorded`; fetch failures
carry `source-fetch`. Conflict question selection is recomputed from structured fact
sides (including inverses), without parsing diagnostic messages. Tier-1 share uses
approvedSource(url)'s tier. Both CLIs share the Singapore date helper.

Tests cover audit CLI `--refetch`, `--today`, `--http-fixtures`, stats CLI `--bank`
and `--today`, a throwing fetch for an unapproved URL, empty quotes, redirect final
URLs and forged recorded tiers. The development audit file in `review/` was deleted;
the evidence copy remains in `.r30-logs/round2/real-audit.json` and the earlier logs.

Checks are shared with R-29 under `.r29-logs/round2/`: TypeScript build and full
checks, ESLint and real-bank build exit 0; 0 bank errors, 35 existing warnings,
no new warnings. Required bank hash matches
`49ded74f93c6e20cdad83951ed8756046bcbb6e7b08add5c378923bcdde215dc`.
The exact final test exit and counts are in `tests.log`; one existing R-29 empty-batch
assertion conflicts with item 7 and remains pending clarification, as R-29 records.

Close-out: audit changes ready for independent review. Requests: resolve the shared
R-29 assertion conflict. No git, install, pnpm verify or dependency changes.

Review: clean (Claude reviewer, Opus, 2026-11-24, re-review of round 2; round 3 must-fixes checked by the integrator). Open: the loopback redirect test in source-page.test.ts could not run on 2026-11-24 because a long-running workerd (apps/signal wrangler dev) held ~18,000 sockets and every loopback connect failed with EADDRNOTAVAIL; a direct Node check before that showed fetch with redirect:manual returns the 302 and its Location without following. Re-run it in the final check.
Resolved 2026-11-24 22:1x: after the stale workerd was stopped, source-page.test.ts passed 8/8 including the real loopback 302 test (uat/evidence/R-29-sampling/loopback-rerun-2026-11-24.log).

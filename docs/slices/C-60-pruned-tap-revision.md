# C-60 — Pruned tap revision

## Goal and requirements

PLAT-030 input delivery; CTRL-001 phone controls. Preserve in-flight taps across cosmetic resends within one view revision while retaining C-49's protection against reused target IDs on a new question.

## Implementation (round 2)

Restored label-sensitive `tapSignature` for options, grid cells, tappable cards and swipe controls. Text, tone and selection presentation remain outside the signature; current target validity still goes through `rejectAction`. Restored the label/descriptor rejection expectations in layout.test.ts, session.test.ts and session-links.test.ts, including the original session fixture's stale-tap expectation.

Each current control has a bounded continuity record: its last label-sensitive meaning-change wire revision, the view revision current at that change, and a boundary for uninterrupted label-insensitive meaning within the current view. Removed controls disappear from the record. Structural changes and changed-then-restored IDs break continuity. Storage remains proportional to current controls, alongside four session snapshots and the bridge's immediate previous snapshot.

Retained snapshots use C-49's label-sensitive `unchangedTap`. Only a missing snapshot can use the cosmetic exception. In the session, the game layout revision bounds this interval; the transport does not carry a separate phone view revision. In the bridge, the phone's `viewRev` must equal the current view revision. Successful private-view sends reset the cosmetic interval; older views can use only C-49's current/previous snapshot comparisons. Both paths validate the target against the current layout. Bridge subscriptions clear continuity across session changes.

## Tests and validation

- Layout tests: 1 file, 28 tests passed.
- Session tests: 12 files, 113 tests passed, including Q4, restored C-49 expectations, disabled/removed controls, changed-back targets and a new next-question regression with reused option IDs and new labels.
- Non-DOM bridge tests: 1 file, 21 tests passed, including same-view cosmetic resends and rejection after the view advances.
- Both `pnpm exec tsc -b` and `pnpm exec tsc -b tsconfig.build.json`: passed.
- ESLint on the seven changed TypeScript files: passed after correcting optional-chain and redundant boolean-conversion style errors.
- Design lint: passed (742 files).

Used `VITEST_MAX_WORKERS=2` and `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`. Logs are in `uat/evidence/C-60-pruned-tap-revision/r2-*.log`. No git, network, installs, DOM/browser tests, UAT or performance runs. No commit.

Execution deviation: ESLint was started while the build type-check was still running, and design lint while those processes were pending, contrary to the requested one-at-a-time order. All completed successfully except the initial ESLint attempts, which reported the style errors corrected above.

## Rabakz impact and receipts

A real Rabakz answer can still be lost when it arrives after a new question/view advances, especially once its wire snapshot is pruned. Positional answer IDs can be reused with different labels, so rejecting this tap as superseded preserves C-49's meaning guard. A label change in a retained snapshot is also rejected under the unchanged C-49 rules, even within the same view. The cosmetic exception specifically covers pruned snapshots within one view; it does not promise delivery of every delayed answer.

These rejections increment the rejecting host layer's `tapDrops.superseded` counter. They do **not** send a superseded receipt (or any rejection receipt) to the phone. A bridge rejection occurs before the adapter's diagnostic receipt hook; a session rejection may occur after that host-only hook. Neither means the phone received acknowledgement.

The ordinary Rabakz countdown alone is not evidence of frequent resends: session comparison suppresses decreasing timer-only changes. Cosmetic layouts actually sent within the same view can now survive pruning; advancing the view deliberately ends that allowance.

## Close-out

PLAT-030 and CTRL-001 implementation and requested checks complete. Independent review and integration UAT remain with Claude. The round 1 broad claim that labels were always cosmetic is superseded by this note.

## Requests

Integrator to review, commit and update shared trackers. No receipt protocol or game-rule changes were made.

# Kaki Arcade — The Build Loop

All work happens in **slices** that go round one loop (PRD NN-8):

```
  Issue worktree:  PLAN → CODE → TARGETED CHECKS → INDEPENDENT REVIEW
  Main:            MERGE BATCH → FULL VERIFY → BATCH UAT → CLOSE
```

A slice is small enough to finish in one sitting: a handful of requirement IDs, one visible
outcome. If a slice cannot be demonstrated with screenshots, it is too abstract; if it needs
more than about ten files, it is too big.

Start with the checklist below. A slice is one issue from `backlog/` in its own git worktree.
The integrator alone merges and edits the shared trackers. See `PLAN.md` §4 to §6 for worktree
ownership and `CLAUDE.md` rules 11 and 13 for testing and UAT order. Send review or UAT findings
back through the code and review steps.

---

## 0. Plan

1. Pick the next requirement IDs from `TRACEABILITY.md`, following `ROADMAP.md` order.
   **The critical path comes first** (D-313). Use the root `HANDOFF.md` and current trackers
   for the remaining v1 priorities. Polish and follow-ups fill spare slots.
2. Create `docs/slices/NNN-short-name.md` with:
   - **Goal** in one sentence.
   - **Requirement IDs** covered (and any only partly covered, saying which part).
   - **Acceptance:** what must be true, as checkable statements.
   - **UAT script:** the steps and the screenshots that will prove it.
   - **Out of scope** for this slice.
3. Set those IDs to `in progress` in `TRACEABILITY.md`.

No code is written for a requirement that is not in the PRD. If the work needs something the
PRD does not say, stop and add it to `OPEN-QUESTIONS.md` for Randy.

## 1. Code

- Build only what the slice note says.
- Game rules go in pure simulation modules with unit tests written alongside.
- UI uses tokens from `packages/ui` only (`DESIGN.md` §4). No one-off colours, spacing or
  timings.
- Keep `ARCHITECTURE.md` true: if the code must differ from it, change the doc in the same
  slice and log why in `DECISIONS.md`.

## 2. Verify

On the issue branch, run targeted tests, `pnpm exec tsc -b`, ESLint on changed files and
`pnpm lint:design` (D-344/D-345). The reviewer runs at most one targeted test file. The
integrator runs the browser tests that exercise the change once after the last issue round.

Before the UAT batch, run `pnpm verify` once on `main` after the reviewed issues merge:

| Check | Fails when |
|---|---|
| Workspace check | A package is not registered for type-checking, or a workspace dependency has no project reference |
| Typecheck | Any TypeScript error |
| Lint | Any ESLint error or warning |
| Design lint | A spacing value off the φ scale, or a raw colour literal outside `packages/ui` (code that cannot draw is exempt; see `PLAN.md` §5) |
| Unit tests | Any failure; simulation determinism test fails |
| Build | Bundle fails or exceeds PERF-020 / PERF-022 size budgets (the size check starts with the first bundle; until then it is a no-op hook) |
| Trace check | `tools/trace_check.py` finds a PRD ID missing from `TRACEABILITY.md`, or a `done` row without code, test and evidence |

A failing check is fixed, never skipped or loosened. Changing a threshold is a PRD-level
decision for Randy.

Fix a merge-batch failure before the next batch merges. Run the full check on a quiet machine,
with UAT idle. Run applicable `pnpm perf` checks separately under `PERFORMANCE.md`.

**Merging in batches (D-313).** Open branches take `main` once per batch of merges (or when
they need something that just landed), not after every single merge, and the batch is
type-checked with `tsconfig.build.json` before any check is queued.

## 3. Test (UAT with screenshots)

**Batched for the rest of v1 (D-318).** The issues still open are built, verified, reviewed and
merged without their own UAT run. One batch of UATs and performance runs then covers them all on
main, and the integrator looks at every still. A failure goes back to step 1 as a fix issue.
Until its UAT passes, a requirement stays `merged, UAT pending`.

Follow `UAT.md`. In short:

1. Run the slice's Playwright UAT script: one host browser plus as many phone browsers as the
   slice needs, real pairing, real inputs.
2. Screenshots are saved to `uat/evidence/NNN-short-name/` with step-numbered names, for the
   big screen and for at least one phone.
3. **The integrator opens and looks at every screenshot.** Check each capture against the
   slice's acceptance criteria.
4. For anything that moves, capture a frame strip (several frames side by side).
5. Write `uat/evidence/NNN-short-name/REPORT.md`: each acceptance statement, pass or fail, and
   the screenshot that shows it.

## 4. Review

Before merging, have an independent reviewer use a fresh context. Give the reviewer the slice
note, the diff and any existing evidence folder. The reviewer checks:

- Each requirement ID against the PRD wording, not against the slice note's paraphrase.
- Every available screenshot against the checklist in `DESIGN.md` §6. Main-branch UAT evidence
  is still required at close-out.
- Performance numbers against `PERFORMANCE.md`.
- Architecture rules: pure simulation, no secrets in public views, no game-specific code in
  the platform.
- Scope: nothing built that no requirement asks for.

Findings come back ranked. **Any finding sends the slice back to step 1.** The loop repeats
until review is clean. Record `Review: clean` in the slice note. If three rounds do not
converge, stop and raise it with Randy.

## 5. Close

Only when verify, UAT and review are all clean:

1. `TRACEABILITY.md`: set status, fill code paths, test names and evidence links. Paths and
   names only: no prose in the cells.
2. `STATUS.md`: update what works, performance numbers and known gaps. One short bullet per
   feature (at most three lines), kept to what a player can do today; the detail lives in the
   slice note and the CHANGELOG.
3. `CHANGELOG.md`: one entry.
4. `DECISIONS.md`, when the slice decided something: what was decided and why, in at most
   five lines; evidence and review detail stay in the slice note.
5. Commit with a Conventional Commits message that names the requirement IDs.
6. If the slice completes a milestone, stop for Randy's demo before starting the next
   milestone.

---

## Human gates

**Standing rules (Randy, 2026-11-21, D-344/D-345 — important; CLAUDE.md rules 10 and 11):**
- **Decide by recommendation.** Every open choice (design, graphics, tuning, process, spike
  outcomes, milestone go/no-go) is decided by the integrator's recommendation without waiting,
  logged in `DECISIONS.md` with the options, the reason and any board link; Randy may overrule.
  Design and graphics choices are still built as options and published as an artifact board.
- **Test once per layer.** In step 1 Codex runs only the tests for the files it changes, `tsc -b`,
  ESLint and the design lint; in step 4 the reviewer reads code and runs at most one targeted
  test file; step 2's full check runs once per merge batch on `main`, not once per slice.
  The integrator runs only the browser tests that exercise the changed code, once per issue
  after its last Codex round.
- **Fast UAT loop (D-437; CLAUDE.md rule 12).** Slices collect independent failures and finish
  (soft checks / `appFaults`), so one rerun reveals every fault; after a decision changes what
  screens show, one sweep round fixes all stale slice expectations before the next rerun; fix
  rounds on different files run side by side; reruns cover only failing slices, shortest first,
  and hold out a slice that fails twice on the same fault; failures are classified and fixed by
  Codex rounds after one integrator look at the log and stills.

The integrator runs the loop. Follow the gates in `CLAUDE.md` and the root `HANDOFF.md`, including:

| Gate | Why |
|---|---|
| Any change to `PRD.md`, `DESIGN.md` §1 to §4, a `PERFORMANCE.md` budget or `games/*.md` | Randy owns requirements |
| Anything that costs money, publishes publicly, deploys or touches DNS; making the repo public or pushing `main` | Outward and hard to undo |

## Definition of done for a requirement

A row in `TRACEABILITY.md` is `done` only when it has code paths, at least one automated test,
UAT evidence that the integrator has looked at, and a slice note with `Review: clean`. Keep
merged work at `merged, UAT pending` until the UAT evidence passes visual review.

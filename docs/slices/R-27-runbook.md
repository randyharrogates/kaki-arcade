# R-27 — Rabakz authoring runbook (round 1)

Requirements: RZ-021, RZ-027, RZ-028, RZ-029, RZ-036 (Story R3).

Wrote `.claude/commands/rabakz-write.md` with command frontmatter and the ordered batch
workflow: separate branch/worktree from main, coverage, exact entity resolution before
writing, page-first authoring with full literal sentences, self-checks, intake-format
candidates, different-model verification, dry-run/real intake, and Randy's seeded sample
gate before any merge decision. Added only the requested section before `## Always` in
AGENTS.md, with four reusable verifier briefs and candidateId-keyed verdict shapes.

The blind-solve brief separates the isolated solver from its coordinator: the solver gets
only prompt/shuffled options; the coordinator adds candidateId and compares the sealed
answer afterwards. Lack of isolation or independent search produces `unsure`.

## Command evidence

Read `content/rabakz/package.json` and the README and checked all twelve registered
facts commands. Commands below were invoked from the repository root on 2026-11-24.
Every facts invocation used prefix `pnpm --filter @kaki/content-rabakz`.
These are usage probes, not successful authoring runs. The CLIs generally do not implement
`--help`; pnpm reported their expected non-zero argument/usage exits. No source page,
model inference, intake or human review was run.

| Runbook command | Probe actually run | Usage/output observed supporting the syntax |
|---|---|---|
| `facts:coverage` | `facts:coverage --help` | `coverage --category ID [--entity-type TYPE] [--seeds FILE]` in shared usage; `Invalid option: --help` |
| `facts:resolve` | `facts:resolve --help` | `resolve NAME...` in shared usage; `Invalid option: --help` |
| `facts:check-fact` | `facts:check-fact --help` | `check-fact S P O` in shared usage; `Invalid option: --help` |
| `facts:similar` | `facts:similar --help` | `similar PROMPT [--answer TEXT] [--option TEXT]... [--k 5]` in shared usage; `Invalid option: --help` |
| `facts:distractors` | `facts:distractors --help` | `distractors FACT [--n 6]` in shared usage; `Invalid option: --help` |
| `facts:intake` | `facts:intake --help` | `Usage: facts:intake candidates.json --batch ID [--dry-run] [--bank DIR] [--today YYYY-MM-DD]` |
| `facts:sample` | `facts:sample --help` | Shared review usage: `sample BATCH --n N --seed S` |
| `facts:record-review` | `facts:record-review --help` | Shared review usage: `record-review SHEET --reviewer NAME` |
| `facts:bound` | `facts:bound --help`, then bare `facts:bound` | `--help` was treated as a batch id (`Invalid batch id`); bare call printed shared review usage with `bound BATCH` |
| `codex exec` | `codex exec --help` | `Usage: codex exec [OPTIONS] [PROMPT]`; `-m, --model <MODEL>`; `-s, --sandbox <SANDBOX_MODE>` includes `workspace-write`; initial prompt accepts an argument |

The shared facts usage also advertises trailing `[--json]`. The shared review usage ends
`audit [--today DATE] [--refetch]; optional --bank DIR`. For completeness, the other
README facts commands were probed too (not included as authoring steps):

| Registered command | Probe actually run | Observed output |
|---|---|---|
| `facts:explain` | `facts:explain --help` | Shared usage includes `explain ID`; `Invalid option: --help` |
| `facts:calibrate` | `facts:calibrate --help` | Shared usage includes `calibrate [--out FILE]`; `Invalid option: --help` |
| `facts:audit` | `facts:audit --help` | `Invalid option --help`; its syntax was seen in the shared review usage above |

The runbook gives worktree creation/offline frozen-lockfile installation as prose rather
than an untested setup command. No git or install command was executed. Shell variables
and `< /dev/null` are shell syntax, not facts CLI flags. The Codex help probe also emitted
an environment warning about being unable to create PATH aliases, then printed help.

## Review and open points for the integrator

- D-512/D-513 supersede plan §8's old verdict folder and first-hit resolution assumptions:
  verdicts go under `content/rabakz/facts/verdicts/`, and `question` is candidateId.
- D-515 makes the small-batch case explicit: default count 10 can pass a clean census,
  without pretending it has a 30-question statistical bound. Any wrong sends it back.
- Intake is append-only and sampling sheets are preserved. The runbook flags that a
  failed accepted batch may need a replacement id/worktree from main; it does not
  invent a CLI for editing accepted questions or overwriting a failed sheet. Integrator
  should confirm this replacement convention for actual authoring.
- The exact verifier command is documented, not executed. Independent web search and
  a genuinely isolated blind-solver context must be available at authoring time; the
  safe documented outcome when unavailable is `unsure`, not a fabricated pass.
- Main must contain the reviewed tools and the batch worktree needs the existing offline
  MiniLM model cache before actual authoring. D-505 prohibits a real batch on this issue branch.

## Close-out

Documentation only. Checked command syntax against package scripts, README and observed
CLI usage. Checked AGENTS.md insertion leaves every original byte outside the added
section unchanged. No code, bank, lockfile, tracker or evidence-directory changes made.
No git, install or pnpm verify run, per the round-1 brief. No commit made.

## Requests

Integrator: review the three documents and the open operational points above; integrate
under the existing R-24 branch process. No merge or human sample approval is claimed.

Review: clean (integrator read of the runbook and AGENTS.md section, 2026-11-24; integrator fix: blind-solve split into a blind file, a separate blind Codex run outside the repo, then the verifier, because an agent cannot open an isolated context from inside its own run)

# T-14a rules evidence

No browser or DOM UAT. See docs/slices/T-14a-versus-rules.md for acceptance,
layouts, integration anchors and exact check scope.

- Required levels/purity tests: 68 passed.
- Required host screen unit tests: 15 passed.
- Required original Wok Kaki shared-kit conformance: 1 passed.
- New versus rules: 13 focused cases passed after the final arena layout correction;
  the additional complete-round team conformance case passed in the preceding run.
  That case tests solo co-op and eight-person arena 1 with seeded fuzz input,
  deterministic replay, clone/reload, state/view purity and final team results.
- TypeScript build: exit 0.
- ESLint on changed/new TypeScript: exit 0, zero warnings.
- Diff whitespace check: exit 0.

Every check process was sequential, bounded to 15 minutes, with
VITEST_MAX_WORKERS=2 and PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false.
No installs, network, commits, browser tests or whole-workspace test suite.

perf.json records the complete eight-person random-walk rounds, with seed 808,
one warm-up round per arena and 12600 timed steps per arena. Input creation is
outside the measured region. This is a simulation harness, with no bot code
providing any cook's input. Local simulation timings do not replace the
integrator's later quiet-machine release run or TV/art UAT.

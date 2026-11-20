# F-11 — Shared UAT helpers

Requirement: NFR-TEST. Round 1 brief: Randy approved 2026-11-20, D-313.

Added typed Harness helpers for paused-clock polling, per-phone toggle acknowledgements,
Ready across phones, fresh rooms and phone storage resets, real-time Web Animation settling,
and exactly one visible crossfade match. Host clock tracking wraps the public Playwright
clock methods when pages are observed; no Playwright internals or application state are used.
Polling bounds both real time and simulated advancement and reports both on failure. Screenshot
settling uses Node timers so a paused browser clock cannot stall it; unfinished animations
retain the existing unsettled evidence and failure behaviour. Frame strips retain their opt-out.

Migrated R-19 polling/animation waits and T-10 Ready loops/new-room resets. Gameplay, lesson,
score, ranking, pixel and tutorial assertions remain in the scripts. Ready acknowledgement now
uses the explicitly requested strict proof: each phone's own aria-pressed state, never another
screen's hidden picker or a disappearing button. Documented helpers and absent-attribute selectors
in docs/UAT.md.

## Validation

Checks run sequentially, each completed within ten minutes, with VITEST_MAX_WORKERS=2:

- `pnpm exec vitest run tools/uat --exclude '**/*.dom.test.ts' --exclude '**/layout-fixtures*' --exclude '**/team-polish*'`: 5 files, 50 tests passed.
- `pnpm exec tsc -b tsconfig.build.json`: passed, including checkJs slice scripts.
- ESLint on all changed TypeScript and JavaScript files: passed.
- `node --check` on both migrated scripts: passed.

Fake Page/Locator tests cover clock installation/pause/resume, simulated timeout accounting,
hung predicates, each phone's pressed state, bounded dropped taps and absent buttons, storage
clearing order and changed room codes, crossfade duplicates, and real-time animation settling.
The existing screenshot evidence test stubs the settling result; actual bounded polling is
covered separately without a browser.

## Close-out

Implementation and static/unit validation complete. No browsers, UAT, performance runs,
installs or commits were performed. No generated visual evidence exists for this round;
visual acceptance and closure remain with the integrator.

## Requests

Integrator: run both migrated UAT scripts, inspect every still and frame strip, and review
strict Ready acknowledgement at the final phone's picker-to-tutorial transition:

```sh
KAKI_PORT_WEB=4920 KAKI_PORT_SIGNAL=4921 KAKI_PORT_UAT=4922 pnpm uat -- R-19-rabakz-phone-polish --phones 3
KAKI_PORT_WEB=4920 KAKI_PORT_SIGNAL=4921 KAKI_PORT_UAT=4922 pnpm uat -- T-10-tutorial --phones 3
```

Record reviewed evidence and shared tracker updates through the integrator's normal workflow.

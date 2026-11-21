# A-14 — Kopitiam drinks trolley, rounds 1–2

TR-050, TR-051; D-334, D-346. Implement option C as a moving station sprite,
with the existing simulation, warning and reversal rules unchanged.

The shared option-C builder is `tools/blender/trolley.py`; the board imports it.
Steel frame, wood tray, four empty cream cups, striped awning and exposed dark
wheels retain the approved board geometry, matte materials, daylight and 60°
orthographic camera. Existing station geometry, renderer and level scripts are
unchanged, preserving existing station job hashes. Round 2 restores
`tools/assets/pipeline.py` byte-for-byte to main: level jobs fingerprint that file,
so even an additive loader hook invalidated all 13 level bakes.

`assets/src/pipeline.trolley.json` now declares the render job and separate
lossless `tabao-rush-trolley` atlas through the existing sibling extension loader.
This source config follows the round 2 brief's explicit separate-config option;
it replaces `tools/assets/trolley_plan.py` and the round 1 loader hook. No
fingerprinting rules, existing pixel inputs or generated assets are changed.
The common Wok Kaki round includes the trolley; level rounds inherit it through
their existing `extends` declarations. Keeping this one-frame atlas separate
preserves existing atlas pixels, filenames and render stamps.
All Wok Kaki rounds account for it because preload prepares common sprites.
The TV uses only `station-trolley` at the current tile. Production preload rejects
a missing frame; incomplete test manifests may omit it without substituting a
plating counter. The existing readable foreground “Trolley” plaque stays, matching
the other stations' naming treatment. No simulation code changes.

Render, then pack (integrator; sequential, from repository root):

```sh
python3 tools/assets/pipeline.py --render --only trolley --no-pack
python3 tools/assets/pipeline.py
```

Expected source: `assets/src/tabao-rush/stations/trolley/trolley.png` and
`frames.json`. Frame `station-trolley`, source canvas 192×192, root [96,128];
half-detail source canvas 96×96, root [48,64] when interpreted at half scale.
Manifest coordinates retain full-resolution units; the runtime divisor is 2.
One full/half atlas page under set `tabao-rush-trolley`, alpha-trimmed with
2 px edge guards; maximum 196×196 full and 98×98 half. Exact dimensions await
rendered alpha coverage. No Blender run or visual acceptance is claimed.

## Budgets

For level 4 (`hawker-satay-supper`), level 6 (`pasar-rojak-night`) and level 8
(`zi-char-full-house`), the added PERF-024 decoded cost is identical: full
`4*W*H` bytes (at most 153,664), half `W*H` bytes (at most 38,416), where W/H
are the packed full page dimensions. Both resident variants would add at most
192,080 bytes. These are ceilings, not measured render costs.

PERF-023 / D-342 added transfer for each of those rounds is the sum of the new
full and half WebP file sizes plus the manifest size increase (and any code-closure
increase in the production budget checker). Exact transfer and round headroom
are pending rendering/packing; synthetic test bytes are not art measurements.
The packer reports per-round full/half totals and enforces its existing budgets;
the integrator must also assess the production D-342 closure including both
resolutions/encodings. Other levels' backgrounds must not be summed into a round.

## Acceptance and UAT

Integrator: render and pack using the commands above; inspect native and 4× full
and half trolley on light/dark floors at tiles in levels 4, 6 and 8. Check exposed
wheels, empty cups, awning silhouette, plaque readability and depth overlap with
cooks; watch motion, warning, cook blocking and item reversal. Record measured
page sizes and transfer costs and visual evidence before closing TR-050/TR-051.
No servers, DOM/browser tests, installs, commits or network used in this round.

## Close-out

Implementation complete; render, packing, measured budgets and visual review
remain with the integrator as explicitly requested. Targeted check results follow.

## Requests

Render/pack, record actual per-round D-342 costs, inspect the resulting art and
review before integration. No tracker or decision changes made by this agent.

Round 1 check results (all checks serial, 600 s subprocess limit; pnpm checks used
`VITEST_MAX_WORKERS=2` and `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`):

- Targeted Vitest `host/trolley-sprite.test.ts`: 2/2 passed (no DOM).
- `python3 -m py_compile` on both changed Blender scripts and three changed/new
  asset Python files: passed, including after the final metadata-test edit.
- Pipeline Python discovery: 129 tests, initially 2 failures / 2 errors. Three
  were caused by missing `sets` in minimal CLI configs; fixed with a guarded
  lookup. Rerun `test_*pipeline.py`: 37 passed; `test_render_jobs.py`: 9 passed;
  `test_trolley.py`: 1 passed (rerun after exercising real renderer metadata).
  The remaining `test_cook_body.CookDecisionJobTests.test_retired_jobs_and_stamp_changes`
  failure is the level fingerprint described above (`level-kopitiam-first-shift-terrazzo`);
  no stamps were rewritten. Other Python tests in the initial run passed.
- `pnpm exec tsc -b tsconfig.build.json`: passed.
- ESLint on the four changed/new host TypeScript files, max warnings 0: passed.
- `pnpm run lint:design`: passed (669 files).
- `git diff --check`: passed. Existing `_board/` scratch folder left untouched.

## Round 2 — TR-050/TR-051 freshness regression

`test_existing_job_digests_unchanged_by_trolley` loads the real config with and
without the trolley extension and compares every existing render digest,
explicitly asserting all 13 level jobs are present. The cook freshness test
continues requiring every existing non-cook job to be fresh; the new, unrendered
trolley is excluded from that existing-render assertion.

`python3 tools/assets/pipeline.py --check-stale` exits 1 because the new trolley
has not been rendered. All 53 existing jobs are fresh. The complete non-fresh
output is:

```text
trolley: stale: missing output trolley.png
```

No rendering, servers, commits or generated-asset edits. Round 1 implementation
and scratch board retained; render/pack and visual acceptance remain integrator
requests as above. Round 2 serial check results are recorded below.

Round 2 results: all passed, serial with a 600 s limit per command and the brief's
pnpm environment variables. Asset Python discovery: 130 tests; targeted trolley
Vitest: 2 tests; Python compilation; `tsc -b tsconfig.build.json`; ESLint on the
four round 1 TypeScript files; design lint; `git diff --check`. The stale check's
exit 1 is expected solely for the missing trolley render. Logs are in
`uat/evidence/A-14-trolley/round-2/`.

# X-16 — T-07 versus fixture

## Round 1

Scope: TR-001, TR-058; dev fixture and T-07 UAT only.

- **Script fault:** the fixture ranked device-font measurements and selected whichever
  two-icon recipe ranked first; the slice specifically expected Kopi / teh. Pin the
  list to `kopi-teh`, `char-kway-teow`, `kaya-toast`. Char kway teow is the widest
  title recorded in T-21 round 10, not a claim about every installed font.
- **Script fault:** dish metadata alone did not prove both rendered kitchens used
  those dishes or that titles fit. Check both live `__trView` kitchens at both TV
  sizes, the exact recipe names, and the production title painter's complete text,
  horizontal drawing bounds (including its maxWidth fallback), and title/glyph-row
  vertical fit. Retain both screenshots for visual review. This tests layout with
  current device metrics, without using those metrics to select fixture content.
- **Stale expectation / brief conflict:** Kopi / teh is no longer a two-icon row.
  `games/tabao-rush/host/view-model.ts:15` follows D-391: a drink portion already
  depicts its cup, so no separate cup glyph is appended. `station-art.test.ts`
  pins `['portion-kopi-cooked']`. The slice keeps the specific dish assertion and
  explicitly checks that current glyph, without modifying production or claiming
  two glyphs. Char kway teow supplies the two-icon row. Integrator must reconcile
  the requested two-icon drinks wording with D-391 before acceptance.
- Node slice import now omits `.js` per the round rules. An initial standalone
  module-load attempt without the repository hook failed resolving viewport.js;
  the corrected import loads with the repository hook.

### Close-out

Relevant non-DOM fixture/recipe-label search found text.test.ts,
station-art.test.ts and screen.test.ts; all three passed (87 tests).
Both TypeScript builds, changed-file ESLint, design lint (770 files), and the
slice module-load check passed. Initial type/lint errors in the new checks were
corrected. No DOM tests, UAT, perf, network, installs or production edits.
No full verify suite, per the targeted-check rules. No new browser evidence or
visual acceptance is claimed. Existing failure evidence is the supplied
batch2r-1123 run and t21-r7/r8/r9; these were not visually reviewed in this round.
One initial read-only git status ran before the no-git brief was read; no further
git command or commit ran.

### Requests

Integrator: reconcile the drinks glyph wording with D-391, then run and visually
review T-07 step 21 at both TV sizes. Confirm the fixed three dishes, complete
fitted titles and glyph readability. The literal two-icon drinks goal remains
unfulfilled because it conflicts with current production recipe labels.

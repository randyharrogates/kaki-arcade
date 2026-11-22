# X-16 — T-07 versus fixture and P-07 secrecy allowlist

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


## Round 2

Scope: PP-020; P-07-full-match control-channel secrecy allowlist only.

- **Stale expectation:** batch2r-1123 on main 0ea66d6c (eight phones,
  --max-mb 18) failed step 11 at P-07-full-match.mjs:334 because the exhaustive
  pre-reveal allowlist predates C-99/D-442 action receipts. Failure confirmed in
  `/tmp/claude-502-batch2r-logs/P-07-full-match.log` and the supplied
  `uat/evidence/P-07-full-match/batch2r-1123/REPORT.md` in the main checkout.
- **Wire-schema correction to the brief:** `packages/protocol/src/channel.ts:280`
  defines HostMessage's action-receipt as exactly v, t, rev, control, value, reason
  (validator at :315). There is no seq or accepted/refused field: rev is the
  phone's layout revision and null reason acknowledges acceptance. The session
  sends accepted receipts too (`packages/platform/src/session/index.ts:375–379`);
  D-445 narrows which refusals count as acknowledged, rather than removing
  accepted receipts. The assertion uses the actual schema, not invented fields.
- **Secrecy trace:** `apps/web/src/session-links.ts:52–54` builds the receipt from
  the original action: sanitised control id, original wire revision, scalar
  action value (or null), and named reason. Session `origins` at :167–174 and
  :472 preserve the pressing connection/action; `peers.get(id)?.sendHost`
  targets only that connection, with no broadcast. The pre-session builders at
  session-links.ts:111, apps/web/src/action-refusal.ts:13 and
  packages/netcode/src/peer.ts:172 likewise echo only that sender's input on its
  peer. None reads card faces, hands, other players, scores or simulation picks.
  A grid receipt **does echo the sender's own selected cell index** in value;
  claiming it carries no pick information at all would be incorrect. That echo
  only returns to its owner, consistent with PP-020.
- Ali Bomb's pre-reveal phone presses are numeric grid cells (0–15) and
  lock/go, during pick (`games/peek-poker/src/rules/views.ts` and game.ts:33–43).
  Both can receive null-reason acknowledgements. Peek Poker has no actionReason
  or actionOutcome hook; disabled lock or missing grid/lock layout targets can
  be refused by the shared layout validator. D-445's executable allowlist is
  `tools/perf/soak.ts:325–333`; this slice permits its five literal game reasons
  and narrows its target-reason patterns to missing grid/lock and disabled go.
  Platform/transport refusals and unknown reasons still fail.
- Added a dedicated action-receipt branch: exact sorted keys, v=1, non-negative
  safe-integer rev, own grid/lock control, exact scalar input domains, own seat's
  planned picks, and no receipt to the idle phone. The recursive card-code scan
  and following deny-pattern assertion remain. No app fault was found in this
  builder/routing trace. Node slice helper imports now omit .js per the rules.

### Close-out

Passed both `pnpm exec tsc -b` and `pnpm exec tsc -b tsconfig.build.json`,
ESLint on the changed slice with zero warnings, and its Node module-load check
using tools/uat/register.mjs. VITEST_MAX_WORKERS=2 and
PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false were set. No helper changed, so no
helper unit tests applied. No DOM tests, UAT, perf, installs, network or app edits.
No new browser evidence or visual acceptance is claimed.

One initial read-only git status ran before reading the no-git rules; no further
git commands or commit ran. This repeats the Round 1 process mistake.

### Requests

Integrator: rerun P-07-full-match with eight phones and --max-mb 18 and visually
review the resulting evidence. The schema clarification above is necessary to
make the requested exact-key assertion match the actual implementation.

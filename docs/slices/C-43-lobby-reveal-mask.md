# C-43 — Lobby seat reveal mask

Requirement: PLAT-004; DESIGN §3; D-056. Round 1.

## Finding and decision

Keep the existing masked seat reveal. The premise that its clip-path was removed is not
supported by source history. No later decision replacing the lobby mask was found in the
main checkout's `docs/DECISIONS.md` (read only).

- `4639b18c` (C-07) introduced `lobby-motion.ts` with the inset keyframes that still exist
  unchanged today: incoming `inset(0 0 100% 0)` → `inset(0 0 0% 0)`, complementary outgoing
  mask and ghost opacity. `git log -p -- apps/web/src/lobby-motion.ts` shows only that commit.
- D-090(e) explicitly requires complementary masks with a shared duration; D-092(e) keeps
  the surface fixed and ghosts outgoing contents to 0.08. Neither withdraws the mask.
- `d047b6b7` (C-08) added opt-in fades. `94325b2f` (C-16) split the fade and mask components.
  Both preserve the default masked path, which `Seat` still uses with `row` and no `fade`.
- `4dbf2858` (C-23) added `RemovePlayer` inside occupied seat contents. Its nested
  `<Overlap fade>` has an `.incoming` of its own, even when confirmation is closed.
  During an occupied-seat swap the outgoing seat precedes the incoming seat; the old
  descendant-only `.incoming` query can therefore read the outgoing seat's unmasked
  Remove-control layer. Its CSS sizes the control but does not remove the seat mask.

This is a selector ambiguity, not evidence of an intentionally replaced reveal. Scope the
C-07 observation to the seat's direct overlap layers; retain the non-zero inset requirement
and the outgoing-at-start/absent-at-end requirement. No app styling or motion is changed.
This source finding explains occupied-seat transitions; it does not prove the reported
empty-seat filling failure has the same cause. Browser reproduction remains outstanding.

## Changes

- `uat/slices/C-07-host-lobby.mjs`: direct-layer selectors for waiting, inspecting the
  incoming mask and checking outgoing presence. Nested Remove layers cannot satisfy them.
- `apps/web/src/lobby-motion.test.ts`: pure regression assertion for the seat's fully masked
  first incoming keyframe, fully visible outgoing first keyframe, token duration, ease-out
  entrance and backwards fill. Existing tests cover shared timing and reduced motion.

## Validation

Run sequentially with `VITEST_MAX_WORKERS=2` and
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`:

- `pnpm exec vitest run apps/web/src/lobby-motion.test.ts`: 1 file, 5 tests passed.
- `pnpm exec tsc -b`: passed.
- `pnpm exec eslint apps/web/src/lobby-motion.test.ts uat/slices/C-07-host-lobby.mjs --max-warnings 0`: passed.
- `pnpm lint:design`: passed (727 files scanned).

Logs and the requested history searches: `uat/evidence/C-43-lobby-reveal-mask/`.
No DOM/browser tests, UAT, installs, network, git mutations or commits were run.

## Close-out

The test now observes the intended seat layer and still requires a masked, overlapping
reveal. Automated checks above pass. Browser/UAT and visual validation are deferred to the
integrator under the brief's restrictions; this note does not claim a browser pass.

## Requests

- Integrator: rerun C-07 and inspect its strips, including join, held, leave and return.
  If the direct incoming seat layer still lacks an inset, inspect its applied animations;
  the source mask has not disappeared.
- Timing discrepancy: the brief asks for an exit about 20% shorter, whereas D-090(e)
  explicitly exempts this complementary wipe so both halves share a boundary throughout.
  Per AGENTS.md's instruction to report brief/document disagreements, no timing change was
  made. A shorter independent outgoing wipe would break the shared-boundary invariant.

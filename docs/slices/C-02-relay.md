# C-02 — Relay

## Goal and requirements

NET-003/NET-004: short-lived TURN credentials, monthly usage cut-off and the phone's
same-Wi-Fi advice. Preserve NET-001/002 and DATA-001/003/005. Round 3 implements
D-121 and D-119 as supplied by the integrator; no protocol changes or new relay states.

## Built

- Cloudflare credential POST uses key ID, bearer token and TTL (default 3600 s).
  Retains TURN transports, splits URL arrays to the existing contract bound, adds STUN,
  validates the result and degrades safely on errors. Fixtures include STUN and port-53 TURN.
  Defaults and RoomObject wrap fetch to preserve the Workers receiver. Requests time out
  after 2.5 s; logs contain only fixed operational text.
- D-121 makes the first grant await the first usage reading for at most 2 seconds.
  An over-limit reading withholds TURN; under-limit, failed or timed-out readings offer it.
  Thereafter D-119 permits TURN while usage is unknown, for 30 minutes from the first attempt.
  A last good reading permits issuance for 30 minutes from that reading unless its usage
  exceeds the limit. Equality permits TURN. Cache freshness does not extend grace.
  Missing/half-configured analytics follows the same grace policy, then withholds.
- Failed readings retry at 5 s, doubling up to the cache interval (default 600 s).
  The attempt sets nextAt; failure does not push it out. Success resets backoff.
  Snapshots include first attempt and retry state so hibernation preserves grace.
  Monthly usage is monotonic; a late previous-month result cannot overwrite this month.
- Unconfigured dev grants have empty server lists and TTL zero. Degraded grants have a
  30 s TTL (round 5); withheld grants have a 60 s TTL.
  Netcode also refreshes legacy withheld grants with TTL zero, 30 s before expiry.
  The browser host checks renewal every 15 seconds, including with no phones present.
  Grants for join/relay messages and authenticated host upgrades are fetched before the
  critical section. apply reconciles current presence and sends synchronously inside it;
  grants with no remaining recipient are discarded. RoomObject regressions cover a closing
  phone, departing host and host reconnect/drop during pending grant work.
- Limited grants are recorded by the browser feedback adapter. An attempt that never opens
  control shows D-250's `could-not-connect` advice when the reconnect driver ends it, for
  fresh and previously seated phones. This mapping precedes host-disconnected and hold-over.
  The advice includes Try again; there is no separate relay-limit-reached UI state.
  Control-open clears the limited-attempt flag, including for later grants on that channel.
- Usage snapshots are not written after room expiry. Meters remain per room for v1,
  each querying the same account/key aggregate. Known limit for Randy: D-121 requires one
  analytics reading per new room; room creation therefore exposes the account analytics API
  to a room-rate request load, without shared caching across rooms. A shared meter is a later choice.

## Configuration

Environment only: TURN_KEY_ID, TURN_API_TOKEN, TURN_ACCOUNT_ID, TURN_ANALYTICS_TOKEN,
TURN_TTL_S (3600, bounded 1–86400), TURN_LIMIT_GB (800 decimal GB),
TURN_USAGE_CACHE_S (600, minimum 1), TURN_USAGE_GRACE_S (1800).
Missing credential bindings mean an empty ICE-server list (no outbound STUN). No dependency, deployment binding,
secret, lockfile, protocol contract or shared tracker was changed.

## Validation

Only the requested commands are used: `pnpm exec vitest run apps/signal packages/netcode apps/web`,
`pnpm exec tsc -b tsconfig.build.json`, ESLint on changed TypeScript files and
`pnpm run lint:design`. No full verify, network requests, UAT or repository evidence writes. Round-5 commands and
results are recorded below; earlier command descriptions are historical.

Phone mutation checks individually remove reason retention, connecting-state retention,
wait-state retention and browser forwarding. All four failed their targeted regression;
mutants were restored before final checks. Reintroducing the onJoined flag also failed. Tests also exercise timeout mapping, connection
failure after control-open, early host refresh, partial analytics configuration, snapshot
put, month guard, monotonic usage and expiry during a pending analytics request.
Final counts and commit are recorded in Close-out below.

## Requests

With Randy's credentials and staging approval, Claude still needs a real Cloudflare check:
credential responses containing STUN and port-53 URLs (covered by a local fixture now);
the GraphQL dataset `callsTurnUsageAdaptiveGroups`, field names including `sum.egressBytes`,
filter by `keyId`, acceptance of a month-long UTC range, and confirmation that egressBytes
is the billed metric. Local fake responses establish behaviour, not Cloudflare schema or billing.

Pricing for Randy to confirm before deployment: the architecture records a 1,000 GB free
allowance checked 2026-11-15; round 1 recorded the public overview as $0.05/GB outbound
and free usage with SFU. No current pricing verification was made under the no-network brief.
Analytics delay, cached readings, grace and already-issued credentials allow overshoot;
this is an issuance cut-off rather than an exact billing cap.

## Close-out

Round 1 is commit `8ab7b23`; round 2 is commit `bae7083` (NET-003/NET-004).
Round 3 was committed as `10b9fbd`. Round 4 addresses the two new must-fixes and
the four should-fixes from its NOT CLEAN review. Integrator review and real-service UAT remain required;
this note does not mark the issue done. No files under uat/evidence were written.

Round-3 final checks: **654 tests passed in 35 files** with
`pnpm exec vitest run apps/signal packages/netcode apps/web`;
`pnpm exec tsc -b tsconfig.build.json`, ESLint on all 11 changed TypeScript files,
and `pnpm run lint:design` (325 files) passed. No full verify or network was used.

Eleven individual mutation checks were killed: messagePeer early refresh; created and
joined legacy withheld TTL zero; success backoff reset; retryMs restore; failure-path
month guard; phone deadline controlOpened guard; fail() controlOpened guard; immediate
unreachable publish; seat reset; begin reset. The fail() mutant initially survived the
connection-state tests; new rejected-SDP regressions kill it for both host and phone.
After control-open, both roles intentionally close on queued negotiation failure without
reporting a negotiation/relay-limit error. All mutations were restored before final checks.

Local staging failed: git could not create
`/Users/randy/projects/personal/web-apps/kaki-arcade/.git/worktrees/C-02/index.lock`
(Operation not permitted). That attempt created no round-3 commit; the integrator subsequently committed it as `10b9fbd`. Intended commit:
`fix(relay): gate first grant and preserve signalling order (NET-003, NET-004; C-02)`.
The integrator must stage and commit these changes in its writable checkout.


## Round 4 — NET-003, NET-004, DATA-005

- Credential work now follows a dry run of the core validation, role checks, room
  admission and rate bucket. The adapter reserves that token and the final transition
  does not charge it again. Invalid/wrong-role messages request no credentials;
  1,000 concurrent joins or renewals share at most one in-flight grant per socket.
  No recent-grant room cache was added; each new grant still checks the usage meter.
- D-121 waits only if the restored meter has neither firstAt nor goodAt. Restored
  stale snapshots with hanging analytics return immediately, including failed-only history.
- Host relay regressions assert the exact provider grant for available and withheld ICE.
- The onJoined reset, onError reset and renewal-cancel mutants each fail their regression.
  The browser fixture now models numeric browser timer handles so cancellation is observable.
- Join credential waits are capped at 500 ms and shortened to leave 50 ms before the
  opening deadline. Slow requests originally fell back to STUN with TTL 60 s (superseded by round 5);
  pending grants remain shared until settled. A join arriving at 2.4 s completes by 2.9 s.
- No protocol contract, shared tracker, dependency, deployment or network operation changed.

Round-4 checks: **666 tests passed in 35 files** with
`VITEST_MAX_WORKERS=2 pnpm exec vitest run apps/signal packages/netcode apps/web --exclude '**/*.dom.test.ts'`.
`pnpm exec tsc -b tsconfig.build.json`, ESLint on the seven changed TypeScript files,
and `git diff --check` passed. No full verify was run. The previously claimed
`uat/evidence/C-02-relay/round-4/` logs are absent from this resumed worktree and, per
review 5, were not committed. They are not available evidence; the counts above are the
round-4 reported results, not checks rerun in round 5. Integrator review and the real-service
checks in Requests remain outstanding; this round does not mark the issue done.

Round 4 was committed by the integrator as `9c6153af`. The earlier statement that no
round-4 commit existed was stale. Review 5 identifies `eb0a7b50` as the subsequent main
merge. Round 5 resumed from parking after that integrator merge, on the supplied
`issue/C-02-relay` worktree. No git command is used in this round.

## Round 5 — NET-003, NET-004, DATA-005

Implements D-372 and review 5. No platform reconnect changes were needed. The existing
`could-not-connect` demo is already seatless in `apps/web/src/phone-demo.ts:13`, so that
file needs no change. No per-room grant reuse is built, as ruled in D-372 (finding 5).

| Finding | Fix file:line | Test |
| --- | --- | --- |
| 1 — degraded refresh | `apps/signal/src/core/relay.ts:56`, `apps/signal/src/room-object.ts:152`: TTL 30 s makes the expiry-minus-30 s check refresh on the first offer; 3 s existing refresh timeout remains | `apps/signal/src/core/relay.test.ts:15` provider failures; `apps/signal/src/room-object.test.ts:454` configured/unconfigured slow joins; `packages/netcode/src/review-r2.test.ts:711` real room core + host/phone transport builds the next phone peer with TURN |
| 2, 9 — reachable, single advice | `apps/web/src/phone.ts:205`, `:213`, `:220`: remember limited grants until control opens, map before host-disconnected/hold-over to D-250 advice and Try again; separate copy removed | `apps/web/src/phone-relay.test.ts:22`: real createPhone + reconnect driver + transport, fresh and actually previously seated phone, delayed offer and PC that never connects; `apps/web/src/phone.test.ts:208` retention/reset and successful-control regressions |
| 3 — host initial mint | `apps/web/src/browser.ts:138` starts renewal only with matching created acknowledgement and transport; `packages/netcode/src/transport.ts:21` initial expiry is Infinity | `apps/web/src/browser.test.ts:44` refresh stub returns true but is not called before created; `packages/netcode/src/review-r2.test.ts:733` no relay queued before created |
| 4 — bucket accounting | `apps/signal/src/room-object.ts:164` reserved-token path retained and covered | `apps/signal/src/room-object.test.ts:466`: 60 back-to-back messages → 60 ICE replies and 60 grants; 61 messages → 60 replies/grants and one refusal. `bucketReserved: false` mutant fails both (30 replies), restored afterwards |
| 5 — reuse | No cache, per D-372; short degraded TTL closes the redial gap | First-offer TURN regression above |
| 6, 7 — integrator-owned docs | Exact recommended text below; protocol and ARCHITECTURE not edited | Documentation review by integrator |
| 8 — offline local mode | `apps/signal/src/core/relay.ts:11`, `:120`, `apps/signal/src/core/room.ts:179`, `:227`, `:250`, `apps/signal/src/room-object.ts:82`, `:152`: empty unconfigured grants; STUN fallback only with TURN configured | `apps/signal/src/core/relay.test.ts:24` never fetches; `apps/signal/src/room-object.test.ts:454`, `:482` offline slow join/host/join/renewal; configured provider failure tests retain STUN |
| 10 — expired upgrade | `apps/signal/src/room-object.ts:62`: require !candidate.expired before grant | `apps/signal/src/room-object.test.ts:475`: expired authenticated host upgrade returns 404 with no grant |
| 11 — slice accuracy | This note corrects round-4 commit/evidence and records resume | No git command; commit/merge IDs supplied by brief/review |

### Round-5 protocol comment recommendation (applied in b725e383; round-6 correction below)

Replace the `off` bullet in `packages/protocol/src/signal.ts` with:

```ts
 * - `off`            no TURN servers: unconfigured local mode (empty list), or a
 *                    temporary configured-provider fallback (STUN only)
```

Replace the `IceGrant.ttlS` comment with:

```ts
  /** Grant lifetime in seconds; refresh 30 s before expiry. TURN defaults to 3600 s;
   * degraded STUN-only grants use 30 s, withheld grants 60 s. Zero means no expiry
   * for unconfigured local mode (empty servers); legacy withheld zero retries at 60 s. */
```

### Round-5 ARCHITECTURE recommendation (applied in b725e383; round-6 correction below)

Replace the Relay bullet with:

> **Relay (NET-003, NET-004; D-119, D-121, D-372):** ICE tries direct paths first.
> Cloudflare TURN credentials default to 3600 s (configured range 1–86400 s).
> Configured-provider failures or join-budget timeouts return STUN only with TTL 30 s;
> withheld grants use STUN only with TTL 60 s. Without TURN settings, grants have an
> empty server list and TTL zero: local development, UAT and performance runs make
> no outbound STUN requests. Transports refresh 30 s before expiry, so degraded
> phone grants refresh on the first offer; the host checks every 15 s after its
> first created acknowledgement. A refresh unanswered for 3 s uses the existing grant.
> One grant may be in flight per socket; join credential waits are capped at 500 ms
> and shortened to leave 50 ms before the opening deadline. There is no per-room grant cache.
> Each room has its own usage meter and waits up to 2 s for its first reading (D-121).
> An over-limit reading withholds TURN; an under-limit, failed or timed-out reading
> permits it. Thereafter D-119 permits unknown usage for 30 minutes from the last
> good reading or first attempt; equality with the configured limit permits issuance.
> One analytics call per new room is the known account API load limit; there is no
> shared meter. Delayed readings, grace and issued credentials permit overshoot:
> this is an issuance cut-off, not a billing cap. A limited phone attempt that never
> opens control shows the D-250 could-not-connect advice with Try again, including
> previously seated phones. Environment settings: TURN_KEY_ID, TURN_API_TOKEN,
> TURN_ACCOUNT_ID, TURN_ANALYTICS_TOKEN, TURN_TTL_S (3600), TURN_LIMIT_GB (800 decimal GB),
> TURN_USAGE_CACHE_S (600) and TURN_USAGE_GRACE_S (1800).

Suggested integrator log line: “C-02 review 5: document relay lifetimes, first-offer refresh,
per-room metering and its load limit, issuance cut-off, environment settings, offline local
mode, one in-flight grant per socket and the join credential budget (D-119/D-121/D-372).”

### Real-service checks for Randy (reviews 5/6; do not block merge)

1. `generate-ice-servers` with key ID, bearer token and TTL: verify `iceServers` array,
   STUN and port-53 TURN URLs, and whether browsers should filter port-53 URLs.
2. GraphQL `callsTurnUsageAdaptiveGroups`: verify `sum.egressBytes`, filters `keyId`,
   `datetime_geq`, `datetime_leq`, acceptance of a month-long UTC range, analytics
   delay, and whether egress is billed in decimal GB.
3. Confirm the analytics API rate limit against one reading per new room.
4. Test whether host-side relay alone connects a phone when UDP is blocked.
5. Measure real browsers' time to `connectionState === 'failed'` when no pair succeeds.
6. Confirm current pricing: the review's 1,000 GB free then US$0.05/GB remains unverified here.
7. Measure first-grant latency: up to 2 s for the initial usage reading plus 2.5 s for
   the provider exceeds the phone's 3 s refresh timeout; a refresh during that first
   reading can therefore proceed STUN-only.

Integrator also owns findings 6/7, the shared trackers and the X-release help-page re-check
for finding 9. Real-device/UAT advice screenshots and independent review remain outstanding;
this round does not mark NET-003/004 done. No DOM/browser runner, network, install, commit,
git, tracker, contract, lockfile or ARCHITECTURE edit was made.

### Round-5 check results

All checks ran sequentially with `VITEST_MAX_WORKERS=2` and
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`; the combined run also set web/signal/UAT
ports to 5100/5101/5102.

- Targeted tests: the seven changed/affected test files passed after correcting the bucket
  rejection expectation. The final affected phone/room subset passed 163 tests in 3 files.
- `pnpm exec tsc -b tsconfig.build.json`: passed after correcting the configured fixture's
  environment cast.
- ESLint on all 12 changed TypeScript files with `--max-warnings 0`: passed after typing
  the test's parsed signal.
- `pnpm run lint:design`: passed, 713 files scanned.
- Exactly one combined run:
  `pnpm exec vitest run apps/signal packages/netcode packages/protocol packages/platform apps/web --exclude '**/*.dom.test.ts' --exclude 'apps/web/src/layout-fixtures.test.ts'`:
  **165 files passed; 2,768 tests passed, 1 skipped (2,769 total)**, 62.21 s.
- The reserved-token mutant was tested separately: both bucket regressions failed as
  expected, 30 ICE replies versus 60. Implementation restored before all final checks.
  Its local diagnostic log is `/tmp/C-02-round5-bucket-mutant.log`, not repository/UAT evidence.

Round 5 was committed by the integrator as `fd5f1a56`, with documentation in `b725e383`.
Independent review and the real-service/UAT checks above remain the close-out requests.


## Round 6 — NET-003, NET-004 (D-250, D-267, D-372)

- M1: `apps/web/src/phone.ts:207` requires an ended attempt before mapping a limited
  grant to advice. The dial wrapper (`:224`, `:231`) suppresses arming while the host
  is absent and re-arms from the last grant when it returns. Host absence cancels the
  shell connecting timer. A seated phone keeps Host disconnected; a never-seated phone
  keeps Joining the room… during the absence. Control-open prevents later arming.
  `apps/web/src/phone-relay.test.ts:61` reuses review 6's probe setup with the real driver
  and transport: seated/never-seated × joined-absent/presence-event, absence beyond 15 s,
  host return, then failed-attempt advice. The two existing attempt-end cases remain.
- S1: `apps/web/src/phone.ts:138` retains shown relay advice through automatic retry
  states and non-relay errors. Non-limited grants, seat, begin and terminal transitions
  release it. `apps/web/src/phone.test.ts:231` retains grant/seat/begin reset coverage;
  `:574` covers socket-closed and negotiation-failed retry retention. Timeout tests now
  use a host-present deadline and the live retry rather than callbacks on a stopped dial.
- S2: `apps/signal/src/room-object.ts:62` checks absolute and idle deadlines before
  credential work. `apps/signal/src/room-object.test.ts:475` checks both at equality
  without calling alarm first, requiring 404 and zero credential requests.

### Exact integrator replacements

Replace the ARCHITECTURE Relay **Phones** bullet with:

> - **Phones.** When an attempt ends with a limited grant, the host was present and control never opened, the phone shows D-250's same-Wi-Fi advice with Try again, whether or not it was seated before. Host absence keeps Host disconnected for a seated phone and Joining the room… for a never-seated phone; host return re-arms from the attempt's last grant. Once shown, advice stays through automatic retries and non-relay errors; a non-limited grant, a seat, begin (Try again or a new join), or a terminal state clears it (D-267).

Replace the `IceGrant.ttlS` comment with:

```ts
  /** Grant lifetime in seconds; clients refresh 30 s before expiry. TURN grants default to
   * 3600 s, STUN-only fallbacks use 30 s and withheld grants (`limit-reached`) 60 s. Zero means
   * no expiry: unconfigured local mode or the empty POST /rooms creation reply (ignored by
   * pairing clients); credentials are issued on the authenticated host WebSocket upgrade. */
```

### Round-6 checks and Close-out

All commands ran one at a time with `VITEST_MAX_WORKERS=2` and
`PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false`.

- `phone-relay.test.ts`: 6 passed; `phone.test.ts`: 115 passed;
  `room-object.test.ts`: 47 passed. Earlier targeted failures were corrected before passing.
- `tsc -b tsconfig.build.json`: passed.
- ESLint on the five changed TypeScript files: passed after removing an unnecessary optional chain.
- Design lint: passed, 713 files scanned.

No combined suite, git, commit, install, network, DOM/browser test, tracker, contract,
ARCHITECTURE or lockfile edit. No UAT evidence was produced. Requests: integrator applies
these two exact doc replacements, reviews the changes and handles real-service checks 1–7
and advice screenshots. NET-003/NET-004 remain in progress pending integration/UAT.

## Round 7 — NET-003, NET-004 (D-250, D-267, D-372)

- Must-fix 1: removed both host-absence `cancelConnecting()` calls in
  `apps/web/src/phone.ts:228`. The original join's 15 s window keeps running regardless
  of host presence; `relayAttemptEnded` still gates the early relay-specific flip.
  Restored `onHost(false)` in both REL-006 timeout tests (`phone.test.ts:318`, `:350`)
  and the retry assertion that the active old dial closes. The integrated host-absence
  cases (`phone-relay.test.ts:61`) now check no early advice after the drop, connecting
  at 14.999 s and plain advice at 15 s from the join for never-seated phones. Seated
  phones retain Host disconnected until the host returns and the limited attempt ends.
- Must-fix 2: `clearRelayAdvice` (`phone.ts:216`) returns unless relay advice was shown,
  and publishes its replacement immediately. Non-limited grants leave plain D-267 advice
  intact. The new real-driver regression (`phone-relay.test.ts:106`) reuses review 7's
  Clock/MemoryStorage and scheduled non-limited joined setup with the host present:
  advice remains through automatic retries to 32 s and Try again starts a new dial.
- This section supersedes round 6's host-absence timer cancellation and its claim that
  non-limited grants clear all advice. D-267 is unchanged.

### ARCHITECTURE replacement for the integrator

Replace the Relay **Phones** bullet with:

> - **Phones.** When an attempt ends with a limited grant, the host was present and control never opened, the phone shows D-250's same-Wi-Fi advice with Try again, whether or not it was seated before. Host absence keeps Host disconnected for a seated phone and prevents early relay advice; host return re-arms from the attempt's last grant. For a never-seated phone, D-267's 15 s window runs from the start of a join regardless of host presence. Once shown, advice stays through automatic retries and non-relay errors; a non-limited grant clears relay advice; plain D-267 advice stays. A seat, begin (Try again or a new join), or a terminal state clears advice (D-267).

### Checks, Close-out and Requests

Checks used `VITEST_MAX_WORKERS=2`, `PNPM_CONFIG_VERIFY_DEPS_BEFORE_RUN=false` and
ports 5100/5101/5102. Final results:

- `phone.test.ts`: 115 passed. The first run exposed the active-dial close assertion;
  corrected and rerun successfully.
- `phone-relay.test.ts`: 7 passed. The first run's extra close-count assertion assumed
  an active attempt at 32 s; removed it because the driver is between attempts then.
  The required new-dial and advice assertions pass.
- `phone-browser.test.ts`: 10 passed (unit tests, no browser launched).
- `phone-integration.test.ts`: 3 passed.
- `tsc -b tsconfig.build.json`: passed.
- ESLint on the three changed TypeScript files with zero warnings: passed.

Close-out: both review-7 must-fixes implemented within the allowed lane. No git, install,
network, DOM or browser run; no ARCHITECTURE, decision, tracker or contract edits, and no
UAT evidence produced. Requests: integrator applies the replacement bullet, independently
reviews and handles the outstanding real-service/UAT checks. NET-003/NET-004 remain in
progress pending integration/UAT.

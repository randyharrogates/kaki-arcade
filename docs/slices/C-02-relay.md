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
- Unconfigured dev grants retain TTL zero. Degraded and withheld grants have a 60 s TTL.
  Netcode also refreshes legacy withheld grants with TTL zero, 30 s before expiry.
  The browser host checks renewal every 15 seconds, including with no phones present.
  Grants for join/relay messages and authenticated host upgrades are fetched before the
  critical section. apply reconciles current presence and sends synchronously inside it;
  grants with no remaining recipient are discarded. RoomObject regressions cover a closing
  phone, departing host and host reconnect/drop during pending grant work.
- Phone advice is selected only by unreachable('relay-limit-reached'), forwarded by the
  browser adapter before reconnect error handling. Joining with a withheld grant never
  selects it. Negotiation timeout/failure maps only before the control channel ever opens;
  a later failed connection does not blame relay. Exact copy is retained through retry wait:
  **“Join the same Wi-Fi as the big screen.”** No layout or style changes.
- Usage snapshots are not written after room expiry. Meters remain per room for v1,
  each querying the same account/key aggregate. Known limit for Randy: D-121 requires one
  analytics reading per new room; room creation therefore exposes the account analytics API
  to a room-rate request load, without shared caching across rooms. A shared meter is a later choice.

## Configuration

Environment only: TURN_KEY_ID, TURN_API_TOKEN, TURN_ACCOUNT_ID, TURN_ANALYTICS_TOKEN,
TURN_TTL_S (3600, bounded 1–86400), TURN_LIMIT_GB (800 decimal GB),
TURN_USAGE_CACHE_S (600, minimum 1), TURN_USAGE_GRACE_S (1800).
Missing credential bindings mean local STUN-only mode. No dependency, deployment binding,
secret, lockfile, protocol contract or shared tracker was changed.

## Validation

Only the requested commands are used: `pnpm exec vitest run apps/signal packages/netcode apps/web`,
`pnpm exec tsc -b tsconfig.build.json`, ESLint on changed TypeScript files and
`pnpm run lint:design`. No full verify, network requests, UAT or evidence writes.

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
  opening deadline. Slow requests fall back to STUN with TTL 60 s for later refresh;
  pending grants remain shared until settled. A join arriving at 2.4 s completes by 2.9 s.
- No protocol contract, shared tracker, dependency, deployment or network operation changed.

Round-4 checks: **666 tests passed in 35 files** with
`VITEST_MAX_WORKERS=2 pnpm exec vitest run apps/signal packages/netcode apps/web --exclude '**/*.dom.test.ts'`.
`pnpm exec tsc -b tsconfig.build.json`, ESLint on the seven changed TypeScript files,
and `git diff --check` passed. No full verify was run. Local test and mutation logs
are saved under `uat/evidence/C-02-relay/round-4/`. Integrator review and the real-service
checks in Requests remain outstanding; this round does not mark the issue done.

Round-4 staging was blocked: git could not create the parent repository's
`.git/worktrees/C-02/index.lock` (Operation not permitted). No round-4 commit was
created. The integrator must stage and commit the changes; intended commit:
`fix(relay): validate before credentials and preserve restored meter gate (NET-003, NET-004, DATA-005; C-02)`.

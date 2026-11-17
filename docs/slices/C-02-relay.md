# C-02 — Relay

## Goal and requirements

Implement NET-003 and NET-004: short-lived Cloudflare TURN access, monthly usage cut-off,
and the phone's same-Wi-Fi connection message. Preserve NET-001/002 (no gameplay through
signalling) and DATA-001/003/005 (no identifying telemetry, credentials kept private).
The PRD has DATA privacy requirements rather than separate PRIV/SEC IDs.

## Built

- `apps/signal/src/core/relay.ts`: `TurnProvider` and `UsageSource` interfaces, Cloudflare
  implementations, and a stale-while-revalidate usage meter. The room adapter requests a
  fresh grant for each successful host socket acknowledgement, phone join and relay refresh.
  HTTP room creation returns STUN; its subsequent authenticated socket receives the grant.
  Core room transitions accept an injected grant for deterministic tests. No gameplay changes.
- Credential POST: `https://rtc.live.cloudflare.com/v1/turn/keys/<key-id>/credentials/generate-ice-servers`,
  bearer token, JSON `{ "ttl": <seconds> }`. Credentials are validated against the existing
  wire validator and combined with Cloudflare STUN. Cloudflare’s six-URL entry is split
  into entries within the protocol’s four-URL bound, retaining every transport. HTTP, malformed payload and fetch errors
  degrade to STUN. Both external requests have a 2.5-second timeout. No credential is stored
  in room storage or logs; only fixed anonymous operational messages are logged.
- Analytics POST: `https://api.cloudflare.com/client/v4/graphql`, account and TURN key filters,
  `callsTurnUsageAdaptiveGroups`, monthly UTC start through current time, aggregate
  `sum.egressBytes`. Egress is the billed byte metric; ingress plus egress would double-count
  traffic. No username, nickname, address or per-player dimension is queried or stored.
- At usage strictly above the configured limit, grants contain STUN only and the existing
  `limit-reached` flag. Direct connections remain possible. Existing grants are not revoked.
  Account/key totals come from Cloudflare, not local per-room counters.
- On phone negotiation timeout or failure with that flag, netcode emits `relay-limit-reached`.
  The existing phone status area says **“Join the same Wi-Fi as the big screen.”** The PRD
  specifies the instruction, without a longer verbatim sentence. Message delivery precedes
  close/retry callbacks; the outer reconnect deadline also retains the joined relay flag.
  The advice remains visible during subsequent attempts until
  a seat succeeds or another failure reason replaces it. No layout/styling changes.
- Reconnects/new offers refresh grants when within 30 seconds of expiry, using the existing
  `relay`/`ice` exchange before constructing the replacement peer. Existing open links are
  untouched. The existing three-second refresh fallback remains; a fresh signalling join
  always receives freshly minted credentials when usage permits.

## Configuration (environment bindings only)

| Name | Meaning / default |
|---|---|
| `TURN_KEY_ID` | Cloudflare TURN key ID |
| `TURN_API_TOKEN` | Secret token authorised to generate credentials for that key |
| `TURN_ACCOUNT_ID` | Account containing that key, for analytics |
| `TURN_ANALYTICS_TOKEN` | Secret API token with Account Analytics permission |
| `TURN_TTL_S` | Credential TTL; 3600 seconds (architecture specifies no numeric TTL), bounded to 1–86400 |
| `TURN_LIMIT_GB` | Monthly decimal GB limit; 800 (800,000,000,000 bytes) |
| `TURN_USAGE_CACHE_S` | Analytics refresh interval; 600 seconds, minimum 1 second |
| `TURN_USAGE_GRACE_S` | Additional stale-data grace after cache freshness; 1800 seconds |

Missing key/token means local STUN-only mode and one fixed log line per object activation.
A partially configured analytics source fails closed, rather than issuing unmetered TURN.

Joins read cached state immediately; analytics runs under `waitUntil` with one request in
flight per room object. A known under-limit reading permits issuance for cache time plus
configured grace after its sample time. Failures never extend that deadline. Unknown usage
(first activation or a new UTC month) withholds TURN until the first successful reading;
this is deliberately stricter than grace for known usage. The initial affected join may need
one retry after the background reading. Successful new readings recover service. Usage is
monotonic within the month; month rollover discards the previous month's reading. Only
month/bytes/sample time/next refresh time are persisted under `relay-usage`, so hibernation
cannot restart the grace period. Expiring the room deletes this cache too.

This is an analytics-based issuance cut-off, not an exact billing cap: analytics delay,
cache/grace intervals and already-issued credentials allow overshoot. Caches are per room;
all query the same account/key aggregate. No scheduled Worker or deploy binding was added.

## Acceptance and validation

Vitest uses fake fetches and usage sources throughout. Coverage includes POST shape, TTL,
secret-free logs, provider errors, missing bindings, UTC month rollover, cache deduplication,
limit equality/overage, grace expiry/recovery, restored cut-off state, GraphQL shape/errors,
core join/refresh, real room adapter joins with fake Cloudflare responses below/above the
limit, client error mapping/order, and reconnect refresh before expiry.

Permitted checks: `pnpm exec vitest run apps/signal packages/netcode`,
`pnpm exec tsc -b tsconfig.build.json`, ESLint on changed TypeScript files, and
`pnpm run lint:design`. Final results recorded below. Full verify and UAT belong to Claude.
No evidence files were written, no real Cloudflare API request was made, no deploy occurred,
no secret or `.dev.vars` was created/edited, no dependencies/configuration changed, and the
changes are uncommitted as requested.

## UAT for the integrator

Use a fake analytics source or seeded cache to cross 800 GB. Join a phone with a direct path
and verify seating still succeeds. Block direct paths, withhold relay, and verify the exact
same-Wi-Fi message in the existing phone status area through a retry. Restore under-limit
usage in a new test month, verify TURN credentials reach both peer configurations, and
simulate a reconnect within 30 seconds of expiry. Real TURN behaviour and analytics require
Randy's credentials and explicit staging deploy approval; local fakes do not prove either.

## Requests

Randy decides whether to supply the TURN key/API token and Account Analytics token, and
whether/when to deploy. Claude must configure the environment and perform the existing
C-03 local server smoke, full verify, independent review and visual UAT before merge.
The allowed check list for this brief excluded server smoke/UAT here.

Before deployment, confirm actual pricing/free allowance: the architecture records a
1,000 GB free allowance checked 2026-11-15; the current public TURN overview describes
$0.05/GB outbound and free usage with SFU. No budget or architecture document was changed.

API references checked read-only (no account API calls):
[credentials](https://developers.cloudflare.com/realtime/turn/generate-credentials/),
[analytics](https://developers.cloudflare.com/realtime/turn/analytics/),
[service/pricing](https://developers.cloudflare.com/realtime/turn/).
The account-specific GraphQL schema/permissions and real metering remain unverified locally.

## Close-out

NET-003/004 implementation and automated coverage are ready for integrator review; not
marked done without Claude's review/UAT. Code: `apps/signal/src/core/relay.ts`,
`apps/signal/src/core/room.ts`, `apps/signal/src/room-object.ts`,
`packages/netcode/src/peer.ts`, `packages/netcode/src/transport.ts`, and phone connection
message handling. Tests: `apps/signal/src/core/relay.test.ts`,
`apps/signal/src/room-object.test.ts`, `packages/netcode/src/relay.test.ts`,
`packages/netcode/src/review-r2.test.ts`. Evidence: intentionally none under this brief.

Final permitted checks: **351 tests passed in 15 files**; build typecheck passed; ESLint
on every changed TypeScript file passed; design lint passed (325 files).

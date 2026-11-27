# T-50 — Wok Kaki star factors

**Requirements:** TR-005, TR-006, TR-054. Decision D-552, approved by Randy.

Use the approved star factors for 1–8 cooks. Preserve order arrivals, queue
capacity and average-crew accounting. Leave saved best stars on the host.

## Acceptance and evidence

- `orders.test.ts` pins the eight approved threshold sets and all eight existing
  order intervals. It also checks a 1.5-cook average and a custom level base.
- The seeded T-16 matrix checks production stars against the approved table.
  The existing larger-crew regression runs as a normal assertion.
- The T-19 browser scenario earns a star against the live kitchen threshold,
  finishes a natural round and verifies the star survives replay and host reload.
- Human calibration is tracked in OQ-032.

## Close-out

Implementation in `games/tabao-rush/src/rules/orders.ts`. Adjusted the relevant
Node tests and `uat/slices/T-19-wok-coverage.mjs` for the approved rules.

## Requests

Run the T-19 star persistence scenario in the next main-branch UAT batch.

Review: clean. Independent review checked the seeded matrix, threshold boundaries and the live T-19 expiry reserve.

The integrated T-19 run completed the natural round with 367 points and one star. Captures 68–71 show zero stars before play, one star at results, and one star on the picker before and after reloading the host. Human calibration of difficulty remains under OQ-032. [Paired round and reload](../../uat/evidence/T-19-wok-coverage/ring-final-1127/REPORT.md)

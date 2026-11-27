# T-51 — Stable bot badges when a watcher joins

**Requirements:** TR-053 and TR-056.

Batch 18 X-13 stills 89 and 91 show a running versus match relabel Bot 5 as
Bot 7 when a late phone claims seat 5. The game keeps the same two bots, but the
TV reads the reassigned simulation seat as the bot's label.

## Acceptance and evidence

- A late phone occupies its own seat and watches until the next round.
- A relocated bot keeps its original TV number and its current kitchen. Its
  cook badge, acceptance numeral and target tint keep referring to the same number.
- A second relocation also preserves the original number. The retained bots and
  unique room seats are checked in `games/tabao-rush/src/rules/versus.test.ts`.
- `games/tabao-rush/host/screen.test.ts` checks the badge raster. The X-13 versus
  UAT checks the bot numbers before and after a late join and captures both TV
  states.

## Close-out

The original number is retained on the Wok Kaki participant if a phone claims
its seat. Simulation seat assignment and inputs still follow the normal path.

## Requests

Run the X-13 late-watcher scenario in the next main-branch UAT batch.

The versus and screen tests passed all 94 cases. The station glow tests passed, and all 31 target-highlight cases passed using Python 3.11 with Pillow for the raster fixtures. TypeScript, ESLint and the design lint passed.

Review: clean. Independent review checked successive seat claims, bot identity, kitchen ownership, TV labelling and target tint.

The integrated X-13 run completed the three-against-one scenario, including bot top-up, a fifth phone joining as a watcher, and cleanup. The paired host and phone captures retained the original bot numbers. [Host after the late join](../../uat/evidence/X-13-wok-kaki-versus/timber-versus-1127/97-host-tv-mid-round-watcher-bots-retained.jpg)

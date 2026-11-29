# LL-34 · Controller crew selection

Requirements LL-001, LL-006 and LL-008.

## Close-out

Each phone uses its stick and circle button to choose a mover on the TV. The phone heading identifies the focused mover and reports a ready or occupied choice. The TV shows the corresponding seat pin, claim and controls.

The crew selection, four-crew and conformance suites passed 20 tests. TypeScript, changed-file ESLint and design lint passed. The crew UAT and the shared setup used by co-op, versus and four-crew runs now follow the actual TV cursor using phone controller inputs.

## Requests

Review the paired-phone picker, simultaneous claims, reconnect and entry into a four-crew job during the main UAT batch. Align the existing tap wording in the protected Lift Lobby rules with the controller interaction.

Review: clean

[Integrated browser playtest](../../uat/evidence/LL-10-crew-playtest/stick-crew-nov29/REPORT.md). The integrator inspected the captured TV and phone screens.

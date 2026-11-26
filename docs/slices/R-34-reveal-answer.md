# R-34 Rabakz reveal answer labels

RZ-031, PLAT-022 · D-312

## Close-out

D-312 and the R-19 brief identify the locked-out phone's choice as “Your answer: …”. On a Right or Wrong reveal the private panel now uses that wording for the player's own submitted option, beneath Points, Streak and Score. A skipped or unanswered question has no chosen-answer line.

The rules test covers a winner, a wrong responder, an idle player and a leader skip. The R-19 paired-phone script checks the exact submitted option on each answering phone in free-for-all and team play. The browser fixture exercises both reveal outcomes with long bank options, the shipped fonts and the 667 × 375 landscape viewport, and checks that the full label fits inside its visible block.

The 41 rules tests and the focused Chromium scenario passed. I inspected both 667 × 375 captures. Each complete answer wraps to two lines above the wake hint, clear of the face controls. [Right reveal](../../uat/evidence/R-34-reveal-answer/reveal-right-667.png) and [Wrong reveal](../../uat/evidence/R-34-reveal-answer/reveal-wrong-667.png). Root, game and web TypeScript builds, changed-file ESLint, design lint and the whitespace check passed.

## Requests

Run R-19 in the next main-batch UAT to record the two updated reveals on paired phones.

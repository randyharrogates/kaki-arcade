# R-35 Paired reveal assertion during crossfade

RZ-031, PLAT-022 · R-34

## Close-out

In the paired R-19 free-for-all, the transition from Locked out to Wrong briefly contained two spans reading “Your answer: Monkey”. Playwright reported two matches and identified the incoming one inside the accessible “Private display” region. The controller marks outgoing layout copies and private blocks inert and hidden from accessibility, then removes them when the fade ends. The settled [Wrong](../../uat/evidence/R-19-rabakz-phone-polish/reveal-3p-1127/06-phone1-ffa-wrong.jpg) and [Right](../../uat/evidence/R-19-rabakz-phone-polish/reveal-3p-1127/07-phone2-ffa-right.jpg) captures each show one labelled answer.

The paired check now scopes the exact answer to the accessible private region and its direct live blocks on each responding phone. Strict element resolution and visibility still apply, including during the pulse. Three focused controller crossfade tests, the script syntax check, TypeScript, ESLint, design lint and the whitespace check passed.

## Paired acceptance

The integrated three-phone Chromium run completed both the free-for-all and the two-against-one team match without soft or independent step failures. On the free-for-all phones the wrong responder saw “Your answer: 901” and the winner saw “Your answer: 1066”. In team play the red phone showed “Your answer: Bats” and the blue phone showed “Your answer: Rabbits”. The settled images show one answer beneath the score, clear of the face buttons. The automated check also resolved each answer during the transition. [Paired report and phone captures](../../uat/evidence/R-19-rabakz-phone-polish/reveal-3p-r2-1127/REPORT.md)

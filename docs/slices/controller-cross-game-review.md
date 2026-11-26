# Standard phone controller across games

CTRL-001 and CTRL-002. Reviewed 26 November 2026 against main at 581b45bf2.

The shell filters controls by audience before completing the layout. Each missing
face and the missing stick get disabled slots. Wok Kaki declares its movement and
actions in the round module. Ali Bomb selects a private grid for an unlocked
pick. Rabakz selects a private answer panel for an eligible player during a question.

The eight tests in `packages/controller-kit/src/standard-controller.test.ts`
passed on the review checkout. They compare all five control rectangles across
active, idle and private-stat states and check the space above the stick for
Ali Bomb's five reveal cards.

## Browser evidence

- K-04, `uat/evidence/K-04-layout-engine/batch7i-1p-1124/`. Reviewed all 65 image files, including both answer transition strips. Stills 01–15 show the console, Wok Kaki's active controls, Ali Bomb's private grid and Rabakz's answer pad. In 28–29 and 43–44 the disabled faces remain visible in grey. The later standalone fixture screens exercise individual layout parts.
- K-05, `uat/evidence/K-05-private-panel/rerun2-1124/`. Reviewed all 43 image files. Stills 13–17 show the private text and score alongside the picker at 667 × 375. The last three strips show the card turn and private content crossfades.
- Ali Bomb, `uat/evidence/P-07-full-match/batch6-3p-1124/`, stills 02, 11 and 22. The timer, locked message and five reveal cards each leave room for the same disabled stick and faces.
- Rabakz, `uat/evidence/R-08-full-match/batch5-1p-1124/`, stills 11 and 13. The reveal score sits between the controls. Choose and Back become active at the scoreboard in the same positions.
- Wok Kaki's live tutorial and versus controller states were also reviewed in `docs/slices/batch18-review.md`.

Review: clean. Codex inspected the game phase declarations, shared audience filtering, placement tests and browser evidence for CTRL-001 and CTRL-002.

## Remaining device checks

CTRL-007. K-06 batch7i stills 01, 02 and 08 show the enable prompt, Circle fallback and enabled tilt. T-10 batch 18 still 02 shows the tutorial fallback. K-06 supplies the permission grant and sensor samples. The native iPhone grant and refusal paths still need K-07 over HTTPS (OQ-064).

CTRL-009. C-27 batch11 still 02 shows the keyboard cook in a running kitchen. C-12 batch10 still 13 shows the join hint with an emulated pad. The remaining evidence is a held keyboard input moving the cook during play and a physical gamepad acting as an extra player.

## Optional controls and touch targets

CTRL-003. In K-06 batch7i, tilt reached host axes 2/3, shake reached bit 11, and a trusted right-swipe reached the host. Stills 08, 10 and 14 show the enabled states. K-05 k17r9 still 09 shows private text and cards. K-04 batch7i still 14 shows four answer choices. Physical permission remains a separate CTRL-007 check.

CTRL-005. The K-04 batch7i measurements cover the console and all three games at 844 × 390 and 667 × 375. The minimum target measured 55 × 55 CSS pixels. K-04 still 07 and the host input record establish simultaneous stick, Cross and Circle. The K-02 batch3 tracking and release strips show direct thumb travel and release at both widths. The axis assertions cover tracking and centre return.

Review: clean. Independent reviews in K-19 and K-22 cover these controls. The integrator checked the retained browser reports, motion states and tracking captures on 26 November 2026. Native wake lock and vibration remain for CTRL-004 and CTRL-006.

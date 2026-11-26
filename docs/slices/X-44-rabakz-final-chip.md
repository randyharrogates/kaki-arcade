# X-44 · Rabakz final-round room code

PLAT-034. In C-29d’s production baseline `codex-baseline-3p-1126`, stills
41–44 show “Scoreboard after question 5”. That scoreboard and the final podium
share the `.rz-results` class.

## Close-out

C-29d now keeps both scoreboard captures in normal and reduced motion, then
continues with the paired leader through the remaining questions. Exact headings
and the active Rabakz frame distinguish the intermediate scoreboard, the
four-second “Final round” card before question ten and the “Final results”
podium. The podium must contain a player. The platform’s results screen has
its own identity.

The final-round card must show the grouped code alone at 1920×1080 and 1280×720.
The X-31 resize sampler watches the real 1920→1280 change for at least 377 ms,
including centre hit tests while the clock runs. The stable podium is captured
at both sizes in normal and reduced motion. The host enables its in-play chip
only while the room is playing or paused.

Targeted checks passed: 13 tests across the Rabakz stage and shared resize
sampler, TypeScript build, ESLint on all changed source files and design lint
(843 files). The regression exercises the baseline’s false-positive scoreboard
and rejects an outgoing podium, wrong heading, missing podium players or
generic shell results as final-podium evidence. Every labelled results still checks
its stage before and after the screenshot. Final-card setup, live resize and
stills record failures while preserving the subsequent podium checks. A
regression advances the stage during a screenshot and confirms the harness
records that failure and takes all four podium stills.

## Requests

Run C-29d on main with three phones, production and frames. Inspect the
scoreboard, final-round code and final-podium captures at both sizes, and the
recorded live resize sample. The branch has no new browser evidence.

Review: clean. Independent re-review confirmed each labelled screenshot checks its stage before and after capture. A failed final-card capture preserves all four later podium captures.

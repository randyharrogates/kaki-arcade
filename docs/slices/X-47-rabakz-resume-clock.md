# X-47 · Rabakz question clock after Resume

NFR-TEST, RZ-013, PERF-023. Batch 19 finished the TV Resume click in 39.7 ms.
The next 600 ms clock advance exceeded its 15 s wall budget. Failure still
40 shows question one after the pause panel closed.

## Close-out

Rabakz schedules the next question timer update on a whole-second boundary.
A paused question can resume with a fractional millisecond offset because the
simulation runs at 60 Hz. With a 20 s question resumed 31 steps in, the installed
Playwright 1.64 clock starting at 60,000 ms repeatedly dispatched the old
callback at 60,483.33333333333 ms. The remaining delay of roughly 3.64e-12 ms
rounded back to the same timestamp. A bounded native reproduction stopped it
after five identical dispatches. Rounding the delay upwards to a whole
millisecond schedules one wake at 60,484 ms and completes the 600 ms advance.
The regression covers the residual, the first fractional wake and an exact
second. C-29d retains the Resume click, the clock advance and its wall budget.

Wok Kaki still 17 shows 988 points with three seconds left on the kitchen clock.
The shell prewarms Results under an inert wrapper and can expose it to visual
layout behind the kitchen. C-29d had checked the main element itself for the
inert attribute. Its request observer now treats a prepared or outgoing
Results layer under an inert ancestor as part of play. The runner keeps the
near-end still, awaits active Results within the original natural-round budget,
reads the positive score there and captures it before ending request observation.
The near-end still uses immediate capture. A visible, active kitchen canvas and
the absence of active Results must hold on both sides of the screenshot. A missed
window, screenshot failure or transition during capture records a soft failure
and the runner continues collecting the score, Results screenshot and requests.

The three targeted native test files passed (153 tests total), along with the
TypeScript build, changed-file ESLint and design lint.

## Requests

Independently review, run the rendered question timer test, and run C-29d on
main. Inspect the separate near-end kitchen and scored Results stills and the
1920 request log through foreground Results. Verify the resumed question,
scoreboard, final-round card and podium captures. Batch 19 evidence is preserved.

Review: clean. The independent reviewer checked the corrected fractional wake delay, foreground Results selector and strict pre/post phase checks for the immediate near-end kitchen screenshot. The integrator ran the real Chromium question-timer DOM test successfully in the issue checkout. The corrected production flow still needs C-29d on main.

Production acceptance passed. See `uat/evidence/C-29d-production-chip/codex-batch20-3p-1126/REPORT.md`. All 52 captures reviewed. The scored kitchen had zero new app requests through foreground Results. Rabakz completed Resume and displayed the correct scoreboard, final-round and podium stages.

# R-36 · Rabakz solo Teams selection

RZ-012, PLAT-025, NFR-TEST. The one-phone R-04 run `setup-solo-1127` completed the 30-question match and restored its settings. Its final assertion expected the TV Teams row to omit `data-focused` while Questions held focus. The TV rendered `false`.

## Close-out

D-359 includes Teams among the Rabakz settings rows navigated with Up and Down. RZ-012 allows team mode with two to four players and requires free-for-all with one. The host uses the game’s team support to include the row in navigation and the playing seat count to reject a solo toggle. The solo leader can focus the row to read “Off · Teams need 2 players”.

R-04 now uses the real phone remote to focus Teams, checks the TV explanation and phone status, and captures both screens. It presses Circle once, checks that the phone sent the Enter action, moves down to Start on the same ordered control channel, and checks that Teams stayed off. The host regression runs with one connected phone. It walks the rows, attempts Left, Right and Circle, and verifies focus, mode, the reason and subsequent navigation.

The three targeted native files passed (100 tests): game setup, TV selection and the UAT remote helpers. The TypeScript build, changed-file ESLint and design lint passed.

## Requests

The one-phone R-04 repeat on local main completed all 290 steps. The 35 captures cover setup, starting the selected 30-question match, retained settings on return, the leader reload and the focused solo Teams row. The TV explained the two-player minimum, the phone showed Teams off, and the next Down input moved focus to Start after the refused toggle. The harness recorded the two expected host-clock transport events and zero unexpected errors or failed checks. [Paired report](../../uat/evidence/R-04-setup/recipe-work-integrated-1127/REPORT.md)

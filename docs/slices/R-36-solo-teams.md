# R-36 · Rabakz solo Teams selection

RZ-012, PLAT-025, NFR-TEST. The one-phone R-04 run `setup-solo-1127` completed the 30-question match and restored its settings. Its final assertion expected the TV Teams row to omit `data-focused` while Questions held focus. The TV rendered `false`.

## Close-out

D-359 includes Teams among the Rabakz settings rows navigated with Up and Down. RZ-012 allows team mode with two to four players and requires free-for-all with one. The host uses the game’s team support to include the row in navigation and the playing seat count to reject a solo toggle. The solo leader can focus the row to read “Off · Teams need 2 players”.

R-04 now uses the real phone remote to focus Teams, checks the TV explanation and phone status, and captures both screens. It presses Circle once, checks that the phone sent the Enter action, moves down to Start on the same ordered control channel, and checks that Teams stayed off. The host regression runs with one connected phone. It walks the rows, attempts Left, Right and Circle, and verifies focus, mode, the reason and subsequent navigation.

The three targeted native files passed (100 tests): game setup, TV selection and the UAT remote helpers. The TypeScript build, changed-file ESLint and design lint passed.

## Requests

Independently review, then rerun R-04 with one phone on main. Inspect both focused solo Teams captures and the successful navigation to Start.

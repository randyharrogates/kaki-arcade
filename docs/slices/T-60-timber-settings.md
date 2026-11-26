# T-60 — Wok station hints in game setup

Requirements TR-036 and DATA-002. Depends on T-58 for the game schema.

## Close-out

The host validates Wok selections at cold startup using the game’s settings-only module.
It accepts the empty settings object written before T-58 and both explicit boolean values.
Match preparation fills the missing field from the installed schema. Explicit values
still undergo field validation. The normal Start path already passes prepared settings
from the level picker to the selected round. The shell derives its menu actions from
the loaded fields.

The picker-host regressions read valid and corrupt snapshots before the registry loads any game,
then separately check restoration and match preparation with the game loaded. The host browser test checks the real Wok setup row order, initial
focus, default Off value and existing geometry at three TV sizes. R-04 drives the
hint setting from Off to On with the remote and captures the TV and phone.

Builder checks passed on the issue branch: 66 targeted tests across picker-host,
session-loading, game-setup and console-e2e, changed-file ESLint, design lint,
and both TypeScript builds.

## Requests

Run `apps/web/src/game-setup-host.dom.test.ts` with T-58 and T-60 together in
the integrator's browser window. Review the R-04 setup stills in the main UAT
batch. Independent review and the shared trackers belong to the integrator.

Review: clean at `c179cb8a`. Integrated locally with the combined first-shift browser checks.

The paired leader changed **Hints in later shifts** from Off to On. Both displays showed On. The later Rabakz category check failed during scrolling and is tracked under R-33. [TV](../../uat/evidence/R-04-setup/timber-settings-1127/07-host-wok-later-shift-hints-on-tv.jpg) · [Phone](../../uat/evidence/R-04-setup/timber-settings-1127/08-phone1-tabao-settings-remote-844.jpg)

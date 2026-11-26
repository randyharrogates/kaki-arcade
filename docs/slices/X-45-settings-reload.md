# X-45 · Host settings after reload

DATA-002 requires scores, stars and settings to be saved on the host device only. X-45 covers the remaining console preferences check.

## Close-out

The dedicated production scenario creates a room and joins one leader in a separate browser context. Starting with the default Auto, 55% Music and 70% Effects, the leader operates the Settings remote to select Full, 60% and 65%. Each input waits for its effect on the TV. The scenario compares browser-computed digests of the phone’s local and session storage before and after the edits and checks both for host records and the legacy sound key.

The scenario reloads the real host page, waits for the original room and leader seat, reopens Settings through the phone, and checks the restored TV controls and the versioned host localStorage record. It checks the canonical host record and phone storage independently on both sides of the reload. After the five required remote actions, assertion and screenshot failures are collected so the remaining checks continue. The two TV stills capture the changed values and the restored values for visual review.

Scores have reviewed evidence under `uat/evidence/R-06-solo-best/round6/REPORT.md` and `uat/evidence/P-05-scores-podium/r9-p1/REPORT.md`. Wok Kaki stars after a host reload have reviewed evidence under `docs/slices/batch18-review.md`, T-19 stills 64–67. X-45 exercises console settings only.

Targeted TypeScript checking of the new slice and its imports, changed-file ESLint, JavaScript syntax, the production flag registration and design lint passed.

## Requests

Queue `node tools/uat/run.mjs X-45-settings-reload --production --phones 1 --timeout-min 5 --max-mb 12 --out <batch>` on main with the next fixes. Independent re-review of the evidence collection changes and production UAT with visual inspection are pending. Keep DATA-002 open until those pass.

Review: clean. Independent re-review checked all three TV settings, the host record, the separate phone store and continuation through independent capture failures before and after the real host reload.

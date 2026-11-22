# A-09-shell-imagery UAT evidence

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs A-09-shell-imagery --phones 8 --timeout-min 20 --max-mb 32 --out rerun16-1123`
Commit: `db5138c98fb6f01b7b40a46cfbcfd9671782e1f1`
Viewports: 1920×1080, 1280×720, 390×844, 844×390

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 853.4 | completed |
| TV game highlight moves | 123.4 | completed |
| TV game highlight moves | 115.6 | completed |
| TV expands game | 164.0 | completed |
| Collapse TV settings | 133.3 | completed |
| TV game highlight moves | 125.3 | completed |
| TV expands game | 168.2 | completed |
| Collapse TV settings | 128.4 | completed |
| TV game highlight moves | 131.4 | completed |
| TV expands game | 173.1 | completed |
| Focus Categories | 132.7 | completed |
| Open TV categories | 130.1 | completed |
| Focus category | 144.3 | completed |
| Focus category | 176.9 | completed |
| Focus category | 177.0 | completed |
| Focus category | 185.5 | completed |
| Focus category | 176.2 | completed |
| Focus category | 169.4 | completed |
| Focus category | 178.5 | completed |
| Focus category | 178.4 | completed |
| Focus category | 185.1 | completed |
| Focus category | 175.5 | completed |
| Open Singapore categories | 144.2 | completed |
| Focus category | 146.9 | completed |
| Focus category | 175.3 | completed |
| Focus category | 167.7 | completed |
| Focus category | 215.1 | completed |
| Toggle Singapore · Life | 130.8 | completed |
| Focus category | 130.9 | completed |
| Focus category | 180.5 | completed |
| Close TV categories | 138.5 | completed |
| Focus Difficulty | 136.6 | completed |
| Focus Difficulty | 213.8 | completed |
| Hard is refused | 127.8 | completed |
| Collapse TV settings | 124.2 | completed |
| TV expands game | 155.2 | completed |
| Collapse TV settings | 131.5 | completed |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV expands game: TV expands game presses: 1
- Collapse TV settings: Collapse TV settings presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV expands game: TV expands game presses: 1
- Collapse TV settings: Collapse TV settings presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV expands game: TV expands game presses: 1
- Focus Categories: Focus Categories presses: 1
- Open TV categories: Open TV categories presses: 1
- Focus category: Focus category presses: 1
- Focus category: Focus category presses: 1
- Focus category: Focus category presses: 1
- Focus category: Focus category presses: 1
- Focus category: Focus category presses: 1
- Focus category: Focus category presses: 1
- Focus category: Focus category presses: 1
- Focus category: Focus category presses: 1
- Focus category: Focus category presses: 1
- Focus category: Focus category presses: 1
- Open Singapore categories: Open Singapore categories presses: 1
- Focus category: Focus category presses: 1
- Focus category: Focus category presses: 1
- Focus category: Focus category presses: 1
- Focus category: Focus category presses: 1
- Toggle Singapore · Life: Toggle Singapore · Life presses: 1
- Focus category: Focus category presses: 1
- Focus category: Focus category presses: 1
- Close TV categories: Close TV categories presses: 1
- Focus Difficulty: Focus Difficulty presses: 1
- Focus Difficulty: Focus Difficulty presses: 1
- Hard is refused: Hard is refused presses: 1
- Collapse TV settings: Collapse TV settings presses: 1
- TV expands game: TV expands game presses: 1
- Collapse TV settings: Collapse TV settings presses: 1

Soft check failures:
None

Independent step failures:
None

Room creation failure diagnostics (console, pairing requests and WebSockets, including timing):
None

Expected errors (count):
None

## Real server

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![01-host-landing-1920.jpg](01-host-landing-1920.jpg) | | |
| ![02-host-landing-1280.jpg](02-host-landing-1280.jpg) | | |
| ![03-host-landing-390.jpg](03-host-landing-390.jpg) | | |
| ![04-host-landing-844.jpg](04-host-landing-844.jpg) | | |
| ![05-host-landing-footer-844.jpg](05-host-landing-footer-844.jpg) | | |
| ![20-host-tabao-rush-picker-1920.jpg](20-host-tabao-rush-picker-1920.jpg) | | |
| ![21-host-tabao-rush-picker-1280.jpg](21-host-tabao-rush-picker-1280.jpg) | | |
| ![22-host-tabao-rush-picker-390.jpg](22-host-tabao-rush-picker-390.jpg) | | |
| ![30-host-tabao-rush-start-1920.jpg](30-host-tabao-rush-start-1920.jpg) | | |
| ![31-host-tabao-rush-start-1280.jpg](31-host-tabao-rush-start-1280.jpg) | | |
| ![32-host-tabao-rush-start-390.jpg](32-host-tabao-rush-start-390.jpg) | | |
| ![40-host-peek-poker-picker-1920.jpg](40-host-peek-poker-picker-1920.jpg) | | |
| ![41-host-peek-poker-picker-1280.jpg](41-host-peek-poker-picker-1280.jpg) | | |
| ![42-host-peek-poker-picker-390.jpg](42-host-peek-poker-picker-390.jpg) | | |
| ![43-host-peek-poker-start-1920.jpg](43-host-peek-poker-start-1920.jpg) | | |
| ![44-host-peek-poker-start-1280.jpg](44-host-peek-poker-start-1280.jpg) | | |
| ![45-host-peek-poker-start-390.jpg](45-host-peek-poker-start-390.jpg) | | |
| ![46-host-rabakz-picker-1920.jpg](46-host-rabakz-picker-1920.jpg) | | |
| ![47-host-rabakz-picker-1280.jpg](47-host-rabakz-picker-1280.jpg) | | |
| ![48-host-rabakz-picker-390.jpg](48-host-rabakz-picker-390.jpg) | | |
| ![56-host-rabakz-settings-loaded-start-1920.jpg](56-host-rabakz-settings-loaded-start-1920.jpg) | | |
| ![57-host-rabakz-start-1280.jpg](57-host-rabakz-start-1280.jpg) | | |
| ![58-host-rabakz-start-390.jpg](58-host-rabakz-start-390.jpg) | | |
| ![65-host-rabakz-refusal-start-1920.jpg](65-host-rabakz-refusal-start-1920.jpg) | | |
| ![74-host-rabakz-held-long-name-start-1920.jpg](74-host-rabakz-held-long-name-start-1920.jpg) | | |
| ![75-host-rabakz-held-long-name-start-1280.jpg](75-host-rabakz-held-long-name-start-1280.jpg) | | |

## Strips

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![12-strip-picker-right-1920.jpg](12-strip-picker-right-1920.jpg) | | |
| ![19-strip-picker-left-1920.jpg](19-strip-picker-left-1920.jpg) | | |
| ![29-strip-tabao-rush-select-1920.jpg](29-strip-tabao-rush-select-1920.jpg) | | |
| ![39-strip-tabao-rush-back-1920.jpg](39-strip-tabao-rush-back-1920.jpg) | | |
| ![55-strip-rabakz-select-1920.jpg](55-strip-rabakz-select-1920.jpg) | | |
| ![66-strip-rabakz-refusal-appear-1920.jpg](66-strip-rabakz-refusal-appear-1920.jpg) | | |
| ![73-strip-rabakz-refusal-clear-1920.jpg](73-strip-rabakz-refusal-clear-1920.jpg) | | |
| ![82-strip-rabakz-back-1920.jpg](82-strip-rabakz-back-1920.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |

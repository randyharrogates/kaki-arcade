# X-54-terrain UAT evidence

Status: **passed automated match and screenshot review**

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Three Chromium phone sessions paired with a Chromium host. Codex reviewed the five captured screens. Physical device acceptance is separate.

Command: `node tools/uat/run.mjs X-54-terrain --phones 3 --out paired-final --max-mb 20`
Commit: `73773500f104902d1436a03247ef0a1f9537c18a`
Viewports: 1920×1080, 844×390

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1182.3 | completed |
| Open TV picker | 128.4 | completed |
| TV game highlight moves | 172.0 | completed |
| TV game highlight moves | 162.4 | completed |
| TV game highlight moves | 169.0 | completed |
| TV expands game | 207.9 | completed |
| Focus Setter turns each | 156.3 | completed |
| Change Setter turns each to 1 | 165.9 | completed |
| Change Setter turns each to 1 | 183.9 | completed |
| Change Setter turns each to 1 | 182.3 | completed |
| Change Setter turns each to 1 | 178.9 | completed |
| Focus Similarity target | 177.5 | completed |
| Change Similarity target to 95 | 178.7 | completed |
| Focus ○ Start | 154.7 | completed |
| Focus ○ Start | 178.8 | completed |
| Start selected game | 152.0 | completed |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- Open TV picker: Open TV picker presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV game highlight moves: TV game highlight moves presses: 1
- TV expands game: TV expands game presses: 1
- Focus Setter turns each: Focus Setter turns each presses: 1
- Change Setter turns each to 1: Change Setter turns each to 1 presses: 1
- Change Setter turns each to 1: Change Setter turns each to 1 presses: 1
- Change Setter turns each to 1: Change Setter turns each to 1 presses: 1
- Change Setter turns each to 1: Change Setter turns each to 1 presses: 1
- Focus Similarity target: Focus Similarity target presses: 1
- Change Similarity target to 95: Change Similarity target to 95 presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1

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
| ![01-host-leader-setup.jpg](01-host-leader-setup.jpg) | Leader configured a 95 target and one turn for each of three seats. | Codex |
| ![02-phone1-private-setter.jpg](02-phone1-private-setter.jpg) | Ari sees volcano and the clue-entry field on the private controller. | Codex |
| ![03-host-one-locked.jpg](03-host-one-locked.jpg) | Two clues remain public and one of two guesses is locked. The answer stays hidden. | Codex |
| ![04-host-simultaneous-winners.jpg](04-host-simultaneous-winners.jpg) | Volcano is revealed and both guessers receive a point. | Codex |
| ![05-host-completed-match.jpg](05-host-completed-match.jpg) | Ari, Mei and Jo share first place with two points each after three rounds. | Codex |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| All three setter rotations complete with private clues, legal answer variants and simultaneous scoring. | Pass | End-to-end assertions and five screenshots above. |

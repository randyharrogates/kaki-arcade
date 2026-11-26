# Rabakz — Game Spec

A trivia night game. A question appears on the TV, everyone answers at once on their phone,
and fast correct answers score most. "Rabak" is Singlish for wild or out of control.

Added to v1 by Randy on 2026-11-16 (D-034, D-035). Requirements here are part of the PRD and
are tracked in `../TRACEABILITY.md`. Point values, counts and sizes were proposed by Claude and
accepted by Randy on 2026-11-16 (D-039); all can be tuned at playtest.

No betting, no wagering of points, no real-money element.

## 1. Rules

**Changed 2026-11-16 (D-046), by Randy:** Rabakz is a buzzer race, not a timed quiz. The first correct answer wins the question; RZ-004 to RZ-008, RZ-012, RZ-013, RZ-031 and RZ-033 were rewritten to match. **Changed 2026-11-21 (D-351), by Randy:** each question now has a visible time limit (RZ-004, RZ-006, RZ-031).

| ID | Pri | Requirement |
|---|---|---|
| RZ-001 | MUST | A match is a fixed number of questions chosen by the leader: **10, 30 or 50** (default 10). The highest total score wins. |
| RZ-002 | MUST | Two question types are mixed in a match: **multiple choice** (four options) and **picture** (an image on the TV with four options). There are no true-or-false questions (Randy, D-049: in a buzzer race one wrong press gives the answer away). There is no type-the-answer question. |
| RZ-003 | MUST | The question and its options are shown on the big screen. Each phone shows one large button per option, carrying the same shape and colour as the option on the TV (no letters, D-050), and the option's text. |
| RZ-004 | MUST | Each question has a **time limit** (Randy, 2026-11-21, D-351): **20 seconds** by default; the leader can choose 15, 20 or 30 seconds before the match (with RZ-010 and RZ-011). Any player may answer at any moment while it runs. A press is that player's answer for this turn and cannot be changed. The big screen and every phone show the time left as a bar that empties, with the seconds left shown for the last 5. When it runs out the question closes: the answer is revealed and nobody scores for it (wrong-answer costs already taken stand). |
| RZ-005 | MUST | While a question is open the big screen shows **who** has answered wrongly and is locked out (seat markers) and marks an option as wrong once someone has chosen it wrongly; a player who has answered correctly is not shown until the reveal (D-101). No answer is sent to another phone. |
| RZ-006 | MUST | A question ends as soon as someone answers correctly. Correct answers that reach the host within **0.25 seconds** of the first correct one count as answered at the same time and all score. A player who answers wrongly is **locked out until every other player has taken a turn** on this question; when every player has answered wrongly, all are unlocked and may answer again. The leader can skip a question, and when the time limit (RZ-004) runs out the game reveals the answer and moves on. The reveal shows the correct option, who chose what, and the points gained. |
| RZ-007 | MUST | Scoring (Randy, 2026-11-21, D-349): a correct answer scores the question's **worth** at the moment the answer reaches the host. The worth starts at **100** and drops in steps that everyone can see on the big screen: to **60** once one wrong option has been marked (RZ-005), to **30** once two have, and to **10** once three have; and, separately, by **10 every 5 seconds** after the first 5 seconds, never below half of its current step (so waiting for others to eliminate options, or simply waiting, scores less). A **wrong answer costs 50 points**; a player's (or team's) total never goes below 0. A skipped question or no answer scores 0. Answers within the 0.25-second window of RZ-006 score the same worth. |
| RZ-008 | MUST | Streak bonus: from a player's third question won in a row, each question they win scores **50 extra**. The streak ends when another player wins a question without them, or they answer wrongly. The phone and the big screen show the streak. |
| RZ-009 | MUST | Final round: the last 1 question of a 10-question match, the last 3 of 30 and the last 5 of 50 score **double**, announced on the big screen before they start. |
| RZ-010 | MUST | Before a match the leader chooses categories: any set of the bank's categories, or Mixed (default). |
| RZ-011 | MUST | Before a match the leader chooses difficulty: Easy, Mixed (default) or Hard. Easy is suitable for children. |
| RZ-012 | MUST | Free-for-all for 1 to 4 players. With **5 or more players the match is played in teams** (Randy, 2026-11-21, D-349): at most **4 teams**, by default teams of two (5–6 players: 3 teams; 7–8 players: 4 teams), balanced automatically and changeable as PLAT-025 says; with 2–4 players team mode is optional with 2 teams. In team mode the points for a question go to the team of the player who won it (once per team, even if two team-mates answer at the same time); the lock-out applies to each player, not to the team. Individual scores are still shown. |
| RZ-013 | MUST | With 1 player the match is a score attack against a personal best saved on the host device, kept separately for each match length. Only the player's first answer to a question can score; after a wrong answer the correct one is revealed. |
| RZ-014 | MUST | A player who joins mid-match enters at the next question with a score of 0. |
| RZ-015 | MUST | No question repeats within a match. Questions recently seen on this host device are avoided until the pool for the chosen categories and difficulty runs out (DATA-002). |
| RZ-016 | MUST | Players level on points at the end share the placing, shown with "=" on the big screen and on phones. In team mode the teams are placed, and teams level on points share the placing (D-221). |

## 2. Question bank

| ID | Pri | Requirement |
|---|---|---|
| RZ-020 | MUST | The question bank ships with the game. Nothing is fetched during a match: every question and image for the match is loaded before the first question. A match's questions and images are at most 2 MB transferred. |
| RZ-021 | MUST | Sources: the Open Trivia Database (CC BY-SA 4.0) for general knowledge, credited on the credits page with our adapted bank offered under the same licence; and a Singapore pack written by Claude, each question carrying a source note and spot-checked by Randy before release. No question is generated at play time. |
| RZ-022 | MUST | Every question has: category, difficulty, type, text, options, the correct option and a source. A build script validates the bank and rejects any question whose text is over 120 characters or whose options are over 40 characters, so everything fits the TV at reading size. |
| RZ-023 | MUST | The bank is screened for a public, all-ages audience: no sexual, graphic, hateful or otherwise unsuitable questions. |
| RZ-024 | MUST | Launch size: at least **1,500** questions in total, including at least **200** in the Singapore pack and at least **60** picture questions. |
| RZ-025 | MUST | Picture-question images are real photographs or photorealistic images, never Blender renders or drawings: freely licensed photographs with the credit their licence requires; an image generated with Codex and checked by a person for accuracy is used only where no suitable photograph can be found. They are loaded before the match. |
| RZ-026 | MUST | The order of options is shuffled from the match seed, and the correct option is equally likely in every position. |
| RZ-027 | MUST | Every question written for Kaki Arcade and added after 2026-11-23 (not from a dataset) tests one **fact record**. A fact record holds the fact as subject, relation and object, at least one source address with the sentence from that source that states it, the date it was checked, and, for a fact that can change, the date it was true as of and a date to check it again. The build rejects an in-house question added after 2026-11-23 with no fact record, or one whose fact record has no quoted source. (Randy, 2026-11-24: amended so the base bank is trusted, D-525.) |
| RZ-028 | MUST | The trusted 2,734-question base is preserved. Each new addition must avoid repeating an existing fact or its reverse, including facts in the trusted base, unless marked as a deliberate variant. A new question is also compared by meaning with every question already in the bank, OTDB questions included, before it is added. A close match is rejected or sent to a person. |
| RZ-029 | MUST | An AI-written question enters the bank only after independent checks by a different model from the one that wrote it: the quoted source states the fact; a second source agrees when the first is not on the top-tier list; every wrong option is wrong; and a solver given only the question and its options picks the keyed answer and finds no second fair answer. Anything that fails goes to a person. A seeded random sample of every batch is read by a person, and the batch's error bound is recorded. |
| RZ-036 | MUST | No question in the bank as of 2026-11-23 (2,734 questions, main `0e852d47`), OTDB and in-house alike, is ever removed by a tool, an intake, a back-fill or an audit; the build fails if any of them is missing. A base question found wrong keeps its id and may be corrected (prompt, options or answer) only with a person's approval, logged in `DECISIONS.md`. (Randy, 2026-11-24, D-525.) |

## 3. Controls

Declared to the controller kit (CTRL-002):

| Phase | Phone shows |
|---|---|
| Setup (leader only) | The leader taps the settings on the phone: length, categories (tabs "Around the world" and "Singapore") and difficulty; teams are chosen in the lobby. Other phones show "⟨leader⟩ is setting up" (D-157). |
| Question | Four answer buttons marked **cross, circle, square and triangle** (the same four shapes as the Wok Kaki buttons, D-050), each with its shape, colour and option text; no letters. After pressing: "Locked in" and the chosen option. |
| Reveal | Right or wrong, points gained, current streak and total. |
| Scoreboard / end | The player's placing and total. Leader: a **Continue** button (words only, no shape, D-222). **Menu** pauses at any time (D-184). |

## 4. Presentation

| ID | Pri | Requirement |
|---|---|---|
| RZ-030 | MUST | The question and options are readable from 3 m (NFR-A11Y), and options differ by shape as well as colour (cross, circle, square, triangle; no letters, D-050). |
| RZ-031 | MUST | The time limit is shown as an emptying bar (RZ-004) that moves steadily and never flashes or shakes. A locked-out player is marked without relying on colour alone, on the TV and on their phone. Motion follows `../DESIGN.md` §3: the reveal uses a mask, scores count up and stop with no overshoot, and a correct answer pulses once. |
| RZ-032 | MUST | A scoreboard is shown after every 5 questions and a podium at the end; in team mode both show team totals first. |
| RZ-033 | SHOULD | Sound effects for an answer, correct, wrong and unlock, with the shared volume controls. |
| RZ-034 | MUST | Players appear as seat number, colour and nickname. Cook characters are not used in this game. |
| RZ-035 | SHOULD | One original music loop, "Kopitiam lo-fi" (the menu's style), plays during the match, with the shared volume controls (Randy, 2026-11-20, D-300, D-314). |

## 5. Why this game is in v1

It is the simplest of the three games and uses the controller's face buttons and private panel
with no art pipeline, so it is a third and cheap proof of the game interface (PLAT-030 to
PLAT-033) and a game the whole room can play in the first minute.

## Rule details (D-071 and D-073, decided under D-057 on 2026-11-16)

- After a reveal the game moves to the next question by itself after 4 seconds. The
  final-round announcement shows for 4 seconds before its first question. The leader continues
  only from the scoreboard (after every 5 questions), which also continues by itself after
  20 seconds.
- Players who are disconnected, or who joined during the question, are not waited for.
- The time limit runs from when the question appears; a wrong answer does not restart it. The hidden 30-second auto-reveal it replaces is gone (D-351).
- When team-mates tie, the team receives the largest of their awards once.
- A question that is skipped or reveals with no winner does not end a streak.
- A player who leaves and rejoins is a new joiner and cannot win the question in progress. A
  player who joins before play starts plays question 1; one who joins during the final-round
  announcement plays its first question.
- Taps in a step are taken in the order received. A skip reveals at once and later taps in
  that step do nothing. A skip has no effect once someone has answered correctly.
- If a multiplayer match falls to one player, solo rules apply from that question.
- Whether a match is played in teams is chosen in the lobby, not in the game's settings.

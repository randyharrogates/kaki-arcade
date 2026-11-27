# Turing Terrain

A rotating setter tries to get close enough to a secret noun to qualify while keeping the room from guessing it. The TV hosts a silent, suspenseful game show. The leader configures the match on their phone. Each player uses their own paired phone as the controller. Only the setter’s phone receives the secret before reveal. Drafts, rejected clues and unrevealed guesses stay off the shared screen. Other players’ controllers receive no private payloads for that seat.

Turing Terrain is a post-v1 game. Its implementation slice is TT-01.

## Match rules

- The arcade leader fixes the target at 85, 90 or 95 for the whole match and sets the number of setter turns per player. The default is five. Rotate through everyone once before repeating the rotation.
- Give the setter a fresh English common noun privately. Start the 60-second clock when the setter can see the word and enter a clue.
- Accept clues of one to three words, including synonyms and proper names. Reject repeats and clues containing the secret or an accepted form as a whole word. Explain rejection privately and keep the clock running. For *harbour*, *port* is legal and *Pearl Harbour* is illegal.
- Reveal each valid clue and its similarity score on the TV in submission order. The first score at or above the chosen target ends clue-giving immediately. Use the same integer for the displayed score and the threshold check.
- If time expires without a qualifying clue, award no points, reveal the word and rotate. Otherwise highlight the qualifying clue and open private guessing for 45 seconds.
- Each guesser can lock one answer. Reveal immediately when all have locked in, or on timeout. A blank counts as a miss. Match the specific secret, ignoring case and surrounding whitespace and accepting its plural. For *harbour*, *Harbours* wins and *port* misses. Accept standard UK and US variants, using an explicit answer list for each secret.
- Each correct guesser earns one point. If all miss after a qualifying clue, only the setter earns one. All risk settings use the same scoring. No table talk.

## TV and phone direction

Keep the target, phase clock and essential rules visible throughout play. During clue-giving show the word limit, silence rule and timeout consequence. During guessing show the one-guess limit and scoring rule. Keep every clue and its score visible during both phases, including long histories on smaller TVs.

Players stay silent during play. A quiet original suspense score runs on the TV, with a stronger pulse during guessing. On an accepted clue, show its score against the target with one short sound. When a clue qualifies, use a distinct sound, a persistent visual highlight and a phase change on every phone. Show the public lock-in count while keeping guesses private. At reveal, show the guesses together, then uncover the secret and award points. Every sound cue has a visible equivalent. The reveal must also work with reduced motion.

## Local scoring

Run a fixed, versioned embedding model on the stack machine. Score the entire phrase. Phones send free text and do not need model weights. If the arcade is deployed, deploy the scoring service with it. Before selecting a model and score calibration, verify that multiple legal, intuitive clues can reach each target for every admitted secret. Validate proper names, multiword clues, unrelated words and synonyms. The model scores clues only. The game's explicit answer forms decide winners.

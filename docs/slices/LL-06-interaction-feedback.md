# LL-06 · Moving feedback

## Close-out

LL-003, LL-004, LL-005, LL-006 and LL-007. Each crew retains 48 ordered interaction events. Contacts identify a mover or load, the world position and the local end of the object. Lift transfers include both landing positions. Narrow-phase intersection identifies the contact on a rotated load when it hits a jamb. The renderer can use the same end handles and heavy support state as the simulation. The score and results can share inclusive crew-adjusted medal thresholds in elapsed ticks.

The effects bus takes events from this history. Material resonance, the wet floor, a moving dolly and wheel coast change the sound. A repeated obstruction, idle crew or frozen frame stays quiet. Beat timing, the eight stage arrangements and the shared versus music bus are preserved.

Targeted checks passed 26 tests, including six feedback tests, four audio tests, conformance and eight start-to-clear solo controller recordings. The final polygon and lint adjustments passed their focused checks. The web library and test TypeScript builds, changed-file ESLint and design lint passed. A whole-workspace TypeScript run in the dependency-installed scratch checkout also picked up its unrelated external diagnostic script, ll-draw-diagnostic.mjs.

## Reviewer corrections

A blocked lift now wins over the same-tick placement sounds. A controlled placement plays the grip foley immediately and the floor contact seven ticks later, in sync with the rig. A delivery confirmed on that placement shares that timing. An airborne landing sounds on its physics tick. Feet and grounded moving wheels switch to wet accents only on the actual wet apron. A reconnect that leaves a dolly waiting stops the load and emits one settle event. Catch events carry the incoming height. A mover overlapping a released carton can walk outward while all new overlaps, walls and obstacles remain solid.

The preview board now includes the new event sounds, wet and dry motion and a five-second service-lift delivery recorded through the real input and audio paths. Existing stage tracks remain byte-for-byte unchanged. Decoded stereo FLAC peaks were −13.11 dBFS for the service lift and −12.37 dBFS for the versus mix. Both clips have a zero end-to-start sample difference. Stage peaks range from −10.00 to −6.92 dBFS, with a maximum loop discontinuity of one signed 16-bit sample (1/32768). Rendering the controller replay with music muted yielded a linear peak of 0.173204, with effects muted 0.222178 and with both muted 0.

The revised Lift Lobby test run passed 32 checks, including the overlap and timing regressions. The final focused collision and route run passed 16 checks. Full-workspace TypeScript, changed-file ESLint and design lint passed in the dependency-installed checkout.

The final audio regression grips and releases a waiting sofa with a second mover present. Opening the hand alone stays quiet. The weighted placement remains tied to a mover-owned landing.

## Requests

The integrator owns the full main batch check, independent review, sound-enabled TV playtest and capture of the new room and actor motion. Use a recent frame from each crew to consume its event sequence. Use the actual event tick to age effects across pauses and intermittent render frames.

Review: clean

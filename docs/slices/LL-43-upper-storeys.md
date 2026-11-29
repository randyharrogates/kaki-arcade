# LL-43 · Upstairs consignments

LL-003, LL-004, LL-006, LL-009. Lift Lobby Jam and The Last Lorry.

## Close-out

The postal tote starts three metres above the sorting hall. The Wayang gong starts 3.05 metres above the rehearsal stage. Separate east and prompt-side stairs connect the theatre gallery to the crossover and workshop. The same ground coordinates below both decks remain playable. Ground crews can receive a throw over the marked loading lip. Sorting pigeonholes, a lighting rail and the two stair designs distinguish the venues.

The [rendered gallery board](../../design-gate/lift-lobby/art/upper-storeys.webp) compares the full deck with the crew-specific cutaway. Retain slats for an upper mover and hide the portion that would cover a lower mover. Both options use the existing instanced primitives and shader, with no additional mesh or texture downloads. The dispatch gallery draws up to 81 slats; the theatre draws up to 48. The signed-off campaign inputs still complete both jobs at their recorded gold times for one, two, four and eight players. New personal bests use course version seven.

The controller tests climb from spawn to the required upstairs cargo, grip it, and return downstairs. A separate controller replay throws the postal tote off the gallery onto the lower sorting floor. Other tests cover reaching across floors, underside impacts and partial edge support, ground-floor secrets and independent per-crew cutaways.

The paired phone controller walked from the entrance, climbed the gallery, took the postal tote and brought it to the foot of the stairs. Both host captures show the same mover and freight. [Controller playtest](../../uat/evidence/LL-43-dispatch-gallery/tote-downstairs/REPORT.md)

The stage chooser has refreshed photographs at both detail settings. The updated dispatch stage drew 3840 × 2160 pixels in Full detail at desktop scale and on a 1920 × 1080 viewport at double density. Lower detail drew 1920 × 1080 at 4K. [Measured drawing buffers](../../uat/evidence/LL-43-dispatch-gallery/render-buffers.json) · [Native-pixel detail](../../uat/evidence/LL-43-dispatch-gallery/gallery-native-detail.png)

All 261 integrated Lift Lobby and replay tests passed. The game payload measured 7,329,184 gzip bytes against the 8,000,000-byte transfer limit. The full repository lint remains blocked by the separate semantic word game prototype’s table-audio.js project configuration.

## Requests

Physical television picture quality remains for the TV playtest.

Review: clean

# LL-50 · Shift House presentation

LL-001, LL-004, LL-006, LL-007 and LL-009.

## Art and audio brief

Review the game at the distance it is played. The hero image and character selection can carry small facial or clothing details. A mover in a four-crew race needs an identifiable head shape, tool and workwear colour. Furniture has to read both as an object and as a load that a crew can grip. Venue displays need to convey their purpose without obscuring hazard markings. A shift’s backing track should leave space for grips, loads, warnings and the delivery cue.

## Close-out

Eight articulated movers have distinct headwear, workwear and role tools, repeated in their lobby poses, portraits, cover and receipt. Thirteen furniture types and ten venue-specific loads use the same Blender sources for the live meshes and manifest icons. Ten district displays, job photographs and the sixteen tutorial illustrations use the new art. The single-pass lighting rig has five palettes. The public title is Shift House and the game ID remains `lift-lobby`. Auto detail rechecks the revised geometry once on existing TVs.

[Movers before and after](../../design-gate/lift-lobby/art/neighbourhood-crew.webp) · [Furniture, loads and displays](../../design-gate/lift-lobby/art/shift-house-furnishings.webp) · [Venue lighting](../../uat/evidence/LL-50-shift-house/venues.webp) · [All ten workshops](../../design-gate/lift-lobby/art/expanded-workshops.webp) · [Hear the ten arrangements and physical cues](../../design-gate/lift-lobby/audio/index.html)

The ten-stage build measured 7,489,730 bytes gzip (limit 8,000,000). The live WebGL drawing buffer measured 3840 × 2160 at both detail settings. This is a browser measurement. Physical TV viewing distance and speaker playback require a living-room check. [Buffer measurements](../../uat/evidence/LL-50-shift-house/render-buffers.json)

On local main, 325 game and replay tests passed. Four paired browser controllers selected characters, raced, and delivered one carton. Only the delivering team earned 100 points. Both the landing page and picker showed Shift House. [Playtest report](../../uat/evidence/LL-50-shift-house/four-crew/REPORT.md) · [Delivery capture](../../uat/evidence/LL-50-shift-house/four-crew/04-host-green-crew-delivered.jpg)

Review: clean

The independent reviewer checked the art boards, all 44 audio sources, ten loop boundaries, production channel mutes, and the updated Auto-detail cache.

Changed-file ESLint, TypeScript and design lint passed. The workspace-wide verify stopped in ESLint at its Node heap limit. Rerunning ESLint with a larger heap found the existing untracked semantic-game `table-audio.js` outside its TypeScript project.

## Requests

None.

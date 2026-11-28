# LL-20 · Choose a moving job

LL-004 and PLAT-020.

## Close-out

Lift Lobby setup gives the wider TV column to a four-by-two contact sheet. Every job has its own original location photo, number and name. The framed, high-contrast card follows the room’s Job setting immediately when a controller moves left or right. The right column carries the active job, team mode and Start, and the roster stays below both columns. Frozen picker transitions use the same layout.

The browser regression mounts the actual picker at 720p and 1080p, verifies eight visible cards with image area, and checks that moving from First Flat to The Last Lorry moves the selected marker. The production board uses the existing eight thumbnails and adds no asset downloads.

## Requests

Run the paired-controller check on main, including entering The Last Lorry and returning to job setup.

Independent review of `5d6c28784` covered the shared setting, label size and both TV resolutions.

Review: clean

Paired phones selected all eight stages, started job eight at 720p, returned to setup and launched job three. [Integrated playtest](../../uat/evidence/LL-20-job-board/paired-eight/REPORT.md). Workspace verification passed typecheck and stopped on the existing ESLint project-service error in the semantic-word-game audio preview.

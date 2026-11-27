# T-77 · Visible station work

TR-030, TR-031, TR-042, TR-060

## Close-out

Chopping already had a knife stroke. Washing used the cook’s wash clip and most other attended jobs shared the stir clip. The work badge showed progress, but the plate, food and appliance had little visible response. The host now reads the worker, contents, completion state and grill turn from each published station. It animates the rojak ingredients around a fixed plate, sweeps a blade across kaya toast, scrubs the dirty plate under a blue splash and pours brown drops at the kopi station. Pots, rice cookers, woks and grills emit rising steam during cooking. Attended wok food moves with the stir and the first grill turn lifts the satay once.

Manual work settles when the published worker releases the control. Completion and fire terminate the work effect. Reduced motion leaves the existing stationary work ring and progress cells. The new visuals share the station’s preallocated fire sprite and existing atlas pages. The whisk uses a rectangle from the mix glyph on its original texture page. No assets or network requests were added to the game.

The [native-speed 720p loop](../../uat/evidence/T-77-station-animations/work-motion-720.webp) samples mixing, scrubbing and pouring every five simulation ticks (12 frames per second). The [720p worktops](../../uat/evidence/T-77-station-animations/work-720.webp) and [1080p worktops](../../uat/evidence/T-77-station-animations/work-1080.webp) each show three mounted co-op frames, ten simulation ticks apart. [Tutorial grill](../../uat/evidence/T-77-station-animations/practice-720.webp) and [versus cooking and washing](../../uat/evidence/T-77-station-animations/versus-1080.webp) use the practice and Arena 1 cameras. The [water comparison](../../uat/evidence/T-77-station-animations/water-options-720.webp) compares the initial low-contrast gray droplets against the chosen blue sink splash and brown kopi stream. Both alternatives use the same sprite and texture budgets.

The isolated Chromium test uses the actual packed atlases, authoritative public view and mounted renderer, placing ingredients at real station tiles for each snapshot. It checks that frames change at both detail levels, that manual work stops and that reduced motion suppresses the effects. Set KAKI_EVIDENCE_DIR to retain its native-size worktop crops and KAKI_MOTION_EVIDENCE_DIR for the eight consecutive 720p work poses. Workspace typecheck, changed-file ESLint, design lint and the host screen/model tests cover the other fast checks.

## Requests

Integrator to record the visual choice and include the worktop motion in the next main UAT batch.

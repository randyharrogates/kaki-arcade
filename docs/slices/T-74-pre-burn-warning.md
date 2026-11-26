# T-74 Visible pre-burn warning

TR-007, TR-030

## Close-out

A cooked meal approaching its burn deadline now shows the existing ready check beside a filled amber exclamation triangle. The triangle uses the urgent ticket's pictogram and the work ring's amber. The pair fits in the reserved station cue width. One small prepared texture serves all timed stations, including rice, wok, pot and grill. Neither symbol animates during the warning with reduced motion enabled.

The rules' existing warning edge controls the display and its existing audio cue. Food remains collectible throughout the warning. A burnt meal shows the existing square warning plaque, then the flame plaque if the station catches fire.

[Four rendered states](../../uat/evidence/T-74-pre-burn-warning/wok-states.png) compare crops from the actual [720p warning frame](../../uat/evidence/T-74-pre-burn-warning/wok-warning-720.png). The mounted regression loads chopped kway teow into a wok, advances the production simulation and reads the half-detail, reduced-motion framebuffer. It verifies amber pixels beside the still-visible ready check, a stable warning on repeat publication, successful collection, and the alternative burnt and fire outcomes when food is left in place.

The mounted test and all 118 screen and audio tests passed. TypeScript, ESLint and design lint passed.

## Requests

Review the four-state capture and include the change in the combined verification and UAT batch.

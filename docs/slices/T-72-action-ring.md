# T-72 Station action ring

TR-030, TR-031, TR-042

## Close-out

The approved clockwise gold ring shows progress in eighths around the ticket's operation symbol. Chop uses the same cleaver atlas art as the order. Wash, timed appliances and plate assembly use their corresponding symbols. Empty stations hide the overhead square. Completed work keeps the existing checkmark until collection or a change to a hazard state. The cabinet-front station signs and danger cues keep their independent meaning.

The renderer repaints the retained station texture when the displayed eighth or station state changes. The screen regression counts eight uploads across 800 raw progress changes. The ring stays still between updates in both motion settings.

The mounted test drove Chop and Wash through the simulation, observed unchanged work, completion and collection, and checked the full-ring endpoint using a working snapshot at maximum progress. It sampled the displayed gold arc, unfilled track and central icon in Chromium at 1920×1080/full detail and 1280×720/half detail with reduced motion. Fixtures include the tutorial, first shift, Pasar rojak night and eight cooks working across both versus teams.

[Ten retained framebuffer captures](../../uat/evidence/T-72-action-ring/) include both team rings at full progress and the retained first-shift checkmark. Screen tests, the mounted regression, TypeScript, ESLint and design lint passed.

## Requests

Review and merge with the approved framing changes. Batch UAT belongs on main.

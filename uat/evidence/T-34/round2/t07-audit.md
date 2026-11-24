# T-07 expectation audit

T-07 captures whole screens but does not compare whole-screen pixels. Its pixel assertions use
fixed HUD-border windows (x1482–1666/y779–812) and seat-marker/cap windows (near x1012/y81–144
at 1280). These concern HUD/badges above the front face, not station outline pixels.
No assertion or threshold changed; uat/slices/T-07-tv-renderer.mjs is unchanged.

| Old | New |
| --- | --- |
| Two Time borders, 184 px apart | Unchanged |
| Seat 1/5 cap RGB equals PLAYER_COLOURS | Unchanged |
| Marker-edge/cap contrast requirement | Unchanged |
| Whole-screen screenshots for visual review | Same captures; now include TR-021 rings |

This is a source audit, not a browser/UAT pass. Integrator visual review remains pending.

# LL-13 · Solid cargo handling

Requirements LL-009, LL-003, LL-006 and LL-008. All eight venues share deterministic three-dimensional collision and placement. The phone controls the mover in the floor plane. Grip, paired lift, tilt, throw, catch and set-down operate at real world heights. A raised lorry deck and approach incline use the same height convention as movers and cargo.

## Close-out

- Cargo uses oriented collision boxes and separate support surfaces on multi-level furniture. Downward sweeps resolve the actual contact on tilted faces and preserve a resting tilt against a jamb. A centred stack can hold additional cargo. Folding the supporting stall causes the cargo to fall.
- A heavy carrier holds **Throw / lift end** to raise the gripped end. Both carriers can raise together while moving. A controlled set-down holds the hands through contact over up to seven ticks, then emits the contact and release signals. Disconnect releases stranded grips.
- Four controller-only rehearsals use original venue spawns and production controls. The carton clears the 1.22 m bedroom return, hits the 1.67 m television cabinet, and stays on the .859 m fruit crate. Two carriers move and tilt a sofa, raise both ends and set it down together. The original solo and team route inputs are preserved. Route playback now waits through each controlled set-down and permits rolling cargo to coast onto the lorry.
- Targeted simulation, control and route tests cover every solo venue, crew sizes in the recorded routes and unequal versus teams. TypeScript, changed-file ESLint and design lint are checked on the issue branch.

Review: clean at `d6772b9cc`. All 68 targeted tests, TypeScript project build, changed-file ESLint and design lint passed.

## Requests

- Integrator to capture normal renderer UAT and frame strips for the four rehearsals on main, then run the batch hardware and performance checks. The renderer reads cargo pitch, roll and bottom-pivot height, elevated grips, and support-contact release events from the replicated simulation.

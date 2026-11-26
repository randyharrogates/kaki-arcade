# T-55 · Wok Kaki ingredient and dish states

TR-042 requires each ingredient and dish to read at TV size in its reachable
states on a station and in a cook’s hands. T-19 Batch 18 stills 106–119 follow
the player-driven chicken-rice process. T-18 Batch 12 shows all seven finished
servings on stations, with chicken rice held. This slice supplies the remaining
visual comparisons through the existing development fixture and the registered
Wok Kaki host screen.

## Close-out

The fixture builds 69 named cases from the recipe table, station burn rules
and existing serving compositions. These cover loose ingredients and their
processing steps, cooked and burnt broth containing noodles, the six clean
and dirty containers, partial recipe portions, mix and spread assembly, and
the finished servings with each drink variant. Noodles cook inside broth and
bread receives its spread on the plate. The partial servings enumerate the
ingredients that can occur together while making each menu recipe.

Each still pairs up to four station samples with four overhead carries at game
scale. The cook's seat, station type and tile identify each pair. The fixture
deliberately uses flat worktops to compare the art. It seeds the presentation
state directly and supplies no evidence of player input, station acceptance or
service success. T-19 remains the separate player-driven record.

The UAT entry loads the registered screen through the development host route.
It requests 18 full-detail 1920×1080 stills and 18 half-detail 1280×720 stills.
For each item the script checks the published location and visible Pixi layers.
It writes the screenshot name, viewport, detail, state, seat, tile, item IDs,
component data, layer counts and 1920×1080 board bounds to
`item-states.json`. A failed page is reported independently so later pages
can still be inspected.

Both published copies must also match the independent recipe sample in full,
including ordered process history, container, portions, and nested drink cup.
The comparison omits instance IDs and placements. Regression tests deliberately
remove rojak’s mix step and substitute kopi for teh in a side cup.

Eight targeted fixture tests passed. Both TypeScript builds, changed-file
ESLint and design lint passed. A read-only check against the current packed
manifest found all 69 cases supplied their minimum number of food layers.
Main-batch capture and recognisability review remain pending.

## Requests

Run on main after review and integration:

```sh
pnpm uat -- T-55-item-states --phones 1 --timeout-min 20 --max-mb 64 --out batch-item-states
```

Open every native still and record the visual verdict for each station and
hand pair by filename and case. Retain unclear or obscured appearances as
findings. The separate TR-034 physical 3 m held-item check and TR-041
physical-TV dish recognition remain open.

Review: clean. Independent re-review confirmed both rendered appearances are checked against the named sample, including Rojak mixing and the drink in a nested cup.

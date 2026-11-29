# Anime Wok Kaki cooks

The original cast and the eight festival costumes use the same MakeHuman game-engine
skeleton. Each mesh embeds its own materials, skin weights and bind matrices. Heights
and face proportions interpret the approved character art. Measurements are authored
in metres, from the sole of the unshod body to the crown.

## Sources

- MakeHuman base topology, commit `a8bc2d54ff0ac92e78ff71431b1023eda42bf482`, file `makehuman/data/3dobjs/base.obj`. [Base mesh](https://github.com/makehumancommunity/makehuman/blob/a8bc2d54ff0ac92e78ff71431b1023eda42bf482/makehuman/data/3dobjs/base.obj)
- MPFB2 commit `d9648f3257a0b9712281d466245f30d656250154`. The four Asian young/old macro targets used by the builder are under `src/mpfb/data/targets/macrodetails`. Rig and weights come from `src/mpfb/data/rigs/standard`. [MPFB source](https://github.com/makehumancommunity/mpfb2/tree/d9648f3257a0b9712281d466245f30d656250154/src/mpfb/data)
- MakeHuman system assets supply fitted hair, shoes, denim, skin albedo, eyes and brows. [CC0 system pack and credits](https://static.makehumancommunity.org/assets/assetpacks/makehuman_system_assets.html) · [MakeHuman license](https://github.com/makehumancommunity/makehuman/blob/master/LICENSE.md)

## Earlier MakeHuman comparison build

Use Python 3 with NumPy and Pillow. Place the named targets and the two game-engine
JSON files together in the inputs folder. Use a private output directory for authoring.

```sh
python3 build.py --body /path/to/base.obj --pack /path/to/makehuman_system_assets_cc0.zip --inputs /path/to/inputs --output /tmp/cook-masters
blender -b -P proof.py -- /tmp/cook-masters /tmp/cook-stills cap uncle auntie makcik bun specs turban songkok mei nur kavi jun sora rani yue mina
python3 runtime.py /tmp/cook-masters /tmp/cook-runtime
python3 sheets.py /tmp/cook-stills /tmp/cook-proofs
```

Copy only the eight original masters to `assets/src/models/cooks`. Copy the eight matching runtime gzip files to `assets/src/models/kitchen`. Pass the runtime folder as the source to `package-festival.mjs`. The packaging script
reads the festival passcode on standard input. Run it against an empty staging directory,
then replace the published festival directory as one unit. It encrypts each GLB separately
with a random AES-256-GCM key and seals the selection manifest with PBKDF2-SHA-256 and
AES-GCM. During character selection, any seated player can enter the code on their phone. The host decrypts the catalogue for that room and shows the eight additional cooks to every seat. Only the host loads the selected models.


## Confirmed roster and editable action libraries

Run from the repository root with Python, NumPy, Pillow and Blender. The confirmed
front, rear and supplementary profile references and their ImageGen prompts live
under `assets/src/images/concepts/roster-turnarounds/`. Jun uses her approved
individual pilot reference under `assets/src/images/concepts/jun-pilot/`.
The rig argument is MPFB2's standard `rig.game_engine.json` from the revision above.

```sh
author=tools/blender/anime-cooks
studio=/tmp/kaki-authoring
python3 "$author/roster.py" /path/to/rig.game_engine.json "$studio/masters"
python3 "$author/runtime.py" "$studio/masters" "$studio/runtime"
python3 "$author/roster_actions.py" "$studio/masters" "$author/takes" "$studio/animated"
python3 "$author/check_roster.py" "$studio/animated" "$author/takes"
blender -b -t 4 --python-exit-code 1 -P "$author/roster_studio.py" -- "$studio/animated" "$studio/blender"
python3 "$author/roster_boards.py" "$studio/blender" design-gate/wok-kaki-anime/roster
python3 "$author/roster_likeness.py" "$studio/blender" design-gate/wok-kaki-anime/roster
blender -b -t 4 --python-exit-code 1 -P "$author/roster_reel.py" -- "$studio/blender" "$studio/reel"
```

The fifteen companion models have individually fitted rounded skulls with brow,
nose, lip, jaw and cheek geometry, fitted palms and separate three-joint digits.
Workwear and festival costumes have individual folded drapes, ties and hardware.
Registration is checked with a straight-on Blender render at the same scale and
origin as the approved artwork, including a face enlargement. The documented
profile source is an interpretation of the hidden side of the front drawing.

Each Blender file packs its textures and marks all 33 clips as action assets. Choose
the armature, then use the Action Editor to audition a clip. The kitchen evaluates
the fitted poses against live counter, foot and prop positions. The takes in
`tools/blender/anime-cooks/takes` capture those poses in a paired Teams room.
Place/Discard, Serve/Gold order and Collect plate/Collect return share gestures.

After a rig or motion change, first rebuild and install both runtime rosters.
Copy the original eight runtime .gz files to `assets/src/models/kitchen`.
For the festival eight, run `node tools/blender/anime-cooks/refresh-festival.mjs /path/to/runtime apps/web/public/festival`
with the passcode on standard input. This authenticates the existing pack and
preserves selection tokens.

Then restart the prototype and capture against the newly installed runtime.
Create a private capture directory and run the command below, supplying the
passcode on standard input. The saved JSON contains sampled joints and timing.

```sh
mkdir -p "$studio/new-takes"
ROSTER_ACTION_CAPTURE="$studio/new-takes" node --import ./tools/perf/hooks.mjs spikes/tabao-kitchen-comparison/test-festival-room.mjs "$KITCHEN_ORIGIN"
python3 "$author/roster_actions.py" "$studio/masters" "$studio/new-takes" "$studio/animated"
python3 "$author/check_roster.py" "$studio/animated" "$studio/new-takes"
```

Use the verified new captures in place of the older takes and regenerate the
Blender files and render boards. Original authoring masters belong under
`assets/src/models/cooks`. Keep expanded authoring GLBs in a private directory.

# Anime Wok Kaki cooks

The original cast and the eight festival costumes use the same MakeHuman game-engine
skeleton. Each mesh embeds its own materials, skin weights and bind matrices. Heights
and face proportions interpret the approved character art. Measurements are authored
in metres, from the sole of the unshod body to the crown.

## Sources

- MakeHuman base topology, commit `a8bc2d54ff0ac92e78ff71431b1023eda42bf482`, file `makehuman/data/3dobjs/base.obj`. [Base mesh](https://github.com/makehumancommunity/makehuman/blob/a8bc2d54ff0ac92e78ff71431b1023eda42bf482/makehuman/data/3dobjs/base.obj)
- MPFB2 commit `d9648f3257a0b9712281d466245f30d656250154`. The four Asian young/old macro targets used by the builder are under `src/mpfb/data/targets/macrodetails`. Rig and weights come from `src/mpfb/data/rigs/standard`. [MPFB source](https://github.com/makehumancommunity/mpfb2/tree/d9648f3257a0b9712281d466245f30d656250154/src/mpfb/data)
- MakeHuman system assets supply fitted hair, shoes, denim, skin albedo, eyes and brows. [CC0 system pack and credits](https://static.makehumancommunity.org/assets/assetpacks/makehuman_system_assets.html) · [MakeHuman license](https://github.com/makehumancommunity/makehuman/blob/master/LICENSE.md)

## Local build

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
AES-GCM. The host receives only the selected cook's capability from the paired controller.

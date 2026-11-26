# A-18 · Loose rice, plates and bowls

TR-042, TR-034, TR-041 · D-453

Batch 19 T-55 captures 01/19 and 09–10/27–28 showed a smooth cooked scoop and two nearly circular ivory vessels. All three share a pale interior. The selected option gives loose rice individually modelled grains with a scalloped edge, the plate four rounded corners and an inset warm glazed well, and the circular bowl a jade sidewall. The gold-ratio variant divides the plate radius between the well and shoulder at 1.618 to 1. The dirty variants follow the same form and retain asymmetric sauce wipes.

## Options and evidence

The two 1440 × 890 boards use packed Blender renders and the mounted T-55 empty plate’s measured stage scale at each screen width. Each pair shows the item at worktop size and between the raised hands of the carry pose. The cook and worktop are offline composites. The baseline scoop resembles the vessels, and the middle alternative’s lobes merge at 720p. The selected right column keeps the gaps between grains visible at both sizes. The plate well and the bowl’s sidewall also remain distinct in the presence of residue. [720p comparison](../../uat/evidence/A-18-rice-vessels/options-720p.png) · [1080p comparison](../../uat/evidence/A-18-rice-vessels/options-1080p.png)

The seven recipes retain their contents and anchors. Chicken, rice and cucumber remain individually visible. The filled laksa bowl shows the broth, noodles and garnish inside the green rim. The satay icon has a separately modelled filled sauce bowl, which shares the vessel profile. A control bake of satay using the original authoring source reproduced all tracked icon pixels. [Completed dishes and order icons](../../uat/evidence/A-18-rice-vessels/completed-recipes.png)

| Full items page used at both host settings | Transfer bytes | Decoded bytes |
| --- | ---: | ---: |
| Original | 237,354 | 944,880 |
| Plain well and lobed scoop | 240,216 | 944,880 |
| Selected glazed well and clustered rice | 240,962 | 950,976 |

The selected pack adds 3,608 transfer bytes and 6,096 decoded bytes to the full item page. Replacing its entry in batch 19’s manifest gives worst round payloads of 4,616,982 B full and 3,108,190 B half before the manifest (about 510 KB). This calculation includes the half host’s full-detail item and step-icon overrides. Worst decoded totals are 79,407,584 B full and 22,860,092 B half. PERF-023 caps transfer including manifest at 8,000,000 B and PERF-024 caps decoded memory at 256,000,000 B.

## Close-out

- Production Blender render passed all 71 models, containment, icon silhouette, and portion composition gates. The selected 89 × 89 item masters and 55 × 55 order icon masters come from the authored primitive geometry. No image-generation prompt was used.
- Compared decoded RGBA for every published item PNG. Thirteen changed: the scoop, four empty vessels, six completed recipes, and the laksa and satay order icons. Restored the original PNG container bytes for all 58 pixel-identical outputs. The official items render stamp reports fresh after the metadata refresh.
- Native-size regression measures clean rice/plate/bowl pairwise and dirty plate/bowl silhouette IoU at the two worktop and two carry fits, with the packer’s even-aligned trim. Maximum selected IoU is 0.896. Original clean plate/bowl carry IoU reached 0.979.
- Thirty Python item-polish and render-job checks and six item-manifest Vitest cases passed. TypeScript build, design lint and Python compilation passed. The changed sources are Python, outside the JavaScript ESLint configuration.

## Batch 20 target-highlight constraint follow-up

The batch 19 sweep reported 8,642 C5 failures. Batch 20 reported 8,629 across the same 28,008 cases. C5 compares highlight area with the remaining visible word area for each foreground cook. A changed carry silhouette can change either area. C1–C3 stayed at zero and C4 at 84.

Repacked the pre-A-18 item masters from `009a2111` with the production packer. The resulting full WebP matched the retained production file `efb5e8392fe94fe0` byte for byte. Compared its actual frames with batch 20’s `a34c638acc3026d0`, using the production trim rectangles, the harness’s 89 × 89 held fit, its alpha compositing order and its threshold of 128. The combined item mask grew from 7,583 to 7,590 pixels. Replacing the dirty plate alone reproduced all seven additions on the upper-left edge. The clean plate alone reproduced three of the seven. The loose rice and bowl replacements individually added zero pixels to the combined mask. Passing both item pages through the unchanged mask generator with identical batch 20 body and head frames grew the cook/carry union from 43,117 to 43,140 pixels, with 23 additions and zero removals.

The updated exact snapshot records the net decrease of 13 C5 failures. The 4 px ink radius, 30 px² cap, 13-pixel C4 test, both negative controls, sweep population and all qualified maxima (C4 ≤84 and ≤92, C5 ≤9,261 and ≤10,689) remain as before. The isolated four-test constraint file passed against the final packed assets from main.

## Requests

Batch T-55 on main will check mounted recognition. Physical-room recognition remains a human acceptance check.

Review: clean. The independent reviewer inspected the native render boards and all seven completed dishes, verified the 13 changed masters and checked the render stamp. The integrator selected the third option in D-559. A separate reviewer reproduced 23 additional pixels in the cook/carry mask and verified the new C5 count, the unchanged ceilings and both negative controls.

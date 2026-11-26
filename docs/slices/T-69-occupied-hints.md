# T-69 Occupied worktop hints

TR-033, TR-036, TR-042

## Close-out

The mounted worktop regression expected restored permanent station lettering on a baked kitchen. Action stations now display a symbol, and the full test kitchen shows a station name when a cook targets it with later-shift hints enabled.

The fixture now positions the cook on an adjacent floor tile and obtains its target from the production facing and reach calculation. The test opts into later-shift hints and requires the matching target ring, one visible “Plate” or “Soup” hint on the same tile, and no restored plaque text. It measures the actual hint, acceptance tabs and food sprites. The existing checks for distinct seat textures, tab dimensions, worktop ownership, food layers and pool overflow still run.

All sixteen mounted permutations passed in Chromium, covering the side worktop, southern plating worktop, soup pot and adjacent occupied worktops at 1920 × 1080 and 1280 × 720, each in full and half detail. Root, game and web TypeScript builds, changed-file ESLint, design lint and whitespace checks passed.

## Requests

Include the updated mounted regression in main verification.

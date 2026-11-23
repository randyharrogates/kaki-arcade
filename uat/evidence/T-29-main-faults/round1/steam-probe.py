"""Read-only current-source composition measurement; does not regenerate sheets."""
import sys
from pathlib import Path
from PIL import Image
sys.path.insert(0, 'tools/assets')
import station_strips as S
import station_geometry as G
source = Path('assets/src')
steam = source/'tabao-rush/effects/steam/steam-3.png'
for theme, bg in [('light', '#FBF7F0'), ('dark', '#2B2118')]:
    base = Image.new('RGBA', (192, 192), bg)
    base.alpha_composite(S.compose(source, 'grill', 'working', food=True))
    expected = Image.new('RGBA', (192, 192), bg)
    expected.alpha_composite(S.compose(source, 'grill', 'working', food=True, steam=steam))
    alpha = Image.new('L', (192, 192))
    with Image.open(steam) as effect:
        alpha.paste(effect.getchannel('A'), (64, 24))
    visible = 0
    for y in range(192):
        for x in range(192):
            covered = (G.BAR_COLUMNS[0] <= x < G.BAR_COLUMNS[1] and G.BAR_ROWS[0] <= y <= G.BAR_ROWS[1]) or (G.PLAQUE_COLUMNS[0] <= x < G.PLAQUE_COLUMNS[1] and G.PLAQUE_ROWS[0] <= y <= G.PLAQUE_ROWS[1])
            if not covered and alpha.getpixel((x, y)) > 8:
                visible += max(abs(a-b) for a, b in zip(expected.getpixel((x, y))[:3], base.getpixel((x, y))[:3])) >= 8
    print(theme, 'current composed grill visible steam', visible, 'floor 145')

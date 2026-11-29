"""Assemble labeled review boards from the actual Blender renders."""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

source, dest = map(Path, sys.argv[1:])
dest.mkdir(parents=True, exist_ok=True)
groups = [
    ['Cap', 'Uncle', 'Auntie', 'Makcik'], ['Bun', 'Specs', 'Turban', 'Songkok'],
    ['Mei', 'Nur', 'Kavi', 'Jun'], ['Sora', 'Rani', 'Yue', 'Mina'],
]
try:
    font = ImageFont.truetype('DejaVuSans.ttf', 21)
except OSError:
    font = ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf', 21)
ink = '#302923'
paper = '#f7f3ec'


def panel(board, name, action, x, y, w, h):
    with Image.open(source / f'{name.lower()}-{action}.png') as im:
        board.paste(im.convert('RGB').resize((w, h), Image.Resampling.LANCZOS), (x, y))


board = Image.new('RGB', (1280, 4 * 455), paper)
draw = ImageDraw.Draw(board)
for row, group in enumerate(groups):
    for col, name in enumerate(group):
        x, y = 320 * col, 455 * row
        panel(board, name, 'rest', x, y, 320, 426)
        draw.text((x + 160, y + 430), name, fill=ink, font=font, anchor='mt')
board.save(dest / 'roster.jpg', quality=94)
actions = ['rest', 'profile', 'back', 'walk', 'dash', 'chop', 'throw', 'carry set']
for row, group in enumerate(groups, 1):
    board = Image.new('RGB', (8 * 224, 32 + len(group) * 328), paper)
    draw = ImageDraw.Draw(board)
    for col, action in enumerate(actions):
        draw.text((col * 224 + 112, 4), action.title(), fill=ink, font=font, anchor='mt')
        for y, name in enumerate(group):
            top = 32 + y * 328
            panel(board, name, action, col * 224, top, 224, 299)
            if col == 0:
                draw.text((8, top + 301), name, fill=ink, font=font)
    board.save(dest / f'poses-{row}.jpg', quality=94)

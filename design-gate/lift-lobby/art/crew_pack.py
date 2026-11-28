"""python crew_pack.py /tmp/crew apps/web/src/games/lift-lobby/host/art"""
import sys
from pathlib import Path
from PIL import Image
source,output=map(Path,sys.argv[1:])
sheet=Image.new('RGBA',(96*16,140*13))
for row in range(13):
    with Image.open(source/('rig-%02d.png'%row)) as strip: sheet.paste(strip,(0,row*140))
for half in (False,True):
    sprite=sheet.resize((sheet.width//2,sheet.height//2),Image.Resampling.LANCZOS) if half else sheet
    sprite.save(output/('movers-half.webp' if half else 'movers.webp'),quality=93,method=6)

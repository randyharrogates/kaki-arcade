"""Paired ImageGen target and Blender proof for every chef at full-body scale."""
from pathlib import Path
import sys
from PIL import Image,ImageDraw,ImageFont,ImageOps
from references import sheet,LANDMARKS
proof,out=map(Path,sys.argv[1:3]);font=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf',21)
for group,roster in [('originals',list(LANDMARKS)[:8]),('festival',list(LANDMARKS)[8:])]:
    board=Image.new('RGB',(1728,756),'#f7f0e5');draw=ImageDraw.Draw(board)
    for idx,name in enumerate(roster):
        path,i=sheet(name);ref=Image.open(path);w,h=ref.width//4,ref.height//2
        crop=ref.crop((i%4*w,i//4*h,(i%4+1)*w,(i//4+1)*h))
        x=idx%4*432;y=idx//4*378
        board.paste(ImageOps.pad(crop,(216,300),Image.Resampling.LANCZOS,color='#f3ceab'),(x,y+38))
        master=Image.open(proof/(name.lower()+'.png')).convert('RGB')
        board.paste(ImageOps.pad(master,(216,300),Image.Resampling.LANCZOS,color=master.getpixel((0,0))),(x+216,y+38))
        draw.text((x+10,y+6),name,font=font,fill='#372c27')
        draw.text((x+10,y+344),'ImageGen target',font=font,fill='#372c27')
        draw.text((x+226,y+344),'Blender study',font=font,fill='#372c27')
    board.save(out/(group+'-comparison.jpg'),quality=95)

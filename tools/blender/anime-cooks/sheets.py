"""Compose the Blender proofs at identical scale, with a face detail for each cook."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import sys
src,out=map(Path,sys.argv[1:3])
out.mkdir(parents=True,exist_ok=True)
font=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf',23)
for filename,names in [('originals','Cap Uncle Auntie Makcik Bun Specs Turban Songkok'),('festival','Mei Nur Kavi Jun Sora Rani Yue Mina')]:
    sheet=Image.new('RGB',(1280,908),'#eee9e2')
    for i,name in enumerate(names.split()):
        render=Image.open(src/(name.lower()+'.png')).convert('RGB')
        x=i%4*320;y=i//4*454
        sheet.paste(render.resize((320,396),Image.Resampling.LANCZOS),(x,y))
        draw=ImageDraw.Draw(sheet)
        draw.text((x+18,y+411),name,font=font,fill='#2f2926')
    sheet.save(out/(filename+'.jpg'),quality=93)
    sheet=Image.new('RGB',(1440,808),'#eee9e2')
    for i,name in enumerate(names.split()):
        x=i%4*360;y=i//4*404
        img=Image.open(src/(name.lower()+'-portrait.png')).resize((360,360),Image.Resampling.LANCZOS)
        sheet.paste(img,(x,y));ImageDraw.Draw(sheet).text((x+15,y+369),name,font=font,fill='#2f2926')
    sheet.save(out/(filename+'-portraits.jpg'),quality=94)

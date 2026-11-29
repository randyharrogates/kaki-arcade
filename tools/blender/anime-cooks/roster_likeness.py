"""Show the approved reference beside a measured, straight-on Blender render."""
from pathlib import Path
import sys
from PIL import Image, ImageDraw, ImageFont
from roster import CAST, views, ROOT
from roster_heads import LANDMARKS

render, target=map(Path,sys.argv[1:])
target.mkdir(parents=True,exist_ok=True)
names='Cap Uncle Auntie Makcik Bun Specs Turban Songkok Mei Nur Kavi Jun Sora Rani Yue Mina'.split()
font=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf',19)
scale=480/2.18
ground=240+.88*scale
for group in range(4):
    sheet=Image.new('RGB',(1400,4*405+35),'#f3efe8')
    draw=ImageDraw.Draw(sheet)
    for x,label in [(18,'Cook'),(180,'Approved drawing'),(490,'Blender model'),(800,'Reference face'),(1090,'Modeled face')]:
        draw.text((x,8),label,fill='#382b24',font=font)
    for row,name in enumerate(names[group*4:group*4+4]):
        model=Image.open(render/(name.lower()+'-reference.png')).convert('RGB')
        if name=='Jun':
            ref=Image.open(ROOT/'assets/src/images/concepts/jun-pilot/front.png').convert('RGB')
            center,top,length,h,chin=512,17,1481,1481*.00118,.16
        else:
            src,col,h,*_=CAST[name];front,_=views(src,col)
            ref=front.source
            center,top,length,chin=front.center,front.top,front.height,LANDMARKS[name][1]
        crown=ground-h*scale
        a=length/(h*scale)
        mapped=ref.transform((360,480),Image.Transform.AFFINE,(a,0,center-180*a,0,a,top-crown*a),
                             Image.Resampling.BICUBIC,fillcolor='#f4f0eb')
        y=35+row*405
        draw.text((15,y+175),name,fill='#352720',font=font)
        face_h=max(80,h*scale*(chin+.035))
        face_box=(180-face_h*.69,crown-6,180+face_h*.69,crown+face_h-6)
        for i,image in enumerate((mapped,model)):
            sheet.paste(image.resize((300,400),Image.Resampling.LANCZOS),(135+i*306,y))
            zoom=image.width/360
            crop=tuple(v*zoom for v in face_box)
            sheet.paste(image.crop(crop).resize((290,210),Image.Resampling.LANCZOS),(760+i*305,y+86))
    sheet.save(target/f'likeness-{group+1}.jpg',quality=94)

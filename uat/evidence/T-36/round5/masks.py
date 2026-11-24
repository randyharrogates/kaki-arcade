"""Offline reference alpha masks (Pillow system regular reference; not GPU font proof)."""
import json,sys
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont,ImageChops
ROOT=Path(__file__).resolve().parents[4]
man=json.loads((ROOT/'assets/dist/manifest.json').read_text());pages={};frames={k:(a,f) for a in man['atlases'] for k,f in a['frames'].items()}
canvas=Image.new('L',(1024,1024));seen=set();assets={}
def asset(a,f):
 file=a['full']['file'];key=(file,tuple(f['rect']))
 if key in assets:return assets[key]
 if file not in pages:pages[file]=Image.open(ROOT/'assets/dist'/file).convert('RGBA')
 x,y,w,h=f['rect'];im=pages[file].crop((x,y,x+w,y+h));assets[key]=im;return im
def add(im,x,y):
 x,y=round(x),round(y);key=(id(im),x,y)
 if key in seen:return
 seen.add(key);box=(x+512,y+512,x+512+im.width,y+512+im.height)
 canvas.paste(ImageChops.lighter(canvas.crop(box),im.getchannel('A')),box)
heads=[(a,f) for k,(a,f) in frames.items() if k.startswith('head-')]
item=Image.new('RGBA',(89,89))
for ia in man['atlases']:
 if ia['set']!='tabao-rush-items':continue
 for fi in ia['frames'].values():
  sprite=asset(ia,fi);scale=min(89/sprite.width,89/sprite.height);sprite=sprite.resize((max(1,round(sprite.width*scale)),max(1,round(sprite.height*scale))))
  item.alpha_composite(sprite,((89-sprite.width)//2,(89-sprite.height)//2))

for a in man['atlases']:
 if a['set']!='tabao-rush-cook-body':continue
 for f in a['frames'].values():
  if 'root' not in f['anchors']:continue
  rx,ry=f['anchors']['root'];add(asset(a,f),f['trim'][0]-rx,f['trim'][1]-ry)
  if 'head' in f['anchors']:
   hx,hy=f['anchors']['head']
   for ha,h in heads:
    ax,ay=h['anchors'].get('head',h['anchor']);add(asset(ha,h),hx-rx+h['trim'][0]-ax,hy-ry+h['trim'][1]-ay)
  if 'hands' in f['anchors']:
   hx,hy=f['anchors']['hands'];add(item,hx-rx-item.width/2,hy-ry-item.height/2)
alpha={f'{x-512},{y-512}' for y in range(1024) for x in range(1024) if canvas.getpixel((x,y))>=128}
texts=[]
for desc in json.load(sys.stdin):
 im=Image.new('L',(120,145));d=ImageDraw.Draw(im);name=desc['name'];label=desc['label']
 if desc['twist']:name=desc['word'];label={'x':5,'y':69,'width':110}
 if name:
  size=21 if desc['twist'] else 34
  f=ImageFont.truetype(str(Path('/System/Library/Fonts/SFNS.ttf') if Path('/System/Library/Fonts/SFNS.ttf').exists() else ROOT/'assets/src/fonts/dm-sans/DMSans-Bold.ttf'),size)
  if d.textlength(name,font=f)>label['width']:
   size=21;f=ImageFont.truetype(str(Path('/System/Library/Fonts/SFNS.ttf') if Path('/System/Library/Fonts/SFNS.ttf').exists() else ROOT/'assets/src/fonts/dm-sans/DMSans-Bold.ttf'),size)
  word=Image.new('L',(max(120,round(d.textlength(name,font=f))+2),145));ImageDraw.Draw(word).text((0,label['y']),name,font=f,fill=255,anchor='ls')
  if word.width>120 and d.textlength(name,font=f)>label['width']:word=word.resize((label['width'],145))
  im.paste(word,(label['x'],0))
 texts.append([{'x':x+.5,'y':y+.5,'edge':4} for y in range(145) for x in range(120) if im.getpixel((x,y))>=128])
json.dump({'text':texts,'cook':sorted(alpha)},sys.stdout)

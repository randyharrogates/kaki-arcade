"""Offline reference alpha masks (Pillow system regular reference; not GPU font proof)."""
import json,sys,math
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont,ImageChops
ROOT=Path(__file__).resolve().parents[2]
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
 # Rasterise the same prepared lines, origins and horizontal-only scaling as text.ts.
 # A margin retains ink from two-tile labels for the visibility/depth sweep.
 offset=120
 layout=desc['prepared'];offset_y=max(120,math.ceil(-desc['sourceTop']-layout['top'])+13)
 im=Image.new('L',(480,400));d=ImageDraw.Draw(im);name=desc['name']
 f=ImageFont.truetype(str(Path('/System/Library/Fonts/SFNS.ttf') if Path('/System/Library/Fonts/SFNS.ttf').exists() else ROOT/'assets/src/fonts/dm-sans/DMSans-Bold.ttf'),round(desc['size']))
 layout=desc['prepared'];width=layout['width'];mode=desc['mode']
 lines=[name]
 if mode=='hyphen' and desc.get('breaks'):lines=desc['breaks']
 elif mode=='hyphen' and ' ' in name and d.textlength(name,font=f)>width:
  lines=[]
  for word in name.split():
   if lines and d.textlength(lines[-1]+' '+word,font=f)<=width:lines[-1]+=' '+word
   else:lines.append(word)
 elif mode=='hyphen' and d.textlength(name,font=f)*.8>width:lines=desc.get('breaks') or [name]
 for index,line in enumerate(lines):
  if not line:continue
  baseline=desc['sourceTop']+layout['baseline']-(len(lines)-1-index)*(desc['size']+13)
  measured=d.textlength(line,font=f);scale=max(.8,min(1,width/measured))
  word=Image.new('L',(max(1,int(measured+3)),400))
  ImageDraw.Draw(word).text((0,baseline+offset_y),line,font=f,fill=255,anchor='ls')
  if scale<1:word=word.resize((max(1,round(word.width*scale)),400))
  im.paste(word,(round(layout['x'])+offset,0))
 bounds=im.getbbox() or (0,0,0,0)
 texts.append([{'x':x+.5-offset,'y':y+.5-offset_y,'edge':4} for y in range(bounds[1],bounds[3]) for x in range(bounds[0],bounds[2]) if im.getpixel((x,y))>=128])
json.dump({'text':texts,'cook':sorted(alpha)},sys.stdout)

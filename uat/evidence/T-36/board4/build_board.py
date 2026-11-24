"""TR-021/TR-036 offline depth-sorted board. Run from repo root with python3 -I.
Real renderer still pixels + real atlas cook/item pixels; synthetic stress placement,
not runtime capture. No browser/UAT. Tile coordinates and layer depths are explicit.
"""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
import json,math,re
ROOT=Path(__file__).resolve().parents[4];OUT=Path(__file__).resolve().parent
SRC=OUT.parent/'source';MAN=json.loads((ROOT/'assets/dist/manifest.json').read_text())
FONT=ROOT/'assets/src/fonts/dm-sans/DMSans-Bold.ttf'
def font(n):return ImageFont.truetype(str(FONT),n)
COLOURS=re.findall(r"seat: \d, token: 'seat-\d', colour: '(#[0-9A-F]+)'",(ROOT/'packages/ui/src/colour.ts').read_text())
source=Image.open(SRC/'03-host-8-cooks-1920-showcase.jpg').convert('RGBA')
s=.9466127065084822;tx=51.25180175;ty=-51.20806076;cy=514.24
# Exact registered camera from historical board: use its deterministic formula.
def point(c,r):
 cy=min(540,826-6*.866*60);sx=960-15*60-21;sy=cy-6*.866*60-72-13
 sw=15*120+42;sh=6*103.92+72+13+13
 sc=min(1,1810/sw,(743-60)/sh)
 return (1920-sw*sc)/2-sx*sc+sc*(60+c*120),743-(sy+sh)*sc+sc*(cy-(3-r)*103.92),sc
# Pull an unhighlighted plate station from real renderer pixels. Keep original
# plaque and cue pixels. Same native tile reused for island analytical placement.
def station(c,r):
 x,y,s=point(c,r);box=(round(x),round(y-41.1*s),round(x+120*s),round(y+103.92*s))
 return source.crop(box).resize((120,145),Image.Resampling.LANCZOS)
plate=station(0,2);topplate=station(0,1)
frames={k:(a,f) for a in MAN['atlases'] for k,f in a['frames'].items()};pages={}
def asset(key):
 a,f=frames[key];file=a['full']['file']
 if file not in pages:pages[file]=Image.open(ROOT/'assets/dist'/file).convert('RGBA')
 x,y,w,h=f['rect'];return pages[file].crop((x,y,x+w,y+h)),f

def silhouette(x,y):
 layers=[];body,f=asset('carry-walk-s-0');root=f['anchors']['root'];head=f['anchors']['head']
 layers.append((body,(round(x+f['trim'][0]-root[0]),round(y+f['trim'][1]-root[1]))))
 cap,h=asset('head-cap-s');ha=h['anchors'].get('head',h['anchor'])
 layers.append((cap,(round(x+head[0]-root[0]+h['trim'][0]-ha[0]),round(y+head[1]-root[1]+h['trim'][1]-ha[1]))))
 # Real item atlas, fitted exactly to the renderer's 89x89 held envelope.
 item,fi=asset('container-plate-clean');scale=min(89/item.width,89/item.height)
 item=item.resize((round(item.width*scale),round(item.height*scale)),Image.Resampling.LANCZOS)
 hands=f['anchors']['hands'];layers.append((item,(round(x+hands[0]-root[0]-item.width/2),round(y+hands[1]-root[1]-item.height/2))))
 return layers

def ring(opt,n,lane):
 im=Image.new('RGBA',(440,400));d=ImageDraw.Draw(im);ox,oy=160,160
 if opt=='S':x,y,w,h,r=-8-5*lane,-38.6+5*lane,136+10*lane,154.6,8+5*lane
 else:
  inset=13 if opt=='P-phi' else 8;nest=8*lane if opt=='Q' and n<=3 else 0
  x,y,w,h,r=inset+nest,74 if opt=='R' else -41.1+inset+nest,120-2*(inset+nest),21 if opt=='R' else 103.92-2*(inset+nest),8
 # Pillow outline is inward; expand by half stroke to retain the centreline.
 d.rounded_rectangle((ox+x-2.5,oy+y-2.5,ox+x+w+2.5,oy+y+h+2.5),radius=r+2.5,outline=COLOURS[lane],width=5)
 if opt!='S' and not(opt=='Q' and n<=3):
  pixels=im.load(); angles=[]
  for yy in range(400):
   for xx in range(440):
    if pixels[xx,yy][3]:angles.append((math.atan2(yy-(oy+y+h/2),xx-220),xx,yy))
  angles.sort()
  for i,(_,xx,yy) in enumerate(angles):
   if not(len(angles)*lane//n<=i<len(angles)*(lane+1)//n):pixels[xx,yy]=(0,0,0,0)
 return im

records=[]
def render(opt,layout,n):
 # Textured actual floor; no flat proxy for the station surface.
 base=Image.new('RGBA',(440,400));floor=source.crop((800,470,1240,560));
 for yy in range(0,400,90):base.paste(floor,(0,yy))
 if layout=='side-wall':
  px,py,ps=point(0,2);base=source.crop((round(px-160*ps),round(py-160*ps),round(px+280*ps),round(py+240*ps))).resize((440,400),Image.Resampling.LANCZOS)
 layers=[];ox,oy=160,160
 positions=[(0,0)] if layout=='island' else [(0,-1),(0,0),(0,1)]
 for dx,dy in positions:
  # The full station crop is an opaque counter occluder at row depth.
  patch=topplate if dy<0 else plate
  layer=Image.new('RGBA',base.size);layer.alpha_composite(patch,(ox,round(oy+dy*103.92-41.1)))
  layers.append((dy*1039.2,layer))
  # Plaques separately restore the correct row+1 depth.
  plaque=Image.new('RGBA',base.size);plaque.alpha_composite(patch.crop((0,107,120,145)),(ox,round(oy+dy*103.92+65.9)))
  layers.append(((dy+1)*1039.2+.25,plaque))
 for lane in range(n):
  layer=ring(opt,n,lane)
  if opt=='S':
   # Candidate split: bottom stays above south occluder; other edges below.
   bottom=layer.copy();bottom.paste((0,0,0,0),(0,0,440,round(oy+116+5*lane-8)))
   layer.paste((0,0,0,0),(0,round(oy+116+5*lane-8),440,400))
   layers.extend([(.01,layer),(1039.44,bottom)])
  else:layers.append((.01,layer))
 # Actual cook parts and held plate; stress placement beside and south of target.
 for cx,fy in [(ox+120+24.12,oy+51.96),(ox+60,oy+128.04)]:
  cook=Image.new('RGBA',base.size)
  for pixels,pos in silhouette(cx,fy):cook.alpha_composite(pixels,pos)
  layers.append(((fy-oy)*10-1,cook))
 # Surface plate and cue retained above rim. Extract only original item silhouette
 # region, never the surrounding top-face rectangle which would erase the rim.
 item=Image.new('RGBA',base.size);patch=plate.crop((26,25,94,93));mask=Image.new('L',patch.size);ImageDraw.Draw(mask).ellipse((0,0,68,68),fill=255);item.paste(patch,(ox+26,oy-16),mask)
 layers.append((600,item))
 for _,layer in sorted(layers,key=lambda a:a[0]):base=Image.alpha_composite(base,layer)
 # Real cue symbol from the Chop still, restored in its overlay layer.
 qx,qy,qs=point(12,0);cue=source.crop((round(qx+34*qs),round(qy-89*qs),round(qx+86*qs),round(qy-41*qs)))
 base.alpha_composite(cue,(ox+34,oy-89))
 name=f'{opt}-{layout}-{n}';base.save(OUT/f'{name}.png');detail=base.crop((125,65,325,305));detail.resize((400,480),Image.Resampling.NEAREST).save(OUT/f'{name}-2x.png')
 records.append({'name':name,'cooks':n,'layout':layout,'crop':[125,65,325,305],'depths':[z for z,_ in sorted(layers,key=lambda a:a[0])]})
 return detail

results=json.loads((OUT.parent/'round4/constraints.json').read_text())['results']
board=Image.new('RGB',(1440,890),'#EFEAE2');d=ImageDraw.Draw(board)
for y in range(0,890,34):
 for x in range(0,1440,55):d.ellipse((x,y,x+2,y+2),fill='#D6CBBB')
d.text((21,13),'T-36 / round 4: constrain the footprint before choosing',font=font(34),fill='#2B2118')
d.text((21,55),'Depth-sorted offline stress composites: real still + atlas pixels. Synthetic cooks / targets; no runtime capture.',font=font(21),fill='#2B2118')
opts=['P','Q','R','S','P-phi'];costs={}
for i,opt in enumerate(opts):
 x=21+i*283;d.text((x,89),{'P':'P  Surface segments','Q':'Q  Nested then split','R':'R  Front band','S':'S  Split R3 edges','P-phi':'P-phi  5 / 8 / 13'}[opt],font=font(21),fill='#2B2118')
 for j,layout in enumerate(['side-wall','vertical-stack','island']):
  yy=139+j*165;d.text((x,yy),layout+'    1 / 2 / 8 seats',font=font(13),fill='#2B2118')
  for k,n in enumerate([1,2,8]):
   im=render(opt,layout,n);im.thumbnail((89,144),Image.Resampling.LANCZOS);board.paste(im.convert('RGB'),(x+k*89,yy+21))
 r=results[opt];d.text((x,648),' / '.join(f'C{c}:{r[f"C{c}"]}' for c in range(1,4)),font=font(13),fill='#2B2118')
 d.text((x,669),f'C4:{r["C4"]} failures / C5:{r["C5"]} failures',font=font(13),fill='#2B2118')
 # Cache whole 120x104 surface variants by count/lane: sum(1..8)=36.
 dims=(230,260) if opt=='S' else (120,145 if opt=='R' else 104)
 textures=32 if opt=='S' else 36;byte_count=dims[0]*dims[1]*4*textures
 sprites=32 if opt=='S' else 8
 costs[opt]={'textureBytes':byte_count,'sprites':sprites,'textures':textures,'frameCost':'8 transition updates; no per-frame allocation; prepared variants only','budget':'incremental only; total PERF-024 and frame timing unmeasured'}
 d.text((x,704),f'{byte_count:,} RGBA B / {sprites} sprites',font=font(13),fill='#2B2118')
 d.text((x,725),'PERF-024 total: unmeasured',font=font(13),fill='#2B2118')
 d.text((x,746),'No per-frame allocation proposed',font=font(13),fill='#2B2118')
d.text((21,788),'Counts are failing cases (0 = geometric pass). C4/5 use conservative bounds; TV reading is unmeasured.',font=font(21),fill='#2B2118')
d.text((21,822),'P is a direction for further work; ALL options fail constraints. No option has measured whole-round memory or frame timing approval.',font=font(21),fill='#2B2118')
d.text((21,856),'Side wall: registered still. Stack / island: staged source tiles; depth sorted. 45 native composites + exact 2x crops.',font=font(13),fill='#2B2118')
board.save(OUT/'board4.png');(OUT/'geometry.json').write_text(json.dumps({'cases':records,'costs':costs,'source':'03-host-8-cooks-1920-showcase.jpg','note':__doc__},indent=2)+'\n')
print('board4.png: 1440 x 890; 45 native crops, 45 doubled crops')

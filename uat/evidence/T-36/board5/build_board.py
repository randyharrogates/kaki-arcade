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

def clean_station(patch):
 # Source crop contains the north neighbour's overdrawn word. Rebuild the clean
 # counter from its real renderer atlas; restore only this station's own still plaque.
 clean=source.crop((800,470,920,615)).resize((120,145)).copy()
 body,f=asset('station-dish-rack');root=f['anchors']['root']
 clean.alpha_composite(body,(round(60+f['trim'][0]-root[0]),round(41.1+51.96+f['trim'][1]-root[1])))
 clean.alpha_composite(patch.crop((0,109,120,143)),(0,109))
 return clean
plate=clean_station(plate);topplate=clean_station(topplate)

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
 if opt=='fallback':
  d.rounded_rectangle((ox+5.5,oy-35.6,ox+114.5,oy+57.32),radius=10.5,outline=COLOURS[lane],width=5)
 elif opt=='V2':d.rectangle((ox+120*lane//n,oy+68,ox+120*(lane+1)//n-1,oy+101),fill=COLOURS[lane])
 else:
  stroke=8 if opt=='V1-phi' else 5
  d.rectangle((ox,oy+68,ox+119,oy+101),outline=COLOURS[lane],width=stroke)
 if opt!='V2':
  pixels=im.load();angles=[]
  for yy in range(400):
   for xx in range(440):
    if pixels[xx,yy][3]:angles.append((math.atan2(yy-(oy+(10 if opt=='fallback' else 85)),xx-220),xx,yy))
  angles.sort()
  for i,(_,xx,yy) in enumerate(angles):
   if opt=='fallback':keep=len(angles)*lane//n<=i<len(angles)*(lane+1)//n
   else:
    xxlocal,yylocal=xx+.5-ox,yy+.5-oy-68;ds=[yylocal,120-xxlocal,34-yylocal,xxlocal];edge=ds.index(min(ds))
    along=xxlocal if edge==0 else 120+yylocal if edge==1 else 274-xxlocal if edge==2 else 308-yylocal
    keep=min(n-1,int(along/308*n))==lane
   if not keep:pixels[xx,yy]=(0,0,0,0)
 return im

def luminance(col):
 rgb=[int(col[i:i+2],16)/255 for i in (1,3,5)]
 rgb=[c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4 for c in rgb]
 return sum(c*w for c,w in zip(rgb,[.2126,.7152,.0722]))
def contrast(a,b):
 a,b=sorted([luminance(a),luminance(b)]);return (b+.05)/(a+.05)
contrasts=[{'seat':i+1,'colour':c,'white':contrast(c,'#FFFFFF'),'ink':contrast(c,'#2B2118'),'text':max(['#FFFFFF','#2B2118'],key=lambda ink:contrast(c,ink)),'AA34':max(contrast(c,'#FFFFFF'),contrast(c,'#2B2118'))>=3,'AA21regular':max(contrast(c,'#FFFFFF'),contrast(c,'#2B2118'))>=4.5} for i,c in enumerate(COLOURS)]
(OUT/'contrast.json').write_text(json.dumps(contrasts,indent=2)+'\n')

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
  if opt=='fallback' and dy==0:
   # Unlabelled counter fixture: continue the original front texture across the word band.
   clean=patch.crop((0,100,120,107)).resize((120,38));plaque=Image.new('RGBA',base.size);plaque.alpha_composite(clean,(ox,round(oy+65.9)))
  layers.append(((dy+1)*1039.2+.25,plaque))
  if dy==0 and opt!='fallback':
   # Restore only original white glyph alpha above the frame / fill, not the brown background.
   glyph=patch.crop((0,109,120,143));gp=glyph.load()
   for gy in range(glyph.height):
    for gx in range(glyph.width):
     rr,gg,bb,aa=gp[gx,gy];coverage=max(0,min(255,round((min(rr,gg,bb)-65)*255/190))) if max(rr,gg,bb)-min(rr,gg,bb)<100 else 0
     textcol=contrasts[min(n-1,gx*n//120)]['text'] if opt=='V2' else '#FFFFFF'
     rgb=tuple(int(textcol[k:k+2],16) for k in (1,3,5));gp[gx,gy]=(*rgb,coverage)
   textlayer=Image.new('RGBA',base.size);textlayer.alpha_composite(glyph,(ox,oy+68));layers.append((1039.453,textlayer))
 for lane in range(n):
  layer=ring(opt,n,lane)
  layers.append((.01 if opt=='fallback' else 1039.451,layer))
  if opt=='V3':layers.append((.01,ring('fallback',n,lane)))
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
 records.append({'name':name,'seats':n,'cooks':2,'layout':layout,'crop':[125,65,325,305],'depths':[z for z,_ in sorted(layers,key=lambda a:a[0])]})
 return detail

results=json.loads((OUT.parent/'round5/constraints.json').read_text())['results']
board=Image.new('RGB',(1440,890),'#EFEAE2');d=ImageDraw.Draw(board)
for y in range(0,890,34):
 for x in range(0,1440,55):d.ellipse((x,y,x+2,y+2),fill='#D6CBBB')
d.text((21,13),'T-36 / round 5: highlight the word plaque',font=font(34),fill='#2B2118')
d.text((21,55),'Depth-sorted offline stress composites: real still + atlas pixels. Synthetic cooks / targets; no runtime capture.',font=font(21),fill='#2B2118')
opts=['V1','V1-phi','V2','V3','fallback'];costs={}
for i,opt in enumerate(opts):
 x=21+i*283;d.text((x,89),{'V1':'V1  Frame / stroke 5','V1-phi':'V1-phi  Frame / 8','V2':'V2  Seat fill','V3':'V3  Frame + P rim','fallback':'V1 + P / no plaque'}[opt],font=font(21),fill='#2B2118')
 for j,layout in enumerate(['side-wall','vertical-stack','island']):
  yy=139+j*165;d.text((x,yy),layout+'    1 / 2 / 8 seats',font=font(13),fill='#2B2118')
  for k,n in enumerate([1,2,8]):
   im=render(opt,layout,n);im.thumbnail((89,144),Image.Resampling.LANCZOS);board.paste(im.convert('RGB'),(x+k*89,yy+21))
 r=results['V1-fallback' if opt=='fallback' else opt];d.text((x,648),' / '.join(f'C{c}:{r[f"C{c}"]}' for c in range(1,4)),font=font(13),fill='#2B2118')
 d.text((x,669),f'C4:{r["C4"]} failures / C5:{r["C5"]} failures',font=font(13),fill='#2B2118')
 # Count/lane variants for 34px and 55px plaques, plus glyph restoration.
 # Conservative all-catalogue bound: reserve glyphs for all 389 solid targets.
 dims=(120,104 if opt=='fallback' else 55)
 textures=497 if opt=='fallback' else 72;byte_count=13604640 if opt=='fallback' else 36*120*(34+55)*4+(1797120 if opt=='V3' else 0)
 sprites=24 if opt=='V3' else 16
 if opt not in ['fallback','V2']:byte_count+=389*120*55*4
 if opt=='V2':byte_count+=389*2*120*55*4
 costs[opt]={'textureBytes':byte_count,'sprites':sprites,'textures':textures+(778 if opt=='V2' else 0 if opt=='fallback' else 389)+(36 if opt=='V3' else 0),'frameCost':'144 ms ease-out enter / 115 ms exit; instant reduced motion. Up to 8 alpha transitions (16 sprites V1/V2, 24 V3), no per-frame allocations, rasterisation or uploads; timings unmeasured','budget':'incremental only; total PERF-024 and frame timing unmeasured'}
 d.text((x,704),f'{byte_count:,} RGBA B / {sprites} sprites',font=font(13),fill='#2B2118')
 d.text((x,725),'PERF-024 total: unmeasured',font=font(13),fill='#2B2118')
 d.text((x,746),'No per-frame allocation proposed',font=font(13),fill='#2B2118')
d.text((21,788),'Counts are failing cases (0 = geometric pass). C5 compares visible ink / 30 px2; offline alpha model. TV reading unmeasured.',font=font(21),fill='#2B2118')
d.text((21,822),'V3 = STACKED. V2: 34 px AA; 21 px regular fails seats 1/2/8. Motion: 144 ms ease-out / 115 ms exit; reduced = instant.',font=font(21),fill='#2B2118')
d.text((21,856),'Side wall: registered still. Stack / island: staged source tiles; depth sorted. 45 native composites + exact 2x crops.',font=font(13),fill='#2B2118')
board.save(OUT/'board5.png');(OUT/'geometry.json').write_text(json.dumps({'cases':records,'costs':costs,'source':'03-host-8-cooks-1920-showcase.jpg','note':__doc__,'stationRepair':'Real dish-rack atlas replaces source counter crop with embedded north-neighbour word; own plaque remains original still pixels. Explicit neighbour plaques restore at their own depth.'},indent=2)+'\n')
print('board5.png: 1440 x 890; 45 native crops, 45 doubled crops')

# Contact sheet preserves every final detail crop for visual inspection.
sheet=Image.new('RGB',(1440,2385),'#EFEAE2');sd=ImageDraw.Draw(sheet)
for col,opt in enumerate(opts):
 for row,(layout,n) in enumerate((layout,n) for layout in ['side-wall','vertical-stack','island'] for n in [1,2,8]):
  detail=Image.open(OUT/f'{opt}-{layout}-{n}-2x.png');detail.thumbnail((200,240))
  x,y=col*288,row*265;sheet.paste(detail,(x,y+21));sd.text((x,y),f'{opt} / {layout} / {n}',font=font(13),fill='#2B2118')
sheet.save(OUT/'crop-contact.png')

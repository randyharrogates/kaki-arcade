"""Run from repository root: python3 -I uat/evidence/T-36/board/build_board.py.
Analytical raster proposals on supplied renderer pixels; no game execution.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import math,json,re
ROOT=Path(__file__).resolve().parents[4]; OUT=Path(__file__).resolve().parent; SRC=OUT.parent/'source'
FONT=ROOT/'assets/src/fonts/dm-sans/DMSans-Bold.ttf'
def font(n): return ImageFont.truetype(str(FONT),n)
INK='#2B2118'; PAPER='#EFEAE2'; EDGE='#D6CBBB'
COLOURS=re.findall(r"seat: \d, token: 'seat-\d', colour: '(#[0-9A-F]+)'",(ROOT/'packages/ui/src/colour.ts').read_text())
def fit(w=15,h=6,v=False):
 cy=860-h*.866*60 if v else min(540,826-h*.866*60)
 top=115 if v else 60; bottom=821 if v else 743; nc=5 if v else 13
 sx=960-w*60-21; sy=cy-h*.866*60-72-nc
 sw=w*120+42; sh=h*103.92+72+nc+13
 s=min(1,1810/sw,(bottom-top)/sh)
 return s,(1920-sw*s)/2-sx*s,bottom-(sy+sh)*s,cy
def point(c,r,v=False):
 s,tx,ty,cy=fit(v=v);return tx+s*(60+c*120),ty+s*(cy-(3-r)*103.92),s
sources={p.name:Image.open(p).convert('RGB') for p in SRC.glob('*.jpg')}
# Cases retain actual cook pixels. Holding uses the supplied Chop action pose as an
# occlusion proxy: the still does not establish inventory. Never invent a carry sprite.
cases=[('empty','03-host-8-cooks-1920-showcase.jpg',10,5,False,1),('holding','12-host-action-chop.jpg',12,0,False,1),('shared','14-host-action-wash.jpg',10,5,False,3),('versus','105-host-versus-cards-showcase-1920.jpg',5,5,True,3)]
manifest={'fit':{str(v):fit(v=v) for v in (False,True)},'cases':{},'labelEnvelope':[0,66,120,108],'frontHeight':41.1,'tileDepth':103.92,'notes':'Holding is actual Chop occlusion proxy, not verified held inventory. Shared lanes synthetic. Original stills remain untouched.'}
# Supplied source contains old ring. Replace only the affected Wash plaque using
# the exact same registered plaque from the supplied eight-cook still (no retyping).
def clean(base,c,r,v):
 im=base.copy()
 if not v and ((c==10 and r==5) or (c==12 and r==0)):
  x,y,s=point(c,r); b=tuple(round(t) for t in (x,y+68*s,x+120*s,y+102*s))
  im.paste(sources['03-host-8-cooks-1920-showcase.jpg'].crop(b),b[:2])
 return im
# North Chop cook silhouette: preserve source pixels over proposed strokes using
# a traced occlusion polygon, clipped from the original still, not a relocated pose.
OCC=[(1489,181),(1497,160),(1507,153),(1538,153),(1554,165),(1560,185),(1576,207),(1582,229),(1575,249),(1564,264),(1560,286),(1549,298),(1511,298),(1494,283),(1488,265),(1475,253),(1461,242),(1456,232),(1460,226),(1469,225),(1481,231),(1488,232),(1485,213),(1486,194)]
def proposal(opt,case):
 state,file,c,r,v,n=case; original=sources[file]; im=clean(original,c,r,v); x,y,s=point(c,r,v)
 layer=Image.new('RGBA',im.size); d=ImageDraw.Draw(layer)
 def box(b):return tuple(round((x+t*s) if i%2==0 else (y+t*s)) for i,t in enumerate(b))
 def line(points,col):d.line([(round(x+a*s),round(y+b*s)) for a,b in points],fill=col,width=max(1,round(5*s)))
 for lane in reversed(range(n)):
  col=COLOURS[lane]; grow=lane*5
  if opt in ('A','Dp'):
   pad=8 if opt=='A' else 13; radius=8 if opt=='A' else 21
   b=(-pad-grow,-41.1-pad-grow,120+pad+grow,108+pad+grow)
   d.rounded_rectangle(box(b),radius=round((radius+grow)*s),outline=col,width=round(5*s))
  elif opt=='B':
   # Plaque rectangle plus 13px clearance; text envelope includes descenders.
   b=(-13-grow,53-grow,133+grow,121+grow)
   d.rounded_rectangle(box(b),radius=round((13+grow)*s),outline=col,width=round(5*s))
  else:
   yy=121+lane*8;line([(8,yy),(112,yy)],col)
   # Small top-face ticks; disconnected corner marks deliberately reveal TR-033 risk.
   for a,b,dx in [(8-grow,-28-grow,1),(112+grow,-28-grow,-1)]:line([(a+dx*13,b),(a,b),(a,b+8)],col)
 im=Image.alpha_composite(im.convert('RGBA'),layer).convert('RGB')
 if state=='holding':
  mask=Image.new('L',im.size);ImageDraw.Draw(mask).polygon(OCC,fill=255)
  # Recover the broad red cap outside the coarse silhouette trace. Restrict to
  # above plaque/ring pixels so the obsolete target stroke is not restored.
  for my in range(145,210):
   for mx in range(1470,1590):
    rr,gg,bb=original.getpixel((mx,my))
    if rr>120 and rr>gg*1.4 and rr>bb*1.3: mask.putpixel((mx,my),255)
  im.paste(original,(0,0),mask)
 im.save(OUT/f'{opt}-{state}-1920.png')
 # Exact 2x, nearest neighbour, same framing for every option; never stretch to board cell.
 crop=(round(x-55*s),round(y-89*s),round(x+175*s),round(y+144*s))
 detail=im.crop(crop);detail.resize((detail.width*2,detail.height*2),Image.Resampling.NEAREST).save(OUT/f'{opt}-{state}-2x.png')
 manifest['cases'][state]={'source':file,'column':c,'row':r,'origin':[x,y],'scale':s,'crop':crop,'lanes':n}
 return im,crop
opts={'A':('Whole footprint','PASS geometry / PICK','8 pad; 5 stroke; 8 radius.','Closed shape; clear of TR-033.','3 lanes touch; colours survive.','230 x 260; 1.83 MiB / 8.'),'B':('Outside plaque','PASS glyphs / weaker','13 clearance; 5 stroke; 13 radius.','Closed band differs from brackets.','3 lanes; adjacent plaques compete.','230 x 152; 1.07 MiB / 8.'),'C':('Underline + ticks','FAIL distinction','5 stroke; 13 ticks; 8 lane gap.','Top ticks resemble TR-033 corners.','3 bars separate; weaker ownership.','230 x 288; 2.02 MiB / 8.'),'Dp':('Phi enclosure','PASS geometry / larger','Phi: stroke 5 / gap 8 / pad 13 / R21.','Closed shape; clear of TR-033.','3 lanes; more neighbour overlap.','230 x 260; 1.83 MiB / 8.')}
board=Image.new('RGB',(1440,890),PAPER);d=ImageDraw.Draw(board)
for yy in range(0,890,34):
 for xx in range(0,1440,55):d.ellipse((xx,yy,xx+2,yy+2),fill=EDGE)
d.text((21,13),'TR-021 / TR-036  |  Keep the station word intact',font=font(34),fill=INK)
d.text((21,55),'Real renderer pixels + projected proposals. Empty / cook occlusion / 3 lanes. Exact 2x crops saved alongside.',font=font(21),fill=INK)
for i,(opt,lines) in enumerate(opts.items()):
 left=21+i*353
 d.text((left,89),f'{opt if opt!="Dp" else "D prime"}  {lines[0]}',font=font(21),fill=INK)
 d.text((left,123),lines[1],font=font(13),fill=INK)
 for j,case in enumerate(cases):
  im,crop=proposal(opt,case)
  if j<3:
   # Common crop window, contain without distortion. Native 1x board detail;
   # exact 2x crops are separate deliverables.
   win=im.crop(crop);win.thumbnail((340,144),Image.Resampling.LANCZOS)
   yy=157+j*157;board.paste(win,(left,yy));d.text((left+win.width+5,yy),['Empty','Cook','3 lanes'][j],font=font(13),fill=INK)
 for j,line in enumerate(lines[2:]):d.text((left,636+j*21),line,font=font(13),fill=INK)
 d.text((left,725),'Word: zero stroke / glyph intersections.',font=font(13),fill=INK)
 d.text((left,746),'3 m: geometrically clear; TV unmeasured.',font=font(13),fill=INK)
d.text((21,788),'ALL: 8 pooled sprites / 8 pre-Ready lane rasters; no extra per-frame work; no filters or redraws.',font=font(21),fill=INK)
d.text((21,822),'§2: original surface retained. §3: D-474 144 ms in / 115 ms out, 0.97 scale, no bounce; reduced: instant.',font=font(13),fill=INK)
d.text((21,843),'PERF-024 <256 MB incremental estimates above; PERF-001/002 unmeasured. Holding = supplied Chop pose proxy; see slice note.',font=font(13),fill=INK)
board.save(OUT/'board.png');(OUT/'geometry.json').write_text(json.dumps(manifest,indent=2)+'\n')
print('Wrote 1440x890 board, 16 full composites, 16 exact 2x crops, geometry.json')

# D-479 round 3: same renderer Wash/cook pixels, eight synthetic target lanes.
# Unlike the historical proposals above, restore the full row of opaque plaques
# after the R3 ring, as plaqueDepth - .01 requires. North cooks lose depth to
# the station: do NOT restore their silhouette over either ring.
def round3(round_number,north=False):
 original=sources['14-host-action-wash.jpg']; base=clean(original,10,5,False)
 x,y,s=point(10,5); factor=4
 layer=Image.new('RGBA',(base.width*factor,base.height*factor));d=ImageDraw.Draw(layer)
 for lane in reversed(range(8)):
  grow=lane*5
  top=-41.1-8-grow if round_number==2 else -41.1+2.5+grow
  # Pillow outlines are inward; expand centreline by half the 5px stroke.
  b=(-8-grow-2.5,top-2.5,128+grow+2.5,116+grow+2.5)
  coords=tuple(round(((x+t*s) if i%2==0 else (y+t*s))*factor) for i,t in enumerate(b))
  d.rounded_rectangle(coords,radius=round((8+grow+2.5)*s*factor),outline=COLOURS[lane],width=round(5*s*factor))
 layer=layer.resize(base.size,Image.Resampling.LANCZOS)
 im=Image.alpha_composite(base.convert('RGBA'),layer).convert('RGB')
 if round_number==3:
  for c in range(1,14):
   xx,yy,ss=point(c,5)
   b=tuple(round(t) for t in (xx,yy+68*ss,xx+120*ss,yy+102*ss))
   im.paste(base.crop(b),b[:2])
 crop=tuple(round(t) for t in (x-60*s,y-(200 if north else 89)*s,x+180*s,y+165*s))
 detail=im.crop(crop); detail=detail.resize((detail.width*2,detail.height*2),Image.Resampling.NEAREST)
 name=f'A{round_number}-{"north" if north else "shared"}-2x.png';detail.save(OUT/name)
 return detail
panels3=[('Round 2 / 8 lanes',round3(2)),('Round 3 / 8 lanes',round3(3)),('Round 2 / north cook',round3(2,True)),('Round 3 / north cook',round3(3,True))]
board3=Image.new('RGB',(1440,890),PAPER);d=ImageDraw.Draw(board3)
for yy in range(0,890,34):
 for xx in range(0,1440,55):d.ellipse((xx,yy,xx+2,yy+2),fill=EDGE)
d.text((21,13),'D-479 / A retained: top strokes inside face; words above rings',font=font(34),fill=INK)
for i,(title,im) in enumerate(panels3):
 left=21+i*353;d.text((left,68),title,font=font(21),fill=INK)
 im.thumbnail((340,620),Image.Resampling.LANCZOS);board3.paste(im,(left,110))
for j,line in enumerate(['Real Wash renderer still; eight synthetic lanes. North cook pixels stay registered; no invented pose.',
 'R3 outer top: -41.1 + lane x 5; sides/bottom expand 5. Neighbour plaques composite OVER R3.',
 'Eight 230 x 260 RGBA textures: 1,913,600 bytes. Same pools/motion; frame costs unmeasured.',
 'R2 north strokes visibly cross the cap; R3 strokes start at the counter face. Exact 2x crops alongside.']):
 d.text((21,754+j*26),line,font=font(21 if j==0 else 13),fill=INK)
board3.save(OUT/'board3.png')

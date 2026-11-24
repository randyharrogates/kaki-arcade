"""NFR-A11Y offline proposals on real kitchen stills. No browser or UAT.
Run python3 uat/evidence/X-24/board/build_board.py from repository root.
The still contains all scene depths; overlays use plaqueDepth(row)-.05 and
restore every same/south-row plaque at its actual higher depth.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import json, re, math
OUT=Path(__file__).resolve().parent
ROOT=OUT.parents[3]
FONT=ROOT/'assets/src/fonts/dm-sans/DMSans-Bold.ttf'
def font(n):return ImageFont.truetype(str(FONT),n)
colours=re.findall(r"seat: \d, token: 'seat-\d', colour: '(#[0-9A-F]+)'",(ROOT/'packages/ui/src/colour.ts').read_text())
ink='#2B2118'
photos=[Image.open(OUT.parent/'board'/'source'/p).convert('RGBA') for p in ['03-host-8-cooks-1920-showcase.jpg','105-host-versus-cards-showcase-1920.jpg']]
fits=[(.9466127065084822,51.251801751857116,-51.20806076061649,514.24),(.9826275787187839,16.677524429967427,-36.83387622149837,548.24)]
def point(c,r,v):
 s,tx,ty,cy=fits[v]
 return tx+(60+c*120)*s,ty+(cy-(3-r)*103.92)*s,s
records=[]
def composite(option,count,stacked=False,versus=False,adjacent=False):
 v=int(versus); original=photos[v]; image=original.copy();draw=ImageDraw.Draw(image)
 c,r=(5,5) if v else (0,2)
 diameter=21
 rows=[r-1,r,r+1] if stacked else [r]
 # Row-sorted drawing: each next row's body and word can occlude the previous
 # row's effect. Every badge is geometrically above its own word band.
 for row, column in [(rr,cc) for rr in rows for cc in ([c,c+1] if adjacent else [c])]:
  ox,oy,s=point(column,row,v)
  def screen(x,y):return (ox+(x-21)*s,oy+(y-21)*s)
  if option=='bracket':
   colour=colours[0] if count==1 else ink
   for xx,yy,sx,sy in [(24,28,1,1),(138,28,-1,1),(138,85,-1,-1),(24,85,1,-1)]:
    draw.line([screen(xx+sx*8,yy),screen(xx,yy),screen(xx,yy+sy*8)],fill=colour,width=round(3*s))
  for lane in range(count):
   x=26+(lane%4)*29; y=29+(lane//4)*29
   width=26
   if option=='adaptive':
    cols=min(count,4);width=113/cols-3;x=26+(lane%4)*(width+3)
   
   bx=x+width/2;by=y+13;rad=diameter/2
   colour=('#D9483B' if lane<4 else '#2F7FD6') if v else colours[lane]
   def screen(x,y):return (ox+(x-21)*s,oy+(y-21)*s)
   for xx,yy,sx,sy in [(x,y,1,1),(x+width,y,-1,1),(x+width,y+26,-1,-1),(x,y+26,1,-1)]:
    draw.line([screen(xx+sx*5,yy),screen(xx,yy),screen(xx,yy+sy*5)],fill=colour,width=round(3*s))
   cx,cy=screen(bx,by);rr=rad*s
   draw.ellipse((cx-rr,cy-rr,cx+rr,cy+rr),fill=colour)
   draw.text((cx,cy),str(lane+1),font=font(round((21 if diameter==21 else 34)*s)),fill=ink,anchor='mm')
  # Depth of effect = projectY(row+1)*10+.20; own plaque = +.25;
  # south-row body = projectY(row+1.5)*10, so both win over effect.
  # Restore the original entire plaque band, not just its glyphs.
  for rr in range(row,6):
   px,py,ps=point(column,rr,v)
   box=(round(px),round(py+(66 if rr==row else -41.1)*ps),round(px+120*ps),round(py+108*ps))
   image.paste(original.crop(box),box[:2])
  draw=ImageDraw.Draw(image)
 ox,oy,s=point(c,r,v)
 bounds=(round(ox-36*s),round(oy-(145 if stacked else 42)*s),round(ox+(276 if adjacent else 156)*s),round(oy+(245 if stacked else 117)*s))
 crop=image.crop(bounds)
 name=f'{option}-{count}'+('-stacked' if stacked else '')+('-versus' if v else '')+('-adjacent' if adjacent else '')
 crop.save(OUT/f'{name}.png')
 records.append(dict(name=name,column=c,row=r,camera='versus' if v else 'co-op',origin=[ox,oy],scale=s,crop=bounds,disc=diameter,depth='plaqueDepth(row)-0.05',synthetic_acceptance=True))
 return crop
board=photos[0].crop((0,0,1440,890)).filter(__import__('PIL.ImageFilter',fromlist=['GaussianBlur']).GaussianBlur(34))
wash=Image.new('RGBA',board.size,(246,241,232,235));board=Image.alpha_composite(board,wash);d=ImageDraw.Draw(board)
d.text((21,13),'X-24 round 3 · Whole-station acceptance',font=font(34),fill=ink)
d.text((21,55),'Offline proposals on real kitchen stills · synthetic acceptance counts · row depth honoured · no UAT claim',font=font(16),fill=ink)
cases=[('1 seat',1,False,False,False),('2 seats',2,False,False,False),('8 seats',8,False,False,False),('Side-by-side',8,False,False,True),('Stacked',8,True,False,False),('Versus',8,False,True,True)]
for row,(opt,title,desc) in enumerate([
 ('lanes','A · Narrow lanes','C1 box/arm gap 1.42 px; disc gap 6.42. 24 rasters / 2.17 MiB; 8 sprites/station. Weak single-seat cue.'),
 ('bracket','B · Whole-station bracket · recommended','C1 gap 0.50 px (co-op 0.47 / versus 0.49). 35 rasters / 3.16 MiB; 9 sprites/station; neutral if mixed.'),
 ('adaptive','C · Full-face adaptive grid','C1 gap 1.42 px. 864 rasters / 77.95 MiB; 8 sprites/station. Single seat spans width; more texture variants.'),
]):
 y=89+row*242
 d.text((21,y),title,font=font(21),fill=ink)
 d.text((21,y+27),desc,font=font(13),fill=ink)
 for col,(label,n,stacked,v,adjacent) in enumerate(cases):
  crop=composite(opt,n,stacked,v,adjacent); crop.thumbnail((222,164),Image.Resampling.LANCZOS)
  xx=21+col*235
  board.alpha_composite(crop,(xx+(222-crop.width)//2,y+53))
  d=ImageDraw.Draw(board);d.text((xx,y+218),label,font=font(16),fill=ink)
d.text((21,823),'B: the bracket restores station-wide salience for one seat; numbered discs retain identity. A/B use 29px lane pitch; C adapts to seat count.',font=font(16),fill=ink)
d.text((21,850),'Golden-ratio variant B: 13px lane half-width / 8px bracket arm = 1.625. Static cues only; 21px numerals remain under D-483 / X-25.',font=font(16),fill=ink)
board.convert('RGB').save(OUT/'board.png')
(OUT/'geometry.json').write_text(json.dumps({'cases':records,'fits':fits,'wordEnvelope':[0,66,120,108],'recommendation':'B whole-station bracket','limitations':'Offline compositing preserves still occluders; synthetic 1/2/8 acceptance, no runtime or physical 3m claim.'},indent=2)+'\n')

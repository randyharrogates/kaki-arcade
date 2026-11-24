from PIL import Image, ImageDraw, ImageFont
from pathlib import Path
import json, re, math
ROOT=Path.cwd(); OUT=ROOT/'uat/evidence/T-34/board'; BASE=OUT.parent/'base'
colours=re.findall(r"seat: \d, token: 'seat-\d', colour: '(#[0-9A-F]+)'",(ROOT/'packages/ui/src/colour.ts').read_text())
INK='#2B2118'; PAPER='#EFEAE2'; EDGE='#D8CDBB'; WHITE='#FFFFFF'; BROWN='#6B4426'
FONT=str(ROOT/'assets/src/fonts/dm-sans/DMSans-Bold.ttf')
def font(n):return ImageFont.truetype(FONT,n)
def fit(w,h=6):
 cy=min(540,881-55-h*.866*120/2); sx=960-w*60-21; sy=cy-h*.866*60-72-13
 sw=w*120+42; sh=h*120*.866+72+26; scale=min(1,1810/sw,683/sh)
 return scale,(1920-sw*scale)/2-sx*scale,743-(sy+sh)*scale,cy
fits={w:fit(w) for w in (11,15)}
def point(w,x,y,z=0):
 s,tx,ty,cy=fits[w];return tx+s*(960+(x-w/2)*120),ty+s*(cy-((3-y)*.866+z*.5)*120)
def box(w,c,r=0):
 x,y=point(w,c,r);s=fits[w][0];return x,y,s
solo=Image.open(BASE/'01-host-tv-solo-start.jpg').convert('RGB')
north=Image.open(BASE/'north-seat-1-1280-lossless.png').convert('RGB').resize((1920,1080),Image.Resampling.LANCZOS)
# Real empty Chop top replaces occupied top; preserve real carry silhouette and labels.
x,y,s=box(15,12); nx,_,_=box(15,13)
# Fill exposed board surface only; held cook covers the lower centre.
north.paste(north.crop((round(nx+13*s),round(y-21*s),round(nx+89*s),round(y+5*s))), (round(x+13*s),round(y-21*s)))
# Relocate real empty seat-2 pose using its floor-backed crop for shared-target stress.
shared=north.copy(); source=(430,300,540,465); patch=north.crop(source)
# Restore old seat-2 area with real unobstructed terrazzo from same still.
shared.paste(north.crop((430,465,540,630)),(430,300)); shared.paste(patch,(round(x-89*s),round(y+55*s)))
def brackets(im,w,c,seat=0,lane=0):
 d=ImageDraw.Draw(im);x,y,s=box(w,c);x-=21*s;y-=21*s;i=(5+lane*3)*s;right=x+162*s-i;bottom=y+76*s-i;left=x+i;top=y+i;ln=21*s
 for a,b,dx,dy in [(left,top,1,1),(right,top,-1,1),(right,bottom,-1,-1),(left,bottom,1,-1)]:d.line([(a+dx*ln,b),(a,b),(a,b+dy*ln)],fill=colours[seat],width=max(1,round(3*s)))
def mark(im,opt,w,c,seats=(0,)):
 d=ImageDraw.Draw(im);x,y,s=box(w,c)
 if opt in 'AD':
  stroke,inset,radius=(3,5,8) if opt=='A' else (5,8,13)
  for lane,seat in enumerate(seats):
   inset0=(inset+lane*8)*s
   d.rounded_rectangle((x+inset0,y+(120*.866-41.1)*s+lane*5*s,x+120*s-inset0,y+120*.866*s-lane*5*s),radius=radius*s,outline=colours[seat],width=round(stroke*s))
 elif opt=='B':
  for lane,seat in enumerate(seats):
   cx=x+(55-lane*34)*s;cy=y+(120*.866+21)*s
   d.line([(cx-13*s,cy+21*s),(cx,cy),(cx+13*s,cy+21*s)],fill=colours[seat],width=round(5*s))
   d.text((cx-5*s,cy+21*s),str(seat+1),font=font(round(21*s)),fill=INK)
 else:
  # Existing label lifted by 8; colour its backing, keeping exact plaque footprint.
  yy=y+(120*.866-34)*s; rect=(round(x),round(yy),round(x+120*s),round(yy+34*s))
  plaque=im.crop(rect); pd=ImageDraw.Draw(plaque);pd.rectangle((0,0,plaque.width,plaque.height),fill=colours[seats[0]])
  pd.text((0,-5*s),'Rice' if w==11 else 'Chop',font=font(round(34*s)),fill=INK)
  im.paste(plaque,(rect[0],round(rect[1]-8*s)))
 return im
opts={
'A':('Front-face outline','Solid rounded stroke: 3 / 5 / 8 px.','8 cooks: nested seat lanes; small inner face.','TR-033 corners stay above; outline spans label.','8 pooled; 0.202 MiB; +0–1 batched calls.'),
'B':('Floor caret','5 px stroke; 21 long, 26 wide.','8 cooks: 2 carets share floor; feet may hide them.','Separate floor cue; brackets remain on stations.','8 pooled; 0.006 MiB; +0–1 batched calls.'),
'C':('Lift existing plaque','Existing label rises 8 px; seat tint.','8 cooks: one plaque cannot show two seat colours.','No extra shape; changes familiar station words.','0 sprites / texture; +0 calls. SHARED FAIL.'),
'D':('Golden front outline · PICK','φ steps: stroke 5 : inset 8 : radius 13.','8 cooks: nested 1 / 2 lanes; stronger at 3 m.','Solid front stroke vs accepting corner brackets.','8 pooled; 0.202 MiB; +0–1 batched calls.')}
images={}
for opt in opts:
 for state,base,w,c,seats in [('empty',solo,11,1,(0,)),('holding',north,15,12,(0,)),('shared',shared,15,12,(0,1))]:
  im=base.copy()
  if state!='empty':
   for station in (12,13):
    for seat in seats:brackets(im,w,station,seat,seat)
  mark(im,opt,w,c,seats);im.save(OUT/f'{opt}-{state}-1920.png')
  x,y,s=box(w,c); crop=(round(x-120*s),round(y-89*s),round(x+240*s),round(y+233*s))
  target=im.crop(crop);target.resize((target.width*2,target.height*2),Image.Resampling.NEAREST).save(OUT/f'{opt}-{state}-target-2x.png')
  images[opt,state]=im
# Board uses one terrazzo treatment; image windows are cropped from full composites.
board=Image.new('RGB',(1440,890),PAPER);d=ImageDraw.Draw(board)
for yy in range(0,890,34):
 for xx in range(0,1440,55):d.ellipse((xx,yy,xx+3,yy+3),fill=EDGE)
d.text((21,13),'TR-021 · Know the station before pressing',font=font(34),fill=INK)
d.text((21,55),'Same poses in every option · empty hands / held chicken + two accepting Chops / shared target',font=font(21),fill=INK)
for i,(opt,desc) in enumerate(opts.items()):
 left=21+i*(340+13); top=89
 d.text((left,top),f'{opt}  {desc[0]}',font=font(21),fill=INK)
 for j,state in enumerate(('empty','holding','shared')):
  im=images[opt,'shared' if state=='holding' else state];w,c=(11,1) if state=='empty' else (15,12);x,y,s=box(w,c)
  window=im.crop((round(x-120*s),round(y-89*s),round(x+240*s),round(y+233*s))).resize((267,239),Image.Resampling.LANCZOS)
  # Three compact real-picture windows, fixed common framing across options.
  window=window.resize((340,144),Image.Resampling.LANCZOS) if False else window
  if j<2:
   board.paste(window,(left,top+34+j*233));d.text((left+8,top+34+j*233+8),('1 · Empty' if j==0 else '2 · Held / shared 1 + 2'),font=font(13),fill=INK)
 ytext=top+34+479
 for line in desc[1:]:
  # Wrap using measured font to column width.
  words=line.split();linebuf=''
  for word in words:
   candidate=(linebuf+' '+word).strip()
   if d.textlength(candidate,font=font(13))>332:d.text((left,ytext),linebuf,font=font(13),fill=INK);ytext+=21;linebuf=word
   else:linebuf=candidate
  d.text((left,ytext),linebuf,font=font(13),fill=INK);ytext+=21
 d.text((left,ytext+5),'144 ms ease-out / 115 ms exit',font=font(13),fill=INK)
 d.text((left,ytext+26),'No bounce · reduced motion: instant',font=font(13),fill=INK)
d.text((21,801),'COST · All prepared before ready. Target-change positioning only; no redraw, filter, scan or idle animation.',font=font(21),fill=INK)
d.text((21,835),'PERF-001: 18 ms baseline > 16.7 ms — ALL unverified. PERF-023: 0 B transfer; tiny local rasters before play.',font=font(21),fill=INK)
board.save(OUT/'tr021-board.png')
(OUT/'geometry.json').write_text(json.dumps({'fits':fits,'formula':'screen = fit.translation + fit.scale * projectX/projectY; TILE=120 DEPTH=.866 WALL_Z=1.2; card y=748, bottom=743, top=60','crop':'360 × 322 stage px, doubled from native composite pixels','states':{'empty':{'width':11,'targetTile':1},'holding':{'width':15,'targetTile':12,'accepting':[12,13]},'shared':{'width':15,'targets':[12,12]}}},indent=2))
print('Wrote board, 12 full composites, 12 doubled crops, geometry manifest')

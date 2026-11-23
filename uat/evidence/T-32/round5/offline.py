from PIL import Image
import json,math
from pathlib import Path
base=Path(__file__).resolve().parents[4]
m=json.load(open(base/'assets/dist/manifest.json'))
a=next(a for a in m['atlases'] if 'head-cap-n-mask' in a['frames']);f=a['frames']['head-cap-n-mask'];x,y,w,h=f['rect']
mask=Image.open(base/'assets/dist'/a['full']['file']).convert('RGBA').crop((x,y,x+w,y+h))
s=.9466127065084822;tx=51.251801751857116;ty=-75.59280408027507
bx=(1560+76-128)*s+tx;by=(352.944+119.81144714355469-168.50023651123047+30-116.00473022460938)*s+ty
im=Image.open(base/'uat/evidence/T-07-tv-renderer/t32-1124/north-seat-1-1280-lossless.png').convert('RGB')
def lum(rgb):
 c=[v/255 for v in rgb];c=[v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4 for v in c];return sum(v*k for v,k in zip(c,[.2126,.7152,.0722]))
def sample(rect):
 l,t,r,b=rect;return min((im.getpixel((x,y)) for y in range(t,b+1) for x in range(l,r+1)),key=lum)
def colour_rect(rgb,area):
 l,t,r,b=area;points=[(x,y) for y in range(t,b+1) for x in range(l,r+1) if im.getpixel((x,y))==rgb]
 return min(x for x,y in points),min(y for x,y in points),max(x for x,y in points),max(y for x,y in points)
print('Inclusive pixel rectangles; retained seat-1 PNG only.')
print('exact cap-colour pixel bounding rect in head area:',colour_rect((217,72,59),(980,90,1055,150)))
print('exact marker-ink bounding rect:',colour_rect((47,35,26),(1000,50,1036,89)))
print('mask source trim/size:',f['trim'],[w,h])
print('world sprite bounds using carry-walk-n-0 anchors:',bx,by,w*s,h*s)
old=(round((bx+w*s/2)*2/3)-2,round((by+h*s-13)*2/3),round((bx+w*s/2)*2/3)+2,round((by+h*s-13)*2/3)+4)
print('round-2 hook window under those anchors:',old,'darkest:',sample(old))
edge=(1017,81,1021,83);cap=(1012,140,1016,144)
print('offline valid cap window:',cap,'darkest:',sample(cap))
print('offline edge window:',edge,'darkest:',sample(edge))
assert all(im.getpixel((x,y))==(217,72,59) for y in range(cap[1],cap[3]+1) for x in range(cap[0],cap[2]+1))
ratio=(lum(sample(cap))+.05)/(lum(sample(edge))+.05)
print('contrast:',ratio);assert ratio>=3
print('Above: retained round-3 diagnostics. Below: round-5 geometry proof.')

# Execute the production TypeScript selector in Node on Pillow-decoded atlas alpha.
alpha=list(mask.getchannel('A').getdata())
import subprocess
result=json.loads(subprocess.check_output(['node','--input-type=module','-e',
 "import {opaqueCapPoint} from './games/tabao-rush/host/seat-sample.ts';let input='';for await(const chunk of process.stdin)input+=chunk;const {alpha,w,h}=JSON.parse(input);console.log(JSON.stringify(opaqueCapPoint(alpha,w,h)));"],input=json.dumps(dict(alpha=alpha,w=w,h=h)),text=True,cwd=base))
point=(result['x'],result['y'])
cx=math.floor((bx+point[0]*s)*2/3+.5);cy=math.floor((by+point[1]*s)*2/3+.5)
newcap=(cx-2,cy-2,cx+2,cy+2)
print('Alpha-derived point:',point,'new cap window:',newcap,'darkest:',sample(newcap))
# Held chicken clamps marker above its composition, per screen.drawItems/heldBadgeY.
frames={key:value for atlas in m['atlases'] for key,value in atlas['frames'].items()}
body=frames['carry-walk-n-0'];chicken=frames['item-chicken-raw']
fit=min(89/chicken['rect'][2],89/chicken['rect'][3])
held_top=352.944+body['anchors']['hands'][1]-body['anchors']['root'][1]-chicken['rect'][3]*fit/2
marker_world_y=held_top-8-21
marker_centre_y=(marker_world_y*s+ty)*2/3
print('Held-item clamped marker centre screenshot y:',marker_centre_y)
edge_y=math.floor(marker_centre_y+(19.5-3/2)*s*2/3+.5)
newedge=(math.floor((1560*s+tx)*2/3+.5)-2,edge_y-1,math.floor((1560*s+tx)*2/3+.5)+2,edge_y+1)
print('New edge window:',newedge,'darkest:',sample(newedge))
ratio=(lum(sample(newcap))+.05)/(lum(sample(newedge))+.05)
print('New contrast:',ratio)
seat5=base/'uat/evidence/T-07-tv-renderer/t32-1124/north-seat-5-1280-lossless.png'
print('Seat 5 still present:',seat5.exists())
failures=[]
if newcap!=(1012,140,1016,144):failures.append('D-473 alpha maximum does not map into requested tinted window')
if sample(newcap)!=(217,72,59):failures.append('cap darkest pixel is not exact seat colour')
if ratio<3:failures.append('contrast below 3')
assert not failures, failures

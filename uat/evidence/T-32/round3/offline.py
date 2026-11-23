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
print('No corrected hook is claimed: the valid window above is an offline diagnostic only.')

"""Tailor the close-fitting base layer in body space, baking seams across UV islands."""
import numpy as np

from PIL import Image


def fabric_map(v,uv,faces,arm,side=768):
    fields=np.full((side,side,4),np.nan,dtype=np.float32)
    coords=np.column_stack((v,arm))
    for corners in faces:
        a,b,c=uv[corners]*side-.5
        left,top=np.maximum(0,np.ceil(np.minimum.reduce((a,b,c))).astype(int))
        right,bottom=np.minimum(side-1,np.floor(np.maximum.reduce((a,b,c))).astype(int))
        if right<left or bottom<top:continue
        dy,dx=np.mgrid[top:bottom+1,left:right+1]
        ab=b-a;ac=c-a;den=ab[0]*ac[1]-ab[1]*ac[0]
        if abs(den)<1e-8:continue
        u=((dx-a[0])*ac[1]-(dy-a[1])*ac[0])/den
        w=((dy-a[1])*ab[0]-(dx-a[0])*ab[1])/den
        mask=(u>=0)&(w>=0)&(u+w<=1)
        p,q,r=coords[corners]
        fields[dy[mask],dx[mask]]=p+u[mask,None]*(q-p)+w[mask,None]*(r-p)
    for _ in range(6):
        gaps=np.isnan(fields[:,:,0])
        for axis,step in [(0,1),(0,-1),(1,1),(1,-1)]:
            other=np.roll(fields,step,axis)
            take=gaps & np.isfinite(other[:,:,0]);fields[take]=other[take];gaps[take]=False
    return np.nan_to_num(fields)


def rgb(h):
    return np.array([int(h[i:i+2],16) for i in (0,2,4)])


def dress(name,texture,fields,colour,original):
    x,y,z,arm=fields.transpose(2,0,1);ax=abs(x);torso=arm<.45
    base=np.asarray(texture.convert('RGB').resize((len(x),len(x)),Image.Resampling.LANCZOS),float)
    dx,dy=np.meshgrid(np.arange(len(x)),np.arange(len(x)))
    weave=(1+.015*np.sin(dx*2.4)+.012*np.cos(dy*2.2)+.035*np.cos(x*5+y*2))
    accent=rgb(colour);cream=rgb('ede4d6');trousers=rgb('34312e')
    def paint(mask,tint):
        base[mask]=weave[mask,None]*tint
    if original or name=='Nur':
        sleeves=(arm>=.45)&(ax<(5.1 if name in ('Nur','Makcik') else 2.98))&(y>1.8)
        if name in ('Nur','Makcik'):sleeves &= y>2.38
        collar=5.68+.20*np.minimum(ax,1)
        paint((torso&(y<collar)&(y>-.5))|sleeves,accent if name=='Nur' else rgb({'Cap':'e7bc59','Auntie':'d994a9','Makcik':'73a69b'}.get(name,'ede4d6')))
        if name in ('Cap','Bun','Turban','Specs'):
            bib=torso&(y<4.93)&(y>-.65)&((ax<1.12)|(y<2.1))&(z>.23)
            paint(bib,accent);paint(bib&(abs(y-2.4)<.055),cream)
        if name=='Auntie':
            pattern=(torso&(y<collar)&(y>.65))|sleeves
            for i in range(5):
                a=2*np.pi*i/5
                petal=(np.mod(x*2.3+.5,1)-.5-.13*np.cos(a))**2+(np.mod(y*2.3,1)-.5-.13*np.sin(a))**2<.055**2
                paint(pattern&petal,rgb('edc0af'))
        paint(torso&(y<.45),trousers if name!='Nur' else accent*.53)
    else:
        bottom=(1.48 if name=='Jun' else .64)+.26*np.minimum(ax,1.6)
        hem=-10 if name=='Jun' else -1.04-.26*np.cos(x*2)
        shorts=torso&(y<=bottom)&(y>hem)
        paint(shorts,accent*.78 if name not in ('Mei','Kavi') else trousers)
        paint(shorts&(bottom-y<.095),accent*1.17)
        low={'Mei':3.18,'Kavi':3.17,'Jun':3.10,'Sora':3.02,'Rani':2.76,'Yue':3.21,'Mina':2.94}[name]
        neck=4.6+.45*ax
        if name=='Mei':neck=4.90+.38*ax
        if name=='Sora':neck=5.74-.78*ax
        if name=='Yue':neck=4.72+.63*x
        if name=='Rani':neck=4.42+.12*ax
        top=torso&(y>low)&(y<neck)&(ax<1.72)
        straps=torso&(y>4.35)&(y<5.76)&(abs(ax-.99)<(.12 if name=='Jun' else .27))
        if name=='Jun':
            straps=torso&(y>4.32)&(y<5.92)&((abs(ax-.90)<.075)|(abs(ax-1.12)<.065))
            top &= ~((x/.115)**2+((y-3.45)/.19)**2<1)
            paint(shorts&(abs(ax-(.90+.12*np.cos(y.copy())))<.036),accent*1.13)
        if name=='Yue':straps &= x>0
        if name in ('Mina','Kavi'):
            top|=(torso&(y>low)&(y<5.8)&(ax>.40)&(ax<1.85))|((arm>=.45)&(ax<2.45)&(y>3.4))
        if name=='Rani':top|=(arm>=.45)&(y>4.42)&(y<4.75)&(ax<2.24)
        shirt=top|straps
        paint(shirt,cream if name in ('Rani','Kavi') else accent)
        if name in ('Mina','Kavi'):
            lapel=shirt&(ax>.22+.19*(y-low))&(y>low+.10)
            paint(lapel,accent)
            paint(lapel&(abs(ax-.22-.19*(y-low))<.08),accent*.63)
            paint((arm>.45)&(ax<2.65)&(ax>2.43)&(y>3.4),accent*.74)
        if name=='Mei':
            crossband=shirt & ((abs(.83*x-(y-4.03))<.18)|(abs(.83*x+(y-4.03))<.18))
            paint(crossband,accent*.62)
        if name=='Rani':
            edge=shirt & (neck-y<.24+.06*np.cos(13*x))
            paint(edge,rgb('cfb29c'))
        paint(top&(y-low<.075),accent*.62)
        if name in ('Sora','Mei','Yue'):paint(top&(abs(np.sin(4*x+y)*.15+y-low-.31)<.027),rgb('dbb16a'))
    return Image.fromarray(np.uint8(np.clip(base,0,255)))


def woven_panel(accent,workwear,name):
    from PIL import ImageDraw
    from references import cloth_swatch
    swatch=cloth_swatch(name)
    luminance=swatch.mean(axis=2);luminance=np.clip(luminance/luminance.mean(),.76,1.2)
    tile=np.block([[luminance,luminance[:,::-1]],[luminance[::-1],luminance[::-1,::-1]]])
    pixels=(.88+.12*np.tile(tile,(4,8)))[:,:,None]*rgb(accent)
    img=Image.fromarray(np.uint8(np.clip(pixels,0,255)))
    d=ImageDraw.Draw(img)
    edge=tuple((rgb(accent)*.72).astype(int)); gold=(218,174,105)
    for x in range(0,512,8):d.line((x,0,x,255),fill=tuple((rgb(accent)*.96).astype(int)))
    for y in (5,241,248):d.line((0,y,511,y),fill=edge if workwear else gold,width=2)
    if not workwear:
        for x in range(0,513,32):
            y=224+int(6*np.cos(x*np.pi/32))
            for a in np.arange(6)*np.pi/3:
                cx=x+5*np.cos(a);cy=y+5*np.sin(a)
                d.ellipse((cx-2,cy-3,cx+2,cy+3),fill=gold)
    if not workwear:
        for k in range(4):
            ox=40+k*128
            if name in ('Nur','Mina','Sora'):
                for j in range(5):
                    x=ox+7*j;y=197-6*j
                    d.arc((x-17,y-26,x+14,y+10),45,145,fill=gold,width=2)
                    for a in np.arange(5)*2*np.pi/5:
                        px=x+4*np.cos(a);py=y+4*np.sin(a)
                        d.ellipse((px-2,py-2,px+2,py+2),fill=gold)
            elif name in ('Mei','Rani'):
                d.arc((ox-24,160,ox+28,228),200,485,fill=gold,width=3)
                d.arc((ox-15,175,ox+18,220),180,420,fill=gold,width=2)
            else:
                for r in [12,17,22]:d.arc((ox-r,200-r,ox+r,200+r),195,345,fill=gold,width=2)
    return img

def bib_panel(accent):
    from PIL import ImageDraw
    img=Image.new('RGB',(256,256),tuple(rgb(accent)));d=ImageDraw.Draw(img)
    edge=tuple((rgb(accent)*.65).astype(int));thread=(211,183,151)
    d.polygon([(123,45),(223,45),(215,117),(174,133),(133,115)],fill=tuple((rgb(accent)*.88).astype(int)),outline=edge,width=3)
    for x in range(127,218,8):d.line((x,49,x+3,49),fill=thread,width=2)
    for y in range(6,251,9):
        for x in [5,249]:d.line((x,y,x,y+4),fill=thread)
    for x in [25,230]:
        d.ellipse((x-7,10,x+7,24),fill=(187,146,91),outline=edge,width=2)
    return img

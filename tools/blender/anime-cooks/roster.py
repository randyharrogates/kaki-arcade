"""Fit skin-weighted volumes to the front/back costume and anatomy contours of the cast."""
import argparse
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter


from glb import Character
from roster_surface import fitted_surface
from roster_costume import add_costume
from roster_headwear import headwear
from roster_hair import finish_hair_and_shoes
from roster_hands import make_hands, measured_hand, place_hand_joints

ROOT = Path(__file__).resolve().parents[3]
SHEETS = ROOT / 'assets/src/images/concepts/roster-turnarounds'
# sheet, column, stature in metres, jaw, shoulder, wrist, fingertips, costume hem
CAST = {
    'Cap': ('work-a',0,1.76,.15,.20,.46,.55,.65),
    'Uncle': ('work-a',1,1.70,.15,.20,.46,.54,.67),
    'Auntie': ('work-a',2,1.60,.17,.22,.46,.55,.67),
    'Makcik': ('work-a',3,1.65,.19,.23,.47,.55,.94),
    'Bun': ('work-b',0,1.66,.17,.21,.47,.55,.68),
    'Specs': ('work-b',1,1.79,.15,.20,.47,.55,.67),
    'Turban': ('work-b',2,1.81,.18,.22,.48,.56,.67),
    'Songkok': ('work-b',3,1.75,.16,.21,.47,.55,.67),
    'Mei': ('mei-nur-kavi-v4',0,1.55,.18,.225,.47,.55,.45),
    'Nur': ('mei-nur-kavi-v4',1,1.74,.16,.205,.45,.54,.94),
    'Kavi': ('mei-nur-kavi-v4',2,1.66,.16,.215,.46,.55,.56),
    'Sora': ('sora-rani-v2',0,1.80,.16,.205,.455,.53,.48),
    'Rani': ('sora-rani-v2',1,1.71,.17,.21,.46,.55,.53),
    'Mina': ('festival-b',2,1.67,.16,.21,.46,.55,.48),
    'Yue': ('yue',0,1.80,.14,.19,.42,.51,.43),
}


class View:
    def __init__(self, image, remove_floor=False):
        self.source = image.convert('RGB')
        pixels = np.asarray(self.source, dtype=float)
        background = np.median(pixels[:,:4],axis=(0,1))
        mask = np.max(abs(pixels-background),axis=2)>44
        # Neutral grey contact shadows are outside the shoe silhouette.
        mask &= (np.ptp(pixels,axis=2)>16) | (pixels.mean(axis=2)<140)
        # Fill white towels, fabric highlights and eye whites enclosed by the contour.
        outside=Image.fromarray(np.pad(mask.astype('uint8')*255,1)).copy()
        ImageDraw.floodfill(outside,(0,0),128)
        mask=np.asarray(outside)[1:-1,1:-1]!=128
        # Foot shadows sometimes close the negative space between the legs.
        # Retain shoe paint while reopening pale floor pixels below the knees.
        lower=np.arange(image.height)[:,None]>image.height*.64
        floor=(np.max(abs(pixels-background),axis=2)<41) | ((np.ptp(pixels,axis=2)<18)&(pixels.mean(axis=2)>168))
        mask &= ~(lower&floor)
        if remove_floor:
            # The soft contact shadow can connect both shoes into a closed outline.
            # Retain the coloured shoes and leg paint; remove studio ground.
            relative_y=np.arange(image.height)[:,None]/image.height
            pale=np.max(abs(pixels-background),axis=2)<55
            mask &= ~((relative_y>.48)&pale)
            neutral=(np.ptp(pixels,axis=2)<35)&(pixels.mean(axis=2)>83)
            mask &= ~((relative_y>.955)&neutral)
        if remove_floor:
            occupied=np.flatnonzero(mask.any(axis=1))
            if len(occupied):
                height=occupied[-1]-occupied[0]
                bottom=np.arange(image.height)[:,None]>occupied[-1]-.045*height
                sole=np.arange(image.height)[:,None]>occupied[-1]-.020*height
                shoe=(pixels[:,:,2]>pixels[:,:,0])&(pixels.mean(axis=2)<90)&sole&mask
                columns=np.flatnonzero(shoe.sum(axis=0)>1)
                islands=np.split(columns,np.flatnonzero(np.diff(columns)>5)+1)
                islands=[i for i in islands if len(i)>2]
                if len(islands)>=2:
                    xx=np.arange(image.width)[None,:]
                    between=(xx>islands[0][-1])&(xx<islands[-1][0])
                    floor_paint=(pixels[:,:,0]>=pixels[:,:,2]*.98)&(pixels[:,:,1]>pixels[:,:,0]*.76)
                    mask &= ~(bottom&between&floor_paint)
        # Bright leather toe highlights and pale stitching are enclosed by a
        # dark shoe, but have the same neutral colour as the contact shadow.
        # Keep each foot's horizontal dark-to-dark span separately, so restoring
        # the paint never fills the floor gap between a pair of shoes.
        occupied=np.flatnonzero(mask.any(axis=1))
        if len(occupied):
            start,end=occupied[0],occupied[-1]
            ankle=int(start+.92*(end-start))
            silhouette=np.where(mask[int(start+.25*(end-start)):int(start+.55*(end-start))])[1]
            mid=float(np.median(silhouette)) if len(silhouette) else image.width/2
            columns=np.arange(image.width)
            for y in range(ankle,end+1):
                dark=mask[y]&(pixels[y].mean(axis=1)<85)
                for side in (columns<mid,columns>=mid):
                    edge=np.flatnonzero(dark&side)
                    if len(edge)>1 and edge[-1]-edge[0] < .15*(end-start):
                        mask[y,edge[0]:edge[-1]+1]=True
        ys,xs = np.where(mask)
        self.top,self.bottom = np.percentile(ys,[.04,99.96])
        self.height = self.bottom-self.top
        self.mask = mask
        self.center = np.median(xs[(ys>self.top+.3*self.height)&(ys<self.top+.4*self.height)])
        # Grazing surfaces sample the antialiased border of a drawing. Derive
        # that narrow band from local interior pigment before extending it.
        # This prevents a cream studio background or dark line-art pixel from
        # being elongated into a horizontal stripe on a sleeve, calf or shoe.
        alpha=Image.fromarray(mask.astype('uint8')*255)
        core=alpha.filter(ImageFilter.MinFilter(3))
        blur_radius=max(1.5,self.height*.009)
        density=np.asarray(core.filter(ImageFilter.GaussianBlur(blur_radius)),dtype=float)
        weighted=Image.fromarray((pixels*np.asarray(core)[:,:,None]/255).astype('uint8'))
        pigment=np.asarray(weighted.filter(ImageFilter.GaussianBlur(blur_radius)),dtype=float)
        pigment=np.clip(pigment*255/np.maximum(density[:,:,None],1),0,255)
        inner=alpha.filter(ImageFilter.MinFilter(2*round(blur_radius)+1))
        blend=1-np.asarray(inner.filter(ImageFilter.GaussianBlur(blur_radius*.45)),dtype=float)/255
        blend*=np.minimum(1,density/48)
        blend[:int(self.top+self.height*.16)]*=.50
        paint=np.rint(pixels*(1-blend[:,:,None])+pigment*blend[:,:,None]).astype('uint8')
        xx = np.arange(paint.shape[1])
        for y,row in enumerate(mask):
            cols = np.flatnonzero(row)
            if not len(cols):continue
            k = np.searchsorted(cols,xx)
            left,right = cols[np.maximum(0,k-1)],cols[np.minimum(k,len(cols)-1)]
            paint[y] = paint[y,np.where(xx-left < right-xx,left,right)]
        self.image = Image.fromarray(paint)
        self.rows = {}
        for i in range(201):
            y = int(round(self.top+(self.height*i/200)))
            cols = np.flatnonzero(mask[y])
            self.rows[i] = [group for group in np.split(cols,np.where(np.diff(cols)>4)[0]+1) if len(group)>1]

    def edges(self, t, part, side, jaw, shoulder, wrist, tips):
        groups=self.rows[int(np.clip(round(t*200),0,200))]
        spans=[sorted((side*(g[0]-self.center)/self.height,side*(g[-1]-self.center)/self.height)) for g in groups]
        if part in ('arm','palm'):
            reach=np.interp(t,[shoulder-.025,shoulder+.03,wrist,tips],[.089,.124,self.reach,self.reach+.027])
            widths=np.interp(t,[shoulder-.025,shoulder+.018,wrist-.08,wrist,tips],[.007,.034,.033,.019,.007])
            candidates=[(lo,hi) for lo,hi in spans if lo>.038 and hi>.096]
            if candidates:
                lo,hi=min(candidates,key=lambda ab:abs(sum(ab)/2-reach))
                if abs((lo+hi)/2-reach)<.085:return lo,hi
            return reach-widths,reach+widths
        if part in ('leg','shoe'):
            spans=[(max(.002,lo),hi) for lo,hi in spans if hi>.013 and lo<.25]
            if spans:return min(spans,key=lambda ab:abs((ab[0]+ab[1])/2-.088))
            return .055,.09
        middle=[(lo,hi) for lo,hi in spans if lo<.018 and hi>-.018]
        if middle:
            lo,hi=max(middle,key=lambda ab:ab[1]-ab[0])
            if part=='body' and t<shoulder+.14:
                limit=np.interp(t,[jaw-.035,jaw,shoulder,shoulder+.14],[.033,.03,.106,.105])
                lo,hi=max(lo,-limit),min(hi,limit)
            return lo,hi
        if part=='head' and spans:return min(a for a,b in spans),max(b for a,b in spans)
        return -.036,.036


def views(sheet,col):
    im=Image.open(SHEETS/(sheet+'.png'))
    if sheet=='yue':
        crops=[im.crop((148,0,768,1024)),im.crop((768,0,1388,1024))]
    elif sheet=='mei-nur-kavi-v4':
        x=[145,573,997][col]
        crops=[im.crop((x,0,x+384,500)),im.crop((x,500,x+384,1024))]
    elif sheet=='sora-rani-v2':
        x=col*512
        crops=[im.crop((x,0,x+512,758)),im.crop((x,758,x+512,1536))]
    else:
        w=512 if sheet=='festival-b' else 384
        split={'work-a':507,'work-b':508,'festival-a':501,'festival-b':490}[sheet]
        crops=[im.crop((col*w,0,(col+1)*w,split)),im.crop((col*w,split,(col+1)*w,1024))]
    return [View(crop, sheet=='yue' or (sheet=='mei-nur-kavi-v4' and col==1)) for crop in crops]


def build(name, rig, output):
    sheet,col,height,jaw,shoulder,wrist,tips,hem=CAST[name]
    front,back=views(sheet,col)
    for v in (front,back):
        arm_spans=v.rows[round(wrist*200)]
        v.reach=max((abs(np.mean(g)-v.center)/v.height for g in arm_spans),default=.24)
    names=list(rig)
    parent=[names.index(rig[n]['parent']) if rig[n]['parent'] else -1 for n in names]
    def point(x,t,z=0):return np.array([x,1-t,z])*height
    def mid(t,part,side):
        return np.mean(front.edges(t,part,side,jaw,shoulder,wrist,tips))*side
    hip=.485
    knee=.733
    ankle=.913
    elbow=(shoulder+wrist)*.5
    pivot={n:point(0,t) for n,t in [('Root',1),('pelvis',hip),('spine_01',.395),('spine_02',.32),('spine_03',shoulder+.04),('neck_01',jaw+.016),('head',jaw-.035)]}
    for sign,suf in [(1,'_l'),(-1,'_r')]:
        for joint,t,x,z in [('thigh',hip,.055*sign,0),('calf',knee,mid(knee,'leg',sign),.012),('foot',ankle,mid(ankle,'leg',sign),-.007),('ball',.977,mid(.97,'shoe',sign),.04),
                              ('clavicle',shoulder,.04*sign,0),('upperarm',shoulder,mid(shoulder,'arm',sign),0),('lowerarm',elbow,mid(elbow,'arm',sign),.003),('hand',wrist,mid(wrist,'arm',sign),.004)]:
            pivot[joint+suf]=point(x,t,z)
        for digit,dx,length in [('thumb',-.020,.50),('index',-.010,.9),('middle',0,1),('ring',.010,.92),('pinky',.019,.72)]:
            for i,f in enumerate((0,.43,.77),1):
                t=wrist+(tips-wrist)*(.46+.54*f*length)
                pivot[f'{digit}_{i:02d}'+suf]=point(sign*(front.reach+.017+dx+.021*f),t,.008)
    hands={}
    for sign,suffix in ((1,'_l'),(-1,'_r')):
        hand=measured_hand(front,sign,wrist,sheet=='work-a',patterned_cuff=name=='Makcik',cook=name)
        place_hand_joints(hand,suffix,pivot,height)
        hands[suffix]=hand
    model=Character(name,names,parent,np.array([pivot[n] for n in names]))
    profile_sheet=Image.open(SHEETS/(sheet+'-profile.png')).convert('RGB')
    rgb=np.asarray(profile_sheet).astype(float)
    foreground=(rgb.min(2)<165)&((np.ptp(rgb,axis=2)>19)|(rgb.mean(2)<90))
    occupied=np.flatnonzero(foreground.sum(0)>5)
    groups=np.split(occupied,np.flatnonzero(np.diff(occupied)>12)+1)
    expected={'work-a':4,'work-b':4,'mei-nur-kavi-v4':3,'sora-rani-v2':2,'festival-b':3,'yue':1}[sheet]
    assert len(groups)==expected,(sheet,len(groups))
    span=groups[col]
    profile=View(profile_sheet.crop((max(0,span[0]-12),0,min(profile_sheet.width,span[-1]+13),profile_sheet.height)))
    side_image=profile.image
    if name=='Mei':
        # Extend the original auburn paint in two dimensions for a continuous
        # grazing-angle hair patch, without sampling the eye or background.
        rgb=np.asarray(side_image,dtype=float)
        red,green,blue=rgb.transpose(2,0,1)
        yy,xx=np.indices(profile.mask.shape)
        hair=profile.mask&(yy<profile.top+profile.height*.27)&(red>green*1.50)&(green>blue*1.10)
        hair &= (xx>profile.center+.055*profile.height)|(yy<profile.top+.048*profile.height)
        valid_y,valid_x=np.where(hair,yy,-9999),np.where(hair,xx,-9999)
        distance=np.where(hair,0,np.inf)
        extent=2**int(np.ceil(np.log2(max(side_image.size))))
        while extent:
            for dy,dx in ((-1,0),(1,0),(0,-1),(0,1),(-1,-1),(-1,1),(1,-1),(1,1)):
                ny=np.roll(valid_y,(dy*extent,dx*extent),axis=(0,1))
                nx=np.roll(valid_x,(dy*extent,dx*extent),axis=(0,1))
                candidate=(ny-yy)**2+(nx-xx)**2
                better=(ny>=0)&(candidate<distance)
                valid_y[better],valid_x[better],distance[better]=ny[better],nx[better],candidate[better]
            extent//=2
        side_image=Image.fromarray(rgb[valid_y,valid_x].astype('uint8'))
    materials=[model.material('Painted '+s,image) for s,image in
               zip(('front','back','side'),(front.image,back.image,side_image))]

    fitted_arms=fitted_surface(model, name, front, back, profile, height, names, pivot, materials, jaw, shoulder, wrist, hem, hands)
    make_hands(model,hands,front,height,names,materials[0],fitted_arms)
    headwear(model,name,front,back,profile,height,names,materials)
    add_costume(model,name,front,height)
    finish_hair_and_shoes(model,name,front,back,profile,height,names)
    model.save(output/(name.lower()+'.glb'))


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('rig',type=Path)
    parser.add_argument('output',type=Path)
    parser.add_argument('--cooks',nargs='+',choices=[*CAST,'Jun'])
    args=parser.parse_args()
    args.output.mkdir(parents=True,exist_ok=True)
    rig=json.loads(args.rig.read_text())
    selected=args.cooks or [*CAST,'Jun']
    for cook in selected:
        if cook!='Jun':build(cook,rig,args.output)
    if 'Jun' in selected:subprocess.run([sys.executable,str(Path(__file__).with_name('jun_pilot.py')),str(args.rig),str(args.output/'jun.glb')],check=True)
    assert all((args.output/(cook.lower()+'.glb')).is_file() for cook in selected)

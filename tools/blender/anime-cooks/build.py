"""Build rigged, Y-up GLBs from the CC0 sources listed in SOURCES.md."""
import subprocess
import argparse,gzip,io,json,sys,zipfile
from functools import lru_cache
from pathlib import Path
import numpy as np
from PIL import Image

from mesh import obj,fitted,indexed,normals
from wardrobe import dress,fabric_map,rgb
from glb import Character
from atelier import details,skin_albedo

parser=argparse.ArgumentParser()
for arg in ('body','pack','inputs','output'):parser.add_argument('--'+arg,required=True,type=Path)
parser.add_argument('--only',nargs='*')
args=parser.parse_args();args.output.mkdir(parents=True,exist_ok=True)
archive=zipfile.ZipFile(args.pack)
base,uv,faces,groups=obj(args.body.read_text())
rest,bodyuv,tri,ids=indexed(base,uv,faces,'body')
rig=json.loads((args.inputs/'rig.game_engine.json').read_text());bones=list(rig)
parents=[bones.index(rig[b]['parent']) if rig[b]['parent'] else -1 for b in bones]
skin=json.loads((args.inputs/'weights.game_engine.json').read_text())['weights']
weight=np.zeros((len(base),len(bones)),np.float32)
for b,entries in skin.items():
    if entries:
        ix,val=np.array(entries).T;weight[ix.astype(int),bones.index(b)]=val
joint=np.argsort(-weight,axis=1)[:,:4].astype('uint8')
strength=np.take_along_axis(weight,joint,axis=1)
strength/=np.maximum(strength.sum(1,keepdims=True),1e-8)
arm=weight[:,[i for i,b in enumerate(bones) if any(s in b for s in ['arm','hand','index','thumb','pinky','ring','middle'])]].sum(1)
fields=fabric_map(rest,bodyuv,tri,arm[ids])
# sex, age blend, complexion blend, height (metres), width, costume, hair asset and tint
people={
 'Cap':('male',.1,.10,1.76,1,'ad4930','short02','332720'),
 'Uncle':('male',.82,.15,1.68,1.08,'466c73','short02','85817b'),
 'Auntie':('female',.65,.10,1.58,1.24,'a05332','short04','48332e'),
 'Makcik':('female',.46,.34,1.64,1.14,'435b44',None,'cfbda4'),
 'Bun':('female',.14,.07,1.69,.96,'826b42','short01','312722'),
 'Specs':('male',.16,.10,1.78,.92,'526d89','short04','765b46'),
 'Turban':('male',.28,.52,1.80,1.04,'527970',None,'335a8d'),
 'Songkok':('male',.34,.31,1.71,1,'886341',None,'242125'),
 'Mei':('female',.10,.14,1.72,1.02,'ad312f','ponytail01','964428'),
 'Nur':('female',.18,.32,1.70,.98,'304477',None,'2a3763'),
 'Kavi':('female',.13,.64,1.70,1.02,'cb8a25','short01','35271e'),
 'Jun':('female',.17,.03,1.74,.98,'225f49','bob02','251f22'),
 'Sora':('female',.17,.01,1.65,.91,'784098','short01','352a2b'),
 'Rani':('female',.21,.94,1.70,1.20,'ca6829',None,'da7430'),
 'Yue':('female',.10,.12,1.66,.95,'157c81','short04','206b6a'),
 'Mina':('female',.12,.01,1.55,.89,'bd677b','ponytail01','42312b')}
originals=set(list(people)[:8])

@lru_cache(None)
def target(name):
    a=np.zeros_like(base)
    with gzip.open(args.inputs/(name+'.target.gz'),'rt') as f:
        data=np.loadtxt(f);a[data[:,0].astype(int)]=data[:,1:]
    return a

@lru_cache(None)
def texture(prefix,pattern):
    name=next(n for n in archive.namelist() if n.startswith(prefix+'/') and pattern in n and n.endswith('.png'))
    return Image.open(io.BytesIO(archive.read(name))).copy()

@lru_cache(None)
def part_source(folder,asset):
    path=folder+'/'+asset+'/'+asset
    return obj(archive.read(path+'.obj').decode()),archive.read(path+'.mhclo').decode()

def build(name):
    sex,age,mix,height,width,accent,hair,hair_tint=people[name]
    adult=target('asian-'+sex+'-young')
    body=base+adult*(1-age)+age*target('asian-'+sex+'-old')
    # Shape from the approved silhouettes. Evaluate the whole mesh (including garment
    # fitting landmarks and joint helpers) before fitting clothes or locating bones.
    x,y,z=body.T.copy()
    weights=lambda center,spread:np.exp(-((y-center)/spread)**2)
    shoulder,waist,hip={
        'Jun':(.11,-.05,.045),'Mei':(.04,-.07,.08),'Nur':(.01,.025,.035),
        'Kavi':(.07,-.025,.045),'Sora':(-.04,-.04,.02),'Rani':(.02,.16,.19),
        'Yue':(.04,-.06,.055),'Mina':(-.05,-.05,-.02),'Uncle':(-.03,.13,.03),
        'Auntie':(-.02,.07,.1),'Makcik':(0,.06,.06),'Specs':(-.025,-.04,0),
    }.get(name,(0,0,0))
    body[:,0]*=width*(1+shoulder*weights(5,1)+waist*weights(2.1,1.15)+hip*weights(.2,1.25))
    body[:,2]*=1+waist*weights(2.1,1.05)+hip*weights(.25,1.3)
    # Independent jaw, cheek and nose variations around each model's own eye line.
    ey=body[list(groups['joint-l-eye'])].mean(0)
    lower=y-ey[1]
    jaw,cheek,nose={
        'Jun':(.08,.04,.045),'Sora':(-.07,.025,-.035),'Mina':(-.12,.055,-.065),
        'Kavi':(.035,.07,.085),'Rani':(.075,.12,.06),'Mei':(-.04,.085,.045),
        'Nur':(-.025,.04,.08),'Yue':(-.065,.075,.055),'Cap':(.07,0,.07),
        'Auntie':(-.04,.075,.02),'Uncle':(.125,.025,.11),'Specs':(-.08,-.03,.075),
        'Songkok':(.055,.095,.045),'Bun':(-.075,.055,-.025),'Turban':(.095,.04,.1),
        'Makcik':(.04,.075,.035)}[name]
    body[:,0]*=1+jaw*np.exp(-((lower+.83)/.32)**2)+cheek*np.exp(-((lower+.34)/.24)**2)
    body[:,2]+=nose*np.exp(-((lower+.26)/.25)**2-(x/.23)**2)*np.clip(z-ey[2]+.5,0,1)
    # Enlarge the cranium and upper face while keeping a mature jaw and adult limbs.
    # Different resting expressions at the cheeks and lip corners.
    mouth=body[list(groups['joint-mouth'])].mean(0)
    smile={'Rani':.14,'Kavi':.10,'Mei':.09,'Yue':.07,'Mina':.06,'Sora':.032,
           'Auntie':.09,'Uncle':.04,'Bun':.07,'Nur':.05}.get(name,.005)
    lipline=mouth[1]-.41
    mouth_mask=np.exp(-((np.abs(body[:,0])-.24)/.18)**2-((body[:,1]-lipline)/.21)**2)
    body[:,1]+=smile*mouth_mask*np.clip(body[:,2]-ey[2]+.4,0,1)
    neck=ey[1]-1.30
    blend=np.clip((body[:,1]-neck+.32)/.64,0,1)
    body[:,0]*=1+blend*.25
    body[:,1]+=np.maximum(0,body[:,1]-neck)*.22
    body[:,2]+=(body[:,2]-ey[2])*blend*.20
    floor=body[ids,1].min();scale=height/np.ptp(body[ids,1]);offset=np.array([0,floor,0])
    body_points=body[ids]
    def nearest(points):
        return np.array([ids[np.argmin(np.sum((body_points-p)**2,axis=1))] for p in points])
    world=lambda a:(a-offset)*scale
    def landmark(spec):
        anchors=spec.get('vertex_indices') or list(groups[spec['cube_name']])
        return body[anchors].mean(0)
    positions=np.array([landmark(rig[b]['head']) for b in bones])
    model=Character(name,bones,parents,world(positions))
    def add(label,v,t,f,anchors,mat,bone=None):
        j=joint[anchors].copy();w=strength[anchors].copy()
        if bone:
            j[:]=0;j[:,0]=bones.index(bone);w[:]=0;w[:,0]=1
        empty=w.sum(1)<.1
        if empty.any():
            near=nearest(v[empty]);j[empty]=joint[near];w[empty]=strength[near]
        model.mesh(label,world(v),normals(v,f),t,f,j,w,mat)
    def surface(label,rings,mat,bone='head',sides=48):
        v=np.array([p(a) for p in rings for a in np.arange(sides)*2*np.pi/sides])
        f=[]
        for i in range(len(rings)-1):
            for a in range(sides):
                b=(a+1)%sides;j=i*sides;f.extend([[j+a,j+sides+a,j+sides+b],[j+a,j+sides+b,j+b]])
        add(label,v,np.zeros((len(v),2)),np.array(f),np.zeros(len(v),int),mat,bone)
    def ring(cx,cy,cz,rx,rz,tilt=0):
        return lambda a:[cx+rx*np.cos(a),cy+tilt*np.cos(a),cz+rz*np.sin(a)]
    def oval(label,centre,radii,mat,bone='head'):
        x,y,z=centre;rx,ry,rz=radii
        surface(label,[ring(x,y-ry*np.cos(t),z,rx*max(.001,np.sin(t)),rz*max(.001,np.sin(t))) for t in np.linspace(0,np.pi,15)],mat,bone)
    def attached(folder,asset,img,matname,tint=None,bone=None):
        (_,tex,fs,_),mapping=part_source(folder,asset)
        vv,anchor=fitted(mapping,body)
        v,t,f,u=indexed(vv,tex,fs)
        if img:
            img=img.copy();img.thumbnail((512,512),Image.Resampling.LANCZOS)
            if tint:
                rgba=np.asarray(img.convert('RGBA')).copy()
                light=np.asarray(img.convert('L'),float)/255
                rgba[:,:,:3]=np.clip(rgb(tint)[None,None,:]*(.32+light[:,:,None]*1.50),0,255)
                img=Image.fromarray(rgba)
            alpha=img.mode=='RGBA' and img.getchannel('A').getextrema()[0]<250
            mat=model.material(matname,img if alpha else img.convert('RGB'),alpha=alpha)
        else:mat=model.material(matname,colour=tint)
        if name=='Jun' and asset=='bob02':
            centre=v[:,0].min()*.34
            stripe=(abs(v[f,0].mean(1)-centre)<.18)&(v[f,2].mean(1)>np.median(v[:,2]))
            silver=Image.new('RGBA',img.size,(216,210,199,255));silver.putalpha(img.getchannel('A'))
            add('Ivory forelock',v,t,f[stripe],anchor[u],model.material('Silver hair',silver,alpha=True),bone)
            f=f[~stripe]
        add(asset,v,t,f,anchor[u],mat,bone)
    skin1=texture('skins/'+('middleage' if age>.35 else 'young')+'_asian_'+sex,'diffuse').convert('RGB')
    tex=dress(name,skin_albedo(skin1,mix),fields,accent,name in originals)
    add('Anatomy and tailored base layer',body[ids],bodyuv,tri,ids,model.material('Skin and cloth',tex))
    attached('eyes','low-poly',texture('eyes/materials','brown_eye'),'Brown iris',bone='head')
    attached('clothes','shoes04',texture('clothes/shoes04','diffuse'),'Kitchen shoes','484341')
    if name in originals and name!='Makcik':
        suit='male_casualsuit06' if sex=='male' else 'female_casualsuit01'
        (_,tex,fs,_),mapping=part_source('clothes',suit)
        vv,anchor=fitted(mapping,body);v,t,f,u=indexed(vv,tex,fs)
        # Retain the trouser legs. The tailored top beneath the bib supplies sleeves.
        legs=f[np.max(v[f,1],axis=1)<positions[bones.index('pelvis'),1]-1.35]
        trouser_colour={'Auntie':'66404d','Songkok':'483d36'}.get(name,'393d4b')
        add('Work trousers',v,t,legs,anchor[u],model.material('Work twill',colour=trouser_colour))
    if hair and name!='Cap':attached('hair',hair,texture('hair/'+hair,'diffuse'),'Hair',hair_tint,'head')
    fabric=model.material('Woven cloth',colour=accent)
    dark=model.material('Hair or headwear',colour=hair_tint)
    trim=model.material('Binding',colour='d8b475')
    skull=body[sorted(groups['body'])]
    eye=body[list(groups['joint-l-eye'])].mean(0);forehead=body[list(groups['joint-head'])].mean(0);cx,_,cz=forehead
    top=skull[:,1].max(); head_h=top-forehead[1]
    cut=skull[skull[:,1]>eye[1]-.25];rx=np.ptp(cut[:,0])*.51;rz=np.ptp(cut[:,2])*.52;cz=(cut[:,2].min()+cut[:,2].max())*.5
    details(name,body,ids,tri,groups,add,model,nearest,eye,rx,rz,cz,top,accent,hair_tint,name in originals,positions,bones)
    if name in ('Cap','Mina'):
        y=eye[1]+.28
        if name=='Cap':oval('Cap crown',(0,top-.35*head_h,cz),(rx*1.04,.48*head_h,rz*1.02),fabric)
        if name=='Cap':
            for sign in [-1,1]:oval('Temple hair',(sign*rx*.89,y-.15,cz+.28),(.145,.26,.19),dark)
        surface('Visor band',[ring(0,y,cz,rx*1.07,rz*1.06),ring(0,y+.13,cz,rx*1.07,rz*1.06)],fabric)
        oval('Curved peak',(0,y+.03,cz+rz*.80),(rx*.89,.065,rz*.64),fabric)
    if name=='Auntie':
        for lat,count in [(1.08,6),(.65,10),(.22,12)]:
            for i in range(count):
                a=i*2*np.pi/count+lat
                if np.sin(a)>.32 and lat<.8:continue
                oval('Pinned perm curl',(rx*.9*np.cos(lat)*np.cos(a),eye[1]+.17+(top-eye[1])*.88*np.sin(lat),cz+rz*.90*np.cos(lat)*np.sin(a)),(.21,.22,.205),dark)
    if name in ('Turban','Songkok'):
        # Separate jawline and moustache geometry preserve the character's face in profile.
        mouth=body[list(groups['joint-mouth'])].mean(0);beard=model.material('Trimmed facial hair',colour='332823')
        jaw=skull[(skull[:,1]>mouth[1]-1.1)&(skull[:,1]<mouth[1]-.38)&(skull[:,2]>cz+.15)]
        if len(jaw):
            for j in np.linspace(-1,1,13):
                x=j*rx*(.81 if name=='Turban' else .30)
                local=jaw[abs(jaw[:,0]-x)<.15]
                if len(local):
                    y=np.percentile(local[:,1],21)+(.08 if name=='Turban' else 0)
                    near=local[abs(local[:,1]-y)<.18]
                    if len(near):oval('Beard silhouette',(x,y,near[:,2].max()),(.15,.22 if name=='Turban' else .09,.085),beard)
    if name in ('Sora','Bun','Kavi'):
        for sign in ([-1,1] if name=='Kavi' else [0]):
            x=sign*rx*.82;y=top+(.02 if name=='Kavi' else -.3);z=cz-rz*(.22 if sign else .84)
            oval('Coiled bun',(x,y,z),(.46,.42,.46),dark)
            if name=='Sora':
                for j in range(6):oval('Wisteria blossom',(x-.36+.08*np.sin(j*2),y+.13-.086*j,z+.05*np.cos(j)),(.07,.085,.07),fabric)
    if name in ('Turban','Songkok','Rani'):
        base_y=eye[1]+.19
        if name=='Songkok':
            surface('Songkok',[ring(0,base_y,cz,rx*1.06,rz*1.05),ring(0,top+.19,cz,rx*.97,rz*.95),ring(0,top+.22,cz,.001,.001)],dark)
        else:
            # Continuous layered turban cloth. Every raised pleat follows the
            # envelope, including the lower band at the temples.
            height=top-base_y+.37
            def wrapped(t):
                def point(a):
                    radius=1.10*(1+.11*np.sin(np.pi*t))*max(.002,1-t**3)**.48
                    pleat=.032*np.cos(2*np.pi*(4*t+.36*np.cos(a)))
                    return [rx*(radius+pleat*(1-t))*np.cos(a),base_y+height*t+.13*np.cos(a)*(1-t),
                        cz+rz*(radius+pleat*(1-t))*np.sin(a)]
                return point
            surface('Pleated crown',[wrapped(t) for t in np.linspace(0,1,44)],dark)
            if name=='Rani':oval('Wrap knot',(-rx*.8,top+.12,cz+.16),(.40,.38,.33),dark)
    if name in ('Nur','Makcik'):
        # One continuous draped hood with an open face and flared shoulder hem.
        # The face opening wraps around the temples. Its top edge starts at the hairline.
        hairline=eye[1]+.36
        def hood(t):
            def pt(a):
                sin=np.sin(a);cos=np.cos(a)
                if t>=0:
                    rad=np.cos(t*np.pi*.5)
                    return [rx*1.15*rad*cos,hairline+(top+.16-hairline)*np.sin(t*np.pi*.5),cz+rz*1.16*rad*sin]
                drop=-t
                half=.08+.88*np.sin(np.pi*min(1,drop*1.45))**.65
                angle=np.pi/2+half+(2*np.pi-2*half)*(a/(2*np.pi))
                rad=1.14+.47*drop**2+.058*np.cos(12*angle)*drop
                return [rx*rad*np.cos(angle),hairline-drop*(hairline-forehead[1]+2.15),cz+rz*(1.16+.48*drop**2)*np.sin(angle)]
            return pt
        # Open panels do not bridge the face.
        steps=49; vs=[];fs=[]
        for t in np.linspace(-1,-.0001,21):
            for a in np.linspace(0,2*np.pi,steps):vs.append(hood(t)(a))
        for i in range(20):
            for j in range(steps-1):
                n=i*steps+j;fs.extend([[n,n+steps,n+steps+1],[n,n+steps+1,n+1]])
        add('Scarf folds',np.array(vs),np.zeros((len(vs),2)),np.array(fs),np.zeros(len(vs),int),dark,'head')
        surface('Scarf crown',[hood(t) for t in np.linspace(0,.999,18)],dark)
    if name=='Specs':
        frame=model.material('Spectacle frame',colour='3d302a')
        for side in [-1,1]:
            eye=body[list(groups['joint-'+('l' if side>0 else 'r')+'-eye'])].mean(0)
            center=eye+np.array([0,.015,.42])
            surface('Round spectacle rim',[lambda a,t=t,c=center:c+np.array([(.255+.025*np.cos(a))*np.cos(t),(.18+.025*np.cos(a))*np.sin(t),.025*np.sin(a)]) for t in np.linspace(0,2*np.pi,41)],frame)
        oval('Bridge',(0,center[1]+.04,center[2]),(.12,.024,.025),frame)
    if name!='Jun':
        # Fit the wrap to each morphed hip; let its front skirt hang clear of thighs.
        waist=landmark(rig['spine_01']['head']);hip=positions[bones.index('pelvis')]
        wy=waist[1]+.22
        length=7.25 if name in ('Nur','Makcik') else 4.4 if name in originals else 2.3
        across=skull[(np.abs(skull[:,1]-wy)<.25)&(np.abs(skull[:,0])<2.25)]
        ww=max(1.28,np.percentile(abs(across[:,0]),97))+.10
        z0=(across[:,2].min()+across[:,2].max())*.5;depth=np.ptp(across[:,2])*.5+.17
        def drape(t):
            def pt(a):
                # most of the front covered for cooks; expansion has a short hip sash
                fall=1 if name in originals or name=='Nur' else .18+.82*((1+np.cos(a))*.5)**2
                r=1+(.39+.025*np.cos(14*a))*t*fall
                return [np.cos(a)*ww*r,wy-length*t*fall,z0+np.sin(a)*depth*(1+.50*t*fall)]
            return pt
        # Duplicate the UV seam so the embroidered border wraps continuously.
        vv=[];uvs=[];fs=[]
        for i,t in enumerate(np.linspace(0,1,24)):
            for j,a in enumerate(np.linspace(0,2*np.pi,65)):
                vv.append(drape(t)(a));uvs.append([j/64,t])
                if i and j:
                    n=i*65+j;fs.extend([[n-66,n-1,n],[n-66,n,n-65]])
        from wardrobe import woven_panel
        vv=np.array(vv)
        add('Tailored wrap',vv,np.array(uvs),np.array(fs),nearest(vv),
            model.material('Woven apron panel',woven_panel(accent,name in originals,name)))
        if name in ('Cap','Bun','Specs','Turban'):
            chest=body[ids];rows=[]
            for t in np.linspace(0,1,12):
                y=wy+t*(positions[bones.index('clavicle_l'),1]-.24-wy)
                row=chest[(abs(chest[:,1]-y)<.25)&(abs(chest[:,0])<1.55)]
                front=row[:,2].max()+.24
                rows.append([[u*ww*(.78-.18*t),y,front-(u*u)*.23] for u in np.linspace(-1,1,15)])
            vv=np.array(rows).reshape(-1,3);ff=[]
            for i in range(len(rows)-1):
                for j in range(14):
                    n=i*15+j;ff.extend([[n,n+1,n+16],[n,n+16,n+15]])
            bib_uv=np.array([[j/14,1-i/(len(rows)-1)] for i in range(len(rows)) for j in range(15)])
            from wardrobe import bib_panel
            add('Apron bib',vv,bib_uv,np.array(ff),nearest(vv),model.material('Canvas with stitched pocket',bib_panel(accent)))
        if name in originals:
            # Floating cloth is tied at the belt. The edge follows the same
            # apron surface as the pocket, giving each layer its own thickness.
            patch_col=model.material('Canvas pocket',colour=accent)
            for side in [-1,1]:
                vv=[];uvp=[];ff=[]
                for i,t in enumerate(np.linspace(.20,.71,9)):
                    for j,theta in enumerate(np.linspace(.16,.62,11)):
                        a=np.pi/2+side*theta;pt=drape(t)(a)
                        pt[2]+=.095+.027*np.cos(j/10*np.pi)
                        vv.append(pt);uvp.append([j/10,i/8])
                        if i and j:
                            n=i*11+j;ff.extend([[n-12,n-1,n],[n-12,n,n-11]])
                vv=np.array(vv);add('Tool patch pocket',vv,np.array(uvp),np.array(ff),nearest(vv),patch_col)
            towel=Image.new('RGB',(96,144),'#eadcc7')
            from PIL import ImageDraw
            td=ImageDraw.Draw(towel)
            for x in list(range(0,96,16))+[8,11]:td.line((x,0,x,143),fill='#ad786d',width=2)
            for y in range(0,144,24):td.line((0,y,95,y),fill='#b17d71',width=2)
            vv=[];uvt=[];ff=[]
            for i,t in enumerate(np.linspace(0,1,16)):
                for j,u in enumerate(np.linspace(0,1,13)):
                    a=np.pi/2+.61+.36*u
                    pt=drape(t*.78)(a);pt[2]+=.16+.09*np.sin(u*3*np.pi);pt[1]+=.10*np.cos(u*3*np.pi)*t
                    vv.append(pt);uvt.append([u,t])
                    if i and j:
                        n=i*13+j;ff.extend([[n-14,n-1,n],[n-14,n,n-13]])
            vv=np.array(vv);add('Checked service towel',vv,np.array(uvt),np.array(ff),nearest(vv),model.material('Checked cotton',towel))
        surface('Waist binding',[ring(0,wy+.08,z0,ww*1.01,depth*1.015),ring(0,wy-.09,z0,ww*1.025,depth*1.03)],trim,'pelvis')
    model.save(args.output/(name.lower()+'.glb'))
    print(name,round((args.output/(name.lower()+'.glb')).stat().st_size/1024),'KiB',flush=True)

for name in args.only or people:
    if name=='Jun':
        subprocess.run([sys.executable, Path(__file__).with_name('jun_pilot.py'),
                        args.inputs/'rig.game_engine.json', args.output/'jun.glb'], check=True)
    else:
        build(name)

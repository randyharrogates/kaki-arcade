"""Sculpted graphic features, hair locks, embroidery and hardware for adult anime cooks."""
import numpy as np
from PIL import Image,ImageFilter

# Bespoke eye aspect, eyelid angle, iris, swept fringe, appliqué motif.
DESIGNS={
 'Cap':(.98,.94,.04,'79533b',2,'grain'),'Uncle':(.96,.75,.01,'6a5144',-2,'leaf'),
 'Auntie':(1.04,.82,.09,'694632',3,'blossom'),'Makcik':(1.03,.90,.05,'705039',0,'star'),
 'Bun':(1,.95,.07,'925d40',3,'leaf'),'Specs':(.96,1.02,.015,'554837',-3,'grain'),
 'Turban':(1.02,.87,.055,'6b4430',0,'star'),'Songkok':(1.01,.89,.045,'604430',0,'leaf'),
 'Mei':(1.09,.96,.11,'9e552a',4,'flame'),'Nur':(1.07,.99,.085,'866039',0,'star'),
 'Kavi':(1.08,1.03,.09,'975c31',-3,'grain'),'Jun':(1.07,.83,.14,'586b54',-5,'line'),
 'Sora':(1.02,.97,.045,'735566',4,'blossom'),'Rani':(1.10,.95,.12,'a26434',0,'sun'),
 'Yue':(1.08,.84,.14,'497575',-5,'wave'),'Mina':(1.04,1.04,.035,'84544b',3,'blossom')}

def skin_albedo(image,mix):
    # Preserve the UV landmarks and painted lips, suppress pores and photographic highlights.
    source=np.asarray(image.convert('RGB').resize((768,768)).filter(ImageFilter.GaussianBlur(2.3)),float)
    lum=source@np.array([.27,.57,.16])
    shade=np.clip((lum-145)*.63,-62,40)
    warm=(1-mix)*np.array([240,197,177])+mix*np.array([160,100,75])
    chroma=(source-lum[:,:,None])*.28
    return Image.fromarray(np.uint8(np.clip(warm+shade[:,:,None]+chroma,0,255)))

def details(name,body,ids,tri,groups,add,model,nearest,eye,rx,rz,cz,top,accent,hair_colour,original,positions,bones):
    eye_w,eye_h,tilt,iris,fringe,motif=DESIGNS[name]
    verts={};faces={}
    def patch(mat,rows):
        poly=verts.setdefault(mat,[]);tris=faces.setdefault(mat,[]);offset=len(poly);w=len(rows[0])
        for row in rows:poly.extend(row)
        for i in range(len(rows)-1):
            for j in range(w-1):
                k=offset+i*w+j;tris.extend([[k,k+1,k+w+1],[k,k+w+1,k+w]])
    def cord(mat,points,radii):
        pts=np.array(points);rows=[]
        for i,(p,r) in enumerate(zip(pts,radii)):
            tangent=pts[min(len(pts)-1,i+1)]-pts[max(0,i-1)];tangent/=max(np.linalg.norm(tangent),1e-8)
            ref=[0,0,1] if abs(tangent[2])<.85 else [1,0,0]
            side=np.cross(tangent,ref);side/=max(np.linalg.norm(side),1e-8);up=np.cross(side,tangent)
            rows.append([p+r*(side*np.cos(a)+up*np.sin(a)) for a in np.linspace(0,2*np.pi,8)])
        patch(mat,rows)
    def jewel(mat,point,r):
        p=np.array(point);patch(mat,[[p+np.array([r[0]*np.sin(t)*np.cos(a),r[1]*np.cos(t),r[2]*np.sin(t)*np.sin(a)]) for a in np.linspace(0,2*np.pi,14)] for t in np.linspace(.001,np.pi-.001,9)])
    def finish(bone):
        for mat,v in verts.items():
            points=np.array(v);material=model.material(mat[0],colour=mat[1])
            add(mat[0],points,np.zeros((len(points),2)),np.array(faces[mat]),nearest(points) if bone is None else np.zeros(len(points),int),material,bone)
        verts.clear();faces.clear()
    head=body[ids];head=head[(head[:,1]>eye[1]-1.65)&(head[:,2]>cz)]
    def front(x,y):
        dist=(head[:,0]-x)**2+(head[:,1]-y)**2
        k=np.argpartition(dist,4)[:4];w=1/(dist[k]+.004)**1.5
        return np.average(head[k,2],weights=w)
    ink=('Lash ink','382a32');white=('Porcelain sclera','fff1e5');pigment=('Iris enamel',iris)
    pupil=('Pupil','302831');shine=('Eye glints','fff9ed');amber=('Iris lower rim','d8aa71')
    gold=('Brushed brass','d5a352');rose=('Lip tint','ad6664' if original else 'bc5b61')
    # Translate the source expressions into curved lids, painted irises, creases and brows.
    # The mouths and eyelids remain geometry and turn with the head.
    squint={'Cap':.73,'Uncle':.26,'Auntie':.48,'Makcik':.63,'Bun':.81,'Specs':.65,
            'Turban':.64,'Songkok':.72,'Mei':.82,'Nur':.70,'Kavi':.77,'Jun':.71,
            'Sora':.67,'Rani':.45,'Yue':.72,'Mina':.66}[name]
    for sign in [-1,1]:
        center=body[list(groups['joint-'+('l' if sign>0 else 'r')+'-eye'])].mean(0)
        x0,y0,z0=center;hw=.242*eye_w;hh=.135*eye_h*squint
        def eyept(u,v,off=0):
            x=x0+sign*hw*u;y=y0+.025+tilt*u*.46+hh*v
            return np.array([x,y,max(z0+.22,front(x,y))+.04+.055*max(0,1-u*u-.6*v*v)+off])
        us=np.linspace(-1,1,23);lid=lambda u:max(.001,1-u*u)**.76
        patch(white,[[eyept(u,v*lid(u)) for u in us] for v in np.linspace(-.64,1,8)])
        def irispt(a,r,off):
            return eyept(-.07+.46*r*np.cos(a),.14+.72*r*np.sin(a),off)
        for mat,r,off in [(ink,1,.010),(pigment,.86,.019),(pupil,.48,.028)]:
            patch(mat,[[irispt(a,t*r,off) for a in np.linspace(0,2*np.pi,25)] for t in [.001,.4,1.]])
        jewel(shine,eyept(-.22,.38,.040),(.024,.019,.012))
        upper=[eyept(u,lid(u),.045) for u in us]
        upper.append(upper[-1]+[sign*(.045 if original else .073),.037,0])
        cord(ink,upper,[.005+(.012 if original else .025)*i/len(us) for i in range(len(us))]+[.001])
        cord(ink,[eyept(u,-.64*lid(u),.025) for u in us],[.003+.008*i/len(us) for i in range(len(us))])
        brow=[eyept(u,1.6+.55*lid(u),.025)+[0,.07+(.028 if sign>0 and name in ('Yue','Jun','Specs') else 0),0] for u in us]
        cord(('Sculpted brow',hair_colour),brow,[.006+.032*np.sin(np.pi*i/(len(us)-1)) for i in range(len(us))])
    # Follow actual lip topology at the face centre.
    mouth=body[list(groups['joint-mouth'])].mean(0)
    # Stage-readable open smiles versus the quieter closed-mouth expressions.
    joy={'Cap':.085,'Uncle':.068,'Auntie':.091,'Turban':.060,'Mei':.058,'Rani':.094}.get(name,0)
    if joy:
        y0=mouth[1]-.42;rows=[]
        for v in np.linspace(-1,1,9):
            row=[]
            for u in np.linspace(-1,1,23):
                x=.26*u;y=y0+.055*u*u+v*joy*max(.002,1-u*u)**.65
                row.append([x,y,front(x,y)+.023])
            rows.append(row)
        patch(('Smile interior','79444a'),rows)
        patch(('Smile light','eee0ca'),rows[6:])
    if fringe and name!='Cap':
        colour=np.array([int(hair_colour[i:i+2],16) for i in (0,2,4)])
        highlights=tuple(np.clip(colour*1.22+17,0,255).astype(int))
        glint=('Hair ribbon highlight','%02x%02x%02x'%highlights)
        for i in range(abs(fringe)+3):
            direction=np.sign(fringe);u=-.91+1.77*i/(abs(fringe)+2)
            ts=np.linspace(0,1,13);rows=[];streak=[]
            for t in ts:
                x=rx*(u*.62*(1-t)+u*t+direction*(.34*np.sin(t*np.pi)+.16*t))
                length=-.11+.16*np.sin(1.6+i*.97)+.23*abs(u)**2
                y=top-.12-(top-eye[1]-.21+length)*t
                z=front(x,y)+.12+.075*np.sin(t*np.pi)
                w=(.125+.055*np.sin(i*1.7))*np.sin(np.pi*(.10+.8999*t))**.73
                rows.append([[x+s*w,y,z+.044*(1-s*s)] for s in [-1,-.5,0,.5,1]])
                streak.append([x-.27*w,y,z+.050])
            mat=('Sculpted fringe',hair_colour)
            if name=='Jun' and i in (1,2):mat=('Ivory forelock','e8dcd4')
            patch(mat,rows);cord(glint,streak[2:9],[.003,.009,.014,.016,.013,.008,.002])
    # Hardware and ornaments use actual volumetric pieces, visible from oblique views.
    if not original and name not in ('Jun','Nur'):
        for side in [-1,1]:
            p=np.array([side*rx*.96,eye[1]-.44,cz+.10]);jewel(gold,p,(.056,.058,.045))
            cord(gold,[p+[.081*np.cos(a),-.13+.13*np.sin(a),.012] for a in np.linspace(0,2*np.pi,23)],[.016]*23)
    if name=='Sora':
        p=np.array([-rx*.86,eye[1]+.37,cz+.32])
        for i in range(8):
            a=i*np.pi/4;jewel(('Plum petals','bb8cb5'),p+[.17*np.cos(a),.12*np.sin(a),.048],(.085,.07,.049))
        jewel(gold,p,(.083,.082,.06))
        for i in range(5):jewel(('Wisteria drops','b890cc'),p+[-.13,-.12-i*.095,.02],(.041,.064,.038))
    if name=='Uncle':
        for side in [-1,1]:
            line=[]
            for t in np.linspace(0,1,13):
                x=side*(.03+.30*t);y=mouth[1]-.28+.045*np.sin(np.pi*t)-.05*t
                line.append([x,y,front(x,y)+.09])
            cord(('Silver moustache','817970'),line,[.018+.06*np.sin(np.pi*t)**.7 for t in np.linspace(0,1,13)])
        for sign in [-1,1]:
            path=[np.array([sign*.67,eye[1]-.98,cz+.30]),np.array([sign*.91,eye[1]-1.17,cz+.64]),
                  np.array([sign*.92,eye[1]-1.55,cz+.68])]
            cord(('Neck towel','f1e5cf'),path,[.13,.16,.14])
    if name in ('Uncle','Auntie','Makcik'):
        for sign in [-1,1]:
            for n in range(2):
                path=[]
                for t in np.linspace(0,1,7):
                    x=sign*(abs(eye[0])+.23+.11*t);y=eye[1]-.055-.06*n-.06*t
                    path.append([x,y,front(x,y)+.02])
                cord(('Smile creases','aa7a68'),path,[.001,.008,.009,.009,.007,.004,.001])
    if name in ('Mei','Mina','Bun'):
        # Curling, tapered locks fan out from the tied base. Separate brass hair clasp.
        tie=np.array([0,top-.33,cz-rz*.74])
        jewel(gold,tie,(.25,.17,.18))
        for n in range(7):
            ts=np.linspace(0,1,21);phase=n*2.399;path=[]
            for t in ts:
                spread=np.sin(np.pi*t*.85)
                path.append(tie+[np.cos(phase)*.37+(np.sin(6*t+phase)*.50+.48)*spread,
                    -.10-t*(.68 if name=='Bun' else 2.25)+.22*np.sin(4*t),
                    -.12-spread*.46+.25*np.cos(7*t+phase)*spread])
            cord(('Tied hair curls',hair_colour),path,[.015+.145*np.sin(np.pi*(.10+.90*t))**.7 for t in ts])
    if name in ('Nur','Makcik'):
        # A foreground fold crosses below the chin and turns toward the shoulder.
        for j in range(2):
            path=[]
            for t in np.linspace(0,1,28):
                x=rx*(-.96+1.94*t);y=eye[1]-1.13-.48*np.sin(np.pi*t)+.27*t-.09*j
                z=cz+rz*(.72+.41*np.sin(np.pi*t))
                path.append([x,y,z])
            cord(('Hijab gathered edge',hair_colour),path,[.07+.055*np.sin(np.pi*t) for t in np.linspace(0,1,28)])
        pin=np.array([rx*.91,eye[1]-.89,cz+rz*.81]);jewel(gold,pin,(.072,.072,.045))
    if name in ('Kavi','Auntie'):
        # Coiled ridges break up the round mass at the crown.
        for sign in [-1,1]:
            centre=np.array([sign*rx*.82,top+.02,cz-rz*.22])
            if name=='Auntie':centre=np.array([sign*rx*.71,eye[1]+.58,cz+.12])
            for j in range(5):
                path=[]
                for a in np.linspace(.12,3.02,20):
                    phi=-1.05+j*.48+.28*np.sin(a)
                    path.append(centre+[.451*np.sin(a)*np.cos(phi),.416*np.cos(a),.453*np.sin(a)*np.sin(phi)])
                cord(('Coiled highlights','554238'),path,[.023]*len(path))
    finish('head')
    torso=body[ids];torso=torso[np.abs(torso[:,0])<2.0]
    def chest(x,y):
        d=(torso[:,0]-x)**2+(torso[:,1]-y)**2
        near=torso[np.argpartition(d, min(26,len(d)-1))[:26]]
        return np.array([x,y,near[:,2].max()+.042])
    collar_y=positions[bones.index('clavicle_l'),1]-.15
    if not original:
        # Sewn bodice panels sampled around the actual torso. Shape the neckline in
        # three dimensions, with a separate raised neckline binding and tailored hem.
        cut=body[ids]
        lower=collar_y-2.18 if name!='Nur' else collar_y-3.7
        cloth=('Fitted bodice',accent if name not in ('Rani','Kavi') else 'ede1ce')
        edging=('Piping',('c6a36f' if name not in ('Jun','Mina') else '294a3b' if name=='Jun' else 'b65d70'))
        tris=cut[tri]
        low=tris[:,:,1].min(axis=1);high=tris[:,:,1].max(axis=1)
        middle=positions[bones.index('spine_02'),2]
        def panelpt(a,t):
            sn=np.sin(a);cs=np.cos(a)
            neck={'Jun':.74,'Sora':.29,'Yue':.54,'Mina':.35,'Mei':.49,'Rani':.95,'Kavi':.67,'Nur':.14}[name]
            dip=neck*max(sn,0)**2+.56*abs(cs)**3
            if name=='Yue':dip+=.47*cs
            y=lower+t*(collar_y-dip-lower)
            # Intersect the actual torso triangles with the garment ray. The first
            # positive crossing is the shirt surface even when an arm lies beyond it.
            candidates=tris[(low<=y)&(high>=y)]
            origin=np.array([0,y,middle]);direction=np.array([cs,0,sn])
            edge1=candidates[:,1]-candidates[:,0];edge2=candidates[:,2]-candidates[:,0]
            cross=np.cross(direction,edge2);det=(edge1*cross).sum(1)
            good=abs(det)>1e-7;inv=np.divide(1,det,out=np.zeros_like(det),where=good)
            delta=origin-candidates[:,0];u=(delta*cross).sum(1)*inv
            q=np.cross(delta,edge1);v=(q@direction)*inv;r=(edge2*q).sum(1)*inv
            hits=r[good&(u>=-.00001)&(v>=-.00001)&(u+v<=1.00001)&(r>.10)]
            radius=(hits.min() if len(hits) else .9)+.054
            return origin+radius*direction
        angles=np.linspace(0,2*np.pi,65)
        rows=[[panelpt(a,t) for a in angles] for t in np.linspace(0,1,16)]
        patch(cloth,rows)
        for row in [rows[0],rows[-1]]:cord(edging,row,[.028]*len(row))
        if name=='Nur':
            for side in [-1,1]:
                path=[panelpt(np.pi/2+side*(.09+.5*t),t) for t in np.linspace(0,1,28)]
                cord(gold,path,[.023]*len(path))
        if name=='Jun':
            for side in [-1,1]:
                path=[panelpt(np.pi/2+side*(.58+.48*t),t) for t in np.linspace(0,1,24)]
                cord(('Flatlock','61907a'),path,[.017]*len(path))
    if original and name!='Makcik':
        shirt={'Cap':'dfac4d','Auntie':'d68c9e'}.get(name,'e8dfcd')
        for sign in [-1,1]:
            # Lapels fold forward from the neck and return along the shoulder.
            corners=[chest(sign*x,collar_y-y)+[0,0,.068] for x,y in
                [(.36,-.22),(.73,-.04),(.90,.20),(.56,.62),(.38,.22)]]
            mid=np.mean(corners,axis=0)+[0,0,.08]
            cloth=('Folded collar',shirt)
            for i,a in enumerate(corners):
                b=corners[(i+1)%len(corners)]
                patch(cloth,[[mid,mid],[a,b]])
            cord(('Collar topstitch','ac9781'),corners+[corners[0]],[.012]*6)
    if name in ('Cap','Bun','Specs','Turban'):
        for s in [-1,1]:
            cord(('Apron straps',accent),[chest(s*x,collar_y-y) for x,y in [(1.0,.75),(.92,.45),(.77,.15),(.61,0)]],[.075]*4)
            jewel(gold,chest(s*.92,collar_y-.73),(.060,.060,.035))
    if name in ('Mina','Kavi','Nur'):
        for side in [-1,1]:
            path=[chest(side*x,collar_y-y) for x,y in [(.38,.01),(.72,.32),(.61,.55),(.88,.65),(.46,1.18),(.22,1.44)]]
            cord(gold,path,[.024]*len(path))
        for n in range(4):jewel(gold,chest(.06,collar_y-.67-.29*n),(.042,.042,.025))
    if name in ('Mei','Kavi','Mina','Yue','Rani','Sora'):
        y=collar_y-1.7;x=.63 if name!='Kavi' else 0
        if name in ('Mina','Kavi'):
            p=chest(0,y)
            for side in [-1,1]:
                patch(('Blouse knot',accent),[[p+[side*t*.36,.07*np.sin(t*3)-s*t*.13,t*.18] for s in [-1,0,1]] for t in np.linspace(.05,1,10)])
            jewel(('Knot centre',accent),p+[0,0,.09],(.11,.105,.11))
        else:
            for n in range(3):
                path=[chest(x+.15*np.sin(a+n),y+.12*n+.12*np.cos(a+n)) for a in np.linspace(0,5.2,15)]
                cord(gold,path,[.011]*len(path))
    finish(None)

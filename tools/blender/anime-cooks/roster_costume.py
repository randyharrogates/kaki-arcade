"""Fit cloth overlays and small hardware to the approved turnaround, preserving skin weights.

Coordinates in the patterns are percentages of standing height, measured down the
front drawing from its crown. Each row is (left x, left y, right x, right y).
"""
import numpy as np
from PIL import Image, ImageDraw

from mesh import normals


# The seams follow the drawings. Flared panels retain the underlying leg and hip
# influences, so a stride can open the drape instead of pulling a rigid sheet.
PATTERNS = {
    'Cap': [
        ('Checked service cloth', [(-6.2,42,-2.6,42),(-8.4,50,-2.6,50),(-9.0,59,-1.9,61)], .010),
        ('Burgundy waist binding',[(-8.9,39.7,8.5,39.5),(-8.5,42.2,8.0,41.8)],.005)],
    'Uncle': [
        ('Shoulder towel',[(-7.3,16.5,-4.9,16.4),(-8.8,24,-4.2,24),(-9.2,32,-3.4,31.7),(-9.6,39,-2.7,38.6)],.010),
        ('Indigo apron pocket',[(-.1,46.2,9.0,45.9),(-.1,49.6,9.1,49.1),(-.2,55.7,9.1,54.9)],.005)],
    'Auntie': [
        ('Left apron pocket',[(-13.2,48.5,-3.6,48.5),(-13.4,58.8,-3.6,59.2)],.006),
        ('Right apron pocket',[(1.1,48.6,11.5,48.2),(1.0,59.1,12.1,58.3)],.006)],
    'Makcik': [
        ('Headscarf drape',[(-9.1,17,9.0,16.7),(-9.4,20.8,10.4,19.4),(-6.5,27.4,8.6,24.0),(-.3,32.4,5.5,28.3)],.009),
        ('Checked towel',[(-5.8,42.3,-.7,42.4),(-6.8,50.0,-.2,50.2),(-7.4,59.4,.3,61.0)],.008)],
    'Bun': [
        ('Ochre apron neck strap',[(-5.95,23.55,-4.25,22.68),(-6.15,26.4,-4.13,26.3)],.003),
        ('Checked apron cloth',[(-1.4,47.1,3.0,47.0),(-1.8,54.2,3.7,54.1),(-2.0,62.0,4.6,61.4)],.010)],
    'Specs': [
        ('Striped service towel',[(-8.2,44.0,-6.1,44.0),(-10.4,50.7,-6.1,50.6),(-13.4,60.5,-5.8,63.4)],.011)],
    'Turban': [
        ('Checked apron cloth',[(-8.4,44.0,-5.1,44.3),(-10.3,52.1,-5.1,52.3),(-12.5,60.8,-5.4,62.0)],.010),
        ('Forest apron pocket',[(-4.4,51.8,5.0,51.2),(-4.2,62.0,5.2,61.0)],.006)],
    'Songkok': [
        ('Tan service cloth',[(-5.5,43.8,-2.4,44.0),(-7.0,50.0,-2.2,49.8),(-8.8,59.5,-2.9,62.5)],.011),
        ('Rust apron pocket',[(.5,51.4,11.2,50.8),(.6,62.6,12.3,61.3)],.006)],
    'Mei': [
        ('Left floral sash tail',[(-8.3,43.6,-5.8,43),(-11.7,52,-7.7,52),(-14.2,61.7,-10.3,65.6),(-14.0,69.4,-12.0,67.0)],.013),
        ('Right floral sash tail',[(6.2,43.2,8.9,43.9),(8.5,51.6,11.0,52.0),(10.7,63.4,14.6,61.5),(12.4,67.4,13.9,69.1)],.013)],
    'Nur': [
        ('Neck scarf and fall',[(3.7,20.2,6.2,20.5),(3.5,25,7.1,24.5),(5.2,32.0,8.4,28.4),(7.5,35.5,8.9,32.1)],.010),
        ('Embroidered gown overlap',[(-7.9,46.1,7.4,41.9),(-10.1,58.6,8.6,47.5),(-11.6,73,4.7,59.8),(-13.0,95.0,3.2,73.8),(1.1,95.5,3.8,91.7)],.008)],
    'Kavi': [
        ('Checked side towel',[(-7.6,41.3,-5.4,42.3),(-10.6,47.2,-6.8,47.4),(-14.1,57.6,-9.9,60.7)],.011),
        ('Skort waistband',[(-6.0,41.1,8.6,40.4),(-6.2,42.7,9.1,42.2)],.004)],
    'Sora': [
        ('Violet sash fall',[(3.5,45.2,7.8,41.9),(.1,50.0,8.6,44.0),(.8,55.1,6.3,49.7),(2.9,59.4,6.1,54.5)],.009),
        ('Gold tassel',[(8.2,45,8.9,45),(8.3,51,9.0,50.9),(7.8,56,9.7,55.9)],.008)],
    'Rani': [
        ('Orange knotted hip wrap',[(-8.7,42.8,6.8,41),(-11.2,50.7,5.5,44.8),(-13.2,60.1,-.3,49.8),(-13.2,65,-7.4,56.9)],.012),
        ('Long sash fall',[(6.1,42.7,9.4,42.0),(9.2,50.2,12.3,49.1),(9.4,62.1,13.7,61.1),(11.1,68.7,13.1,71.9)],.011)],
    'Yue': [
        ('Sheer diagonal sarong',[(-7.4,39.4,7.9,38.1),(-8.6,43.8,7.5,39.7),(-10.8,51.1,5.9,42.5),(-11.4,56.0,2.7,47.1),(-10.9,57.5,-1.6,50.8)],.009),
        ('Folded side drape',[(7.4,39.7,9.0,39.0),(7.0,44.7,10.6,42.7),(7.5,50.9,12.9,50.8),(8.8,55.2,11.2,56.4)],.012)],
    'Mina': [
        ('Floral wrap front',[(-6.1,45,6.1,47.4),(-5.6,47.6,10.9,52.0),(-1.7,59.3,12.5,58.1),(1.0,68.4,8.6,61.1)],.011),
        ('Hip tassel',[(7.2,48.0,7.8,48.0),(7.0,52.3,7.9,52.3),(6.4,57.6,8.9,57.5)],.008)],
}


def add_costume(model, name, front, height):
    """Add after fitted_surface has populated the skin, before exporting the GLB."""
    def read(index):
        acc=model.doc['accessors'][index]
        view=model.doc['bufferViews'][acc['bufferView']]
        dtype={5126:'<f4',5123:'<u2',5121:'u1'}[acc['componentType']]
        return np.frombuffer(model.bin,dtype=dtype,count=view['byteLength']//np.dtype(dtype).itemsize,
                             offset=view['byteOffset']).reshape(acc['count'],-1).copy()
    # Cast a ray through the skinned front surface. In particular the new
    # circumferential head has both temples at the same projected coordinate.
    surfaces=[m['primitives'][0] for m in model.doc['meshes']
              if (m['name'].endswith(' front') or 'sculpted head' in m['name']) and 'profile' not in m['name']]
    positions,joints,weights=[np.concatenate([read(p['attributes'][k]) for p in surfaces])
                              for k in ('POSITION','JOINTS_0','WEIGHTS_0')]
    offsets=np.cumsum([0]+[model.doc['accessors'][p['attributes']['POSITION']]['count'] for p in surfaces[:-1]])
    faces=np.concatenate([read(p['indices']).reshape(-1,3).astype(int)+offset for p,offset in zip(surfaces,offsets)])
    xy=positions[:,:2]/height
    xy=np.column_stack((xy[:,0],1-xy[:,1]))*100
    coords=xy[faces];low=np.floor(coords.min(axis=1)).astype(int);high=np.floor(coords.max(axis=1)).astype(int)
    cells={}
    for i,((x0,y0),(x1,y1)) in enumerate(zip(low,high)):
        for row in range(y0,y1+1):
            for column in range(x0,x1+1):
                cells.setdefault((column,row),[]).append(i)
    def surface(x,t,rise):
        candidates=cells.get((int(np.floor(x)),int(np.floor(t))),[])
        hit=False
        if candidates:
            tris=coords[candidates];u=tris[:,1]-tris[:,0];v=tris[:,2]-tris[:,0];d=np.array([x,t])-tris[:,0]
            det=u[:,0]*v[:,1]-u[:,1]*v[:,0];det=np.where(abs(det)>1e-7,det,np.nan)
            b=(d[:,0]*v[:,1]-d[:,1]*v[:,0])/det;c=(u[:,0]*d[:,1]-u[:,1]*d[:,0])/det
            bary=np.column_stack((1-b-c,b,c))
            valid=np.all(bary>=-.0001,axis=1)
            if valid.any():
                ids=faces[np.asarray(candidates)[valid]];w=bary[valid]
                depth=(positions[ids,2]*w).sum(1);k=np.argmax(depth)
                z=depth[k];owner=ids[k,np.argmax(w[k])];hit=True
        if not hit:
            dist=(xy[:,0]-x)**2+(xy[:,1]-t)**2
            nearest=np.argpartition(dist,4)[:4];owner=nearest[np.argmax(positions[nearest,2])]
            z=positions[owner,2]
        return ([x*.01*height,(1-t*.01)*height,z+rise*height],
                [(front.center+x*.01*front.height)/front.image.width,
                 (front.top+t*.01*front.height)/front.image.height],
                joints[owner],weights[owner])

    def piece(label,data,tri,mat):
        pos,uv,j,w=map(np.array,zip(*data));tri=np.asarray(tri,dtype=int)
        model.mesh(name+' '+label,pos,normals(pos,tri),uv,tri,j,w,mat)

    paint=next(i for i,m in enumerate(model.doc['materials']) if m['name']=='Painted front')
    for label,rows,lift in PATTERNS[name]:
        data=[];tri=[]
        rows=np.asarray(rows)
        # Resolve long panels down their length. The leading fold and free lower
        # edge rise from the fastened top; their UVs stay on the original fabric.
        n=12
        bands=[]
        for a,b in zip(rows,rows[1:]):
            count=max(2,int(np.linalg.norm(b-a)/2))
            bands.extend(a+(b-a)*i/count for i in range(count))
        bands.append(rows[-1])
        for i,(lx,lt,rx,rt) in enumerate(bands):
            drop=i/(len(bands)-1)
            for j,u in enumerate(np.linspace(0,1,n+1)):
                ripple=(.32+.68*drop)*(.30+.70*np.sin(np.pi*u)**2)*(.60+.40*np.sin(3*np.pi*u)**2)
                data.append(surface(lx+(rx-lx)*u,lt+(rt-lt)*u,.0015+lift*ripple))
                if i and j:
                    k=len(data)-1
                    tri.extend([(k-n-2,k-1,k),(k-n-2,k,k-n-1)])
        # An actual turned edge closes the relief where the garment stands
        # clear of the base. The rim inherits the same paint and skinning.
        end=len(bands)*(n+1)-1
        perimeter=[*range(n+1),*range(2*n+1,end+1,n+1),
                   *range(end-1,end-n-1,-1),*range(end-2*n-1,0,-(n+1))]
        for a,b in zip(perimeter,perimeter[1:]+perimeter[:1]):
            rim=[]
            for ix in (a,b):
                pos,uv,j,w=data[ix];q=pos.copy();q[2]-=height*.003
                rim.append(len(data));data.append((q,uv,j,w))
            tri.extend([(a,b,rim[1]),(a,rim[1],rim[0])])
        piece(label,data,tri,paint)

    knot_level={'Cap':41.5,'Uncle':41.4,'Auntie':41.6,'Makcik':42.0,
                'Bun':42.0,'Specs':42.4,'Turban':42.7,'Songkok':42.0}
    if name in knot_level:
        # The eight work turnarounds all show a tied apron at centre back.
        # Give each loop an opening viewed from the side and let the free tails
        # fall over the hips. Seam UVs come from the existing registered rear chart.
        rear=[m['primitives'][0]['attributes'] for m in model.doc['meshes']
              if m['name'].endswith(' reverse') and 'profile' not in m['name']]
        pts,uvs,rj,rw=[np.concatenate([read(a[k]) for a in rear])
                       for k in ('POSITION','TEXCOORD_0','JOINTS_0','WEIGHTS_0')]
        xy_back=np.column_stack((pts[:,0]/height,1-pts[:,1]/height))*100
        rear_paint=next(i for i,m in enumerate(model.doc['materials']) if m['name']=='Painted back')
        for sign in (-1,1):
            def ribbon(label,loop):
                data=[];tri=[];level=knot_level[name]
                for i,f in enumerate(np.linspace(0,1,29)):
                    for j,u in enumerate(np.linspace(-1,1,6)):
                        if loop:
                            x=sign*(.5+4.7*np.sin(np.pi*f)+u*.70*np.sin(np.pi*f))
                            t=level+1.75*np.sin(2*np.pi*f)+.7*f+u*.78
                            stand=.0018+.018*np.sin(np.pi*f)**.8
                        else:
                            x=sign*(.65+2.75*f+u*(.70+1.0*f))
                            t=level+1+15.7*f+sign*.55*f*u
                            stand=.0023+.008*f+.002*np.sin(np.pi*f)*u
                        delta=xy_back-[x,t];dist=np.einsum('ij,ij->i',delta,delta)
                        ids=np.argpartition(dist,4)[:4];w=1/np.maximum(dist[ids],.0001)
                        z=np.average(pts[ids,2],weights=w)-stand*height
                        owner=ids[np.argmin(dist[ids])]
                        data.append(([x*.01*height,(1-t*.01)*height,z],
                                     np.average(uvs[ids],axis=0,weights=w),rj[owner],rw[owner]))
                        if i and j:
                            k=len(data)-1
                            tri.extend([(k-7,k,k-1),(k-7,k-6,k)])
                piece(label+' '+str(sign),data,tri,rear_paint)
            ribbon('Apron bow loop',True)
            ribbon('Apron tie end',False)

    # Press studs, the scarf clasp and the tied brooches are sampled from the
    # actual drawing. Their highlights project above the cloth on the turn.
    hardware={
        'Cap':[('Cap badge',0,2.0,1.3,1.1)],
        'Bun':[('Apron buckle',0,39.4,2.4,.9)],
        'Makcik':[('Scarf clasp',-8.8,18.9,1.5,1.6)],
        'Nur':[('Scarf brooch',4.8,20.5,1.5,1.5)],
        'Kavi':[('Left hair tie',-6.3,7.4,.75,1.9),('Right hair tie',6.3,7.4,.75,1.9)],
        'Rani':[('Wrap knot',6.7,42.7,2.4,2.2)],
        'Sora':[('Floral clasp',7.2,44.2,2.1,1.4)],
        'Mina':[('Sash buckle',7.2,47.0,1.6,1.7)],
        'Songkok':[('Collar button',0,21.4,.42,.46)],
        'Turban':[('Left apron stud',-5.8,27.5,.68,.68),('Right apron stud',7.2,27.5,.68,.68)],
    }
    for label,x,y,rx,ry in hardware.get(name,()):
        data=[surface(x,y,.009)]
        for radius in (.45,.78,1):
            for angle in np.linspace(0,2*np.pi,32,endpoint=False):
                data.append(surface(x+rx*radius*np.cos(angle),y+ry*radius*np.sin(angle),
                                    .0016+.0074*np.sqrt(1-radius**2)))
        tri=[]
        for j in range(32):
            k=(j+1)%32
            tri.append((0,1+k,1+j))
            for layer in (1,33):
                tri.extend([(layer+j,layer+k,layer+32+k),(layer+j,layer+32+k,layer+32+j)])
        piece(label,data,tri,paint)

    if name=='Specs':
        # Only Specs wears glasses in the approved front view. Use the optical
        # centres and rim extents measured from that character's own portrait.
        frame=model.material('Polished dark spectacle frame',colour='39291e')
        def tube(label,points,radius):
            data=[];tri=[]
            for i,(x,t) in enumerate(points):
                before=np.asarray(points[max(0,i-1)]);after=np.asarray(points[min(len(points)-1,i+1)])
                tangent=after-before;cross=np.array([-tangent[1],tangent[0]])/max(np.linalg.norm(tangent),1e-8)
                for j,theta in enumerate(np.linspace(0,2*np.pi,8,endpoint=False)):
                    dx,dt=cross*radius*np.cos(theta)
                    data.append(surface(x+dx,t+dt,.0025+.01*radius*np.sin(theta)))
                    if i:
                        a=(i-1)*8+j;b=(i-1)*8+(j+1)%8
                        tri.extend([(a,a+8,b+8),(a,b+8,b)])
            piece(label,data,tri,frame)
        # A mostly clear cutout lens supports both the studio renderer and the
        # kitchen's cutout material pass without ever projecting eye paint twice.
        glint=Image.new('RGBA',(128,128),(207,223,225,0))
        draw=ImageDraw.Draw(glint)
        draw.arc((12,12,116,116),207,229,fill=(207,223,225,130),width=1)
        lens=model.material('Clear spectacle lens glint',glint,alpha=True)
        for cx in (-2.42,2.61):
            circle=[(cx+1.90*np.cos(a),9.83+1.89*np.sin(a)) for a in np.linspace(0,2*np.pi,65)]
            tube('Eyewire '+str(cx),circle,.14)
            data=[]
            for x,t in [(cx,9.83),*circle[:-1]]:
                pos,_,j,w=surface(x,t,.0019)
                data.append((pos,[.5+(x-cx)/3.8,.5+(t-9.83)/3.78],j,w))
            piece('Optical lens '+str(cx),data,[(0,1+(i+1)%64,1+i) for i in range(64)],lens)
        tube('Nose bridge',[(-.53,9.56),(-.17,9.40),(.34,9.40),(.73,9.56)],.13)
        head=next((m for m in model.doc['meshes'] if m['name']==name+' sculpted head'),None)
        if head:
            shell=read(head['primitives'][0]['attributes']['POSITION'])
            for side,cx in [(-1,-2.42),(1,2.61)]:
                start,uv,j,w=surface(cx+1.90*side,9.70,.0025)
                start=np.array(start)
                # Follow the side of the skull in depth from the hinge to the ear.
                # The temples turn down over the ear where the drawing loses them
                # under the swept hair.
                path=[start]
                for f in np.linspace(0,1,24)[1:]:
                    z=start[2]-height*.081*f
                    y=start[1]+height*(.004*np.sin(np.pi*f)-.009*f**4)
                    stripe=shell[(shell[:,0]*side>0)&(abs(shell[:,1]-y)<height*.004)]
                    if not len(stripe):continue
                    nearest=np.argsort(abs(stripe[:,2]-z))[:8]
                    x=side*(np.max(stripe[nearest,0]*side)+.0012*height)
                    path.append(np.array([x,y,z]))
                data=[];tri=[]
                for i,p in enumerate(path):
                    tangent=path[min(i+1,len(path)-1)]-path[max(i-1,0)]
                    horizontal=np.cross(tangent,[0,1,0]);horizontal/=max(1e-8,np.linalg.norm(horizontal))
                    vertical=np.cross(horizontal,tangent);vertical/=max(1e-8,np.linalg.norm(vertical))
                    for k,angle in enumerate(np.linspace(0,2*np.pi,8,endpoint=False)):
                        shape=horizontal*np.cos(angle)+vertical*1.3*np.sin(angle)
                        data.append((p+height*.0011*shape,uv,j,w))
                        if i:
                            a=(i-1)*8+k;b=(i-1)*8+(k+1)%8
                            tri.extend([(a,a+8,b+8),(a,b+8,b)])
                piece('Spectacle temple '+str(side),data,tri,frame)

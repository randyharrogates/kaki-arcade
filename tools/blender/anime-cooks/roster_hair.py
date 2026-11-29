"""Rear coiffures and footwear fitted to each cook's directional turnarounds."""
import numpy as np
from PIL import Image

from mesh import normals


# Ring landmarks read from each profile. Each entry is (height below crown,
# lateral centre, depth, lateral radius, depth radius) as fractions of stature.
LOCKS={
    'Nur': [(0.003,-.011,-.058,.005,.004),(.016,-.012,-.067,.026,.028),
            (.045,-.013,-.079,.030,.034),(.085,-.018,-.084,.027,.031),
            (.126,-.028,-.088,.023,.024),(.161,-.037,-.099,.024,.025),
            (.188,-.038,-.105,.024,.029),(.208,-.038,-.095,.017,.021),
            (.226,-.035,-.078,.002,.002)],
    'Mina': [(.075,-.005,-.060,.009,.008),(.089,-.007,-.075,.022,.018),
             (.120,-.006,-.082,.027,.026),(.162,-.010,-.080,.029,.024),
             (.206,-.014,-.090,.039,.030),(.246,-.014,-.105,.041,.033),
             (.280,-.012,-.100,.036,.031),(.312,-.018,-.101,.034,.028),
             (.342,-.023,-.112,.030,.026),(.369,-.027,-.104,.024,.022),
             (.396,-.016,-.101,.015,.012),(.411,-.010,-.098,.002,.002)],
    'Bun': [(.002,-.009,-.054,.003,.003),(.012,-.014,-.061,.028,.028),
            (.033,-.014,-.071,.041,.038),(.055,-.011,-.073,.042,.035),
            (.074,-.009,-.068,.033,.028),(.081,-.008,-.061,.006,.006)],
    'Yue': [(.066,.013,-.045,.006,.006),(.080,.017,-.058,.025,.022),
            (.096,.018,-.064,.035,.031),(.118,.018,-.067,.033,.030),
            (.132,.014,-.063,.023,.022),(.141,.012,-.056,.003,.003)],
    'Sora': [(.003,-.005,-.050,.003,.003),(.014,-.006,-.061,.027,.025),
             (.036,-.006,-.070,.037,.034),(.058,-.006,-.069,.039,.034),
             (.077,-.003,-.066,.031,.027),(.089,-.003,-.057,.006,.006)],
}


def interpolate(knots,u):
    knots=np.asarray(knots);k=np.clip(np.searchsorted(knots[:,0],u)-1,0,len(knots)-2)
    a,b=knots[k],knots[k+1];dx=b[:,0]-a[:,0];v=((u-a[:,0])/dx)[:,None]
    slope=np.gradient(knots[:,1:],knots[:,0],axis=0)
    return (2*v**3-3*v**2+1)*a[:,1:]+(v**3-2*v**2+v)*dx[:,None]*slope[k]+(-2*v**3+3*v**2)*b[:,1:]+(v**3-v**2)*dx[:,None]*slope[k+1]


def hair_paint(name,back,minimum,maximum):
    # Sample the original strands on the rear drawing. Exclude warm skin,
    # jacket, background, and jewellery before making a seamless pigment chart.
    source=np.asarray(back.image,dtype=float);xx=(np.arange(back.image.width)-back.center)/back.height
    rows=[];last={'Nur':[46,36,48],'Mina':[78,48,36],'Bun':[52,41,38],
                  'Sora':[53,39,44],'Yue':[53,72,73]}[name]
    ang=np.linspace(0,2*np.pi,257)
    for t in np.linspace(minimum,maximum,196):
        y=round(back.top+t*back.height);row=source[y]
        r,g,b=row.T
        paint=(abs(xx)<(.048 if name=='Mina' else .040))&back.mask[y]
        if name=='Yue':
            paint &= (r<110)&(g>r*.96)&(b>r*.92)
        elif name=='Mina':
            paint &= (r<134)&(g<97)&(b<84)&(r>g*1.08)&(g>b*.96)
        else:
            paint &= (r<115)&(g<100)&(b<109)&(b<r*1.33)&(r<g*1.52)
        samples=row[paint]
        if len(samples)>2:
            last=np.array([np.interp((.5+.46*np.cos(ang+.33*np.sin(t*55)))*(len(samples)-1),
                                     np.arange(len(samples)),samples[:,i]) for i in range(3)]).T
        band=(.98+.05*np.cos(ang*9+15*t)+.025*np.sin(ang*23+11*t))[:,None]
        rows.append(np.clip(np.asarray(last)*band,0,255))
    return Image.fromarray(np.uint8(rows))


def add_hair(model,name,back,height,names):
    if name not in LOCKS:return
    knots=np.array(LOCKS[name]);minimum,maximum=knots[[0,-1],0]
    paint=model.material(name+' matched hair pigments',hair_paint(name,back,minimum,maximum))
    ornaments={}
    def patch(label,pos,uv,tri,mat):
        pos=np.asarray(pos).reshape(-1,3)*height;pos[:,1]=height-pos[:,1]
        tri=np.asarray(tri,dtype=int)
        j=np.zeros((len(pos),4),dtype='uint8');j[:,0]=names.index('head')
        w=np.zeros((len(pos),4));w[:,0]=1
        uv=np.asarray(uv).reshape(-1,2)
        if mat!=paint:
            ornaments.setdefault(mat,[]).append((pos,uv,tri,j,w))
        else:model.mesh(name+' '+label,pos,normals(pos,tri),uv,tri,j,w,mat)
    def skin(label,pos,uv,mat):
        grid=np.arange(pos.shape[0]*pos.shape[1]).reshape(pos.shape[:2])
        a,b,c,d=grid[:-1,:-1],grid[:-1,1:],grid[1:,:-1],grid[1:,1:]
        tri=np.concatenate([np.stack((a,c,d),-1).reshape(-1,3),np.stack((a,d,b),-1).reshape(-1,3)])
        patch(label,pos,uv,tri,mat)
    def lock(label,knots,flutes,twist,phase=0):
        t=np.linspace(knots[0][0],knots[-1][0],63)
        x,z,rx,rz=interpolate(knots,t).T
        a=np.linspace(0,2*np.pi,49)[None,:];p=(t-minimum)/(maximum-minimum)
        angle=a+twist*p[:,None]+phase
        wave=1+.057*np.cos(flutes*angle)+.023*np.cos(2*flutes*angle)
        xx=x[:,None]+rx[:,None]*np.cos(a)*wave
        zz=z[:,None]+rz[:,None]*np.sin(a)*wave
        tt=np.broadcast_to(t[:,None],xx.shape)
        uv=np.stack((np.broadcast_to(a/(2*np.pi),xx.shape),np.broadcast_to(p[:,None],xx.shape)),-1)
        skin(label,np.stack((xx,tt,zz),-1),uv,paint)
    lock('tied ponytail' if name in ('Nur','Mina') else 'coiled bun',knots,7,2.2 if name=='Mina' else 1.4)
    # The free strands have separate tapered ends, lifted off the core profile.
    # Their roots sit inside the main lock so an angled view cannot show a gap.
    if name in ('Nur','Mina'):
        for side in (-1,1):
            if name=='Nur':
                extra=[(.091,-.021+side*.013,-.092,.008,.009),(.139,-.029+side*.013,-.095,.012,.012),
                       (.166,-.040+side*.009,-.106,.010,.012),(.178,-.039+side*.018,-.122,.007,.009),
                       (.186,-.038+side*.019,-.139,.001,.001)]
            else:
                extra=[(.158,-.007+side*.026,-.085,.011,.014),(.205,-.010+side*.032,-.099,.014,.018),
                       (.251,-.014+side*.032,-.118,.014,.017),(.298,-.018+side*.026,-.105,.011,.012),
                       (.344,-.023+side*.023,-.121,.014,.012),(.382,-.024+side*.015,-.109,.009,.008),
                       (.406,-.010+side*.014,-.117,.001,.001)]
            lock('swept lock '+str(side),extra,4,2.0,side)
    if name in ('Nur','Mina'):
        # A bent lock can turn upward at the tip. Orient each ring across its
        # own path tangent so the cross section stays round through that turn.
        curls={
            'Nur':[
                [(-.023,.106,-.089,.012),(-.026,.134,-.107,.012),(-.030,.151,-.124,.011),(-.031,.149,-.135,.006),(-.030,.138,-.138,.001)],
                [(-.031,.157,-.100,.013),(-.034,.182,-.112,.013),(-.036,.196,-.128,.010),(-.035,.189,-.138,.005),(-.034,.182,-.139,.001)],
            ],
            'Mina':[
                [(-.024,.190,-.094,.014),(-.026,.220,-.118,.013),(-.028,.244,-.133,.013),(-.025,.263,-.129,.009),(-.020,.272,-.117,.002)],
                [(-.036,.298,-.107,.011),(-.040,.319,-.129,.010),(-.042,.344,-.135,.009),(-.039,.354,-.126,.005),(-.038,.351,-.118,.001)],
            ],
        }
        for index,guide in enumerate(curls[name]):
            guide=np.asarray(guide);u=np.linspace(0,1,38)
            spline=interpolate(np.column_stack((np.linspace(0,1,len(guide)),guide)),u)
            path=spline[:,:3];tang=np.gradient(path,axis=0)
            tang/=np.linalg.norm(tang,axis=1)[:,None]
            cross=np.cross(tang,[1,0,0]);cross/=np.linalg.norm(cross,axis=1)[:,None]
            across=np.cross(cross,tang);a=np.linspace(0,2*np.pi,23)
            radial=across[:,None,:]*np.cos(a)[None,:,None]+cross[:,None,:]*np.sin(a)[None,:,None]
            pos=path[:,None,:]+spline[:,3,None,None]*radial
            uv=np.stack(np.broadcast_arrays(a[None,:]/(2*np.pi),(pos[:,:,1]-minimum)/(maximum-minimum)),-1)
            skin('curled end '+str(index),pos,uv,paint)
    if name not in ('Yue','Sora'):return
    gold=model.material(name+' hairpin gold',colour='bd883e')
    def jewel(label,centre,radii,mat):
        phi,theta=np.mgrid[.005:np.pi-.005:11j,0:2*np.pi:17j]
        dx=np.sin(phi)*np.cos(theta);dy=np.cos(phi);dz=np.sin(phi)*np.sin(theta)
        pos=np.stack((centre[0]+radii[0]*dx,centre[1]+radii[1]*dy,centre[2]+radii[2]*dz),-1)
        skin(label,pos,np.stack((theta/(2*np.pi),phi/np.pi),-1),mat)
    def flush():
        for mat,items in ornaments.items():
            offsets=np.cumsum([0]+[len(v[0]) for v in items[:-1]])
            pos,uv,tri,j,w=[np.concatenate([item[i]+off if i==2 else item[i]
                                           for item,off in zip(items,offsets)]) for i in range(5)]
            model.mesh(name+' '+model.doc['materials'][mat]['name'],pos,normals(pos,tri),uv,tri,j,w,mat)
    if name=='Yue':
        # Gold floral comb over the left side of the low chignon.
        for k in range(7):
            a=k*2*np.pi/7
            jewel('comb petal '+str(k),(.040,.091+.006*np.sin(a),-.066+.008*np.cos(a)),(.004,.004,.005),gold)
        jewel('comb centre',(.044,.091,-.066),(.005,.005,.005),gold)
        flush();return
    # Sora's right-side kanzashi has three gold pins and violet descending sprays.
    violet=model.material('Wisteria violet',colour='98518c')
    lilac=model.material('Wisteria lilac',colour='cf92bc')
    for k in range(3):
        start=np.array([-.047,.060,-.062]);end=np.array([-.092-(k%2)*.006,.020+k*.016,-.134+k*.005])
        direction=end-start;direction/=np.linalg.norm(direction)
        e1=np.cross(direction,[0,1,0]);e1/=np.linalg.norm(e1);e2=np.cross(direction,e1)
        u,a=np.mgrid[0:1:6j,0:2*np.pi:11j]
        shaft=start+u[:,:,None]*(end-start)+.0013*(np.cos(a)[:,:,None]*e1+np.sin(a)[:,:,None]*e2)
        skin('gold hairpin '+str(k),shaft,np.stack((u,a/(2*np.pi)),-1),gold)
        jewel('hairpin bead '+str(k),end,(.0037,.0037,.0037),gold)
    # Batch like-coloured petals into two primitives; the runtime keeps material batches.
    for strand in range(3):
        for k in range(6-strand):
            x=-.064-.006*strand+.0018*np.sin(k*.9)
            t=.066+.008*k+strand*.002
            z=-.101-.006*strand+.003*np.cos(k)
            width=.0041*(1-.085*k)
            jewel('wisteria '+str(strand)+'-'+str(k),(x,t,z),(width,.006,width),lilac if (strand+k)%3==0 else violet)
    flush()


def fit_shoes(model,profile,height):
    """Keep the heel fixed and shape the toe box to the side drawing's widths."""
    def attr(index):
        acc=model.doc['accessors'][index];view=model.doc['bufferViews'][acc['bufferView']]
        typ={5126:'<f4',5123:'<u2'}[acc['componentType']]
        return np.frombuffer(model.bin,dtype=typ,count=view['byteLength']//np.dtype(typ).itemsize,
                             offset=view['byteOffset']).reshape(acc['count'],-1)
    pieces=[]
    for mesh in model.doc['meshes']:
        primitive=mesh['primitives'][0];a=primitive['attributes']
        if model.doc['accessors'][a['POSITION']]['min'][1] < .085*height:
            pieces.append((primitive,a))
    if not pieces:return
    base=np.vstack([attr(a['POSITION']) for _,a in pieces])/height
    t=1-base[:,1];levels=np.linspace(.915,.998,35)
    rear=[];forward=[];width=[]
    for y in levels:
        sample=base[abs(t-y)<.004,2]
        rear.append(np.percentile(sample,1) if len(sample) else np.nan)
        forward.append(np.percentile(sample,99) if len(sample) else np.nan)
        row=round(profile.top+profile.height*y)
        rgb=np.asarray(profile.image)[row]
        dark=(rgb.mean(1)<118)&profile.mask[row]
        cols=np.flatnonzero(dark)
        width.append((cols[-1]-cols[0])/profile.height if len(cols)>2 else np.nan)
    def clean(values):
        a=np.array(values);valid=np.isfinite(a)
        if not np.any(valid):return np.full(len(levels),.05)
        a=np.interp(levels,levels[valid],a[valid])
        return np.convolve(np.pad(a,2,mode='edge'),[.10,.24,.32,.24,.10],mode='valid')
    rear,forward,width=map(clean,(rear,forward,width))
    # The side drawing measures the depth of one shoe. Limit correction when
    # the other heel, a gown or contact shadow crosses that scanline.
    gain=np.clip(width-(forward-rear),0,.064)
    for primitive,a in pieces:
        p=attr(a['POSITION']);depth=p[:,2]/height;y=1-p[:,1]/height
        fore=np.interp(y,levels,forward);heel=np.interp(y,levels,rear)
        u=np.clip((depth-heel)/np.maximum(fore-heel,.012),0,1)
        mix=np.clip((y-.927)/.043,0,1);mix=mix*mix*(3-2*mix)
        p[:,2]+=height*np.interp(y,levels,gain)*mix*u**1.6
        model.doc['accessors'][a['POSITION']].update(min=p.min(0).tolist(),max=p.max(0).tolist())
        attr(a['NORMAL'])[:]=normals(p.copy(),attr(primitive['indices']).reshape(-1,3))


def finish_hair_and_shoes(model,name,front,back,profile,height,names):
    add_hair(model,name,back,height,names)
    if name=='Auntie':add_auntie_curls(model,back,height,names)
    add_earrings(model,name,height,names)
    fit_shoes(model,profile,height)


# The centres, widths and lower curves come from the individual enlarged front
# crops. Hoops are open in the middle. The shorter ornaments are faceted drops.
EARRINGS={
    'Auntie':('hoop',-.067,.068,.145,.0080,.0110),
    'Bun':('drop',-.051,.054,.150,.0039,.0078),
    'Kavi':('drop',-.048,.047,.163,.0050,.0072),
    'Rani':('hoop',-.042,.045,.145,.0073,.0100),
    'Sora':('drop',-.033,.044,.137,.0031,.0092),
    'Yue':('drop',-.031,.036,.107,.0025,.0068),
    'Mina':('hoop',-.036,.056,.150,.0061,.0118),
    'Mei':('drop',-.042,.044,.167,.0041,.0098),
}


def add_earrings(model,name,height,names):
    if name not in EARRINGS:return
    head=next(m for m in model.doc['meshes'] if m['name']==name+' sculpted head')
    index=head['primitives'][0]['attributes']['POSITION']
    a=model.doc['accessors'][index];view=model.doc['bufferViews'][a['bufferView']]
    head=np.frombuffer(model.bin,'<f4',count=a['count']*3,offset=view['byteOffset']).reshape(-1,3).copy()/height
    kind,left,right,centre,rx,ry=EARRINGS[name];pieces=[]
    for sign,x in ((-1,left),(1,right)):
        t0=centre-ry
        distance=(head[:,0]-x)**2+(1-head[:,1]-t0)**2
        ids=np.argpartition(distance,24)[:24]
        z=np.quantile(head[ids,2],.71)+.0018
        if name=='Auntie':
            # Her earrings hang ahead of the low curls, not inside the cheek.
            # Rigidly carry both rings with the skull during the open-mouth smile.
            z=max(z,.026)
        if name=='Bun':
            # Her cheek fills the lower half of the drop in frontal projection.
            # Fit the visible pendant to that surface as well as to the lobe.
            cheek=(abs(head[:,0]-x)<rx+.002)&(abs(1-head[:,1]-centre)<ry)
            if cheek.any():z=max(z,np.max(head[cheek,2])+.0013)
        u,v=np.mgrid[0:2*np.pi:33j,0:2*np.pi:9j]
        # Tilt the hoops slightly into the sagittal plane as on the frontal drawing.
        if kind=='hoop':
            xx=x+(rx+.00145*np.cos(v))*np.cos(u)
            tt=centre+(ry+.00145*np.cos(v))*np.sin(u)
            tilt=-.87 if name=='Auntie' else .36
            zz=z+tilt*sign*(xx-x)+.0015*np.sin(v)
        else:
            u,v=np.mgrid[.002:np.pi-.002:15j,0:2*np.pi:13j]
            r=np.sin(u)*(1-.28*np.cos(u))
            xx=x+rx*r*np.cos(v)
            tt=centre-ry*np.cos(u)
            zz=z+rx*.72*r*np.sin(v)
        pos=np.stack((xx,1-tt,zz),-1).reshape(-1,3)*height
        grid=np.arange(len(pos)).reshape(u.shape)
        a,b,c,d=grid[:-1,:-1],grid[:-1,1:],grid[1:,:-1],grid[1:,1:]
        faces=np.r_[np.stack((a,c,d),-1).reshape(-1,3),np.stack((a,d,b),-1).reshape(-1,3)]
        pieces.append((pos,faces))
    pos=np.vstack([p for p,f in pieces]);tri=np.vstack((pieces[0][1],pieces[1][1]+len(pieces[0][0])))
    j=np.zeros((len(pos),4),dtype='uint8');j[:,0]=names.index('head')
    w=np.zeros((len(pos),4));w[:,0]=1
    mat=model.material('Warm gold earrings',colour='d09a43')
    model.mesh(name+' gold '+kind+' earrings',pos,normals(pos,tri),np.zeros((len(pos),2)),tri,j,w,mat)


def add_auntie_curls(model,back,height,names):
    """Nest staggered locks behind the ears; narrow the nape towards the jaw."""
    # Sample complete curls in the original back painting. These have irregular
    # crescent ridges and individual dark cores in the approved illustration.
    # Give the forms different parts of this drawing; one repeated spiral makes
    # the locks appear stamped on the head.
    patches=[(-.047,.075,.021,.018),(.003,.078,.021,.017),
             (.047,.076,.018,.018),(-.020,.117,.021,.016),
             (.027,.116,.019,.017),(.071,.109,.016,.016)]
    mat=next(i for i,m in enumerate(model.doc['materials']) if m['name']=='Painted back')
    pieces=[]
    def curl(cx,ct,cz,wide,tall,deep,angle,twist):
        phi,theta=np.mgrid[.006:np.pi-.006:19j,0:2*np.pi:27j]
        a=np.sin(phi)*np.cos(theta);b=np.sin(phi)*np.sin(theta)
        ridge=np.cos(theta-11*phi+twist+.30*np.sin(2*theta+phi))
        roundness=1+.055*ridge*np.sin(phi)
        local_x=wide*(a*roundness+.12*b)
        local_y=tall*(b*roundness-.10*a)
        local_z=deep*(np.cos(phi)+.15*ridge*np.sin(phi)**1.7)
        pos=np.stack((cx+np.cos(angle)*local_x+np.sin(angle)*local_z,
                      1-ct-local_y,cz-np.sin(angle)*local_x+np.cos(angle)*local_z),-1).reshape(-1,3)*height
        grid=np.arange(len(pos)).reshape(theta.shape)
        p,q,r,s=grid[:-1,:-1],grid[:-1,1:],grid[1:,:-1],grid[1:,1:]
        tris=np.r_[np.stack((p,q,s),-1).reshape(-1,3),np.stack((p,s,r),-1).reshape(-1,3)]
        px,py,dx,dy=patches[(len(pieces)*5+len(pieces)//3)%len(patches)]
        # As a lock curls away from the head its local outward-facing cap
        # keeps the authored paint; the tucked side returns to a dark root.
        sx=px+dx*(.82*a+.25*b)
        sy=py+dy*(.92*b-.18*a)
        uv=np.stack(((back.center+sx*back.height)/back.image.width,
                     (back.top+sy*back.height)/back.image.height),-1).reshape(-1,2)
        pieces.append((pos,uv,tris))
    # The foremost two locks curl around the lobes, outside the hoop openings.
    # Lower locks tuck in under the hoops, behind the jaw, on each side.
    for sign in (-1,1):
        for x,t,z,w,h,d,turn in [
                (.079,.086,.016,.020,.018,.021,.45),
                (.095,.107,.001,.020,.022,.022,.87),
                (.089,.132,-.021,.021,.021,.021,1.09),
                (.083,.151,-.031,.018,.015,.019,.95),
                (.063,.161,-.029,.018,.013,.018,.80)]:
            curl(sign*x,t,z,w,h,d,sign*turn,.55*sign)
    # Wrap the rear mass in alternating rows. Recede near the collar and
    # overlap adjacent locks, to preserve a continuous silhouette in profile.
    for row,(t,width,depth,count) in enumerate([(.087,.085,.095,8),(.115,.089,.096,9),
                                                (.139,.081,.087,8),(.156,.067,.072,7)]):
        for j,a in enumerate(np.linspace(np.pi*.55,np.pi*1.45,count)):
            angle=a+(row%2)*.065
            cx=width*np.sin(angle);cz=depth*np.cos(angle)-.010
            curl(cx,t+.0035*np.cos(3*angle),cz,.024,.020,.018,angle,
                 .33*row+.41*j)
    offsets=np.cumsum([0]+[len(pos) for pos,uv,tri in pieces[:-1]])
    pos=np.vstack([pos for pos,uv,tri in pieces]);uv=np.vstack([uv for pos,uv,tri in pieces])
    tri=np.vstack([piece[2]+off for piece,off in zip(pieces,offsets)])
    j=np.zeros((len(pos),4),dtype='uint8');j[:,0]=names.index('head')
    w=np.zeros((len(pos),4));w[:,0]=1
    model.mesh('Auntie sculpted curls around ears and nape',pos,normals(pos,tri),uv,tri,j,w,mat)

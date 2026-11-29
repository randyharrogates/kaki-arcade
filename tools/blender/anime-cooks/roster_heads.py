"""Fit a separate round skull, jaw and facial relief to registered front and profile drawings."""
import numpy as np
from PIL import Image
from mesh import normals

# Eye line, base of chin, corresponding profile landmarks, radius of the central head.
# Fractions of the character's illustrated height, measured on the aligned turnarounds.
LANDMARKS = {
    'Cap': (.081,.155,.075,.139,.076), 'Uncle': (.069,.145,.068,.135,.068),
    'Auntie': (.093,.177,.073,.149,.093), 'Makcik': (.079,.148,.068,.140,.080),
    'Bun': (.115,.188,.107,.170,.066), 'Specs': (.099,.166,.086,.146,.077),
    'Turban': (.093,.178,.079,.162,.086), 'Songkok': (.093,.175,.076,.154,.070),
    'Mei': (.122,.186,.100,.163,.062), 'Nur': (.100,.169,.087,.155,.063),
    'Kavi': (.113,.183,.107,.170,.060), 'Sora': (.098,.160,.091,.150,.061),
    'Rani': (.098,.155,.095,.157,.084), 'Mina': (.103,.166,.086,.148,.066),
    'Yue': (.073,.129,.069,.126,.064),
}
EXTRAS = {'Kavi','Mei','Sora','Nur','Yue','Bun','Mina'}

def ramp(lo,hi,values):
    u=np.clip((values-lo)/(hi-lo),0,1)
    return u*u*(3-2*u)

def trace(view, t, axis, limit, tail=False):
    result=[]
    for height in t:
        y=int(np.clip(round(view.top+height*view.height),0,view.mask.shape[0]-1))
        xx=(np.flatnonzero(view.mask[y])-axis)/view.height
        xx=xx[(xx>=-limit)&(xx<=limit)]
        if len(xx):
            groups=np.split(xx,np.flatnonzero(np.diff(xx)>.012)+1)
            g=min(groups,key=lambda g:np.min(abs(g)))
            if not tail:g=xx
            result.append([g[0],g[-1]])
        else:result.append([np.nan,np.nan])
    result=np.array(result)
    for i in range(2):
        valid=np.isfinite(result[:,i])
        result[:,i]=np.interp(t,t[valid],result[valid,i])
        result[:,i]=np.convolve(np.pad(result[:,i],3,mode='edge'),[.04,.10,.20,.32,.20,.10,.04],'valid')
    return result.T

def core_region(name,x,t):
    eye,chin,_,_,limit=LANDMARKS[name]
    extra=limit+.002 if name in EXTRAS-{'Kavi','Bun','Mei'} else .19
    # Preserve the shirt collar where it rises at either side of the throat.
    # The replacement skull ends in a narrow overlapping neck section.
    neck_zone=(t>chin-.005)&(abs(x)>.037)&(t>chin+.014-.23*abs(x))
    return (t<chin+.009)&(abs(x)<extra)&~neck_zone

def sculpt_head(model,name,front,back,profile,height,names):
    eye,chin,side_eye,side_chin,limit=LANDMARKS[name]
    end=chin+.020
    start=.028 if name=='Bun' else .0002
    if name=='Kavi':
        # The two buns begin above the central hair parting.
        mid=int(front.center)
        rows=np.flatnonzero(front.mask[:round(front.top+eye*front.height),mid-1:mid+2].all(axis=1))
        if len(rows):start=max(start,(rows[0]-front.top)/front.height)
    t=np.linspace(start,end,105)
    side_t=np.interp(t,[0,eye,chin,end],[0,side_eye,side_chin,side_chin+.022])
    if name=='Auntie':
        # Register her two smiling views at the actual nose and both lips.
        side_t=np.interp(t,[0,.089,.106,.121,.126,.143,.166,end],
                           [0,.074,.088,.102,.108,.123,.150,.170])
    flo,fhi=trace(front,t,front.center,limit if name in EXTRAS else .160,name in EXTRAS)
    slo,shi=trace(profile,side_t,profile.center,.18,True)
    # Use the face centerline at the eyes. Tied hair is fitted behind the skull.
    upper=np.exp(-((t-eye)/.030)**2)
    center=np.average((flo+fhi)*.5,weights=upper)
    flo=np.minimum(center-.0015,flo);fhi=np.maximum(center+.0015,fhi)
    # Isolate the cheek and pointed chin from separate curls and earrings.
    # Measuring the whole occupied scanline here turns a dangling hoop into a square jaw.
    if name not in ('Makcik','Turban','Songkok'):
        source=np.asarray(front.source,dtype=float)
        face_l=[];face_r=[]
        for level,lo,hi in zip(t,flo,fhi):
            py=int(np.clip(round(front.top+level*front.height),0,front.image.height-1))
            red,green,blue=source[py].T
            xs=(np.arange(front.image.width)-front.center)/front.height
            skin=(red>green*1.04)&(green>blue*.98)&(red-blue>14)&(red>105)
            skin&=front.mask[py]&(abs(xs-center)<.063)
            groups=np.split(np.flatnonzero(skin),np.flatnonzero(np.diff(np.flatnonzero(skin))>max(2,front.height*.011))+1)
            valid=[g for g in groups if len(g) and np.min(abs(xs[g]-center))<.018]
            if valid:
                g=max(valid,key=len)
                face_l.append(max(lo,xs[g[0]]-.002))
                face_r.append(min(hi,xs[g[-1]]+.002))
            else:face_l.append(lo);face_r.append(hi)
        amount=ramp(eye+.022,eye+.043,t)*(1-ramp(chin+.003,end,t))
        def fair_line(v):return np.convolve(np.pad(v,3,mode='edge'),[.05,.12,.20,.26,.20,.12,.05],'valid')
        flo=(1-amount)*flo+amount*fair_line(face_l)
        fhi=(1-amount)*fhi+amount*fair_line(face_r)
    if name=='Auntie':
        # The open smile splits a skin scanline in two. Fitting whichever
        # fragment touches the centre picks the whole hair outline on the
        # intervening lines, producing a horizontal ledge at the mouth. Fit
        # the paired cheek edges, measured between the hair and smiling face.
        levels=[.068,.080,.092,.104,.116,.125,.135,.146,.156,.165,.178,.197]
        radii=[.053,.054,.056,.058,.061,.063,.062,.057,.049,.042,.033,.027]
        radius=np.interp(t,levels,radii)
        radius=np.convolve(np.pad(radius,3,mode='edge'),[.04,.11,.21,.28,.21,.11,.04],'valid')
        weight=ramp(.051,.094,t)
        # The separate low curls carry the full hair width around her hoops.
        flo=(1-weight)*flo+weight*(center-radius)
        fhi=(1-weight)*fhi+weight*(center+radius)
    if name in EXTRAS:
        cap=limit*(1-.38*ramp(eye+.018,chin+.004,t))
        flo=np.maximum(flo,center-cap);fhi=np.minimum(fhi,center+cap)
    # The drawings use different expressions and turn different amounts. Fit a
    # smooth brow-to-chin section to the nose and neck landmarks. A separate
    # ponytail or collar on a single profile scanline must never widen the jaw.
    side_nose=np.interp(eye+.40*(chin-eye),t,-slo)
    tip=np.clip(side_nose,.057,.093)
    face_axis=tip-.072
    foot=np.array([0,eye*.35,eye*.66,eye,eye+.41*(chin-eye),eye+.69*(chin-eye),chin-.007,chin+.006,end])
    front_z=face_axis+np.interp(t,foot,[.006,.045,.063,.064,.066,.062,.050,.031,.018])
    back_z=face_axis+np.interp(t,foot,[-.003,-.051,-.072,-.076,-.069,-.052,-.039,-.034,-.031])
    if name=='Auntie':
        # Her front teeth sit behind the lips. The side outline supplies the
        # individual lip, chin and nose depths without bulging the open mouth.
        landmarks=[.089,.106,.114,.121,.126,.135,.143,.153,.166]
        sampled=np.interp(landmarks,t,-slo)
        sampled-=sampled[1]-(face_axis+.071)
        contour=np.interp(t,landmarks,sampled)
        blend=ramp(.081,.095,t)*(1-ramp(.162,.180,t))
        front_z=front_z*(1-blend)+contour*blend
    # Close the underside at the throat without pinching the illustrated chin.
    neck=ramp(chin-.002,end,t)
    flo=flo*(1-neck)+(center-.027)*neck
    fhi=fhi*(1-neck)+(center+.027)*neck
    front_z=front_z*(1-neck)+.021*neck
    back_z=back_z*(1-neck)-.038*neck
    cx=(flo+fhi)*.5
    rx=(fhi-flo)*.5
    crown=np.sqrt(np.clip((t-start)/.018,0,1)*(2-np.clip((t-start)/.018,0,1)))
    rx*=crown
    cz=(front_z+back_z)*.5
    rz=np.maximum(.0025,(front_z-back_z)*.5)*crown

    def surface(v,angle):
        y=start+v*(end-start)
        a=np.sin(angle);b=np.cos(angle)
        xi=np.interp(y,t,cx)+np.interp(y,t,rx)*a
        zi=np.interp(y,t,cz)+np.interp(y,t,rz)*b
        # Shape the visible orbital rims, nose bridge and tip, cheeks, lower lip and chin.
        # Features taper to zero around the temple and away from the face.
        nx=xi-center
        def lobe(x,y0,sx,sy):return np.exp(-((nx-x)/sx)**2-((y-y0)/sy)**2)
        near=np.maximum(0,b)**2
        facial=chin-eye
        nose_tip=.106 if name=='Auntie' else eye+.41*facial
        bridge=.099 if name=='Auntie' else eye+.16*facial
        nose_height=.0025 if name=='Auntie' else .012
        zi+=near*(.006*lobe(0,bridge,.009,.024)+nose_height*lobe(0,nose_tip,.012,.010)
                  +.004*lobe(0,eye+.72*facial,.022,.008)+.006*lobe(0,chin-.007,.029,.014)
                  +.006*(lobe(.027,eye+.37*facial,.017,.020)+lobe(-.027,eye+.37*facial,.017,.020))
                  -.003*(lobe(.022,eye,.015,.009)+lobe(-.022,eye,.015,.009)))
        return xi,zi,y

    # Blend the three directional paintings into a single continuous cylindrical UV chart.
    # Restrict profile pigments to the region behind the eye, so an angled view has one gaze.
    v,u=np.mgrid[0:1:400j,0:1:768j]
    ang=(u-.5)*2*np.pi
    x,z,y=surface(v,ang)
    def pixels(view,xx,yy):
        # Never sample pixels outside the actual silhouette (including rotation-related UV bleed).
        xx=np.rint(xx).astype(int).clip(0,view.image.width-1)
        yy=np.rint(yy).astype(int).clip(0,view.image.height-1)
        color=np.asarray(view.source)
        return np.where(view.mask[yy,xx,None],color[yy,xx],np.asarray(view.image)[yy,xx]).astype(float),view.mask[yy,xx]
    front_rgb,front_ok=pixels(front,front.center+x*front.height,front.top+y*front.height)
    back_rgb,back_ok=pixels(back,back.center-x*back.height,back.top+y*back.height)
    sy=np.interp(y,t,side_t)
    # Register nose, eye, ear and occiput by angle. Using a clamped depth
    # sample across several angles creates the horizontal smears on the
    # temples. Quantiles skip the gaps between separate curls and earrings.
    degrees=np.abs(np.degrees(ang))
    lateral_fraction=np.interp(degrees,[0,24,44,70,92,120,152,180],[0,.17,.33,.49,.64,.82,.94,1])
    py=np.clip(np.rint(profile.top+sy[:,0]*profile.height).astype(int),0,profile.image.height-1)
    side_rgb=np.empty_like(front_rgb)
    source=np.asarray(profile.source)
    for row,line in enumerate(py):
        filled=np.flatnonzero(profile.mask[line])
        if not len(filled):
            # The first antialiased crown sample can sit above any filled pixel.
            filled=np.array([int(profile.center)])
        sample=lateral_fraction[row]*(len(filled)-1)
        left=sample.astype(int)
        frac=(sample-left)[:,None]
        side_rgb[row]=source[line,filled[left]]*(1-frac)+source[line,filled[np.minimum(left+1,len(filled)-1)]]*frac
    side_ok=np.ones_like(front_ok)
    wf=1-ramp(44,74,degrees)
    wb=ramp(115,157,degrees)
    ws=1-wf-wb
    wf*=np.where(front_ok,1,.05);wb*=np.where(back_ok,1,.05);ws*=np.where(side_ok,1,.05)
    total=wf+ws+wb
    rgb=(front_rgb*wf[:,:,None]+side_rgb*ws[:,:,None]+back_rgb*wb[:,:,None])/total[:,:,None]
    material=model.material('Painted head '+name,Image.fromarray(np.uint8(np.clip(rgb,0,255))))
    v,u=np.mgrid[0:1:105j,0:1:97j]
    x,z,y=surface(v,(u-.5)*2*np.pi)
    position=np.stack((x,1-y,z),axis=-1).reshape(-1,3)*height
    uv=np.stack((u,v),axis=-1).reshape(-1,2)
    grid=np.arange(len(position)).reshape(u.shape)
    a,b,c,d=grid[:-1,:-1],grid[:-1,1:],grid[1:,:-1],grid[1:,1:]
    faces=np.concatenate([np.stack((a,c,d),-1).reshape(-1,3),np.stack((a,d,b),-1).reshape(-1,3)])
    for side,ring in enumerate((grid[0],grid[-1])):
        center_id=len(position);position=np.vstack((position,position[ring].mean(axis=0)))
        uv=np.vstack((uv,[.5,side]))
        cap=np.column_stack((np.repeat(center_id,len(ring)-1),ring[1:],ring[:-1]))
        faces=np.vstack((faces,cap if side else cap[:,::-1]))
    joint=np.tile([names.index('head'),names.index('neck_01'),0,0],(len(position),1))
    neck=ramp(chin+.002,end,1-position[:,1]/height)
    weights=np.column_stack((1-neck,neck,np.zeros_like(neck),np.zeros_like(neck)))
    model.mesh(name+' sculpted head',position,normals(position,faces),uv,faces,joint,weights,material)

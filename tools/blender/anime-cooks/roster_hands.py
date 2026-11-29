"""Fit the wrist, palm, and fifteen articulated phalanges to each drawn hand."""
from dataclasses import dataclass

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

from mesh import normals


# Neutral palm roll (degrees from palm-forward), finger spread, and
# metacarpal flex measured from the confirmed frontal turnarounds.
RELAXED_HANDS = {
    'Bun': (76,.16,.13), 'Specs': (74,.19,.13),
    'Turban': (69,.25,.13), 'Songkok': (75,.16,.13),
    'Mei': (70,.20,.055), 'Nur': (68,.20,.045), 'Kavi': (69,.22,.045),
    'Sora': (72,.17,.050), 'Rani': (71,.21,.055), 'Mina': (73,.15,.075),
    'Yue': (75,.18,.055),
}


@dataclass
class Hand:
    wrist: np.ndarray
    direction: np.ndarray
    across: np.ndarray
    normal: np.ndarray
    length: float
    breadth: float
    wrist_width: float
    finger_curves: dict
    pixels: np.ndarray
    sign: int
    cut_pixels: tuple | None = None

    def removes(self, x, t):
        if self.cut_pixels is not None:
            mask,center,top,height=self.cut_pixels
            mx=np.clip(np.rint(center+x*height).astype(int),0,mask.shape[1]-1)
            my=np.clip(np.rint(top+t*height).astype(int),0,mask.shape[0]-1)
            return mask[my,mx]
        dx=x-self.wrist[0]
        dy=1-t-self.wrist[1]
        along=dx*self.direction[0]+dy*self.direction[1]
        cross=abs(dx*self.direction[1]-dy*self.direction[0])
        return ((along>-.004)&(along<self.length+.032)&(cross<self.breadth*.84+.012)
                &(self.sign*x>abs(self.wrist[0])-.057))


def measured_hand(view, sign, nominal_wrist, palm_forward, patterned_cuff=False, cook=None):
    """Trace the outside limb down to its fingertips, excluding apron and garment."""
    path=[]
    samples=[]
    previous=view.reach
    contour=view.mask
    cut_pixels=None
    if patterned_cuff:
        # Makcik's green skirt and apron stay visible below her genuine outer
        # hand. Trace just the warm skin component emerging from the cuff.
        yy,xx=np.indices(view.mask.shape)
        u=sign*(xx-view.center)/view.height
        v=(yy-view.top)/view.height
        red,green,blue=np.asarray(view.image,dtype=float).transpose(2,0,1)
        skin=(red>green*1.13)&(green>blue*1.13)&(red>85)
        window=(u>.234)&(v>.404)&(v<.549)&(u+v>.693)
        component=Image.fromarray((skin&window&view.mask).astype('uint8')*255).copy()
        seed=(round(view.center+sign*.293*view.height),round(view.top+.478*view.height))
        if component.getpixel(seed)!=255:raise ValueError('Makcik hand seed missed skin')
        ImageDraw.floodfill(component,seed,128)
        core=np.asarray(component)==128
        contour=np.asarray(Image.fromarray(core.astype('uint8')*255).filter(ImageFilter.MaxFilter(5)))>0
        contour &= window&view.mask
        cut_pixels=(contour,view.center,view.top,view.height)
        previous=.264
    y0=round(view.top+(nominal_wrist-.074)*view.height)
    y1=round(view.top+(nominal_wrist+.19)*view.height)
    for row in range(y0,y1+1):
        columns=np.flatnonzero(contour[row])
        lateral=sign*(columns-view.center)/view.height
        keep=(lateral>.105)&(abs(lateral-previous)<.072)
        columns=columns[keep];lateral=lateral[keep]
        if not len(columns):
            if len(path)>4:break
            continue
        groups=np.split(np.arange(len(columns)),np.flatnonzero(abs(np.diff(columns))>4)+1)
        main=min(groups,key=lambda g:abs(np.median(lateral[g])-previous))
        nearby=np.abs(lateral-np.median(lateral[main]))<.047
        columns=columns[nearby];lateral=lateral[nearby]
        if not len(columns):continue
        center=(lateral.min()+lateral.max())*.5
        previous=center
        t=(row-view.top)/view.height
        path.append((t,center,lateral.max()-lateral.min()))
        samples.extend((c,row) for c in columns)

    path=np.array(path)
    if len(path)<8:
        raise ValueError('The hand contour did not reach the wrist')
    t,x,width=path.T
    # Choose the narrow wrist before the palm opens. The projected hand length
    # is measured along the drawing's arm direction, including a diagonal hand.
    slope=(x[-1]-x[len(x)//3])/max(.015,t[-1]-t[len(x)//3])
    nominal_length=.095 if palm_forward else .092
    estimated=t[-1]-nominal_length/np.hypot(1,slope)
    candidates=np.flatnonzero(abs(t-estimated)<.019)
    if not len(candidates):candidates=np.array([np.argmin(abs(t-estimated))])
    wi=candidates[np.argmin(width[candidates]+abs(t[candidates]-estimated)*.85)]
    wt=t[wi];wx=x[wi]
    if patterned_cuff:
        # Centres of the two oblique cuff openings in the approved front art.
        wt,wx=(.435,.262) if sign>0 else (.434,.258)
        wi=int(np.argmin(abs(t-wt)))
    distal=t>wt+(t[-1]-wt)*.83
    tip_x=np.median(x[distal]);tip_y=t[-1]
    vec=np.array([sign*(tip_x-wx),-(tip_y-wt),0.])
    length=np.linalg.norm(vec)
    if not .042<length<.15:raise ValueError(('invalid hand length',length))
    direction=vec/length
    screen_across=np.array([-sign*direction[1],sign*direction[0],0.])
    palm_width=np.median(width[(t>wt+(tip_y-wt)*.18)&(t<wt+(tip_y-wt)*.45)])
    projected=max(.018,palm_width*abs(direction[1]))
    breadth=np.clip(max(projected,length*.445),length*.39,length*.59)
    facing=np.clip(projected/breadth,.42,1.0)
    posture=RELAXED_HANDS.get(cook)
    if posture:facing=np.cos(np.deg2rad(posture[0]))
    across=screen_across*facing+np.array([0.,0.,np.sqrt(1-facing*facing)])
    normal=np.cross(direction,across)
    if normal[2]<0:normal=-normal
    wrist=np.array([sign*wx,1-wt,.004])
    thumb_side=1 if palm_forward else -1
    finger_curves={}
    # Finger lengths and spread differ. Each knuckle is seated inside the
    # palm, and a slightly bowed fingertip has a closed, rounded end.
    digits=[
        ('thumb',.23,.71,.36,.74,.075),
        ('index',.49,.94,.30,.40,.095),
        ('middle',.51,1.0,.085,.11,.065),
        ('ring',.49,.94,-.13,-.19,.072),
        ('pinky',.45,.83,-.335,-.47,.093),
    ]
    for name,start,end,root_side,tip_side,curl in digits:
        curve=[]
        for u in (0,.43,.73,1.):
            dist=(start+(end-start)*u)*length
            spread=posture[1] if posture and name!='thumb' else 1.
            offset=(root_side+(tip_side-root_side)*u*spread)*breadth*thumb_side
            depth=-curl*length*u*u+.0018*np.sin(np.pi*u)
            if name=='thumb':depth+=.005*np.sin(np.pi*u)
            point=wrist+direction*dist+across*offset+normal*depth
            if posture:
                # The relaxed fingers face the thigh and curl together. The
                # opposable thumb remains visible beside the four fingers.
                if name=='thumb':
                    point+=screen_across*thumb_side*breadth*.29*u
                    point-=direction*.045*length*u
                else:
                    point-=screen_across*posture[2]*length*u*u
            curve.append(point)
        finger_curves[name]=np.array(curve)
    return Hand(wrist,direction,across,normal,length,breadth,
                np.clip(width[wi]*.5,.009,breadth*.42),finger_curves,np.array(samples),sign,cut_pixels)


def place_hand_joints(hand,suffix,pivot,height):
    pivot['hand'+suffix]=hand.wrist*height
    for digit,curve in hand.finger_curves.items():
        for i in range(3):pivot[f'{digit}_{i+1:02d}'+suffix]=curve[i]*height


def make_hands(model,hands,front,height,names,material,fitted_arms):
    for suffix,hand in hands.items():
        palette=hand.pixels
        rgb=np.asarray(front.image)[palette[:,1],palette[:,0]].astype(float)
        skin=(rgb[:,0]>rgb[:,1]*1.02)&(rgb[:,1]>rgb[:,2]*.92)&(rgb[:,0]>65)
        hand_rows=palette[:,1]>front.top+(1-hand.wrist[1]-.003)*front.height
        valid=palette[skin&hand_rows]
        if len(valid)<6:valid=palette[hand_rows]
        def part(label,centers,widths,depths,bindings,breadth_axis,depth_axis):
            radial=40 if label=='Fitted palm' and suffix in fitted_arms else 16
            # Duplicate the end centre for the cap, with no coincident ring.
            angles=np.arange(radial)*2*np.pi/radial
            positions=(centers[:,None,:]+np.cos(angles)[None,:,None]*widths[:,None,None]*breadth_axis
                       +np.sin(angles)[None,:,None]*depths[:,None,None]*depth_axis)
            vertices=np.vstack((positions.reshape(-1,3),centers[[0,-1]]))
            count=len(centers)
            f=[]
            for i in range(count-1):
                for j in range(radial):
                    a=i*radial+j;b=i*radial+(j+1)%radial
                    f.extend(((a,b,b+radial),(a,b+radial,a+radial)))
            for j in range(radial):
                nxt=(j+1)%radial
                f.append((count*radial,nxt,j))
                f.append((count*radial+1,(count-1)*radial+j,(count-1)*radial+nxt))
            f=np.asarray(f)
            direction=centers[-1]-centers[0]
            if np.dot(np.cross(breadth_axis,depth_axis),direction)<0:f=f[:,::-1]
            projection=np.column_stack((front.center+vertices[:,0]*front.height,
                                        front.top+(1-vertices[:,1])*front.height))
            # Each tube uses that hand's own local skin artwork. A joint can
            # curl outside the original flat silhouette without sampling apron.
            nearest=np.array([np.argmin(((valid-p)**2).sum(axis=1)) for p in projection])
            uv=(valid[nearest]+.5)/[front.image.width,front.image.height]
            js=[];ws=[]
            for bones,weights in bindings:
                js.extend([bones]*radial);ws.extend([weights]*radial)
            for i in (0,-1):
                js.append(bindings[i][0]);ws.append(bindings[i][1])
            points=vertices*height
            model.mesh(label+suffix,points,normals(points,f),uv,f,js,ws,material)

        root=names.index('hand'+suffix)
        forearm=names.index('lowerarm'+suffix)
        length=hand.length;breadth=hand.breadth
        stations=np.array([-.075,.005,.11,.24,.38,.48,.54])
        palm=hand.wrist+stations[:,None]*length*hand.direction
        widths=np.array([hand.wrist_width*.60,hand.wrist_width, .37*breadth,.46*breadth,
                         .49*breadth,.45*breadth,.32*breadth])
        # The wrist is nearly round; the metacarpals flare sideways into
        # a flatter palm. Reduce its thickness as the finger roots emerge.
        depths=np.array([.071,.085,.100,.108,.100,.077,.041])*length
        if suffix in fitted_arms:
            stations=stations[1:].copy();stations[0]=0
            palm=palm[1:].copy();palm[0]=hand.wrist
            widths=widths[1:].copy();widths[0]=.92*hand.wrist_width
            depths=depths[1:].copy();depths[0]=.76*widths[0]
        palm_bind=[]
        for u in stations:
            amount=np.clip((u+.08)/.20,0,1)
            if suffix in fitted_arms:
                f=.018/(.018+.014)
                amount=min(1,f*f*(3-2*f)+u*4)
            palm_bind.append(([forearm,root,0,0],[1-amount,amount,0,0]))
        part('Fitted palm',palm,widths,depths,palm_bind,hand.across,hand.normal)

        for digit,curve in hand.finger_curves.items():
            knots=np.array([0.,.43,.73,1.])
            stations=np.array([0,.10,.22,.34,.43,.51,.62,.73,.80,.89,.95,.985,1.])
            centers=np.column_stack([np.interp(stations,knots,curve[:,k]) for k in range(3)])
            axial=curve[-1]-curve[0];axial/=np.linalg.norm(axial)
            breadth_axis=hand.across-axial*np.dot(axial,hand.across)
            breadth_axis/=np.linalg.norm(breadth_axis)
            depth_axis=np.cross(axial,breadth_axis)
            if np.dot(depth_axis,hand.normal)<0:depth_axis=-depth_axis
            radius=breadth*{'thumb':.132,'index':.112,'middle':.116,'ring':.106,'pinky':.090}[digit]
            widths=radius*np.interp(stations,[0,.20,.43,.57,.73,.89,.96,1.],
                                             [.79,1,.96,.81,.83,.70,.52,.10])
            depths=widths*.85
            joints=[root]+[names.index(f'{digit}_{i:02d}'+suffix) for i in (1,2,3)]
            bindings=[]
            for u in stations:
                mix=np.interp(u,[0,.14,.34,.50,.64,.80,1],[.63,1,1,2,2,3,3])
                lo=int(mix);hi=min(3,lo+1);v=mix-lo
                bindings.append(([joints[lo],joints[hi],0,0],[1-v,v,0,0]))
            part('Articulated '+digit,centers,widths,depths,bindings,breadth_axis,depth_axis)

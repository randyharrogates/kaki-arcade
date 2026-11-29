"""Build a closed, skinned costume silhouette with anatomically rounded cross sections.

Use independent front/back registrations. The lattice follows separated hair locks,
space under the arms, cloth panels and openings between the feet. A common boundary
joins both sides, so the hem and sleeve seams stay attached when the skeleton moves.
"""
import numpy as np
from PIL import Image

from mesh import normals
from roster_heads import core_region, sculpt_head
from roster_body import torso_depth,leg_depth


def smoothstep(lo, hi, x):
    f=np.clip((x-lo)/(hi-lo),0,1)
    return f*f*(3-2*f)


def convex_depth(mask):
    """Signed outline distance in lattice units, with an eight-neighbour chamfer."""
    d=np.where(mask,1e4,0.)
    for i in range(1,len(d)):
        d[i]=np.minimum(d[i],np.minimum(d[i-1]+1,np.minimum(np.roll(d[i-1],1),np.roll(d[i-1],-1))+1.414))
        d[i]=np.minimum.accumulate(d[i]-np.arange(len(d[i])))+np.arange(len(d[i]))
    for i in range(len(d)-2,-1,-1):
        d[i]=np.minimum(d[i],np.minimum(d[i+1]+1,np.minimum(np.roll(d[i+1],1),np.roll(d[i+1],-1))+1.414))
        d[i]=np.minimum.accumulate(d[i,::-1]-np.arange(len(d[i]))) [::-1]+np.arange(len(d[i]))[::-1]
    return d


def fitted_surface(model,name,front,back,profile,height,names,pivot,materials,jaw,shoulder,wrist,hem,hands):
    resolution=292
    step=front.height/resolution
    xx=np.arange(-1,front.mask.shape[1]+step,step)
    yy=np.arange(front.top-step*2,front.bottom+step*3,step)
    px,py=np.meshgrid(xx,yy)
    def sample(array,x,y):
        return array[np.clip(np.rint(y).astype(int),0,array.shape[0]-1),np.clip(np.rint(x).astype(int),0,array.shape[1]-1)]
    mask=sample(front.mask,px,py)&(py>=front.top-1)&(py<=front.bottom+1)
    mask[[0,-1],:]=False;mask[:,[0,-1]]=False
    dist=convex_depth(mask)
    rows,cols=np.where(mask)
    grid=np.full(mask.shape,-1,dtype=int); grid[rows,cols]=np.arange(len(rows))
    x=(xx[cols]-front.center)/front.height
    t=(yy[rows]-front.top)/front.height
    thickness=dist[rows,cols]/resolution
    vertices=np.column_stack((x,1-t,np.zeros(len(t))))
    centers={key:np.array([p[0],height-p[1]])/height for key,p in pivot.items()}
    coord=np.column_stack((x,t))
    weights=np.zeros((len(x),len(names)))
    depth=np.zeros(len(x))
    def bone(name,start,end,radius,fat,amount=1):
        a,b=np.array(start),np.array(end)
        delta=b-a
        f=np.clip((coord-a)@delta/(delta@delta+1e-9),0,1)
        ds=np.linalg.norm(coord-a-f[:,None]*delta,axis=1)
        # Compact influences keep near-touching hands, skirts and hips independent.
        weights[:,names.index(name)]+=amount*np.exp(-np.minimum(70,(ds/radius)**2)*2.6)
        nonlocal depth
        depth=np.maximum(depth,fat*np.sqrt(np.clip(1-(ds/(radius*1.55))**2,0,1)))
    headmask=1-smoothstep(jaw-.012,jaw+.045,t)
    bone('head',(0,.05),(0,jaw-.012),.074,.077,headmask*2)
    bone('neck_01',(0,jaw),(0,shoulder),.039,.035)
    for n,a,b,r,f in [('spine_03',shoulder,shoulder+.062,.097,.066),('spine_02',shoulder+.065,.35,.094,.072),('spine_01',.35,.43,.096,.064),('pelvis',.43,.495,.11,.080)]:
        bone(n,(0,a),(0,b),r,f)
    for side in ('_l','_r'):
        sign=1 if side=='_l' else -1
        a,b,c=[centers[j+side] for j in ('upperarm','lowerarm','hand')]
        arm_zone=smoothstep(.035,.08,sign*x)*(1-smoothstep(wrist+.095,wrist+.13,t))
        # Sleeve and forearm weights blend through the elbow rather than touching the waist.
        bone('clavicle'+side,(sign*.025,shoulder),a,.041,.041,arm_zone)
        bone('upperarm'+side,a,b,.044,.037,arm_zone*2)
        bone('lowerarm'+side,b,c,.035,.029,arm_zone*2)
        palm=centers['middle_01'+side]
        bone('hand'+side,c,palm,.024,.017,arm_zone*2)
        for digit in ('thumb','index','middle','ring','pinky'):
            joints=[centers[f'{digit}_{i:02d}'+side] for i in (1,2,3)]
            for i in range(3):bone(f'{digit}_{i+1:02d}'+side,joints[i],joints[i+1] if i<2 else joints[i]+(joints[2]-joints[1])*.55,.012,.008,arm_zone)
        a,b,c,e=[centers[j+side] for j in ('thigh','calf','foot','ball')]
        leg=smoothstep(.42,.53,t)*smoothstep(-.025,.025,sign*x)
        bone('thigh'+side,a,b,.072,.065,leg*2)
        bone('calf'+side,b,c,.050,.047,leg*2)
        bone('foot'+side,c,e,.040,.052,leg*2)
        bone('ball'+side,e,e+np.array([0,.016]),.032,.038,leg)
    # Cloth outside a tight limb envelope retains volume. Round the outer silhouette
    # continuously, including tiny detached hair strands and the shoe toe.
    cloth=(t>jaw)&(t<hem)&(abs(x)<.19)
    depth=np.maximum(depth,np.where(cloth,.049,.016))
    depth*=np.sqrt(np.clip(thickness/.043,0,1)*(2-np.clip(thickness/.043,0,1)))
    shoe=smoothstep(.915,.99,t)
    bulge=lambda cx,cy,sx,sy:np.exp(-((x-cx)/sx)**2-((t-cy)/sy)**2)
    nose=.018*bulge(0,jaw*.70,.013,.024)
    cheeks=.005*(bulge(.032,jaw*.73,.018,.021)+bulge(-.032,jaw*.73,.018,.021))
    front_depth=depth+nose+cheeks+shoe*.039
    back_depth=-depth*(1+.16*headmask)+shoe*.014
    for channel in (front_depth,back_depth):
        # Preserve interior depth and a narrow enclosed edge, even for subpixel ornaments.
        channel[thickness<=1.01/resolution]*=.62
    # Arms become disconnected scanline islands below the armpits. Follow each
    # island to its actual fingertip, even when a cook's arms are unusually long.
    # World-space distance alone lets a hanging hand bind to a nearby hip or sash.
    for sign,suffix in ((1,'_l'),(-1,'_r')):
        limb_groups=[i for i,n in enumerate(names) if n.endswith(suffix) and not n.startswith(('thigh','calf','foot','ball'))]
        other=[i for i in range(len(names)) if i not in limb_groups]
        tip_joint=names.index('middle_03'+suffix)
        prev=abs(centers['lowerarm'+suffix][0])
        found=False
        for row in np.unique(rows):
            use=np.flatnonzero(rows==row)
            y=t[use[0]]
            if y<shoulder+.06 or y>wrist+.19:continue
            clusters=np.split(use,np.flatnonzero(np.diff(cols[use])>1)+1)
            hits=[g for g in clusters if np.min(x[g]*sign)>.07 and abs(np.mean(x[g]*sign)-prev)<.08]
            if not hits:
                if found:break
                continue
            main=min(hits,key=lambda g:abs(np.mean(x[g]*sign)-prev))
            center=np.mean(x[main]*sign)
            if found and abs(center-prev)>.04:break
            prev=center;found=True
            use=np.concatenate([g for g in hits if abs(np.mean(x[g]*sign)-center)<.05])
            weights[np.ix_(use,other)]=0
            # Distal tips outside the nominal joint span follow the terminal phalanx.
            if y>wrist+.018:weights[use,tip_joint]+=1e-7
            # Sleeve corners outside the palm inherit the foreground limb, too.
            weights[use,names.index('lowerarm'+suffix)]+=1e-12
    # The shoulder follows the clavicle. A belt of sleeve paint across the
    # pectoral must never turn with the elbow when the arm rises.
    for suffix,sign in (('_l',1),('_r',-1)):
        shoulder_x=sign*centers['upperarm'+suffix][0]
        elbow_x=sign*centers['lowerarm'+suffix][0]
        axis=np.interp(t,[shoulder, (shoulder+wrist)/2],[shoulder_x,elbow_x])
        lateral=smoothstep(axis-.035,axis+.002,sign*x)
        upper=(t<shoulder+.105)
        for joint in ('upperarm','lowerarm','hand'):
            weights[upper,names.index(joint+suffix)]*=lateral[upper]
    # Split each underarm from the bodice at the place where the drawn arm
    # leaves the body. Trace the colour seam back up to the shoulder cap.
    # Adjacent skin weights alone cannot stop a triangle across the opening
    # from pulling a wedge of the shirt out with the elbow.
    arm_island=np.zeros(len(x),dtype=int)
    cut_distance=np.full(len(x),np.inf)
    colors=np.asarray(front.image,dtype=float)[np.rint(yy[rows]).astype(int).clip(0,front.image.height-1),
                                               np.rint(xx[cols]).astype(int).clip(0,front.image.width-1)]
    for sign,suffix in ((1,'_l'),(-1,'_r')):
        arm_bones=[i for i,n in enumerate(names) if n.endswith(suffix)
                   and not n.startswith(('thigh','calf','foot','ball'))]
        body_bones=[i for i in range(len(names)) if i not in arm_bones]
        relevant=np.unique(rows[(t>shoulder-.025)&(t<shoulder+.16)])
        seam=None
        for row in relevant:
            take=np.flatnonzero(rows==row)
            if t[take[0]]<shoulder+.025:continue
            groups=np.split(take,np.flatnonzero(np.diff(cols[take])>1)+1)
            limbs=[g for g in groups if .045<min(sign*x[g])<.18 and len(g)>2]
            trunk=[g for g in groups if min(x[g])<0<max(x[g])]
            if limbs and trunk:
                arm=min(limbs,key=lambda g:min(sign*x[g]))
                inner=min(sign*x[arm]);outer=max(sign*x[trunk[0]])
                if .0<inner-outer<.055:
                    seam=(inner+outer)*.5
                    split_row=row
                    break
        if seam is None:continue
        for row in relevant[relevant<=split_row][::-1]:
            take=np.flatnonzero(rows==row)
            y=t[take[0]]
            if y<shoulder+.012:break
            ordered=take[np.argsort(sign*x[take])]
            between=(sign*x[ordered][:-1]>.043)&(sign*x[ordered][:-1]<.14)
            nearby=between&(np.abs(sign*x[ordered][:-1]-seam)<.010)
            if nearby.any():
                edges=np.linalg.norm(np.diff(colors[ordered],axis=0),axis=1)
                score=edges-10000*abs(sign*x[ordered][:-1]-seam)
                idx=np.argmax(np.where(nearby,score,-np.inf))
                seam=.35*seam+.65*sign*(x[ordered[idx]]+x[ordered[idx+1]])/2
            distance=sign*x[take]-seam
            limb=take[distance>0];trunk=take[(distance<=0)&(sign*x[take]>0)]
            arm_island[limb]=sign
            near=abs(distance)<.04
            cut_distance[take[near]]=np.minimum(cut_distance[take[near]],np.abs(distance[near]))
            blend=smoothstep(shoulder+.012,shoulder+.042,y)
            weights[np.ix_(limb,body_bones)]*=1-blend
            weights[np.ix_(trunk,arm_bones)]*=1-blend
            weights[limb,names.index('upperarm'+suffix)]+=blend*.015
            weights[trunk,names.index('spine_03')]+=blend*.015
    # These two sleeveless costumes have a hanging scarf and loose hair at
    # the shoulder. Reconstruct the complete moving arm as rounded sections;
    # the scarf and hair stay on their original torso/head surface.
    arm_sections={}
    replace_arm=np.zeros(len(x),dtype=bool)
    tailored=name in ('Cap','Uncle','Turban','Specs')
    forearm_only=name in ('Bun','Auntie')
    if tailored or forearm_only or name in ('Mei','Nur','Kavi','Sora'):
        for sign,suffix in ((1,'_l'),(-1,'_r')):
            joints=[centers[j+suffix] for j in ('upperarm','lowerarm','hand')]
            arm_bones=[i for i,n in enumerate(names) if n.endswith(suffix)
                       and not n.startswith(('thigh','calf','foot','ball'))]
            section=[]
            for row in np.unique(rows):
                use=np.flatnonzero(rows==row)
                y=t[use[0]]
                hand_t=1-hands[suffix].wrist[1]
                if y<shoulder-.033 or y>hand_t+.012:continue
                predicted=sign*np.interp(y,[j[1] for j in joints],[j[0] for j in joints])
                red,green,blue=colors[use].T
                skin=(red>green*1.015)&(green>blue*.98)&(red>104)&(red-blue>17)
                if name=='Mei':skin &= (green>red*.52)&(blue>red*.31)
                reach=sign*x[use]
                if forearm_only:
                    # Preserve the illustrated cuff and replace the exposed
                    # forearm down to the shared, measured wrist ellipse.
                    cuff_t=.357 if name=='Bun' else .313
                    if y<cuff_t:continue
                    flesh=(red-green>35)&(green-blue>12)&(green>red*.47)
                    arm=use[(reach>.10)&(abs(reach-predicted)<.072)&flesh]
                    if len(arm)<2:continue
                    coords=sign*x[arm]
                    inner,outer=coords.min(),coords.max()
                    if outer-inner>.10:continue
                    section.append((y,(outer+inner)*.5,(outer-inner)*.5))
                    if y<cuff_t+.035:
                        replace_arm[arm]=True
                    else:
                        replace_arm[use[(reach>inner-.008)&(reach<outer+.009)]]=True
                    continue
                if tailored:
                    # Fit the sleeve to its drawn perimeter. The stationary
                    # shirt front ends at the side seam, including the area
                    # formerly hidden by the underarm in a standing pose.
                    body_width={'Turban':.114,'Specs':.084}.get(name,.094)
                    seam=body_width*np.interp(y-shoulder,[-.033,-.010,.030,.100],[.72,.88,1,1])
                    if y<shoulder+.16:
                        outer=reach.max()
                        groups=np.split(use,np.flatnonzero(np.diff(cols[use])>1)+1)
                        limbs=[g for g in groups if len(g)>2 and min(sign*x[g])>seam-.003
                               and max(sign*x[g])>seam+.04]
                        inner=min((min(sign*x[g]) for g in limbs),default=seam)
                    else:
                        groups=np.split(use,np.flatnonzero(np.diff(cols[use])>2)+1)
                        limbs=[g for g in groups if len(g)>2 and min(sign*x[g])>body_width+.01]
                        if not limbs:continue
                        arm=max(limbs,key=lambda g:max(sign*x[g]))
                        inner,outer=min(sign*x[arm]),max(sign*x[arm])
                    if outer<=inner+.001:continue
                    radius=(outer-inner)/2
                    section.append((y,inner+radius,radius))
                    cut=inner-.001
                    if name=='Cap':
                        # The unbroken yoke is visible between the collar and
                        # the shoulder cap. Follow its sloping drawn contour
                        # before handing the sleeve to the moving section.
                        blend=smoothstep(shoulder+.002,shoulder+.038,y)
                        cut=(outer+.002)*(1-blend)+cut*blend
                    remove=reach>cut
                    replace_arm[use[remove]]=True
                    body=use[(reach>0)&~remove]
                    weights[np.ix_(body,arm_bones)]=0
                    weights[body,names.index('spine_03')]+=.035
                    continue
                possible=skin&(reach>predicted-.052)&(reach<predicted+.065)
                sample_ids=np.flatnonzero(possible)
                if len(sample_ids)<2:continue
                groups=np.split(sample_ids,np.flatnonzero(np.diff(cols[use[sample_ids]])>2)+1)
                group=min(groups,key=lambda g:abs(reach[g].mean()-predicted))
                if len(group)<2:continue
                outer=reach[group].max()
                inner=max(reach[group].min(),outer-.073)
                radius=np.clip((outer-inner)*.5,.009,.035)
                center=outer-radius
                section.append((y,center,radius))
                # Keep dark hair and blue cloth in the chest piece even where
                # their projections overlap the far side of the shoulder.
                original=reach>inner-.005
                if y<shoulder+.12:
                    if name=='Nur':original &= ~((blue>red*1.13)|(red<73))
                    elif name=='Mei':original &= ~((green<red*.43)&(blue<red*.40))
                    else:original &= skin
                replace_arm[use[original]]=True
                bodice=use[(reach>0)&~original]
                weights[np.ix_(bodice,arm_bones)]=0
                weights[bodice,names.index('spine_03')]+=.018
            if section:arm_sections[suffix]=np.asarray(section)
    top=t<jaw-.04
    weights[top]=0;weights[top,names.index('head')]=1
    ids=np.argsort(weights,axis=1)[:,-4:][:,::-1].copy()
    values=np.take_along_axis(weights,ids,1)
    values/=np.maximum(1e-30,values.sum(axis=1)[:,None])
    assert np.allclose(values.sum(axis=1),1),name
    # Register backs by horizontal percentiles of occupied pixels in the same scanline.
    # This aligns left/right hands and hem extents even when the turnaround is offset.
    rearx=np.empty(len(rows));reary=back.top+t*back.height
    for r in np.unique(rows):
        use=rows==r
        by=int(np.clip(round(np.median(reary[use])),0,back.mask.shape[0]-1))
        occupied=np.flatnonzero(back.mask[by])
        rearx[use]=np.interp(np.linspace(1,0,use.sum()),np.linspace(0,1,max(1,len(occupied))),occupied if len(occupied) else [back.center])
    uv=[np.column_stack((xx[cols]/front.image.width,yy[rows]/front.image.height)),
        np.column_stack((rearx/back.image.width,reary/back.image.height))]
    # Profile landmarks extend away from the face plane. Long tied hair and buns
    # are supported on the back of the head and have their own rounded volume.
    hair_shape={'Yue':(.017,.115,.042,.040,.047),'Mina':(.01,.15,.045,.095,.052),
                'Mei':(-.03,.115,.067,.10,.062),'Sora':(.0,.070,.046,.050,.055),
                'Bun':(.0,.046,.044,.038,.047),'Kavi':(.068,.053,.046,.048,.038),
                'Nur':(.0,.15,.042,.11,.041)}
    if name in hair_shape:
        cx,cy,sx,sy,radius=hair_shape[name]
        back_depth-=radius*bulge(cx,cy,sx,sy)
        if name=='Kavi':back_depth-=radius*bulge(-cx,cy,sx,sy)
    # Project the high point of the brow, nose tip, lips and cheek separately.
    front_depth+=.004*(bulge(.030,jaw*.53,.022,.010)+bulge(-.030,jaw*.53,.022,.010))
    front_depth+=.004*bulge(0,jaw*.84,.025,.008)
    profile_y=profile.top+t*profile.height
    axis=profile.center
    # Estimate cranial proportions from a band of the side portrait. A hat
    # brim, ear or stray lock on one scanline must not move the entire skull.
    outline=[]
    for fraction in np.linspace(jaw*.28,jaw*.68,19):
        occupied=np.flatnonzero(profile.mask[round(profile.top+fraction*profile.height)])
        if len(occupied):
            outline.append((occupied[0],occupied[-1]))
    left,right=np.median(outline,axis=0)
    radius=np.clip((right-left)/(2*profile.height),.040,.085)
    head_center=np.clip((axis-(left+right)/2)/profile.height,-.030,.030)
    head_width=np.percentile(abs(x[(t>jaw*.25)&(t<jaw*.70)]),97)
    head_width=np.clip(head_width,.037,.095)
    head_y=jaw*.50
    skull=np.sqrt(np.maximum(0,1-((t-head_y)/(jaw*.55))**2-(x/head_width)**2))
    head_fraction=1-smoothstep(jaw*.78,jaw+.050,t)
    front_depth=(1-head_fraction)*front_depth+head_fraction*(head_center+radius*skull+nose+cheeks)
    back_depth=(1-head_fraction)*back_depth+head_fraction*(head_center-radius*skull)
    front_depth,back_depth=torso_depth(name,x,t,front_depth,back_depth,profile,front,shoulder)
    front_depth,back_depth=leg_depth(name,x,t,front_depth,back_depth,profile,front)
    # Fair the depth field before triangulation. Normalised separable Gaussian
    # filtering respects the silhouette and gives a continuous tangent under a
    # bent elbow, across the jaw and over the crown. Keep the original boundary
    # thickness small so the two views meet without broad painted sidewalls.
    def blur(field):
        for axis_index,sigma in ((0,resolution*.020),(1,resolution*.007)):
            extent=round(3*sigma)
            offsets=np.arange(-extent,extent+1)
            kernel=np.exp(-.5*(offsets/sigma)**2)
            kernel/=kernel.sum()
            field=np.apply_along_axis(lambda v:np.convolve(v,kernel,mode='same'),axis_index,field)
        return field
    occupancy=blur(mask.astype(float))[rows,cols]
    mid=(front_depth+back_depth)*.5
    shell=np.maximum((front_depth-back_depth)*.5,.0007)
    def fair(values):
        field=np.zeros(mask.shape)
        field[rows,cols]=values
        return blur(field)[rows,cols]/occupancy
    mid=fair(mid)
    # Leave just a fine bevel at the equator. A substantial vertical wall along
    # a stair-stepped contour elongates even a well-registered boundary texel.
    thickness=np.minimum(thickness,np.maximum(cut_distance,1/resolution))
    edge_radius=np.clip((thickness-.90/resolution)/.018,0,1)
    shell=fair(shell)*np.sqrt(edge_radius*(2-edge_radius))
    front_depth=mid+shell
    back_depth=mid-shell
    a,b,c,d=grid[:-1,:-1],grid[:-1,1:],grid[1:,:-1],grid[1:,1:]
    def triangles(*corners):
        stack=np.stack(corners,-1).reshape(-1,3)
        return stack[np.all(stack>=0,axis=1)]
    faces=np.concatenate([triangles(a,c,d),triangles(a,d,b)])
    if arm_sections:faces=faces[~replace_arm[faces].any(axis=1)]
    if name=='Mei':
        # The hanging curls have a separate curved mesh behind the ear.
        # Remove their planar frontal silhouette from the body.
        detached=(x<-.063)&(t<jaw+.075)
        faces=faces[~detached[faces].any(axis=1)]
    central_head=core_region(name,x,t)
    faces=faces[~central_head[faces].all(axis=1)]
    old_hand=hands['_l'].removes(x,t)|hands['_r'].removes(x,t)
    faces=faces[~old_hand[faces].any(axis=1)]
    span=arm_island[faces]
    underarm=np.isfinite(cut_distance[faces]).all(axis=1)
    faces=faces[~(underarm&(span.max(axis=1)!=span.min(axis=1)))]
    if name in ('Cap','Uncle','Turban','Specs'):
        # On these loose shirts the free inside corners of the sleeve touch
        # the bib in the drawing. Split triangles that cross the two bindings
        # so a raised elbow cannot pull a pointed tab out of the shirt.
        arm_joint=np.array([n.startswith(('upperarm','lowerarm','hand')) for n in names])
        ownership=np.sum(np.where(arm_joint[ids],values,0),axis=1)
        center_t=t[faces].mean(axis=1)
        center_x=abs(x[faces].mean(axis=1))
        inner_sleeve=(center_t>shoulder+.025)&(center_t<shoulder+.16)&(center_x>.053)&(center_x<.18)
        faces=faces[~(inner_sleeve&(np.ptp(ownership[faces],axis=1)>.29))]
    edges=np.concatenate([faces[:,[0,1]],faces[:,[1,2]],faces[:,[2,0]]])
    _,ix,count=np.unique(np.sort(edges,axis=1),axis=0,return_index=True,return_counts=True)
    rim=edges[ix[count==1]]
    border=np.unique(rim); ridge={int(k):i for i,k in enumerate(border)}
    # Fair the traced perimeter in its image plane. A half-pixel adjustment
    # keeps the silhouette while removing repeated square steps at the cuff.
    neighbors=np.r_[rim,rim[:,::-1]]
    degree=np.bincount(neighbors[:,0],minlength=len(vertices))
    for _ in range(3):
        for axis_index in (0,1):
            coords=vertices[:,axis_index]
            sums=np.bincount(neighbors[:,0],weights=coords[neighbors[:,1]],minlength=len(coords))
            coords[border]=.55*coords[border]+.45*sums[border]/degree[border]
    # Meet in a common equator with matching weights. Each face can have a separate UV seam.
    for rear,z in enumerate((front_depth,back_depth)):
        v=vertices.copy();v[:,2]=z
        equator=v[border].copy();equator[:,2]=(front_depth[border]+back_depth[border])/2
        f=np.concatenate([faces,[[b,a,len(v)+ridge[a]] for a,b in rim],[[b,len(v)+ridge[a],len(v)+ridge[b]] for a,b in rim]])
        if rear:f=f[:,::-1]
        v=np.vstack([v,equator])*height
        tex=np.vstack([uv[rear],uv[rear][border]])
        joints=np.vstack([ids,ids[border]])
        skin=np.vstack([values,values[border]])
        atlas=(back if rear else front).image
        pixels=sample(np.array(atlas),tex[:,0]*atlas.width,tex[:,1]*atlas.height).astype(float)/255
        red,green,blue=pixels.T
        tx,ty=v[:,0]/height,1-v[:,1]/height
        direction=-1 if rear else 1
        # Insets and hems rise above the shirt. Partition the triangles to keep
        # garment pieces editable while sharing weights at their stitched seams.
        garment=(ty>.34)&(ty<hem)&(abs(tx)<.18)
        if name in ('Mei','Sora','Rani','Mina','Yue'):garment=(ty>.36)&(ty<.65)&(abs(tx)<.19)
        if name=='Nur':garment=(ty>.18)&(ty<.96)&(blue>red*1.07)
        if name=='Yue':garment &= ((green>red*.80)&(blue>red*.64)) | ((tx>.09)&(ty<.61))
        if name=='Kavi':garment &= (red>1.12*green)&(green>1.55*blue)
        # Undulating cloth relief follows the photographed hems; use a tiny step
        # at stitched boundaries and roll the hem continuously into the base.
        relief=np.where(garment,.0025+.0017*np.cos(42*tx+16*ty),0.)
        hair=(ty<jaw)&(np.max(pixels,axis=1)<.58)
        relief+=np.where(hair,.0018*(1+np.cos(95*tx+17*ty)),0.)
        metal=(red>.48)&(green>blue*1.7)&(red>green*1.05)&(red<green*1.72)
        relief+=np.where(metal&((ty<jaw)|garment),.0018,0.)
        v[:,2]+=direction*relief*height
        normal=normals(v,f)
        # Place profile artwork on surfaces viewed edge-on. This supplies the
        # ear, heel, side hair and garment seams without stretching edge pixels.
        zpos=v[:,2]/height
        sy=np.r_[profile_y,profile_y[border]]
        side_uv=np.column_stack(((axis-zpos*profile.height)/profile.image.width,sy/profile.image.height))
        # Use the registered side view only around the temporal hair/ear.
        # Inner arm and garment edges share the local front or back paint.
        face_centers=v[f].mean(axis=1)/height
        face_t=1-face_centers[:,1]
        cheek=(face_t>jaw*.21)&(face_t<jaw*.81)
        temple=(abs(face_centers[:,0])>head_width*.83)&(face_centers[:,2]<head_center)
        use_profile=cheek&temple
        if name=='Mei':
            # The hair-only side atlas extends actual curl pigments under the
            # edge. Never transfer profile eye, eyebrow or cheek paint to the
            # approved facial surface.
            pigment=pixels[f].mean(axis=1)
            hair=(pigment[:,0]>1.55*pigment[:,1])&(pigment[:,1]>1.10*pigment[:,2])
            lateral=abs(face_centers[:,0])
            bound=-.012+.088*smoothstep(.027,.061,lateral)
            grazing=(lateral>.028)&(face_centers[:,2]<bound)
            crown=(face_t<jaw*.25)&(face_centers[:,2]<head_center+.032)
            use_profile=(face_t<jaw-.006)&hair&(grazing|crown)
            side_uv[:,0]=(axis+(.093-.58*zpos)*profile.height)/profile.image.width
        # The rim is a contiguous UV island. Extending the projection across
        # scattered front-facing triangles duplicates eyes and sleeve folds.
        selected=np.sum(garment[f],axis=1)>=2
        for label,tri,coord,material in [
            ('costume panel',f[selected&~use_profile],tex,materials[rear]),
            ('figure',f[~selected&~use_profile],tex,materials[rear]),
            ('profile',f[use_profile],side_uv,materials[2])]:
            if not len(tri):continue
            keep,remap=np.unique(tri,return_inverse=True)
            model.mesh(name+' '+label+(' reverse' if rear else ' front'),v[keep],normal[keep],coord[keep],
                       remap.reshape(-1,3),joints[keep],skin[keep],material)

    for suffix,section in arm_sections.items():
        sign=1 if suffix=='_l' else -1
        angles=np.linspace(0,np.pi,21)
        hand_fit=hands[suffix]
        hand_t=1-hand_fit.wrist[1]
        start=shoulder-.034
        if forearm_only:start=section[0,0]
        if name=='Cap':start=max(start,section[0,0]+.007)
        ys=np.linspace(start,hand_t,54)
        xs=np.interp(ys,section[:,0],section[:,1])
        radii=np.interp(ys,section[:,0],section[:,2])
        def smooth(values):
            return np.convolve(np.pad(values,3,mode='edge'),[.06,.12,.20,.24,.20,.12,.06],mode='valid')
        xs=smooth(xs);radii=smooth(radii)
        join=smoothstep(hand_t-.038,hand_t,ys)
        xs=xs*(1-join)+abs(hand_fit.wrist[0])*join
        radii=radii*(1-join)+hand_fit.wrist_width*join
        # Round the deltoid into a socket that overlaps the chest by a few mm.
        xs-=.016*(1-smoothstep(shoulder-.02,shoulder+.045,ys))
        if forearm_only:
            radii*=np.interp(ys,[start,start+.012,ys[-1]],[.42,1,.92])
        else:
            crown=max(start+.004,shoulder-.013)
            radii*=np.interp(ys,[start,crown,shoulder+.02,ys[-1]],[.05,.84,1,.92])
        elbow=(shoulder+wrist)/2
        if tailored:
            socket=1-smoothstep(shoulder-.012,shoulder+.060,ys)
            radii+=.014*socket*smoothstep(ys[0],shoulder-.01,ys)
            xs-=.009*socket
            if name=='Cap':
                # The outer sleeve and the yoke share the reference shoulder
                # line. Keep the whole cap beneath that contour as it broadens
                # inward to overlap the body.
                outer=np.interp(ys,section[:,0],section[:,1]+section[:,2])
                blend=1-smoothstep(shoulder+.085,shoulder+.122,ys)
                radii+=.0035*blend
                xs=xs*(1-blend)+(outer-radii)*blend
            if name=='Specs':
                # His high collar obscures the deltoid in the front drawing.
                # Carry the sleeve volume under it, so raising the arm does
                # not collapse the shoulder into a thin line.
                cap=smoothstep(ys[0],shoulder+.009,ys)*(1-smoothstep(shoulder+.084,shoulder+.14,ys))
                radii=np.maximum(radii,.032*cap)
        for rear,view in enumerate((front,back)):
            verts=[];uvs=[];bones=[];influences=[];tris=[]
            for i,(y,c,r) in enumerate(zip(ys,xs,radii)):
                for j,angle in enumerate(angles):
                    horizontal=c+r*np.cos(angle)
                    # At the wrist the last ring lies in the same plane as
                    # the fitted palm and reaches its measured pivot.
                    z=(1 if not rear else -1)*r*np.sin(angle)*.94+hand_fit.wrist[2]*join[i]
                    rise=sign*hand_fit.direction[0]*r*np.cos(angle)*join[i]
                    point=np.array([sign*horizontal,1-y+rise,z])
                    if join[i]>0:
                        # Share the wrist ellipse, orientation and weights of
                        # the palm. This removes a visible cuff on bare skin.
                        axial=(hand_t-y)/hand_fit.direction[1]
                        wrist_surface=(hand_fit.wrist+axial*hand_fit.direction
                                       +r*np.cos(angle)*hand_fit.across
                                       +(1 if not rear else -1)*r*.76*np.sin(angle)*hand_fit.normal)
                        point=(1-join[i])*point+join[i]*wrist_surface
                    verts.append(point*height)
                    sx=view.center+(1 if not rear else -1)*sign*(c+.80*r*np.cos(angle))*view.height
                    uvs.append((sx/view.image.width,(view.top+y*view.height)/view.image.height))
                    forearm=smoothstep(elbow-.020,elbow+.021,y)
                    hand=smoothstep(hand_t-.018,hand_t+.014,y)
                    cap=(1-smoothstep(shoulder-.021,shoulder+.055,y))*.82 if tailored else 0
                    bones.append([names.index(b+suffix) for b in ('upperarm','lowerarm','hand','clavicle')])
                    influences.append([1-forearm-cap,forearm*(1-hand),forearm*hand,cap])
                    if i and j:
                        end=len(verts)-1;stride=len(angles)
                        tris.extend([[end-stride-1,end-stride,end],[end-stride-1,end,end-1]])
            for first in (0,):
                last=first+len(angles)-1
                center=len(verts)
                verts.append(tuple((np.asarray(verts[first])+verts[last])*.5))
                uvs.append(tuple((np.asarray(uvs[first])+uvs[last])*.5))
                bones.append(bones[first]);influences.append(influences[first])
                for j in range(first,last):
                    tris.append([center,j+1,j] if first==0 else [center,j,j+1])
            verts=np.asarray(verts);tris=np.asarray(tris)
            if bool(rear)!=(sign<0):tris=tris[:,::-1]
            model.mesh(name+' fitted arm'+suffix+(' reverse' if rear else ' front'),verts,normals(verts,tris),
                       uvs,tris,bones,influences,materials[rear])

    sculpt_head(model,name,front,back,profile,height,names)
    if name=='Mei':
        mei_head(model,front,back,profile,height,names,jaw)
    return set(arm_sections)


def mei_head(model,front,back,profile,height,names,jaw):
    """Sweep copper locks from the high tie through the drawn S-curves and curled tips."""
    # The front gives the lateral silhouette and the profile gives the depth.
    # Rows are (x, height below crown, z, half-width, half-thickness) in percent
    # of standing height. The first bend rises above the tie before descending.
    paths=[
        [(-1.4,3.7,-5.0,1.0,1.1),(-2.5,1.7,-6.1,2.2,1.9),(-3.6,1.8,-8.7,2.4,2.3),
         (-5.0,5.2,-9.2,2.8,2.4),(-5.8,9.0,-8.6,2.8,2.2),(-4.5,12.2,-10.0,2.7,2.0),
         (-6.2,15.1,-11.0,2.4,2.1),(-7.1,18.1,-9.5,2.1,1.9),(-5.9,21.4,-8.0,1.7,1.5),
         (-6.3,23.8,-8.8,.94,.75),(-7.8,24.4,-9.2,.51,.44),(-8.3,23.6,-9.4,.05,.06)],
        [(-1.6,3.8,-4.9,.9,.8),(-3.4,1.3,-6.7,1.6,1.3),(-5.5,2.0,-8.1,1.5,1.4),
         (-7.7,5.0,-8.9,2.0,1.6),(-8.6,8.6,-9.6,2.0,1.6),(-7.2,10.9,-10.1,1.8,1.5),
         (-8.4,13.4,-11.5,1.7,1.3),(-11.3,14.0,-12.6,1.4,1.0),(-13.1,15.3,-13.7,1.1,.9),
         (-13.4,17.3,-14.1,.80,.68),(-12.2,18.4,-13.3,.47,.46),(-11.2,17.5,-12.5,.04,.05)],
        [(-1.7,3.5,-5.3,1.0,.8),(-4.2,2.7,-7.2,1.5,1.3),(-6.6,4.0,-9.6,1.6,1.3),
         (-8.2,6.3,-11.2,1.7,1.3),(-10.3,8.2,-12.1,1.4,1.1),(-11.9,8.3,-12.9,.87,.79),
         (-12.6,7.4,-13.0,.55,.48),(-12.3,6.6,-12.5,.36,.30),(-11.7,6.6,-12.0,.04,.04)],
        [(-1.5,3.6,-5.1,.80,.76),(-1.8,2.4,-7.8,1.9,1.8),(-2.4,5.4,-10.7,2.6,2.2),
         (-1.9,8.8,-10.0,2.3,2.1),(-2.7,12.1,-12.6,2.2,1.9),(-3.8,15.4,-13.0,1.9,1.7),
         (-3.1,18.2,-11.0,1.8,1.5),(-3.8,21.2,-10.2,1.6,1.2),(-3.4,23.3,-11.4,1.1,.9),
         (-2.3,23.9,-12.8,.58,.54),(-1.8,22.9,-13.4,.04,.04)],
        [(-2.0,3.4,-5.2,.80,.66),(-1.9,2.2,-8.3,1.5,1.3),(-2.0,5.9,-11.1,1.7,1.5),
         (-2.4,8.3,-12.7,1.6,1.4),(-3.2,10.5,-11.9,1.5,1.4),(-3.6,12.7,-13.3,1.5,1.2),
         (-4.1,14.8,-15.1,1.2,1.0),(-4.4,16.2,-15.6,.80,.60),(-4.6,17.4,-14.7,.53,.47),
         (-4.4,17.1,-13.8,.05,.04)],
        [(-2.0,4.1,-4.8,.75,.66),(-4.4,5.2,-6.0,1.6,1.2),(-5.2,8.6,-6.8,1.8,1.3),
         (-6.3,12.4,-6.2,1.8,1.5),(-8.3,15.8,-7.2,1.9,1.4),(-9.1,18.4,-7.6,1.4,1.2),
         (-8.8,20.2,-7.0,1.1,.85),(-10.1,21.6,-7.6,.61,.54),(-11.1,21.1,-8.0,.32,.31),
         (-11.5,20.1,-8.4,.04,.04)],
    ]
    # Sample Mei's own copper shadows and highlights from the protected rear
    # hair area; skin and the red costume lie outside this swatch.
    source=np.asarray(back.source,dtype=float)
    yy,xx=np.indices(back.mask.shape);t=(yy-back.top)/back.height;x=(xx-back.center)/back.height
    r,g,b=source.transpose(2,0,1)
    auburn=back.mask&(t>.027)&(t<.139)&(abs(x)<.086)&(r>g*1.55)&(g>b*1.14)&(g>12)
    shades=np.percentile(source[auburn],[8,29,52,77,94],axis=0)
    v,u=np.mgrid[0:1:193j,0:1:257j]
    theta=2*np.pi*u
    # Long highlights travel along the strand. Their angles wander with the
    # twist and remain continuous through the turn at each upturned tip.
    grain=theta+.38*np.sin(6*v)+.22*np.sin(11*v+.42)
    sheen=.40+.19*np.cos(grain)+.13*np.cos(3*grain-.32)+.09*np.cos(7*grain+.8)
    sheen+=.09*np.maximum(0,np.cos(12*grain-.5))**5+.033*np.sin(29*grain+2*v)
    image=np.stack([np.interp(sheen,[.04,.26,.44,.69,.89],shades[:,i]) for i in range(3)],-1)
    mat=model.material('Mei copper lock pigments',Image.fromarray(np.uint8(np.clip(image,0,255))))
    pieces=[]
    # Parallel-transport the strand cross-section around its centreline. This
    # preserves the bend of the upturned tips regardless of viewing direction.
    for index,guide in enumerate(paths):
        knots=np.asarray(guide,dtype=float)/100
        distance=np.r_[0,np.cumsum(np.linalg.norm(np.diff(knots[:,:3],axis=0),axis=1))]
        distance/=distance[-1]
        s=np.linspace(0,1,83);j=np.clip(np.searchsorted(distance,s)-1,0,len(knots)-2)
        step=(distance[j+1]-distance[j])[:,None];f=((s-distance[j])/step[:,0])[:,None]
        deriv=np.gradient(knots,distance,axis=0)
        curve=(2*f**3-3*f**2+1)*knots[j]+(f**3-2*f**2+f)*step*deriv[j]
        curve+=(-2*f**3+3*f**2)*knots[j+1]+(f**3-f**2)*step*deriv[j+1]
        tangent=np.gradient(curve[:,:3],axis=0)
        tangent/=np.linalg.norm(tangent,axis=1)[:,None]
        prior=np.array([1.,0.,0.]);span=[]
        for vdir in tangent:
            prior=prior-vdir*np.dot(prior,vdir)
            prior/=max(np.linalg.norm(prior),1e-8);span.append(prior.copy())
        span=np.asarray(span);deep=np.cross(tangent,span)
        angle=np.linspace(0,2*np.pi,33)[None,:]
        roll=.35*index+.64*np.sin(s*5+index*.4)+.62*s
        cross1=span*np.cos(roll)[:,None]+deep*np.sin(roll)[:,None]
        cross2=deep*np.cos(roll)[:,None]-span*np.sin(roll)[:,None]
        flute=1+.046*np.cos(5*angle+.9*np.sin(5*s[:,None]))+.019*np.cos(11*angle+2*s[:,None])
        w=np.maximum(.00025,curve[:,3,None])*np.cos(angle)*flute
        d=np.maximum(.00025,curve[:,4,None])*np.sin(angle)*flute
        pos=curve[:,None,:3]+w[:,:,None]*cross1[:,None,:]+d[:,:,None]*cross2[:,None,:]
        pos[:,:,1]=1-pos[:,:,1]
        uv=np.stack(np.broadcast_arrays(angle/(2*np.pi),s[:,None]),-1).reshape(-1,2)
        grid=np.arange(len(s)*angle.shape[1]).reshape(len(s),-1)
        a,b,c,d=grid[:-1,:-1],grid[:-1,1:],grid[1:,:-1],grid[1:,1:]
        tri=np.r_[np.stack((a,c,d),-1).reshape(-1,3),np.stack((a,d,b),-1).reshape(-1,3)]
        # Seal the tip so the hair remains solid in profile and rear action views.
        cap=np.column_stack((np.full(grid.shape[1]-3,grid[-1,0]),grid[-1,1:-2],grid[-1,2:-1]))
        pieces.append((pos.reshape(-1,3)*height,uv,np.vstack((tri,cap))))
    offsets=np.cumsum([0]+[len(pos) for pos,uv,tri in pieces[:-1]])
    pos=np.vstack([p[0] for p in pieces]);uv=np.vstack([p[1] for p in pieces])
    faces=np.vstack([p[2]+off for p,off in zip(pieces,offsets)])
    joints=np.zeros((len(pos),4),dtype='uint8');joints[:,0]=names.index('head')
    weights=np.zeros((len(pos),4));weights[:,0]=1
    model.mesh('Mei swept high ponytail and loose copper curls',pos,normals(pos,faces),uv,faces,joints,weights,mat)

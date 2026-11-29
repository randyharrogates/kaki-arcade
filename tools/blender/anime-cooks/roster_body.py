"""Fit the depth of the rib cage, waist and hips using the individual profile drawing."""
import numpy as np


def torso_depth(name,x,t,front_z,back_z,profile,front,shoulder):
    # Each measurement samples a short band. A loose sleeve, long lock or
    # wrist crossing the profile should not change an entire horizontal section.
    levels=np.array([shoulder+.024, .285, .32, .36, .405, .45, .495, .53])
    half_width=[];fore=[];rear=[]
    for level in levels:
        widths=[];forward=[];behind=[]
        for delta in np.linspace(-.009,.009,7):
            py=round(profile.top+(level+delta)*profile.height)
            occupied=np.flatnonzero(profile.mask[py])
            fy=round(front.top+(level+delta)*front.height)
            body=np.flatnonzero(front.mask[fy])
            parts=np.split(body,np.flatnonzero(np.diff(body)>2)+1)
            candidates=[g for g in parts if len(g) and g[0]<=front.center<=g[-1]]
            if not len(occupied) or not candidates:continue
            g=candidates[0]
            widths.append(min(.175,max(front.center-g[0],g[-1]-front.center)/front.height))
            forward.append((profile.center-occupied[0])/profile.height)
            behind.append((occupied[-1]-profile.center)/profile.height)
        half_width.append(np.median(widths) if widths else .10)
        fore.append(np.clip(np.median(forward),.030,.118) if forward else .070)
        rear.append(np.clip(np.median(behind),.040,.115) if behind else .070)
    width=np.interp(t,levels,half_width)
    radius=np.sqrt(np.clip(1-(x/width)**2,0,1))
    f=np.interp(t,levels,fore)*radius
    b=-np.interp(t,levels,rear)*radius
    # The apron spans the sternum on the work roster. The fitted festival
    # bodices follow the paired pectoral volumes and the dip at the sternum.
    if name in ('Mei','Nur','Kavi','Sora','Rani','Yue','Mina'):
        bust=shoulder+.078
        feature=np.exp(-((t-bust)/.045)**2)
        f+=feature*(.017*np.exp(-((abs(x)-.039)/.031)**2)-.007*np.exp(-(x/.014)**2))*radius
    zone=np.clip((t-shoulder-.014)/.045,0,1)*np.clip((.56-t)/.06,0,1)
    zone*=np.clip((1-abs(x)/width)/.16,0,1)
    return front_z*(1-zone)+f*zone, back_z*(1-zone)+b*zone


def leg_depth(name,x,t,front_z,back_z,profile,front):
    # The left and right legs overlap in a side view. Fit its depth to each
    # separate frontal leg, rather than extruding the space between them.
    start={'Nur':.94,'Makcik':.92,'Mina':.70,'Rani':.70,'Sora':.54,
           'Yue':.59,'Mei':.58,'Kavi':.56}.get(name,.70)
    levels=np.linspace(start,1,38)
    leg_rows=[]
    for level in levels:
        fy=round(front.top+level*front.height)
        xs=np.flatnonzero(front.mask[fy])
        gaps=np.split(xs,np.flatnonzero(np.diff(xs)>3)+1)
        sides=[]
        for sign in (1,-1):
            candidates=[g for g in gaps if len(g)>1 and sign*(g.mean()-front.center)>0]
            if not candidates:
                sides.append((.075*sign,.032));continue
            g=max(candidates,key=len)
            sides.append(((g.mean()-front.center)/front.height,(g[-1]-g[0]+1)/2/front.height))
        py=round(profile.top+level*profile.height)
        xs=np.flatnonzero(profile.mask[py])
        if len(xs):
            depth=np.clip((xs[-1]-xs[0]+1)/2/profile.height,.009,.092)
        else:depth=.035
        leg_rows.append([*sides[0],*sides[1],depth])
    measures=np.asarray(leg_rows)
    for i in range(5):
        measures[:,i]=np.convolve(np.pad(measures[:,i],2,mode='edge'),[.08,.23,.38,.23,.08],'valid')
    for offset in (0,2):
        center=np.interp(t,levels,measures[:,offset])
        width=np.maximum(.008,np.interp(t,levels,measures[:,offset+1]))
        side=np.abs(x-center)/width
        radius=np.sqrt(np.maximum(0,1-side**2))
        depth=np.interp(t,levels,measures[:,4])
        # With a staggered stance the far heel can extend beyond the near leg.
        depth=np.minimum(depth,width*np.interp(t,[.6,.80,.90,.96,1],[1.62,1.62,1.50,2.38,2.58]))
        flex=.010*np.exp(-((t-.74)/.058)**2)-.011*np.exp(-((t-.85)/.080)**2)
        toes=.030*np.clip((t-.941)/.037,0,1)
        zone=np.clip((t-start)/.045,0,1)*np.clip((1-side)/.14,0,1)
        front_z=front_z*(1-zone)+(flex+toes+depth*radius)*zone
        back_z=back_z*(1-zone)+(flex+toes-depth*radius)*zone
    return front_z,back_z

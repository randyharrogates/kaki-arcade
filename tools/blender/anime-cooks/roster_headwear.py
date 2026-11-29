"""Separate rigid head ornaments that change a cook's silhouette in profile."""
import numpy as np
from mesh import normals


def headwear(model,name,front,back,profile,height,names,materials):
    bone=names.index('head')
    def piece(label,pos,uv,faces,material):
        xyz=np.asarray(pos)*height
        ids=np.tile([bone,0,0,0],(len(xyz),1))
        skin=np.tile([1.,0,0,0],(len(xyz),1))
        model.mesh(name+' '+label,xyz,normals(xyz,faces),uv,faces,ids,skin,material)
    if name in ('Cap','Mina'):
        # Semicircular visor with a downward curve toward the sides. The
        # underside folds around a thin rolled edge visible in kitchen views.
        y=.036 if name=='Cap' else .049
        brim_radius=.058 if name=='Cap' else .064
        v,u=np.mgrid[0:1:11j,-1:1:43j]
        x=brim_radius*u
        leading=np.sqrt(np.maximum(0,1-u*u))
        inner=.028+.026*leading
        z=inner+v*(.013+.054*leading)
        t=y+.031*u*u-.001*v*leading
        pos=np.stack((x,1-t,z),-1).reshape(-1,3)
        g=np.arange(len(pos)).reshape(v.shape)
        a,b,c,d=g[:-1,:-1],g[:-1,1:],g[1:,:-1],g[1:,1:]
        triangles=np.r_[np.stack((a,c,d),-1).reshape(-1,3),np.stack((a,d,b),-1).reshape(-1,3)]
        chart=np.stack(((front.center+x*front.height)/front.image.width,
                        (front.top+(y-.012+.006*v+.030*u*u)*front.height)/front.image.height),-1).reshape(-1,2)
        bottom=pos.copy();bottom[:,1]-=.003
        piece('visor crown',pos,chart,triangles,materials[0])
        edge=np.r_[g[:,-1],g[-1,-2::-1],g[-2::-1,0]]
        wall=np.r_[np.column_stack((edge[:-1],edge[1:],len(pos)+edge[1:])),
                   np.column_stack((edge[:-1],len(pos)+edge[1:],len(pos)+edge[:-1]))]
        flat=model.material(name+' visor underside',colour='713120' if name=='Cap' else '9a4d54')
        piece('visor underside and brim',np.vstack((pos,bottom)),np.vstack((chart,chart)),
              np.vstack((triangles[:,::-1]+len(pos),wall)),flat)
    if name not in ('Kavi','Mei'):
        return

    def lock(label, points, radii, material):
        tangent=np.gradient(points,axis=0)
        tangent/=np.linalg.norm(tangent,axis=1)[:,None]
        by=np.cross(tangent,[0.,0.,1.])
        by/=np.maximum(np.linalg.norm(by,axis=1)[:,None],1e-9)
        bz=np.cross(tangent,by)
        theta=np.linspace(0,2*np.pi,13)
        pos=points[:,None,:]+radii[:,None,None]*(
            by[:,None,:]*np.cos(theta)[None,:,None]+bz[:,None,:]*np.sin(theta)[None,:,None])
        g=np.arange(pos.size//3).reshape(pos.shape[:2])
        a,b,c,d=g[:-1,:-1],g[:-1,1:],g[1:,:-1],g[1:,1:]
        faces=np.r_[np.stack((a,c,d),-1).reshape(-1,3),np.stack((a,d,b),-1).reshape(-1,3)]
        piece(label,pos.reshape(-1,3),np.zeros((g.size,2)),faces,material)

    colors=['2b1c1a','432d29','563b35'] if name=='Kavi' else ['8c3921','ad4929','c35d34']
    hair=[model.material(name+' lock '+c,colour=c) for c in colors]
    for sign in ((-1,1) if name=='Kavi' else (1,)):
        phase=np.linspace(0,1,60)
        reach=.098 if name=='Kavi' else .064
        t=(.094 if name=='Kavi' else .120)+reach*phase
        x=sign*(.058+.009*np.sin(phase*3.9*np.pi-.7)*(1-.56*phase))
        z=.035+.006*np.cos(phase*3.9*np.pi)
        pts=np.stack((x,1-t,z),-1)
        width=.0052*(1-phase**1.5)+.0003
        lock('temple curl',pts,width,hair[0])
        lock('curl glint',pts+[0,0,.0017],width*.66,hair[1])
    if name=='Mei':
        return

    def oval(label,center,radius,material):
        phi,theta=np.mgrid[.002:np.pi-.002:17j,-np.pi:np.pi:25j]
        pos=center+np.stack((np.sin(phi)*np.sin(theta),np.cos(phi),np.sin(phi)*np.cos(theta)),-1)*radius
        g=np.arange(phi.size).reshape(phi.shape)
        a,b,c,d=g[:-1,:-1],g[:-1,1:],g[1:,:-1],g[1:,1:]
        faces=np.r_[np.stack((a,c,d),-1).reshape(-1,3),np.stack((a,d,b),-1).reshape(-1,3)]
        piece(label,pos.reshape(-1,3),np.zeros((g.size,2)),faces,material)
    band=model.material('Kavi burnished hair cuffs',colour='e3aa40')
    for sign in (-1,1):
        center=np.array([sign*.089,.947,-.018])
        oval('bun core',center,[.046,.054,.041],hair[0])
        # Wind the locks continuously from crown to nape. Staggering their
        # centers keeps the paired silhouettes rounded between braid turns.
        count=35
        for j in range(count):
            vertical=1-2*(j+.5)/count
            ring=np.sqrt(1-vertical*vertical)
            angle=j*2.39996+sign*.25
            wave=1+.05*np.sin(j*2.7)
            chain=np.array([.038*ring*np.sin(angle),.045*vertical,.034*ring*np.cos(angle)])
            oval('braid link',center+chain,np.array([.013,.014,.014])*wave,hair[(j+1)%3])
        angle=np.linspace(0,2*np.pi,65)
        pts=np.stack((sign*(.065+.006*np.cos(angle)),.947+.031*np.cos(angle),-.005+.036*np.sin(angle)),-1)
        lock('gold bun cuff',pts,np.full(len(pts),.006),band)

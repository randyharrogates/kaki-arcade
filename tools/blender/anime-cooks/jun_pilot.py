"""Jun's individually fitted costume, head, limbs and hands. Dimensions are measured
in the front-reference pixel grid; exported geometry and bind matrices use metres."""
from pathlib import Path
import sys,json
import numpy as np
from PIL import Image
from glb import Character
from mesh import normals

root=Path(__file__).resolve().parents[3]
source=root/'assets/src/images/concepts/jun-pilot'
base,out=map(Path,sys.argv[1:3])
rig=json.loads(base.read_text())
names=list(rig)
parents=[names.index(rig[name]['parent']) if rig[name]['parent'] else -1 for name in names]
digits=list(zip(('thumb','index','middle','ring','pinky'),[(846,864,764),(881,907,789),(890,918,805),(901,929,808),(912,938,798)]))
pivots={'Root':(512,1498,0),'pelvis':(512,660,0),'spine_01':(512,585,2),'spine_02':(512,470,2),
        'spine_03':(512,368,0),'neck_01':(512,265,0),'head':(512,215,0)}
for side,sg in [('l',1),('r',-1)]:
    joints={'thigh':(103,666,-2),'calf':(119,1004,16),'foot':(169,1360,-6),'ball':(175,1475,61),
            'clavicle':(55,292,0),'upperarm':(142,323,0),'lowerarm':(251,485,2),'hand':(339,668,5)}
    for digit,(start,end,tip) in digits:
        for i,t in enumerate((0,.43,.77),1):
            joints[digit+'_%02d'%i]=(start-512+(end-start)*t,726+(tip-726)*t,7)
    for key,(x,y,z) in joints.items():pivots[key+'_'+side]=(512+sg*x,y,z)
world=lambda a:(np.asarray(a)-[512,1498,0])*[.00118,-.00118,.00118]
def head_point(x,y,z):
    return world([512+(x-512)*1.22,235+(y-235)*1.15,z*1.13])
model=Character('Jun',names,parents,world([pivots[n] for n in names]))
imgs=[Image.open(source/(n+'.png')).convert('RGB') for n in ['front','back']]
# Warp the high-resolution paint locally. The approved three-quarter portrait
# lowers both upper lids, looks sideways and raises the near corner of the mouth.
front=np.asarray(imgs[0])
yy,xx=np.mgrid[115:232,443:587]
sx=xx.astype(float);sy=yy.astype(float)
for ex in (485,550):
    eye=np.exp(-((xx-ex)/20)**4-((yy-159)/9)**4)
    sx-=3.2*eye
    sy-=2.8*np.exp(-((xx-ex)/21)**4-((yy-152)/5)**2)
mouth=np.exp(-((xx-515)/22)**4-((yy-207)/7)**2)
sy+=mouth*(2.8*np.exp(-((xx-496)/10)**2)-1.4*np.exp(-((xx-529)/10)**2))
x0=sx.astype(int);y0=sy.astype(int)
fx=(sx-x0)[...,None];fy=(sy-y0)[...,None]
patch=(front[y0,x0]*(1-fx)+front[y0,x0+1]*fx)*(1-fy)+(front[y0+1,x0]*(1-fx)+front[y0+1,x0+1]*fx)*fy
imgs[0].paste(Image.fromarray(patch.round().astype('uint8')),(443,115))
masks=[]
for im in imgs:
    a=np.asarray(im).astype(float)
    masks.append((np.ptp(a,axis=2)>13)|(a.max(axis=2)<165))
# Extend the colour underneath UV borders before filtering. Registration of the
# two painted silhouettes differs slightly at the shoulder, fingertips and shoes.
paint=[]
for im,mask in zip(imgs,masks):
    result=np.array(im);coords=np.arange(im.width)
    for y,row in enumerate(mask):
        good=np.flatnonzero(row & np.roll(row,2) & np.roll(row,-2))
        if not len(good):continue
        k=np.searchsorted(good,coords);a=good[np.maximum(0,k-1)];b=good[np.minimum(k,len(good)-1)]
        nearest=np.where(abs(coords-a)<abs(coords-b),a,b)
        result[y]=result[y,nearest]
    paint.append(Image.fromarray(result))
mats=[model.material('Painted '+n,im) for n,im in zip(['front','back'],paint)]
def G(x,c,s):return np.exp(-((x-c)/s)**2)
def envelope(table,y):
    return np.array([np.interp(y,table[:,0],table[:,i]) for i in range(1,table.shape[1])])
def ring_mesh(label,table,bones,side=0,step=5):
    # Each profile row specifies image Y, left edge, right edge, front/back radii and centre depth.
    table=np.array(table,float)
    if side<0:table[:,1:3]=1024-table[:,[2,1]]
    ys=np.unique(np.r_[table[:,0],np.arange(table[0,0],table[-1,0],step)])
    for back in [False,True]:
        verts=[];uv=[];faces=[];js=[];ws=[]
        for i,y in enumerate(ys):
            lo,hi,rf,rb,z0=envelope(table,y)
            weights=[0.]*len(bones)
            if len(bones)==1:weights[0]=1.
            else:
                centers=np.array([b[1] for b in bones]);t=np.interp(y,centers,np.arange(len(bones)))
                k=int(t);weights[k]=1-(t-k)
                if k+1<len(weights):weights[k+1]=t-k
            for j,a in enumerate(np.linspace(0,np.pi,49)):
                u=-np.cos(a);v=np.sin(a)
                x=(hi+lo)/2+u*(hi-lo)/2
                z=z0+(-rb if back else rf)*v
                if not back and label=='Face and angular bob':
                    z+=v*(20*G(x,513,12)*G(y,186,21)+8*G(x,514,22)*G(y,208,10)
                         -6*(G(x,480,16)+G(x,548,16))*G(y,156,11)
                         +15*G(abs(x-512),91,28)*G(y,159,70))
                if not back and label=='Torso and crossover waistband':
                    z+=13*v*G(abs(x-512),64,40)*G(y,410,52)
                py=y
                if label=='Face and angular bob':
                    # Pointed locks drop below the jaw at both temples. Keep the
                    # lower lip and chin centred between the two longer edges.
                    fall=np.clip((y-176)/64,0,1)
                    if back:
                        py-=12*fall*v
                    else:
                        py+=fall*(13*G(abs(u),.76,.18)-16*G(u,0,.52))
                        z+=fall*(10*G(abs(u),.72,.23)-6*G(u,0,.45))
                if label=='Face and angular bob':
                    # The jaw turns under before it meets the neck.
                    jaw=np.clip((y-214)/27,0,1)
                    if not back and y>=184:
                        # Continue the cheeks into a separate tapered chin in front
                        # of the throat. The free hair locks frame its sides.
                        half=np.interp(y,[184,199,212,226,236,244],[130,98,65,37,15,3])
                        x=512+u*half
                        py=min(237, y)-5*(1-v)*jaw
                        z=30*np.clip((y-184)/27,0,1)+z*(1-.18*jaw)
                    point=head_point(x,py,z)
                else:
                    breadth=1+.10*G(y,400,150) if label.startswith(('Torso','Athletic')) else 1
                    point=world([512+(x-512)*breadth,py,z])
                verts.append(point);sx=1024-x if back else x
                # Contract UV coordinates slightly at grazing angles to avoid gray edge bleed.
                sx+=(1 if back else -1)*u*min(3,(hi-lo)*.06)
                ty=y
                if label=='Torso and crossover waistband' and y<258 and not back:
                    blend=np.clip((y-237)/21,0,1)
                    sx=(512+u*22)*(1-blend)+sx*blend
                    ty=247+(258-247)*blend
                if label=='Face and angular bob' and not back:
                    ty=min(y,234-9*abs(u)**2)
                uv.append([sx/1024,ty/1536])
                active=[(names.index(b[0]),weight) for b,weight in zip(bones,weights) if weight>0]
                ids,values=zip(*active)
                js.append((list(ids)+[0]*4)[:4]);ws.append((list(values)+[0.]*4)[:4])
                if i and j:
                    n=i*49+j
                    pair=[[n-50,n-1,n],[n-50,n,n-49]]
                    faces.extend([f[::-1] for f in pair] if back else pair)
        for caprow in [0,len(ys)-1]:
            start=caprow*49;centre=len(verts)
            verts.append((verts[start]+verts[start+48])*.5);uv.append((np.array(uv[start])+uv[start+48])*.5)
            js.append(js[start]);ws.append(ws[start])
            for j in range(48):
                face=[centre,start+j,start+j+1]
                faces.append(face if (caprow==0)==back else face[::-1])
        f=np.array(faces);v=np.array(verts);model.mesh(label+(' rear' if back else ' front'),v,normals(v,f),uv,f,js,ws,mats[int(back)])
ring_mesh('Face and angular bob',[(17,496,508,3,3,0),(28,467,551,40,48,0),(52,426,579,63,78,0),(90,402,609,79,94,0),(128,385,628,83,98,0),(166,366,646,84,96,0),(186,378,636,78,91,0),(207,404,613,65,77,1),(228,440,583,50,65,1),(237,463,569,36,45,0),(244,468,561,26,33,0)], [('head',150)],step=3)
ring_mesh('Torso and crossover waistband',[(203,485,539,19,23,-14),(229,479,546,26,29,-11),(246,477,549,31,34,-7),(259,467,557,36,37,-3),(279,365,659,63,59,0),(309,342,682,72,67,1),(350,374,650,80,68,4),(391,382,642,94,64,7),(427,391,634,96,61,8),(471,401,623,67,61,0),(510,418,605,63,57,0),(543,411,613,64,59,0),(591,386,639,77,75,0),(637,362,662,89,91,-2),(681,346,679,88,96,-2),(717,351,674,71,90,-2),(750,403,620,47,65,0),(766,485,539,9,14,0)], [('head',211),('neck_01',247),('spine_03',300),('spine_02',448),('spine_01',540),('pelvis',632)])
for side,suffix in [(1,'_l'),(-1,'_r')]:
    ring_mesh('Athletic shoulder and arm'+suffix,[(276,627,647,8,8,0),(284,616,673,27,30,0),(303,617,697,40,43,0),(337,625,711,46,49,0),(379,640,718,44,45,0),(417,659,744,42,42,0),(454,685,762,38,39,0),(479,704,782,33,34,2),(505,716,804,37,35,3),(543,743,824,39,36,3),(585,780,845,31,30,4),(629,813,852,25,23,4),(661,832,870,19,19,5),(685,839,877,18,17,6)], [('upperarm'+suffix,460),('lowerarm'+suffix,501),('hand'+suffix,688)],side)
    ring_mesh('Palm'+suffix,[(655,833,869,18,17,5),(682,838,876,21,19,6),(706,842,901,23,21,7),(731,850,918,19,17,7),(748,869,925,13,12,7)], [('hand'+suffix,710)],side)
    for digit,(start,end,tip) in digits:
        length=tip-729
        ring_mesh('Finger '+str(digit)+suffix,[(722,start-4,start+8,7,7,6),(735,start-4,start+11,8,8,6),(729+length*.73,end-11,end+3,6,5,8),(tip,end-1,end+2,2,2,10)],[(digit+'_%02d'%i+suffix,726+(tip-726)*t) for i,t in enumerate((0,.43,.77),1)],side,step=4)
    ring_mesh('Hip thigh calf'+suffix,[(611,558,609,37,45,0),(642,528,654,65,75,0),(685,513,684,77,89,0),(734,515,699,85,92,-1),(783,518,710,87,89,-1),(832,532,711,81,83,0),(900,550,700,68,75,3),(960,573,691,55,60,9),(1000,587,683,48,52,14),(1035,593,696,48,52,11),(1090,606,721,52,56,0),(1150,612,730,55,64,-8),(1203,625,724,45,59,-11),(1280,649,715,32,44,-11),(1360,661,711,26,30,-6),(1392,663,718,27,32,-6)],[('thigh'+suffix,968),('calf'+suffix,1030),('foot'+suffix,1395)],side)
    ring_mesh('Laced trainer'+suffix,[(1360,665,704,21,24,-5),(1378,656,717,29,34,0),(1403,649,726,42,39,8),(1430,649,732,57,41,18),(1464,648,740,75,46,20),(1494,653,738,68,42,19),(1498,668,719,45,32,17)],[('foot'+suffix,1440)],side)
# Give the characteristic blunt strands actual free tips. Sample each panel's
# corresponding painted strand, keeping Jun's asymmetric ivory streak continuous.
for s in [-1,1]:
    for n in range(6):
        verts=[];uv=[];faces=[]
        for i,t in enumerate(np.linspace(0,1,19)):
            for j,q in enumerate(np.linspace(-1,1,5)):
                u=s*(.56+n*.066+.13*t)+q*.057*(1-.76*t**3)
                y=69+(134+11*np.cos(n*.9))*t+q*2+t**4*(8*np.sin(n*1.3)-6*q)
                widths=np.interp(y,[60,90,128,166,186,207,228],[85,104,122,140,129,105,71])
                x=512+u*widths
                depth=np.interp(y,[66,90,128,166,186,207,228],[69,79,83,84,78,65,50])
                z=depth*np.sqrt(max(0,1-u*u))+5+(1-q*q)*2+11*G(abs(x-512),91,28)*G(y,159,70)
                verts.append(head_point(x,y,z));uv.append([x/1024,y/1536])
                if i and j:
                    k=i*5+j;faces.extend([[k-6,k-1,k],[k-6,k,k-5]])
        v=np.array(verts);f=np.array(faces)
        model.mesh('Bob lock '+str(s)+' '+str(n),v,normals(v,f),uv,f,
                   [[names.index('head'),0,0,0]]*len(v),[[1,0,0,0]]*len(v),mats[0])
model.save(out)

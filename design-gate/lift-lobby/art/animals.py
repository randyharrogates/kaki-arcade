"""Sculpted crew heads and uniforms for the neighbourhood moving company.

Local front is -Y. Ring profiles run from base to tip. All tools stay on the
belt or jacket so that both gloved hands remain available to the game rig.
"""
import math
import bpy
import models
from models import ball, box, rod

FUR = ['855134','282D32','946B46','CA7E43','86684E','795747','403C35','67784B']
JACKET = ['408D8D','D77741','9F6350','4C78A4','738355','527B72','BB9755','806D92']


def taper(name, base, tip, radius, colour, end=.04):
    dx, dy, dz = (b-a for a,b in zip(base,tip))
    length = math.sqrt(dx*dx+dy*dy+dz*dz)
    perpendicular = (0,-dz,dy) if abs(dx) > length*.85 else (0,dz,-dy)
    if abs(dx) > length*.85:
        perpendicular = (-dy,dx,0)
    a = math.hypot(*perpendicular)
    u = tuple(n/a for n in perpendicular)
    v = ((dy*u[2]-dz*u[1])/length,(dz*u[0]-dx*u[2])/length,(dx*u[1]-dy*u[0])/length)
    verts=[]; n=12
    for t,scale in ((0,.8),(.14,1),(.64,.70),(1,end)):
        for j in range(n):
            ang=math.tau*j/n
            verts.append(tuple(base[k]+(tip[k]-base[k])*t+radius*scale*(u[k]*math.cos(ang)+v[k]*math.sin(ang)) for k in range(3)))
    faces=[tuple(reversed(range(n))),tuple(range(3*n,4*n))]
    for i in range(3):
        for j in range(n):
            k=(j+1)%n
            faces.append((i*n+j,i*n+k,(i+1)*n+k,(i+1)*n+j))
    mesh=bpy.data.meshes.new(name); mesh.from_pydata(verts,[],faces); mesh.update()
    for p in mesh.polygons:p.use_smooth=True
    return models.object_from(name,mesh,(0,0,0),colour)


def eye(side,x,y,z,back=None):
    if back: ball('eye mask',(side*x,y+.012,z),(.093,.047,.085),back)
    ball('warm iris',(side*x,y-.017,z),(.056,.034,.061),'79573F')
    ball('espresso eye',(side*x,y-.030,z),(.045,.031,.052),'ink')
    ball('eye glint',(side*x-.010,y-.059,z+.021),(.014,.008,.015),'white')


def tailored_shell(name, rings, colour):
    """Oval cross-sections with gently squared sides give canvas a sewn silhouette."""
    steps = 16
    verts = []
    for z, width, depth in rings:
        for j in range(steps):
            angle = j * math.tau / steps
            x, y = math.cos(angle), math.sin(angle)
            verts.append((width * math.copysign(abs(x)**.72,x),
                          depth * math.copysign(abs(y)**.72,y), z))
    top = (len(rings)-1)*steps
    faces = [tuple(reversed(range(steps))),tuple(range(top,top+steps))]
    for base in range(0,top,steps):
        for j in range(steps):
            a,b = base+j,base+(j+1)%steps
            faces.append((a,b,b+steps,a+steps))
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    mesh.update()
    for face in list(mesh.polygons)[2:]:
        face.use_smooth = True
    return models.object_from(name,mesh,(0,0,0),colour)


def headwear(i):
    if i == 0:
        ball('knitted dock watchcap',(0,.035,1.503),(.247,.207,.128),'navy')
        ball('rolled teal band',(0,.012,1.502),(.254,.218,.052),'437D82')
        box('woven cap label',(-.070,-.194,1.509),(.072,.019,.045),'cream',.008)
    elif i == 1:
        for side in (-1,1):
            rod('headset spring',(side*.16,.055,1.540),(side*.254,.047,1.437),.021,'dark')
            ball('radio earpad',(side*.255,.040,1.411),(.043,.090,.091),'navy')
            ball('enamel earcup',(side*.285,.044,1.417),(.029,.071,.066),'orange')
        rod('headset band',(-.16,.055,1.54),(.16,.055,1.54),.022,'dark')
        rod('radio boom',(.264,-.002,1.403),(.233,-.211,1.320),.016,'ink')
    elif i == 2:
        # Put the band beneath the crest so the tiled armour reads from above.
        ball('packing kerchief',(0,0,1.14),(.228,.183,.077),'tomato')
        taper('kerchief end',(.16,-.12,1.13),(.24,-.173,.989),.059,'brick',.33)
    elif i == 3:
        ball('caretaker visor band',(0,-.012,1.517),(.231,.227,.045),'blue')
        ball('short visor bill',(0,-.174,1.523),(.178,.140,.023),'navy',(.11,0,-.08))
    elif i == 4:
        ball('courier cap',(.02,.012,1.548),(.255,.217,.107),'herb',(0,.07,-.10))
        ball('bill of cap',(.023,-.193,1.527),(.203,.135,.027),'dark',(.10,.05,-.10))
        box('courier tab',(.021,-.192,1.576),(.086,.019,.044),'gold',.008)
    elif i == 5:
        ball('goggle headband',(0,0,1.506),(.235,.224,.037),'navy')
        for side in (-1,1):
            ball('goggle frame',(side*.09,-.181,1.531),(.093,.053,.062),'oak')
            ball('smoked work lens',(side*.09,-.214,1.538),(.075,.036,.044),'385962')
        rod('nose bridge',(-.028,-.223,1.532),(.028,-.223,1.532),.017,'gold')
    elif i == 6:
        # Offset the beret to leave the pointed myna crown feathers visible.
        ball('beret band',(-.035,-.005,1.535),(.206,.190,.042),'wood',(0,-.14,0))
        ball('stockroom beret',(-.056,.014,1.566),(.232,.200,.068),'brick',(0,-.17,0))
    else:
        ball('field hat brim',(0,.035,1.464),(.266,.259,.029),'ply',(0,-.07,0))
        ball('pinched hat crown',(0,.047,1.517),(.174,.162,.099),'oak',(0,-.07,0))
        ball('hat ribbon',(0,.043,1.494),(.176,.165,.030),'dark',(0,-.07,0))


def uniform(i):
    jersey=JACKET[i]
    box('short dungarees',(0,0,.63),(.50,.35,.25),'navy',.09)
    tailored_shell('shaped canvas jacket',[(.676,.205,.142),(.72,.254,.188),(.84,.257,.210),
                    (1.005,.278,.214),(1.068,.284,.191),(1.145,.178,.132)],jersey)
    # Reflective shoulder piping wraps around to the rear in the gameplay camera.
    for side in (-1,1):
        rod('reflective back seam',(side*.223,.144,1.047),(side*.057,.203,.984),.014,'foam')
    box('rear canvas pocket',(0,.196,.850),(.224,.041,.139),'navy',.025)
    box('contrast pocket flap',(0,.220,.899),(.231,.028,.044),'blue',.016)
    box('utility belt',(0,0,.72),(.54,.40,.065),'dark',.04)
    # The back yoke and front tool vary as much as the facial silhouette.
    if i in (0,3,5):
        for s in (-1,1):
            box('woven straps',(s*.16,-.192,.95),(.071,.033,.37),'navy',.015)
            box('clasp',(s*.16,-.217,.94),(.079,.024,.044),'gold',.010)
        box('bib pouch',(0,-.205,.82),(.35,.044,.18),'navy',.03)
        box('bound pocket opening',(0,-.230,.890),(.324,.015,.020),'blue',.007)
        box('red maker tab',(-.125,-.230,.853),(.047,.016,.033),'tomato',.006)
    else:
        box('folded collar',(-.07,-.202,1.09),(.15,.034,.14),'cream',.022,(0,-.34,0))
        box('folded collar',(.07,-.202,1.09),(.15,.034,.14),'cream',.022,(0,.34,0))
        box('breast pocket',(-.13,-.208,.89),(.16,.032,.14),'dark',.022)
        box('folded pocket flap',(-.13,-.228,.937),(.17,.019,.041),'blue',.011)
    if i==0: # river crew: coiled towline, knotted navy neckerchief
        for j in range(3):
            ball('rope coil',(.24,.045,.73+j*.035),(.075,.09,.030),'oak')
        ball('loop of neckerchief',(0,0,1.13),(.217,.185,.064),'blue')
        for side in (-1,1):
            taper('scarf tails',(side*.054,-.156,1.142),(side*.124,-.207,1.020),.044,'blue',.45)
    elif i==1: # lift marshal: radio harness and aerial
        box('radio',(.15,-.221,.90),(.11,.065,.17),'ink',.02)
        box('radio display',(.151,-.257,.928),(.075,.016,.032),'mint',.006)
        for z in (.887,.865):
            box('speaker grille',(.151,-.256,z),(.062,.012,.009),'metal',.004)
        rod('aerial',(.17,-.22,.96),(.19,-.22,1.10),.014,'ink')
    elif i==2: # packing specialist: bright rolls of tape
        for x in (-.18,-.05):
            ball('tape roll',(x,-.215,.74),(.069,.045,.065),'gold')
            ball('card core',(x,-.25,.74),(.035,.016,.034),'wood')
    elif i==3: # building caretaker: keys and folded cleaning cloth
        for x in (.08,.14):
            rod('brass key',(x,-.23,.80),(x+.025,-.24,.70),.018,'gold')
        box('folded cloth',(-.23,.008,.69),(.10,.20,.23),'mint',.022)
        for z in (.634,.655):
            box('woven towel border',(-.231,.008,z),(.105,.203,.011),'cream',.004)
    elif i==4: # dispatcher: crossbody map satchel
        box('satchel strap',(0,-.212,.95),(.07,.035,.48),'wood',.015,(0,-.63,0))
        box('map case',(.22,-.14,.76),(.22,.16,.22),'oak',.036)
        box('leather lid',(.22,-.224,.815),(.207,.038,.095),'wood',.021)
        box('satchel buckle',(.22,-.246,.784),(.053,.018,.044),'gold',.010)
    elif i==5: # heavy rigger: broad reflective work band
        box('safety stripe',(0,-.225,.88),(.45,.03,.076),'canary',.016)
        for side in (-1,1):
            box('hi-vis braces',(side*.165,-.201,1.025),(.092,.037,.222),'canary',.014,(0,side*.11,0))
        box('reflective yoke',(0,.201,.98),(.45,.024,.09),'canary',.017)
    elif i==6: # stock counter: pencil & checklist
        box('paper tally',(-.13,-.223,.95),(.108,.022,.15),'cream',.009)
        for z in (.941,.965):
            box('checklist rules',(-.13,-.237,z),(.065,.008,.009),'navy',.003)
        rod('carpenter pencil',(-.045,-.228,.91),(-.015,-.231,1.04),.016,'tomato')
    else: # route surveyor: canvas harness & rolled floorplan across back
        box('survey sling',(0,-.215,.92),(.085,.037,.50),'oak',.015,(0,.69,0))
        rod('plan tube',(-.18,.21,.75),(.19,.22,1.13),.053,'cream')
        box('small compass case',(.118,-.217,.819),(.142,.061,.126),'navy',.035)
        ball('brass compass bezel',(.118,-.252,.823),(.048,.014,.046),'gold')
        ball('compass dial',(.118,-.263,.823),(.034,.009,.032),'foam')


def trunk(i):
    uniform(i)
    headwear(i)
    fur=FUR[i]
    head_size={0:(.281,.25,.202),2:(.25,.245,.193),7:(.199,.208,.146)}.get(i,(.277,.245,.24))
    ball('head',(0,0,1.35),head_size,fur)
    if i==0:
        for s in (-1,1):
            ball('small round ear',(s*.242,.035,1.435),(.056,.049,.051),fur)
            ball('ear hollow',(s*.250,.001,1.443),(.029,.016,.027),'wood')
            ball('pale otter muzzle',(s*.103,-.223,1.31),(.145,.112,.082),'D5B695')
            eye(s,.125,-.208,1.414)
            for j in range(2):
                ball('whisker root',(s*(.082+j*.040),-.324,1.31+j*.012),(.012,.009,.009),'wood')
                rod('pale whisker',(s*.149,-.312,1.31-j*.016),(s*(.280-j*.008),-.301,1.322-j*.035),.008,'cream')
        ball('river otter nose',(0,-.327,1.36),(.083,.043,.044),'ink')
        taper('otter tail',(0,.14,.70),(.08,.525,.45),.105,fur)
    elif i in (1,6):
        horn=i==1
        ball('pale throat' if horn else 'breast bib',(0,-.149,1.28),(.21,.14,.15),'ivory' if horn else '51493C')
        for s in (-1,1):
            ball('orbital patch',(s*.151,-.161,1.423),(.084,.046,.073),'foam' if horn else 'gold')
            eye(s,.151,-.187,1.428)
        if horn:
            # Deep curved upper mandible and lighter lower bill. A long casque
            # extends beyond the forehead and carries the pied hornbill's dark tip.
            ball('lower mandible',(0,-.318,1.308),(.084,.172,.047),'oak',(.10,0,0))
            taper('upper bill',(0,-.191,1.366),(0,-.515,1.30),.108,'F0CB78',.27)
            taper('bill tip',(0,-.482,1.32),(0,-.541,1.259),.039,'ink',.15)
            ball('casque ridge',(0,-.311,1.464),(.070,.175,.075),'E9B760',(.10,0,0))
            ball('casque ink tip',(0,-.445,1.475),(.053,.043,.057),'dark')
        else:
            taper('golden bill',(0,-.185,1.36),(0,-.39,1.32),.086,'gold')
            for s in (-1,1):
                taper('crown feather',(s*.07,.055,1.53),(s*.095,.17,1.65),.060,fur)
        for s in (-1,1):
            taper('tail feather',(s*.08,.145,.73),(s*.11,.37,.47),.091,'ink')
            ball('white tail tip',(s*.11,.35,.49),(.038,.046,.034),'cream')
    elif i==2:
        ball('long pangolin face',(0,-.170,1.29),(.185,.201,.15),'ply')
        taper('tapered muzzle',(0,-.22,1.31),(0,-.435,1.25),.135,'ply',.24)
        ball('small nose',(0,-.423,1.25),(.049,.035,.032),'dark')
        for s in (-1,1):eye(s,.155,-.191,1.38)
        for row,(y,z,width) in enumerate(((-.085,1.539,2),(.045,1.554,2),(.145,1.481,2),(.209,1.386,2),(.222,1.284,2),(.228,1.18,1),(.236,1.074,1))):
            for j in range(-width,width+1):
                x=j*.088+(.018 if row%2 else -.018)
                taper('overlapping armour scale',(x,y,z-abs(j)*.023),(x*1.07,y+.105,z-.115-abs(j)*.025),.083,'C1966A' if (j+row)%2 else 'A67950',.08)
        taper('armoured tail',(0,.15,.74),(0,.47,.49),.106,fur)
    elif i==3:
        for s in (-1,1):
            taper('upright triangular ear',(s*.17,.0,1.50),(s*.235,.006,1.725),.114,fur)
            taper('pink ear lining',(s*.18,-.072,1.54),(s*.226,-.037,1.686),.056,'blush')
            ball('white cheek',(s*.075,-.218,1.30),(.098,.078,.072),'ivory')
            eye(s,.12,-.216,1.415)
            for j in range(2):
                rod('whisker',(s*.115,-.269,1.311-j*.021),(s*.261,-.255,1.337-j*.048),.009,'cream')
        ball('pink nose',(0,-.285,1.34),(.046,.032,.029),'rose')
        for j in (-1,0,1):ball('tabby stripe',(j*.062,-.147,1.538),(.023,.047,.053),'wood')
        rod('tail base',(0,.16,.65),(-.16,.34,.67),.057,fur)
        taper('curled tabby tail',(-.16,.34,.66),(-.23,.32,.91),.060,fur,.62)
    elif i==4:
        for s in (-1,1):
            ball('round macaque ear',(s*.262,-.004,1.37),(.108,.067,.13),fur)
            ball('warm ear',(s*.284,-.052,1.375),(.07,.033,.078),'blush')
            ball('cheek ruff',(s*.20,-.058,1.32),(.105,.12,.125),'B4946D')
            eye(s,.107,-.206,1.422,'D9AF84')
        ball('macaque muzzle',(0,-.216,1.293),(.165,.115,.101),'D5A580')
        for s in (-1,1):ball('nostril',(s*.028,-.313,1.32),(.014,.012,.011),'wood')
        rod('long tail',(0,.14,.67),(.12,.38,.56),.044,fur)
        taper('upcurled tail',(.12,.38,.56),(.25,.40,.84),.045,fur,.60)
    elif i==5:
        for s in (-1,1):
            taper('boar ear',(s*.17,.035,1.49),(s*.29,.05,1.66),.104,fur)
            eye(s,.142,-.202,1.43)
            taper('ivory tusk',(s*.135,-.251,1.245),(s*.19,-.265,1.335),.045,'ivory')
        ball('broad snout',(0,-.239,1.288),(.172,.145,.112),'AD7B64')
        ball('snout disc',(0,-.359,1.285),(.128,.045,.078),'BC8873')
        for s in (-1,1):ball('snout nostril',(s*.052,-.401,1.29),(.025,.012,.033),'ink')
        for j in range(4):
            taper('mane bristle',(0,-.09+j*.069,1.525),(0,-.035+j*.065,1.663-j*.013),.069,'51433B')
    else:
        ball('long scaled neck',(0,.045,1.226),(.142,.14,.218),fur)
        for s in (-1,1):
            for z in (1.21,1.26,1.31):
                ball('gold throat scale',(s*.130,.020,z),(.019,.055,.018),'E0B969')
        taper('wedge-shaped jaw',(0,-.077,1.328),(0,-.449,1.280),.119,'A3AA72',.40)
        taper('long monitor snout',(0,-.064,1.362),(0,-.454,1.318),.156,fur,.32)
        # Side-facing eye, dark stripe and conspicuous ocelli, as on the
        # water monitor's temporal region. Keep tongue inside the rig cell.
        for s in (-1,1):
            ball('dark temporal streak',(s*.179,-.035,1.358),(.030,.133,.040),'dark')
            ball('amber iris',(s*.170,-.093,1.400),(.038,.049,.038),'gold')
            ball('round pupil',(s*.195,-.110,1.400),(.019,.022,.025),'ink')
            ball('glint',(s*.204,-.114,1.414),(.009,.007,.009),'white')
            ball('raised brow',(s*.158,-.072,1.438),(.033,.067,.018),fur)
            ball('nostril',(s*.064,-.359,1.375),(.017,.023,.009),'ink')
            for j in range(4):
                ball('neck ocellus',(s*(.182-j*.009),.081-j*.045,1.325-(j%2)*.027),(.021,.021,.017),'DABB70')
        rod('tongue',(0,-.431,1.294),(0,-.508,1.280),.011,'rose')
        for s in (-1,1):taper('fork of tongue',(0,-.505,1.280),(s*.04,-.548,1.276),.009,'rose')
        taper('monitor tail',(0,.12,.72),(.13,.519,.478),.107,fur)
        for j in range(3):ball('nape marking',(0,.119+j*.032,1.46-j*.049),(.101,.025,.018),'oak')

"""Original toy miniatures for Lift Lobby. All lengths are game-world metres."""
import math
from functools import lru_cache

import bmesh
import bpy
from mathutils import Vector

RAD = math.radians
TAU = math.tau
PALETTE = {
    'ink':'2E333B','rubber':'303A46','navy':'21495B','dark':'334E56',
    'teal':'258E89','mint':'7EC6B1','foam':'D3E7CF','cream':'FFF0CD',
    'ivory':'F6EBD1','gold':'F1BA55','orange':'DC6B3D','brick':'B9553C',
    'blush':'EBB5A2','rose':'D47C78','wood':'A66E48','oak':'DAAB74',
    'ply':'BD8D58','metal':'ADC6C3','glass':'7FBBC1','white':'FFF9E8',
    'blue':'678BA3','violet':'A088B4','herb':'447C58','leaf':'719B5A',
    'lawn':'9CB77A','soil':'796643','tomato':'D45842','canary':'ECCD65',
}
SEATS = ['D9483B','2F7FD6','F2B21B','39A85B','8E5BD0','F07C2A','22A6A6','D95C9A']
SKIN = ['C68A60','A76D49','E2AC84','825A43','CA966E','B07753','E2AD80','A26B4D']
HAIR = ['453932','302D30','684B40','332E30','59423A','392E2C','5F4C3C','363339']
TARGET = None
# The live camera is further from each primitive than the studio portrait lens.
LIVE_GEOMETRY = False


@lru_cache(None)
def material(key):
    value = PALETTE.get(key,key)
    mat = bpy.data.materials.new(key)
    mat.use_nodes = True
    color = tuple(((int(value[i:i+2],16)/255+0.055)/1.055)**2.4 for i in (0,2,4))
    shader = mat.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value = (*color,1)
    shader.inputs['Roughness'].default_value = .78
    return mat


def collection(name):
    return bpy.data.collections.new(name)


def target(col):
    global TARGET
    TARGET = col


def object_from(name, data, pos, key, rot=(0,0,0), scale=(1,1,1)):
    obj = bpy.data.objects.new(name,data)
    TARGET.objects.link(obj)
    obj.location, obj.rotation_euler, obj.scale = pos,rot,scale
    if key is not None:
        if not data.materials:
            data.materials.append(material('cream'))
        obj.material_slots[0].link = 'OBJECT'
        obj.material_slots[0].material = material(key)
    return obj


@lru_cache(None)
def cube_mesh(w,d,h,bevel):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm,size=1)
    for v in bm.verts:
        v.co.x *= w; v.co.y *= d; v.co.z *= h
    if bevel > (.016 if LIVE_GEOMETRY else 0):
        bmesh.ops.bevel(bm,geom=list(bm.edges),offset=min(bevel,min(w,d,h)*.44),
                        segments=1 if LIVE_GEOMETRY else 3,affect='EDGES',profile=.5)
    result=bpy.data.meshes.new('rounded joinery')
    bm.to_mesh(result); bm.free()
    return result


def box(name,pos,size,key,bevel=.04,rot=(0,0,0)):
    return object_from(name,cube_mesh(*[round(v,4) for v in size],bevel),pos,key,rot)


@lru_cache(None)
def round_mesh(shape):
    bm=bmesh.new()
    if shape == 'ball':
        bmesh.ops.create_uvsphere(bm,u_segments=12 if LIVE_GEOMETRY else 20,v_segments=8 if LIVE_GEOMETRY else 12,radius=1)
    else:
        bmesh.ops.create_cone(bm,cap_ends=True,cap_tris=False,segments=16 if LIVE_GEOMETRY else 32,radius1=1,radius2=1,depth=1)
    for face in bm.faces:
        face.smooth = shape == 'ball' or len(face.verts)==4
    mesh=bpy.data.meshes.new(shape)
    bm.to_mesh(mesh); bm.free()
    return mesh


def ball(name,pos,size,key,rot=(0,0,0)):
    return object_from(name,round_mesh('ball'),pos,key,rot,size)


def cyl(name,pos,r,h,key,rot=(0,0,0)):
    return object_from(name,round_mesh('cylinder'),pos,key,rot,(r,r,h))


def rod(name,a,b,r,key):
    a,b=Vector(a),Vector(b)
    obj=cyl(name,(a+b)*.5,r,(a-b).length,key)
    obj.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler()
    return obj


@lru_cache(None)
def letters(value):
    data=bpy.data.curves.new('lettering','FONT');data.body=value
    data.align_x='CENTER';data.align_y='CENTER';data.extrude=.003
    return data


def label(value,pos,size,key,rot=(RAD(90),0,0)):
    return object_from(value,letters(value),pos,key,rot,(size,)*3)


def feet(w,d,h=.15):
    for x in [-w*.38,w*.38]:
        for y in [-d*.33,d*.33]:
            box('turned foot',(x,y,h/2),(.12,.12,h),'wood',.025)


def carton(w,d,h,wooden=False):
    box('packing case',(0,0,h*.5),(w,d,h),'oak' if wooden else 'ply',.055)
    if wooden:
        for y in [-d*.5,d*.5]:
            for z in [.12*h,.5*h,.87*h]:
                box('slatted crate',(0,y,z),(w+.025,.05,.16*h),'wood',.025)
            box('shipping rail',(0,y,h*.53),(.10,.07,h*.91),'oak',.015,(0,RAD(28),0))
    else:
        if LIVE_GEOMETRY:
            box('right carton flap',(w*.25,0,h+.010),(w*.49,d*.97,.018),'ply',.009)
        box('lid join',(0,0,h+.002),(w*.02,d*.97,.008),'wood',.002)
        for x in [-w*.29,w*.29]:
            box('right carton flap' if LIVE_GEOMETRY and x>0 else 'linen packing tape',(x,0,h+(.025 if LIVE_GEOMETRY and x>0 else .006)),(.09,d*.98,.011),'cream',.003)
            box('taped seam',(x,-d*.501,h*.84),(.09,.012,h*.3),'cream',.003)
        box('shipping ticket',(w*.08,-d*.506,h*.47),(w*.29,.018,h*.25),'white',.007)
        for i in range(5):
            box('parcel barcode',(w*(.00+i*.039),-d*.518,h*.47),(.012+i%2*.008,.009,h*.13),'ink',.002)


def furniture(kind,w,d):
    if kind in ('box','crate'):
        carton(w,d,.82 if kind=='box' else .68,kind=='crate')
    elif kind=='sofa':
        feet(w,d,.21)
        box('walnut sofa rail',(0,0,.26),(w*.93,d*.9,.15),'wood',.065)
        box('upholstered base',(0,0,.43),(w,d,.4),'teal',.13)
        box('buttoned sofa back',(0,d*.36,.85),(w*.94,d*.28,.72),'teal',.15)
        for x in [-w*.43,w*.43]:
            box('rolled arm',(x,-d*.035,.68),(w*.15,d*.92,.48),'mint',.14)
        for x in [-w*.255,0,w*.255]:
            box('individual seat pad',(x,-d*.12,.66),(w*.242,d*.62,.17),'mint',.085)
        for x in [-w*.21,w*.21]:
            box('scatter cushion',(x,d*.17,.91),(w*.30,.18,.39),'foam' if x<0 else 'canary',.08,(RAD(-13),0,0))
            cyl('upholstery button',(x,d*.21-.12,.94),.032,.012,'teal',(RAD(90),0,0))
    elif kind in ('cabinet','chiller','washer'):
        h={'cabinet':1.7,'chiller':1.5,'washer':1.12}[kind]
        case={'cabinet':'wood','chiller':'teal','washer':'ivory'}[kind]
        feet(w,d,.10);box('carcass',(0,0,h/2+.1),(w,d,h),case,.08)
        if kind=='washer':
            cyl('drum rim',(0,-d*.51,h*.47),min(w*.34,.39),.10,'metal',(RAD(90),0,0))
            cyl('drum window',(0,-d*.58,h*.47),min(w*.25,.30),.06,'navy',(RAD(90),0,0))
            box('appliance controls',(0,-d*.515,h*.90),(w*.86,.05,.16),'foam',.022)
            cyl('dial',(w*.28,-d*.55,h*.9),.061,.045,'metal',(RAD(90),0,0))
        else:
            for x in [-w*.235,w*.235]:
                box('inset door',(x,-d*.51,h*.55),(w*.42,.065,h*.73),'oak' if kind=='cabinet' else 'glass',.04)
                if kind=='cabinet':
                    box('recessed centre',(x,-d*.555,h*.55),(w*.32,.03,h*.59),'wood',.033)
                rod('brass handle',(x*.45,-d*.59,h*.46),(x*.45,-d*.59,h*.62),.026,'gold')
            box('cap moulding',(0,0,h+.12),(w*1.03,d*1.03,.11),'oak' if kind=='cabinet' else 'cream',.03)
    elif kind in ('desk','table'):
        h=.87
        for x in [-w*.41,w*.41]:
            for y in [-d*.37,d*.37]:box('table leg',(x,y,.4),(.13,.13,.8),'wood',.025)
        box('rim',(0,0,.73),(w*.92,d*.89,.15),'oak' if LIVE_GEOMETRY and kind=='table' else 'wood',.045)
        box('round edged timber top',(0,0,h),(w,d,.16),'oak',.075)
        if kind=='desk':
            box('green writing mat',(-w*.10,0,.957),(w*.48,d*.60,.023),'teal',.028)
            box('closed notebook',(-w*.18,-d*.05,.981),(w*.18,d*.39,.036),'cream',.017,(0,0,.12))
            box('bookmark',(-w*.15,-d*.045,1.002),(.023,d*.36,.012),'brick',.005,(0,0,.12))
            cyl('desk lamp base',(w*.32,d*.20,.978),.13,.055,'navy')
            rod('lamp neck',(w*.32,d*.20,1),(w*.26,d*.16,1.33),.026,'gold')
            ball('desk lamp shade',(w*.24,d*.145,1.33),(.15,.12,.075),'navy')
            box('desk drawer',(w*.26,-d*.17,.59),(w*.30,d*.61,.24),'foam')
            box('drawer pull',(w*.26,-d*.49,.6),(.18,.05,.04),'wood',.015)
    elif kind=='bed':
        feet(w,d,.19);box('bed frame',(0,0,.31),(w,d,.24),'wood',.07)
        box('mattress',(0,0,.49),(w*.97,d*.96,.27),'cream',.12)
        box('woven cover',(0,-d*.14,.635),(w*.98,d*.62,.12),'blue',.065)
        for y in [-d*.25,-d*.18,-d*.11]:
            box('duvet stripe',(0,y,.697),(w*.93,.046,.012),'foam',.003)
        box('bedhead',(0,d*.465,.61),(w,.15,.88),'oak',.06)
        for x in [-w*.22,w*.22]: box('pillow',(x,d*.29,.65),(w*.40,d*.24,.18),'white',.08)
    elif kind=='chair':
        cyl('rolling column',(0,0,.38),.1,.53,'metal')
        for i in range(5):
            a=i*TAU/5;p=(w*.37*math.cos(a),d*.37*math.sin(a),.12)
            rod('swivel base',(0,0,.18),p,.045,'metal');ball('castor',p,(.09,.09,.08),'rubber')
        box('seat',(0,0,.63),(w*.84,d*.78,.17),'orange',.08)
        box('seat back',(0,d*.33,.92),(w*.78,.16,.58),'orange',.08,(RAD(-6),0,0))
    elif kind=='trolley':
        box('steel deck',(0,0,.22),(w,d,.16),'teal',.06)
        for x in [-w*.35,w*.35]:
            for y in [-d*.35,d*.35]:ball('castor',(x,y,.105),(.105,.105,.105),'rubber')
            rod('upright handle',(x,d*.37,.27),(x,d*.37,.96),.041,'metal')
        rod('rubber handle',(-w*.35,d*.37,.96),(w*.35,d*.37,.96),.062,'rubber')
    elif kind=='fan':
        cyl('weighted foot',(0,0,.065),w*.42,.13,'mint');cyl('telescopic post',(0,0,.6),.055,1.10,'metal')
        r=min(w*.46,.53)
        cyl('fan dome',(0,0,1.26),r,.18,'teal',(RAD(90),0,0))
        for i in range(5):
            a=i*TAU/5
            ball('fan blade',(math.sin(a)*r*.44,-.135,1.26+math.cos(a)*r*.44),(r*.22,.049,r*.48),'foam',(0,a,0))
        for i in range(16):
            a=i*TAU/16
            rod('wire guard',(0,-.20,1.26),(r*.94*math.sin(a),-.13,1.26+r*.94*math.cos(a)),.008,'metal')
        cyl('centre cap',(0,-.21,1.26),r*.19,.065,'gold',(RAD(90),0,0))
    elif kind=='piano':
        feet(w,d,.21);box('piano case',(0,d*.08,.82),(w,d*.74,1.34),'navy',.07)
        box('brass lid',(0,d*.09,1.51),(w*1.02,d*.77,.11),'wood',.045)
        box('key bed',(0,-d*.32,.84),(w*.98,d*.36,.19),'wood',.045)
        for i in range(23):
            x=(i-11)*w*.039
            box('ivory piano key',(x,-d*.36,.956),(w*.036,d*.25,.046),'white',.007)
            if i%7 not in (2,6):box('ebony piano key',(x+w*.019,-d*.32,.985),(w*.018,d*.17,.05),'ink',.005)
        for x in [-w*.4,w*.4]:box('piano cheek',(x,-d*.38,.48),(.11,.12,.66),'navy')
        for x in [-.09,.09]:box('brass pedal',(x,-d*.31,.19),(.07,.22,.04),'gold',.02)
    else: raise ValueError(kind)


def mover(seat,carrying=False,walking=False):
    jersey=SEATS[seat];skin=SKIN[seat];hair=HAIR[seat]
    for sign in [-1,1]:
        step = sign*.105 if walking else 0
        ball('work boot',(sign*.16,-.08+step,.10+max(0,step*.27)),(.14,.205,.10),'rubber')
        ball('trouser leg',(sign*.15,step*.5,.29),(.13,.15,.20),'navy')
    box('cargo shorts',(0,0,.435),(.53,.34,.22),'navy',.08)
    ball('uniform',(0,0,.69),(.34,.24,.33),jersey)
    box('uniform hem',(0,0,.52),(.58,.38,.08),'navy',.04)
    for sign in [-1,1]:
        rod('reflective shoulder strap',(sign*.145,-.20,.78),(sign*.18,-.18,.91),.027,'cream')
        elbow=(sign*.35,-.14 if carrying else -.025,.64)
        hand=(sign*.34,-.37 if carrying else -.095,.67 if carrying else .52)
        ball('shirt sleeve',(sign*.285,-.01,.77),(.13,.15,.15),jersey)
        rod('forearm',elbow,hand,.084,skin)
        ball('work glove',hand,(.099,.112,.099),'cream')
    ball('head',(0,-.015,1.08),(.303,.265,.287),skin)
    for side in [-1,1]:
        ball('ear',(side*.293,-.043,1.07),(.058,.062,.074),skin)
        ball('eye',(side*.106,-.257,1.08),(.025,.021,.037),'ink')
    ball('nose',(0,-.278,1.027),(.056,.058,.046),skin)
    if seat%3==0:
        for sign in [-1,1]:box('sideburn',(sign*.275,-.011,1.12),(.052,.16,.14),hair,.023)
    elif seat%3==1:
        ball('hair bun',(0,.24,1.15),(.16,.135,.14),hair)
    else:
        for sign in [-1,1]:ball('curls',(sign*.26,-.025,1.17),(.081,.12,.11),hair)
    # A TV-size overhead view reveals the crown first. Give every hat a different silhouette.
    if seat in (0,3,7):
        ball('work cap',(0,.027,1.255),(.30,.245,.125),jersey)
        ball('short visor',(0,-.173,1.223),(.235,.102,.035),jersey)
        for side in [-1,1]:
            rod('hat piping',(side*.072,-.157,1.302),(side*.067,.155,1.322),.017,'cream')
        if seat==3:ball('cap button',(0,.016,1.381),(.041,.041,.025),'gold')
        if seat==7:
            for side in [-1,1]:
                ball('small hair puff',(side*.245,.155,1.195),(.11,.12,.12),hair)
    elif seat in (1,5):
        ball('cropped curls',(0,.057,1.25),(.294,.224,.129),hair)
        for side in [-1,1]:
            for j in range(3):
                ball('coiled hair',(side*(.08+j*.073),.028+j*.019,1.32-j*.027),(.1,.12,.078),hair)
        box('forehead band',(0,-.143,1.259),(.54,.105,.083),jersey,.04)
        for side in [-1,1]:
            ball('bandanna tails',(side*.08,.259,1.19),(.06,.14,.066),jersey,(.3,0,side*.35))
        if seat==5:
            for side in [-1,1]:box('spectacle rim',(side*.108,-.256,1.10),(.143,.025,.067),'navy',.026)
    elif seat==2:
        ball('sun hat brim',(0,.02,1.23),(.333,.273,.035),'gold')
        ball('straw crown',(0,.025,1.279),(.24,.20,.131),jersey)
        box('straw hat band',(0,-.166,1.282),(.33,.036,.054),'brick',.018)
    else:
        ball('knitted work hat',(0,.02,1.259),(.3,.237,.171),jersey)
        for side in [-1,1]:rod('knit rib',(side*.08,-.15,1.354),(side*.06,.12,1.379),.015,'foam')
        if seat==4:ball('knit pompom',(0,.04,1.442),(.084,.086,.076),'cream')
        if seat==6:
            box('head torch strap',(0,-.175,1.289),(.49,.105,.081),'navy',.03)
            box('head torch lens',(0,-.239,1.293),(.112,.040,.068),'cream',.022)
    box('uniform back number patch',(0,.219,.71),(.2,.022,.19),'cream',.025)
    label(str(seat+1),(0,.237,.71),.155,'ink',(RAD(90),0,RAD(180)))

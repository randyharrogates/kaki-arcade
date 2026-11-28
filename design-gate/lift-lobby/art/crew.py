"""Lift Lobby crew. Local -Y points to the load. Dimensions in metres."""
import math
from models import ball, box, rod, SEATS, SKIN, HAIR


def trunk(seat):
    skin, hair, shirt = SKIN[seat], HAIR[seat], SEATS[seat]
    box('work shorts', (0,0,.63), (.49,.34,.25), 'navy', .10)
    box('collared polo', (0,0,.91), (.57,.41,.50), shirt, .15)
    for side in (-1,1):
        x = side*.166
        box('overall braces',(x,-.201,.97),(.069,.034,.32),'navy',.016)
        box('brass buckle',(x,-.226,.95),(.079,.025,.047),'gold',.012)
    box('bib pocket',(0,-.211,.80),(.31,.035,.15),'navy',.034)
    ball('neck',(0,0,1.16),(.12,.12,.14),skin)
    ball('cheeks',(0,-.02,1.36),(.285,.252,.263),skin)
    for side in (-1,1):
        ball('ear',(side*.27,-.01,1.36),(.070,.066,.09),skin)
        ball('eye',(side*.102,-.248,1.40),(.042,.025,.054),'ink')
        ball('catchlight',(side*.102-.009,-.267,1.417),(.012,.008,.013),'white')
        ball('brow',(side*.11,-.232,1.47),(.064,.021,.020),hair)
    ball('button nose',(0,-.267,1.34),(.061,.061,.050),skin)
    ball('hair at nape',(0,.089,1.47),(.286,.200,.178),hair)
    ball('crew cap',(0,.010,1.54),(.306,.270,.150),shirt)
    box('contrast visor',(0,-.18,1.52),(.55,.29,.058),'navy',.047,(math.radians(4),0,0))
    box('embroidered parcel',(0,-.242,1.59),(.086,.020,.062),'cream',.016)
    if seat in (1,4,7):
        ball('tied hair',(0,.225,1.27),(.135,.125,.114),hair)


def boot():
    box('rubber sole',(0,-.048,.042),(.172,.297,.079),'rubber',.035)
    box('safety boot',(0,-.045,.103),(.169,.278,.13),'wood',.051)
    box('reinforced toe',(0,-.128,.099),(.170,.127,.1),'navy',.039)
    box('boot cuff',(0,.002,.161),(.155,.152,.074),'wood',.028)


def glove(side, opened=False):
    ball('canvas palm',(0,0,0),(.089,.098,.079),'cream')
    ball('thumb',(side*.065,-.015,.035),(.047,.057,.055),'gold')
    if opened:
        box('open fingers',(0,-.074,.016),(.15,.126,.069),'cream',.033)
    else:
        box('folded fingers',(0,-.057,-.022),(.148,.082,.072),'oak',.034)


def make_mover(seat, pose='idle'):
    import models
    trunk(seat)
    carrying = pose in ('carry','carryWalk')
    walking = pose in ('walk','carryWalk')
    for side in (-1,1):
        stride = side*.13 if walking else 0
        foot = (side*.143,stride,0)
        knee = (side*.15,stride*.55-.04,.37)
        rod('trouser leg',(side*.144,0,.64),knee,.087,'navy')
        rod('work sock',knee,(foot[0],foot[1],.14),.072,'dark')
        base=set(models.TARGET.objects);boot()
        for obj in set(models.TARGET.objects)-base:
            obj.location.x+=foot[0];obj.location.y+=foot[1]
        shoulder=(side*.245,0,1.047)
        elbow=(side*.34,-.16 if carrying else .012,.86)
        hand=(side*.24,-.49,.78) if carrying else (side*.31,stride*.7-.06,.68)
        rod('sleeve',shoulder,elbow,.104,SEATS[seat])
        rod('forearm',elbow,hand,.069,SKIN[seat])
        base=set(models.TARGET.objects);glove(side,not carrying)
        for obj in set(models.TARGET.objects)-base:
            for i in range(3): obj.location[i]+=hand[i]

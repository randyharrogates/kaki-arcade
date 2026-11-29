"""Shift House crew. Local -Y points to the load. Dimensions in metres."""
from animals import trunk, FUR, JACKET
from models import ball, box, rod


def boot():
    box('rubber sole',(0,-.048,.042),(.172,.297,.079),'rubber',.035)
    box('safety boot',(0,-.045,.103),(.169,.278,.13),'wood',.051)
    box('reinforced toe',(0,-.128,.099),(.170,.127,.1),'navy',.039)
    box('welt stripe',(0,-.047,.067),(.175,.284,.025),'oak',.012)
    for y,z in ((-.091,.160),(-.048,.169)):
        box('boot lace',(0,y,z),(.100,.018,.015),'cream',.006)
    box('heel pull',(0,.073,.172),(.064,.024,.062),'orange',.009)
    box('boot cuff',(0,.002,.161),(.155,.152,.074),'wood',.028)


def glove(side, opened=False):
    ball('canvas palm',(0,0,0),(.089,.098,.079),'cream')
    ball('thumb',(side*.065,-.015,.035),(.047,.057,.055),'gold')
    box('knuckle guard',(0,-.009,.067),(.130,.050,.036),'oak',.014)
    box('bound wrist',(0,.060,.011),(.148,.067,.121),'navy',.025)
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
        rod('sleeve',shoulder,elbow,.104,JACKET[seat])
        rod('forearm',elbow,hand,.069,FUR[seat])
        base=set(models.TARGET.objects);glove(side,not carrying)
        for obj in set(models.TARGET.objects)-base:
            for i in range(3): obj.location[i]+=hand[i]

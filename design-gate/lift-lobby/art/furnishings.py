"""Loadable furniture details, plus the five physical leaves of the folding stall."""
import math
from models import box, ball, cyl, rod, furniture as shell, RAD
from venues import block, dot, disc, place_setting


def cargo(kind,w,d):
    shell(kind,w,d)
    if kind=='sofa':
        for side in [-1,1]:
            box('upholstery seam',(side*w*.43,-d*.038,.90),(w*.105,d*.76,.045),'A4C9A9',.021)
        for x in [-w*.253,0,w*.253]:
            box('seat piping',(x,-d*.405,.69),(w*.211,.025,.024),'BAD5B6',.01)
        for x in [-w*.27,w*.27]:
            for j in range(3):
                box('pillow jacquard',(x-.12+j*.11,d*.17-.16,.91),(.044,.035,.18),'D2CAA1',.009,(0,RAD(20),0))
    elif kind=='table':
        box('banquet linen runner',(0,0,.966),(w*.29,d*.98,.019),'D59883',.01)
        for side in [-1,1]:
            place_setting(side*w*.29,0,.967)
    elif kind=='cabinet':
        for side in [-1,1]:
            xx=side*w*.237
            box('cabinet glazed panel',(xx,-d*.583,1.15),(w*.32,.035,.78),'557D78',.02)
            for j in range(2):
                z=.95+j*.31
                box('cabinet shelf',(xx,-d*.61,z),(w*.30,.028,.038),'D0A476',.008)
                for k in range(3):
                    box('leather binding',(xx+(k-1)*w*.068,-d*.608,z+.11),(.11,.027,.18),['C99571','A7B99A','D5BD7D'][k],.006)
    elif kind=='crate':
        box('dark crate opening',(0,0,.685),(w*.86,d*.74,.025),'8B7051',.012)
        for i in range(3):
            for j in range(2):
                dot('mandarin',w*(i-1)*.26,d*(j-.5)*.32,.742,.147,.143,.117,'DE9555' if (i+j)%2 else 'D7AB56')
    elif kind=='washer':
        box('appliance top inset',(0,0,1.235),(w*.84,d*.82,.026),'D5D9C6',.035)
        for j in range(4):
            box('wash program marking',(-.32+j*.105,-d*.552,1.03),(.066,.027,.031),'45646A',.006)
    elif kind=='chiller':
        for k in range(6):
            box('evaporator grille',(-w*.27+k*w*.107,0,1.685),(w*.056,d*.60,.023),'ACC8B9',.008)
        for side in [-1,1]:
            for z in [.48,.85,1.22]:
                box('chiller shelf',(side*w*.235,-d*.56,z),(w*.30,.035,.027),'D5DCCA',.007)
    elif kind=='trolley':
        for j in range(4):
            box('deck grip texture',(0,d*(j-1.5)*.19,.309),(w*.89,.038,.017),'A6B9A3',.006)
    elif kind=='box':
        box('top delivery label',(w*.19,-d*.18,.845),(w*.27,d*.27,.017),'FAE5B6',.01)
        for j in range(3):
            box('label ruled line',(w*.185,-d*(.11+j*.061),.858),(w*(.19-j*.025),.013,.006),'8A795F',.003)


def folding_stall(w,d,phase):
    """A bi-fold counter stays attached at the north jamb; two leaves meet and stand together."""
    angle=RAD([0,21,43,66,86][phase])
    length=(d-.28)*.5
    pivot=d*.5-.17
    z=.90
    box('fixed stall pedestal',(0,pivot,.41),(w*.89,.29,.82),'387D77',.055)
    box('fixed brass hinge',(0,pivot,z),(w+.08,.16,.11),'D2AA6D',.035)
    for j in [0,1]:
        # Motion is a concertina. The second leaf rises until it folds back down the first.
        direction=1 if j==0 else -1
        cy=pivot-length*math.cos(angle)*(j+.5)
        cz=z+length*math.sin(angle)*.5
        rot=(-direction*angle,0,0)
        box('hinged market worktop',(0,cy,cz),(w,length,.11),'D5A56D' if j==0 else 'C18B57',.042,rot)
        for side in [-1,1]:
            box('painted apron',(side*w*.48,cy,cz-.042),(w*.065,length*.98,.18),'529C88',.024,rot)
    leg_y=pivot-2*length*math.cos(angle)
    for side in [-1,1]:
        rod('spring leg',(side*w*.32,leg_y,.06),(side*w*.32,leg_y,z-.06),.039,'4D7C74')

def caster_fork():
    """Swivel pin at local origin; the axle trails the pin along local X."""
    cyl('swivel collar',(0,0,.118),.057,.045,'gold')
    for side in (-1,1):
        rod('stamped steel fork',(0,side*.044,.125),(-.038,side*.053,0),.023,'metal')


def caster_wheel():
    cyl('rubber tread',(0,0,0),.091,.080,'rubber',(RAD(90),0,0))
    for side in (-1,1):
        cyl('pressed hub',(0,side*.042,0),.062,.012,'metal',(RAD(90),0,0))
        box('rim index',(.022,side*.051,.017),(.061,.012,.020),'cream',.007)

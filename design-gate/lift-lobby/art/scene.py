"""Reusable Blender fixtures shared by the eight authored venues."""
import math
from models import box, ball, cyl, rod, RAD, TAU


def shrub(x,y,z,size=1,tree=False):
    if tree:
        cyl('rain tree bark',(x,y,z+.75*size),.13*size,1.5*size,'wood')
        for dx,dy,dz,r,tint in [(-.32,0,1.45,.58,'herb'),(.32,0,1.56,.67,'leaf'),(-.03,.1,1.9,.61,'leaf')]:
            ball('pruned crown',(x+dx*size,y+dy*size,z+dz*size),(r*size,r*.9*size,r*size),tint)
    else:
        for a in range(8):
            angle=a*TAU/8
            ball('broad leaf',(x+math.cos(angle)*.24*size,y+math.sin(angle)*.24*size,z+.25*size),
                 (.12*size,.12*size,.42*size),'leaf' if a%3 else 'herb',(math.sin(angle)*.68,math.cos(angle)*.68,0))
        ball('new leaf',(x,y,z+.3*size),(.10*size,.11*size,.43*size),'leaf')


def pot(x,y,size=.7,base=0):
    cyl('terracotta planter',(x,y,base+.23*size),.28*size,.46*size,'brick')
    cyl('planter lip',(x,y,base+.45*size),.32*size,.095*size,'orange')
    shrub(x,y,base+.48*size,size)


def pane(x,y,z,w,h,trim='ivory'):
    box('window recess',(x,y,z),(w,.13,h),'navy',.022)
    box('cool glazing',(x,y-.083,z),(w-.13,.04,h-.12),'glass',.014)
    for uz in [-.5,0,.5]:
        box('window rail',(x,y-.115,z+h*uz),(w+.08,.075,.055 if uz==0 else .095),trim,.012)
    for ux in [-.5,0,.5]:
        box('mullion',(x+w*ux,y-.115,z),(.055 if ux==0 else .09,.075,h),trim,.012)
    box('window sill',(x,y-.14,z-h/2-.06),(w+.24,.31,.1),'cream',.025)


def kitchen(x,y,w,d):
    top=.99
    box('bank of fitted cabinets',(x,y,.48),(w,d,.96),'teal',.045)
    for i in range(max(2,round(w/.85))):
        count=max(2,round(w/.85));xx=x-w/2+w*(i+.5)/count
        box('cabinet panel',(xx,y-d*.50-.02,.48),(w/count-.045,.065,.77),'mint',.03)
        box('brass pull',(xx,y-d*.50-.067,.77),(.18,.043,.032),'gold',.009)
    box('counter slab',(x,y,top),(w+.05,d+.06,.105),'cream',.048)
    if w>2:
        sx=x-w*.19
        box('sink flange',(sx,y,top+.06),(.62,d*.72,.038),'metal',.06)
        box('sink well',(sx,y-.018,top+.085),(.48,d*.49,.019),'dark',.05)
        rod('tap',(sx,y+d*.30,top+.10),(sx,y+d*.30,top+.40),.026,'metal')
        rod('tap spout',(sx,y+d*.30,top+.40),(sx,y+.025,top+.40),.027,'metal')
        box('hob',(x+w*.25,y,top+.063),(.7,.58,.045),'navy',.025)
        for dx in [-.17,.17]:
            cyl('burner',(x+w*.25+dx,y,top+.093),.115,.021,'metal')
        box('chopping board',(x-w*.37,y-.08,top+.065),(.34,.43,.035),'oak',.035)


def shelf(x,y,w,d):
    box('timber bookcase',(x,y,.63),(w,d,1.26),'wood',.04)
    for z in [.36,.91]:
        box('cabinet interior',(x,y-d*.51,z),(w*.88,.035,.49),'navy',.015)
        width=min(d,w)*.12
        for k in range(max(2,min(8,int(w*.48/width)))):
            xx=x-w*.39+(k+.5)*width
            box('bound files',(xx,y-d*.53,z-.04),(width*.85,.12,.33+(k%3)*.05),['foam','gold','blush','teal'][k%4],.01)
    pot(x,y,.65,1.26)


def tapestry(x,y,w,d,ground,border,pattern):
    box('woven carpet binding',(x,y,.025),(w,d,.038),border,.038)
    box('woven carpet field',(x,y,.049),(w-.18,d-.18,.014),ground,.035)
    for side in [-1,1]:
        for margin in [.25,.34]:
            box('woven border',(x,y+side*(d/2-margin),.061),(w-.48,.035,.009),pattern,.003)
        for row in range(11):
            yy=y+(row-5)*(d-.45)/11
            box('tassel',(x+side*(w/2+.055),yy,.025),(.15,.053,.022),border,.008)
    for row in [-1,0,1]:
        for col in [-2,-1,0,1,2]:
            xx=x+col*w*.16; yy=y+row*d*.18
            box('woven lozenge',(xx,yy,.062),(.20,.20,.009),pattern,.003,(0,0,RAD(45)))
            box('woven eye',(xx,yy,.068),(.085,.085,.007),ground,.002,(0,0,RAD(45)))


def market_counter(x,y,w,d):
    box('market trestle',(x,y,.43),(w,d,.86),'teal',.048)
    for k in range(10):
        box('striped stall apron',(x+w*(k-4.5)/10,y-d*.52,.48),(w*.097,.06,.56),'foam' if k%2 else 'teal',.014)
    box('stall counter top',(x,y,.92),(w+.045,d+.02,.16),'oak',.035)
    for k,fruit in enumerate(['tomato','canary','herb']):
        xx=x+(k-1)*w*.286
        box('market display tray',(xx,y,1.05),(w*.245,d*.79,.16),'wood',.031)
        for dx in [-.075,.075]:
            for dy in [-.14,.14]:
                ball('fresh produce',(xx+w*dx,y+dy,1.17),(.15,.13,.14),fruit)


def freight_rack(x,y,w,d):
    for xx in [-.46,.46]:
        for yy in [-.4,.4]:
            box('steel freight upright',(x+xx*w,y+yy*d,.81),(.10,.10,1.62),'navy',.016)
    for z in [.15,.84,1.55]:
        box('pallet shelf',(x,y,z),(w,d,.095),'orange',.024)
    for i in range(4):
        for n,z in enumerate([.43,1.14]):
            xx=x+(i-1.5)*w*.22
            box('stationary supply case',(xx,y,z),(w*.195,d*.7,.45),'ply' if (i+n)%2 else 'oak',.026)
            box('carton tape',(xx,y,z+.231),(w*.032,d*.68,.014),'cream',.003)
            box('case label',(xx+.05,y-d*.36,z),(.18,.012,.1),'foam',.006)

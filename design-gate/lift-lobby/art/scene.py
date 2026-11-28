"""Static architecture for the eight Lift Lobby stages, driven by their collision rectangles."""
import math
import random
import bpy
from models import box, ball, cyl, rod, label, RAD, TAU


THEMES=[
 ('HDB FLAT', 'A9CCBD','E1BB91','B9C9BB','317D78','08-12'),
 ('SHOPHOUSE', 'B87663','DEC59B','BAD2C3','467C74','02-16'),
 ('LIFT LOBBY', 'B7C9D4','BDCCCC','CCDCCD','4B7789','11-03'),
 ('PASAR MALAM', 'D49679','D8B197','CBBDAE','C06442','MRKT'),
 ('OFFICE', '87AEAC','ABB8BF','D0C2AB','4B697C','06-05'),
 ('FUNCTION HALL', 'CEABB7','DFCBAB','BCCDBB','86708A','HALL'),
 ('DEPOT', '93AEB5','BEBAB0','A5B3B2','526C79','D-07'),
 ('LAST LORRY', 'A7BA9B','D9BD9D','A9C0B5','657E68','15-08')
]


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


def kerb(x,y,w,d,material='ivory'):
    box('kerbstone',(x,y,.032),(w,d,.08),material,.024)


def floor(x0,x1,y0,y1,z,key):
    box('floor finish',((x0+x1)/2,(y0+y1)/2,z),(x1-x0,y1-y0,.08),key,.025)


def stripes(x,y,w,d,tone,axis=0):
    if axis:
        for i in range(int(d/.6)):
            box('woven rib',(x,y-d/2+.25+i*.6,.055),(w,.04,.012),tone,.003)
    else:
        for i in range(int(w/.6)):
            box('woven rib',(x-w/2+.25+i*.6,y,.055),(.035,d,.012),tone,.002)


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


def truck(r):
    x,y,w,d=r['x']+r['w']/2,-r['y']-r['h']/2,r['w'],r['h']
    # The deck lies inside the scored rectangle; the cab and wheels sit beyond its far edge.
    box('lorry chassis',(x+.25,y,.075),(w+.5,d+.12,.12),'navy',.07)
    box('yellow delivery deck',(x,y,.15),(w,d,.13),'gold',.08)
    box('painted loading deck',(x,y,.22),(w-.13,d-.14,.045),'teal',.055)
    for j in range(8):
        box('deck slat',(x,y-d*.43+j*d*.122,.25),(w*.97,.032,.022),'mint',.004)
    for s in [-1,1]:
        box('deck side rail',(x,y+s*(d*.5-.035),.32),(w,.09,.31),'foam',.027)
        for i in range(4):
            box('cargo brackets',(x-w*.42+i*w*.28,y+s*d*.502,.33),(.075,.065,.31),'teal',.018)
    # Forward cab beyond the board rather than across the marked delivery area.
    cx=x+w*.5+1.05
    box('lorry cab lower',(cx,y,.49),(2.14,d*.67,.92),'orange',.21)
    box('cab upper',(cx-.16,y,1.13),(1.55,d*.63,.95),'cream',.20)
    box('windscreen',(cx+.61,y,1.25),(.05,d*.53,.47),'glass',.018,(0,RAD(-8),0))
    box('cab roof',(cx-.39,y,1.67),(1.06,d*.64,.16),'foam',.08)
    box('raked cab windscreen',(cx+.346,y,1.59),(.51,d*.587,.065),'navy',.048,(0,RAD(14),0))
    box('windscreen glass',(cx+.346,y,1.626),(.435,d*.548,.028),'glass',.035,(0,RAD(14),0))
    for s in [-1,1]:
        box('windscreen wiper',(cx+.526,y+s*d*.128,1.594),(.027,d*.18,.02),'navy',.006,(0,0,.15))
        box('amber roof marker',(cx-.76,y+s*d*.264,1.755),(.13,.11,.069),'gold',.027)
    box('scored bonnet',(cx+.79,y,.961),(.38,d*.61,.135),'orange',.062)
    for j in range(4):
        box('bonnet vent',(cx+.73+j*.060,y+d*.15,1.031),(.024,d*.13,.012),'brick',.004)
    for s in [-1,1]:
        yy=y+s*d*.321
        box('door window',(cx-.06,yy,1.22),(1.14,.035,.51),'glass',.045)
        box('door stripe',(cx-.17,yy+s*.024,.85),(1.26,.04,.17),'teal',.03)
        box('cab handle',(cx-.49,yy+s*.049,.91),(.17,.032,.042),'navy',.012)
        for wx in [cx+.25,x-w*.22]:
            wy=y+s*(d*.33 if wx==cx+.25 else d*.49)
            cyl('lorry tyre',(wx,wy,.35),.34,.18,'rubber',(RAD(90),0,0))
            cyl('wheel hub',(wx,wy+s*.105,.35),.18,.04,'cream',(RAD(90),0,0))
        box('wing mirror',(cx+.37,yy+s*.21,1.25),(.18,.18,.29),'navy',.04)
    # Painted loading arrows point into the truck.
    for j in [-1,0,1]:
        yy=y+j*1.5
        for a in [-1,1]:
            box('deck chevron',(x-.04,yy+.12*a,.271),(.10,.37,.013),'cream',.005,(0,0,RAD(34*a)))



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


def floor_details(s):
    if s in (1,2,4,8):
        w=6 if s!=4 else 8; d=3.2
        for row in range(4):
            for column in range(int(w/.8)):
                x=.44+column*.8;y=-.42-row*.8
                box('kitchen ceramic tile',(x,y,.015),(.78,.78,.023),'D1D9BD' if (row+column)%2 else 'F2DBA7',.008)
                if s==2 or (row+column)%3==0:
                    box('enamel tile inlay',(x,y,.029),(.19,.19,.008),'8CB6AA',.005,(0,0,RAD(45)))
    if s in (1,2,6,8):
        tapestry(5.2,-5.3 if s!=2 else -8.7,5.35,3.6,
                  {1:'C97F68',2:'467D7F',6:'A77585',8:'718B7D'}[s],
                  {1:'DAA07D',2:'86B4A2',6:'D2A2AA',8:'A9BA93'}[s],'F1CE99')
    if s==3:
        for row in range(6):
            for col in range(3):
                x=1.8+col*3; y=-1.5-row*2.1
                box('lobby terrazzo star',(x,y,.02),(.42,.42,.018),'92ACA4',.015,(0,0,RAD(45)))
    if s==4:
        for x in [2.2,6.2]:
            box('stall runner',(x,-7,.02),(2.82,5.3,.025),'C08E72',.015)
            for sign in [-1,1]:
                box('canvas hem',(x+sign*1.20,-7,.041),(.060,5.12,.012),'E4B88D',.006)
    if s==5:
        for row in range(6):
            for col in range(6):
                x=.8+col*1.6;y=-.7-row*1.6
                box('carpet square',(x,y,.018),(1.57,1.57,.022),['789C9B','82A5A1','7E9E9D'][(row+col)%3],.009)
        for x in [3.3,5.3,7.3]:
            box('conference floor inlay',(x,-11.5,.023),(.06,3.8,.014),'D4C7AB',.006)
    if s==7:
        for x in [1.3,9.4]:
            box('warehouse aisle stripe',(x,-7,.023),(.10,12.5,.019),'D5B975',.005)
        for y in [-2.2,-7,-12]:
            for i in range(5):
                box('warehouse threshold',(1.55+i*.42,y,.025),(.23,.65,.017),'A7AAAA',.01,(0,0,RAD(-27)))
    # Painted paving border and planted verge distinguish the common loading apron.
    for i in range(14):
        for x in [10.65,15.65]:
            box('corridor mosaic',(x,-.5-i,.019),(.24,.24,.018),'88A79C',.005,(0,0,RAD(45)))
    for i in range(11):
        x=-1.0+i*1.60
        box('road drain',(x,-14.6,-.23),(.59,.24,.06),'5D7275',.018)
        for j in range(4):
            box('drain grille',(x-.21+j*.14,-14.6,-.194),(.042,.21,.018),'metal',.004)



def venue_backdrop(s):
    if s==3:
        for x in [2.4,5.1,7.8]:
            box('brushed lift door frame',(x,-.12,1.05),(1.97,.17,2.10),'navy',.045)
            for sign in [-1,1]:
                box('brushed lift door leaf',(x+sign*.405,-.225,1.0),(.78,.08,1.92),'metal',.018)
            box('lit floor indicator',(x,-.233,1.87),(.34,.06,.16),'navy')
            label('11',(x,-.27,1.87),.12,'canary')
    elif s==4:
        for x,accent in [(2.4,'teal'),(6.9,'tomato')]:
            for i in range(9):
                xx=x+(i-4)*.48
                col='cream' if i%2 else accent
                box('scalloped market canopy',(xx,-.27,2.12),(.48,1.68,.13),col,.025,(RAD(9),0,0))
                ball('canopy valance',(xx,-1.03,1.91),(.238,.10,.164),col)
            for dx in [-1.94,1.94]:
                rod('rear stall pole',(x+dx,-.11,0),(x+dx,-.11,2.24),.045,'teal')
    elif s==5:
        for i in range(8):
            x=.58+i*1.24
            box('office curtain glass',(x,-.09,1.05),(1.17,.13,1.96),'8DB9C5',.017)
            box('facade transom',(x,-.17,1.25),(1.18,.065,.07),'navy',.012)
            box('aluminium mullion',(x+.58,-.15,1.05),(.07,.14,1.98),'navy',.015)
            box('sky reflection',(x-.12,-.175,1.51),(.21,.015,.55),'B7D2CD',.004,(0,RAD(23),0))
    elif s==6:
        for i in range(21):
            x=.1+i*.49
            ball('gathered event drape',(x,-.095,1.19),(.30,.16,1.05),'DDB6B8' if i%2==0 else 'E8C9BC')
        for side in [-1,1]:
            rod('arch upright',(5+side*2.12,-.2,0),(5+side*2.12,-.2,1.74),.07,'gold')
        for i in range(17):
            angle=i*math.pi/16
            x=5+2.12*math.cos(angle);z=1.64+1.02*math.sin(angle)
            ball('celebration foliage',(x,-.23,z),(.25,.14,.18),'herb')
            ball('coral flower',(x+.05,-.33,z+.02),(.13,.10,.12),'blush' if i%3 else 'white')
            ball('gold flower centre',(x+.05,-.42,z+.035),(.034,.025,.032),'canary')
    elif s==7:
        for x in (2.7,6.9):
            box('warehouse shutter casing',(x,-.11,1.16),(3.87,.22,2.32),'navy',.05)
            for i in range(12):
                box('steel roller shutter slat',(x,-.248,.15+i*.172),(3.50,.08,.148),'84989B',.021)
            for side in [-1,1]:
                for k in range(6):
                    box('hazard painted jamb',(x+1.84*side,-.25,.19+k*.31),(.14,.07,.25),'canary' if k%2 else 'navy',.013)
            box('roller hood',(x,-.135,2.22),(3.93,.4,.26),'teal',.065)
    elif s==8:
        for ix in [1.65,4.75,7.85]:
            box('upper floor bamboo laundry rail',(ix,-.27,1.93),(2.35,.05,.07),'oak',.016)
            for k,col in enumerate(['blush','blue','cream']):
                xx=ix-.72+k*.7
                box('drying linen',(xx,-.25,1.62),(.55,.07,.58),col,.03)
                for edge in [-1,1]:
                    box('wooden clothespeg',(xx+edge*.17,-.31,1.90),(.039,.03,.095),'wood',.008)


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


def weathered_dock(stage):
    wet=stage['wet'];w,d=wet['w'],wet['h']
    x=wet['x']+w*.5;y=-wet['y']-d*.5
    box('rain darkened concrete',(x,y,.031),(w,d,.034),'779B9F',.015)
    for i in range(5):
        for j in range(4):
            xx=x+((i+.5)/5-.5)*w;yy=y+((j+.5)/4-.5)*d
            box('wet apron seam',(xx,yy,.053),(.017,d*.245,.006),'718E90',.003)
    for ox,oy,rx,ry in [(-.20,.17,.86,.51),(.13,-.23,1.05,.59),(.30,.27,.49,.32),(-.32,-.29,.48,.29),(-.07,-.03,.57,.26)]:
        xx=x+ox*w;yy=y+oy*d
        ball('irregular puddle',(xx,yy,.059),(rx,ry,.012),'A0BFC1')
        ball('puddled edge',(xx-rx*.49,yy+ry*.31,.063),(rx*.49,ry*.44,.011),'A0BFC1')
        for line in range(2):
            box('rainwater glint',(xx-.09+line*.10,yy+line*.16,.081),(rx*(.73-line*.25),.027,.008),'CAD7CB',.003)
    # Keep the weather canopy, bracing and freight fixtures beyond the rear collision boundary.
    for i in range(6):
        xx=1.5+i*1.44
        box('corrugated shed roof',(xx,.86,2.58),(1.44,1.34,.16),'6E8F96',.022,(RAD(7),0,0))
        for dx in [-.5,0,.5]:
            box('standing seam',(xx+dx,.86,2.68),(.05,1.34,.065),'546F77',.015,(RAD(7),0,0))
        if i%2==0:
            box('canopy steel column',(xx,.76,1.31),(.15,.15,2.62),'navy',.016)
            rod('canopy knee brace',(xx,.76,1.88),(xx+.65,.72,2.50),.054,'navy')
    for i in [0,1,2]:
        xx=10.55+i*.52
        cyl('freight drum',(xx,.95,.28),.23,.63,'orange' if i==1 else 'teal')
        for z in [.10,.45]:cyl('steel drum band',(xx,.95,z),.238,.046,'metal')


def banquet(stage):
    box('ceremonial carpet',(5.15,-6.80,.027),(2.72,13,.036),'BD8C93',.035)
    for side in [-1,1]:
        box('woven aisle border',(5.15+side*1.23,-6.8,.049),(.083,12.76,.012),'DCBC90',.006)
    # Dinner places use the closed perimeter, keeping the two moveable banquet tables obvious.
    for r in stage['walls']:
        if r.get('tag')!='planter':continue
        x=r['x']+r['w']*.5;y=-r['y']-r['h']*.5
        for dx,dy,z in [(-.21,-.18,.91),(.14,.19,1.04),(.29,-.12,.87),(0,0,1.14)]:
            rod('flower stem',(x,y,.58),(x+dx,y+dy,z),.022,'herb')
            for j in range(5):
                a=j*TAU/5
                ball('peony petal',(x+dx+.074*math.cos(a),y+dy+.074*math.sin(a),z),(.079,.07,.06),'blush' if j%3 else 'cream')
    for i in range(7):
        xx=2.6+i*.8
        box('dais gilded foot',(xx,.56,.23),(.76,.94,.45),'D2A77C',.035)
        box('dais riser trim',(xx,.56,.49),(.80,1.02,.07),'ivory',.022)


def architecture(stage):
    stageid=stage['id']; caption,wall,tile,court,trim,unit=THEMES[stageid-1]
    rng=random.Random(199+stageid)
    floor(-10,34,-27,12,-.63,'lawn')
    floor(-6,29,-16.35,3,-.31,'metal')
    floor(-.38,20.38,-14.4,.38,-.12,'ivory')
    floor(0,10.15,-14,0,-.04,tile)
    floor(10.15,16.1,-14,0,-.042,court)
    floor(16.1,24,-14.85,.7,-.045,'748588')
    # Kitchen and hallway flooring change at actual partitions, offering landmarks.
    if stageid in (1,2,6,8):
        for row in range(27):
            yy=-.24-row*.52
            for col in range(5):
                x=.45+col*2.27+(row%2)*1.04
                if x+.45>10:continue
                box('timber end joint',(x,yy,.001),(.016,.51,.007),'B18E70',.001)
            box('floorboard seam',(5.06,yy-.255,.001),(10.09,.014,.007),'BD9E7B',.001)
    else:
        for i in range(1,10):
            box('terrazzo joint',(i,-7,.002),(.017,14,.008),'97A29E',.002)
        for i in range(1,14):
            box('terrazzo joint',(5,-i,.002),(10,.017,.008),'97A29E',.002)
    for i in range(1,14):
        box('corridor paving joint',(13.1,-i,.005),(6,.022,.01),'97A29E',.002)
    for i in range(11):
        box('lorry lane dash',(22,-i*1.47,.015),(.07,.86,.025),'ivory',.008)
    floor_details(stageid)
    # Roofless block rear elevation. Exterior detail sits beyond the playable perimeter.
    box('rear plaster wall',(5,.18,1.03),(10.37,.32,2.06),wall,.045)
    box('rear wainscot',(5,-.009,.38),(10.37,.06,.69),trim,.022)
    box('rear dado rail',(5,-.055,.75),(10.37,.095,.085),'ivory',.025)
    box('rear crown',(5,.18,2.08),(10.5,.4,.12),'cream',.025)
    if stageid in (1,2,4,8):
        for x in [1.65,4.75,7.85]:pane(x,.003,1.39,2.06,.90)
    venue_backdrop(stageid)
    box('house side edging',(-.13,-7,.47),(.25,14,.94),wall,.04)
    box('side coping',(-.13,-7,.97),(.29,14.1,.09),'cream',.025)
    box('open-front sill',(5,-14.13,.09),(10.3,.26,.18),trim,.04)
    # Sign and architectural breezeblocks end the rear walkway.
    box('lift core wall',(12.82,.35,1.06),(5.35,.45,2.12),wall,.065)
    box('lobby wall cap',(12.82,.35,2.16),(5.45,.49,.12),'ivory',.03)
    box('lift jamb',(12.22,.10,.93),(1.74,.12,1.86),'navy',.035)
    for sign in [-1,1]:
        box('lift door',(12.22+sign*.36,.022,.87),(.69,.065,1.64),'metal',.035)
    box('lift number display',(12.22,.005,1.88),(.44,.065,.2),'navy',.02)
    label(unit,(12.22,-.034,1.884),.122,'cream')
    box('wayfinding sign',(14.11,.07,1.22),(1.74,.09,.60),trim,.065)
    label(caption,(14.11,.015,1.25),.18,'white')
    for i in range(4):pot(-1.32,-1.0-i*3.25,.92)
    # A landscaped HDB verge and a line of rain trees frame the loading apron.
    for idx,(x,y) in enumerate([(-2.4,2.25),(2.9,2.65),(8.05,2.93),(17.7,2.8),(-3.2,-7.9),(4.7,-17.9),(11.9,-17.85)]):
        box('grass bed',(x,y,-.23),(2.4,1.52,.42),'leaf',.17)
        shrub(x,y,-.10,.82+(idx%3)*.12,True)
    for i in range(24):
        x=rng.uniform(-2.7,20.1)
        y=rng.choice([rng.uniform(2.3,3.0),rng.uniform(-18,-17.4)])
        ball('verge blossom',(x,y,-.11),(.11,.12,.10),rng.choice(['canary','foam','blush']))
    # A low, open front edge preserves the sightline from both seats and both TVs.
    for i in range(16):
        kerb(i*1.4-.8,-15.02,1.35,.21)
    for i in range(6):
        box('street paint',(i*4.6-2,-16.15,-.27),(2.3,.11,.025),'cream',.01)
    # Static props exist only on collision rectangles.
    for i,r in enumerate(stage['walls']):
        w,d=r['w'],r['h'];x,y=r['x']+w/2,-r['y']-d/2;tag=r.get('tag','wall')
        if tag=='counter':
            (market_counter if stageid==4 else kitchen)(x,y,w,d)
            continue
        if tag=='shelf':
            (freight_rack if stageid==7 else shelf)(x,y,w,d)
            continue
        if tag=='planter':
            box('painted planter',(x,y,.26),(w,d,.52),'cream',.09)
            box('planter soil',(x,y,.53),(w*.92,d*.88,.08),'soil')
            for a in [-.25,.25]:shrub(x+a*w,y,.51,.79)
            continue
        h=.85 if tag=='glass' else 1.12 if w<d else .78
        if tag=='pillar':h=1.85
        box('grounded fixture '+tag,(x,y,h/2),(w,d,h),wall if tag!='glass' else 'glass',.045)
        box('visible skirting',(x,y,.12),(w+.02,d+.02,.22),trim,.024)
        box('painted top edge',(x,y,h+.045),(w+.04,d+.04,.09),'cream',.035)
        if max(w,d)>3:
            if w<d:
                for sign in [-1,1]:box('partition end jamb',(x,y+sign*(d*.5-.09),h*.5),(w+.06,.14,h+.04),trim,.027)
            else:
                for sign in [-1,1]:box('partition end jamb',(x+sign*(w*.5-.09),y,h*.5),(.14,d+.06,h+.04),trim,.025)
    # Show a level-specific utilitarian detail on the rear left where it cannot impede movement.
    if stageid==2:
        for i in range(11):
            box('striped shophouse awning',(.53+i*.79,.0,2.23),(.79,1.02,.10),'orange' if i%2 else 'cream',.018,(RAD(-8),0,0))
    if stageid==4:
        for i in range(11):
            x=.24+i*.9
            rod('market festoon',(x,.23,2.4),(x+.9,.23,2.38),.018,'navy')
            ball('lantern',(x+.35,.13,2.12),(.15,.15,.20),'tomato' if i%2 else 'gold')
    if stageid==6:
        for i in range(9):
            ball('fabric rosette',(.52+i*1.1,-.01,2.12),(.18,.11,.16),'blush' if i%2 else 'cream')
    if stageid in (3,8):
        for pad in stage.get('lift',{}).values():
            if not isinstance(pad,dict):continue
            xx,yy=pad['x']+pad['w']/2,-pad['y']-pad['h']/2
            box('lift landing marking',(xx,yy,.025),(pad['w'],pad['h'],.038),'metal',.055)
            for sign in [-1,1]:
                box('landing alignment bar',(xx+sign*pad['w']*.47,yy,.049),(.06,pad['h']*.93,.012),trim,.003)
    if stageid==6:banquet(stage)
    if stageid==7:
        weathered_dock(stage)
        for i in range(5):
            box('depot road hatch',(11.3+i*.54,-12,.016),(.17,2.0,.019),'canary',.006,(0,0,RAD(-23)))
    truck(stage['truck'])

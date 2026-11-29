"""Lift Lobby dioramas. World coordinates in this file match the course editor (south is +y)."""
import math
from random import Random
from models import ball, box, cyl, rod, label, RAD, TAU
from scene import kitchen, shelf, pot, pane, tapestry, market_counter, freight_rack


def block(name, x, y, z, w, d, h, color, bevel=.035, turn=0):
    return box(name,(x,-y,z),(w,d,h),color,bevel,(0,0,-turn))


def dot(name,x,y,z,w,d,h,color):
    return ball(name,(x,-y,z),(w,d,h),color)


def disc(name,x,y,z,r,h,color):
    return cyl(name,(x,-y,z),r,h,color)


def stick(name,a,b,r,col):
    return rod(name,(a[0],-a[1],a[2]),(b[0],-b[1],b[2]),r,col)


def slab(name,x,y,w,d,color,z=.015,h=.035):
    return block(name,x+w/2,y+d/2,z,w,d,h,color,.012)


def line(x,y,w,d,color,z=.052):
    block('inlaid line',x,y,z,w,d,.012,color,.004)


def words(text,x,y,z,size,color):
    label(text,(x,-y,z),size,color)


def floor_text(text,x,y,size,color):
    label(text,(x,-y,.076),size,color,(0,0,0))


def planks(x,y,w,d,col,grain):
    slab('parquet',x,y,w,d,col)
    for row in range(int(d/.39)):
        yy=y+(row+1)*.39
        line(x+w/2,yy,w,.014,grain)
        for j in range(1,int(w/1.75)+1):
            xx=x+j*1.75-(row%3)*.47
            if x<xx<x+w:line(xx,yy-.19,.016,.37,grain)


def tiles(x,y,w,d,pal,size=.8,ornament=False):
    slab('tile grout',x,y,w,d,pal[-1])
    for i in range(math.ceil(w/size)):
        for j in range(math.ceil(d/size)):
            a=min(size,w-i*size);b=min(size,d-j*size)
            xx=x+i*size+a/2;yy=y+j*size+b/2
            block('kiln tile',xx,yy,.036,a-.016,b-.016,.026,pal[(i+j)%2],.006)
            if ornament and a>.38 and b>.38:
                block('stencilled tile flower',xx,yy,.055,size*.235,size*.235,.008,pal[2],.004,RAD(45))
                dot('ceramic dot',xx,yy,.060,.045,.045,.01,pal[0])


def wall(name,x,y,w,d,h,color,skirting,cap='cream'):
    block(name,x,y,h/2,w,d,h,color,.034)
    block('baseboard',x,y,.104,w+.034,d+.034,.20,skirting,.019)
    block('cutaway coping',x,y,h+.05,w+.064,d+.064,.10,cap,.027)


def print_frame(x,y,z,w,h,pal):
    block('gallery frame',x,y,z,w,.07,h,'wood')
    block('framed art ground',x,y+.042,z,w-.09,.04,h-.09,pal[0],.008)
    dot('sun print',x+w*.15,y+.076,z+h*.17,w*.13,.018,h*.15,pal[1])
    for i in range(3):
        dot('abstract botanical print',x+(i-1)*w*.19,y+.071,z-h*(.12+i*.025),w*.15,.016,h*(.17-i*.023),pal[2])


def curtains(x,y,z,w,h,col):
    for s in [-1,1]:
        for i in range(3):
            dot('linen fold',x+s*(w*.45-i*.10),y+.10,z,.094,.085,h*.54,col)
        block('fabric tie',x+s*(w*.45-.11),y+.17,z-.12,.34,.05,.08,'gold')
    stick('curtain pole',(x-w*.55,y+.16,z+h*.56),(x+w*.55,y+.16,z+h*.56),.036,'wood')


def garden_tree(x,y,scale,pal,seed):
    rng=Random(seed)
    ground=-.413
    dot('shaded turf',x,y,ground,.72*scale,.58*scale,.018,'719354')
    for i in range(11):
        a=i*TAU/11+rng.random()*.16;rr=scale*(.37+rng.random()*.34)
        xx=x+math.cos(a)*rr;yy=y+math.sin(a)*rr
        dot('shade plants',xx,yy,ground+.055,.10*scale,.085*scale,.083*scale,
            ['6C9150','85A85D','A3B86C'][i%3])
    stick('trunk',(x,y,ground),(x+.025,y,1.64*scale),.13*scale,'836447')
    for j in range(5):
        a=j*TAU/5+.34
        xx=x+math.cos(a)*.56*scale;yy=y+math.sin(a)*.46*scale
        z=(1.33+rng.random()*.40)*scale
        stick('tree fork',(x,y,.65*scale),(xx,yy,z),.066*scale,'816246')
        dot('leaf crown',xx,yy,z,.70*scale,.59*scale,.72*scale,pal[j%len(pal)])
    dot('high crown',x,y,1.99*scale,.69*scale,.65*scale,.67*scale,pal[0])


def planting(x,y,w,d,pal,seed):
    rng=Random(seed)
    block('raised kerb garden',x,y,.15,w,d,.34,'EAD9AC',.12)
    block('mulch',x,y,.316,w-.12,d-.12,.074,'6E7850',.10)
    count=max(3,int(w*d*2.8))
    for j in range(count):
        xx=x+rng.uniform(-.38,.38)*w; yy=y+rng.uniform(-.37,.37)*d
        size=rng.uniform(.13,.31)
        dot('groundcover',xx,yy,.35+size*.5,size,size*.73,size*.68,pal[j%len(pal)])
        if j%3==1:dot('tiny bloom',xx,yy,.42+size,.084,.070,.055,'FFD49C')


def backdrop(x,y,w,h,base,accent,rows=2):
    """Occupied city frontage beyond the playable edge, with deep balconies and tile eaves."""
    block('rear urban building',x,y,h*.5,w,2.6,h,base,.08)
    for row in range(rows):
        z=(row+.5)*h/rows+.16
        for j in range(max(2,int(w/1.55))):
            xx=x-w/2+.77+j*1.54
            pane(xx,-y-1.335,z,1.0,.72,accent)
            block('projected lintel',xx,y+1.42,z+.45,1.24,.44,.11,accent)
    for j in range(rows):
        z=(j+1)*h/rows-.05
        block('building band',x,y,z,w+.25,2.8,.17,accent)
    block('roof parapet',x,y,h+.16,w+.32,2.93,.24,accent,.064)


def chair(x,y,turn,color):
    block('upholstered dining seat',x,y,.38,.47,.48,.13,color,.07,turn)
    ax=math.sin(turn); ay=-math.cos(turn)
    block('chair back',x+ax*.22,y+ay*.22,.65,.45,.09,.55,color,.05,turn)
    for dx in [-.17,.17]:
        for dy in [-.16,.16]:
            xx=x+math.cos(turn)*dx-math.sin(turn)*dy
            yy=y+math.sin(turn)*dx+math.cos(turn)*dy
            block('chair leg',xx,yy,.18,.055,.055,.36,'wood',.012)


def place_setting(x,y,z):
    disc('ceramic plate',x,y,z,.171,.031,'ivory')
    disc('plate well',x,y,z+.017,.126,.009,'foam')
    block('folded napkin',x,y,z+.032,.18,.10,.023,'blush',.008,.3)
    block('table fork',x-.21,y,z+.010,.027,.22,.024,'metal',.004)
    disc('goblet stem',x+.12,y-.21,z+.044,.022,.072,'metal')
    dot('goblet',x+.12,y-.21,z+.105,.050,.048,.061,'glass')


def garland(x,y,z,w,colors):
    for j in range(9):
        t=j/8
        a=(x+w*(t-.5),y,z-.35*math.sin(t*math.pi))
        b=(x+w*(t+1/8-.5),y,z-.35*math.sin((t+1/8)*math.pi))
        if j<8:stick('festival cable',a,b,.014,'navy')
        dot('festival bulb',a[0],y,a[2]-.12,.087,.087,.12,colors[j%len(colors)])


PALETTES = {
    9:('9CC9BA','B55B40','C3A385','439C91'), 10:('F4DBAF','7DA79A','A2BE81','AD8470'),
    1:('F7B88D','D57962','A8BF77','5B9E98'), 2:('FFD69D','218D8C','BA9473','D47856'),
    3:('C2DCB9','477B83','8BACA4','427888'), 4:('F2B56F','A85E41','CA9B71','A95040'),
    5:('A3D3CA','337D8C','A6BFB4','416F83'), 6:('F6C6AE','B97787','8FA885','AD747B'),
    7:('A5C1C0','375A70','79908D','41586A'), 8:('F3B475','B75F58','B5AA83','56857F'),
}


def rooms(s):
    base,accent,land,court=PALETTES[s]
    # Every venue has different flooring, wall footprint and street frontage.
    slab('site foundation',-.1,-.1,16.0,14.2,'CABAA3',-.060,.11)
    if s==1:
        planks(0,0,10.12,14,'E1A171','BC8059')
        tiles(0,0,5.5,3.35,('EBDFAF','AADED3','68A39D','AFB4A4'),.71,True)
        tiles(0,9.68,3.2,4.32,('A6C3A4','BDD2AC','86AA94','8BBAA4'),.76)
        tapestry(6.05,-5.08,5.25,3.75,'C86D59','E09B70','F2BC8A')
        tiles(10.28,0,5.62,14,('D9D4AE','D6D4AF','D7B186','A3B09C'),1.12)
    elif s==2:
        tiles(0,0,10.05,5.38,('F4DAA6','F9DEAE','4D9691','A68865'),.62,True)
        planks(0,5.38,10.05,8.62,'C99165','946A51')
        tiles(10.05,0,5.85,14,('C59376','DCA789','8E675A','997365'),.72)
        tapestry(6.3,-8.6,4.88,3.13,'4D9D96','ADD1AE','F1D395')
    elif s==3:
        tiles(0,0,10.1,14,('E7D2A4','DECAA0','BA8D6E','AA9D86'),.83)
        tiles(10.1,0,5.8,14,('91BFC0','A1CBC4','91ADAF','689795'),.91)
        for y in (2,8.5,12.9):line(5.05,y,9.96,.09,'C29E77')
    elif s==4:
        tiles(0,0,15.9,14,('D9AC82','D1A57D','A38168','B49071'),1.18)
        for r in (3.5,7.0,12.12):line(7.7,r,15.48,.07,'EACC88')
        for x in (0.58,9.25):line(x,7.0,.10,13.56,'E8C689')
    elif s==5:
        tiles(0,0,11.3,5.36,('6BA5AA','76B4B0','517A84','577F8B'),.94)
        tiles(0,5.36,11.3,8.64,('70939E','688B97','547884','527783'),.91)
        tiles(11.3,0,4.6,14,('DDD9BB','CBCAB1','B6BFAA','B2BAA9'),1.05)
    elif s==6:
        planks(0,0,11,14,'DAB889','BC9877')
        slab('ballroom floor',.14,.2,10.55,13.6,'E4CBA4',.029)
        tiles(10.95,0,4.95,14,('B4C697','C0CD9D','9EA985','9CAD89'),1.06)
        slab('celebration aisle',3.89,.0,2.84,13.9,'C47785',.056)
        for x in [4.06,6.55]:line(x,7,.060,13.84,'F0D6A1',.080)
    elif s==7:
        tiles(0,0,10.2,14,('8D9A9D','8A999B','616D72','738387'),1.56)
        slab('open freight pavement',10.2,0,5.7,14,'91A3A0')
        for x in [1.1,9.63]:line(x,7,.115,13.56,'EDBC64')
    else:
        planks(0,0,10.8,14,'A88A74','887166')
        tiles(10.8,0,5.10,14,('ADBCAF','A3B4AB','748D8F','7E9394'),1.15)
        # Rehearsal spike marks carry through to the final scenery collection floor.
        for x in (1.4,8.9):
            for y in (3.5,8.0,12.4):
                line(x,y,.45,.065,'DFBF82')
                line(x,y,.065,.45,'DFBF82')


def elevator_elevation(x,y):
    block('travertine architrave',x,y,1.20,2.57,.31,2.4,'C3B18D')
    block('lift shadow reveal',x,y+.16,1.13,2.17,.15,2.25,'344D55')
    for side in [-1,1]:
        block('ribbed elevator leaf',x+side*.46,y+.26,1.09,.88,.09,2.06,'83A8A5')
        for j in range(4):
            block('brushed metal highlight',x+side*.46+(j-1.5)*.18,y+.316,1.09,.025,.017,1.87,'94B7AF',.005)
    block('floor readout',x,y+.23,2.32,.44,.09,.22,'navy')
    words('11',x,y+.285,2.33,.15,'canary')


def shutter(x,y,w):
    block('roller shutter reveal',x,y,1.30,w,.27,2.6,'344D5C')
    for j in range(13):
        block('metal shutter slat',x,y+.16,.14+j*.184,w-.24,.09,.164,'76919A' if j%2 else '819AA2',.019)
    for s in [-1,1]:
        for k in range(7):
            block('hazard stripe',x+(w/2-.10)*s,y+.20,.21+k*.33,.14,.10,.29,'F0BD61' if k%2 else '3C525E')
    block('shutter hood',x,y,2.54,w+.17,.48,.33,'366070',.06)


def stall_canopy(x,y,w,d,color):
    for s in [-1,1]:
        block('awning post',x+s*(w/2-.11),y-d*.34,1.25,.085,.085,2.5,'456B6A')
    for i in range(8):
        xx=x-w/2+(i+.5)*w/8
        box('cotton sunshade',(xx,-y,2.35),(w/8+.012,d,.095),color if i%2 else 'FCE7B8',.018,(RAD(10),0,0))
        dot('scalloped valance',xx,y+d/2-.035,2.16,w/16+.006,.062,.15,color if i%2 else 'FCE7B8')


def floral_arch(x,y):
    for side in [-1,1]:
        stick('gilded arch leg',(x+side*2.5,y,0),(x+side*2.5,y,2.14),.085,'gold')
    for j in range(23):
        a=j*math.pi/22;xx=x+2.5*math.cos(a);z=2.06+1.08*math.sin(a)
        dot('garland leaves',xx,y,z,.23,.17,.18,'508568')
        for k in range(3):
            xx2=xx+(k-1)*.10;z2=z+.045*math.sin(j+k)
            dot('garden rose',xx2,y+.12,z2,.099,.085,.095,['F2BAAB','F3D6BC','C97678'][(j+k)%3])


def tv_unit(x,y,w,d):
    block('built-in console',x,y,.40,w,d,.78,'AD7654')
    for j in range(4):block('slatted cabinet panel',x,y-d*.38+j*d*.24,.4,w+.02,d*.20,.62,'CF9766')
    block('television',x-.03,y,1.16,.10,d*.78,.97,'233D4D')
    block('tinted screen',x+.035,y,1.16,.026,d*.73,.87,'415C6C')


def daybed(x,y,w,d):
    block('built in storage bed',x,y,.235,w,d,.47,'9A7255',.07)
    block('boxed mattress',x,y,.53,w-.06,d-.08,.22,'F6E2B6',.09)
    block('linen duvet',x,y+.22,.664,w+.035,d*.67,.14,'87AC99',.075)
    for side in [-1,1]:
        block('bolster',x+side*w*.23,y-d*.31,.70,w*.40,d*.26,.17,'F4D9A7',.082)
    for j in range(3):line(x,y+d*(.11+j*.075),w*.88,.052,'C5D2A2',.742)


def bench(x,y,w,d,col):
    block('architectural bench foot',x,y,.21,w*.88,d*.80,.42,'9F8B70')
    block('joined wood seat',x,y,.47,w,d,.15,'C39468',.05)
    for j in range(4):block('slatted seat board',x,y+(j-1.5)*d*.24,.573,w*.98,d*.20,.055,col,.017)


def eatery(x,y,w,d):
    block('banquette plinth',x,y,.20,w,d,.40,'30675E')
    block('upholstered booth seat',x,y,.49,w,d,.25,'67A787',.091)
    block('stitched booth back',x,y-d*.4,.78,w,.19,.62,'4B977F',.082)
    for i in range(6):dot('button tuft',x+(i-2.5)*w*.15,y-d*.4+.11,.83,.026,.017,.032,'B6CDA6')


def office_bank(x,y,w,d):
    block('built-in desk top',x,y,.77,w,d,.12,'CFB68E')
    for side in [-1,1]:
        block('desk pedestal',x+side*w*.36,y,.37,w*.18,d*.88,.74,'4D797A')
        xx=x+side*w*.24
        block('keyboard',xx,y+d*.16,.855,w*.20,.15,.030,'3B5862')
        block('monitor base',xx,y-d*.16,.85,.33,.20,.037,'425664')
        block('monitor post',xx,y-d*.17,1.03,.065,.065,.36,'425664')
        block('monitor',xx,y-d*.17,1.28,.67,.10,.41,'233E4B')
        block('monitor display',xx,y-d*.17+.062,1.28,.60,.01,.33,'7DACC0',.005)
    pot(x,-y,.53,.84)


def dining_table(x,y,w,d,style):
    r=min(w,d)*.49
    disc('table pedestal',x,y,.38,.18,.76,'AB9067')
    disc('table edge',x,y,.78,r,.13,'C89D73')
    disc('linen tablecloth',x,y,.83,r+.03,.09,'EED3AC' if style=='banquet' else '79A99E')
    for j in range(4):
        a=TAU*j/4
        place_setting(x+math.cos(a)*r*.64,y+math.sin(a)*r*.64,.89)
    disc('ceramic vase',x,y,1.04,.105,.31,'D7B06D')
    for i in range(5):
        a=i*TAU/5
        stick('flower stem',(x,y,1.18),(x+math.cos(a)*.14,y+math.sin(a)*.14,1.36),.014,'herb')
        dot('cut flower',x+math.cos(a)*.14,y+math.sin(a)*.14,1.36,.094,.084,.065,'D18B87' if i%2 else 'F1CAAC')


def mailboxes(x,y,w,d):
    block('mail bank',x,y,.79,w,d,1.58,'688B87')
    for j in range(2):
        for i in range(6):
            xx=x+(i-2.5)*w*.158;zz=.45+j*.63
            block('postal door',xx,y+d*.50,zz,w*.147,.06,.50,'A6BBAA')
            block('letter slot',xx,y+d*.50+.041,zz+.08,w*.094,.016,.040,'617F7B',.004)
            block('number ticket',xx+w*.032,y+d*.50+.043,zz-.089,.064,.016,.04,'F9E7CC',.005)


def obstacle(r,s):
    w,d=r['w'],r['h'];x,y=r['x']+w/2,r['y']+d/2;t=r['tag']
    base,accent,land,court=PALETTES[s]
    if t=='counter':
        if s==4:
            market_counter(x,-y,w,d)
            if y<3:stall_canopy(x,y-.12,w+.14,d+1.12,'D86546')
        else:kitchen(x,-y,w,d)
    elif t=='shelf':
        if s==7:freight_rack(x,-y,w,d)
        elif s==4:
            block('side market stall',x,y,.50,w,d,1,'427D74')
            for j in range(5):
                yy=y+(j-2)*d*.18
                block('timber fruit bin',x,yy,1.04,w*.82,d*.16,.15,'BD884E')
                for q in [-1,1]:dot('produce',x+q*w*.17,yy,1.17,.105,.12,.13,['D89851','7CB06B','DA7255'][j%3])
        else:shelf(x,-y,w,d)
    elif t=='planter':planting(x,y,w,d,('547D57','6CA575','D99882') if s==6 else ('5A8B62','7DA76B','94B17A'),s+int(x))
    elif t=='tv':tv_unit(x,y,w,d)
    elif t=='bed-nook':daybed(x,y,w,d)
    elif t=='booth':eatery(x,y,w,d)
    elif t=='banquet':dining_table(x,y,w,d,'banquet')
    elif t=='tea-table':dining_table(x,y,w,d,'tea')
    elif t=='workstation':office_bank(x,y,w,d)
    elif t=='mail':mailboxes(x,y,w,d)
    elif t=='bench':bench(x,y,w,d,'AD926F')
    elif t=='stock':freight_rack(x,-y,w,d)
    elif t=='pergola':planting(x,y,w,d,('668D73','87AA74','DCAD9B'),s)
    elif t=='stall':
        market_counter(x,-y,w,d);stall_canopy(x,y-.04,w+.14,d+.27,'448F82')
    elif t=='glass':
        high=1.27
        block('glass office wall',x,y,high/2,w,d,high,'91C0C3')
        block('frosted stripe',x,y,.75,w+.023,d+.023,.18,'C4D9CD')
        block('aluminium skirting',x,y,.11,w+.024,d+.024,.22,'47666D')
        block('glass cap',x,y,high+.035,w+.045,d+.045,.07,'48717A')
        length=max(w,d);count=max(2,math.ceil(length/1.7))
        for i in range(count):
            off=length*(i/(count-1)-.5)
            block('glass joint',x+(off if w>d else 0),y+(off if d>=w else 0),high/2,
                  .08 if w>d else w+.04,d+.04 if w>d else .08,high+.07,'50757B')
    elif t=='lift':
        wall('shaft cutaway',x,y,w,d,.83,'91A8A3','557E7F')
        for j in range(7):
            block('service shaft coping joint',x,y+(j-3)*1.90,.934,w*.95,.042,.02,'76958D')
        # On the tall solid sections a jamb frames each active pad. The action layer animates
        # the entrance on its actual floor rectangle.
        for yy in [3.66,8.18]:block('service lift portal return',x,yy,.87,w+.04,.35,1.74,'4D7379',.037)
    elif t=='pillar':
        block('column plinth',x,y,.16,w,d,.32,'6C8580')
        block('painted column',x,y,.98,w*.80,d*.80,1.64,base)
        block('stone capital',x,y,1.82,w,d,.14,'E9CC9C')
    else:
        high=1.27 if w<d else .84
        if t=='room-return':high=1.11
        wall('wall return',x,y,w,d,high,base,accent)
        length=max(w,d)
        if length>2:
            for side in [-1,1]:
                block('door jamb',x+(side*(w*.5-.06) if w>d else 0),y+(side*(d*.5-.06) if d>=w else 0),
                      high*.52,.15 if w>d else w+.075,d+.075 if w>d else .15,high+.12,accent)


def truck_geometry(r,s):
    """Open bed faces the camera. Cargo lands on the single authored deck rectangle."""
    x,y=r['x']+r['w']/2,r['y']+r['h']/2;w,d=r['w'],r['h']
    orange=['DF7146','BA694C','D58237','CF6341','C99047','C5805B','AD664F','D58140','478D8A','CA795A'][s-1]
    for side in [-1,1]:
        block('deck outline',x,y+side*(d*.5+.045),.18,w+.12,.11,.31,'314E59')
    block('undercarriage',x+.43,y,.14,w+.70,d*.86,.28,'324B55',.07)
    block('bed lip',x,y,.26,w,d,.23,'ECB45F',.08)
    block('painted loading bed',x,y,.384,w-.1,d-.10,.040,'559A91')
    for j in range(11):
        block('wood slat',x,y+(j-5)*d*.087,.412,w*.963,.036,.021,'A4C4A9',.004)
    for side in [-1,1]:
        if side>0:
            block('steel bed rail',x,y+side*d*.50,.45,w,.085,.36,'EFCF9C',.04)
        else:
            block('lowered side loading gate',x,y+side*(d*.5+.16),.124,w*.81,.32,.10,'C4C4AA',.032)
            for j in range(14):block('gate non-slip strip',x+(j-6.5)*w*.054,y+side*(d*.5+.16),.183,.042,.26,.013,'80928D',.004)
        for k in range(4):
            block('tie down bracket',x+(k-1.5)*w*.246,y+side*d*.508,.46,.075,.062,.30,'5F8983',.01)
    for k in [-1,0,1]:
        yy=y+k*d*.26
        for side in [-1,1]:
            block('painted bed chevron',x-.19,yy+side*.12,.427,.112,.37,.012,'F2DDAB',.005,RAD(35*side))
    # The open tail and graduated stripes show where the playable loading rectangle begins.
    from models import LIVE_GEOMETRY
    ramp = .82 if LIVE_GEOMETRY else .33
    block('lowered tail ramp',x-w*.5-ramp/2,y,.112,ramp,d*.89,.12,'C2C5AB',.035)
    for k in range(12):
        block('ramp grit',x-w*.5-ramp/2,y+(k-5.5)*d*.068,.184,ramp*.7,.047,.014,'718984',.004)
    cx=x+w*.5+.87;cabd=d*.65
    block('cab body',cx,y,.63,1.86,cabd,1.02,orange,.20)
    block('cab windshield frame',cx-.19,y,1.29,1.42,cabd*.97,.91,'F1C586',.16)
    block('wide tinted windshield',cx+.44,y,1.52,.37,cabd*.84,.47,'3D6978',.09)
    box('raked glass',(cx+.46,-y,1.69),(.44,cabd*.85,.046),'6896A0',.029,(0,RAD(29),0))
    block('cream roof',cx-.31,y,1.81,1.16,cabd,.135,'FFE0A4',.10)
    for sgn in [-1,1]:
        yy=y+sgn*cabd*.493
        block('door window',cx-.25,yy,1.34,.81,.046,.49,'588995',.054)
        block('door paint stripe',cx-.27,yy+sgn*.045,.90,1.12,.047,.13,'EFCB8A')
        block('door handle',cx-.53,yy+sgn*.061,1.1,.18,.035,.047,'355461')
        stick('mirror stalk',(cx+.39,yy,1.35),(cx+.47,yy+sgn*.20,1.37),.025,'334F59')
        block('rear-view mirror',cx+.48,yy+sgn*.21,1.43,.13,.10,.23,'334F59')
        block('headlight',cx+.945,y+sgn*cabd*.335,.77,.047,.41,.23,'FFF1B8',.048)
        for wx,wy in [(cx+.05,y+sgn*cabd*.49),(x-w*.22,y+sgn*d*.47)]:
            cyl('black tyre',(wx,-wy,.31),.35,.17,'354550',(RAD(90),0,0))
            cyl('wheel rim',(wx,-(wy+sgn*.092),.31),.206,.045,'BDCBC0',(RAD(90),0,0))
            cyl('hub',(wx,-(wy+sgn*.123),.31),.084,.03,'53777E',(RAD(90),0,0))
    block('grille',cx+.95,y,.65,.056,cabd*.39,.23,'3F5C63')
    for j in range(4):block('grille louvre',cx+.986,y,.575+j*.047,.026,cabd*.35,.016,'9BAE9F',.003)
    block('bumper',cx+.967,y,.38,.15,cabd*.92,.18,'E9CB9D',.045)
    block('rear cab bulkhead',x+w*.49,y,.73,.11,d*.88,.90,'DB945C',.039)


def architecture(stage):
    from districts import suburb, surroundings, decorate_wing, fitted, core_frontage
    s=stage['id']
    from neighbourhood import new_exterior, new_loading_floor, street_installation, workshop_relief
    if s > 8:
        new_exterior(stage)
        new_loading_floor(stage)
    else:
        suburb(s,stage['field'])
        surroundings(stage)
        rooms(s)
        core_frontage(stage)
        street_installation(stage)
        workshop_relief(stage)
    decorate_wing(stage)
    for r in stage['walls']:
        if r['tag'].startswith('venue-'):
            fitted(stage,r)
        else:
            obstacle(r,s)
    # Surface cues belong to gameplay areas. None of these add collision.
    if 'lift' in stage:
        for pad in stage['lift'].values():
            x,y,w,d=pad['x'],pad['y'],pad['w'],pad['h']
            slab('service lift floor',x,y,w,d,'9DAFAA',.069)
            for edge in [x+.10,x+w-.10]:line(edge,y+d/2,.085,d*.94,'557B7E',.094)
            for j in range(4):
                for edge in [y+.15,y+d-.15]:
                    line(x+w*(j+.60)/4,edge,w*.16,.072,'EAD098',.094)
    if 'wet' in stage:
        p=stage['wet'];x,y,w,d=p['x'],p['y'],p['w'],p['h']
        slab('wet roadway',x,y,w,d,'658995',.079)
        for ox,oy,rx,ry in [(0.27,.27,.80,.41),(.70,.19,.62,.31),(.61,.72,1.12,.59),(.23,.84,.52,.28)]:
            xx=x+ox*w;yy=y+oy*d
            dot('sky in puddle',xx,yy,.109,rx,ry,.016,'88ACB4')
            dot('puddle fringe',xx-rx*.43,yy+ry*.31,.107,rx*.62,ry*.52,.013,'88ACB4')
            for j in range(2):line(xx+j*.14,yy+j*.16,rx*(1-.24*j),.034,'C2D2C7',.131)
    # The scored rectangle is longer north–south. Build the lorry in its own local frame
    # so the cab sits ahead of the deck and the lowered left rail admits the ordinary route.
    import bpy, models
    r=stage['truck'];w,d=r['w'],r['h']
    outside=models.TARGET
    truck=models.collection('loading lorry')
    models.target(truck)
    truck_geometry({'x':-d/2,'y':-w/2,'w':d,'h':w},s)
    models.target(outside)
    inst=bpy.data.objects.new('parked lorry',None);outside.objects.link(inst)
    inst.instance_type='COLLECTION';inst.instance_collection=truck
    inst.location=(r['x']+w/2,-r['y']-d/2,0);inst.rotation_euler.z=RAD(90)


def dropoff():
    """Standalone receipt set. Near side is open for the crew and a clear view of the loaded bed."""
    slab('destination street',-18,-17,36,34,'80999D',-.13,.20)
    slab('destination footpath',-15,-7,30,3.7,'C7C3A4',-.03,.20)
    for j in range(-10,11):
        block('roadside kerb',j*.90,-3.26,.057,.86,.23,.17,'E5CDA3',.027)
    wall('ground floor apartment frontage',-1.0,-6.12,17.0,.32,3.45,'DCB698','6F9F96')
    for xx in (-6,-3,2.3,5.3):
        pane(xx,5.91,2.06,1.83,1.09)
        curtains(xx,-5.92,2.06,1.90,1.11,'AAC5AA')
    block('front entry frame',-.30,-5.88,1.32,1.51,.23,2.64,'796D58')
    block('painted entry door',-.30,-5.73,1.28,1.30,.12,2.46,'649088')
    block('brass mail slot',-.30,-5.652,1.34,.38,.026,.070,'D2AE70')
    block('move-in office sign',1.06,-5.87,2.09,.96,.13,.54,'427D77')
    words('128',1.06,-5.786,2.10,.25,'F2D5A8')
    for xx in (-4.1,4.6):
        planting(xx,-4.68,1.16,.73,('5A966F','ABC483','7EAB77'),int(xx*10))
    for xx in (-6.8,7.2):
        garden_tree(xx,-3.81,1.39,('3D8065','64A16D','87AD74'),int(xx))
    for x in (-9,-6,-3,0,3,6,9):line(x,3.3,1.52,.10,'EACB8C',-.014)
    truck_geometry({'x':-2.70,'y':-1.75,'w':5.40,'h':3.50},1)

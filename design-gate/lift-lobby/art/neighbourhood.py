"""Original street furniture, shopping-centre fittings and occupied flat furnishings."""
import math
from venues import block, dot, disc, stick, slab, line, words, tiles, planks
from models import cyl

IVORY='EFE2BA'
INK='385457'
JADE='55978B'
BRICK='C36C55'
WOOD='B78659'
STEEL='ACBCB5'


def wheel(x,y,z,r,col):
    cyl('painted wheel',(x,-y,z),r,.12,col,(math.pi/2,0,0))
    cyl('wheel hub',(x,-y-.08,z),r*.32,.08,IVORY,(math.pi/2,0,0))


def installation_site(stage):
    # The 4.9 x 2.1 footing and overhanging fittings all fit this larger envelope.
    half_w,half_d=2.60,1.26
    rooms=stage['rooms']
    for room in sorted(rooms,key=lambda r:(r['tag']=='core',r['y'])):
        x=room['x']+room['w']*.55
        y=room['y']-1.65
        if all(x+half_w<=r['x'] or x-half_w>=r['x']+r['w'] or
               y+half_d<=r['y'] or y-half_d>=r['y']+r['h'] for r in rooms):
            return x,y
    raise ValueError(f"No exterior site for the installation in job {stage['id']}")


def street_installation(stage):
    # Place installations immediately behind the north facade and outside the walking plane.
    s=stage['id']
    x,y=installation_site(stage)
    block('equipment footing',x,y,-.20,4.9,2.10,.27,'A5A595',.12)
    if s==1:
        # Mosaic playground dragon, including its stepped tail, spine and scalloped crest.
        for i in range(8):
            z=.36+.90*math.sin(i*math.pi/14)
            block('mosaic staircase',x-2+i*.40,y,z/2,.48,.83,z,'CC9260')
            block('tile nosing',x-2+i*.40,y,z+.025,.39,.85,.055,'E2BA71')
        dot('dragon muzzle',x+1.14,y,1.48,.63,.49,.30,'DD9B54')
        for j in (-1,0,1):dot('crest',x+.65+j*.23,y,1.83,.13,.23,.22,BRICK)
        for side in (-1,1):dot('glazed button eye',x+.99,y+side*.36,1.68,.10,.07,.10,INK)
    elif s==2:
        # Coffee delivery tricycle with pair of tin urns strapped into its box.
        for xx,yy in [(x-1.27,y),(x+.80,y-.45),(x+.80,y+.45)]:wheel(xx,yy,.42,.43,INK)
        stick('step-through frame',(x-1.23,y,.43),(x+.05,y,.74),.09,JADE)
        stick('fork',(x-1.27,y,.42),(x-1.34,y,1.24),.06,STEEL)
        block('handlebars',x-1.34,y,1.25,.13,.64,.09,INK)
        block('cargo box',x+.71,y,.87,1.45,1.15,.72,JADE)
        for xx in (-.30,.30):
            disc('tin coffee urn',x+.71+xx,y,1.48,.27,.56,STEEL)
            disc('urn lid',x+.71+xx,y,1.78,.29,.07,IVORY)
    elif s==3:
        # Postal route board with slotted departure clocks and outward-pointing mail flags.
        for side in (-1,1):block('post',x+side*1.72,y,.84,.14,.20,1.8,INK)
        block('dispatch board',x,y,1.32,3.65,.24,1.47,'548383')
        for j in range(3):
            xx=x+(j-1)*1.10
            wheel(xx,y+.14,1.49,.36,IVORY)
            stick('sweep hand',(xx,y+.26,1.49),(xx+.15,y+.26,1.62+j*.024),.028,BRICK)
            block('destination strip',xx,y+.16,.93,.78,.07,.12,WOOD)
    elif s==4:
        # Mobile ice-kacang cart with cast handwheel and striped sunshade.
        block('dessert cart',x,y,.63,2.43,1.06,.91,'69A9A3')
        for xx in (-.84,.84):wheel(x+xx,y+.53,.29,.31,INK)
        for xx in (-1,1):stick('canopy mast',(x+xx,y-.39,.9),(x+xx,y-.39,2.2),.045,STEEL)
        for j in range(7):block('canvas stripe',x+(j-3)*.39,y,2.22,.39,1.35,.15,BRICK if j%2 else IVORY)
        disc('shaver',x-.35,y,1.35,.27,.48,STEEL)
        wheel(x-.35,y+.27,1.44,.25,BRICK)
        for j,c in enumerate((BRICK,'91B264','D99E4F')):disc('syrup bottle',x+.28+j*.25,y,1.28,.09,.37,c)
    elif s==5:
        # Observatory model of a giant three-axis gimbal on the plaza.
        disc('sculpture plinth',x,y,.21,1.1,.53,'D1C6A8')
        for ring in range(3):
            for j in range(16):
                def point(k):
                    a=k*math.tau/16
                    return (x+math.cos(a)*math.cos(ring*1.04)*1.32,y+math.cos(a)*math.sin(ring*1.04)*1.0,1.69+math.sin(a)*1.16)
                stick('armillary ring',point(j),point(j+1),.063,[JADE,WOOD,'8B7897'][ring])
        dot('sun',x,y,1.68,.40,.40,.40,'D7AD60')
    elif s==6:
        # Flower cart, spoked wheels and tiered sleeves of wedding flowers.
        for xx in (-.83,.83):wheel(x+xx,y+.43,.38,.39,'A48770')
        block('florist cart',x,y,.76,2.73,1.02,.63,'C98191')
        for j in range(6):
            xx=x+(j-2.5)*.40; disc('florist bucket',xx,y,1.22,.19,.34,JADE)
            for k in (-1,0,1):
                tip=(xx+k*.13,y-.06*k,1.70+(j+k)%3*.09)
                stick('cut flower',(xx,y,1.33),tip,.022,'698A65')
                dot('hydrangea',*tip,.17,.15,.15,[IVORY,'C999AA','CD817C'][j%3])
    elif s==7:
        # Counterbalanced forklift with lifting carriage and a pair of steel tines.
        for xx in (-.64,.64):
            for yy in (-.43,.43):wheel(x+xx,y+yy,.30,.31,INK)
        block('counterweight',x-.57,y,.67,1.14,.94,.78,'DDA64F')
        block('drivers seat',x+.17,y,.77,.58,.64,.19,INK)
        for yy in (-.37,.37):
            block('overhead guard',x-.40,y+yy,1.24,.10,.09,1.10,INK)
            block('mast',x+.86,y+yy,1.02,.14,.12,1.98,INK)
            block('fork',x+1.41,y+yy,.19,1.07,.12,.09,STEEL)
        block('cab roof',x-.04,y,1.80,1.23,.98,.13,'DDA64F')
    else:
        # A pair of barrel drums and crossed sticks on the opera company's yard stand.
        for j in (-1,1):
            xx=x+j*.85
            for foot in (-.37,.37):block('trestle',xx+foot,y,.29,.12,.90,.59,INK)
            disc('painted drum shell',xx,y,.93,.61,.74,BRICK)
            for z in (.60,1.25):disc('brass hoop',xx,y,z,.64,.10,'C9A05B')
            disc('drum skin',xx,y,1.32,.58,.048,IVORY)
            stick('mallet',(xx-.35,y-.27,1.35),(xx+.36,y+.23,1.40),.043,WOOD)
            stick('mallet',(xx+.35,y-.27,1.35),(xx-.36,y+.23,1.42),.043,WOOD)


def new_loading_floor(stage):
    if stage['id']==9:
        tiles(0,0,15.9,14,('C4CEC1','B9C7B9','6E9F94','9AAEA3'),1.40)
        for y in (3,10):line(7.96,y,15.7,.12,'D29A62')
    else:
        tiles(0,0,15.9,14,('DBD1AC','D7C9A6','C08B75','AA9B87'),1.05)
        for x in (1,8,14):line(x,7,.085,13.8,'AE8A71')
    slab('lorry apron',15.9,0,4.1,14,'84948F',-.04,.06)


def new_exterior(stage):
    from districts import street_tree
    field=stage['field'];x,y,w,h=(field[k] for k in ('x','y','w','h'))
    mall=stage['id']==9
    slab('street foundation',-62,-62,124,124,'A0AAA3' if mall else '95AE83',-.55,.35)
    if mall:
        slab('tiled mall arcade',x-4,y-4,w+8,3.7,'CFBCA3',-.23,.2)
        for j in range(math.ceil(w/4)):
            xx=x+2+j*4
            block('shop facade glazing',xx,y-3.68,1.17,3.85,.20,2.75,'779F9F')
            block('fascia',xx,y-3.47,2.37,3.94,.52,.48,[JADE,BRICK,'CB9E62'][j%3])
            for side in (-1,1):block('storefront mullion',xx+side*1.71,y-3.51,1.10,.13,.20,2.40,IVORY)
            disc('cafe emblem',xx,y-3.35,2.65,.19,.18,'E8C57D')
        slab('taxi layby',x-3,y+h+.3,w+8,4.4,'697A80',-.23,.12)
        for j in range(6):line(x+j*4.2,y+h+3.2,2.2,.12,'F0CA86',-.15)
    else:
        slab('sheltered footpath',x-2,y-3.7,w+5,2.9,'C8BD9E',-.22,.15)
        for j in range(math.ceil(w/5)):
            xx=x+j*5.12
            block('opposite block',xx,y-5.8,1.50,4.94,2.39,3.6,'D5C5A6')
            for level in range(2):
                z=.83+level*1.48
                for k in (-1,0,1):
                    block('window reveal',xx+k*1.36,y-4.58,z,1.13,.11,.85,'768E89')
                    block('sliding window',xx+k*1.36-.22,y-4.49,z,.52,.09,.69,'ACC3B7')
                block('galley sill',xx,y-4.51,z-.48,4.9,.57,.17,BRICK)
        for j in range(math.ceil(w/4.5)):street_tree(x+2+j*4.5,y+h+2,1.24+(j%2)*.15)
    for r in stage['rooms']:
        if r['tag']=='core':continue
        # External paving terrace slabs share the exact room boundaries.
        slab('structure plinth',r['x']-.11,r['y']-.11,r['w']+.22,r['h']+.22,'A79B8C',-.20,.24)


def elevation(stage,x,y,w,h,room):
    # Relief lies against the collidable back wall and uses its actual door cutaways.
    count=max(1,int(w/2.9))
    for j in range(count):
        xx=x+w*((j+.5)/count-.5)
        span=min(2.35,w/count-.24)
        if stage==9:
            dark='476E69' if 'kitchen' in room or 'drinks' in room else 'AF795F'
            block('stall sign surround',xx,y+.035,h*.68,span,.095,h*.37,dark)
            if room in ('noodle kitchen','drinks kiosk'):
                for k in range(3):
                    dot('illustrated menu bowl',xx+(k-1)*span*.31,y+.10,h*.69,.14,.032,.095,['EABD78','DA8C68','9EBA85'][k])
                    block('menu caption',xx+(k-1)*span*.31,y+.10,h*.55,.25,.044,.037,IVORY)
            else:
                for k in (-1,0,1):block('ribbed timber facing',xx+k*span*.33,y+.11,h*.68,.065,.05,h*.29,IVORY)
        elif room in ('service yard','common corridor','family kitchen'):
            block('ventilation inset',xx,y+.025,h*.68,span,.09,h*.38,'76938B')
            for k in range(4):block('breeze-block upright',xx+(k-1.5)*span*.24,y+.09,h*.68,.08,.07,h*.40,IVORY)
            block('breeze-block crossbar',xx,y+.09,h*.67,span,.07,.063,IVORY)
        else:
            block('teak photo ledge',xx,y+.08,h*.47,span*.88,.11,.08,WOOD)
            for k in (-1,0,1):
                z=h*(.65+.04*(k%2));cx=xx+k*span*.26
                block('family photo frame',cx,y+.07,z,.40,.095,.40,WOOD)
                block('matted portrait',cx,y+.13,z,.32,.045,.33,[JADE,'C69878','D5B48C'][k+1])
                dot('portrait silhouette',cx,y+.17,z+.02,.08,.018,.10,IVORY)


def cabinet(stage,i,x,y,w,d):
    mall=stage==9
    body=([STEEL,JADE,BRICK,'769C9C'][(i-2)%4] if mall else
          [WOOD,'799D93','AA8069',JADE,BRICK][(i-2)%5])
    block('cabinet plinth',x,y,.10,w*.94,d*.92,.20,INK)
    block('fitted case',x,y,.47,w,d,.66,body)
    block('laminated worktop',x,y,.805,w,d,.09,IVORY,.025)
    for j in (-1,0,1):
        xx=x+j*w*.32
        block('drawer front',xx,y+d*.50,.49,w*.30,.045,.43,body)
        block('drawer pull',xx,y+d*.53,.61,w*.14,.055,.04,INK)
    if mall and i==2:
        for j in (-1,0,1):
            xx=x+j*.67;disc('hob ring',xx,y,.87,.23,.045,INK)
            disc('noodle pot',xx,y,.96,.20,.16,STEEL)
            disc('broth',xx,y,1.044,.16,.015,'C28D58')
    elif mall and i==3:
        for j,tint in enumerate(('E0A552','CA8271','96B978')):
            xx=x+(j-1)*.67;block('juice tray',xx,y,.895,.52,.42,.09,STEEL)
            block('juice tank',xx,y,.981,.42,.32,.13,tint)
            block('dispenser spout',xx,y+.22,.91,.08,.15,.08,INK)
    elif mall and i==4:
        for j in (-1,0,1):
            xx=x+j*.68
            disc('meal plate',xx,y,.88,.24,.06,IVORY)
            dot('rice mound',xx,y,.96,.14,.14,.091,'F0DDB6')
            dot('garnish',xx+.15,y,.94,.065,.083,.046,JADE)
    elif mall:
        for j in range(4):
            block('chilled food tub',x+(j-1.5)*.53,y,.93,.44,.40,.16,'A0C2BA')
            block('dated lid',x+(j-1.5)*.53,y,1.028,.46,.42,.036,IVORY)
    elif i in (2,3):
        for j in range(4):
            xx=x+(j-1.5)*.47
            block('folded linen' if i==2 else 'picture book',xx,y,.91,.42,.41,.12,[IVORY,'97B6AF',BRICK,'D9AF72'][j],.038,j*.05)
            block('cloth border' if i==2 else 'book spine',xx-.12,y,.981,.045,.34,.02,INK)
    elif i==4:
        block('record player',x,y,.94,1.44,.60,.17,WOOD)
        disc('vinyl LP',x-.19,y,1.037,.24,.02,INK)
        stick('tonearm',(x+.45,y-.14,1.04),(x+.05,y+.14,1.045),.023,STEEL)
    elif i==5:
        for j in range(4):
            xx=x+(j-1.5)*.51
            dot('plant pot',xx,y,.92,.16,.15,.10,BRICK)
            for k in (-1,0,1):dot('succulent leaf',xx+k*.07,y,.998,.069,.10,.051,JADE)
    else:
        disc('rice cooker',x-.54,y,.93,.30,.18,IVORY);disc('enamel lid',x-.54,y,1.031,.27,.035,JADE)
        block('bread board',x+.49,y,.88,.78,.48,.05,WOOD)
        for j in range(3):dot('bread roll',x+.28+j*.22,y,.97,.12,.15,.078,'C49661')


def room_display(stage,i,x,y,w,d):
    if stage==9:
        if i==1:
            block('wash station',x,y,.44,w,d,.85,STEEL)
            for j in (-1,0,1):
                xx=x+j*w*.31;block('sink rim',xx,y,.91,.78,.77,.11,'CBD2C5')
                block('sink well',xx,y,.971,.61,.59,.025,INK)
                stick('tap',(xx,y-.27,.99),(xx,y-.04,1.05),.032,STEEL)
        elif i==2:
            block('steam table',x,y,.44,w,d,.85,BRICK)
            for j in (-1,0,1):
                xx=x+j*.86;disc('bamboo noodle basket',xx,y,.92,.34,.19,WOOD)
                disc('steamer lip',xx,y,.985,.345,.043,'B98B5D')
                for k in (-1,0,1):dot('dumpling',xx+k*.14,y,.99,.092,.11,.055,IVORY)
        elif i==3:
            block('chiller case',x,y,.44,w,d,.87,JADE)
            block('open bottle well',x,y,.87,w*.90,d*.82,.08,INK)
            for row in (-1,1):
                for j in range(9):
                    disc('chilled bottle',x+(j-4)*.28,y+row*.20,.969,.088,.16,[IVORY,BRICK,'CE9851'][j%3])
        elif i==4:
            for xx in (-w*.30,w*.30):
                block('booth pedestal',x+xx,y,.41,.25,d*.69,.82,INK)
            block('canteen table',x,y,.84,w,d*.61,.11,WOOD)
            for side in (-1,1):block('banquette seat',x,y+side*d*.43,.48,w*.91,d*.17,.16,JADE)
            for xx in (-.72,.72):disc('meal tray plate',x+xx,y,.93,.23,.065,IVORY)
        else:
            block('insulated chest',x,y,.47,w,d,.9,'8EA8AA')
            for j in (-1,1):
                block('chest lid',x+j*w*.24,y,.96,w*.47,d*.94,.13,IVORY)
                block('lock',x+j*w*.24,y+d*.40,1.036,.23,.08,.025,INK)
    elif i==1:
        block('laundry trough',x,y,.43,w*.99,d,.84,'B6B9AA')
        block('basin',x-.46,y,.86,w*.48,d*.75,.08,INK)
        for j in range(6):block('washboard rib',x+.47+j*.105,y,.92,.056,d*.78,.13,IVORY)
    elif i==2:
        block('double bed frame',x,y,.29,w,d,.49,WOOD)
        block('mattress',x,y,.59,w*.97,d*.95,.23,IVORY,.11)
        block('woven bedspread',x+.43,y,.76,w*.65,d*.97,.16,'A8B19B',.10)
        for yy in (-.26,.26):dot('bolster pillow',x-.96,y+yy,.87,.32,.26,.16,IVORY)
        for j in (-1,0,1):
            block('woven batik border',x+.26+j*.13,y,.848,.06,d*.91,.018,'DFCCA3')
        block('teak headboard',x-w*.48,y,.69,.11,d, .72,WOOD)
    elif i==3:
        block('play table',x,y,.40,w,d,.79,'8EA8A1')
        block('wooden track',x,y,.85,w*.9,d*.82,.10,WOOD)
        for j in range(5):
            xx=x+(j-2)*.49
            block('toy train carriage',xx,y,.961,.40,.25,.18,[BRICK,INK,'DCAD62',JADE,'B88688'][j])
            for side in (-1,1):wheel(xx+.09,y+side*.10,.91,.065,INK)
    elif i==4:
        block('sofa plinth',x,y,.28,w*.94,d*.91,.44,WOOD)
        block('woven sofa back',x,y-d*.39,.65,w,d*.22,.80,JADE,.095)
        for j in (-1,0,1):
            block('seat cushion',x+j*w*.30,y+.10,.57,w*.29,d*.65,.22,'92B8A6',.085)
        for side in (-1,1):block('sofa arm',x+side*w*.465,y,.60,.19,d,.54,JADE,.07)
    elif i==5:
        block('shoe cabinet top',x,y,.99,w,d,.12,WOOD)
        block('open shoe shelf',x,y,.52,w*.97,d*.94,.10,WOOD)
        for xx in (-w*.475,w*.475):
            block('cabinet side',x+xx,y,.48,w*.05,d,.96,JADE)
        block('slatted cabinet back',x,y-d*.45,.47,w*.91,d*.08,.90,JADE)
        for j in range(4):
            for k in (-1,1):dot('house slipper',x+(j-1.5)*.57+k*.11,y,.65,.094,.23,.08,[BRICK,JADE,'CA9E64','A37B80'][j])
    else:
        block('kitchen island',x,y,.44,w,d,.88,'B89174')
        block('enamel worktop',x,y,.92,w,d,.09,IVORY)
        for xx in (-.75,-.15):disc('hob',x+xx,y,.98,.23,.03,INK)
        block('draining board',x+.71,y,.99,.79,.70,.045,STEEL)
        for j in range(5):line(x+.44+j*.13,y,.04,.53,'829B97',1.02)


def workshop_relief(stage):
    """Select a continuous piece of the workshop's back wall, clear of every doorway."""
    s=stage['id'];room=stage['rooms'][0]
    spans=[r for r in stage['walls'] if r['tag'] in ('venue-facade','venue-partition')
           and abs(r['y']+r['h']/2-room['y'])<.22 and r['w']>r['h']
           and min(room['x']+room['w'],r['x']+r['w'])-max(room['x'],r['x'])>=1.8]
    if not spans:return
    r=max(spans,key=lambda a:min(a['x']+a['w'],room['x']+room['w'])-max(a['x'],room['x']))
    x=(max(room['x'],r['x'])+min(room['x']+room['w'],r['x']+r['w']))/2
    y=r['y']+r['h']+.07;z=min(1.16,r['height']*.67)
    block('wall display backing',x,y,z,1.68,.11,.76,INK)
    y+=.095
    if s==1:
        for j,col in enumerate(('DDAB63',BRICK,JADE)):
            xx=x+(j-1)*.48;stick('sample clip',(xx,y,z+.28),(xx,y,z+.17),.03,STEEL)
            block('dyed fabric swatch',xx,y,z-.035,.39,.048,.43,col,.026)
            block('seam',xx,y+.035,z-.17,.32,.025,.038,IVORY)
    elif s==2:
        for j in (-1,0,1):
            xx=x+j*.49;dot('hanging cup',xx,y,z-.016,.16,.095,.18,IVORY)
            wheel(xx+.13,y,z,.09,WOOD)
            block('enamel cup rim',xx,y,z+.15,.30,.15,.045,JADE)
    elif s==3:
        for j in range(4):
            xx=x+(j-1.5)*.37
            block('sorting pocket',xx,y,z,.32,.11,.36,JADE)
            block('colour route card',xx,y+.04,z+.15,.23,.055,.12,['CB8866',IVORY,'D6AC64','94B5A1'][j])
    elif s==4:
        for j in range(5):
            xx=x+(j-2)*.30
            stick('spice string',(xx,y,z+.28),(xx,y,z-.15),.02,WOOD)
            for k in (-1,0,1):dot('dried chilli',xx+k*.045,y+.035,z+k*.10,.055,.046,.115,BRICK)
    elif s==5:
        for j,col in enumerate(('5A9DA7','B97586','E0B459',INK)):
            xx=x+(j-1.5)*.37
            block('colour proof',xx,y,z,.32,.05,.55,IVORY)
            for k in (-1,0,1):block('ink swatch',xx,y+.035,z+k*.14,.23,.025,.095,col)
    elif s==6:
        for j in (-1,0,1):
            xx=x+j*.47
            for k in range(5):
                a=k*math.tau/5
                dot('silk corsage petal',xx+math.cos(a)*.11,y,z+math.sin(a)*.11,.091,.052,.088,'E7ADAF' if j else IVORY)
            dot('corsage pin',xx,y+.05,z,.056,.03,.056,WOOD)
    elif s==7:
        for j in (-1,0,1):
            xx=x+j*.48;wheel(xx,y,z,.19,IVORY)
            stick('gauge needle',(xx,y+.10,z),(xx+.08*j,y+.10,z+.11),.022,BRICK)
            block('valve stem',xx,y,z-.23,.08,.09,.18,STEEL)
    else:
        for j,col in enumerate((BRICK,IVORY,JADE)):
            xx=x+(j-1)*.47
            dot('opera mask',xx,y,z,.19,.07,.27,col)
            for k in (-1,1):block('painted eyebrow',xx+k*.076,y+.061,z+.082,.10,.028,.034,INK)
            dot('painted mouth',xx,y+.067,z-.12,.067,.025,.038,INK)

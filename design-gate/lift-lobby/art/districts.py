"""District silhouettes and room finishes for the expanded moving campaign.

All coordinates use the simulation floor plane. Furniture may decorate load-bearing
fixtures, but no freestanding decoration occupies a collision-free evacuation route.
"""
import math
from venues import block, disc, dot, line, pane, slab, stick, backdrop, garland

# Material pairs are specific to each site. Each room also has its own floor treatment.
SURFACES = {
    9: [('87B7A8','618F86'),('D9B68D','AA8A72'),('84B4BF','548793'),('E7CEAC','B6968D'),('ABC5C9','739899')],
    10:[('A2BFB3','779888'),('D7AB83','B08870'),('ABC7B2','80A4A0'),('DBBC8E','BB996F'),('B4C4A6','849D8E'),('DFB6A7','A97D70')],
    1: [('F6CF9D','BE9169'),('99C3AA','70A18E'),('E3B9A0','C99880'),('F4D6AC','DBB98F')],
    2: [('639D97','D1C392'),('BB8967','A87858'),('D1AF7F','317978'),('F3DAB5','D7BB9C')],
    3: [('85A6AA','5C7982'),('B4CBBF','89ABA2'),('D4BE9F','A28E76'),('D6D9C8','A8B6AA')],
    4: [('B56F4F','DAA37E'),('D4B681','AD926A'),('74A294','558C80'),('DEAC79','C49368')],
    5: [('787997','666B8A'),('68A2AA','518B94'),('BEA57A','907650'),('A0B5AC','829B95')],
    6: [('C7909F','EBC2B5'),('A7BB9A','829D85'),('F0D9A4','D6BD8E'),('CCB9C9','AB9BAE')],
    7: [('738C93','536F79'),('BBC7AA','A0B198'),('7E9597','607E82'),('AFAF9A','929786')],
    8: [('C2AFA1','9B867F'),('7083A1','566882'),('82A7A4','65918E'),('D8BE87','B69B72')],
}

def street_tree(x,y,height):
    stick('rain tree trunk',(x,y,-.41),(x,y,1.19*height),.12*height,'8C7659')
    for dx,dy,dz,rad,col in [(-.38,.12,1.48,.64,'5B9368'),(.38,0,1.68,.66,'76A775'),(0,-.24,1.95,.61,'9AB77E')]:
        stick('tree fork',(x,y,.7*height),(x+dx*height,y+dy*height,dz*height),.066*height,'83745B')
        dot('shaped crown',x+dx*height,y+dy*height,dz*height,rad*height,.69*height,.62*height,col)

def suburb(s, field):
    """Keep the street, trees and parapets beyond the actual site edges."""
    w,h=field['w'],field['h']
    x,y=field['x'],field['y']
    right,bottom=x+w,y+h
    ground=['96AC7E','B19B7D','829B9A','BF9B74','7A959A','95B39B','7A9293','919BA0'][s-1]
    slab('neighbourhood ground',-62,-62,124,124,ground,-.53,.30)
    if s==1:
        slab('estate footpath',x-6,bottom+.22,w+14,1.05,'C9C3A5',-.20,.19)
        slab('estate road',x-10,bottom+1.32,w+22,3.4,'61717A',-.29,.15)
        for k in range(math.ceil(w/3)):line(x+k*3.1,bottom+3,1.23,.085,'E6C78F',-.20)
    elif s==2:
        slab('brick pedestrian lane',x-5,bottom+.22,w+8,3.42,'B49376',-.25,.16)
        for i in range(math.ceil(w/1.10)):
            line(x+i*1.10,bottom+1.90,.028,3.38,'927D68',-.16)
        for i in range(math.ceil(w/6.4)):
            xx=x+2+i*6.4;street_tree(xx,bottom+3.70,.85)
    elif s==3:
        slab('transit ballast',x-8,bottom+.42,w+16,3.6,'788781',-.24,.15)
        for i in range(math.ceil((w+12)/1.04)):
            block('track sleeper',x-5+i*1.04,bottom+2.1,-.11,.21,2.31,.14,'6D766B')
        for rail in (-.75,.75):line(x+w*.5,bottom+2.1+rail,w+13,.095,'B0BAAD',-.018)
    elif s==4:
        slab('quayside',x-6,bottom+.12,w+13,1.16,'BD9C7A',-.25,.22)
        slab('market canal',x-9,bottom+1.35,w+18,5.5,'639B98',-.38,.09)
        for i in range(math.floor(w/2.6)):
            line(x+i*2.64,bottom+2.08+i%3*.84,.93,.047,'A6CAC0',-.32)
            block('quay bollard',x+i*2.64,bottom+.89,.092,.20,.23,.44,'8D735F')
    elif s==5:
        slab('lower office roof',x-5,bottom+.4,w+8,3.65,'81969D',-.33,.24)
        for i in range(math.floor(w/4)):
            xx=x+i*4+.8
            line(xx,bottom+2.15,.05,3.32,'627B83',-.196)
            block('service condenser',xx+1,bottom+2.64,.22,1.58,1.05,.80,'A8B8AE')
            disc('extractor shroud',xx+1,bottom+2.64,.65,.36,.10,'536C75')
    elif s==6:
        slab('garden walk',x-4,bottom+.7,w+8,1.6,'CBBCA1',-.23,.12)
        for i in range(math.ceil(w/3)):
            xx=x+.75+i*3
            block('garden box hedge',xx,bottom+2.83,.06,2.43,.68,.74,'7BA27F',.19)
            if i%2==0:dot('rose standard',xx,bottom+2.83,.59,.37,.28,.33,'D7ABAE')
    elif s==7:
        slab('concrete trench',x-6,bottom+.28,w+10,1.42,'576D77',-.27,.14)
        for i in range(math.ceil((w+6)/.73)):
            block('industrial drain grate',x-2+i*.73,bottom+.99,-.13,.125,1.32,.16,'94A4A1')
        slab('freight access pavement',x-6,bottom+1.7,w+12,2.47,'80918E',-.27,.18)
        for i in range(math.ceil(w/1.2)):
            block('restricted parking hatch',x+i*1.2,bottom+2.29,-.163,.09,1.33,.02,'CDA268',0,.51)
    else:
        slab('lantern promenade',x-4,bottom+.23,w+8,2.81,'AA8E81',-.24,.17)
        for i in range(math.floor(w/5.1)):
            xx=x+.7+i*5.1
            block('promenade standard',xx,bottom+2.4,.75,.12,.12,1.96,'816763')
            stick('lantern arm',(xx,bottom+2.4,1.72),(xx+.52,bottom+2.4,1.72),.045,'80695D')
            dot('opera lantern',xx+.46,bottom+2.4,1.43,.21,.17,.26,'C98574')
    slab('loading bay asphalt',15.9,-.1,4.4,14.25,'637984' if s!=7 else '526D78',-.041,.14)
    back=y-3.1
    if s in (1,2):
        colors=(['DBA78B','B8C6AE'] if s==1 else ['E7B16B','6FAD9F','D49487','A4B8CB'])
        width=8 if s==1 else 4.4
        for i in range(math.ceil(w/width)):
            xx=x+width*(i+.5)
            height=(4.3+.7*(i%2)) if s==1 else (3+.45*(i%2))
            backdrop(xx,back-.35*(i%2),width-.12,height,colors[i%len(colors)],'E7D0AB',2 if s==1 else 1)
            if s==2:
                for j in range(6):
                    block('shop ridge pantile',xx+width*(j-2.5)/6,back,height+.34,width*.14,3.1,.21,'B36950',.05)
    elif s==3:
        # A metro concourse sits below a raised rail alignment.
        for i in range(math.ceil(w/5.4)):
            xx=x+2.7+i*5.4
            block('viaduct pier',xx,back,1.42,.59,.56,2.86,'899A9B')
            block('railway parapet',xx,back,3.04,5.5,1.86,.44,'AAB8AD')
            block('viaduct edge stripe',xx,back+1.01,3.14,5.48,.09,.11,'386E71')
        for i in (0,1,2):
            xx=x+w*.47+(i-1)*3.64
            block('transit carriage',xx,back,3.87,3.48,1.12,1.07,'E6D6B6',.16)
            block('carriage belt',xx,back+.58,3.70,3.34,.04,.16,'B35350')
            for seat in range(3):
                block('carriage window',xx+(seat-1)*.99,back+.59,4.05,.78,.045,.44,'537888',.05)
    elif s==4:
        for i in range(math.ceil(w/4)):
            xx=x+2+i*4
            block('after-hours kiosk',xx,back,1.03,3.41,1.79,2.10,'A97C61')
            for j in range(5):
                block('scalloped shade',xx+(j-2)*.74,back+.18,2.16,.76,2.38,.20,
                      ('F4D294' if j%2 else ['C95D48','499087','CF963E'][i%3]),.055)
            garland(xx,back+1.38,2.1,3.15,['E85E4A','F9CA78','6FB09E'])
    elif s==5:
        for i in range(math.ceil(w/5.5)):
            xx=x+(i+.5)*5.5;floor=3.1+(i%3)*1.05
            block('commercial tower',xx,back-1.6,floor*.5,4.95,3.2,floor,'728F99')
            for j in range(1,5):
                block('ribbon glazing',xx,back+.03,j*floor/5,4.77,.08,floor*.12,'9EBBC0')
            block('tower crown',xx,back-1.6,floor+.07,5.13,3.40,.16,'CBD0BE')
    elif s==6:
        for i in range(math.ceil(w/4.2)):
            xx=x+(i+.5)*4.2
            street_tree(xx,back-.8*(i%2),1.32+(i%3)*.18)
        for i in range(math.ceil(w/5)):
            xx=x+2.5+i*5
            stick('garden pavilion arch post',(xx-2.2,back+.7,-.22),(xx-2.2,back+.7,2.42),.09,'CBA77C')
            garland(xx,back+.7,2.43,4.45,['F2DFB0','EFAEA0','EBC473'])
    elif s==7:
        for i in range(math.ceil(w/4.8)):
            xx=x+2.4+i*4.8
            for k in range(1+i%2):
                col=['C77A4F','44898A','ACA260'][(i+k)%3];z=.67+k*1.56
                block('reefer container',xx,back,z,4.58,1.94,1.54,col)
                for rib in range(8):
                    block('pressed freight rib',xx+(rib-3.5)*.54,back+1.0,z,.064,.08,1.40,col,.009)
                block('reefer compressor',xx-1.67,back+1.03,z+.24,.67,.11,.54,'B9C2B6')
    else:
        for i in range(math.ceil(w/4.4)):
            xx=x+2.2+i*4.4; roof=2.75+(i%2)*.63
            block('depot sawtooth shell',xx,back,1.20,4.33,2.36,2.49,'96A4A2')
            # A genuine sawtooth roof with clerestory glazing faces the loading yard.
            block('workshop roof',xx,back,roof,4.36,2.59,.18,'617783',.03)
            block('sawtooth skylight',xx,back+.55,roof+.40,4.17,.12,.59,'85AEB2')
            stick('clerestory slope',(xx-2,back+.56,roof+.73),(xx-2,back-1.1,roof+.06),.085,'455867')
            for end in (-1,1):block('workshop jamb',xx+1.9*end,back+1.2,1.2,.15,.18,2.4,'695F63')
    if s in (1,2,4,6):
        for i in range(max(2,round(h/5))):
            street_tree(x-2.35,y+1.6+i*4.8,1.08+i%2*.16)

def room_floor(stage, room, index, pattern):
    x,y,w,d = (room[k] for k in ('x','y','w','h'))
    base,detail=SURFACES[stage][index%len(SURFACES[stage])]
    slab(room['name']+' finish',x,y,w,d,base,.024,.046)
    cx,cy=x+w/2,y+d/2
    if pattern=='timber':
        for j in range(1,math.ceil(d/.61)):
            line(cx,y+j*.61,w,.025,detail,.054)
            for k in range(1,math.ceil(w/2.55)):
                xx=x+k*2.55-.65*(j%2)
                if x+.06<xx<x+w-.06:line(xx,y+(j-.5)*.61,.025,.59,detail,.054)
    elif pattern in ('tile','mosaic'):
        pitch=1.25 if pattern=='tile' else 1.08
        for j in range(1,math.ceil(d/pitch)):line(cx,y+j*pitch,w,.035,detail,.054)
        for k in range(1,math.ceil(w/pitch)):line(x+k*pitch,cy,.035,d,detail,.054)
        if pattern=='mosaic':
            for j in range(1,int(d/pitch),2):
                for k in range(1,int(w/pitch),2):
                    block('glazed medallion',x+k*pitch,y+j*pitch,.064,.27,.27,.012,'F0D49A',0,math.pi/4)
    elif pattern=='runner':
        slab('woven centre runner',cx-w*.17,y+.45,w*.34,d-.9,detail,.06,.014)
        for side in (-1,1):
            line(cx+side*w*.146,cy,.055,d-.9,'EBCEAA',.073)
        for j in range(int((d-1.3)/1.2)):
            block('woven lozenge',cx,y+1+j*1.2,.073,.25,.25,.009,base,0,math.pi/4)
    elif pattern=='carpet':
        for row in range(int(d/1.12)):
            for col in range(int(w/1.12)):
                line(x+(col+.5)*1.12,y+(row+.5)*1.12,.44 if (row+col)%2 else .04,
                     .04 if (row+col)%2 else .44,detail,.053)
    elif pattern=='freight':
        for side in (-1,1):line(cx+side*(w/2-.36),cy,.10,d-.56,'F1C169',.055)
        for j in range(1,int(d/1.8)):
            line(cx,y+j*1.8,w-.12,.045,detail,.054)
    elif pattern=='terrazzo':
        # Rather than a noisy texture, small groups of aggregate read as stone at game zoom.
        for j in range(int(d/1.7)):
            for k in range(int(w/1.7)):
                block('marble aggregate',x+.64+k*1.7,y+.69+j*1.7,.056,.12,.19,.01,detail,0,.58)
                block('terrazzo chip',x+.94+k*1.7,y+.85+j*1.7,.056,.10,.10,.01,'E2CDB6',0,.4)

FINISHES={
    9:('tile','tile','mosaic','terrazzo','freight'), 10:('tile','timber','carpet','timber','terrazzo','mosaic'),
    1:('tile','runner','timber'), 2:('mosaic','tile','timber','terrazzo'),
    3:('freight','mosaic','terrazzo','tile'), 4:('tile','mosaic','timber','tile'),
    5:('terrazzo','timber','carpet','tile'), 6:('runner','tile','mosaic','timber'),
    7:('tile','freight','carpet','freight'), 8:('timber','tile','freight','runner','terrazzo')
}
# wall colour, footing, contrasting joinery, skyline stone
WALLS={
    9:('90B7AB','326963','CA8063','EEDAB0'), 10:('E9D3AF','7A9787','A5806A','F8E3BD'),
    1:('F3C6A1','66958B','97BEA8','EFE1BD'), 2:('72AF9F','4E736A','DEB479','EFD0A2'),
    3:('ADC7BD','51717A','5D9594','D5D7BD'), 4:('C48E64','875642','D45F48','F8D091'),
    5:('8BB9BD','42596B','637695','C7DADC'), 6:('EDC4BE','976A7B','8FA98B','F3DCAD'),
    7:('789096','536771','CB8A53','C5C8AE'), 8:('B88E82','614E61','9C535B','D9BA84')
}

def decorate_wing(stage):
    for i,r in enumerate(stage['rooms']):
        if r['tag']=='core':
            continue
        slab('raised '+r['name'],r['x']-.08,r['y']-.08,r['w']+.16,r['h']+.16,'BCAF9C',-.116,.24)
        room_floor(stage['id'],r,i,FINISHES[stage['id']][i])
        floor_details(stage['id'],r,i)

def fitted(stage, rect):
    n=stage['id']
    x,y,w,d=(rect[k] for k in ('x','y','w','h'))
    xx,yy=x+w/2,y+d/2
    tag=rect['tag']
    col,skirt,accent,cap=WALLS[n]
    if tag.startswith('venue-display-'):
        index=int(tag.split('-')[-1])
        if w>=d:
            display(n,index,xx,yy,w,d)
        else:
            # Orient a fitted object along its longer footprint without distorting its model.
            import models
            from mathutils import Matrix
            before=set(models.TARGET.objects)
            display(n,index,0,0,d,w)
            basis=Matrix.Translation((xx,-yy,0)) @ Matrix.Rotation(math.pi/2,4,'Z')
            for obj in set(models.TARGET.objects)-before:
                obj.matrix_basis=basis @ obj.matrix_basis
        return
    if tag.startswith('venue-built-in-'):
        i=int(tag.split('-')[-1])
        if i==1:
            block('machine base',xx,yy,.29,w,d,.58,skirt,.05)
            block('machine mounting rail',xx,yy,.542,w,d,.076,accent,.016)
        else:
            builtins(n,i,xx,yy,w,d)
        return
    horizontal=w>d
    length=max(w,d)
    # The north elevation is visible from the moving cameras. Give other sides lower
    # cutaways so the first handle remains visible beside either face of a doorway.
    room=next((r for r in stage['rooms'] if horizontal and r['x']-.15<=xx<=r['x']+r['w']+.15 and
               abs(yy-r['y'])<.17),None)
    high=(1.82 if room else .86) if horizontal else 1.10
    if length<1.0:high=min(high,.94)
    if n==4: high*=.80
    if n==7: high*=.87
    high=rect.get('height',high+.07)-.07
    if room and room['tag']!='core':
        idx=stage['rooms'].index(room)
        col=(col,cap,SURFACES[n][idx%4][0],col,cap)[idx%5]
    block('cutaway plaster',xx,yy,high*.5,w,d,high,col,.035)
    block('baseboard',xx,yy,.105,w+.014,d+.014,.19,skirt,.014)
    block('coping',xx,yy,high+.035,w+.035,d+.035,.07,cap,.016)
    if horizontal and room and length>1.6:
        back_elevation(n,xx,yy+d/2+.015,length,high,accent,room['name'].lower())
    elif not horizontal and length>2.2:
        for j in range(math.floor(length/2.1)):
            block('partition pilaster',xx,yy-length/2+1+j*2.1,high/2,w+.08,.11,high+.04,accent,.016)
    elif length>3.0:
        for j in range(math.floor(length/1.35)):
            block('cutaway panel',xx-length/2+.68+j*1.35,yy,high*.48,.99,d+.04,high*.47,accent,.026)

def back_elevation(n,x,y,width,h,accent,room):
    if n>8:
        from neighbourhood import elevation
        return elevation(n,x,y,width,h,room)
    bays=max(1,int(width/2.45))
    for b in range(bays):
        xx=x+width*((b+.5)/bays-.5)
        span=min(2.55,width/bays-.24)
        if 'sound editing' in room:
            for j in range(5):
                block('acoustic diffuser fin',xx+span*(j-2)/5,y+.05,h*.60,span*.145,.12+.08*(j%2),h*.61,'5D637A' if j%2 else '707992')
        elif 'costume loft' in room:
            stick('wardrobe rail',(xx-span*.42,y+.06,h*.89),(xx+span*.42,y+.06,h*.89),.036,'BBA17C')
            for j in range(4):
                xpos=xx+span*(j-1.5)/4
                dot('hanging silk sleeve',xpos,y+.09,h*.60,.19,.08,h*.23,
                    ['BD746E','7D948A','D2A965','9B849C'][j])
                dot('brocade collar',xpos,y+.115,h*.78,.15,.051,.065,'D5B68B')
        elif 'porcelain' in room:
            block('porcelain niche',xx,y,h*.58,span*.84,.08,h*.74,'86664E')
            for j in (-1,0,1):
                dot('covered storage crock',xx+j*span*.26,y+.085,h*.58,.15,.106,.195,'BCD4C8')
                disc('ceramic lid',xx+j*span*.26,y+.09,h*.58+.165,.139,.050,'E7DBC0')
            block('display ledge',xx,y+.07,h*.43,span*.89,.18,.077,'BC9570')
        elif 'floral workroom' in room:
            stick('drying rod',(xx-span*.44,y+.055,h*.85),(xx+span*.44,y+.055,h*.85),.045,'A98962')
            for j in range(4):
                xpos=xx+span*(j-1.5)/4
                stick('hanging flower stem',(xpos,y+.073,h*.85),(xpos,y+.073,h*.59),.018,'758970')
                dot('preserved hydrangea',xpos,y+.073,h*.53,.136,.082,.131,
                    ['C4929D','B99DAA','939E87','CBAA91'][j])
        elif 'reefer' in room:
            block('cold room cabinet bank',xx,y,h*.58,span*.94,.085,h*.80,'B2C6BE')
            for j in (-1,1):
                block('insulated access hatch',xx+j*span*.235,y+.06,h*.57,span*.41,.06,h*.61,'879EA0')
                block('cold room latch',xx+j*span*.23-.13,y+.10,h*.54,.038,.035,.22,'D8D9C6')
        elif 'mailroom' in room:
            for j in range(4):
                for k in range(2):
                    xpos=xx+span*(j-1.5)/4;z=h*(.48+.25*k)
                    block('resident mail slot',xpos,y+.035,z,span*.23,.10,.29,'AEC1AD')
                    block('slot opening',xpos,y+.095,z+.035,span*.16,.022,.055,'596D71')
        elif 'spice' in room:
            block('spice cubby',xx,y,h*.63,span*.91,.10,h*.60,'835E4B')
            for j in range(5):
                block('paper spice packet',xx+span*(j-2)/5,y+.092,h*.63,span*.15,.065,h*.36,
                      ['D09B5D','B8704A','A9A66A','D3AE76','C6834F'][j],.028)
        elif n==1:
            if 'bedroom' in room or b%2:
                # Breeze-block screen with two rows of deep sunlit openings.
                block('breeze-block infill',xx,y,h*.59,span,.08,h*.64,'CBD7B7')
                for j in range(4):
                    for k in range(2):
                        block('vent aperture',xx+span*(j-1.5)/4,y+.055,h*(.43+.27*k),span*.155,.03,.25,'79A49D',.03)
            else:
                pane(xx,-y,h*.62,span*.83,h*.51,'cream')
        elif n==2:
            block('louvred arch surround',xx,y,h*.56,span*.84,.10,h*.71,'F2DAAC',.08)
            block('recessed shop shutter',xx,y+.06,h*.57,span*.75,.07,h*.60,accent,.04)
            for j in range(5):
                block('louvre slat',xx,y+.11,h*(.35+j*.103),span*.67,.09,.055,'397C77',.011)
            block('pilaster capital',xx-span*.46,y,h-.03,.23,.28,.19,'EBC691')
        elif n==3:
            block('enamel transit sign',xx,y,h*.71,span*.81,.08,.29,'316F70')
            for j in range(3):
                disc('station roundel',xx+span*(j-1)*.20,y+.047,h*.75,.075,.032,'E4B66F')
            block('terrazzo dado',xx,y+.012,.46,span,.075,.27,'93B7AC')
        elif n==4:
            block('market canopy valance',xx,y,h+.11,span,.32,.20,'F1D19B')
            for j in range(5):
                block('awning stripe',xx+span*(j-2)/5,y+.14,h+.08,span*.16,.22,.24,accent,.033)
        elif n==5:
            block('glazed partition frame',xx,y,h*.61,span,.12,h*.72,'465E71')
            for j in (-1,1):
                block('glass pane',xx+span*j*.24,y+.08,h*.61,span*.45,.035,h*.65,'9FC7CC')
            block('etched glass band',xx,y+.12,h*.54,span-.07,.024,.115,'CAD9CF')
        elif n==6:
            block('lattice frame',xx,y,h*.60,span*.89,.095,h*.67,'E4C79F')
            for j in range(4):
                stick('garden lattice',(xx-span*.35+j*span*.165,y+.078,h*.31),
                      (xx-span*.35+j*span*.165+.28,y+.078,h*.88),.035,'EFD9B8')
            dot('hanging wisteria',xx-span*.29,y+.15,h*.64,.095,.085,.31,'B28FAF')
        elif n==7:
            block('corrugated sheet',xx,y,h*.59,span,.07,h*.74,'78969B')
            for j in range(5):
                block('pressed steel seam',xx+span*(j-2)/5,y+.06,h*.59,.055,.06,h*.72,'9BB0AB',.012)
            block('hazard strip',xx,y+.085,.32,span,.03,.10,'DCA45B')
        else:
            block('theatre panel',xx,y,h*.60,span*.85,.10,h*.7,'815361',.044)
            block('brass inset',xx,y+.07,h*.60,span*.69,.04,h*.54,'C09B71')
            block('painted lacquer',xx,y+.11,h*.60,span*.63,.04,h*.46,'9D5C60')
            dot('round carved applique',xx,y+.16,h*.60,.115,.035,.115,'EAC684')

def builtins(stage,i,x,y,w,d):
    if stage>8:
        from neighbourhood import cabinet
        return cabinet(stage,i,x,y,w,d)
    body=('E1AA7C','8C6853','658182','A97B56','667983','BD9793','657D82','8B6773')[stage-1]
    block('fitted base',x,y,.32,w,d,.64,body,.035)
    block('fitted counter edge',x,y,.656,w+.02,d+.02,.072,'E4CAA0',.022)
    def upright(name,dx,z,width,height,color):
        block(name,x+dx*w,y-.27,z,width,.11,height,color,.024)
    if stage==1 and i==2:
        # A wardrobe raised off the floor, with two tall panelled teak doors.
        for dx in (-.24,.24):
            block('wardrobe door',x+dx*w,y,1.16,w*.47,d,.98,'BD8D67',.046)
            block('rattan inset',x+dx*w,y+d*.5,1.2,w*.34,.035,.65,'D6B889',.028)
            block('recessed brass pull',x+dx*w*.48,y+d*.52,1.17,.05,.04,.19,'9A805B')
    elif stage==1:
        upright('family corkboard',0,1.33,w*.89,.93,'735F50')
        for j in range(4):
            block('framed family photo',x+(j-1.5)*.47,y-.19,1.36,.33,.07,.49,['B8C5AA','C18D80','99B5B0','D6B081'][j],.012)
        for j in (-1,1):block('paired slippers',x+j*.18,y+.18,.78,.26,.32,.13,'678B87',.056)
    elif stage==2 and i==2:
        # Marble kopi bench and saucers face the five-foot way.
        upright('kopi menu frame',0,1.48,2.08,.67,'4A7771')
        for j in range(4):
            disc('saucer',x+(j-1.5)*.46,y+.11,.717,.15,.025,'EADABA')
            disc('enamel kopitiam cup',x+(j-1.5)*.46,y+.11,.81,.10,.17,'D0E2CC')
    elif stage==2 and i==3:
        upright('porcelain display rack',0,1.25,2.28,1.10,'916D56')
        for j in range(3):
            for k in range(3):
                disc('stacked celadon plate',x+(j-1)*.65,y+.02,.76+k*.066,.245,.038,'B4D4C1' if j%2 else 'E8DDC4')
            dot('ginger jar',x+(j-1)*.64,y-.17,1.38,.18,.14,.24,'ABC8BE')
    elif stage==2:
        for j in (-1,1):
            disc('tea caddy',x+j*.72,y,.94,.23,.46,'A97051')
            disc('brass lid',x+j*.72,y,1.18,.25,.06,'D9B577')
        dot('stoneware teapot',x,y+.12,.95,.27,.17,.18,'4F8480')
        stick('teapot spout',(x+.15,y+.10,.95),(x+.34,y+.10,1.09),.052,'4F8480')
    elif stage==3 and i==2:
        for j in range(6):
            for k in range(3):
                block('mail drawer',x+(j-2.5)*.365,y, .82+.27*k,.35,.64,.25,'B0C6B7',.009)
                block('letter slot',x+(j-2.5)*.365,y+.33,.84+.27*k,.21,.02,.035,'4C6770')
    elif stage==3 and i==3:
        for j in range(3):
            block('collection cage divider',x+(j-1)*.72,y,1.03,.06,.74,.67,'62777D')
            block('postal tote',x+(j-1)*.70,y+.03,.91,.57,.53,.40,'D29A69',.063)
    elif stage==3:
        upright('cycle pegboard',0,1.32,2.23,1.03,'708883')
        for j in (-1,1):
            xx=x+j*.54
            for k in range(12):
                a=k*math.tau/12;b=(k+1)*math.tau/12
                stick('bicycle tyre',(xx+.31*math.cos(a),y-.16,1.30+.31*math.sin(a)),
                      (xx+.31*math.cos(b),y-.16,1.30+.31*math.sin(b)),.035,'384A50')
            stick('wheel spoke',(xx-.29,y-.16,1.3),(xx+.29,y-.16,1.3),.016,'D4D6C5')
    elif stage==4 and i==2:
        upright('night market lightbox',0,1.53,2.14,.52,'C35643')
        for j in (-1,0,1):dot('paper lantern',x+j*.64,y,1.02,.205,.16,.26,'E9AC5C')
    elif stage==4 and i==3:
        for j,col in enumerate(['AD6446','C2A04C','946C52','BA7747']):
            xx=x+(j-1.5)*.53
            disc('woven spice basket',xx,y,.84,.23,.25,'C99766')
            dot('mounded spices',xx,y,.97,.22,.22,.15,col)
    elif stage==4:
        block('wet counter steel tray',x,y,.75,2.22,.68,.12,'AABFBA')
        for j in range(5):
            xx=x+(j-2)*.40
            dot('silver fish',xx,y,.85,.105,.225,.085,'78979B')
            dot('fish tail',xx,y-.17,.87,.115,.080,.055,'63858B')
    elif stage==5 and i==2:
        for j in range(3):
            xx=x+(j-1)*.61
            upright('design presentation board',(xx-x)/w,1.29,.54,1.15,['D1C2A3','B3C1B6','D0AC9C'][j])
            block('specimen swatch',xx,y-.17,1.40,.38,.045,.37,['827194','4D8589','AE795A'][j])
    elif stage==5 and i==3:
        for j in (-1,1):
            block('studio speaker',x+j*.83,y,.99,.41,.48,.63,'435361')
            dot('speaker cone',x+j*.83,y+.25,1.01,.14,.026,.14,'BEC3AF')
        block('audio console',x,y+.11,.78,.97,.48,.17,'586573')
        for j in range(6):block('mixer fader',x+(j-2.5)*.125,y+.11,.89,.048,.18,.033,'CDD5C4')
    elif stage==5:
        for j in (-1,1):upright('skybridge observation scope',j*.28,1.03,.44,.60,'647D87')
        block('map case glass',x,y+.14,.76,1.30,.44,.10,'9DBCC2')
    elif stage==6 and i==2:
        for j in (-1,0,1):
            xx=x+j*.68
            disc('florist zinc pail',xx,y,.88,.19,.34,'A6B8AD')
            for k in (-1,0,1):
                stick('flower stem',(xx,y,.98),(xx+k*.12,y,1.30-abs(k)*.10),.021,'688866')
                dot('cut peony',xx+k*.12,y,1.34-abs(k)*.10,.109,.097,.085,'E7ADAE' if j else 'EBD297')
    elif stage==6 and i==3:
        for j in (-1,1):dot('stone garden urn',x+j*.74,y,1.04,.24,.21,.34,'A2AB8F')
        block('cloister trellis',x,y-.24,1.29,.85,.14,1.17,'DBC8A2')
        for j in (-1,0,1):dot('climbing leaves',x+j*.23,y-.13,1.32+j*.18,.13,.07,.24,'729D76')
    elif stage==6:
        block('tea tray',x,y,.75,1.85,.65,.11,'9E6556')
        for j in (-2,-1,0,1,2):disc('ceremonial tea bowl',x+j*.32,y+.10,.87,.105,.13,'F0D7B4')
    elif stage==7 and i==2:
        for j in (-1,0,1):
            block('interlocking pallet stack',x,y,.77+.14*(j+1),2.10,.64,.075,'AC8D67')
            for k in (-1,1):block('pallet skid',x+k*.72,y,.725+.14*(j+1),.13,.63,.09,'836E59')
    elif stage==7 and i==3:
        upright('dispatch timetable',0,1.36,w*.88,.98,'556B6C')
        for j in range(4):
            block('dispatch lane',x,y-.20,1.07+j*.17,w*.76,.04,.055,'C9CAAA')
        block('desk radio',x+.62,y+.13,.87,.36,.32,.32,'626E70')
    elif stage==7:
        for j in (-1,1):
            block('cold store compressor',x+j*.55,y,1.1,.94,.65,.80,'A7B9B0',.055)
            for k in range(5):block('compressor louvre',x+j*.55,y+.35,.87+k*.105,.73,.03,.048,'617C80')
    elif i==2:
        upright('scenic flat frame',0,1.37,w*.84,1.28,'C09F80')
        for j in (-1,0,1):dot('painted mountain flat',x+j*.47,y-.17,1.28,.37,.04,.34+.11*j,'6E9790')
        for j in (-1,1):disc('paint tin',x+j*.68,y+.19,.84,.13,.25,'B67364')
    elif i==3:
        for j in (-1,0,1):
            block('touring flight case',x+j*.70,y,.92,.65,.61,.44,'635E6A',.03)
            for k in (-1,1):block('flight case band',x+j*.70+.21*k,y, .92,.052,.64,.47,'B5B8AC')
    elif i==4:
        upright('costume cupboard',0,1.28,2.24,1.12,'735A60')
        for j,col in enumerate(['B75C5E','648E86','CA9861','8B718E']):
            xx=x+(j-1.5)*.43
            dot('opera robe',xx,y-.16,1.20,.17,.08,.40,col)
            dot('embroidered shoulder',xx,y-.14,1.52,.24,.078,.09,'DAB885')
    else:
        upright('promenade display cabinet',0,1.29,2.19,1.08,'89655B')
        for j in (-1,0,1):
            dot('stage mask',x+j*.59,y-.17,1.34,.16,.074,.235,'DBB493' if j else 'C77D72')
            for k in (-1,1):dot('painted eye',x+j*.59+k*.065,y-.09,1.39,.027,.019,.024,'514C55')

def surroundings(stage):
    """Fill the void between projecting buildings with landscaping and service yards.
    Only place scenery in squares entirely outside the union of accessible rooms.
    """
    field,rooms=stage['field'],stage['rooms']
    n=stage['id']
    x0,y0=field['x'],field['y']
    def clear(x,y):
        return all(x+2.6<=r['x'] or x-2.6>=r['x']+r['w'] or
                   y+2.6<=r['y'] or y-2.6>=r['y']+r['h'] for r in rooms)
    for col in range(math.floor(field['w']/5)):
        for row in range(math.floor(field['h']/5)):
            x=x0+2.7+5*col;y=y0+2.7+5*row
            if not clear(x,y):continue
            if n in (2,4,6):
                block('pocket park bed',x,y,-.27,4.2,3.4,.24,'9EA882',.22)
                street_tree(x-.50,y-.12,.94+(col%2)*.23)
                for j in (-1,0,1):dot('hedge',x+.85,y+.64*j,.0,.49,.62,.40,'749877')
            elif n==3:
                block('courtyard paving',x,y,-.32,4.8,4.7,.16,'A8B8AB')
                block('sunken landscape edging',x,y-.34,-.14,3.29,1.24,.30,'D4CBAD')
                for j in (-1,0,1):dot('box hedge',x+j*.94,y-.34,.27,.62,.45,.49,'719879')
                block('outside seat',x+.11,y+1.03,.15,2.17,.41,.20,'B89470',.055)
            elif n==5:
                # The skybridge links two occupied floorplates above mechanical roofs.
                block('lower mechanical rooftop',x,y,-.36,4.83,4.83,.21,'70848D')
                block('air handling unit',x-.35,y,.32,2.34,1.69,1.12,'A1B1AA',.11)
                for k in (-1,1):
                    disc('condenser rim',x-.35+k*.53,y,.91,.42,.10,'536E74')
                    for blade in range(3):block('impeller',x-.35+k*.53,y,.977,.64,.08,.035,'9AAFA8',.012,blade*math.pi/3)
                block('insulated duct',x+1.04,y-.16,.18,.47,2.69,.36,'A9B6AF')
            elif n==7:
                block('container lane',x,y,-.26,4.8,4.7,.20,'677F86')
                block('idle export container',x,y,.52,3.65,1.48,1.55,['548E8B','A97555','AD9B69'][(row+col)%3],.055)
                for j in range(8):
                    block('freight pressing',x+(j-3.5)*.40,y+.76,.57,.08,.05,1.3,'A1ABA0')
            elif n==8:
                block('service courtyard',x,y,-.29,4.85,4.84,.21,'97A39D')
                block('prop courier canopy',x,y,1.31,2.79,1.56,.14,'788F91',.06)
                for k in (-1,1):
                    block('canopy support',x+k*1.18,y-.51,.51,.12,.13,1.48,'727B7E')
                block('stored scenery chest',x,y,.20,1.64,.72,.72,'967960',.05)
                for k in (-1,1):block('chest binding',x+k*.48,y,.20,.07,.75,.76,'D8B48B')

def display(stage,index,x,y,w,d):
    if stage>8:
        from neighbourhood import room_display
        return room_display(stage,index,x,y,w,d)
    """Furniture silhouettes consume the corresponding real obstacle's footprint."""
    def rect(name,dx,dy,z,width,depth,h,color,bevel=.035,yaw=0):
        block(name,x+dx*w,y+dy*d,z,width*w,depth*d,h,color,bevel,yaw)
    def bowl(name,dx,dy,z,rad,h,color):
        disc(name,x+dx*w,y+dy*d,z,rad,h,color)
    def soft(name,dx,dy,z,rx,ry,rz,color):
        dot(name,x+dx*w,y+dy*d,z,rx*w,ry*d,rz,color)
    def legs(h,color):
        for xx in (-.40,.40):
            for yy in (-.31,.31):rect('turned leg',xx,yy,h/2,.045,.085,h,color,.02)
    def counter(color,top,height=.81):
        rect('casework',0,0,height*.46,.95,.89,height*.89,color)
        rect('work surface',0,0,height,.99,.98,.12,top,.047)
        rect('inset toe rail',0,.448,height*.12,.87,.026,.07,'786F61',.009)
        for side in (-1,1):
            rect('panel reveal',side*.16,.455,height*.52,.011,.021,height*.54,'766B60',.006)
    if stage==1:
        if index==1:
            rect('laundry appliance',-.24,0,.54,.48,.90,1.08,'D2E0D0',.072)
            soft('enamel drum rim',-.24,.467,.49,.157,.042,.36,'8EA3A6')
            soft('dark porthole',-.24,.495,.49,.120,.029,.26,'425C66')
            rect('wash control strip',-.24,.458,.91,.38,.055,.14,'ABC9BE')
            rect('utility sink',.235,0,.51,.44,.89,1.02,'729E98')
            rect('sink bowl',.235,0,1.028,.36,.69,.050,'9FB6B0')
            rect('basin well',.235,0,1.064,.29,.45,.031,'537779')
            bowl('tap escutcheon',.23,-.31,1.075,.073,.045,'D0CCAD')
            rect('gooseneck tap riser',.23,-.31,1.24,.031,.054,.32,'708D87')
            rect('tap spout',.23,-.20,1.39,.034,.24,.046,'A3B6AA')
        elif index==2:
            rect('bed plinth',0,0,.21,.96,.94,.34,'AB856D',.082)
            rect('quilted mattress',0,0,.48,.94,.90,.31,'E1C7B1',.115)
            for q in (-1,0,1):rect('bedspread piping',-.13+q*.18,0,.672,.04,.89,.015,'C78987')
            soft('pillow',.31,0,.69,.132,.36,.10,'F4E7C7')
            rect('wood headboard',.464,0,.70,.057,.94,.64,'AE8068')
        else:
            legs(.23,'9F7958');rect('settee base',0,0,.43,.92,.84,.50,'748C73',.089)
            rect('settee back',0,-.37,.76,.92,.13,.54,'7F9A7F',.081)
            for xx in (-.23,.23):rect('seat cushion',xx,.045,.68,.43,.61,.16,'B2B69A',.073)
            for xx in (-.45,.45):rect('settee arm',xx,0,.62,.075,.79,.35,'879C7D')
    elif stage==2:
        if index==1:
            rect('roaster sack pallet',0,0,.13,.94,.87,.25,'936C50')
            for xx in (-.31,0,.31):
                soft('gunny bean sack',xx,0,.49,.145,.34,.28,'B79A75')
                soft('hessian sack mouth',xx,0,.72,.083,.20,.11,'D3B591')
        elif index==2:
            legs(.65,'87674E');rect('marble kopi table',0,0,.73,.97,.89,.16,'E8D5AE',.095)
            for xx in (-.26,.26):
                bowl('saucer',xx,0,.835,.15,.024,'AAC8BC');bowl('kopi cup',xx,0,.926,.104,.17,'F1DEC1')
                bowl('kopi surface',xx,0,1.015,.080,.01,'69503E')
                soft('stoneware ear',xx+.039,0,.952,.024,.066,.060,'F1DEC1')
        elif index==3:
            rect('lacquer display dresser',0,0,.50,.94,.92,1,'997552')
            for xx in (-.31,0,.31):
                soft('blue and white vase',xx,0,1.27,.123,.24,.30,'B9D1C5')
                bowl('cobalt vase neck',xx,0,1.57,.112,.11,'5D9294')
        else:
            rect('tea court planter',0,0,.30,.95,.88,.60,'C8996C',.074)
            for xx in (-.29,0,.29):soft('rounded tea bush',xx,0,.76,.18,.39,.42,'71966A')
    elif stage==3:
        if index==1:
            for xx in (-.28,.28):
                rect('post trolley chassis',xx,0,.26,.41,.82,.25,'B3B6A4')
                rect('yellow dispatch tub',xx,0,.60,.41,.75,.59,'CFAC68',.091)
                rect('tub lid',xx,0,.94,.43,.77,.10,'5E8186')
                rect('recessed tote handle',xx,.384,.76,.17,.028,.086,'77694F')
                rect('destination docket',xx,-.06,1.008,.17,.32,.022,'ECDBB9')
        elif index==2:
            counter('779894','C9C9B0')
            for xx in (-.30,0,.30):
                rect('parcel cubby',xx,0,1.18,.25,.76,.65,'96B1A7')
                rect('letterbox slit',xx,.40,1.30,.15,.035,.046,'415E66')
        elif index==3:
            legs(.51,'677B77');rect('transit bench',0,0,.56,.94,.83,.16,'B89670',.06)
            for xx in (-.43,.43):rect('bench end',xx,0,.72,.044,.78,.38,'698282')
        else:
            counter('768B85','C5AD7E')
            for xx in (-.26,.26):
                bowl('repair rim',xx,0,.98,.34,.12,'556976')
                bowl('hub',xx,0,1.05,.19,.05,'A4B9AA')
    elif stage==4:
        if index==1:
            counter('9C6C51','B89268')
            for xx in (-.28,0,.28):bowl('sauce crock',xx,-.04,1.01,.24,.26,'947151')
            for xx in (-.28,0,.28):bowl('satay sauce',xx,-.04,1.15,.20,.028,'C28A50')
            for xx in (-.28,0,.28):
                rect('wood ladle handle',xx, .14,1.20,.021,.40,.047,'745741',.013)
                soft('ladle bowl',xx,-.06,1.18,.037,.099,.031,'BC9D75')
        elif index==2:
            legs(.65,'98714D');rect('trestle tabletop',0,0,.75,.94,.94,.14,'CB9B68',.045)
            for xx in (-.31,.05,.33):bowl('hawker enamel plate',xx,0,.87,.165,.04,'A8C8AB')
        elif index==3:
            counter('9D7752','B99768')
            for xx,colour in [(-.32,'C56E3B'),(0,'BFA547'),(.32,'857E52')]:
                soft('ginger turmeric or chillies',xx,0,1.04,.14,.35,.21,colour)
        else:
            counter('709F99','BDD1BC')
            for j in range(5):
                xx=(j-2)/6
                soft('ice packed fish',xx,0,.96,.056,.35,.091,'7D9896')
                soft('fish tail',xx,-.26,.97,.059,.103,.069,'638784')
    elif stage==5:
        if index==1:
            counter('535F73','B8B5A5')
            for xx,tint in [(-.30,'BC6973'),(0,'658F9A'),(.30,'D6AA68')]:
                bowl('offset ink can',xx,0,1.07,.22,.39,tint)
                bowl('can lid',xx,0,1.28,.23,.052,'B7C3B8')
        elif index==2:
            counter('A58E74','D9C6AA',.60)
            for i,col in enumerate(['BEB0BB','8DA2B4','AEA58B']):
                rect('architecture scale model',(i-1)*.23,0,.81+.065*i,.16,.33,.32+.13*i,col)
        elif index==3:
            counter('586A70','8CA29D',.66)
            for xx in (-.28,.28):
                rect('mixing monitor',xx,-.13,1.11,.34,.13,.55,'46555C')
                rect('waveform display',xx,-.049,1.12,.29,.038,.43,'77A9A0')
                for j,h in enumerate((.08,.15,.27,.19,.095)):
                    rect('signal meter',xx+(j-2)*.043,-.025,1.01+h*.5,.028,.014,h,'CBD7AB',.005)
            for j in range(7):rect('desk fader',(j-3)*.074,.26,.77,.036,.23,.05,'CED1B6')
        else:
            rect('bridge planter',0,0,.34,.95,.90,.65,'81999B')
            for xx in (-.28,0,.28):soft('ornamental grass',xx,0,.94,.15,.31,.43,'7C9F87')
    elif stage==6:
        if index==1:
            counter('B48684','E6C7A8',.69)
            soft('oval mirror frame',0,-.28,1.21,.29,.067,.54,'BB976A')
            soft('dressing mirror',0,-.19,1.21,.25,.046,.47,'A1C0BE')
            for xx in (-.31,.31):bowl('powder jar',xx,.11,.84,.14,.15,'CAABBB')
            for xx in (-.31,.31):bowl('brushed brass lid',xx,.11,.93,.145,.035,'CEA977')
            rect('vanity drawer handle',0,.47,.50,.26,.056,.049,'CBA774')
        elif index==2:
            counter('8A987F','BEAC89',.66)
            for j,tint in enumerate(['C5919B','DBB898','A79EAF','E4C5B6']):
                xx=(j-1.5)*.21
                bowl('cut flower bucket',xx,0,.92,.19,.36,'A9B9AA')
                soft('fresh dahlias',xx,0,1.17,.135,.25,.21,tint)
        elif index==3:
            for xx in (-.29,.29):
                bowl('stone urn foot',xx,0,.20,.25,.38,'B6B298')
                soft('footed urn',xx,0,.67,.16,.32,.33,'D2C4A0')
                soft('clipped myrtle',xx,0,1.05,.18,.39,.31,'829D78')
        else:
            legs(.70,'9C7258');rect('tea banquet table',0,0,.78,.96,.89,.15,'AE7767',.06)
            rect('embroidered runner',0,0,.87,.33,.93,.025,'E4C494')
            for xx in (-.28,.28):bowl('tea service',xx,0,.97,.17,.14,'E9CEAE')
    elif stage==7:
        if index==1:
            for xx in (-.31,0,.31):
                bowl('wash chemical drum',xx,0,.52,.32,1.04,'648B89')
                bowl('recessed end cover',xx,0,1.052,.276,.03,'8FAAA0')
                bowl('drum bung',xx+.035,.08,1.077,.055,.031,'596C68')
                for z in (.25,.78):bowl('drum band',xx,0,z,.335,.056,'A3ABA0')
        elif index==2:
            rect('freight pallet',0,0,.12,.95,.94,.24,'B09871')
            for j,xx in enumerate([-.27,.22]):rect('webbed cargo crate',xx,0,.61,.41,.79,.78,'AF906B' if j else 'BB9D72')
            for xx in (-.36,-.16,.13,.33):rect('courier strap',xx,0,1.026,.031,.80,.05,'635E50')
        elif index==3:
            legs(.75,'686F6B');rect('dispatch desk',0,0,.81,.96,.93,.13,'B3A58B')
            rect('dispatch terminal',-.25,-.11,1.12,.38,.20,.45,'61787C')
            rect('dispatch screen',-.25,.003,1.14,.31,.035,.35,'9CB4A7')
            for k in range(3):rect('job tickets',.22,.12,.92+k*.025,.30,.39,.027,'E2D8B8')
        else:
            counter('A6B5AB','D7DBCD',1.29)
            for xx in (-.29,0,.29):
                rect('insulated reefer door',xx,.458,.66,.27,.044,1.10,'C2CDC1')
                rect('refrigeration hinge',xx+.09,.49,.83,.025,.035,.31,'69817E')
    else:
        if index==1:
            for xx in (-.27,.27):
                bowl('opera drum foot',xx,0,.24,.26,.39,'80675B')
                bowl('painted barrel drum',xx,0,.69,.37,.68,'AA6358')
                bowl('taut drum skin',xx,0,1.065,.38,.085,'DBBD95')
        elif index==2:
            legs(.74,'8E715B');rect('scenic workbench',0,0,.81,.95,.9,.15,'AF9677')
            for j,tint in enumerate(['698E88','AE6A62','CFAC6D']):
                bowl('colour pot',(j-1)*.23,.10,1,.14,.26,tint)
            rect('scenery panel',0,-.32,1.25,.85,.10,.74,'B6AF8C')
            soft('painted moon',.17,-.253,1.39,.096,.025,.18,'DCCE9C')
            for j,tint in enumerate(('A75F4D','6E9389','C29B60')):
                bowl('scenic paint pot',-.29+j*.18,.12,1.015,.114,.245,tint)
                bowl('paint tin lip',-.29+j*.18,.12,1.14,.117,.027,'D1C5AA')
        elif index==3:
            for xx in (-.25,.25):
                rect('tour case',xx,0,.52,.46,.92,.91,'6D6D78',.057)
                for q in (-.14,.14):rect('case rail',xx+q,0,.53,.032,.94,.94,'B8B3A3')
        elif index==4:
            for xx in (-.42,.42):rect('wardrobe stand',xx,0,.85,.035,.09,1.69,'977B69')
            rect('costume rod',0,0,1.66,.87,.07,.067,'B89975')
            for j,tint in enumerate(['9C5C63','70938E','CAA56F','95819C']):
                xx=(j-1.5)*.20
                soft('hanging stage costume',xx,0,1.01,.092,.21,.48,tint)
                soft('embroidered epaulet',xx,0,1.44,.118,.22,.088,'C7A67C')
        else:
            rect('promenade case plinth',0,0,.31,.92,.88,.62,'9A8073')
            for xx in (-.29,0,.29):
                soft('paper lantern',xx,0,.99,.15,.32,.29,'CB8D72' if xx else 'DAAC72')

def core_frontage(stage):
    """Where the original loading floor meets the north site boundary, retain its
    full skyline. On other plans hang features only on solid authored partitions.
    """
    from venues import curtains,elevator_elevation,floral_arch,print_frame,shutter,stall_canopy,wall
    n=stage['id']
    if stage['field']['y']==0:
        if n==1:
            wall('estate living room',5,-.14,10.0,.27,2.32,'F1C39D','76A392','EFD5B1')
            for x in (1.85,5.68):
                pane(x,.02,1.49,2.02,1.18,'ivory')
                curtains(x,.10,1.49,2.27,1.18,'94C4AD')
            print_frame(8.27,.07,1.48,1.30,1.03,('F4D694','D88C62','78A593'))
        elif n==4:
            for i in range(3):
                stall_canopy(1.62+i*3.70,-.12,3.42,1.02,['C95740','D2A052','3D9087'][i])
            garland(5.5,-.57,2.65,11.4,['E7B768','D47A5E','ECCA85'])
        elif n==6:
            for i in range(14):
                dot('reception drapery',.34+i*.76,-.20,1.33,.44,.21,1.39,'C190A2' if i%2 else 'E6B6AC')
            floral_arch(5.3,-.19)
        elif n==7:
            for x in (2.56,7.35):shutter(x,-.11,4.43)
            for x in (.44,4.98,9.52):
                block('warehouse portal',x,-.14,1.5,.27,.29,3,'4F7780')
                stick('roof knee',(x,-.08,2.25),(x+.69,-.08,2.92),.07,'BF8B61')
            block('warehouse roof plate',5,-.37,3.05,10.08,.8,.16,'668F92')
    for r in stage['walls']:
        if not r['tag'].startswith('venue-') or r['w']<2.4 or abs(r['y'])>.18 or r['x']<0:continue
        left,width=r['x'],r['w']
        for i in range(max(1,int(width/3.5))):
            x=left+width*(i+.5)/max(1,int(width/3.5))
            if x>15:continue
            if n==2:
                pane(x,-.13,1.29,1.19,.82,'cream')
                for side in (-1,1):
                    block('arcade shutter',x+side*.79,.14,1.31,.29,.11,.97,'477E77')
                    for j in range(4):block('wood louvre',x+side*.79,.21,1.0+j*.18,.24,.035,.055,'9BB599')
            elif n==3 and x<10:
                elevator_elevation(x,.095)
            elif n==8:
                block('scenery dock pelmet',x,.06,1.86,min(2.4,width-.2),.19,.26,'91585F')
                for j in (-1,0,1):dot('prop bay lamp',x+j*.57,.17,1.73,.110,.075,.11,'E8C885')

def floor_details(stage,room,index):
    """Flat inlays communicate the room's function without changing its collision surface."""
    x,y,w,h=(room[k] for k in ('x','y','w','h'))
    cx,cy=x+w*.5,y+h*.5
    if stage==1 and index==1:
        # A patterned bedside dhurrie under the packing area.
        slab('woven dhurrie',cx-w*.25,cy-h*.20,w*.50,h*.40,'739D91',.069,.012)
        for i in range(6):
            line(cx,cy-h*.17+i*h*.067,w*.46,.042,'BED1B6',.079)
    elif stage==2 and index==1:
        for q in range(math.floor(w/1.40)):
            block('arcade encaustic star',x+.7+q*1.40,cy,.071,.38,.38,.009,'377E76',0,math.pi/4)
            block('tile centre',x+.7+q*1.40,cy,.078,.17,.17,.008,'F1C994',0,math.pi/4)
    elif stage==3 and index in (0,2):
        for j,tint in enumerate(['4B8288','C39C56']):
            line(cx+(j-.5)*.21,cy,.094,h-.77,tint,.067)
        for left in (-1,1):
            for yy in (-1,1):
                xx=cx+left*w*.25;yc=cy+yy*h*.24
                line(xx,yc,.66,.095,'ECDFB9',.067)
                line(xx-left*.28,yc+yy*.25,.095,.52,'ECDFB9',.067)
    elif stage==4 and index==1:
        # A large eight-point paving medallion visually separates the open night square.
        for turn in (0,math.pi/4):
            block('paving medallion',cx,cy,.061,2.80,2.80,.015,'BD8C68',0,turn)
        for turn in (0,math.pi/4):
            block('ochre ceramic star',cx,cy,.074,1.90,1.90,.015,'D9AF79',0,turn)
        disc('square centre stone',cx,cy,.091,.60,.013,'CA9A6B')
    elif stage==5 and index==0:
        # Tricolour registration bars painted into the press-room floor.
        for row,col in enumerate(['5A919C','AE7185','C8AA67']):
            line(cx,cy+h*.26+row*.12,w*.48,.075,col,.068)
        for side in (-1,1):
            xx=cx+side*w*.27
            line(xx,cy+h*.275,.50,.051,'B9B7C5',.069)
            line(xx,cy+h*.275,.051,.50,'B9B7C5',.069)
    elif stage==5 and index==3:
        for j in range(int(w/1.55)):
            xx=x+.82+j*1.55
            block('skybridge glass light',xx,cy,.071,1.04,h*.56,.012,'8BB6B7')
            line(xx,cy,.052,h*.56,'6E8E94',.082)
    elif stage==6 and index in (2,3):
        # Laurel petals are inset below the walking surface in the wedding cloister.
        for at in (-.24,.24):
            yy=cy+at*h
            for petal in range(8):
                a=petal*math.tau/8
                block('marquetry petal',cx+.61*math.cos(a),yy+.61*math.sin(a),.068,
                      .39,.15,.014,'C5A680' if index==2 else 'D2BDC4',.019,a)
            disc('wreath centre',cx,yy,.069,.23,.012,'D2B68D')
    elif stage==7 and index==0:
        for j in range(math.floor(w/.75)):
            block('wash trench drain grate',x+.5+.75*j,cy+h*.25,.065,.65,.27,.015,'617D80')
            for k in (-1,0,1):
                line(x+.5+.75*j+k*.18,cy+h*.25,.037,.24,'98AB9F',.078)
    elif stage==8 and index in (0,1):
        # Stage blocking and carpenters' set-out marks, with the centreline at the fly rail.
        for side in (-1,1):
            xx=cx+side*w*.27
            for end in (-1,1):
                yy=cy+end*h*.25
                line(xx,yy,.57,.054,'DFC286',.071)
                line(xx-side*.26,yy+end*.18,.052,.41,'DFC286',.071)
        if index==0:
            for q in range(int(w/.8)):
                disc('brass footlight socket',x+.45+.8*q,y+h-.42,.071,.086,.019,'D5B077')

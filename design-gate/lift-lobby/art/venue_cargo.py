"""Original moving loads, modelled at the scale of a carryable carton or crate."""
from math import cos, pi, sin
from mathutils import Matrix, Vector
from models import ball, box, cyl, rod


def tray(wood, rim):
    box('supporting tray', (0, 0, .082), (.94, .72, .164), wood)
    for x in (-.44, .44):
        box('end grain', (x, 0, .19), (.064, .72, .21), rim)
    for y in (-.32, .32):
        box('raised lip', (0, y, .18), (.91, .064, .19), rim)


def laundry():
    box('woven hamper', (0, 0, .30), (.90, .69, .60), 'oak', .08)
    for z in (.12, .26, .40, .54):
        box('rush binding', (0, 0, z), (.92, .71, .038), 'ply')
    for x in (-.33, -.17, 0, .17, .33):
        for y in (-.348, .348):
            box('vertical cane', (x, y, .31), (.035, .023, .55), 'cream')
    for i, shade in enumerate(('teal', 'foam', 'brick')):
        box('folded quilt', (-.06 + i*.018, .025, .625+i*.079), (.75-i*.05, .57-i*.046, .11), shade, .05)
    for x in (-.43,.43):
        box('leather hamper grip',(x,0,.47),(.07,.27,.105),'wood',.028)
    for x in (-.23, .18):
        box('woven quilt stripe', (x, .025, .838), (.065, .48, .016), 'blush')


def kopi():
    tray('ply','wood')
    for x, col in ((-.235, 'teal'), (.235, 'brick')):
        cyl('enamel coffee tin', (x, 0, .43), .199, .48, col)
        for z in (.22,.46,.68):
            cyl('enamel rolled band', (x, 0, z), .204, .038, 'cream')
        box('roaster paper label',(x,-.194,.43),(.22,.033,.17),'ivory',.015)
        ball('printed coffee bean',(x,-.218,.43),(.059,.014,.038),'wood',(0,-.48,0))
        cyl('domed lid', (x, 0, .706), .184, .055, 'metal')
        rod('bail', (x-.10,0,.73),(x-.10,0,.80),.021,'navy')
        rod('bail', (x+.10,0,.73),(x+.10,0,.80),.021,'navy')
        rod('bail grip', (x-.10,0,.80),(x+.10,0,.80),.027,'wood')


def post():
    box('blue mail tote', (0,0,.31), (.94,.72,.62), 'blue', .08)
    for y in (-.36,.36):
        box('white route band',(0,y,.34),(.87,.026,.13),'cream')
        box('route marker',(-.23,y*1.035,.34),(.21,.024,.13),'orange')
    for x in (-.45,.45):
        box('rolled rim',(x,0,.62),(.06,.73,.08),'navy')
    for i, (x,angle) in enumerate(((-.24,.18),(.04,-.10),(.27,.08))):
        box('postal packet',(x,.015,.67+i*.028),(.25,.58,.13),'oak' if i%2 else 'ivory',.02,(0,0,angle))
        box('corner postage stamp',(x+.051,.18,.743+i*.028),(.087,.105,.013),'mint',.003,(0,0,angle))
        box('postage strip',(x,.015,.741+i*.028),(.07,.50,.014),'brick',.003,(0,0,angle))


def tiffin():
    tray('navy','teal')
    for x, col in ((-.22,'mint'),(.22,'rose')):
        for i in range(3):
            z=.25+.15*i
            cyl('enamel tier',(x,0,z),.19,.148,col)
            cyl('tier rim',(x,0,z+.061),.20,.024,'cream')
        box('vertical hasp',(x,-.19,.45),(.046,.035,.39),'metal',.012)
        box('over-centre clasp',(x,-.213,.53),(.082,.025,.112),'gold',.013)
        cyl('lid',(x,0,.656),.20,.07,col)
        for dx in (-.15,.15):
            rod('folding handle',(x+dx,0,.67),(x+dx,0,.78),.019,'metal')
        rod('handle grip',(x-.15,0,.78),(x+.15,0,.78),.024,'navy')


def print_drum():
    box('cassette base',(0,0,.24),(.92,.72,.46),'navy',.065)
    for x in (-.37,.37):
        box('cassette bearing',(x,0,.48),(.13,.62,.50),'blue',.065)
    cyl('vermilion ink drum',(0,0,.54),.24,.66,'brick',(0,pi/2,0))
    for x in (-.29,.29):
        cyl('drum end band',(x,0,.54),.25,.045,'gold',(0,pi/2,0))
    for x in (-.15,0,.15):
        cyl('registration stripe',(x,0,.54),.242,.047,'rose',(0,pi/2,0))
    box('white index card',(0,-.369,.24),(.43,.016,.15),'cream')
    for x in (-.10,0,.10):
        box('registration bars',(x,-.38,.24),(.041,.012,.10),'ink')


def tea_chest():
    box('red lacquer chest',(0,0,.37),(.94,.72,.74),'brick',.055)
    box('lid reveal',(0,0,.59),(.95,.73,.035),'navy')
    box('vermilion lid',(0,0,.69),(.95,.73,.15),'B64235',.06)
    for x in (-.33,.33):
        box('brass lid strap',(x,0,.768),(.047,.65,.018),'gold')
        box('brass toggle',(x,-.366,.56),(.12,.026,.19),'gold')
    for x in (-.442,.442):
        for y in (-.332,.332):
            box('brass case corner',(x,y,.10),(.082,.079,.19),'gold',.018)
    for j in range(5):
        a=j*2*pi/5
        ball('inlaid plum blossom',(cos(a)*.09,sin(a)*.09,.774),(.075,.059,.012),'ivory',(0,0,a))
    cyl('flower centre',(0,0,.785),.034,.014,'gold')


def refrigerant():
    tray('navy','metal')
    for x,col in ((-.25,'teal'),(.24,'gold')):
        cyl('service bottle',(x,.025,.41),.161,.39,col)
        ball('tank shoulder',(x,.025,.60),(.161,.161,.105),col)
        cyl('brass valve',(x,.025,.718),.048,.09,'gold')
    for x in (-.25,.24):
        cyl('bottle identification band',(x,.025,.45),.165,.075,'ivory')
    rod('manifold',(-.26,-.12,.67),(.26,-.12,.67),.039,'brick')
    for x in (-.20,.20):
        cyl('gauge bezel',(x,-.18,.72),.103,.054,'navy',(pi/2,0,0))
        cyl('dial',(x,-.218,.72),.082,.018,'white',(pi/2,0,0))
        rod('needle',(x,-.23,.72),(x+.033,-.23,.769),.010,'brick')


def gong():
    tray('wood','brick')
    for x in (-.37,.37):
        box('lacquered stand',(x,0,.50),(.069,.11,.65),'brick')
        rod('stand brace',(x,-.25,.21),(x,0,.45),.025,'oak')
    rod('gong rail',(-.44,0,.81),(.44,0,.81),.042,'oak')
    for x in (-.14,.14):
        rod('suspension cord',(x,0,.78),(x,0,.64),.018,'navy')
    cyl('bronze gong',(0,0,.46),.267,.062,'gold',(pi/2,0,0))
    cyl('hammered bronze field',(0,-.037,.46),.212,.020,'BA925C',(pi/2,0,0))
    ball('central boss',(0,-.055,.46),(.106,.053,.106),'oak')
    rod('beater',(.23,-.17,.19),(.32,-.18,.51),.023,'wood')
    ball('wrapped mallet',(.32,-.18,.52),(.052,.052,.069),'rose')


def steamers():
    tray('oak','ply')
    for x,r in ((-.19,.25),(.23,.17)):
        for i in range(3):
            z=.26+i*.13
            cyl('bamboo steamer basket',(x,0,z),r,.124,'ply')
            cyl('bound rim',(x,0,z+.055),r+.014,.026,'oak')
        for j in range(7):
            y=(j-3)*r*.235
            box('woven lid slat',(x,y,.601),(2*(r*r-y*y)**.5,.041,.041),'oak' if j%2 else 'ply')
        for sign in (-1,1):
            box('crosswoven bamboo strip',(x+sign*r*.32,0,.626),(.029,r*1.59,.019),'C8A475',.005)
        rod('lid handle',(x-.082,0,.632),(x+.082,0,.632),.03,'wood')


def crockery():
    box('crockery case',(0,0,.29),(.94,.72,.56),'teal',.045)
    for side in (-1,1):
        box('wooden corner guard',(side*.43,0,.30),(.08,.74,.59),'wood')
        box('brass latch',(side*.24,-.37,.43),(.10,.025,.17),'gold')
    box('padded insert',(0,0,.57),(.82,.64,.075),'ivory')
    for i in range(6):
        x=(i-2.5)*.119
        cyl('porcelain plate',(x,0,.60),.236,.070,'ivory',(0,pi/2,0))
        cyl('cobalt rim',(x+.039,0,.60),.221,.012,'blue',(0,pi/2,0))
        cyl('porcelain face',(x+.047,0,.60),.197,.012,'ivory',(0,pi/2,0))
    for i in range(5):
        a=i*2*pi/5
        ball('cobalt petal',(.355,.08*cos(a),.60+.08*sin(a)),(.012,.035,.042),'blue',(a,0,0))


LOADS = (laundry,kopi,post,tiffin,print_drum,tea_chest,refrigerant,gong,steamers,crockery)

KINDS = ('box','crate','box','crate','box','box','crate','crate','box','crate')


def transport_envelope(members, label, catalogue):
    """Fit hand contacts and the top stacking surface to the simulated transport body."""
    kind = KINDS[int(label.split('-')[-1])-1]
    load = catalogue[kind]
    extent = (load['w'],load['h'],.854 if kind=='box' else .859)
    points = [matrix @ v.co for obj,matrix in members for v in obj.data.vertices]
    lo = Vector([min(p[i] for p in points) for i in range(3)])
    hi = Vector([max(p[i] for p in points) for i in range(3)])
    offset = Vector((-(lo.x+hi.x)/2,-(lo.y+hi.y)/2,-lo.z))
    scale = Matrix.Diagonal(Vector((*[extent[i]/(hi[i]-lo[i]) for i in range(3)],1)))
    fitted = scale @ Matrix.Translation(offset)
    return [(obj,fitted @ matrix) for obj,matrix in members]

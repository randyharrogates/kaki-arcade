"""TR-041 finished-food renderer. The Timber stock renderer uses the raw models."""
import math
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import items as kitchen

# Centre, breadth, length and angle for successive cuts, proceeding from the
# breast's narrow tip to its thick end. Dimensions are in the item rig's units.
SLICES = (
    (-.155, -.040, .059, .147, .219, -35),
    (-.052, -.027, .087, .176, .278, -21),
    ( .053,  .000, .110, .189, .317,   4),
    ( .144,  .039, .131, .165, .249,  26),
)
# The shoulder is broad beneath the skin and the meat tapers at its free end.
OUTLINE = ((-.30,-1), (.22,-.94), (.49,-.62), (.85,-.17), (1,.30),
           (.85,.68), (.39,.94), (-.23,1), (-.80,.77), (-.94,.40),
           (-.82,-.12), (-.67,-.55))


def poached_cut(x, y, z, width, length, degrees, offset, scale):
    # A lean asymmetric cross-section with a shallow curved cap of skin.
    # Each ring describes the same physical slice from its underside to its
    # cut face. Only the convex shoulder at the back retains golden skin.
    vertices = []
    for radius, shift_y, height in ((.83,0,-.052), (1,0,-.026), (.96,0,.020), (.73,-.13,.034)):
        vertices.extend((u*width*.5*radius,(v*radius+shift_y)*length*.5,height)
                        for u,v in OUTLINE)
    n = len(OUTLINE)
    faces, colors = [tuple(reversed(range(n)))], [0]
    for ring in range(3):
        for i,(_,v) in enumerate(OUTLINE):
            j=(i+1)%n
            faces.append((ring*n+i,ring*n+j,(ring+1)*n+j,(ring+1)*n+i))
            cap = v+OUTLINE[j][1] > .85
            colors.append(2 if cap and ring>0 else 1 if ring==2 else 0)
    faces.append(tuple(range(3*n,4*n)))
    colors.append(1)
    # Short branching seams in the cut face follow the breast fibres.
    # Taper both ends so the seams break up as the portion gets smaller.
    for shift in (-.21,.22):
        first = len(vertices)
        for u,v in ((-.65,.20),(-.16,-.06),(.40,-.25),(.08,-.05),(-.14,.07)):
            vertices.append((u*width*.5,(v+shift)*length*.5,.0345))
        faces.append(tuple(range(first,first+5)))
        colors.append(3)
    mesh = kitchen.bpy.data.meshes.new('Poached breast cross-section')
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    obj = kitchen.bpy.data.objects.new('Poached breast slice',mesh)
    kitchen.bpy.context.collection.objects.link(obj)
    obj.parent=kitchen.model
    obj.location=tuple(a+b*scale for a,b in zip(offset,(x,y,z)))
    obj.rotation_euler.z=math.radians(degrees)
    obj.scale=(scale,)*3
    for color in ('#9B795E','#F2DAC1','#D3A157','#CCAA91'):
        mesh.materials.append(kitchen.material(color))
    for face,index in zip(mesh.polygons,colors):
        face.material_index=index


base_ingredient = kitchen.ingredient
base_portion = kitchen.portion


def kaya_sandwiches():
    """Two cut toast fingers, showing the filling on the cut face."""
    for center, angle in ((-.126, -.10), (.117, .075)):
        start = set(kitchen.model.children)
        for height in (.047, .134):
            kitchen.box((0, 0, height), (.216, .336, .077), '#A7602B')
            kitchen.box((0, -.164, height+.004), (.175, .016, .043), '#E7C689')
        kitchen.box((0, 0, .089), (.211, .338, .023), '#79914A')
        kitchen.box((0, -.018, .105), (.190, .313, .015), '#EDC164')
        kitchen.box((0, 0, .174), (.182, .297, .018), '#DDAB62')
        for x, y in ((-.047, -.095), (.012, -.040), (-.031, .031), (.040, .102)):
            kitchen.ball((x, y, .184), (.042, .025, .005), '#A77039')
        # Expose a little kaya at the cut edge, where it reads even on a small plate.
        kitchen.ball((.028, -.166, .091), (.064, .019, .014), '#89A352')
        for obj in set(kitchen.model.children)-start:
            x, y = obj.location.x, obj.location.y
            obj.location.x = center+x*math.cos(angle)-y*math.sin(angle)
            obj.location.y = x*math.sin(angle)+y*math.cos(angle)
            obj.rotation_euler.z += angle


def laksa_noodles():
    """Overlapping curved white rice noodles with exposed orange broth between loops."""
    for j, (cx,cy,angle) in enumerate(((-.055,.052,.23),(.043,-.035,-.37),(-.01,-.005,.82))):
        points = []
        for i in range(28):
            t = i/27
            theta = t*math.pi*1.73+j*.51
            x = (.162+.021*math.sin(theta*2))*math.cos(theta)
            y = .104*math.sin(theta)
            points.append((cx+x*math.cos(angle)-y*math.sin(angle),
                           cy+x*math.sin(angle)+y*math.cos(angle),
                           .026+j*.021+.013*math.sin(t*math.tau)))
        kitchen.strand(points, ('#F5DCB0','#EAC496','#FFF0CA')[j], .026)


def ingredient(ident, state, offset=(0,0,0), scale=1, serving=False):
    if (ident,state) == ('chicken','chopped'):
        for part in SLICES:
            poached_cut(*part,offset,scale)
        return
    start = set(kitchen.model.children)
    if (ident,state) == ('chicken','raw'):
        # This kitchen only slices the chicken before service. The uncut
        # portion is already poached; its pale skin matches the supply tray.
        body = kitchen.ball((-.036,.015,.098), (.164,.207,.098), '#E8CFAD')
        body.rotation_euler.z = -.33
        tip = kitchen.ball((.047,-.090,.080), (.114,.142,.072), '#E8CFAD')
        tip.rotation_euler.z = -.39
        cap = kitchen.ball((-.056,.044,.139), (.142,.166,.062), '#D8B57E')
        cap.rotation_euler.z = -.33
    elif (ident,state) == ('bread','spread'):
        kaya_sandwiches()
    elif (ident,state) == ('noodles','cooked'):
        laksa_noodles()
    else:
        return base_ingredient(ident,state,offset,scale,serving)
    for obj in set(kitchen.model.children)-start:
        obj.location = kitchen.Vector(offset)+obj.location*scale
        obj.scale *= scale


def portion(ident, state, placed=False):
    if ident != 'rojak-dressing':
        return base_portion(ident, state, placed)
    # A tossed, dressed cap among the existing pineapple, jicama and cucumber
    # portions. Each glazed chunk retains an exposed cut face and peanut crumbs.
    start = set(kitchen.model.children)
    dough, _, _ = kitchen.rojak_topping()
    for loc, size, angle in dough:
        fritter = kitchen.box(loc, size, '#AE6C38')
        fritter.rotation_euler.z = angle
    for i, (food, (x,y,z), size, colour, angle) in enumerate(kitchen.rojak_mix()):
        x, y = x*1.32, y*1.32
        chunk = kitchen.box((x,y,z), (size[0]*1.48,size[1]*1.32,size[2]), colour)
        chunk.rotation_euler.z = angle
        patch = kitchen.ball((x-.012,y+.008,z+.032), (.073,.052,.018), '#503022')
        patch.rotation_euler.z = angle
        for dx,dy,shade in ((-.017,.008,'#DDB26F'),(.014,-.012,'#CB9455')):
            bit = kitchen.box((x+dx,y+dy,z+.046), (.029,.021,.015), shade)
            bit.rotation_euler.z = angle+i*.7
    # The front edge of the sauce connects the pieces into one tossed plate.
    for x,y,angle in ((-.07,-.075,.38),(.058,.030,-.65),(-.018,.082,.60)):
        glaze = kitchen.ball((x,y,.047), (.090,.045,.018), '#66331E')
        glaze.rotation_euler.z = angle
    _, offset, scale = kitchen.PORTIONS[ident]
    for obj in set(kitchen.model.children)-start:
        obj.location *= scale
        obj.scale *= scale
        if placed:
            obj.location += kitchen.Vector(offset)


def main():
    kitchen.ingredient=ingredient
    kitchen.portion=portion
    kitchen.main()


if __name__ == '__main__':
    try:
        main()
    except Exception:
        import traceback
        traceback.print_exc()
        sys.stdout.flush()
        sys.stderr.flush()
        sys.exit(1)

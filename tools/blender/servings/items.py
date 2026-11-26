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


def ingredient(ident, state, offset=(0,0,0), scale=1, serving=False):
    if (ident,state) != ('chicken','chopped'):
        return base_ingredient(ident,state,offset,scale,serving)
    for part in SLICES:
        poached_cut(*part,offset,scale)


def main():
    kitchen.ingredient=ingredient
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

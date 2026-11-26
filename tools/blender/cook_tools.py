"""TR-060: silhouette-corrected work poses for the two foreshortened views."""
import math
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent))
import cook_poses as C


def jobs(existing):
    """Scope this entry point's content stamp to the clips it renders."""
    for job in existing:
        if job['id'] in ('cook-body-chop', 'cook-body-extinguish'):
            job['script'] = 'cook_tools.py'
            job['extraInputs'].append('tools/blender/cook.py')
    return existing


def tool_angles(action, frame, direction):
    # The hips and feet follow the facing direction. Turn the shoulders into a
    # three-quarter working stance to show the rigid tool on the camera side.
    if (action, direction) == ('chop', 'se'):
        # Same raise at sample 1 and planted strike from sample 3 as D-172.
        rise = (0, 1, .5, 0, 0, 0)[frame]
        low, high = (-54, -3, -12), (-165, -64, -54)
        wrist = [a+(b-a)*rise for a,b in zip(low, high)]
        return -30, wrist
    if (action, direction) == ('extinguish', 'e'):
        # The original spine keys still sweep +/-25 degrees; the nozzle leads
        # the hand towards the fire throughout that sweep.
        return -60, (-56, 32, -22)
    return None


if __name__ == '__main__':
    from mathutils import Euler, Matrix, Vector
    import cook

    base_pose = cook.pose

    working_clips = {}

    def pose(rig, actions, action, frame, direction):
        facing = C.DIRECTIONS[direction]
        if tool_angles(action, frame, facing) is None:
            return base_pose(rig, actions, action, frame, direction)
        if action not in working_clips:
            # Cycles re-evaluates the active action when it renders a frame.
            # Key the corrected rotations in a direction-specific action copy.
            clip = actions[action].copy()
            clip.name = f'{action}-{facing}'
            rig.animation_data.action = clip
            rig.animation_data.action_slot = clip.slots[0]
            for index in range(C.ACTIONS[action]['count']):
                turn, wrist = tool_angles(action, index, facing)
                sampled = C.sample(action, index)
                # Local Y of the vertical spine bone is the cook's up axis.
                spine = Matrix.Rotation(math.radians(turn), 3, 'Y') @ Euler(sampled['spine'][1]).to_matrix()
                sampled['spine'] = (sampled['spine'][0], tuple(spine.to_euler()), C.ONE)
                sampled = C.upright_head(sampled)
                for name, rotation in [('spine', sampled['spine'][1]),
                                       ('head_socket', sampled['head_socket'][1]),
                                       ('arm_r', tuple(map(math.radians, wrist)))]:
                    bone = rig.pose.bones[name]
                    bone.rotation_euler = rotation
                    bone.keyframe_insert('rotation_euler', frame=index+1, group=name)
            working_clips[action] = {**actions, action: clip}
        base_pose(rig, working_clips[action], action, frame, direction)

    def mesh_centre(obj):
        # Applying transforms on the bevelled boxes bakes their world offset
        # into vertex coordinates. Their object origins are outside the mesh.
        corners = [obj.matrix_world @ Vector(v) for v in obj.bound_box]
        return sum(corners, Vector((0, 0, 0))) / len(corners)

    base_record = cook.frame_record

    def frame_record(rig, ident, folder, heads=False):
        record = base_record(rig, ident, folder, heads)
        if heads or ident.endswith('-mask'):
            return record
        action, direction, index = ident.split('-')
        if tool_angles(action, int(index), direction) is not None:
            # Source-only landmark for composited pixel tests. Only the actual
            # spray nozzle and existing rig anchors go into the runtime atlas.
            wrist = cook.empty_world(cook.HANDS['r'])
            if action == 'chop':
                mesh = max(cook.PROPS['knife'], key=lambda obj: (mesh_centre(obj)-wrist).length)
            else:
                mesh = max(cook.PROPS['extinguisher'], key=lambda obj: math.prod(obj.dimensions))
            record['toolCentre'] = cook.project(mesh_centre(mesh))
        return record

    cook.frame_record = frame_record
    cook.pose = pose
    cook.main()

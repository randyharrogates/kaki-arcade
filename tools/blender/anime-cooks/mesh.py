"""MakeHuman OBJ and garment fitting, in the source Y-up decimetre coordinates."""
from collections import defaultdict
import numpy as np


def obj(text):
    vertices, uv, faces, groups = [], [], [], defaultdict(set)
    group = 'mesh'
    for line in text.splitlines():
        p = line.split()
        if not p:
            continue
        if p[0] == 'v':
            vertices.append(tuple(map(float, p[1:4])))
        elif p[0] == 'vt':
            uv.append(tuple(map(float, p[1:3])))
        elif p[0] == 'g':
            group = p[1]
        elif p[0] == 'f':
            corners = [tuple(int(v)-1 for v in pair.split('/')[:2]) for pair in p[1:]]
            groups[group].update(v[0] for v in corners)
            for i in range(1,len(corners)-1):
                faces.append((group,(corners[0],corners[i],corners[i+1])))
    return np.asarray(vertices), np.asarray(uv), faces, groups


def fitted(mapping, body):
    points, anchors, scales = [], [], np.ones(3)
    for line in mapping.splitlines():
        row = line.split()
        if not row:
            continue
        if row[0] in ('x_scale','y_scale','z_scale'):
            axis='xyz'.index(row[0][0])
            scales[axis]=abs(body[int(row[1]),axis]-body[int(row[2]),axis])/float(row[3])
        if not row[0].isdigit():
            if points:
                break
            continue
        if len(row)==1:
            v=int(row[0]);points.append(body[v]);anchors.append(v)
        elif len(row)==9:
            ids=np.asarray(row[:3],int); blend=np.asarray(row[3:6],float)
            points.append(blend@body[ids]+np.asarray(row[6:],float)*scales)
            anchors.append(ids[blend.argmax()])
    return np.asarray(points), np.asarray(anchors)


def indexed(vertices, uv, faces, group=None):
    indices, corners, lookup = [], [], {}
    for name, face in faces:
        if group and name!=group:
            continue
        for pair in face:
            if pair not in lookup:
                lookup[pair]=len(corners);corners.append(pair)
            indices.append(lookup[pair])
    ids, tex=np.asarray(corners).T
    t=uv[tex].copy();t[:,1]=1-t[:,1]
    return vertices[ids],t,np.array(indices).reshape(-1,3),ids


def normals(v,faces):
    n=np.zeros(v.shape)
    area=np.cross(v[faces[:,1]]-v[faces[:,0]],v[faces[:,2]]-v[faces[:,0]])
    for column in faces.T:
        np.add.at(n,column,area)
    return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-8)

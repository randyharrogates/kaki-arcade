"""Bake each cook’s own captured kitchen transforms into named glTF action clips."""
import gzip
import json
import struct
import sys
from pathlib import Path

import numpy as np


def read(path):
    data=path.read_bytes()
    length=struct.unpack_from('<I',data,12)[0]
    return json.loads(data[20:20+length]),bytearray(data[28+length:])


def skeleton(doc,binary):
    skin=doc['skins'][0]
    acc=doc['accessors'][skin['inverseBindMatrices']]
    view=doc['bufferViews'][acc['bufferView']]
    nodes=skin['joints']
    rest=-np.frombuffer(binary,'<f4',count=len(nodes)*16,offset=view['byteOffset']).reshape(-1,16)[:,12:15].copy()
    parents={child:i for i,node in enumerate(nodes) for child in doc['nodes'][node].get('children',[])}
    return nodes,rest,[parents.get(node,-1) for node in nodes]


def quaternion(matrix):
    # Largest component method remains well-conditioned at 180 degree turns.
    m=matrix
    terms=np.array([1+2*m[i,i]-np.trace(m) for i in range(3)]+[1+np.trace(m)])
    i=int(np.argmax(terms)); q=np.zeros(4);q[i]=np.sqrt(max(0,terms[i]))*.5
    if i==3:
        for a,b,c in [(0,1,2),(1,2,0),(2,0,1)]:q[a]=(m[c,b]-m[b,c])/(4*q[i])
    else:
        j,k=(i+1)%3,(i+2)%3
        q[j]=(m[i,j]+m[j,i])/(4*q[i]);q[k]=(m[i,k]+m[k,i])/(4*q[i]);q[3]=(m[k,j]-m[j,k])/(4*q[i])
    return q/np.linalg.norm(q)


def local_motion(clip,rest,parents):
    frames=clip['frames']
    global_pose=np.array([f['bones'] for f in frames]).reshape(len(frames),-1,4,4).transpose(0,1,3,2).copy()
    global_pose[:,:,:3,3]+=np.einsum('fjik,jk->fji',global_pose[:,:,:3,:3],rest)
    for pose,frame in zip(global_pose,frames):
        placement=np.eye(4);placement[1,3]=frame['bob']/.72;placement[2,1]=frame['lean']
        pose[:]=placement@pose
    # glTF rotation channels are rigid. Keep measured joint origins in world
    # space, then localise against the rotation that will actually be exported.
    u,_,v=np.linalg.svd(global_pose[:,:,:3,:3])
    global_pose[:,:,:3,:3]=u@v
    local=global_pose.copy()
    for j,parent in enumerate(parents):
        if parent>=0:local[:,j]=np.linalg.inv(global_pose[:,parent])@global_pose[:,j]
    # Remove rest offsets. Poses in the file use translation-only rest joints.
    offsets=np.array([p if parents[j]<0 else p-rest[parents[j]] for j,p in enumerate(rest)])
    delta=local[:,:,:3,3]-offsets
    rot=local[:,:,:3,:3]
    q=np.array([[quaternion(m) for m in frame] for frame in rot])
    for i in range(1,len(q)):
        q[i,np.sum(q[i-1]*q[i],axis=-1)<0]*=-1
    return np.array([f['tick']/60 for f in frames]),delta,q


def animated(file,out,motions):
    doc,binary=read(file);nodes,rest,parents=skeleton(doc,binary)
    local=np.array([r if p<0 else r-rest[p] for r,p in zip(rest,parents)])
    def accessor(values,kind,bounds=False):
        a=np.asarray(values,dtype='<f4');binary.extend(bytes(-len(binary)%4))
        view=len(doc['bufferViews'])
        doc['bufferViews'].append({'buffer':0,'byteOffset':len(binary),'byteLength':a.nbytes})
        binary.extend(a.tobytes())
        entry={'bufferView':view,'componentType':5126,'count':len(a),'type':kind}
        if bounds:entry.update(min=[float(a.min())],max=[float(a.max())])
        doc['accessors'].append(entry)
        return len(doc['accessors'])-1
    doc['animations']=[]
    for label,(times,delta,rot) in motions:
        take={'name':file.stem.title()+' | '+label,'channels':[],'samplers':[]}
        clock=accessor(times,'SCALAR',True)
        for j,node in enumerate(nodes):
            for path,kind,values,changed in [
                ('rotation','VEC4',rot[:,j],np.max(abs(rot[:,j,:3]))>1e-5),
                ('translation','VEC3',local[j]+delta[:,j],np.max(abs(delta[:,j]))>1e-5)]:
                if not changed:continue
                take['channels'].append({'sampler':len(take['samplers']),'target':{'node':node,'path':path}})
                take['samplers'].append({'input':clock,'output':accessor(values,kind),'interpolation':'LINEAR'})
        doc['animations'].append(take)
    doc['buffers'][0]['byteLength']=len(binary)
    info=json.dumps(doc,separators=(',',':')).encode();info+=b' '*(-len(info)%4)
    out.write_bytes(struct.pack('<4sII',b'glTF',2,28+len(info)+len(binary))+struct.pack('<I4s',len(info),b'JSON')+info+struct.pack('<I4s',len(binary),b'BIN\0')+binary)


if __name__=='__main__':
    source,capture,dest=map(Path,sys.argv[1:4])
    selected=set(sys.argv[4:])
    dest.mkdir(parents=True,exist_ok=True)
    expected=set('cap uncle auntie makcik bun specs turban songkok mei nur kavi jun sora rani yue mina'.split())
    if {p.stem for p in source.glob('*.glb')}!=expected:raise ValueError('Expected all sixteen studio meshes')
    if selected-expected:raise ValueError('Unknown character')
    for file in sorted(source.glob('*.glb')):
        if selected and file.stem not in selected:continue
        _,rest,parents=skeleton(*read(file))
        with gzip.open(capture/(file.stem+'.json.gz'),'rt') as handle:
            clips=json.load(handle)
        motions=[(clip['label'],local_motion(clip,rest,parents)) for clip in clips]
        assert len(motions)==len(dict(motions))==33,file
        animated(file,dest/file.name,motions)

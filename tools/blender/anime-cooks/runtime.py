"""Bake a smaller indexed mesh for the kitchen camera while retaining the studio masters."""
import gzip,io,json,struct,sys
from pathlib import Path
import numpy as np
from PIL import Image
from glb import Character
from mesh import normals
src,out=map(Path,sys.argv[1:3])
out.mkdir(parents=True,exist_ok=True)
for file in sorted(src.glob('*.glb')):
    data=file.read_bytes();size=struct.unpack_from('<I',data,12)[0]
    doc=json.loads(data[20:20+size]);binary=memoryview(data)[28+size:]
    def view(i):
        v=doc['bufferViews'][i];return binary[v['byteOffset']:v['byteOffset']+v['byteLength']]
    def acc(i):
        a=doc['accessors'][i]
        return np.frombuffer(view(a['bufferView']),{5126:'<f4',5123:'<u2',5121:'u1'}[a['componentType']]).reshape(a['count'],-1)
    skin=doc['skins'][0];bones=skin['joints'];parents=[-1]*len(bones)
    for i,b in enumerate(bones):
        for child in doc['nodes'][b].get('children',[]):parents[bones.index(child)]=i
    m=Character(file.stem,[doc['nodes'][i]['name'] for i in bones],parents,-acc(skin['inverseBindMatrices'])[:,12:15])
    for mat in doc['materials']:
        prop=mat['pbrMetallicRoughness']
        if 'baseColorTexture' in prop:
            im=doc['images'][doc['textures'][prop['baseColorTexture']['index']]['source']]
            texture=Image.open(io.BytesIO(view(im['bufferView'])))
            detailed=mat['name'].startswith(('Painted ','Mei continuous side portrait'))
            texture.thumbnail((768,768) if detailed else (256,256),Image.Resampling.LANCZOS)
            m.material(mat['name'],texture,alpha='alphaMode' in mat)
        else:
            m.material(mat['name']);m.doc['materials'][-1]['pbrMetallicRoughness']=prop
    batches={}
    for mesh in doc['meshes']:
        p=mesh['primitives'][0]
        pos,normal,uv,joints,weights=[acc(p['attributes'][k]) for k in ('POSITION','NORMAL','TEXCOORD_0','JOINTS_0','WEIGHTS_0')]
        faces=acc(p['indices']).reshape(-1,3)
        # Partition at major UV breaks, dominant bone boundaries and changes in surface direction.
        cell=.024 if 'Anatomy' in mesh['name'] else .014
        key=np.column_stack((np.floor(pos/cell),np.floor(uv*16),np.floor((normal+1)*1.4),joints[:,0]))
        _,keep,ids=np.unique(key.astype('int32'),axis=0,return_index=True,return_inverse=True);ids=ids.ravel()
        faces=ids[faces];faces=faces[(faces[:,0]!=faces[:,1])&(faces[:,0]!=faces[:,2])&(faces[:,1]!=faces[:,2])]
        if not len(faces):continue
        size=np.bincount(ids)
        def mean(data):return np.column_stack([np.bincount(ids,weights=v)/size for v in data.T])
        pos=mean(pos);uv=mean(uv);n=mean(normal);n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-8)
        w=np.rint(weights[keep]*255);w[:,0]+=255-w.sum(axis=1)
        arrays=(np.round(pos*1000)/1000,np.round(n*127)/127,np.round(uv*1024)/1024,faces,joints[keep],w/255)
        material=p['material']
        batches.setdefault(material,[]).append(arrays)
    for material,pieces in batches.items():
        group=[]
        count=0
        def emit(group):
            offsets=np.cumsum([0]+[len(piece[0]) for piece in group[:-1]])
            arrays=[np.concatenate([piece[i]+offset if i==3 else piece[i]
                                    for piece,offset in zip(group,offsets)]) for i in range(6)]
            m.mesh(doc['materials'][material]['name'],*arrays,material)
        for piece in pieces:
            if group and count+len(piece[0])>65536:
                emit(group)
                group=[]
                count=0
            group.append(piece)
            count+=len(piece[0])
        emit(group)
    target=out/(file.stem+'.glb');m.save(target)
    target.with_suffix('.gz').write_bytes(gzip.compress(target.read_bytes(),mtime=0))

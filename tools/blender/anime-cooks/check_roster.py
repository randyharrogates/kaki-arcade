"""Validate exported glTF animation channels against the paired WebGL captures."""
import gzip
import json
from pathlib import Path
import sys

import numpy as np
from roster_actions import read,skeleton


def rotation(q):
    x,y,z,w=q.T
    return np.stack([1-2*y*y-2*z*z,2*x*y-2*w*z,2*x*z+2*w*y,
                     2*x*y+2*w*z,1-2*x*x-2*z*z,2*y*z-2*w*x,
                     2*x*z-2*w*y,2*y*z+2*w*x,1-2*x*x-2*y*y],axis=-1).reshape(-1,3,3)


def check(path, capture):
    doc,data=read(path);nodes,rest,parents=skeleton(doc,data)
    assert len(nodes)==53
    def attribute(index, dtype, width):
        accessor=doc['accessors'][index]
        view=doc['bufferViews'][accessor['bufferView']]
        offset=view.get('byteOffset',0)+accessor.get('byteOffset',0)
        return np.frombuffer(data,dtype,offset=offset,count=width*accessor['count']).reshape(-1,width)

    for mesh in doc['meshes']:
        for part in mesh['primitives']:
            vi=part['attributes']['POSITION']
            positions=attribute(vi,'<f4',3)
            weights=attribute(part['attributes']['WEIGHTS_0'],'<f4',4)
            joints=attribute(part['attributes']['JOINTS_0'],'u1',4)
            assert np.isfinite(positions).all() and len(positions)>0
            assert np.max(attribute(part['indices'],'<u2',1))<len(positions)
            assert len(joints)==len(weights)==len(positions) and joints.max()<len(nodes)
            assert weights.min()>=0 and part['material']<len(doc['materials'])
            np.testing.assert_allclose(weights.sum(axis=1),1,atol=1e-5)
    def get(i,width):
        a=doc['accessors'][i];v=doc['bufferViews'][a['bufferView']]
        return np.frombuffer(data,'<f4',offset=v['byteOffset'],count=width*a['count']).reshape(-1,width)
    with gzip.open(capture,'rt') as f:clips={c['label']:c['frames'] for c in json.load(f)}
    assert len(doc['animations'])==len(clips)==33
    max_error=0.
    max_angle=0.
    for action in doc['animations']:
        name,label=action['name'].split(' | ')
        assert name.lower()==path.stem
        frames=clips.pop(label);count=len(frames)
        transforms=np.tile(np.eye(4),(count,len(nodes),1,1))
        for i,n in enumerate(nodes):transforms[:,i,:3,3]=doc['nodes'][n]['translation']
        for channel in action['channels']:
            sampler=action['samplers'][channel['sampler']]
            np.testing.assert_allclose(get(sampler['input'],1).ravel(),[f['tick']/60 for f in frames],atol=1e-7)
            target=channel['target']; j=nodes.index(target['node'])
            if target['path']=='rotation':transforms[:,j,:3,:3]=rotation(get(sampler['output'],4))
            else:transforms[:,j,:3,3]=get(sampler['output'],3)
        def world(j):
            local=transforms[:,j]
            return local if parents[j]<0 else world(parents[j])@local
        transforms=np.stack([world(j) for j in range(len(nodes))],axis=1)
        raw=np.array([f['bones'] for f in frames]).reshape(count,len(nodes),4,4).transpose(0,1,3,2)
        target=np.einsum('fjik,jk->fji',raw[:,:,:3,:3],rest)+raw[:,:,:3,3]
        target[:,:,2]+=target[:,:,1]*np.array([f['lean'] for f in frames])[:,None]
        target[:,:,1]+=np.array([f['bob']/.72 for f in frames])[:,None]
        linear=raw[:,:,:3,:3].copy()
        linear[:,:,2,:]+=linear[:,:,1,:]*np.array([f['lean'] for f in frames])[:,None,None]
        u,_,v=np.linalg.svd(linear)
        fitted=u@v
        relative=np.swapaxes(fitted,-1,-2)@transforms[:,:,:3,:3]
        skew=relative-np.swapaxes(relative,-1,-2)
        sine=np.linalg.norm(skew,axis=(-2,-1))/np.sqrt(8)
        cosine=(np.trace(relative,axis1=-2,axis2=-1)-1)/2
        angle=np.degrees(np.arctan2(sine,cosine)).max()
        assert np.isfinite(angle) and angle<.02,(name,label,angle)
        max_angle=max(max_angle,angle)
        err=np.max(np.linalg.norm(target-transforms[:,:,:3,3],axis=-1))
        assert np.isfinite(err) and err<.001,(name,label,err)
        max_error=max(err,max_error)
    assert not clips
    return max_error,max_angle


if __name__=='__main__':
    folder,captures=map(Path,sys.argv[1:])
    files=sorted(folder.glob('*.glb'));assert len(files)==16
    for file in files:
        error,angle=check(file,captures/(file.stem+'.json.gz'))
        print(f'{file.stem:8} 33 actions, worst joint error {error*1000:.3f} mm, {angle:.4f} degrees')

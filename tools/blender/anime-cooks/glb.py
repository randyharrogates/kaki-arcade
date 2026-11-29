"""Small glTF 2.0 writer for textured skinned meshes with translation-only rest joints."""
import io,json,struct
import numpy as np


class Character:
    def __init__(self,name,bones,parents,positions):
        self.bin=bytearray()
        self.doc={'asset':{'version':'2.0','generator':'Kaki Arcade character workshop'},'scene':0,
                  'scenes':[{'nodes':[0]}],'nodes':[{'name':name,'children':[]}],'meshes':[],'skins':[],
                  'materials':[],'images':[],'textures':[],'bufferViews':[],'accessors':[]}
        inverse=[]
        for i,bone in enumerate(bones):
            parent=parents[i]
            pos=positions[i] if parent<0 else positions[i]-positions[parent]
            self.doc['nodes'].append({'name':bone,'translation':pos.tolist(),'children':[]})
            mat=np.eye(4);mat[:3,3]=-positions[i];inverse.append(mat.T.flatten())
        for i,parent in enumerate(parents):
            self.doc['nodes'][parent+1]['children'].append(i+1)
        self.doc['skins'].append({'joints':list(range(1,len(bones)+1)),
                                  'inverseBindMatrices':self.accessor(inverse,'<f4','MAT4')})
    def view(self,data):
        self.bin.extend(b'\0'*(-len(self.bin)%4))
        views=self.doc['bufferViews'];views.append({'buffer':0,'byteOffset':len(self.bin),'byteLength':len(data)})
        self.bin.extend(data);return len(views)-1
    def accessor(self,data,dtype,shape,bounds=False):
        arr=np.asarray(data,dtype=dtype)
        acc={'bufferView':self.view(arr.tobytes()),'componentType':{'<f4':5126,'<u2':5123,'u1':5121}[dtype],
             'count':len(arr),'type':shape}
        if bounds:
            acc.update(min=arr.min(0).tolist(),max=arr.max(0).tolist())
        self.doc['accessors'].append(acc);return len(self.doc['accessors'])-1
    def material(self,name,image=None,colour=None,alpha=False):
        pbr={'roughnessFactor':.68,'metallicFactor':0}
        m={'name':name,'pbrMetallicRoughness':pbr,'doubleSided':True}
        if colour:pbr['baseColorFactor']=[(int(colour[i:i+2],16)/255)**2.2 for i in (0,2,4)]+[1]
        if image:
            buf=io.BytesIO();image.save(buf,'PNG' if alpha else 'JPEG',**({} if alpha else {'quality':88}))
            index=len(self.doc['images'])
            self.doc['images'].append({'bufferView':self.view(buf.getvalue()),'mimeType':'image/png' if alpha else 'image/jpeg'})
            self.doc['textures'].append({'source':index});pbr['baseColorTexture']={'index':index}
        if alpha:m.update(alphaMode='MASK',alphaCutoff=.32)
        self.doc['materials'].append(m);return len(self.doc['materials'])-1
    def mesh(self,name,pos,normal,uv,faces,joints,weights,material):
        attrs={k:self.accessor(v,d,t,k=='POSITION') for k,v,d,t in [
            ('POSITION',pos,'<f4','VEC3'),('NORMAL',normal,'<f4','VEC3'),('TEXCOORD_0',uv,'<f4','VEC2'),
            ('JOINTS_0',joints,'u1','VEC4'),('WEIGHTS_0',weights,'<f4','VEC4')]}
        mesh={'name':name,'primitives':[{'attributes':attrs,'indices':self.accessor(faces.flatten(),'<u2','SCALAR'),'material':material}]}
        self.doc['nodes'][0]['children'].append(len(self.doc['nodes']))
        self.doc['nodes'].append({'mesh':len(self.doc['meshes']),'skin':0,'name':name});self.doc['meshes'].append(mesh)
    def save(self,path):
        for node in self.doc['nodes']:
            if node.get('children')==[]: del node['children']
        self.bin.extend(b'\0'*(-len(self.bin)%4));self.doc['buffers']=[{'byteLength':len(self.bin)}]
        info=json.dumps(self.doc,separators=(',',':')).encode();info+=b' '*(-len(info)%4)
        path.write_bytes(struct.pack('<4sII',b'glTF',2,28+len(info)+len(self.bin))+
            struct.pack('<I4s',len(info),b'JSON')+info+struct.pack('<I4s',len(self.bin),b'BIN\0')+self.bin)

import { modelSource,modelBytes } from '../../apps/web/src/kitchen-model-data';
// The authored GLBs use one skin, embedded textures and translation-only rest joints.
// Keep animation endpoints in the same kitchen coordinates as held dishes and utensils.
const vertex = `#version 300 es
layout(location=0) in vec3 pos;
layout(location=1) in vec3 norm;
layout(location=2) in vec2 uv;
layout(location=3) in vec4 weights;
layout(location=4) in vec4 joints;
uniform mat4 bones[54];
uniform vec4 camera, placement;
uniform float bob,lean;
uniform bool shadow;
out vec2 texcoord;
out vec3 normal;
void main(){
 mat4 skin=weights.x*bones[int(joints.x)]+weights.y*bones[int(joints.y)]+weights.z*bones[int(joints.z)]+weights.w*bones[int(joints.w)];
 vec3 p=(skin*vec4(pos,1)).xyz*.72;
 p.z+=p.y*lean; p.y+=bob;
 float c=placement.z,s=placement.w;
 vec3 world=vec3(placement.x+p.z*c+p.x*s,p.y,placement.y+p.z*s-p.x*c);
 vec3 n=mat3(skin)*norm; normal=vec3(n.z*c+n.x*s,n.y,n.z*s-n.x*c);
 float x=world.x-camera.x,z=world.z-camera.y,d=z*.66913+world.y*.74314;
 gl_Position=shadow?vec4((x+.52*world.y)/13.,(z+.36*world.y)/10.,-world.y/5.,1.):vec4(x*camera.z,(world.y*.66913-z*.74314-.20)*camera.w,-d/18.,1.-d/14.);
 texcoord=uv;
}`;
const fragment=`#version 300 es
precision highp float;
uniform sampler2D albedo;uniform vec3 tint;uniform float cutoff;
in vec2 texcoord;in vec3 normal;out vec4 pixel;
void main(){vec4 paint=texture(albedo,texcoord);if(paint.a<cutoff)discard;
pixel=vec4(paint.rgb*tint*(.72+.34*max(0.,dot(normalize(normal),normalize(vec3(-.52,1.,-.36))))),1.);}`;
const identity=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
const subtract=(a,b)=>a.map((v,i)=>v-b[i]);
const unit=a=>a.map(v=>v/(Math.hypot(...a)||1));
const dot=(a,b)=>a.reduce((sum,v,i)=>sum+v*b[i],0);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function segment(start,end,from,to){
 const a=unit(subtract(end,start)),b=unit(subtract(to,from));
 const axis=cross(a,b),cos=dot(a,b);
 const cols=[[1,0,0],[0,1,0],[0,0,1]].map(v=>{
    const k=cross(axis,v),kk=cross(axis,k);
    return v.map((n,i)=>n+k[i]+kk[i]/Math.max(.0001,1+cos));
 });
 const shift=from.map((v,i)=>v-cols.reduce((sum,col,j)=>sum+col[i]*start[j],0));
 return [...cols[0],0,...cols[1],0,...cols[2],0,...shift,1];
}
// Matrices use the same column-major convention as the GPU skin.
function compose(a,b){
 return Array.from({length:16},(_,i)=>a[i%4]*b[i-i%4]+a[i%4+4]*b[i-i%4+1]+a[i%4+8]*b[i-i%4+2]+a[i%4+12]*b[i-i%4+3]);
}
function position(m,p){
 return [0,1,2].map(i=>m[i]*p[0]+m[i+4]*p[1]+m[i+8]*p[2]+m[i+12]);
}
function rotateAt(p,axis,angle){
 const c=Math.cos(angle),s=Math.sin(angle);
 const m=axis==='x'?[1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1]:
     [c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1];
 const q=position(m,p);for(let i=0;i<3;i++)m[12+i]=p[i]-q[i];
 return m;
}
export function cookMeshes(gl){
 const program=gl.createProgram();
 for(const [kind,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const shader=gl.createShader(kind); gl.shaderSource(shader,src);gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);gl.deleteShader(shader);
 }
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 const uniforms=Object.fromEntries(['bones','camera','placement','lean','bob','shadow','albedo','tint','cutoff'].map(k=>[k,gl.getUniformLocation(program,k)]));
 const models=new Map(),queue=[];let disposed=false;
 async function load(url){
    const bytes=await modelBytes(url);
    const header=new DataView(bytes);
    if(header.getUint32(0,true)!==0x46546c67)throw Error('Invalid cook mesh');
    const size=header.getUint32(12,true),doc=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,size))),offset=28+size;
    const images=await Promise.all(doc.images.map(async image=>{
        const v=doc.bufferViews[image.bufferView];
        return createImageBitmap(new Blob([bytes.slice(offset+v.byteOffset,offset+v.byteOffset+v.byteLength)],{type:image.mimeType}),{premultiplyAlpha:'none'});
    }));
    if(disposed){images.forEach(b=>b.close());return;}
    gl.activeTexture(gl.TEXTURE1);
    function texture(bitmap){
        const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
        if(bitmap){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,bitmap);bitmap.close();}
        else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));
        gl.generateMipmap(gl.TEXTURE_2D);return t;
    }
    const textures=images.map(texture),white=texture(null);
    const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(bytes,offset),gl.STATIC_DRAW);
    const indexBuffer=gl.createBuffer();gl.bindVertexArray(null);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indexBuffer);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint8Array(bytes,offset),gl.STATIC_DRAW);
    const pieces=doc.meshes.map(mesh=>{
        const p=mesh.primitives[0],vao=gl.createVertexArray();gl.bindVertexArray(vao);
        for(const [i,key] of ['POSITION','NORMAL','TEXCOORD_0','WEIGHTS_0','JOINTS_0'].entries()){
            const a=doc.accessors[p.attributes[key]];gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,[3,3,2,4,4][i],a.componentType,false,0,doc.bufferViews[a.bufferView].byteOffset);
        }
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indexBuffer);
        const a=doc.accessors[p.indices],mat=doc.materials[p.material],m=mat.pbrMetallicRoughness;
        return {vao,count:a.count,type:a.componentType,offset:doc.bufferViews[a.bufferView].byteOffset,texture:m.baseColorTexture?textures[doc.textures[m.baseColorTexture.index].source]:white,tint:(m.baseColorFactor??[1,1,1]).slice(0,3).map(v=>v**(1/2.2)),cutoff:mat.alphaCutoff??0};
    });
    gl.bindVertexArray(null);gl.activeTexture(gl.TEXTURE0);
    const skin=doc.skins[0],acc=doc.accessors[skin.inverseBindMatrices],inverse=new Float32Array(bytes,offset+doc.bufferViews[acc.bufferView].byteOffset);
    const rest={},names=skin.joints.map(i=>doc.nodes[i].name),parents={};
    skin.joints.forEach((id,i)=>{rest[names[i]]=[12,13,14].map(j=>-inverse[16*i+j]);for(const child of doc.nodes[id].children??[])parents[doc.nodes[child].name]=names[i];});
    // All reference-fitted cooks use the articulated movement developed for Jun.
    models.set(url,{pieces,rest,names,parents,jun:doc.materials.some(m=>m.name==='Painted front')});
 }
 const pending=new Map();
 function prepare(style,festival){
    const url=modelSource(style,festival);
    if(!url)return Promise.reject(Error('Unknown cook '+style));
    if(models.has(url))return Promise.resolve();
    if(!pending.has(url))pending.set(url,load(url).finally(()=>pending.delete(url)));
    return pending.get(url);
 }
 return {prepare,enqueue(style,festival,pose){
    const url=modelSource(style,festival);
    if(!url)return false;
    if(!models.has(url)&&!pending.has(url))void prepare(style,festival).catch(()=>{});
    const model=models.get(url);if(!model)return false;
    // Hinge the upper body at the hips. Keep the feet on the floor as the
    // knees flex, instead of tilting the whole cook toward the counter.
    if(model.jun && pose.working)pose={...pose,lean:.105,bob:pose.bob-.072};
    else if(model.jun)pose={...pose,lean:Math.min(.17,pose.lean),bob:pose.bob-Math.abs(pose.stride)*.045-.078+.018*pose.gaitLift-.09*pose.drive-.038*pose.brake+.11*pose.airborne,
        x:pose.x-pose.s*pose.weight*.025,z:pose.z+pose.c*pose.weight*.025};
    const transforms={},rest=model.rest;
    function local(p){
       const x=p[0]-pose.x,z=p[2]-pose.z,y=(p[1]-pose.bob)/.72;
       return [(x*pose.s-z*pose.c)/.72,y,(x*pose.c+z*pose.s)/.72-y*pose.lean];
    }
    const active=pose.working||pose.holding||pose.passing||pose.throwing||pose.serving;
    const hips=model.jun&&!pose.working?rotateAt(rest.pelvis,'y',-.10*pose.stride):identity;
    if(model.jun&&!pose.working&&!pose.drive){
        // Lower the pelvis just enough that a planted leg can reach its anchor,
        // including the final deceleration step. Keep a slight bend in the knee.
        for(const [i,foot] of pose.gaitFeet.entries()){
            if(foot[1]>.084)continue;
            const side=i?'_r':'_l',hip=position(hips,rest['thigh'+side]);
            const length=.72*(Math.hypot(...subtract(rest['calf'+side],rest['thigh'+side]))+
                Math.hypot(...subtract(rest['foot'+side],rest['calf'+side])))-.008;
            const forward=.72*(hip[2]+hip[1]*pose.lean);
            const x=pose.x+forward*pose.c+.72*hip[0]*pose.s;
            const z=pose.z+forward*pose.s-.72*hip[0]*pose.c;
            const horizontal=Math.hypot(x-foot[0],z-foot[2]);
            const height=Math.sqrt(Math.max(0,length*length-horizontal*horizontal));
            pose.bob=Math.min(pose.bob,Math.max(-.22,foot[1]+height-.72*hip[1]));
        }
    }
    if(model.jun)transforms.pelvis=hips;
    const torso=model.jun?compose(
        rotateAt(rest.spine_01,'x',pose.working?.52-.18*pose.lift:pose.drive*.38-pose.brake*.11+pose.gaitLift*.045+pose.beat*.009),
        rotateAt(rest.spine_01,'y',pose.working?.10-.18*pose.lift:pose.throwing?.37*Math.sin(2*Math.PI*pose.release):pose.passing?.12:pose.armSwing*(pose.holding?.035:.065))
    ):identity;
    if(model.jun){
        transforms.spine_01=torso;
        transforms.head=compose(torso,rotateAt(rest.head,'x',pose.working?.20-.10*pose.lift:pose.drive*.10));
    }
    function palmOffset(side){
        if(!active||!model.jun)return [0,0,0];
        const suffix=side<0?'_l':'_r';
        const length=Math.hypot(...subtract(rest['middle_01'+suffix],rest['hand'+suffix]));
        const pitch=pose.chopping&&side>0?-.55+.95*pose.lift:-.65;
        return [0,length*Math.sin(pitch),length*Math.cos(pitch)];
    }
    const animate=(limbs)=>{
      for(const [side,endpoints] of limbs){
        const suffix=side<0?'_l':'_r',palm=palmOffset(side);
        for(const [root,mid,tip,target,pole] of [
            ['upperarm','lowerarm','hand',endpoints.hand,[model.jun?-side*.72:side*.4,-.48,-.35]],
            ['thigh','calf','foot',endpoints.foot,[0,0,1]]]){
            const shoulder=root==='upperarm',origin=rest[root+suffix],b=rest[mid+suffix],d=rest[tip+suffix];
            const a=position(shoulder?torso:hips,origin);
            if(model.jun && shoulder && endpoints.relaxed){
                // Swing the humerus from the shoulder and let the elbow hang.
                // A free wrist follows the forearm instead of reaching for an IK goal.
                const swing=-side*pose.armSwing*(pose.holding?.23:.35);
                const delayed=-side*pose.forearmSwing*(pose.holding?.23:.35);
                const forearm=delayed+.24+.14*Math.max(0,-side*pose.armSwing);
                const direction=(angle,lateral)=>unit([-side*lateral,-Math.cos(angle),Math.sin(angle)]);
                const extend=(start,dir,length)=>start.map((value,i)=>value+dir[i]*length);
                const elbow=extend(a,direction(swing-.10,.12),Math.hypot(...subtract(b,origin)));
                const wrist=extend(elbow,direction(forearm,.025),Math.hypot(...subtract(d,b)));
                transforms[root+suffix]=segment(origin,b,a,elbow);
                transforms[mid+suffix]=segment(b,d,elbow,wrist);
                const knuckle=rest['middle_01'+suffix];
                const fingers=extend(wrist,direction(forearm-.09,0),Math.hypot(...subtract(knuckle,d)));
                const hand=segment(d,knuckle,wrist,fingers);
                transforms[tip+suffix]=hand;
                for(const finger of ['index','middle','ring','pinky']){
                    let parent=hand;
                    for(const number of ['01','02','03']){
                        const name=finger+'_'+number+suffix;
                        parent=compose(parent,rotateAt(rest[name],'x',-.085));
                        transforms[name]=parent;
                    }
                }
                continue;
            }
            const to=shoulder?subtract(local(target),palm):local(target);
            const dir=unit(subtract(to,a)),l1=Math.hypot(...subtract(b,origin)),l2=Math.hypot(...subtract(d,b));
            const reach=Math.max(Math.abs(l1-l2)+.0001,Math.min(l1+l2-.0001,Math.hypot(...subtract(to,a))));
            const along=(reach*reach+l1*l1-l2*l2)/(2*reach);
            const bend=unit(pole.map((v,i)=>v-dot(pole,dir)*dir[i])),out=Math.sqrt(Math.max(0,l1*l1-along*along));
            const joint=a.map((v,i)=>v+dir[i]*along+bend[i]*out),end=a.map((v,i)=>v+dir[i]*reach);
            transforms[root+suffix]=segment(origin,b,a,joint);
            transforms[mid+suffix]=segment(b,d,joint,end);
            if(model.jun && shoulder && active){
                const knuckle=rest['middle_01'+suffix];
                const knuckleEnd=end.map((v,i)=>v+palm[i]);
                const wrist=segment(d,knuckle,end,knuckleEnd);
                transforms[tip+suffix]=wrist;
                for(const finger of ['thumb','index','middle','ring','pinky']){
                    let parent=wrist;
                    for(const number of ['01','02','03']){
                        const name=finger+'_'+number+suffix;
                        // Opposition of the thumb and curled fingers encloses the grip.
                        const curl=finger==='thumb'?.20:pose.throwing?.55*(1-pose.release):.64;
                        parent=compose(parent,rotateAt(rest[name],'x',-curl));
                        transforms[name]=parent;
                    }
                }
            }
            if(model.jun&&!shoulder){
                const sole=rotateAt(d,'x',endpoints.pitch);
                for(let i=0;i<3;i++)sole[12+i]+=end[i]-d[i];
                transforms[tip+suffix]=sole;
            }
        }
      }
      const matrices=new Float32Array(model.names.length*16);
      for(const [i,name] of model.names.entries()){let n=name;while(n&&!transforms[n])n=model.parents[n];matrices.set(transforms[n]??identity,16*i);}
      queue.push({model,pose,matrices});
    };
    animate.jun=model.jun;
    animate.grip=(side,target)=>{
        const suffix=side<0?'_l':'_r',a=rest['upperarm'+suffix],b=rest['lowerarm'+suffix],d=rest['hand'+suffix];
        const start=position(torso,a),palm=palmOffset(side);
        const delta=subtract(subtract(local(target),palm),start),reach=Math.hypot(...subtract(b,a))+Math.hypot(...subtract(d,b))-.0001;
        const ratio=Math.min(1,reach/(Math.hypot(...delta)||1));
        const [x,y,z]=start.map((v,i)=>(v+delta[i]*ratio+palm[i])*.72),front=z+y*pose.lean;
        return [pose.x+x*pose.s+front*pose.c,y+pose.bob,pose.z-x*pose.c+front*pose.s];
    };
    return animate;
 },draw(camera,shadow){
    if(!queue.length)return;
    gl.useProgram(program);gl.activeTexture(gl.TEXTURE1);gl.uniform1i(uniforms.albedo,1);
    gl.uniform4fv(uniforms.camera,camera);gl.uniform1i(uniforms.shadow,+shadow);
    for(const {model,pose,matrices} of queue){
       gl.uniformMatrix4fv(uniforms.bones,false,matrices);gl.uniform4f(uniforms.placement,pose.x,pose.z,pose.c,pose.s);
       gl.uniform1f(uniforms.bob,pose.bob);gl.uniform1f(uniforms.lean,pose.lean);
       for(const p of model.pieces){gl.bindVertexArray(p.vao);gl.bindTexture(gl.TEXTURE_2D,p.texture);gl.uniform3fv(uniforms.tint,p.tint);gl.uniform1f(uniforms.cutoff,p.cutoff);gl.drawElements(gl.TRIANGLES,p.count,p.type,p.offset);}
    }
    gl.activeTexture(gl.TEXTURE0);if(!shadow)queue.length=0;
 },dispose(){disposed=true;models.clear();queue.length=0;}};
}

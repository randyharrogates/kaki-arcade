import { venueLight } from './venue-light';
import type { Mesh } from './live-mesh';
import { gameCamera, type stageSun } from './transforms';
import type { Matrix, Vector } from './transforms';

const attributes = `
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 vertexColour;
layout(location=3) in mat4 model;
layout(location=7) in vec4 tint;
uniform mat4 projection;
`;
const vertex = `#version 300 es
${attributes}
uniform mat4 sunProjection;
out vec4 surface;
out vec3 n;
out vec3 shadowCoord;
void main() {
  vec4 world = model * vec4(position / 512.0,1.0);
  gl_Position = projection * world;
  vec3 x=model[0].xyz,y=model[1].xyz,z=model[2].xyz;
  n=normalize(mat3(cross(y,z),cross(z,x),cross(x,y))*normal);
  surface=vec4(vertexColour*tint.rgb,tint.a);
  shadowCoord=(sunProjection*world).xyz*.5+.5;
}`;
const fragment = (lower:boolean) => `#version 300 es
precision highp float;
precision highp sampler2DShadow;
uniform sampler2DShadow shadows;
uniform float texel;
uniform vec2 shadowSlope;
uniform vec3 groundLight, skyLight, keyLight;
in vec4 surface;
in vec3 n;
in vec3 shadowCoord;
out vec4 pixel;
// Screen-door fade keeps furniture at its real dimensions throughout delivery.
const int bayer[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);
void main() {
  if(surface.a<0. && float(bayer[(int(gl_FragCoord.x)&3)+4*(int(gl_FragCoord.y)&3)])+.5>(1.+surface.a)*16.) discard;
  if(surface.a==1.) {pixel=vec4(surface.rgb,1.);return;}
  vec3 normal=normalize(n);
  float diffuse=max(0.,dot(normal,vec3(-.48,.36,.80)));
  float visibility=1.;
  if(diffuse>0. && all(greaterThan(shadowCoord,vec3(0.))) && all(lessThan(shadowCoord,vec3(1.)))) {
    // Depth changes across a filter footprint on a sloped receiver. Compare each tap
    // at its own depth to keep large floors clean without moving shadows off feet.
    vec2 slope=shadowSlope*vec2(dot(normal,vec3(.6,.8,0.)),dot(normal,vec3(-.64,.48,-.60)))/max(diffuse,.12);
    float depth=shadowCoord.z-.00014-1.05*texel*(abs(slope.x)+abs(slope.y));
    ${lower ? 'visibility=texture(shadows,vec3(shadowCoord.xy,depth));' : `visibility=0.;
    for(int x=-1;x<=1;x++) for(int y=-1;y<=1;y++) {
      visibility+=texture(shadows,vec3(shadowCoord.xy+vec2(x,y)*texel,depth+dot(slope,vec2(x,y)*texel)))/9.;
    }`}
  }
  vec3 sky=mix(groundLight,skyLight,normal.z*.5+.5);
  vec3 irradiance=sky+keyLight*diffuse*visibility;
  vec3 colour=surface.rgb*pow(irradiance,vec3(.4545));
  // Preserve pale upholstery, plaque and appliance edges in direct light.
  colour-=.34*max(colour-.86,0.);
  pixel=vec4(colour,1.);
}`;
const depthVertex = `#version 300 es
${attributes}
void main() { gl_Position=projection*model*vec4(position/512.,1.); }`;
const depthFragment = `#version 300 es
precision mediump float;
void main() {}`;

function program(gl:WebGL2RenderingContext,vs:string,fs:string) {
  const p=gl.createProgram();
  for (const [type,source] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]] as const) {
    const shader=gl.createShader(type);
    if (!shader) throw new Error('Cannot allocate Shift House shader');
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader)??'Shader compilation failed');
    gl.attachShader(p,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)??'Material link failed');
  return p;
}

function depthTarget(gl:WebGL2RenderingContext,size:number) {
  const texture=gl.createTexture(), framebuffer=gl.createFramebuffer();
  gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,size,size);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
  gl.bindFramebuffer(gl.FRAMEBUFFER,framebuffer);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,texture,0);
  gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE) throw new Error('Incomplete Shift House shadow target');
  return {framebuffer, texture};
}

export type Queue = Map<string,{data:Float32Array; count:number}>;
export function clearQueue(queue:Queue) {
  for(const batch of queue.values()) batch.count=0;
}
export function add(queue:Queue,key:string,matrix:Matrix,colour:Vector=white,unlit=false,opacity=1) {
  let batch=queue.get(key);
  if(!batch) {batch={data:new Float32Array(80),count:0};queue.set(key,batch);}
  const offset=batch.count*20;
  if(offset+20>batch.data.length) {
    const larger=new Float32Array(batch.data.length*2);
    larger.set(batch.data);batch.data=larger;
  }
  batch.data.set(matrix,offset);batch.data.set(colour,offset+16);
  batch.data[offset+19]=unlit ? 1 : opacity-1;
  batch.count++;
}
export const white:Vector=[1,1,1];

export function device(gl:WebGL2RenderingContext, meshes:Map<string,Mesh>, lower:boolean, sunView:ReturnType<typeof stageSun>, stageId:number) {
  const light=venueLight(stageId);
  const material=program(gl,vertex,fragment(lower)), depth=program(gl,depthVertex,depthFragment);
  const projection=gl.getUniformLocation(material,'projection');
  const size=lower?512:1024, staticShadow=depthTarget(gl,size), shadows=depthTarget(gl,size);
  const resources=new Map<string,{vao:WebGLVertexArrayObject; vertices:WebGLBuffer;indices:WebGLBuffer;instances:WebGLBuffer;count:number;capacity:number}>();
  for (const [name,data] of meshes) {
    const vao=gl.createVertexArray(),vertices=gl.createBuffer(),indices=gl.createBuffer(),instances=gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER,vertices); gl.bufferData(gl.ARRAY_BUFFER,data.vertices,gl.STATIC_DRAW);
    gl.vertexAttribPointer(0,3,gl.SHORT,false,12,0);
    gl.vertexAttribPointer(1,3,gl.BYTE,true,12,6);
    gl.vertexAttribPointer(2,3,gl.UNSIGNED_BYTE,true,12,9);
    gl.bindBuffer(gl.ARRAY_BUFFER,instances);
    for (let loc=3;loc<=7;loc++) {
      gl.vertexAttribPointer(loc,4,gl.FLOAT,false,80,16*(loc-3)); gl.vertexAttribDivisor(loc,1);
    }
    for (let loc=0;loc<=7;loc++) gl.enableVertexAttribArray(loc);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,data.indices,gl.STATIC_DRAW);
    resources.set(name,{vao,vertices,indices,instances,count:data.indices.length,capacity:0});
  }
  const shadowProjection=gl.getUniformLocation(depth,'projection');
  gl.useProgram(material);
  gl.uniform3f(gl.getUniformLocation(material,'groundLight'),...light.ground);
  gl.uniform3f(gl.getUniformLocation(material,'skyLight'),...light.sky);
  gl.uniform3f(gl.getUniformLocation(material,'keyLight'),...light.key);
  gl.uniform1i(gl.getUniformLocation(material,'shadows'),0);
  gl.uniform1f(gl.getUniformLocation(material,'texel'),1/size);
  gl.uniform2f(gl.getUniformLocation(material,'shadowSlope'),sunView.slopeX,sunView.slopeY);
  gl.uniformMatrix4fv(gl.getUniformLocation(material,'sunProjection'),false,sunView.matrix);
  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
  let staticReady=false;
  function upload(queue:Queue) {
    for (const [key,items] of queue) {
      const r=resources.get(key);
      if (!r) throw new Error('Missing Shift House model '+key);
      if(!items.count) continue;
      gl.bindBuffer(gl.ARRAY_BUFFER,r.instances);
      if(r.capacity<items.data.byteLength) {
        r.capacity=items.data.byteLength;
        gl.bufferData(gl.ARRAY_BUFFER,r.capacity,gl.DYNAMIC_DRAW);
      }
      gl.bufferSubData(gl.ARRAY_BUFFER,0,items.data,0,items.count*20);
    }
  }
  function draw(queue:Queue) {
    let triangles=0;
    for (const [key,items] of queue) {
      const r=resources.get(key);
      if (!r || !items.count) continue;
      gl.bindVertexArray(r.vao);
      gl.drawElementsInstanced(gl.TRIANGLES,r.count,gl.UNSIGNED_INT,0,items.count);
      triangles+=r.count*items.count/3;
    }
    return triangles;
  }
  return {
    render(stage:Queue,solid:Queue,labels:Queue,view=gameCamera.matrix,effects?:Queue) {
      gl.useProgram(depth);
      gl.uniformMatrix4fv(shadowProjection,false,sunView.matrix);
      gl.viewport(0,0,size,size);
      gl.bindTexture(gl.TEXTURE_2D,null);
      if (!staticReady) {
        gl.bindFramebuffer(gl.FRAMEBUFFER,staticShadow.framebuffer);
        gl.clear(gl.DEPTH_BUFFER_BIT); upload(stage);draw(stage);staticReady=true;
      }
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER,staticShadow.framebuffer);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,shadows.framebuffer);
      gl.blitFramebuffer(0,0,size,size,0,0,size,size,gl.DEPTH_BUFFER_BIT,gl.NEAREST);
      upload(solid);draw(solid);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight);
      gl.clearColor(...light.backdrop,1); gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.useProgram(material);
      gl.uniformMatrix4fv(projection,false,view);
      gl.bindTexture(gl.TEXTURE_2D,shadows.texture);
      let triangles=draw(stage)+draw(solid);
      if(effects) {upload(effects);triangles+=draw(effects);}
      gl.disable(gl.DEPTH_TEST); upload(labels);draw(labels);gl.enable(gl.DEPTH_TEST);
      gl.bindVertexArray(null);
      return triangles;
    },
    dispose() {
      for (const r of resources.values()) {
        gl.deleteVertexArray(r.vao); gl.deleteBuffer(r.vertices); gl.deleteBuffer(r.indices); gl.deleteBuffer(r.instances);
      }
      for (const target of [staticShadow,shadows]) {gl.deleteFramebuffer(target.framebuffer);gl.deleteTexture(target.texture);}
      gl.deleteProgram(material);gl.deleteProgram(depth);
    },
  };
}

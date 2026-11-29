import { cookMeshes } from './cook-mesh.js';
// Each instance carries its centre, dimensions, yaw and matte albedo.
const vertex = `#version 300 es
in vec3 point,normal,centre,size,tint;
in float yaw, pitch;
uniform vec4 camera;
uniform bool shadowPass;
out vec3 colour;
out vec3 lightCoord;
out vec3 world;
void main(){
  float c=cos(yaw),s=sin(yaw);
  mat3 turn=mat3(c,0,s, 0,1,0, -s,0,c);
  float cp=cos(pitch),sp=sin(pitch);
  turn=turn*mat3(cp,sp,0, -sp,cp,0, 0,0,1);
  vec3 p=centre+turn*(point*size);
  float x=p.x-camera.x,z=p.z-camera.y;
  world=p;
  // A fixed 48-degree camera. Homogeneous W grows with eye distance.
  float depth=z*.66913+p.y*.74314;
  float w=1.-depth/14.;
  gl_Position=vec4(x*camera.z,(p.y*.66913-z*.74314-.20)*camera.w,-depth/18.,w);
  vec3 lightPos=vec3((x+.52*p.y)/13.,(z+.36*p.y)/10.,-p.y/5.);
  lightCoord=lightPos*.5+.5;
  if(shadowPass) gl_Position=vec4(lightPos,1.);
  vec3 n=normalize(turn*(normal/size));
  colour=tint*(vec3(.58,.62,.65)+vec3(.52,.48,.39)*max(0.,dot(n,normalize(vec3(-.52,1.,-.36)))));
}`;
const fragment = `#version 300 es
precision highp float;
in vec3 colour,lightCoord,world;
uniform highp sampler2DShadow shadowMap;
uniform bool shadowPass;
out vec4 pixel;
void main(){
  if(shadowPass){pixel=vec4(1.);return;}
  float lit=0.;
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)
    lit+=texture(shadowMap,vec3(lightCoord.xy+vec2(i,j)*.0009,lightCoord.z-.0015));
  float grain=fract(sin(dot(floor(world*75.),vec3(12.9898,78.233,39.425)))*43758.5453);
  pixel=vec4(colour*(.71+.29*lit/9.)*(.983+.032*grain),1.);
}`;
function mesh(kind) {
    const data = [];
    function tri(a, b, c) {
        const u = b.map((v, i) => v - a[i]), v = c.map((n, i) => n - a[i]);
        const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        const length = Math.hypot(...n);
        if (length > 1e-8)
            for (const p of [a, b, c])
                data.push(...p, ...n.map(value => value / length));
    }
    if (kind === 'ribbon') {
        // Both sides of a soft, folded flat rice noodle.
        const edge = (i, side) => {
            const t = i / 10;
            return [t-.5, .22*Math.sin(t*Math.PI*3)+side*.08*Math.cos(t*6),
                .28*Math.sin(t*6.2)+side*.18];
        };
        for(let i=0;i<10;i++){
            const a=edge(i,-1), b=edge(i,1), c=edge(i+1,1), d=edge(i+1,-1);
            tri(a,b,c); tri(a,c,d); tri(c,b,a); tri(d,c,a);
        }
        return new Float32Array(data);
    }
    // Profiles run from the underside up the outside and back down the inside.
    const profiles = {
        box: [[.707, -.5], [.707, .5], [0, .5]],
        roll: [[.44, -.5], [.5, -.4], [.5, .39], [.44, .5], [0, .5]],
        oval: Array.from({ length: 13 }, (_, i) => [.5 * Math.sin(i * Math.PI / 12), -.5 * Math.cos(i * Math.PI / 12)]),
        bowl: [[.2, -.5], [.35, -.36], [.49, .32], [.5, .47], [.46, .5], [.42, .29], [.27, -.22], [0, -.24]]
    };
    const rings = profiles[kind], sides = kind === 'box' ? 4 : 20;
    function point(ring, j) {
        const [r, h] = rings[ring], angle = (j + (kind === 'box' ? .5 : 0)) * 2 * Math.PI / sides;
        return [r * Math.cos(angle), h, r * Math.sin(angle)];
    }
    for (let i = 1; i < rings.length; i++)
        for (let j = 0; j < sides; j++) {
            const a = point(i - 1, j), b = point(i, j), c = point(i, j + 1), d = point(i - 1, j + 1);
            tri(a, b, c);
            tri(a, c, d);
        }
    return new Float32Array(data);
}
export function geometry(canvas) {
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false });
    if (!gl)
        throw Error('This prototype needs WebGL 2.');
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
            throw Error(gl.getShaderInfoLog(shader));
        gl.attachShader(program, shader);
        gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
        throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    gl.enable(gl.DEPTH_TEST);
    // A depth-only pass projects the cooks, counters and setting onto the floor.
    const depthMap = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, depthMap);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, 1536, 1536);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
    for (const filter of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
        gl.texParameteri(gl.TEXTURE_2D, filter, gl.LINEAR);
    for (const wrap of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
        gl.texParameteri(gl.TEXTURE_2D, wrap, gl.CLAMP_TO_EDGE);
    const shadows = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, shadows);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depthMap, 0);
    gl.drawBuffers([gl.NONE]);
    gl.readBuffer(gl.NONE);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
        throw Error('Could not prepare kitchen shadows.');
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    const shadowPass = gl.getUniformLocation(program, 'shadowPass');
    const camera = gl.getUniformLocation(program, 'camera'), groups = {};
    for (const kind of ['box', 'roll', 'oval', 'bowl','ribbon']) {
        const vao = gl.createVertexArray();
        gl.bindVertexArray(vao);
        const vertices = mesh(kind), positions = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, positions);
        gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
        function attr(name, count, stride, offset, divisor) {
            const index = gl.getAttribLocation(program, name);
            gl.enableVertexAttribArray(index);
            gl.vertexAttribPointer(index, count, gl.FLOAT, false, stride * 4, offset * 4);
            gl.vertexAttribDivisor(index, divisor);
        }
        attr('point', 3, 6, 0, 0);
        attr('normal', 3, 6, 3, 0);
        const buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        const data = new Float32Array(4096 * 11);
        gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
        attr('centre', 3, 11, 0, 1);
        attr('size', 3, 11, 3, 1);
        attr('yaw', 1, 11, 6, 1);
        attr('tint', 3, 11, 7, 1);
        attr('pitch', 1, 11, 10, 1);
        groups[kind] = { vao, buffer, data, count: 0, vertices: vertices.length / 6 };
    }
    const colours = new Map();
    function part(kind, x, y, z, w, h, d, hex, yaw = 0, pitch = 0) {
        let rgb = colours.get(hex);
        if (!rgb) {
            const n = parseInt(hex, 16);
            rgb = [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
            colours.set(hex, rgb);
        }
        const group = groups[kind], i = group.count++ * 11;
        if (i + 11 > group.data.length)
            throw Error('Kitchen mesh capacity exceeded');
        const a = group.data;
        a[i] = x;
        a[i + 1] = y;
        a[i + 2] = z;
        a[i + 3] = w;
        a[i + 4] = h;
        a[i + 5] = d;
        a[i + 6] = yaw;
        a.set(rgb, i + 7);
        a[i+10] = pitch;
    }
    const cooks=cookMeshes(gl);
    return { part, prepareCook:cooks.prepare, cook:cooks.enqueue, destroy(){ cooks.dispose(); gl.getExtension('WEBGL_lose_context')?.loseContext(); }, draw(width, height) {
            const scale = Math.min(1.52 / width, 1.55 / (height * .74 + 1.5) * canvas.height / canvas.width);
            gl.useProgram(program);
            gl.viewport(0, 0, canvas.width, canvas.height);
            gl.uniform4f(camera, width / 2, height / 2 - .6, scale, scale * canvas.width / canvas.height);
            gl.clearColor(.115, .086, .075, 1);
            for (const group of Object.values(groups)) {
                gl.bindBuffer(gl.ARRAY_BUFFER, group.buffer);
                gl.bufferSubData(gl.ARRAY_BUFFER, 0, group.data, 0, group.count * 11);
            }
            for (const shadow of [true, false]) {
                gl.bindFramebuffer(gl.FRAMEBUFFER, shadow ? shadows : null);
                gl.bindTexture(gl.TEXTURE_2D, shadow ? null : depthMap);
                gl.uniform1i(shadowPass, Number(shadow));
                gl.viewport(0, 0, shadow ? 1536 : canvas.width, shadow ? 1536 : canvas.height);
                gl.clear(shadow ? gl.DEPTH_BUFFER_BIT : gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
                for (const group of Object.values(groups)) {
                    if (!group.count) continue;
                    gl.bindVertexArray(group.vao);
                    gl.drawArraysInstanced(gl.TRIANGLES, 0, group.vertices, group.count);
                    if (!shadow) group.count = 0;
                }
                cooks.draw([width/2,height/2-.6,scale,scale*canvas.width/canvas.height],shadow);
                gl.useProgram(program);
            }
        } };
}

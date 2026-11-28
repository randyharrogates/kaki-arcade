// Each instance carries its centre, dimensions, yaw and matte albedo.
const vertex = `#version 300 es
in vec3 point,normal,centre,size,tint;
in float yaw;
uniform vec4 camera;
out vec3 colour;
void main(){
  float c=cos(yaw),s=sin(yaw);
  mat3 turn=mat3(c,0,s, 0,1,0, -s,0,c);
  vec3 p=centre+turn*(point*size);
  float x=p.x-camera.x,z=p.z-camera.y;
  gl_Position=vec4(x*camera.z,(p.y*.5-z*.8660254-.12)*camera.w,
                   -(z*.5+p.y*.8660254)/32.,1.);
  vec3 n=normalize(turn*(normal/size));
  colour=tint*(.69+.32*max(0.,dot(n,normalize(vec3(-.55,1.,.65)))));
}`;
const fragment = `#version 300 es
precision mediump float;
in vec3 colour;out vec4 pixel;void main(){pixel=vec4(colour,1.);}`;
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
    const camera = gl.getUniformLocation(program, 'camera'), groups = {};
    for (const kind of ['box', 'roll', 'oval', 'bowl']) {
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
        const data = new Float32Array(2048 * 10);
        gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
        attr('centre', 3, 10, 0, 1);
        attr('size', 3, 10, 3, 1);
        attr('yaw', 1, 10, 6, 1);
        attr('tint', 3, 10, 7, 1);
        groups[kind] = { vao, buffer, data, count: 0, vertices: vertices.length / 6 };
    }
    const colours = new Map();
    function part(kind, x, y, z, w, h, d, hex, yaw = 0) {
        let rgb = colours.get(hex);
        if (!rgb) {
            const n = parseInt(hex, 16);
            rgb = [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
            colours.set(hex, rgb);
        }
        const group = groups[kind], i = group.count++ * 10;
        if (i + 10 > group.data.length)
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
    }
    return { part, draw(width, height) {
            const scale = Math.min(1.86 / width, 1.74 / (height * .866 + 1.5) * canvas.height / canvas.width);
            gl.viewport(0, 0, canvas.width, canvas.height);
            gl.uniform4f(camera, width / 2, height / 2, scale, scale * canvas.width / canvas.height);
            gl.clearColor(.115, .086, .075, 1);
            gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
            for (const group of Object.values(groups)) {
                if (!group.count)
                    continue;
                gl.bindVertexArray(group.vao);
                gl.bindBuffer(gl.ARRAY_BUFFER, group.buffer);
                gl.bufferSubData(gl.ARRAY_BUFFER, 0, group.data, 0, group.count * 10);
                gl.drawArraysInstanced(gl.TRIANGLES, 0, group.vertices, group.count);
                group.count = 0;
            }
        } };
}

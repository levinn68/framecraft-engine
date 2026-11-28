export const VERTEX_FULLSCREEN_300 = `#version 300 es
in vec2 a_pos;
out vec2 v_uv;
void main() { v_uv = a_pos * 0.5 + 0.5; gl_Position = vec4(a_pos, 0.0, 1.0); }`;

export const GLSL_COMMON_SNIPPETS = `
float fcHash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float fcNoise(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f); return mix(mix(fcHash(i), fcHash(i + vec2(1.0, 0.0)), u.x), mix(fcHash(i + vec2(0.0, 1.0)), fcHash(i + vec2(1.0, 1.0)), u.x), u.y); }
float fcFbm(vec2 p) { float v = 0.0; float a = 0.5; mat2 rot = mat2(0.8, 0.6, -0.6, 0.8); for (int i = 0; i < 5; i++) { v += a * fcNoise(p); p = rot * p * 2.02; a *= 0.5; } return v; }
`;

export class ShaderQuad {
  constructor(canvas, fragmentSource) {
    const gl = canvas.getContext('webgl2', { antialias: true, preserveDrawingBuffer: true });
    if (!gl) throw new Error('WebGL2 context unavailable');
    this.gl = gl;
    this.program = this._compile(VERTEX_FULLSCREEN_300, fragmentSource);
    this._setupQuad();
  }
  _compile(vsSrc, fsSrc) {
    const gl = this.gl;
    const make = (type, src) => { const sh = gl.createShader(type); gl.shaderSource(sh, src); gl.compileShader(sh); if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) || 'Shader compile error'); return sh; };
    const prog = gl.createProgram();
    gl.attachShader(prog, make(gl.VERTEX_SHADER, vsSrc));
    gl.attachShader(prog, make(gl.FRAGMENT_SHADER, fsSrc));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) || 'Program link error');
    return prog;
  }
  _setupQuad() {
    const gl = this.gl;
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(this.program, 'a_pos');
    gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    this.vao = vao;
  }
  render({ t = 0, progress = 0, beat = 0, seed = 1337, uniforms = {} } = {}) {
    const gl = this.gl;
    gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
    gl.useProgram(this.program); gl.bindVertexArray(this.vao);
    const set1f = (name, val) => { const loc = gl.getUniformLocation(this.program, name); if (loc !== null) gl.uniform1f(loc, val); };
    const resLoc = gl.getUniformLocation(this.program, 'u_resolution');
    if (resLoc !== null) gl.uniform2f(resLoc, gl.canvas.width, gl.canvas.height);
    set1f('u_time', t); set1f('u_progress', progress); set1f('u_beat', beat); set1f('u_seed', seed);
    for (const [k, v] of Object.entries(uniforms)) { if (typeof v === 'number') set1f(k, v); }
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
}

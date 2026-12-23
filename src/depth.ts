// Shows a photo as a real 3D space. A depth map says how far away every pixel is, so the camera
// can turn and move a little and near things slide past far ones.
// With the camera at rest the result is exactly the photo, so it lines up with the clips.
const VERT = `#version 300 es
in vec2 p; out vec2 v; void main(){ v = p; gl_Position = vec4(p, 0., 1.); }`;
const FRAG = `#version 300 es
precision highp float; in vec2 v; out vec4 c;
uniform sampler2D photo, depth; uniform vec2 half_, off, size; uniform float s, k; uniform vec3 cam;
vec2 st(vec2 q){ q /= size; return vec2(.5 + .5 * q.x, .5 - .5 * q.y); }
void main(){
  vec2 r = (v + off) * half_;                    // ray through this pixel
  vec2 a = vec2(r.x * k + s, r.y) / (k - r.x * s); // turned by the current angle, on the photo's plane
  vec2 go = cam.xy - a * cam.z;                  // where the ray slides as it meets nearer things
  float hi = 1., lo = 0.; const float N = 30.;
  if (dot(go, go) > 1e-9) {
    for (float i = 1.; i <= N; i++) { float q = 1. - i / N; lo = q; if (texture(depth, st(a + go * q)).r >= q) break; hi = q; }
    for (int i = 0; i < 6; i++) { float q = .5 * (lo + hi); if (texture(depth, st(a + go * q)).r >= q) lo = q; else hi = q; }
  }
  vec2 at = a + go * lo; float len = length(go);
  if (len > 1e-4) { // at the edge of something near, show what is behind it rather than stretching the edge
    vec2 way = go / len, px = way * (2. * size.x / float(textureSize(depth, 0).x));
    float ahead = texture(depth, st(at + px * 4.)).r, behind = texture(depth, st(at - px * 4.)).r;
    if (behind - ahead > .06 && lo > ahead + .02) {
      vec2 edge = at + px * 5., back = edge + go * (lo - ahead); // the background, mirrored across the edge
      at = texture(depth, st(back)).r < lo - .02 ? back : edge;
    }
  }
  c = vec4(texture(photo, st(at)).rgb, 1.);
}`;

export interface Frame { x: number; y: number; w: number; h: number }
type Shot = { photo: WebGLTexture; depth: WebGLTexture; aspect: number; T: number; crop: number };

export class DepthView {
  angle = 0; limit = .3; /** above 1 shows more of the photo than at rest */ zoom = 1; /** camera offset: right, up, forward */ cam: [number, number, number] = [0, 0, 0];
  private gl: WebGL2RenderingContext | null; private c2: CanvasRenderingContext2D | null = null; private flat = new Map<string, HTMLImageElement>();
  private u: Record<string, WebGLUniformLocation | null> = {}; private shots = new Map<string, Shot>();
  private T = 1; private Th = .43; private crop = 1; private half: [number, number] = [.6, .36]; private off: [number, number] = [0, 0];

  constructor(private cv: HTMLCanvasElement, public maxWidth = 3000) {
    this.gl = cv.getContext('webgl2', { antialias: false, alpha: false }); const gl = this.gl;
    if (!gl) { this.c2 = cv.getContext('2d'); return; }
    this.setup(); cv.addEventListener('webglcontextlost', e => e.preventDefault());
  }
  private setup() {
    const gl = this.gl!; const sh = (type: number, src: string) => { const x = gl.createShader(type)!; gl.shaderSource(x, src); gl.compileShader(x); return x; };
    const pr = gl.createProgram()!; gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    for (const n of ['photo', 'depth', 'half_', 'off', 'size', 's', 'k', 'cam']) this.u[n] = gl.getUniformLocation(pr, n);
    gl.uniform1i(this.u.photo, 0); gl.uniform1i(this.u.depth, 1);
  }
  private texture(img: HTMLImageElement, mip: boolean) { // the depth map only needs one channel
    const gl = this.gl!, t = gl.createTexture()!; gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, t); mip ? gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img) : gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, img);
    if (mip) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT); return t;
  }
  /** fov: the photo's full width in degrees. crop: the share of its height shown at rest. */
  add(id: string, photo: HTMLImageElement, depth: HTMLImageElement, fov: number, crop: number) {
    const aspect = photo.naturalWidth / photo.naturalHeight, T = Math.tan(fov * Math.PI / 360);
    if (!this.gl) { this.flat.set(id, photo); this.shots.set(id, { photo: 0 as never, depth: 0 as never, aspect, T, crop }); return; }
    if (!this.shots.has(id)) this.shots.set(id, { photo: this.texture(photo, true), depth: this.texture(depth, false), aspect, T, crop });
  }
  /** Frees the memory of a picture that is no longer needed. */
  drop(id: string) { const s = this.shots.get(id); if (!s || id === this.cur) return false; this.gl?.deleteTexture(s.photo); this.gl?.deleteTexture(s.depth); this.shots.delete(id); this.flat.delete(id); return true; }
  private cur = '';
  use(id: string) {
    const s = this.shots.get(id); if (!s) return; this.cur = id; this.T = s.T; this.Th = s.T / s.aspect; this.crop = s.crop; this.angle = 0; this.zoom = 1; this.cam = [0, 0, 0]; const gl = this.gl; if (!gl) return;
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, s.photo); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, s.depth);
  }
  /** frame: where the full 16:9 picture sits inside this canvas, in CSS pixels */
  resize(vw: number, vh: number, frame: Frame) {
    const dpr = Math.min(devicePixelRatio || 1, 2, this.maxWidth / vw), W = Math.round(vw * dpr), H = Math.round(vh * dpr);
    if (this.cv.width !== W || this.cv.height !== H) { this.cv.width = W; this.cv.height = H; } this.gl?.viewport(0, 0, W, H);
    const vt = this.crop * this.Th; this.half = [vt * 16 / 9 * vw / frame.w, vt * vh / frame.h];
    this.off = [(vw / 2 - (frame.x + frame.w / 2)) / (vw / 2), -(vh / 2 - (frame.y + frame.h / 2)) / (vh / 2)];
    const X = this.half[0] * (1 + Math.abs(this.off[0])), Y = this.half[1] * (1 + Math.abs(this.off[1])); // furthest turn that stays inside the photo
    let a = Math.atan(this.T) - Math.atan(X); while (a > 0 && Y / (Math.cos(a) - X * Math.sin(a)) > this.Th) a -= .004;
    this.limit = Math.max(.02, a - .006);
  }
  /** width of the visible view in radians, so a drag moves the scene with the pointer */
  get span() { return 2 * Math.atan(this.half[0]); }
  draw() {
    const gl = this.gl, half: [number, number] = [this.half[0] * this.zoom, this.half[1] * this.zoom];
    if (gl) { const u = this.u; gl.uniform2f(u.half_, ...half); gl.uniform2f(u.off, ...this.off); gl.uniform2f(u.size, this.T, this.Th); gl.uniform1f(u.s, Math.sin(this.angle)); gl.uniform1f(u.k, Math.cos(this.angle)); gl.uniform3f(u.cam, ...this.cam); gl.drawArrays(gl.TRIANGLES, 0, 3); return; }
    const im = this.flat.get(this.cur), c = this.c2; if (!im || !c) return; // no WebGL: a flat pan
    const w = half[0] / this.T * im.width, h = half[1] / this.Th * im.height, x = (im.width - w) / 2 * (1 + this.angle / this.limit);
    c.drawImage(im, x, (im.height - h) / 2 - this.off[1] * h / 2, w, h, 0, 0, this.cv.width, this.cv.height);
  }
}

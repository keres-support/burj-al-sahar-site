// Grey blockout of the tower and apartment 11B. Units are metres.
// World: X right, Y up, -Z away from the hero camera.
// Apartment set: (x, zz) floor-plan coordinates; world X = x - 9.5, world Z = 12 - zz.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const VFOV = 40;          // every 16:9 shot
export const PANO_HFOV = 105;    // the 21:9 room stills
export const FLOOR_H = 4;
export const A = { x: -14.5, w: 10, d: 23 };
export const B = { x: -1.5, w: 16, d: 24 };
export const FRONT = 12;
const AX = -9.5, AY = 40.35;     // apartment origin

const rnd = (s => () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x6d2b79f5 | 0), ((s ^ (s >>> 13)) >>> 0) / 4294967296))(7);
const lam = (color, o = {}) => new THREE.MeshLambertMaterial({ color, ...o });
const M = {
  clay: lam(0xe6e0d6), stone: lam(0xd8d1c5), floor: lam(0xddd6ca), white: lam(0xf3efe7),
  walnut: lam(0x8f705d), walnut2: lam(0x7a5e4d), bronze: lam(0xab8c6b), copper: lam(0xb58562),
  cream: lam(0xefe4d2), rust: lam(0xa96b4e), camel: lam(0xbd9d78), dark: lam(0x4b4038),
  green: lam(0x71875a), green2: lam(0x8a9b62), trunk: lam(0x7d6a55), road: lam(0x8b8983), path: lam(0xd0c6b4),
  onyx: new THREE.MeshBasicMaterial({ color: 0xf2c47c }), onyxLine: new THREE.MeshBasicMaterial({ color: 0xd48d3a }),
  glow: new THREE.MeshBasicMaterial({ color: 0xffe2ab }), warm: new THREE.MeshBasicMaterial({ color: 0xf6cf92 }),
  opal: new THREE.MeshBasicMaterial({ color: 0xfff3dc }), flame: new THREE.MeshBasicMaterial({ color: 0xffb648 }),
  glass: new THREE.MeshLambertMaterial({ color: 0xdfe9ee, transparent: true, opacity: .3, side: THREE.DoubleSide, depthWrite: false }),
  clear: new THREE.MeshLambertMaterial({ color: 0xe8f0f4, transparent: true, opacity: .1, side: THREE.DoubleSide, depthWrite: false }),
  sheer: lam(0xf5efe4, { side: THREE.DoubleSide }), water: lam(0xb7d0d6),
  poppy: lam(0xb8685a), pond: lam(0x7f97a0), blossom: lam(0xfaf7ef),
};
const lineMat = new THREE.LineBasicMaterial({ color: 0x4a3a2c, transparent: true, opacity: .32 });

/** lite: only the tower and the lounge behind floor 11B, for the live model on the site */
export function build(lite = false) {
  const scene = new THREE.Scene();
  const env = new THREE.Group(), tower = new THREE.Group(), apt = new THREE.Group(), kitchen = new THREE.Group(), suite = new THREE.Group();
  scene.add(env, tower, apt, kitchen, suite);
  for (const g of [apt, kitchen, suite]) g.position.set(AX, AY, FRONT);

  /* ---------- helpers ---------- */
  const add = (g, geo, mat, x, y, z, o = {}) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z);
    if (o.r) m.rotation.set(...o.r); if (o.s) m.scale.set(...o.s);
    m.castShadow = o.cast !== false; m.receiveShadow = true; g.add(m);
    if (o.edge) { const l = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 30), lineMat); l.position.copy(m.position); l.rotation.copy(m.rotation); l.scale.copy(m.scale); g.add(l); }
    return m;
  };
  // floor-plan box: x0..x1, zz0..zz1, y0..y1
  const box = (g, mat, x0, x1, z0, z1, y0, y1, o = {}) => add(g, new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat, (x0 + x1) / 2, (y0 + y1) / 2, -(z0 + z1) / 2, { edge: true, ...o });
  const cyl = (g, mat, x, zz, r0, r1, y0, y1, o = {}) => add(g, new THREE.CylinderGeometry(r1, r0, y1 - y0, o.seg || 28), mat, x, (y0 + y1) / 2, -zz, o);
  const ball = (g, mat, x, y, zz, r, s, o = {}) => add(g, new THREE.IcosahedronGeometry(r, o.d ?? 2), mat, x, y, -zz, { s, ...o });

  function outline(w, d, r, n = 7) {            // rounded rectangle, x 0..w, z 0..-d
    const p = [], c = [[w - r, -r, 0], [w - r, -d + r, 1], [r, -d + r, 2], [r, -r, 3]];
    const start = [Math.PI / 2, 0, -Math.PI / 2, -Math.PI];
    c.forEach(([x, z, i]) => { for (let k = 0; k <= n; k++) { const a = start[i] - (k / n) * Math.PI / 2; p.push([x + Math.cos(a) * r, z + Math.sin(a) * r]); } });
    p.push(p[0]); return p;
  }
  function ring(g, mat, pts, y0, y1, x, z, grow = 0) {
    const v = [], idx = [];
    pts.forEach(([a, b]) => { v.push(a, y0, b, a + 0, y1, b); });
    for (let i = 0; i < pts.length - 1; i++) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mat); m.position.set(x, 0, z); g.add(m); return m;
  }
  function slab(g, mat, w, d, r, y0, y1, x, z, o = {}) {
    const s = new THREE.Shape(outline(w, d, r).map(([a, b]) => new THREE.Vector2(a, -b)));
    const geo = new THREE.ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false }); geo.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y0, z); m.castShadow = o.cast !== false; m.receiveShadow = true; g.add(m); return m;
  }
  function tree(g, x, zz, h, spread, pot = .55) {
    cyl(g, M.stone, x, zz, pot * .72, pot, 0, .85);
    cyl(g, M.trunk, x, zz, .09, .05, .8, h * .62);
    for (let i = 0; i < 11; i++) { const a = rnd() * 6.28, q = rnd(); ball(g, i % 2 ? M.green : M.green2, x + Math.cos(a) * spread * q, h * .62 + rnd() * h * .36, zz + Math.sin(a) * spread * q, spread * (.34 + rnd() * .22), [1, .8, 1], { d: 1 }); }
  }

  /* ---------- sky, ground, skyline ---------- */
  const uni = { mood: { value: 0 } };
  const crown = mergeGeometries([[0, 0, 0, 1], [.7, -.2, .3, .7], [-.6, -.15, -.4, .75], [.1, .5, -.2, .65]].map(([x, y, z, r]) => { const g = new THREE.IcosahedronGeometry(r, 1); g.translate(x, y, z); return g; }));
  if (!lite) {
  const sky = new THREE.Mesh(new THREE.SphereGeometry(5200, 48, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: uni,
    vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 d; uniform float mood; void main(){ vec3 n=normalize(d); float h=clamp(n.y*2.3,0.,1.); float side=.5+.5*n.x;
      vec3 g=mix(mix(vec3(.985,.80,.55),vec3(.95,.84,.70),side),mix(vec3(.80,.84,.86),vec3(.62,.76,.88),side),pow(h,.75));
      vec3 c=mix(vec3(.985,.87,.74),vec3(.60,.76,.93),pow(h,.55)); gl_FragColor=vec4(mix(g,c,mood),1.); }`,
  })); env.add(sky);

  const cv = document.createElement('canvas'); cv.width = cv.height = 2048; const c2 = cv.getContext('2d');
  c2.fillStyle = '#93a36c'; c2.fillRect(0, 0, 2048, 2048);
  for (let i = 0; i < 900; i++) { c2.fillStyle = ['#a3b377', '#87995f', '#b2c083', '#9aab6e'][i % 4]; c2.globalAlpha = .45; c2.beginPath(); c2.ellipse(rnd() * 2048, rnd() * 2048, 18 + rnd() * 90, 8 + rnd() * 26, rnd() * 3, 0, 7); c2.fill(); }
  c2.globalAlpha = 1;
  for (let i = 0; i < 90; i++) { c2.fillStyle = '#e4d8bb'; c2.beginPath(); c2.ellipse(rnd() * 2048, rnd() * 2048, 5 + rnd() * 10, 3 + rnd() * 5, rnd() * 3, 0, 7); c2.fill(); }
  const tex = new THREE.CanvasTexture(cv); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(9, 9); tex.anisotropy = 8; tex.colorSpace = THREE.SRGBColorSpace;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000), new THREE.MeshLambertMaterial({ map: tex })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; env.add(ground);

  const sk = [];
  const cluster = (cx, cz, n, spread, tall, alongX) => { for (let i = 0; i < n; i++) { const o = (rnd() + rnd() - 1) * spread, w = 22 + rnd() * 40, h = 26 + Math.pow(rnd(), 2.4) * tall * (1 - Math.abs(o) / spread * .6); const g = new THREE.BoxGeometry(w, h, w); const j = (rnd() - .5) * 260; g.translate(alongX ? cx + o : cx + j, h / 2, alongX ? cz + j : cz + o); sk.push(g); } };
  cluster(-420, -2700, 90, 900, 190, true); cluster(760, -2750, 60, 800, 170, true); cluster(0, -2850, 170, 2600, 45, true);
  cluster(2700, 60, 80, 700, 230, false); cluster(2850, 0, 150, 2600, 45, false); cluster(-2800, 0, 110, 2400, 60, false);
  for (const [r, h0, h1] of [[34, 0, 90], [27, 90, 170], [20, 170, 240], [13, 240, 305], [6, 305, 360], [2, 360, 425]]) { const g = new THREE.CylinderGeometry(r * .82, r, h1 - h0, 9); g.translate(-383, (h0 + h1) / 2, -2850); sk.push(g.toNonIndexed()); }
  env.add(new THREE.Mesh(mergeGeometries(sk.map(g => g.index ? g.toNonIndexed() : g)), lam(0x8d8a88)));

  /* trees on the course */
  const spots = [];
  while (spots.length < 1500) { const near = spots.length < 420, R = near ? 210 : 1500, x = (rnd() - .5) * 2 * R + (near ? 0 : 200), z = (rnd() - .5) * 2 * R - (near ? 0 : 200);
    if (Math.abs(x) < 47 && z > -34 && z < 47) continue; if (z > 44 && z < 82) continue; if (Math.hypot(x + 7, z - 184) < 60) continue; if (z > 82 && Math.abs(x) < 130) continue; spots.push([x, z, 2.2 + rnd() * 3]); }
  const mk = (geo, mat, list, f) => { const im = new THREE.InstancedMesh(geo, mat, list.length), o = new THREE.Object3D(); list.forEach((p, i) => { f(o, p); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; env.add(im); };
  mk(crown, M.green, spots.filter((_, i) => i % 2), (o, [x, z, r]) => { o.position.set(x, r * 1.5, z); o.scale.set(r, r * .85, r); o.rotation.y = x; });
  mk(crown, M.green2, spots.filter((_, i) => !(i % 2)), (o, [x, z, r]) => { o.position.set(x, r * 1.5, z); o.scale.set(r, r * .85, r); o.rotation.y = z; });
  mk(new THREE.CylinderGeometry(.12, .16, 1, 5), M.trunk, spots, (o, [x, z, r]) => { o.position.set(x, r * .5, z); o.scale.set(r * .8, r * 1.4, r * .8); o.rotation.set(0, 0, 0); });
  const frond = mergeGeometries(Array.from({ length: 11 }, (_, i) => { const g = new THREE.ConeGeometry(.38, 3.6, 4); g.scale(1, 1, .3); g.rotateZ(-1.95 + (i % 2) * .4); g.translate(1.6, i % 2 ? .1 : -.35, 0); g.rotateY(i / 11 * 6.283); return g; }));
  const palms = [[-66, 43, 11], [-57, 45, 9.5], [-73, 47, 10], [-49, 42, 9], [58, 43, 11], [67, 46, 10], [51, 44, 9], [76, 44, 11], [-62, 86, 10], [-51, 89, 8.5], [50, 87, 10], [40, 90, 8], [-88, 45, 11], [90, 45, 10]];
  mk(frond, M.green, palms, (o, [x, z, h]) => { o.position.set(x, h, z); o.scale.setScalar(1.15); o.rotation.set(0, x, 0); });
  mk(new THREE.CylinderGeometry(.2, .32, 1, 7), M.trunk, palms, (o, [x, z, h]) => { o.position.set(x, h / 2, z); o.scale.set(1, h, 1); o.rotation.set(0, 0, 0); });

  /* road, drop-off, cars */
  const flat = (mat, w, d, x, z, y) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; env.add(m); };
  flat(M.path, 900, 30, 0, 63, .12); flat(M.road, 900, 9.5, 0, 56, .24); flat(M.road, 900, 9.5, 0, 69, .24); flat(M.path, 60, 34, 0, 30, .15);
  for (let i = -30; i < 30; i++) { flat(M.white, 3, .22, i * 9, 56, .36); flat(M.white, 3, .22, i * 9, 69, .36); }
  const disc = (mat, r, x, z, y, h) => add(env, new THREE.CylinderGeometry(r, r, h, 48), mat, x, y + h / 2, z);
  disc(M.road, 12.5, 6, 32, .15, .12); disc(M.stone, 6.4, 6, 32, .05, .6); disc(M.water, 5.7, 6, 32, .1, .62); disc(M.stone, 2.2, 6, 32, .1, 1.3); disc(M.water, 1.9, 6, 32, .2, 1.3);
  const car = (x, z, mat) => { add(env, new THREE.BoxGeometry(4.7, .85, 1.9), mat, x, .85, z); add(env, new THREE.BoxGeometry(2.5, .7, 1.7), M.dark, x - .15, 1.55, z); };
  car(-62, 55, M.dark); car(-34, 70, M.white); car(-20, 55, M.rust); car(8, 70, M.stone); car(46, 69, M.dark); car(-9, 33, M.stone); car(20, 27, M.dark);

  }
  /* ---------- podium ---------- */
  const pod = (x, w, z, d, h) => { slab(tower, M.bronze, w, d, 5, 0, h, x, z); slab(tower, M.stone, w + .8, d + .8, 5.3, h, h + .5, x - .4, z + .4);
    const n = Math.floor(w / .9); for (let i = 1; i < n; i++) if (i * .9 > 5 && i * .9 < w - 5) add(tower, new THREE.BoxGeometry(.16, h - 5.2, .3), M.copper, x + i * .9, h - (h - 5.2) / 2, z + .1, { cast: false });
    add(tower, new THREE.BoxGeometry(w - 11, 3.4, .2), M.warm, x + w / 2, 2.3, z + .15, { cast: false }); };
  pod(-51, 34, 17, 26, 10); pod(16, 40, 14, 24, 9.5); slab(tower, M.stone, 20, 9, 2, 7.6, 8.4, 17, 24);
  for (let i = 0; i < 46; i++) { const left = i % 2, x = left ? -48 + rnd() * 28 : 20 + rnd() * 33, z = 12 - rnd() * 16, r = 1.1 + rnd() * 1.1; add(tower, crown, i % 3 ? M.green : M.green2, x, 10.6 + r, z, { s: [r, r * .8, r] }); }

  /* ---------- tower ---------- */
  const oA = outline(A.w, A.d, 2.2), oB = outline(B.w, B.d, 2.6);
  const grow = (o, w, d, k) => o.map(([x, z]) => [w / 2 + (x - w / 2) * (1 + k * 2 / w), -d / 2 + (z + d / 2) * (1 + k * 2 / d)]);
  const garden = { A: [[3, 4], [11, 12]], B: [[7, 8]] }, tall = { A: [[19, 20]], B: [[3, 4]] };
  function wing(key, W, o) {
    const skip = new Set([...garden[key], ...(tall[key])].map(p => p[1]));
    for (let f = 1; f <= 20; f++) {
      const y = (f - 1) * FLOOR_H, isTop = skip.has(f), pair = [...garden[key], ...tall[key]].find(p => p[0] === f), h = pair ? 8 : 4;
      if (isTop) continue;
      slab(tower, M.bronze, W.w + .7, W.d + .7, 2.5, y - .25, y + .12, W.x - .35, FRONT + .35);
      if (pair && garden[key].includes(pair)) {              // open double-height garden or hall
        const mat = key === 'B' ? M.warm : M.bronze;
        slab(tower, mat, W.w - 4.4, W.d - 4, 1.4, y + .12, y + 7.7, W.x + 2.2, FRONT - 3, { cast: false });
        for (const px of [.9, W.w * .36, W.w * .66, W.w - .9]) add(tower, new THREE.BoxGeometry(.45, 7.7, .45), M.copper, W.x + px, y + 3.9, FRONT - 1.1);
        for (let i = 0; i < (key === 'A' ? 5 : 4); i++) { const px = key === 'A' ? 1.2 + i * 1.9 : [.9, 1.6, W.w - 1.2, W.w - .7][i], r = key === 'A' ? 1 + rnd() * .5 : .7; add(tower, crown, i % 2 ? M.green : M.green2, W.x + px, y + 1.6 + rnd() * 1.6, FRONT - 1.2, { s: [r, r, r] }); }
        continue;
      }
      const is11B = key === 'B' && f === 11;
      if (!is11B) {
        const lit = f < 13 || f > 18, g = lit ? M.warm : new THREE.MeshBasicMaterial({ color: 0xdccfb8 });
        slab(tower, g, W.w - 3, W.d - 3, 1.6, y + .2, y + h - .35, W.x + 1.5, FRONT - 1.5, { cast: false });
        for (let i = 0; i < 5; i++) add(tower, new THREE.BoxGeometry(.9 + rnd() * 1.4, .7 + rnd() * 1.2, .4), rnd() > .5 ? M.walnut : M.cream, W.x + 1.6 + rnd() * (W.w - 3.2), y + .7, FRONT - 1.1, { cast: false });
      }
      const gl = ring(tower, is11B ? M.clear : M.glass, o, y + .12, y + h - .25, W.x, FRONT); gl.renderOrder = 5; if (is11B) gl.userData.b11 = true;
      const seg = []; for (let i = 0; i < o.length - 1; i++) { const [x0, z0] = o[i], [x1, z1] = o[i + 1], L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 1.9)); for (let k = 0; k < n; k++) { const x = x0 + (x1 - x0) * k / n, z = z0 + (z1 - z0) * k / n; seg.push(x, y + .1, z, x, y + h - .25, z); } }
      const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(seg, 3)); const ls = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0x7a5a3a, transparent: true, opacity: .55 })); ls.position.set(W.x, 0, FRONT); tower.add(ls);
    }
    slab(tower, M.bronze, W.w + .7, W.d + .7, 2.5, 79.75, 80.4, W.x - .35, FRONT + .35);
  }
  wing('A', A, oA); wing('B', B, oB);
  for (let i = 0; i < 3; i++) slab(tower, M.copper, A.w + 1 + i * .7, A.d + 1 + i * .7, 2.8, 80.4 + i * .9, 81.3 + i * .9, A.x - .5 - i * .35, FRONT + .5 + i * .35);
  add(tower, new THREE.BoxGeometry(3, 82, 17), M.copper, -3, 41, 0);
  for (let i = 0; i < 7; i++) add(tower, new THREE.BoxGeometry(.14, 81, .35), M.bronze, -4.3 + i * .43, 40.5, 8.65, { cast: false });
  for (let f = 1; f < 20; f += 2) add(tower, new THREE.BoxGeometry(3, .18, .5), M.dark, -3, f * 4, 8.7, { cast: false });

  /* ---------- apartment 11B: lounge and dining (inside the B wing) ---------- */
  const H = 3.3, pit = { x: 14.4, z: 5.9, r: 3.05 };
  { // floor with the round pit cut out
    const s = new THREE.Shape([[0, 0], [23.8, 0], [23.8, 16], [0, 16]].map(p => new THREE.Vector2(...p))); s.holes.push(new THREE.Path().absarc(pit.x, pit.z, pit.r, 0, 7));
    const g = new THREE.ShapeGeometry(s, 48); const f = new THREE.Mesh(g, M.floor); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; apt.add(f);
    cyl(apt, M.stone, pit.x, pit.z, pit.r, pit.r, -.3, -.28, { seg: 64 });
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(pit.r, pit.r, .3, 64, 1, true), new THREE.MeshLambertMaterial({ color: 0xc9b294, side: THREE.BackSide })); rim.position.set(pit.x, -.15, -pit.z); apt.add(rim);
    const lip = new THREE.Mesh(new THREE.RingGeometry(pit.r, pit.r + .32, 64), M.camel); lip.rotation.x = -Math.PI / 2; lip.position.set(pit.x, .012, -pit.z); apt.add(lip);
  }
  const arc = (r0, r1, a0, a1, h, y, mat, g = apt, cx = pit.x, cz = pit.z) => { const s = new THREE.Shape(); s.absarc(0, 0, r1, a0, a1, false); s.absarc(0, 0, r0, a1, a0, true); const geo = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 2, curveSegments: 40 }); geo.rotateX(-Math.PI / 2); add(g, geo, mat, cx, y, -cz); };
  arc(3.35, 4.35, .42, 2.95, .38, 0, M.cream); arc(4.1, 4.5, .42, 2.95, .78, 0, M.cream);
  for (let i = 0; i < 9; i++) { const a = .62 + i * .27; add(apt, new THREE.BoxGeometry(.5, .42, .16), [M.camel, M.walnut, M.cream][i % 3], pit.x + Math.cos(a) * 3.95, .68, -(pit.z + Math.sin(a) * 3.95), { r: [-.25, a + Math.PI / 2, 0] }); }
  cyl(apt, M.dark, pit.x, pit.z, 1.35, 1.35, -.28, -.2, { seg: 48 }); cyl(apt, M.stone, pit.x, pit.z, 1, 1.06, -.2, .28, { seg: 48 }); cyl(apt, M.dark, pit.x, pit.z, .62, .62, .28, .3);
  for (const [dx, dz, h] of [[0, 0, .55], [.18, .1, .36], [-.16, .08, .4], [.05, -.17, .32]]) add(apt, new THREE.ConeGeometry(.13, h, 8), M.flame, pit.x + dx, .3 + h / 2, -(pit.z + dz), { cast: false });
  // ceiling with a cove ring
  box(apt, M.white, 0, 23.8, 0, 16, H, H + .1, { edge: false, cast: false });
  { const t = new THREE.Mesh(new THREE.RingGeometry(3.7, 4.05, 64), M.glow); t.rotation.x = Math.PI / 2; t.scale.set(1.35, 1, 1); t.position.set(pit.x + .5, H - .012, -pit.z); apt.add(t); const u = t.clone(); u.material = M.clay; u.scale.set(1.24, .9, 1); u.position.y = H - .02; apt.add(u); }
  // chandelier
  for (let i = 0; i < 15; i++) { const a = i * 2.4, q = .22 + .075 * i, y = 2.32 + rnd() * .55, r = .2 + rnd() * .16; ball(apt, M.copper, pit.x + 1.2 + Math.cos(a) * q * 1.4, y, pit.z + .2 + Math.sin(a) * q, r, [1.2, .9, 1.05], { d: 1 }); cyl(apt, M.dark, pit.x + 1.2 + Math.cos(a) * q * 1.4, pit.z + .2 + Math.sin(a) * q, .008, .008, y, H, { seg: 4 }); }
  // onyx wall, console, lamp
  box(apt, M.walnut, 8.6, 15.7, 11.5, 11.8, 0, H); box(apt, M.onyx, 9.2, 15.2, 11.42, 11.5, .8, 3.12, { edge: false });
  for (let i = 1; i < 4; i++) box(apt, M.onyxLine, 9.2 + i * 1.5 - .012, 9.2 + i * 1.5 + .012, 11.4, 11.42, .8, 3.12, { edge: false }); box(apt, M.onyxLine, 9.2, 15.2, 11.4, 11.42, 1.95, 1.975, { edge: false });
  for (let i = 0; i < 26; i++) add(apt, new THREE.BoxGeometry(.02, .25 + rnd() * .8, .02), M.onyxLine, 9.4 + rnd() * 5.6, 1 + rnd() * 1.9, -11.4, { r: [0, 0, (rnd() - .5) * 2.4], cast: false });
  box(apt, M.walnut2, 9.1, 15.4, 10.75, 11.4, 0, .58); box(apt, M.stone, 9, 15.5, 10.68, 11.42, .58, .7);
  cyl(apt, M.bronze, 14.4, 11.05, .05, .04, .7, 1.08); add(apt, new THREE.SphereGeometry(.3, 24, 12, 0, 6.3, 0, 1.57), M.bronze, 14.4, 1.06, -11.05); cyl(apt, M.dark, 13.2, 11.05, .1, .15, .7, 1.12); cyl(apt, M.stone, 11.4, 11.05, .12, .09, .7, .92); cyl(apt, M.dark, 10.4, 11.05, .09, .12, .7, .88);
  box(apt, M.walnut2, 15.7, 16.3, 11.3, 16, 0, H); box(apt, M.walnut, 8.6, 9.1, 11.8, 16, 0, H); box(apt, M.walnut2, 7.6, 8.7, 9.6, 12, 0, H); box(apt, M.walnut, 0, 8.6, 12.4, 12.7, 0, H);
  // windows: back right, far end, plus sheers
  const win = (g, x0, x1, z0, z1, n) => { const gx = Math.abs(x1 - x0) > Math.abs(z1 - z0); const m = new THREE.Mesh(new THREE.PlaneGeometry(gx ? x1 - x0 : z1 - z0, H), M.clear); m.position.set((x0 + x1) / 2, H / 2, -(z0 + z1) / 2); if (!gx) m.rotation.y = Math.PI / 2; g.add(m);
    for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; box(g, M.dark, x - .04, x + .04, z - .04, z + .04, 0, H, { edge: false }); } box(g, M.dark, Math.min(x0, x1) - .04, Math.max(x0, x1) + .04, Math.min(z0, z1) - .04, Math.max(z0, z1) + .04, 0, .06, { edge: false }); box(g, M.dark, Math.min(x0, x1) - .04, Math.max(x0, x1) + .04, Math.min(z0, z1) - .04, Math.max(z0, z1) + .04, H - .08, H, { edge: false }); };
  const sheer = (g, x0, x1, z0, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(L * 14), v = [], id = []; for (let i = 0; i <= n; i++) { const t = i / n, w = Math.sin(i * 1.5) * .07, nx = (z1 - z0) / L, nz = -(x1 - x0) / L; v.push(x0 + (x1 - x0) * t + nx * w, 0, -(z0 + (z1 - z0) * t + nz * w), x0 + (x1 - x0) * t + nx * w, H, -(z0 + (z1 - z0) * t + nz * w)); if (i < n) id.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3); } const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); b.setIndex(id); b.computeVertexNormals(); const m = new THREE.Mesh(b, M.sheer); m.receiveShadow = true; g.add(m); };
  win(apt, 16.3, 23.8, 15.9, 15.9, 5); win(apt, .1, .1, .2, 12.4, 6); sheer(apt, .3, .3, .3, 1.7); sheer(apt, .3, .3, 9.6, 12.2); sheer(apt, 16.4, 16.9, 15.6, 15.6);
  // front face: walnut panels and sheers (nearest the left limit)
  for (let i = 0; i < 4; i++) box(apt, i % 2 ? M.walnut : M.walnut2, 13.2 + i * 1.35, 14.52 + i * 1.35, .1, .22, 0, H); sheer(apt, 7.8, 13.1, .3, .3);
  // dining
  cyl(apt, M.walnut2, 3.6, 3.4, .5, .4, 0, .7); box(apt, M.walnut2, 2, 5.2, 2.75, 4.05, .7, .78); cyl(apt, M.dark, 3.6, 3.4, .1, .13, .78, 1.08);
  const chair = (g, x, zz, a) => { const c = new THREE.Group(); c.position.set(x, 0, -zz); c.rotation.y = a; g.add(c); add(c, new THREE.BoxGeometry(.56, .14, .54), M.cream, 0, .47, 0, { edge: false }); const b = new THREE.Mesh(new THREE.CylinderGeometry(.33, .31, .42, 18, 1, true, Math.PI * .5, Math.PI), new THREE.MeshLambertMaterial({ color: 0xefe4d2, side: 2 })); b.position.set(0, .72, 0); b.rotation.y = Math.PI / 2; b.castShadow = true; c.add(b); for (const [u, w] of [[.2, .2], [-.2, .2], [.2, -.2], [-.2, -.2]]) add(c, new THREE.CylinderGeometry(.02, .02, .42, 6), M.walnut2, u, .21, w); };
  for (let i = 0; i < 3; i++) { chair(apt, 2.7 + i * .95, 2.35, 0); chair(apt, 2.7 + i * .95, 4.45, Math.PI); } chair(apt, 1.55, 3.4, -Math.PI / 2); chair(apt, 5.7, 3.4, Math.PI / 2);
  { const t = new THREE.Mesh(new THREE.TorusGeometry(1.25, .035, 8, 64), M.bronze); t.rotation.x = Math.PI / 2; t.position.set(3.6, 2.25, -3.4); apt.add(t); const u = new THREE.Mesh(new THREE.TorusGeometry(1.25, .02, 8, 64), M.glow); u.rotation.x = Math.PI / 2; u.position.set(3.6, 2.21, -3.4); apt.add(u); }
  for (let i = 0; i < 6; i++) add(apt, i % 2 ? new THREE.SphereGeometry(.24 - i * .012, 18, 12) : new THREE.OctahedronGeometry(.33 - i * .012, 1), M.camel, 5.9, .35 + i * .44, -6.1, { s: [1, 1.05, 1] });
  tree(apt, 7.1, 8.4, 2.5, .62, .42); tree(apt, 15.3, .98, 2.9, .72, .5); tree(apt, 17.2, 14.7, 1.9, .5, .36); tree(apt, 17.9, 13.4, 1.4, .42, .3); tree(apt, 18.6, 15, 1.3, .42, .3);
  box(apt, M.walnut2, 17.6, 19.4, 10.2, 11.1, 0, .5); box(apt, M.dark, 17.9, 18.7, 10.4, 10.9, .5, .58, { edge: false }); box(apt, M.cream, 17.95, 18.6, 10.45, 10.85, .58, .65, { edge: false }); cyl(apt, M.dark, 19, 10.65, .1, .15, .5, .82);

  /* ---------- kitchen ---------- */
  if (!lite) {
  const K = kitchen;
  box(K, M.floor, -1, 9.4, -10.6, 0, -.05, 0, { edge: false }); box(K, M.white, -1, 9.4, -10.6, 0, H, H + .1, { edge: false, cast: false });
  { const t = (x0, x1, z0, z1) => box(K, M.glow, x0, x1, z0, z1, H - .03, H - .01, { edge: false, cast: false }); t(-.2, 8.6, -9.9, -9.7); t(-.2, 8.6, -1.6, -1.4); t(-.2, 0, -9.9, -1.4); t(8.4, 8.6, -9.9, -1.4); for (const z of [-8.3, -6, -3.7]) box(K, M.bronze, .1, 8.3, z - .09, z + .09, H - .2, H - .02); }
  box(K, M.walnut, -1, 6.9, -10.7, -10.5, 0, H); box(K, M.walnut, 8.35, 9.4, -10.7, -10.5, 0, H); box(K, M.walnut, 6.9, 8.35, -10.7, -10.5, 2.65, H);
  for (const [a, b] of [[6.88, 6.98], [8.27, 8.37]]) box(K, M.bronze, a, b, -10.72, -10.36, 0, 2.7); box(K, M.bronze, 6.88, 8.37, -10.72, -10.36, 2.6, 2.7);
  // wine wall
  box(K, M.warm, 5, 6.55, -10.5, -10.2, .12, 3, { edge: false }); for (const [a, b] of [[4.95, 5.03], [5.74, 5.81], [6.52, 6.6]]) box(K, M.bronze, a, b, -10.5, -9.95, .06, 3.05); for (let i = 0; i < 9; i++) { box(K, M.bronze, 5, 6.55, -10.4, -10, .3 + i * .32, .32 + i * .32, { edge: false }); for (let j = 0; j < 9; j++) if (j !== 4) cyl(K, M.dark, 5.12 + j * .162, -10.1, .035, .035, .34 + i * .32, .54 + i * .32, { seg: 6 }); }
  // cabinets, counter, onyx strip
  box(K, M.walnut2, -.6, 4.9, -10.5, -9.85, 0, .88); box(K, M.white, -.6, 4.9, -10.5, -9.8, .88, .95); box(K, M.white, -.6, 3.9, -10.5, -10.42, .95, 1.6); box(K, M.onyx, -.6, 3.9, -10.5, -10.4, 1.6, 2.15, { edge: false }); for (let i = 0; i < 5; i++) box(K, M.walnut, -.6 + i * .9, .28 + i * .9, -10.5, -10, 2.15, H); box(K, M.walnut2, 3.92, 4.9, -10.5, -9.86, .95, H); box(K, M.dark, 4.05, 4.75, -9.86, -9.83, 1.2, 1.75);
  // island and stools
  box(K, M.white, -.1, 4.6, -7.4, -6.2, .84, .95); box(K, M.white, -.1, .05, -7.4, -6.2, 0, .84); box(K, M.white, 4.45, 4.6, -7.4, -6.2, 0, .84); box(K, M.walnut2, .05, 4.45, -7.3, -6.55, 0, .84);
  for (let i = 0; i < 4; i++) { const x = .75 + i * 1.02; add(K, new THREE.CylinderGeometry(.27, .24, .16, 20), M.cream, x, .7, 5.75); const b = new THREE.Mesh(new THREE.CylinderGeometry(.29, .27, .3, 18, 1, true, -Math.PI / 2, Math.PI), new THREE.MeshLambertMaterial({ color: 0xefe4d2, side: 2 })); b.position.set(x, .9, 5.7); b.rotation.y = Math.PI; b.castShadow = true; K.add(b); for (const [u, w] of [[.17, .17], [-.17, .17], [.17, -.17], [-.17, -.17]]) add(K, new THREE.CylinderGeometry(.015, .015, .64, 6), M.bronze, x + u, .32, 5.75 + w); }
  for (let i = 0; i < 3; i++) { ball(K, M.opal, 1 + i * 1.25, 1.95, -6.8, .19, [1, 1, 1], { cast: false }); cyl(K, M.dark, 1 + i * 1.25, -6.8, .008, .008, 2.1, H, { seg: 4 }); }
  add(K, new THREE.CylinderGeometry(.26, .14, .12, 20), M.dark, 3.1, 1.01, 6.8); for (let i = 0; i < 5; i++) ball(K, M.flame, 3 + (i % 3) * .1, 1.09, -6.75 - (i > 2 ? .1 : 0), .06, [1, 1, 1]); cyl(K, M.stone, .8, -6.85, .08, .1, .95, 1.2); for (let i = 0; i < 6; i++) ball(K, M.blossom, .7 + rnd() * .22, 1.27 + rnd() * .12, -6.8 - rnd() * .12, .08, [1, 1, 1], { d: 1 });
  // left wall (x 9): painting, sconces, credenza
  box(K, M.walnut, 9, 9.3, -10.6, -2.4, 0, H); for (let i = 1; i < 5; i++) box(K, M.walnut2, 8.985, 9, -10.6 + i * 1.65, -10.585 + i * 1.65, 0, H, { edge: false });
  box(K, M.bronze, 8.9, 9, -7.75, -6.15, 1.12, 2.5); box(K, M.poppy, 8.88, 8.9, -7.68, -6.22, 1.18, 1.75, { edge: false }); box(K, M.pond, 8.88, 8.9, -7.68, -6.22, 1.75, 2.44, { edge: false });
  for (const z of [-8.15, -5.75]) { box(K, M.bronze, 8.84, 9, z - .06, z + .06, 1.55, 2.15); box(K, M.glow, 8.8, 8.84, z - .04, z + .04, 1.6, 2.1, { edge: false }); }
  box(K, M.bronze, 8.4, 9, -8, -5.7, .12, .74); cyl(K, M.camel, 8.7, -5.98, .13, .17, .74, 1.12); for (let i = 0; i < 9; i++) add(K, new THREE.CylinderGeometry(.008, .012, .8, 4), M.walnut2, 8.7 + (rnd() - .5) * .3, 1.45, 5.98 + (rnd() - .5) * .3, { r: [(rnd() - .5) * .6, 0, (rnd() - .5) * .6] }); box(K, M.cream, 8.5, 8.85, -7.3, -6.8, .74, .86);
  box(K, M.walnut2, 9.3, 12.5, -2.6, -2.4, 0, H); box(K, M.walnut, 8.7, 9.4, -.5, 0, 0, H); box(K, M.walnut2, 7.7, 8.7, -.4, -.1, 0, H);
  // right glazing (x -1)
  win(K, -.95, -.95, -10.5, -.4, 6); sheer(K, -.75, -.75, -10.4, -9.5); tree(K, -.15, -5.1, 2.6, .66, .44); tree(K, -.35, -9.35, 2, .42, .3); box(K, M.walnut2, -1, 2.3, -.4, -.1, 0, H);

  /* ---------- master suite ---------- */
  const S = suite;
  box(S, M.walnut2, 6, 17.2, -19.2, -10.7, -.05, 0, { edge: false }); box(S, M.white, 6, 19.4, -19.2, -10.7, H, H + .1, { edge: false, cast: false });
  { const pts = []; for (let i = 0; i < 26; i++) for (let j = 0; j < 20; j++) { const x = 6.3 + i * .42, z = 10.9 + j * .42, s = (i + j) % 2 ? 1 : -1; pts.push(x - .2, .004, z - .2 * s, x + .2, .004, z + .2 * s); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); S.add(new THREE.LineSegments(g, lineMat)); }
  { const t = (x0, x1, z0, z1) => box(S, M.glow, x0, x1, z0, z1, H - .03, H - .01, { edge: false, cast: false }); t(7.5, 16, -12.1, -11.9); t(7.5, 16, -18.2, -18); t(7.5, 7.7, -18.2, -11.9); t(15.8, 16, -18.2, -11.9); }
  box(S, M.walnut, 8.4, 17, -10.9, -10.7, 0, H); box(S, M.walnut, 6, 6.95, -10.9, -10.7, 0, H); box(S, M.walnut, 5.8, 6, -19.2, -10.7, 0, H); box(S, M.walnut, 6, 17, -19.3, -19.1, 0, H);
  for (let i = 1; i < 7; i++) { box(S, M.walnut2, 6 + i * 1.6, 6.015 + i * 1.6, -19.1, -19.085, 0, H, { edge: false }); }
  // bed on the left wall (zz -10.9)
  box(S, M.rust, 12.6, 15.3, -11.15, -10.9, .1, 1.35); for (let i = 0; i < 13; i++) box(S, M.rust, 12.62 + i * .206, 12.8 + i * .206, -11.24, -11.14, .3, 1.38, { edge: false });
  box(S, M.dark, 12.85, 15.05, -13.4, -11.2, .1, .3); box(S, M.white, 12.88, 15.02, -13.36, -11.2, .3, .62); box(S, M.camel, 12.84, 15.06, -13, -12.35, .5, .65); for (const [x, m] of [[13.3, M.white], [14.5, M.white], [13.6, M.rust], [14.25, M.rust]]) add(S, new THREE.BoxGeometry(.66, .4, .2), m, x, .84, m === M.rust ? 11.62 : 11.4, { r: [-.3, 0, 0] });
  box(S, M.cream, 13, 14.9, -14.15, -13.6, .12, .48); for (const x of [12.1, 15.85]) { box(S, M.dark, x - .33, x + .33, -11.45, -10.95, .1, .55); cyl(S, M.warm, x, -11.2, .09, .09, .55, .82); cyl(S, M.opal, x, -11.2, .2, .15, .82, 1.12, { cast: false }); }
  box(S, M.bronze, 13.25, 14.65, -10.98, -10.9, 1.65, 2.75); box(S, M.pond, 13.31, 14.59, -11, -10.98, 1.71, 2.69, { edge: false }); for (let i = 0; i < 12; i++) ball(S, i % 2 ? M.green2 : M.blossom, 13.45 + rnd() * 1, 1.85 + rnd() * .7, -11, .07, [1.6, .7, .1], { d: 1 });
  // left limit: narrow window, sunburst mirror, flowers
  box(S, new THREE.MeshBasicMaterial({ color: 0xcfdfe8 }), 11.35, 11.75, -10.92, -10.89, .5, 2.9, { edge: false }); for (const x of [11.3, 11.75]) box(S, M.dark, x, x + .05, -10.96, -10.86, .5, 2.95, { edge: false });
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, L = i % 2 ? .3 : .2; add(S, new THREE.BoxGeometry(L, .035, .03), M.bronze, 10.5 + Math.cos(a) * (.32 + L / 2), 1.85 + Math.sin(a) * (.32 + L / 2), 10.98, { r: [0, 0, a] }); } add(S, new THREE.CylinderGeometry(.3, .3, .05, 40), M.pond, 10.5, 1.85, 10.96, { r: [Math.PI / 2, 0, 0] });
  box(S, M.dark, 9.9, 11.1, -11.35, -10.95, .1, .8); cyl(S, M.stone, 10.85, -11.15, .07, .09, .8, 1.05); for (let i = 0; i < 6; i++) ball(S, M.blossom, 10.75 + rnd() * .2, 1.12 + rnd() * .1, -11.1 - rnd() * .1, .07, [1, 1, 1], { d: 1 });
  // rug, chair, floor lamp, onyx on the right wall
  box(S, M.cream, 11.6, 16.2, -16.2, -12.4, .005, .02, { edge: false, cast: false }); add(S, new THREE.CylinderGeometry(.46, .4, .4, 24), M.rust, 15.9, .3, 17.3); { const b = new THREE.Mesh(new THREE.CylinderGeometry(.52, .46, .5, 24, 1, true, 0, Math.PI), new THREE.MeshLambertMaterial({ color: 0xb0623c, side: 2 })); b.position.set(15.9, .7, 17.3); b.rotation.y = -.7; S.add(b); }
  cyl(S, M.bronze, 15, -18.3, .16, .16, 0, .03); cyl(S, M.bronze, 15, -18.3, .018, .018, 0, 1.6); add(S, new THREE.SphereGeometry(.22, 20, 10, 0, 6.3, 0, 1.57), M.bronze, 15, 1.55, 18.3);
  box(S, M.onyx, 11.6, 14.2, -19.1, -19.03, .35, 3.05, { edge: false }); for (let i = 1; i < 3; i++) box(S, M.onyxLine, 11.6, 14.2, -19.03, -19.02, .35 + i * .9, .37 + i * .9, { edge: false }); box(S, M.onyxLine, 12.89, 12.91, -19.03, -19.02, .35, 3.05, { edge: false }); for (let i = 0; i < 14; i++) add(S, new THREE.BoxGeometry(.02, .3 + rnd() * .6, .02), M.onyxLine, 11.8 + rnd() * 2.2, .7 + rnd() * 2.1, 19.02, { r: [0, 0, (rnd() - .5) * 2.4], cast: false });
  // balcony doors (x 17): fixed panes each side, open middle
  box(S, M.walnut, 16.95, 17.15, -12.1, -10.7, 0, H); box(S, M.walnut, 16.95, 17.15, -19.2, -18.2, 0, H); win(S, 17, 17, -18.2, -16.6, 1); win(S, 17, 17, -13.7, -12.1, 1); box(S, M.dark, 16.96, 17.04, -16.6, -13.7, H - .1, H, { edge: false }); sheer(S, 16.8, 16.8, -13, -12.1); sheer(S, 16.8, 16.8, -18.2, -17.4);
  box(S, M.stone, 17.1, 19.4, -19.2, -10.7, -.05, 0, { edge: false }); { const m = new THREE.Mesh(new THREE.PlaneGeometry(8.5, 1), M.clear); m.rotation.y = Math.PI / 2; m.position.set(19.3, .5, 14.95); S.add(m); box(S, M.dark, 19.27, 19.33, -19.2, -10.7, 1, 1.04, { edge: false }); } tree(S, 18.3, -17, 2.1, .52, .38);

  }
  /* ---------- light ---------- */
  const hemi = new THREE.HemisphereLight(0xfff3e2, 0xb9a68a, 1.75); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffd9a0, 2.1); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -.0006; sun.shadow.normalBias = .05; scene.add(sun, sun.target);
  const lamps = [[14.4, 1.4, 5.9, apt, 5], [12.5, 1.5, 9.4, apt, 6], [4, 1.5, 4, apt, 4], [3, 1.5, -5, kitchen, 5], [7.4, 1.6, -6.6, kitchen, 5], [12, 1.5, -15, suite, 5], [9, 1.6, -13, suite, 5]].map(([x, y, z, g, p]) => { const l = new THREE.PointLight(0xffd29a, p, 13, 1.6); l.position.set(x, y, -z); g.add(l); return l; });
  scene.fog = new THREE.Fog(0xf0d3ab, 420, 5200);

  const gold = { fog: new THREE.Color(0xf1d5b0), sun: new THREE.Color(0xffd29a), h0: new THREE.Color(0xfff0da) }, dawn = { fog: new THREE.Color(0xf0dccb), sun: new THREE.Color(0xfff1da), h0: new THREE.Color(0xf3f5fb) };
  function setMood(m, inside) {
    uni.mood.value = m; scene.fog.color.lerpColors(gold.fog, dawn.fog, m); sun.color.lerpColors(gold.sun, dawn.sun, m); hemi.color.lerpColors(gold.h0, dawn.h0, m); hemi.intensity = inside ? 2.45 : 2.0; sun.intensity = inside ? 1.5 : 2.3;
  }
  function setSun(kind) { // shadow frustum for the tower or for one room
    const t = { tower: [[0, 30, 10], [-120, 130, 120], 110], lounge: [[5, 41, 4], [30, 58, -28], 20], kitchen: [[-5, 41, 18], [-34, 58, 26], 14], suite: [[2, 41, 27], [34, 56, 22], 16] }[kind];
    sun.target.position.set(...t[0]); sun.position.set(...t[1]); const c = sun.shadow.camera, r = t[2]; c.left = c.bottom = -r; c.right = c.top = r; c.near = 1; c.far = 360; c.updateProjectionMatrix(); sun.shadow.needsUpdate = true;
  }
  return { scene, env, tower, apt, kitchen, suite, lamps, setMood, setSun };
}

/* ---------- cameras ---------- */
const P = (x, zz, y = 1.55) => [x + AX, AY + y, FRONT - zz];
export const POSE = {
  hero: { p: [-7, 34, 184], yaw: 0, pitch: 0 },
  lounge: { p: P(21.8, 4.6, 1.62), yaw: 68, pitch: -2 },
  kitchen: { p: P(4.9, -.75, 1.55), yaw: 180, pitch: -1 },
  suite: { p: P(7.0, -15.1, 1.55), yaw: 270, pitch: -1 },
};
const H0 = POSE.hero, L0 = POSE.lounge, K0 = POSE.kitchen, S0 = POSE.suite;
// each key: [t, position, yaw, pitch, roll]
export const CLIPS = {
  'fly-in': { sec: 4, keys: [
    [0, H0.p, 0, 0, 0], [.34, [0, 37, 128], 2, 0, 0], [.58, [22, 41, 62], 24, 0, -2], [.76, [27.5, 42.3, 22], 58, -1, -3], [.88, [19.3, 42, 9.4], 70, -2, -1], [1, L0.p, L0.yaw, -2, 0]] },
  'lounge-kitchen': { sec: 3.6, keys: [
    [0, L0.p, L0.yaw, -2, 0], [.34, P(16.4, 1.85), 82, -2, 0], [.62, P(9.6, 1.9), 106, -2, 1], [.82, P(5.9, .95), 148, -1, 1], [1, K0.p, 180, -1, 0]] },
  'kitchen-suite': { sec: 3, keys: [
    [0, K0.p, 180, -1, 0], [.4, P(6.7, -4.9), 184, -1, 0], [.66, P(7.6, -9.6), 194, -1, 1], [.84, P(7.5, -13.3), 236, -1, 1], [1, S0.p, 270, -1, 0]] },
  'fly-out': { sec: 4, keys: [
    [0, S0.p, 270, -1, 0], [.24, P(17.4, -15.1, 1.8), 270, -1, 0], [.42, [46, 45, 30], 274, -3, 1], [.58, [92, 46, 62], 330, -4, 7], [.72, [92, 44, 118], 384, -2, 5], [.86, [38, 38, 164], 378, 0, 1], [1, H0.p, 360, 0, 0]] },
};
const mono = (xs, ys, x) => { // monotone cubic, flat at both ends
  const n = xs.length; let i = 0; while (i < n - 2 && x > xs[i + 1]) i++;
  const d = k => (ys[k + 1] - ys[k]) / (xs[k + 1] - xs[k]);
  const m = k => { if (k === 0 || k === n - 1) return 0; const a = d(k - 1), b = d(k); if (a * b <= 0) return 0; return 3 * (xs[k + 1] - xs[k - 1]) / ((2 * xs[k + 1] - xs[k] - xs[k - 1]) / a + (xs[k + 1] + xs[k] - 2 * xs[k - 1]) / b); };
  const h = xs[i + 1] - xs[i], t = (x - xs[i]) / h, t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m(i) + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h * m(i + 1);
};
export function sample(clip, t) {
  const k = CLIPS[clip].keys, xs = k.map(v => v[0]), f = g => mono(xs, k.map(g), t);
  return { p: [0, 1, 2].map(i => f(v => v[1][i])), yaw: f(v => v[2]), pitch: f(v => v[3]), roll: f(v => v[4]) };
}
export function aim(cam, s) { cam.position.set(...s.p); cam.rotation.order = 'YXZ'; cam.rotation.set(THREE.MathUtils.degToRad(s.pitch), THREE.MathUtils.degToRad(s.yaw), THREE.MathUtils.degToRad(s.roll || 0)); cam.updateMatrixWorld(); }
export { AX, AY };

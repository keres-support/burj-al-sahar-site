// The live 3D model: the same building the photo was made from, as an architect's model you can spin.
// It opens on exactly the photo's camera, so the photo appears to turn into the model.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { build, A, B, FRONT, FLOOR_H, POSE, VFOV } from '../scene/scene.js';

export interface ModelEvents { hover(id: string | null): void; pick(id: string, touch: boolean): void }
const HOME = { yaw: 0, pitch: 0, r: POSE.hero.p[2], y: POSE.hero.p[1] }, ORBIT = { pitch: .19, r: 206, y: 32 }, SIDE = POSE.hero.p[0] / POSE.hero.p[2];
const smooth = (t: number) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

function rounded(w: number, d: number, r: number) { const p: [number, number][] = []; [[w - r, r, 1.5], [w - r, d - r, 0], [r, d - r, .5], [r, r, 1]].forEach(([x, y, a]) => { for (let k = 0; k <= 6; k++) { const t = (a + k / 12) * Math.PI; p.push([x + Math.cos(t) * r, y + Math.sin(t) * r]); } }); return p; }
/** One draw call per material keeps it smooth on phones. */
function flatten(group: THREE.Object3D) {
  group.updateMatrixWorld(true); const solid = new Map<THREE.Material, THREE.BufferGeometry[]>(), lines = new Map<THREE.Material, THREE.BufferGeometry[]>(), out = new THREE.Group();
  group.traverse((o: THREE.Object3D) => { const m = o as THREE.Mesh; if (!m.geometry) return; const line = (o as THREE.LineSegments).isLineSegments; let g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
    if (!line && !g.attributes.normal) g.computeVertexNormals(); for (const k of Object.keys(g.attributes)) if (k !== 'position' && (line || k !== 'normal')) g.deleteAttribute(k); g.applyMatrix4(m.matrixWorld);
    const map = line ? lines : solid, mat = m.material as THREE.Material; map.has(mat) ? map.get(mat)!.push(g) : map.set(mat, [g]); });
  const dim: Record<number, number> = { 0xf6cf92: 0xb98a55, 0xdccfb8: 0x8d8272, 0xffe2ab: 0xd9b47c }; // rooms glow softly here, so that a picked floor stands out
  solid.forEach((_, m) => { const b = m as THREE.MeshBasicMaterial; if (b.isMeshBasicMaterial && dim[b.color.getHex()]) b.color.set(dim[b.color.getHex()]); });
  const lineAll = new Map<string, { mat: THREE.Material; g: THREE.BufferGeometry[] }>(); // many equal line materials
  lines.forEach((g, mat) => { const l = mat as THREE.LineBasicMaterial, k = l.color.getHex() + ':' + l.opacity; lineAll.has(k) ? lineAll.get(k)!.g.push(...g) : lineAll.set(k, { mat, g: [...g] }); });
  solid.forEach((g, mat) => { const m = new THREE.Mesh(mergeGeometries(g), mat); m.castShadow = !mat.transparent; m.receiveShadow = true; if (mat.transparent) m.renderOrder = 5; out.add(m); });
  lineAll.forEach(({ mat, g }) => out.add(new THREE.LineSegments(mergeGeometries(g), mat)));
  return out;
}

export class TowerModel {
  private r: THREE.WebGLRenderer; private scene = new THREE.Scene(); private cam = new THREE.PerspectiveCamera(VFOV, 16 / 9, 1, 900);
  private floors = new Map<string, { hit: THREE.Mesh; lit: THREE.Group; edge: THREE.Vector3[] }>(); private hits: THREE.Mesh[] = [];
  private v = { ...HOME, vy: 0 }; private move: { a: typeof HOME; b: typeof HOME; t: number; ms: number; done: () => void } | null = null;
  private live = false; private last = 0; private idle = 0; private lit = ''; private over = false; private pts = new Map<number, { x: number; y: number }>(); private travelled = 0; private w = 1; private h = 1;

  constructor(private cv: HTMLCanvasElement, private tag: HTMLElement, private ev: ModelEvents, private calm: boolean) {
    this.r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFShadowMap; this.r.shadowMap.autoUpdate = false; this.r.toneMapping = THREE.NeutralToneMapping;
    const set = build(true); for (const l of set.lamps) l.removeFromParent(); this.scene.add(flatten(set.tower), flatten(set.apt)); this.base();
    this.scene.add(new THREE.HemisphereLight(0xfff6ec, 0x3d332b, 1.45));
    const key = new THREE.DirectionalLight(0xffe9d2, 2.3); key.position.set(-110, 130, 110); key.target.position.set(0, 25, 0); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0008; key.shadow.normalBias = .06; Object.assign(key.shadow.camera, { left: -85, bottom: -85, right: 85, top: 85, near: 1, far: 380 });
    const rim = new THREE.DirectionalLight(0xbcd2ea, 1.1); rim.position.set(120, 70, -120); this.scene.add(key, key.target, rim); this.r.shadowMap.needsUpdate = true;
    this.input();
  }
  private base() { // the round stand the model sits on
    const g = new THREE.Group(), lam = (c: number) => new THREE.MeshLambertMaterial({ color: c }), disc = (r: number, y0: number, y1: number, c: number, x = 0, z = 0) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, y1 - y0, 96), lam(c)); m.position.set(x, (y0 + y1) / 2, z); m.receiveShadow = true; m.castShadow = y1 > 0; g.add(m); };
    disc(70, -3.2, -.1, 0x5c4a3a); disc(70.4, -1.1, -.7, 0xb8976c); disc(68.6, -.2, .02, 0x6d735a); disc(13.4, 0, .18, 0xcbbfa9, 6, 32); disc(11.6, .1, .26, 0x7d776d, 6, 32); disc(6.4, .1, .8, 0xd8d1c5, 6, 32); disc(5.7, .3, .86, 0xa9c6cf, 6, 32); disc(2.2, .3, 1.5, 0xd8d1c5, 6, 32);
    const road = new THREE.Mesh(new THREE.BoxGeometry(96, .16, 7), lam(0x7d776d)); road.position.set(0, .08, 47.5); road.receiveShadow = true; g.add(road);
    const ways: [number, number][] = [[-12, 40.5], [24, 40.5]]; for (const [x, z] of ways) { const m = new THREE.Mesh(new THREE.BoxGeometry(6.5, .17, 13), lam(0x7d776d)); m.position.set(x, .08, z); m.rotation.y = x < 0 ? .75 : -.75; m.receiveShadow = true; g.add(m); }
    let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, list: [number, number, number][] = [];
    while (list.length < 95) { const a = rnd() * 6.283, q = Math.sqrt(rnd()) * 65, x = Math.cos(a) * q, z = Math.sin(a) * q, r = 1.5 + rnd() * 1.7; if ((x > -53 && x < 58 && z > -14 && z < 21) || Math.hypot(x - 6, z - 32) < 15 || (z > 21 && z < 52 && Math.abs(x - 6) < 30) || (z > 41 && z < 54)) continue; list.push([x, z, r]); }
    const crown = mergeGeometries([[0, 0, 0, 1], [.7, -.2, .3, .7], [-.6, -.15, -.4, .75], [.1, .5, -.2, .65]].map(([x, y, z, r]) => { const t = new THREE.IcosahedronGeometry(r, 1); t.translate(x, y, z); return t; }));
    const put = (geo: THREE.BufferGeometry, c: number, l: typeof list, f: (o: THREE.Object3D, p: [number, number, number]) => void) => { const m = new THREE.InstancedMesh(geo, lam(c), l.length), o = new THREE.Object3D(); l.forEach((p, i) => { f(o, p); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.castShadow = m.receiveShadow = true; g.add(m); };
    const leaf = (o: THREE.Object3D, [x, z, r]: [number, number, number]) => { o.position.set(x, r * 1.6, z); o.scale.set(r, r * .85, r); o.rotation.y = x; }; put(crown, 0x66755a, list.filter((_, i) => i % 2), leaf); put(crown, 0x7f8b6b, list.filter((_, i) => !(i % 2)), leaf);
    put(new THREE.CylinderGeometry(.12, .16, 1, 6), 0x7d6a55, list, (o, [x, z, r]) => { o.position.set(x, r * .5, z); o.scale.set(r, r * 1.4, r); o.rotation.y = 0; }); this.scene.add(g);
  }
  /** Adds a pickable, lightable band for one residence. */
  addFloor(id: string) {
    const W = id.endsWith('A') ? A : B, f = id.match(/\d+/g)!.map(Number), y0 = (f[0] - 1) * FLOOR_H + .12, y1 = (f[1] ?? f[0]) * FLOOR_H - .25, k = .28, o = rounded(W.w + k * 2, W.d + k * 2, 2.6);
    const shape = new THREE.Shape(o.map(([x, y]) => new THREE.Vector2(x, y))), geo = new THREE.ExtrudeGeometry(shape, { depth: y1 - y0, bevelEnabled: false }); geo.rotateX(-Math.PI / 2); geo.translate(W.x - k, y0, FRONT + k);
    const hit = new THREE.Mesh(geo); hit.visible = false; hit.userData.id = id; this.scene.add(hit); this.hits.push(hit);
    const lit = new THREE.Group(), glow = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xffecbe, transparent: true, opacity: .8, depthWrite: false })); glow.renderOrder = 8; lit.add(glow);
    const line = new THREE.LineBasicMaterial({ color: 0xfff1cf }); for (const y of [y0, y1]) { const l = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(o.map(([x, z]) => new THREE.Vector3(W.x - k + x, y, FRONT + k - z))), line); l.renderOrder = 9; lit.add(l); }
    lit.visible = false; this.scene.add(lit); this.floors.set(id, { hit, lit, edge: o.filter((_, i) => i % 3 === 0).map(([x, z]) => new THREE.Vector3(W.x - k + x, (y0 + y1) / 2, FRONT + k - z)) });
  }
  light(id: string) { if (this.lit) this.floors.get(this.lit)!.lit.visible = false; this.lit = id; const f = this.floors.get(id); if (f) f.lit.visible = true; this.tag.textContent = id; }
  resize(w: number, h: number) { this.w = w; this.h = h; this.r.setPixelRatio(Math.min(devicePixelRatio || 1, 2, 2600 / w)); this.r.setSize(w, h, false); if (this.live) this.draw(); }

  private go(b: Partial<typeof HOME>, ms: number) { this.v.vy = 0; return new Promise<void>(done => { this.move = { a: { ...this.v }, b: { yaw: this.v.yaw, pitch: this.v.pitch, r: this.v.r, y: this.v.y, ...b }, t: 0, ms: this.calm ? 1 : ms, done }; }); }
  /** Starts on the photo's camera, then lifts and begins to turn. */
  open() { Object.assign(this.v, HOME, { vy: 0 }); this.live = true; this.idle = 0; this.last = performance.now(); this.draw(); requestAnimationFrame(this.loop); }
  rise() { return this.go({ ...ORBIT, yaw: this.calm ? 0 : -.62 }, 2100); }
  /** Returns to the photo's camera by the shortest way round. */
  home(ms = 1000) { const full = Math.PI * 2; this.v.yaw -= Math.round(this.v.yaw / full) * full; return this.go(HOME, ms); }
  close() { this.live = false; this.tag.style.opacity = '0'; }
  turn(d: number) { this.v.vy += d; this.idle = 0; }

  private loop = (now: number) => {
    if (!this.live) return; const dt = Math.min(.05, (now - this.last) / 1000); this.last = now; const v = this.v;
    if (this.move) { const m = this.move; m.t += dt * 1000; const k = smooth(Math.min(1, m.t / m.ms)); for (const p of ['yaw', 'pitch', 'r', 'y'] as const) v[p] = m.a[p] + (m.b[p] - m.a[p]) * k; if (m.t >= m.ms) { this.move = null; m.done(); } }
    else if (!this.pts.size) { this.idle += dt; const want = !this.calm && !this.over && this.idle > 2.2 ? -.13 : 0; v.vy += (want - v.vy) * (1 - Math.exp(-dt * (want ? 1 : 2.6))); v.yaw += v.vy * dt; }
    this.draw(); requestAnimationFrame(this.loop);
  };
  private draw() {
    const v = this.v, c = this.cam, cp = Math.cos(v.pitch), sp = Math.sin(v.pitch), sy = Math.sin(v.yaw), cy = Math.cos(v.yaw), side = SIDE * v.r;
    c.position.set(sy * cp * v.r + cy * side, v.y + sp * v.r, cy * cp * v.r - sy * side); c.rotation.order = 'YXZ'; c.rotation.set(-v.pitch, v.yaw, 0); c.updateMatrixWorld(); this.r.render(this.scene, c);
    const f = this.floors.get(this.lit); if (!f) return; let x = 9, y = 0; const q = new THREE.Vector3(); for (const p of f.edge) { q.copy(p).project(c); if (q.x < x) { x = q.x; y = q.y; } }
    this.tag.style.transform = `translate(${((x + 1) / 2 * this.w - 14).toFixed(1)}px,${((1 - y) / 2 * this.h).toFixed(1)}px) translate(-100%,-50%)`;
  }
  private pick(e: PointerEvent) { const b = this.cv.getBoundingClientRect(), ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), this.cam); return ray.intersectObjects(this.hits, false)[0]?.object.userData.id as string | undefined; }
  private input() {
    const cv = this.cv, clampP = (p: number) => Math.max(.02, Math.min(1.05, p)), clampR = (r: number) => Math.max(92, Math.min(235, r)); let spread = 0, t = 0;
    cv.addEventListener('pointerdown', e => { if (this.move) return; cv.setPointerCapture(e.pointerId); this.pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); this.travelled = 0; spread = 0; this.v.vy = 0; t = performance.now(); cv.classList.add('held'); });
    cv.addEventListener('pointermove', e => {
      const p = this.pts.get(e.pointerId); if (!p) { if (this.move || e.pointerType === 'touch') return; const id = this.pick(e); this.over = !!id; if (id) this.idle = 0; cv.style.cursor = id ? 'pointer' : ''; this.ev.hover(id ?? null); return; }
      const dx = e.clientX - p.x, dy = e.clientY - p.y, now = performance.now(), dt = Math.max(8, now - t) / 1000; p.x = e.clientX; p.y = e.clientY; t = now; this.travelled += Math.abs(dx) + Math.abs(dy);
      if (this.pts.size === 2) { const [a, b] = [...this.pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (spread) this.v.r = clampR(this.v.r * spread / d); spread = d; return; }
      this.v.yaw -= dx * .0062; this.v.pitch = clampP(this.v.pitch + dy * .004); this.v.vy = this.v.vy * .5 - dx * .0062 / dt * .5;
    });
    const up = (e: PointerEvent) => { if (!this.pts.delete(e.pointerId)) return; this.idle = 0; spread = 0; cv.classList.remove('held'); if (performance.now() - t > 90) this.v.vy = 0; this.v.vy = Math.max(-4, Math.min(4, this.v.vy)); if (e.type === 'pointerup' && this.travelled < 7) { const id = this.pick(e); if (id) this.ev.pick(id, e.pointerType === 'touch'); } };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('pointerleave', () => { this.over = false; this.ev.hover(null); });
    cv.addEventListener('wheel', e => { e.preventDefault(); if (!this.move) { this.v.r = clampR(this.v.r * Math.exp(e.deltaY * .0011)); this.idle = 0; } }, { passive: false });
  }
}

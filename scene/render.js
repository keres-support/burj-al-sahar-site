// Exposes window.shot(...) so scripts/render-grey.mjs can step the scene frame by frame.
import * as THREE from 'three';
import { build, POSE, CLIPS, VFOV, PANO_HFOV, FLOOR_H, A, B, FRONT, sample, aim } from './scene.js';

const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.shadowMap.autoUpdate = false; r.setPixelRatio(1); r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1;
document.body.appendChild(r.domElement);
const w = build(), cam = new THREE.PerspectiveCamera(VFOV, 16 / 9, .08, 7000);
let zone = '';

function show(z, mood) { // which parts of the set are standing
  const inside = z !== 'tower' && z !== 'approach';
  w.tower.visible = !inside; w.apt.visible = z !== 'tower' ? z !== 'suite' : true; w.kitchen.visible = inside; w.suite.visible = z === 'kitchen' || z === 'suite';
  w.lamps.forEach((l, i) => { l.visible = z === 'suite' ? i > 4 : z === 'kitchen' ? i > 1 : i < 5; });
  w.setMood(mood, inside);
  const s = inside ? z : 'tower'; if (s !== zone) { w.setSun(s); r.shadowMap.needsUpdate = true; zone = s; }
}
const mix = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function state(clip, t, s) {
  if (clip === 'fly-in') return s.p[0] < 14.6 && t > .8 ? ['lounge', mix(.8, .97, t)] : ['approach', mix(.8, .97, t)];
  if (clip === 'lounge-kitchen') return [t < .74 ? 'lounge' : 'kitchen', 1];
  if (clip === 'kitchen-suite') return [t < .74 ? 'kitchen' : 'suite', 1];
  return s.p[0] < 10.2 && t < .4 ? ['suite', 1] : ['tower', 1 - mix(.3, .78, t)];
}
const size = (W, H, vfov) => { r.setSize(W, H, false); cam.aspect = W / H; cam.fov = vfov; cam.updateProjectionMatrix(); };

window.clips = CLIPS;
window.still = (name, W, H) => {
  const pano = name !== 'hero';
  const v = pano ? 2 * Math.atan(Math.tan(PANO_HFOV * Math.PI / 360) * H / W) * 180 / Math.PI : VFOV;
  cam.near = pano ? .08 : 1.2; size(W, H, v); show(pano ? name : 'tower', pano ? 1 : 0); aim(cam, POSE[name]); r.render(w.scene, cam);
  return r.domElement.toDataURL('image/png');
};
window.frame = (clip, t, W, H) => {
  const s = sample(clip, t); cam.near = s.p[2] > 30 || s.p[0] > 32 ? 1.2 : .08; size(W, H, VFOV); show(...state(clip, t, s)); aim(cam, s); r.render(w.scene, cam);
  return r.domElement.toDataURL('image/jpeg', .93);
};
window.hotspots = () => { // floor outlines in 16:9 hero-image coordinates (0..1600 x 0..900)
  size(1600, 900, VFOV); aim(cam, POSE.hero); const out = {};
  const q = (x, y, z) => { const v = new THREE.Vector3(x, y, z).project(cam); return [+((v.x + 1) * 800).toFixed(1), +((1 - v.y) * 450).toFixed(1)]; };
  const pairs = { A: [[11, 12], [19, 20]], B: [[7, 8]] };
  for (const [k, W] of [['A', A], ['B', B]]) for (let f = 5; f <= 20; f++) {
    const p = pairs[k].find(p => p.includes(f)); if (p && f === p[1]) continue; const top = p ? f + 1 : f;
    const y0 = (f - 1) * FLOOR_H + .1, y1 = top * FLOOR_H - .22; out[(p ? `${f}–${top}` : f) + k] = [q(W.x, y1, FRONT), q(W.x + W.w, y1, FRONT), q(W.x + W.w, y0, FRONT), q(W.x, y0, FRONT)];
  }
  return out;
};
window.ready = true;

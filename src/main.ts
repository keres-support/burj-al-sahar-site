import './style.css';
import { ARROWS, BRAND, BRAND_AR, CLIPS, DEFAULT_UNIT, DEPTH, DISCLAIMER, FACTS, FILMED, FOCUS, HERO, HOTSPOTS, NAV, PACE, ROOM_CROP, ROOMS, TYPES, UNITS, type Pt, type Room, type Unit } from './content';
import { DepthView } from './depth';
import type { TowerModel } from './model';
import { bySlug, pageFor, shots, wire } from './pages';

const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector<T>(s)!;
const body = document.body, scene = $('#scene'), clipBox = $('#clips'), floors = $<SVGSVGElement>('#floors'), roomEl = $<HTMLCanvasElement>('#room'), ghost = $<HTMLCanvasElement>('#ghost'), hero = $<HTMLImageElement>('#hero'), pageEl = $('#page'), topEl = $('#top');
const card = $('#card'), enterBtn = $<HTMLButtonElement>('#enter'), nextBtn = $<HTMLButtonElement>('#next'), dot = $('#dot'), welcome = $('#welcome'), towerEl = $<HTMLCanvasElement>('#tower3d'), modelEl = $<HTMLCanvasElement>('#model'), spinBtn = $<HTMLButtonElement>('#spin');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const wait = (ms: number) => new Promise<void>(r => setTimeout(r, ms));
const frame = () => new Promise<number>(r => requestAnimationFrame(r));
const ease = (t: number) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

document.querySelectorAll('.brand').forEach(b => { b.innerHTML = `<span class="ar" lang="ar" dir="rtl">${BRAND_AR}</span><i></i><span class="en">${BRAND}</span>`; });
$('#home-title').textContent = `${BRAND}, interactive tower tour`; $('#note').textContent = DISCLAIMER; $('#c-view').textContent = FACTS.VIEW; $('#c-price').textContent = FACTS.PRICE;
const links = (l: typeof NAV) => l.map(([h, t]) => `<a href="#${h}">${t}</a>`).join('');
$('#nav-l').innerHTML = links(NAV.slice(0, 3)); $('#nav-r').innerHTML = links(NAV.slice(3)); $('#sheet').innerHTML = `<a href="#">The tower</a>${links(NAV)}`;

/* ---------- state ---------- */
type State = 'tower' | 'model' | 'moving' | 'room' | 'page';
let state: State = 'moving', room: Room | null = null, run = 0; // run changes whenever a move is abandoned
let tour: { unit: Unit; rooms: Room[]; i: number } | null = null;
const stage = $('#stage');
const setState = (s: State) => { state = s; body.dataset.state = s; body.classList.toggle('inside', s === 'room'); stage.inert = s === 'page'; };

/* ---------- layout: every layer shares one 16:9 frame that covers the window ---------- */
const view = new DepthView(roomEl), towerView = new DepthView(towerEl); let towerReady = false, model: TowerModel | null = null;
const focus = { ...FOCUS.tower };
let box = { x: 0, y: 0, w: 1600, h: 900 };
function layout() {
  const vw = innerWidth, vh = innerHeight, s = Math.max(vw / 1600, vh / 900), w = 1600 * s, h = 900 * s;
  const x = Math.min(0, Math.max(vw - w, vw / 2 - focus.x * w)), y = (vh - h) * focus.y;
  box = { x, y, w, h };
  for (const el of [scene, clipBox]) { el.style.width = w + 'px'; el.style.height = h + 'px'; el.style.transform = `translate(${x}px,${y}px) scale(1)`; }
}
function layoutRoom() { const f = FOCUS.room, vw = innerWidth, vh = innerHeight; view.resize(vw, vh, { x: vw / 2 - f.x * box.w, y: (vh - box.h) * f.y, w: box.w, h: box.h }); }
const lowest = Math.max(...Object.values(HOTSPOTS).flat().map(p => p[1]));
/** Keeps the card clear of the lowest floors, so that every floor can be clicked in any window. */
function placeCard() {
  body.classList.remove('beside', 'brief'); const wide = innerWidth > innerHeight * 1.1, gap = matchMedia('(max-aspect-ratio: 4/5)').matches ? 38 : innerHeight * .045;
  if (innerHeight - gap - card.offsetHeight < box.y + lowest * box.w / 1600 + 8) body.classList.add(wide ? 'beside' : 'brief');
}
function layoutTower() { placeCard(); body.style.setProperty('--cardh', card.offsetHeight + 'px'); if (towerReady) { towerView.resize(box.w, box.h, { x: 0, y: 0, w: box.w, h: box.h }); towerView.draw(); } model?.resize(box.w, box.h); }
addEventListener('resize', () => { layout(); layoutTower(); if (room) { layoutRoom(); view.draw(); } });

/* ---------- media ---------- */
const clips = new Map<string, Promise<HTMLVideoElement | null>>(), images = new Map<string, Promise<boolean>>();
function loadClip(id: string) {
  if (!clips.has(id)) clips.set(id, (async () => {
    const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.disablePictureInPicture = true; clipBox.append(v);
    try { const r = await fetch(CLIPS[id]); if (!r.ok) throw 0; v.src = URL.createObjectURL(await r.blob()); } catch { v.src = CLIPS[id]; }
    const ok = await new Promise<boolean>(res => { v.oncanplaythrough = () => res(true); v.onerror = () => res(false); v.load(); setTimeout(() => res(v.readyState >= 2), 15000); });
    return ok ? v : null;
  })());
  return clips.get(id)!;
}
async function picture(src: string) { const i = new Image(); i.src = src; await i.decode(); return i; }
/** Loads a room's photo and depth map, and lets go of the ones used longest ago. */
function loadRoom(r: Room) {
  const had = images.get(r.id); if (had) { images.delete(r.id); images.set(r.id, had); return had; }
  const job = (async () => { try { const [photo, depth] = await Promise.all([picture(r.image), picture(r.depth)]); view.add(r.id, photo, depth, r.fov, ROOM_CROP); return true; } catch { images.delete(r.id); return false; } })();
  images.set(r.id, job); if (images.size > 6) { const old = images.keys().next().value!; if (view.drop(old)) images.delete(old); }
  return job;
}

/* ---------- camera moves ---------- */
function showRoom(r: Room) { room = r; view.use(r.id); layoutRoom(); view.draw(); roomEl.classList.remove('gone', 'fade'); roomEl.classList.add('on'); }
function hideRoom() { room = null; roomEl.classList.remove('on', 'gone', 'fade'); }
let lens: { a: number; b: number; t: number; d: number } | null = null; // the room's zoom, while it changes
function zoomRoom(a: number, b: number, ms: number) { view.zoom = a; lens = { a, b, t: 0, d: ms / PACE }; tick(); }

/** Plays a filmed move and lands on the next picture. Resolves false if it was abandoned. */
async function film(id: string, dest: Room | null) {
  const me = ++run, from = { ...focus }, to = dest ? FOCUS.room : FOCUS.tower;
  setState('moving'); body.classList.remove('ui');
  const [v] = await Promise.all([calm.matches ? null : loadClip(id), settle(), dest ? loadRoom(dest) : hero.decode().catch(() => { })]);
  if (me !== run) return false;
  if (v) {
    v.currentTime = 0; v.playbackRate = PACE; v.classList.remove('out');
    let shown = false; const show = () => { if (!shown && me === run) { shown = true; v.classList.add('on'); } };
    'requestVideoFrameCallback' in v ? v.requestVideoFrameCallback(show) : (v as HTMLVideoElement).addEventListener('playing', show, { once: true });
    const played = await v.play().then(() => true, () => false);
    if (played) {
      while (!v.ended && me === run) { // slide the crop from one resting frame to the other as the camera travels
        const t = ease(Math.min(1, v.currentTime / v.duration)); focus.x = from.x + (to.x - from.x) * t; focus.y = from.y + (to.y - from.y) * t; layout();
        if (id === 'fly-in') welcome.classList.toggle('on', v.currentTime / v.duration > .64);
        await frame();
      }
      if (me !== run) { v.pause(); v.classList.remove('on', 'out'); return false; }
      Object.assign(focus, to); layout(); dest ? showRoom(dest) : hideRoom();
      await frame(); await frame(); v.classList.add('out'); v.classList.remove('on'); setTimeout(() => v.classList.remove('out'), 340);
      return true;
    }
  }
  await fadeTo(dest); return me === run; // reduced motion, or the clip could not play
}
/** A plain 400ms crossfade to a room, or to the tower. */
async function fadeTo(dest: Room | null) {
  const wasRoom = !!room;
  if (dest) { if (!(await loadRoom(dest))) return; showRoom(dest); roomEl.classList.add('gone'); await frame(); roomEl.classList.add('fade'); await frame(); roomEl.classList.remove('gone'); await wait(420); Object.assign(focus, FOCUS.room); layout(); }
  else { Object.assign(focus, FOCUS.tower); layout(); if (wasRoom) { roomEl.classList.add('fade'); await frame(); roomEl.classList.add('gone'); await wait(420); } hideRoom(); }
}
/** The tower photo moved so that one floor fills the middle of the window. */
function closeUp(u: Unit, s = 8.5) { const p = HOTSPOTS[u.id], k = box.w / 1600, x = (p[0][0] + p[1][0]) / 2 * k, y = (p[0][1] + p[3][1]) / 2 * k; return `translate(${innerWidth / 2 - x * s}px,${innerHeight / 2 - y * s}px) scale(${s})`; }
const still = () => `translate(${box.x}px,${box.y}px) scale(1)`;
/** Flies at one floor of the tower and through its window. */
async function zoomIn(u: Unit, dest: Room) {
  const me = ++run; setState('moving'); body.classList.remove('ui'); body.classList.add('waiting');
  const [ok] = await Promise.all([loadRoom(dest), settle()]); body.classList.remove('waiting');
  if (me !== run) return false; if (!ok) return false; if (calm.matches) { await fadeTo(dest); return me === run; }
  const fly = scene.animate([{ transform: still() }, { transform: closeUp(u) }], { duration: 1500 / PACE, easing: 'cubic-bezier(.62,0,.82,.5)', fill: 'forwards' });
  await wait(620 / PACE); if (me !== run) return fly.cancel(), false; welcome.classList.add('on');
  await wait(420 / PACE); if (me !== run) return fly.cancel(), false;
  showRoom(dest); roomEl.classList.add('gone'); zoomRoom(1.46, 1, 1700); await frame(); roomEl.classList.add('fade', 'long'); await frame(); roomEl.classList.remove('gone');
  await wait(1500 / PACE); roomEl.classList.remove('long'); fly.cancel(); if (me !== run) return false; Object.assign(focus, FOCUS.room); layout(); await wait(200 / PACE); return me === run;
}
/** Walks from one room into the next. */
async function walk(dest: Room) {
  const me = ++run; setState('moving'); body.classList.remove('ui'); const [ok] = await Promise.all([loadRoom(dest), settle()]); if (me !== run) return false; if (!ok) return true;
  if (calm.matches) { await fadeTo(dest); return me === run; }
  view.draw(); ghost.width = roomEl.width; ghost.height = roomEl.height; ghost.getContext('2d')!.drawImage(roomEl, 0, 0); ghost.classList.add('on');
  ghost.style.transformOrigin = { left: '12% 52%', right: '88% 52%', up: '50% 24%' }[ARROWS[dest.id] ?? 'right'];
  const go = ghost.animate([{ opacity: 1, transform: 'none' }, { opacity: 1, transform: 'scale(1.22)', offset: .45 }, { opacity: 0, transform: 'scale(1.7)' }], { duration: 1150 / PACE, easing: 'cubic-bezier(.45,0,.8,.7)', fill: 'forwards' });
  await wait(430 / PACE); if (me === run) { showRoom(dest); zoomRoom(1.4, 1, 1500); } await go.finished.catch(() => { }); ghost.classList.remove('on'); go.cancel(); if (me !== run) return false; await wait(700 / PACE); return me === run;
}
/** Backs out through the window until the whole tower is in view. */
async function zoomOut(u: Unit) {
  const me = ++run; setState('moving'); body.classList.remove('ui'); await settle(); if (me !== run) return false; if (calm.matches) { await fadeTo(null); return me === run; }
  Object.assign(focus, FOCUS.tower); layout(); const fly = scene.animate([{ transform: closeUp(u) }, { transform: still() }], { duration: 1700 / PACE, easing: 'cubic-bezier(.16,.5,.3,1)' });
  zoomRoom(1, 1.4, 700); roomEl.classList.add('fade', 'long'); await frame(); roomEl.classList.add('gone'); await wait(620 / PACE); roomEl.classList.remove('long'); if (me !== run) return fly.cancel(), false; hideRoom(); await fly.finished.catch(() => { }); return me === run;
}
const cut = () => { run++; stopTurn(); lens = null; welcome.classList.remove('on'); body.classList.remove('ui', 'waiting'); nextBtn.tabIndex = -1; scene.getAnimations().forEach(a => a.cancel()); ghost.getAnimations().forEach(a => a.cancel()); ghost.classList.remove('on'); document.querySelectorAll<HTMLVideoElement>('#clips video').forEach(v => { v.pause(); v.classList.remove('on', 'out'); }); };

/* ---------- a home's walkthrough ---------- */
function setTour(u: Unit, i: number) {
  tour = { unit: u, rooms: TYPES[u.type].rooms.map(r => ROOMS[r]), i };
  $('#w-name').textContent = u.name; $('#w-floor').textContent = `Floor ${u.id}`; $('#b-id').textContent = u.id; $('#b-name').textContent = u.name; $('#b-home').setAttribute('href', `#residence-${u.slug}`); $('#b-plan').setAttribute('href', `#residence-${u.slug}`);
}
async function startTour(u: Unit, i: number, direct: boolean) {
  if (state === 'model') await closeModel();
  if (state === 'page' && i === 0 && !direct) { closePage(); await wait(520); } // back to the tower first, then in through the window
  if (state === 'room' || state === 'moving' && !direct) { cut(); await fadeTo(null); }
  if (here !== `tour-${u.slug}${i ? `-${i + 1}` : ''}`) return; select(u); setTour(u, i); const dest = tour!.rooms[i], clip = FILMED[u.id];
  let ok: boolean;
  if (direct || state === 'page') { const me = ++run; setState('moving'); await loadRoom(dest); if (me !== run) return; await fadeTo(dest); body.classList.remove('paged'); ok = me === run; }
  else { setState('tower'); if (dark && clip) await nightfall(false); /* the filmed moves start by day */ if (here !== `tour-${u.slug}`) return; ok = clip ? await film(clip.in, dest) : await zoomIn(u, dest); }
  if (ok && room) { arrive(); await wait(650); welcome.classList.remove('on'); } else if (ok || state === 'moving' && here.startsWith('tour-' + u.slug)) { welcome.classList.remove('on'); setHash('', false); here = ''; toTower(); }
}
async function onward() {
  if (state !== 'room' || !room || !tour) return; const { unit, rooms, i } = tour, me = run, clip = FILMED[unit.id], dest = rooms[i + 1];
  body.classList.remove('ui'); nextBtn.tabIndex = -1; setState('moving'); stopTurn();
  await centre(); if (me !== run) return;
  if (!dest) { if (!(clip ? await film(clip.out, null) : await zoomOut(unit))) return; here = ''; setHash('', false); return toTower(); }
  if (!(clip ? await film(clip.between[i], dest) : await walk(dest))) return;
  tour.i++; here = `tour-${unit.slug}-${i + 2}`; setHash(here, false); arrive();
}
function toTower() { Object.assign(focus, FOCUS.tower); layout(); layoutTower(); hideRoom(); tour = null; setState('tower'); document.title = BRAND; loadClip('fly-in'); tick(); }
/** Escape, the close button and the browser's back button */
async function leave() { if (state === 'tower') return; if (state === 'model') return void closeModel(); cut(); setState('moving'); const me = run; await fadeTo(null); if (me === run) toTower(); }

/* ---------- addresses and pages ---------- */
let here = ''; const places = new Map<string, number>();
const setHash = (h: string, push: boolean) => { try { const u = location.pathname + location.search + (h ? '#' + h : ''); push ? history.pushState(null, '', u) : history.replaceState(null, '', u); } catch { /* sandboxed frame */ } };
const tourOf = (h: string) => { const m = /^tour-([\d-]+[ab])(?:-(\d))?$/.exec(h === 'sky-diwan' ? 'tour-11b' : h), u = m && bySlug(m[1]); return u ? { u, i: Math.min(TYPES[u.type].rooms.length, +(m![2] ?? 1)) - 1 } : null; };
function go(h: string) { if (h === here) { if (state === 'model') closeModel(); else if (state === 'page') pageEl.scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' }); return; } setHash(h, true); route(h); }
function route(h: string, back = false, direct = false) {
  const t = tourOf(h), p = t ? null : pageFor(h), real = t ? `tour-${t.u.slug}${t.i ? `-${t.i + 1}` : ''}` : p ? h : ''; if (real !== h) { h = real; setHash(h, false); } // old or mistyped addresses
  if (state === 'page') places.set(here, pageEl.scrollTop); here = h; if (box2.open) box2.close(); menu(false);
  topEl.querySelectorAll('a').forEach(a => a.getAttribute('href') === '#' + p?.nav && !a.classList.contains('brand') ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (p) return openPage(p, back ? places.get(h) ?? 0 : 0);
  if (t) { document.title = `${t.u.id} ${t.u.name} · ${BRAND}`; return void startTour(t.u, t.i, direct); }
  if (state === 'page') closePage(); else leave();
}
function openPage(p: { title: string; html: string }, y: number) {
  const already = state === 'page'; if (!already) { cut(); if (state === 'model') dropModel(); setState('page'); }
  document.title = `${p.title} · ${BRAND}`; pageEl.innerHTML = p.html; pageEl.scrollTop = y; topEl.classList.toggle('solid', y > 30); wire(pageEl, openBox); body.classList.add('paged');
  if (!calm.matches) pageEl.animate([{ opacity: 0 }, { opacity: 1 }], { duration: already ? 260 : 420, easing: 'ease' }); pageEl.focus({ preventScroll: true });
  if (!already) setTimeout(() => { if (state === 'page') { hideRoom(); Object.assign(focus, FOCUS.tower); layout(); layoutTower(); } }, 450);
}
function closePage() { body.classList.remove('paged'); topEl.classList.remove('solid'); toTower(); setTimeout(() => { if (state !== 'page') pageEl.innerHTML = ''; }, 450); }
pageEl.addEventListener('scroll', () => topEl.classList.toggle('solid', pageEl.scrollTop > 30), { passive: true });
document.addEventListener('click', e => { const a = (e.target as Element).closest?.('a[href^="#"]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); go(a.getAttribute('href')!.slice(1)); });
addEventListener('popstate', () => { const h = location.hash.slice(1); if (h !== here) route(h, true); });
const menuBtn = $<HTMLButtonElement>('#menu'); function menu(on: boolean) { body.classList.toggle('menu', on); menuBtn.setAttribute('aria-expanded', String(on)); menuBtn.setAttribute('aria-label', on ? 'Close menu' : 'Open menu'); }
menuBtn.addEventListener('click', () => menu(!body.classList.contains('menu')));

/* ---------- full-size pictures ---------- */
const box2 = $<HTMLDialogElement>('#lightbox'); let shot = 0; const all = shots();
function openBox(i: number) { shot = (i + all.length) % all.length; const s = all[shot], im = box2.querySelector('img')!; im.src = s.src; im.alt = s.alt; box2.querySelector('p')!.textContent = `${s.title}, ${shot + 1} of ${all.length}`; if (!box2.open) box2.showModal(); }
box2.addEventListener('click', e => { const b = (e.target as Element).closest('button'); if (b?.dataset.d) openBox(shot + +b.dataset.d); else if (b || (e.target as Element).tagName !== 'IMG') box2.close(); });
box2.addEventListener('keydown', e => { const d = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0; if (d) openBox(shot + d); });

/* ---------- looking around ---------- */
let raw = 0, vel = 0, auto = 0, seen = { l: false, r: false }, ticking = false, last = 0, dragId = -1, dragX = 0, tween: { a: number; b: number; t: number; d: number; done: () => void } | null = null;
const soft = (r: number) => { const a = .8, m = Math.abs(r); return m <= a ? r : Math.sign(r) * (a + (1 - a) * (1 - Math.exp(-(m - a) / (1 - a)))); }; // eases into each end
const stopTurn = () => { clearTimeout(auto); tween = null; vel = 0; };
function glide(to: number, ms: number) { return new Promise<void>(done => { tween = { a: raw, b: to, t: 0, d: Math.max(1, ms), done }; vel = 0; tick(); }); }
function tick() { if (!ticking) { ticking = true; last = performance.now(); requestAnimationFrame(step); } }
let hold = false, shownAngle = 0, life = 0, clock = 0, resting: (() => void) | null = null; // life: how much of the small camera movement is on, 0 to 1
const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
/** Brings the camera back to exactly where the photo was taken, so that a clip can take over. */
function settle() { return new Promise<void>(done => { if (life < .002) return done(); resting?.(); resting = done; tick(); }); }
let slow = 0;
/** On a device that cannot keep up, draws fewer pixels until it can. */
function pace(ms: number) {
  slow = ms > 34 && ms < 1500 ? slow + 1 : Math.max(0, slow - 2); if (slow < 12 || view.maxWidth <= 560) return;
  slow = 0; const w = Math.min(view.maxWidth, innerWidth * Math.min(devicePixelRatio || 1, 2)) * .68; view.maxWidth = towerView.maxWidth = Math.max(560, w); layoutTower(); if (room) layoutRoom();
}
function step(now: number) {
  const ms = now - last, dt = Math.min(.1, ms / 1000); last = now; clock += dt; pace(ms);
  if (lens) { lens.t += Math.min(ms, 250); const k = Math.min(1, lens.t / lens.d); view.zoom = lens.a + (lens.b - lens.a) * (1 - Math.pow(1 - k, 3)); if (k === 1) lens = null; }
  if (tween) { tween.t += Math.min(ms, 250); const k = Math.min(1, tween.t / tween.d); raw = tween.a + (tween.b - tween.a) * ease(k); if (k === 1) { const d = tween.done; tween = null; d(); } }
  else if (dragId < 0 && Math.abs(vel) > .002) { raw += vel * dt; vel *= Math.exp(-dt * 3.4); }
  raw = Math.max(-1.35, Math.min(1.35, raw));
  const goal = soft(raw); shownAngle += (goal - shownAngle) * (tween ? 1 : 1 - Math.exp(-dt * 16));
  const on = (state === 'tower' || state === 'room') && !resting && !hold && !calm.matches;
  life = on ? Math.min(1, life + dt * .8) : Math.max(0, life - dt * 4.5); const e = life * life * (3 - 2 * life), f = 1 - Math.exp(-dt * 5);
  mouse.sx += (mouse.x - mouse.sx) * f; mouse.sy += (mouse.y - mouse.sy) * f; const sway = Math.sin(clock * .5), bob = Math.sin(clock * .37 + 1), push = (.5 - .5 * Math.cos(clock * .42)) * DEPTH.push;
  if (room) {
    view.angle = shownAngle * view.limit;
    view.cam = [-Math.sin(view.angle) * DEPTH.roomOrbit + e * (mouse.sx * DEPTH.roomMouse + sway * DEPTH.roomDrift), e * (-mouse.sy * DEPTH.roomMouse * .5 + bob * DEPTH.roomDrift * .5), e * push]; view.draw();
  } else if (towerReady && state !== 'model') {
    towerView.cam = [e * (mouse.sx * DEPTH.towerMouse + sway * DEPTH.towerDrift), e * (-mouse.sy * DEPTH.towerMouse * .3 + bob * DEPTH.towerDrift * .3), e * push]; towerView.draw(); followTower();
  }
  if (state === 'room') { if (shownAngle < -.74) seen.l = true; if (shownAngle > .74) seen.r = true; if (seen.l && seen.r && !body.classList.contains('ui')) reveal(); }
  if (life < .002 && resting) { const d = resting; resting = null; d(); }
  if (on || life > 0 || lens || tween || dragId >= 0 || Math.abs(vel) > .002 || Math.abs(goal - shownAngle) > .0004) requestAnimationFrame(step); else ticking = false;
}
const centre = () => glide(0, Math.abs(raw) < .01 ? 0 : 260 + 420 * Math.min(1, Math.abs(raw)));
function arrive() {
  raw = shownAngle = vel = life = 0; seen = { l: false, r: false }; setState('room'); const r = room!, { rooms, i, unit } = tour!, n = rooms[i + 1]; tick();
  const small = n ? 'Continue to' : 'Back to the tower', large = n ? n.label : 'Step outside';
  nextBtn.querySelector('small')!.textContent = small; nextBtn.querySelector('em')!.textContent = large; nextBtn.setAttribute('aria-label', `${small} ${large}`);
  const [path, nx, ny] = ({ left: ['M20 12H4m6-6-6 6 6 6', '-3px', '0px'], right: ['M4 12h16m-6-6 6 6-6 6', '3px', '0px'], up: ['M12 20V4m-6 6 6-6 6 6', '0px', '-3px'] })[n ? ARROWS[n.id] ?? 'right' : 'up'];
  nextBtn.querySelector('path')!.setAttribute('d', path); nextBtn.style.setProperty('--nx', nx); nextBtn.style.setProperty('--ny', ny);
  $('#where small').textContent = `0${i + 1} — 0${rooms.length}`; $('#where em').textContent = r.label;
  const clip = FILMED[unit.id]; if (clip) loadClip(n ? clip.between[i] : clip.out); if (n) loadRoom(n);
  clearTimeout(auto);
  if (calm.matches) auto = window.setTimeout(reveal, 700); else lookAround(1500 / PACE); // no automatic turning with reduced motion
}
/** After a pause, turns to whichever side has not been seen yet, then back to the middle. Any input cancels it. */
function lookAround(delay: number) {
  clearTimeout(auto); if (calm.matches || state !== 'room' || body.classList.contains('ui')) return;
  auto = window.setTimeout(async () => {
    const me = run, r = room!, turn = (to: number) => state === 'room' && me === run ? glide(to, (900 + 1650 * Math.abs(to - raw)) / PACE) : Promise.resolve();
    for (const side of [r.first, -r.first]) if (!(side < 0 ? seen.l : seen.r)) await turn(side * 1.05);
    await turn(0);
  }, delay);
}
function reveal() { if (state !== 'room') return; body.classList.add('ui'); nextBtn.tabIndex = 0; }
stage.addEventListener('pointerdown', e => { if (state !== 'room' || (e.target as Element).closest('button, a')) return; stopTurn(); dragId = e.pointerId; dragX = e.clientX; stage.setPointerCapture(e.pointerId); body.classList.add('dragging'); lastMove = performance.now(); tick(); });
let lastMove = 0;
stage.addEventListener('pointermove', e => {
  body.classList.toggle('mouse', e.pointerType === 'mouse'); dot.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; if (e.pointerType === 'mouse') { mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = e.clientY / innerHeight * 2 - 1; } body.classList.toggle('overbtn', !!(e.target as Element).closest?.('button, a') && dragId < 0);
  if (e.pointerId !== dragId) return;
  const d = -(e.clientX - dragX) / innerWidth * view.span / view.limit, now = performance.now(), dt = Math.max(1, now - lastMove) / 1000; dragX = e.clientX; lastMove = now;
  raw = Math.max(-1.35, Math.min(1.35, raw + d)); vel = vel * .6 + (d / dt) * .4; tick();
});
const drop = (e: PointerEvent) => { if (e.pointerId !== dragId) return; dragId = -1; body.classList.remove('dragging'); if (performance.now() - lastMove > 90) vel = 0; vel = Math.max(-5, Math.min(5, vel)); tick(); lookAround(2400); };
stage.addEventListener('pointerup', drop); stage.addEventListener('pointercancel', drop); stage.addEventListener('dragstart', e => e.preventDefault());
nextBtn.addEventListener('click', onward); $('#b-out').addEventListener('click', () => go(''));

/* ---------- tower ---------- */
let current: Unit, early = 0; const NS = 'http://www.w3.org/2000/svg';
const band = document.createElementNS(NS, 'g'); floors.append(band); let towerNear = .4; // how near the tower is on the depth map
const el = (n: string, c: string) => { const e = document.createElementNS(NS, n); e.setAttribute('class', c); band.append(e); return e; };
/** Moves the floor outlines with the tower as the camera shifts. */
function followTower() {
  const [x, y, z] = towerView.cam, S = 800 / Math.tan(HERO.fov * Math.PI / 360), k = 1 / (1 - towerNear * z);
  band.setAttribute('transform', `translate(800 450) scale(${k.toFixed(5)}) translate(${(-800 - towerNear * x * S).toFixed(2)} ${(-450 + towerNear * y * S).toFixed(2)})`);
}
const poly = (p: Pt[], r = 0) => { // closed outline, with optional rounded corners
  if (!r) return 'M' + p.map(q => q.join(' ')).join('L') + 'Z';
  return p.map((q, i) => { const a = p[(i + 3) % 4], b = p[(i + 1) % 4], to = (m: Pt) => { const l = Math.hypot(m[0] - q[0], m[1] - q[1]), k = Math.min(r, l / 2) / l; return [q[0] + (m[0] - q[0]) * k, q[1] + (m[1] - q[1]) * k].map(n => n.toFixed(1)).join(' '); }; return `${i ? 'L' : 'M'}${to(a)}Q${q.join(' ')} ${to(b)}`; }).join('') + 'Z';
};
const hits = new Map<string, Element>(), leftEdge = Math.min(...Object.values(HOTSPOTS).flat().map(p => p[0]));
for (const u of UNITS) {
  const h = el('path', 'hit'); h.setAttribute('d', poly(HOTSPOTS[u.id])); h.setAttribute('tabindex', '0'); h.setAttribute('role', 'button'); h.setAttribute('aria-label', `${u.id}, ${u.name}, ${u.sold ? 'sold, look inside' : 'walk through'}`); hits.set(u.id, h);
  const on = () => { select(u); floors.classList.add('hot'); };
  h.addEventListener('pointerenter', on); h.addEventListener('focus', on); h.addEventListener('pointerleave', () => floors.classList.remove('hot')); h.addEventListener('blur', () => floors.classList.remove('hot'));
  h.addEventListener('click', e => { const touch = (e as PointerEvent).pointerType === 'touch'; select(u); if (!touch) act(); });
  h.addEventListener('keydown', e => { const k = (e as KeyboardEvent).key; if (k === 'Enter' || k === ' ') { e.preventDefault(); act(); } const d = k === 'ArrowUp' ? 1 : k === 'ArrowDown' ? -1 : 0; if (d) { e.preventDefault(); const wing = UNITS.filter(x => x.wing === u.wing), n = wing[wing.indexOf(u) + d]; if (n) (hits.get(n.id) as SVGElement).focus(); } });
}
const lit = el('path', 'lit'), lead = el('line', 'lead'), tag = el('text', 'tag');
function select(u: Unit) {
  if (u === current) return; current = u; clearTimeout(early); early = window.setTimeout(() => { if (state === 'tower' || state === 'model') loadRoom(ROOMS[TYPES[u.type].rooms[0]]); }, 350);
  $('#c-id').textContent = u.id; $('#c-name').textContent = u.name; $('#c-line').textContent = u.line; $('#c-height').textContent = u.height; $('#c-area').textContent = u.area; enterBtn.textContent = u.button; $('#c-more').setAttribute('href', `#residence-${u.slug}`);
  card.classList.toggle('sold', u.sold); card.classList.toggle('wide', u.id.length > 4);
  const p = HOTSPOTS[u.id], y = (p[0][1] + p[3][1]) / 2; lit.setAttribute('d', poly(p, 5)); tag.textContent = u.id; tag.setAttribute('x', String(leftEdge - 24)); tag.setAttribute('y', String(y));
  model?.light(u.id);
  lead.setAttribute('x1', String(leftEdge - 18)); lead.setAttribute('x2', String(leftEdge - 4)); lead.setAttribute('y1', String(y)); lead.setAttribute('y2', String(y));
}
/** Every floor opens: straight into that home's walkthrough. */
function act() { if (state === 'tower' || state === 'model') go(`tour-${current.slug}`); }
enterBtn.addEventListener('click', act);

/* ---------- day and night ---------- */
let dark = false; const sky = $<HTMLImageElement>('#sky'), duskBtn = $<HTMLButtonElement>('#dusk');
async function nightfall(on: boolean) {
  if (state !== 'tower' || !towerReady || on === dark || hold) return; duskBtn.disabled = true;
  try { const im = on ? await picture(HERO.night) : hero; if (on) towerView.add('night', im, await picture(HERO.depth), HERO.fov, 1); sky.src = im.src; await sky.decode(); } catch { duskBtn.disabled = false; return; }
  if (state !== 'tower') { duskBtn.disabled = false; return; }
  hold = true; await settle(); sky.classList.add('on'); await wait(calm.matches ? 0 : 950); dark = on; towerView.use(on ? 'night' : 'tower'); layoutTower(); await frame(); sky.classList.remove('on'); hold = false; tick();
  duskBtn.setAttribute('aria-pressed', String(on)); duskBtn.querySelector('span')!.textContent = on ? 'Day' : 'Night'; duskBtn.querySelector('path')!.setAttribute('d', on ? 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4' : 'M19.5 14.2A8 8 0 0 1 9.8 4.5a8 8 0 1 0 9.7 9.7z'); duskBtn.disabled = false;
}
duskBtn.addEventListener('click', () => nightfall(!dark));

/* ---------- the 3D model ---------- */
let making: Promise<TowerModel> | null = null;
function getModel() {
  return making ??= import('./model').then(async ({ TowerModel }) => {
    const m = new TowerModel(modelEl, $('#mtag'), { hover: id => { const u = UNITS.find(x => x.id === id); if (u) select(u); $('#mtag').classList.toggle('on', !!u); }, pick: (id, touch) => { select(UNITS.find(x => x.id === id)!); $('#mtag').classList.add('on'); if (!touch) act(); } }, calm.matches);
    for (const u of UNITS) m.addFloor(u.id); m.light(current.id); return m;
  });
}
const spinText = (on: boolean) => { spinBtn.setAttribute('aria-pressed', String(on)); spinBtn.querySelector('span')!.textContent = on ? 'Back to photo' : 'View in 3D'; spinBtn.disabled = false; };
async function openModel() {
  if (state !== 'tower') return; const me = ++run; spinBtn.disabled = true; body.classList.add('waiting');
  try { model = await getModel(); } catch { making = null; spinBtn.disabled = false; body.classList.remove('waiting'); return; }
  body.classList.remove('waiting'); if (me !== run || state !== 'tower') { spinBtn.disabled = false; return; }
  await settle(); if (me !== run) { spinBtn.disabled = false; return; } model.resize(box.w, box.h); model.open(); setState('model'); modelEl.classList.add('on'); spinText(true); spinBtn.disabled = true; await wait(calm.matches ? 0 : 650); if ((state as State) === 'model') await model.rise(); spinBtn.disabled = false;
}
async function closeModel() {
  if (state !== 'model' || !model) return; spinBtn.disabled = true; $('#mtag').classList.remove('on'); await model.home(); if (state !== 'model') return; towerView.cam = [0, 0, 0]; if (towerReady) towerView.draw(); followTower(); modelEl.classList.remove('on'); await wait(calm.matches ? 0 : 620); model.close(); life = 0; if (state === 'model') toTower(); spinText(false);
}
function dropModel() { $('#mtag').classList.remove('on'); modelEl.classList.remove('on'); model?.close(); life = 0; spinText(false); }
spinBtn.addEventListener('click', () => state === 'model' ? closeModel() : openModel());

addEventListener('keydown', e => {
  if (e.key === 'Escape' && body.classList.contains('menu')) return menu(false);
  if (state === 'model' && model) { const d = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0; if (d) { e.preventDefault(); model.turn(d * 1.1); } }
  if (e.key === 'Escape' && (state === 'room' || state === 'moving')) go(''); else if (e.key === 'Escape' && state === 'model') closeModel();
  if (state === 'room' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); clearTimeout(auto); tween = null; vel = Math.max(-3, Math.min(3, vel + (e.key === 'ArrowRight' ? .9 : -.9))); tick(); lookAround(2400); }
});

/* ---------- start ---------- */
layout(); select(UNITS.find(u => u.id === DEFAULT_UNIT)!);
(async () => {
  const h = location.hash.slice(1);
  if (pageFor(h)) { setState('tower'); route(h); await hero.decode().catch(() => { }); return void readyTower(); }
  await hero.decode().catch(() => { });
  if (h === 'calibrate') { setState('tower'); (await import('./calibrate')).calibrate(floors, HOTSPOTS, poly); return; }
  if (tourOf(h)) { route(h, false, true); await wait(1500); return void readyTower(); }
  toTower(); readyTower();
})();
/** Swaps the flat tower photo for the 3D one once its depth map is in. */
async function readyTower() {
  try {
    const d = await picture(HERO.depth); towerView.add('tower', hero, d, HERO.fov, 1); towerView.use('tower');
    const c = document.createElement('canvas'), W = c.width = 160, H = c.height = 90, x = c.getContext('2d', { willReadFrequently: true })!; x.drawImage(d, 0, 0, W, H); const p = x.getImageData(85, 20, 9, 22).data; let s = 0; for (let i = 0; i < p.length; i += 4) s += p[i]; towerNear = s / (p.length / 4) / 255;
    towerReady = true; duskBtn.disabled = false; if (state === 'tower') life = 0; layoutTower(); towerEl.classList.add('on'); tick();
  } catch { /* the flat photo stays */ }
}

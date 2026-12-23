// The pages behind the menu. Each returns plain HTML; wire() adds what needs a script.
import { AMENITIES, BRAND, DISCLAIMER, FACTS, HERO, HOTSPOTS, NAV, ROOMS, TYPES, UNITS, type PlanRoom, type Unit } from './content';

export const bySlug = (s: string) => UNITS.find(u => u.slug === s);
const wingName = { A: 'West Wing', B: 'East Wing' }, tidy = (s: string) => s.replace(' · ', ', ').toLowerCase().replace(/^./, c => c.toUpperCase());
const d = (id: string) => 'M' + HOTSPOTS[id].map(p => p.join(' ')).join('L') + 'Z';
const area = (u: Unit) => u.area.replace(' M²', ' m²'), high = (u: Unit) => u.height.replace(' M', ' m');

/** The tower photo, cropped, with every floor a link. */
const stack = (on = '') => `<svg class="stack" viewBox="712 82 272 510" role="group" aria-label="Pick a floor on the tower"><image href="${HERO.image}" width="1600" height="900" preserveAspectRatio="none"/>${UNITS.map(u => `<a href="#residence-${u.slug}" data-u="${u.slug}" class="${u.sold ? 'sold' : ''}${u.id === on ? ' on' : ''}" aria-label="${u.id}, ${u.name}${u.sold ? ', sold' : ''}"><path d="${d(u.id)}"/></a>`).join('')}</svg>`;

/** Draws a floor plan from a list of rooms in metres. */
function plan(w: number, dp: number, rooms: PlanRoom[], title: string) {
  const k = 20, fs = w > 12 ? 9.4 : 8.6, W = w * k, H = dp * k;
  const label = ([n, x, y, rw, rh]: PlanRoom) => {
    const cx = (x + rw / 2) * k, cy = (y + rh / 2) * k, wide = (s: string) => s.length * fs * .53, turn = rw * k < wide(n) && rh > rw * 2.2, words = n.split(' ');
    let lines = [n]; if (!turn && wide(n) > rw * k - 8 && words.length > 1) { const m = Math.ceil(words.length / 2); lines = [words.slice(0, m).join(' '), words.slice(m).join(' ')]; }
    const size = `${Math.round(rw * rh)} m²`, all = rh * k > lines.length * 12 + 16 && !turn ? [...lines, size] : lines, y0 = cy - (all.length - 1) * fs * .62;
    return `<text ${turn ? `transform="rotate(-90 ${cx} ${cy})"` : ''}>${all.map((t, i) => `<tspan x="${cx}" y="${(y0 + i * fs * 1.24).toFixed(1)}"${t === size && i ? ' class="m"' : ''}>${t}</tspan>`).join('')}</text>`;
  };
  return `<figure class="plan"><svg viewBox="-8 -14 ${W + 16} ${H + 42}" style="font-size:${fs}px" role="img" aria-label="${title}: ${rooms.map(r => r[0]).join(', ')}">${rooms.map(r => `<rect x="${r[1] * k}" y="${r[2] * k}" width="${r[3] * k}" height="${r[4] * k}" class="${/bath|powder|store|utility|dressing/i.test(r[0]) ? 'wet' : /open|terrace|stair/i.test(r[0]) ? 'air' : ''}"/>`).join('')}<rect x="0" y="0" width="${W}" height="${H}" class="wall"/><path d="M14 0H${W - 14}" class="glass"/><path d="M0 ${H + 14}h${5 * k}M0 ${H + 10}v8M${5 * k} ${H + 10}v8" class="scale"/><text class="s"><tspan x="${5 * k + 8}" y="${H + 14}">5 metres</tspan></text>${rooms.map(label).join('')}</svg><figcaption>${title}</figcaption></figure>`;
}
const foot = () => `<footer><a class="mark" href="#">${BRAND}</a><nav aria-label="Footer">${NAV.map(([h, t]) => `<a href="#${h}">${t}</a>`).join('')}</nav><p>${DISCLAIMER} Every home, name, plan and picture here is invented.</p></footer>`;
const row = (u: Unit) => `<a class="home${u.sold ? ' sold' : ''}" href="#residence-${u.slug}" data-u="${u.slug}" data-f="${u.wing} ${u.sold ? 'sold' : 'open'} ${u.type.length > 1 || u.type === 'C' ? 'two' : ''}"><b>${u.id}</b><span class="n"><em>${u.name}</em><small>${TYPES[u.type].name === u.name ? 'One of one' : TYPES[u.type].name.replace(' residence', '')}</small></span><span class="q">${area(u)}</span><span class="q">${u.beds} bed${u.beds > 1 ? 's' : ''}</span><span class="st">${u.sold ? 'Sold' : 'Available'}</span></a>`;

const pages: Record<string, () => { title: string; html: string }> = {
  residences: () => ({ title: 'Residences', html: `
    <section class="split list"><div class="side">${stack()}</div><div>
      <h1>29 homes, one to a floor</h1><p class="lead">The tower is two slim wings side by side, and every home has a whole floor of its wing. Pick one on the tower or in the list.</p>
      <div class="chips" role="group" aria-label="Filter homes">${[['', 'All'], ['open', 'Available'], ['A', 'West Wing'], ['B', 'East Wing'], ['two', 'Duplex and penthouse']].map(([f, t], i) => `<button type="button" data-f="${f}" aria-pressed="${!i}">${t}</button>`).join('')}</div>
      <div class="homes">${[...UNITS].sort((a, b) => b.floor - a.floor || a.wing.localeCompare(b.wing)).map(row).join('')}</div>
    </div></section>` }),
  amenities: () => ({ title: 'Amenities', html: `
    <section class="intro"><h1>Below the homes, a garden, a pool and a place to be quiet</h1><p class="lead">The two low buildings at the foot of the tower are shared by everyone who lives here.</p></section>
    ${AMENITIES.map((a, i) => `<section class="band${i % 2 ? ' flip' : ''}"><img src="${a.image}" alt="${a.alt}" loading="${i ? 'lazy' : 'eager'}"><div><h2>${a.title}</h2><p>${a.text}</p></div></section>`).join('')}
    <section class="cta"><h2>See it from the inside</h2><a class="btn" href="#tour-11b">Walk through the Sky Diwan</a><a class="btn line" href="#residences">Browse the homes</a></section>` }),
  location: () => ({ title: 'Location', html: `
    <section class="cover"><img class="bg" src="${HERO.image}" alt=""><div><h1>Fairways in front, the skyline behind</h1><p class="lead">The tower stands alone beside a golf course, so nothing comes between the windows and the view.</p></div></section>
    <section class="split map"><div>${map()}<p class="fine">Illustration only. Not to scale and not a real site.</p></div><div>
      <h2>What each side sees</h2><dl class="facts tall"><div><dt>North</dt><dd>The course, the lakes and the Burj Khalifa beyond</dd></div><div><dt>East</dt><dd>Sunrise over the fairways, seen from the balcony of the Sky Diwan</dd></div><div><dt>South</dt><dd>The fountain court, the avenue and the palms</dd></div><div><dt>West</dt><dd>Sunset, best from the long pool</dd></div></dl>
      <a class="btn" href="#">Look around the tower</a></div></section>` }),
  gallery: () => ({ title: 'Gallery', html: `
    <section class="intro"><h1>Gallery</h1><p class="lead">Open any picture to see it full size.</p></section>
    <section class="grid">${shots().map((s, i, all) => `<button type="button" class="${i % 5 === 0 || i === all.length - 1 ? 'big' : ''}${/tower/.test(s.title) ? ' high' : ''}" data-i="${i}"><img src="${s.src}" alt="${s.alt}" loading="${i < 3 ? 'eager' : 'lazy'}"><span>${s.title}</span></button>`).join('')}</section>` }),
  contact: () => contact(),
};
function contact(u?: Unit) {
  return { title: 'Contact', html: `
    <section class="cover form"><img class="bg" src="${HERO.night}" alt=""><div><h1>Arrange a viewing</h1><p class="lead">Tell us which floor caught your eye.</p></div>
      <form novalidate><label>Your name<input id="f-name" name="name" autocomplete="name" required></label><label>Email<input id="f-email" name="email" type="email" autocomplete="email" required></label>
      <label>Home<select id="f-home" name="home"><option value="">Not sure yet</option>${UNITS.filter(x => !x.sold).map(x => `<option${x === u ? ' selected' : ''}>${x.id}, ${x.name}</option>`).join('')}</select></label>
      <label>Message<textarea id="f-msg" name="message" rows="4"></textarea></label><p class="err" role="alert"></p><button class="btn" type="submit">Send request</button><p class="fine">This is a demo. Nothing you type is sent or saved.</p></form></section>` };
}
function residence(u: Unit) {
  const t = TYPES[u.type], rooms = t.rooms.map(r => ROOMS[r]), wing = UNITS.filter(x => x.wing === u.wing), i = wing.indexOf(u), up = wing[i + 1], down = wing[i - 1];
  return { title: `${u.id} ${u.name}`, html: `
    <section class="cover home-top"><img class="bg" src="${rooms[0].image}" alt=""><div><p class="crumb"><a href="#residences">Residences</a> / ${wingName[u.wing]}</p><h1><b>${u.id}</b> <em>${u.name}</em></h1><p class="lead">${t.intro}</p><p class="acts"><a class="btn" href="#tour-${u.slug}">Walk through in 3D</a>${u.sold ? '<span class="tag sold">Sold</span>' : `<a class="btn line" href="#contact-${u.slug}">Arrange a viewing</a>`}</p></div></section>
    <section class="strip"><dl class="facts">${[['Status', u.sold ? 'Sold' : 'Available'], ['Area', area(u)], ['Bedrooms', u.beds], ['Bathrooms', t.baths], ['Height', high(u)], ...(u.sold ? [] : [['Price', tidy(FACTS.PRICE)]])].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></section>
    <section class="split about"><div><h2>${t.name === u.name ? 'One of one' : t.name}</h2><ul class="points">${t.points.map(p => `<li>${p}</li>`).join('')}</ul><p class="fine">${'SC'.includes(u.type) ? '' : 'Pictures show the typical interior for this kind of home. '}The plan is indicative.</p></div><div class="plans${t.w > 12 ? ' big' : ''}">${t.plans.map(([n, r]) => plan(t.w, t.d, r, n)).join('')}</div></section>
    <section class="rooms">${rooms.map((r, n) => `<a href="#tour-${u.slug}${n ? `-${n + 1}` : ''}"><img src="${r.image}" alt="${r.alt}" loading="lazy"><span>${r.label}</span></a>`).join('')}</section>
    <section class="split where"><div class="side">${stack(u.id)}</div><div><h2>Where it sits</h2><p>${u.name} is on floor${u.id.includes('–') ? 's' : ''} ${u.id.replace(/[AB]/, '').replace('–', ' and ')} of the ${wingName[u.wing]}, about ${high(u)} above the ground.</p>
      <nav class="near" aria-label="Neighbouring floors">${up ? `<a href="#residence-${up.slug}"><small>One floor up</small><b>${up.id}</b> <em>${up.name}</em></a>` : ''}${down ? `<a href="#residence-${down.slug}"><small>One floor down</small><b>${down.id}</b> <em>${down.name}</em></a>` : ''}</nav></div></section>` };
}
export const shots = () => [{ src: HERO.image, title: 'The tower at dawn', alt: 'The tower above the golf course at golden hour' }, ...Object.values(ROOMS).map(r => ({ src: r.image, title: { 'a-bedroom': 'West Wing bedroom', 'b-bedroom': 'East Wing bedroom' }[r.id] ?? r.label, alt: r.alt })), ...AMENITIES.map(a => ({ src: a.image, title: a.title, alt: a.alt })), { src: HERO.night, title: 'The tower at night', alt: 'The tower lit from within at night' }];

function map() {
  const tree = [[70, 70], [120, 250], [210, 60], [330, 95], [470, 60], [540, 150], [560, 260], [90, 330], [250, 300], [420, 320], [500, 345], [160, 170], [395, 200], [40, 190], [585, 60]];
  return `<svg class="mapart" viewBox="0 0 620 560" role="img" aria-label="Illustrated map: the tower stands south of a golf course, with an avenue along its south side"><rect width="620" height="560" fill="#6e7a52"/>
    <path d="M-10 90C120 10 200 160 320 110S560 30 640 110V-10H-10Z" fill="#83905f"/><path d="M60 300C40 210 150 190 190 250S330 330 300 380 90 400 60 300Z" fill="#94a36c"/><path d="M360 260C350 170 470 150 520 200S600 330 520 350 370 340 360 260Z" fill="#94a36c"/>
    <path d="M210 180c60-34 130-8 140 26s-60 48-110 34-70-40-30-60Z" fill="#9fc0c6"/><path d="M455 95c40-14 90 4 88 26s-60 26-92 12-26-30 4-38Z" fill="#9fc0c6"/>
    ${[[130, 290], [255, 345], [430, 245], [500, 300], [90, 120], [330, 60]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="17" ry="9" fill="#e3d3ae"/>`).join('')}${[[170, 275], [470, 215], [560, 75]].map(([x, y]) => `<path d="M${x} ${y}v-20l13 5-13 5" fill="#c96f52" stroke="#2a1f16" stroke-width="1.6"/>`).join('')}
    ${tree.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#4f5e3c"/><circle cx="${x + 8}" cy="${y + 6}" r="7" fill="#5c6b45"/>`).join('')}
    <path d="M-10 505H630" stroke="#cbbfa6" stroke-width="44"/><path d="M-10 505H630" stroke="#77716a" stroke-width="30"/><path d="M-10 505H630" stroke="#f3e6c9" stroke-width="1.5" stroke-dasharray="12 12"/><path d="M255 488C255 450 275 440 310 440s55 10 55 48" fill="none" stroke="#77716a" stroke-width="14"/>
    <circle cx="310" cy="452" r="13" fill="#cbbfa6"/><circle cx="310" cy="452" r="8" fill="#9fc0c6"/><rect x="190" y="396" width="92" height="36" rx="12" fill="#a57c50"/><rect x="338" y="398" width="104" height="32" rx="12" fill="#a57c50"/><rect x="282" y="386" width="22" height="44" rx="6" fill="#fcebc8"/><rect x="304" y="392" width="7" height="34" fill="#7a5430"/><rect x="311" y="384" width="34" height="46" rx="7" fill="#fcebc8"/>
    <g font-family="Hanken Grotesk Variable,sans-serif" font-size="16" font-weight="600" fill="#15100a"><g fill="#fff6e0"><text x="316" y="370" text-anchor="middle" font-size="18">${BRAND}</text><text x="265" y="212" text-anchor="middle" fill="#25383c">Lake</text><text x="78" y="205">Golf course</text><rect x="24" y="493" width="74" height="24" fill="#77716a"/><text x="34" y="511">Avenue</text></g><text x="236" y="419" text-anchor="middle">Pool</text><text x="390" y="419" text-anchor="middle">Garden</text></g>
    <g transform="translate(572 440)"><circle r="21" fill="#17110b"/><path d="M0-14 5 0H-5Z" fill="#fcebc8"/><path d="M0 14 5 0H-5Z" fill="#8a7a63"/></g><text x="572" y="412" text-anchor="middle" font-family="Hanken Grotesk Variable,sans-serif" font-size="14" font-weight="700" fill="#fff6e0">N</text>
    <g transform="translate(310 26)" fill="#17110b"><rect x="-70" y="-13" width="140" height="27" rx="13.5"/><text y="6" text-anchor="middle" font-family="Hanken Grotesk Variable,sans-serif" font-size="14" font-weight="600" fill="#fcebc8">To the skyline</text></g></svg>`;
}

/** Finds the page for an address such as residence-10a. */
export function pageFor(h: string) {
  const pick = (pre: string) => h.startsWith(pre) ? bySlug(h.slice(pre.length)) : undefined, r = pick('residence-'), c = pick('contact-');
  const p = r ? residence(r) : c ? contact(c) : pages[h]?.(); return p && { ...p, html: p.html + foot(), nav: r ? 'residences' : c ? 'contact' : h };
}

export function wire(root: HTMLElement, open: (i: number) => void) {
  root.querySelectorAll<HTMLElement>('[data-u]').forEach(a => { // list and tower light up together
    const same = () => root.querySelectorAll<HTMLElement>(`[data-u="${a.dataset.u}"]`), set = (on: boolean) => same().forEach(x => x.classList.toggle('hot', on));
    a.addEventListener('pointerenter', () => set(true)); a.addEventListener('pointerleave', () => set(false)); a.addEventListener('focus', () => set(true)); a.addEventListener('blur', () => set(false));
  });
  const chips = root.querySelectorAll<HTMLButtonElement>('.chips button');
  chips.forEach(b => b.addEventListener('click', () => { chips.forEach(x => x.setAttribute('aria-pressed', String(x === b))); const f = b.dataset.f!; root.querySelectorAll<HTMLElement>('.homes .home').forEach(h => { h.hidden = !!f && !h.dataset.f!.split(' ').includes(f); }); }));
  root.querySelectorAll<HTMLButtonElement>('.grid button').forEach(b => b.addEventListener('click', () => open(+b.dataset.i!)));
  const form = root.querySelector('form');
  form?.addEventListener('submit', e => { e.preventDefault(); const v = (n: string) => (form.elements.namedItem(n) as HTMLInputElement), err = form.querySelector('.err')!;
    const bad = !v('name').value.trim() ? ['Please add your name.', 'name'] : !/^\S+@\S+\.\S+$/.test(v('email').value) ? ['Please add an email address we could reply to, like name@example.com.', 'email'] : null;
    if (bad) { err.textContent = bad[0]; v(bad[1]).focus(); return; }
    const box = document.createElement('div'); box.className = 'thanks'; box.tabIndex = -1; const h = document.createElement('h2'), p = document.createElement('p'); h.textContent = `Thank you, ${v('name').value.trim().split(/\s+/)[0]}`; p.textContent = 'On a live site, your request would now be on its way to the sales team. This is a demo, so nothing was sent.'; box.append(h, p); form.replaceWith(box); box.focus(); });
}

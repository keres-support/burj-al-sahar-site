// Everything you would change for another project lives in this file.
import hotspots from './hotspots.json';

export const BRAND = 'Burj Al Sahar';
export const BRAND_AR = 'برج السَّحَر';
export const DISCLAIMER = 'Concept demo. Not a real development.';

/** 1 = normal. 1.5 plays every camera move 50% faster, for screen recordings. */
export const PACE = 1;
/** How far the camera moves inside the photos. 0 switches the 3D depth off. */
export const DEPTH = { towerMouse: .034, towerDrift: .012, roomOrbit: .12, roomMouse: .022, roomDrift: .01, push: .03 };
/** Where the picture is anchored when the window is narrower or wider than 16:9 (0 to 1). */
export const FOCUS = { tower: { x: .535, y: .2 }, room: { x: .5, y: .5 } };
/** The resting view in a room is the middle of its still, at this share of the still's height. */
export const ROOM_CROP = 865 / 1328;

/* ---------- pictures ---------- */
const M = './media/';
export const HERO = { image: M + 'hero.webp', depth: M + 'hero-depth.png', /** the photo's width in degrees */ fov: 65.8, night: M + 'night.webp' };
export const CLIPS: Record<string, string> = Object.fromEntries(['fly-in', 'lounge-kitchen', 'kitchen-suite', 'fly-out'].map(k => [k, `${M}${k}.mp4`]));

export interface Room { id: string; label: string; image: string; depth: string; /** which side the automatic turn looks at first */ first: -1 | 1; /** how strongly the view curves as it turns */ fov: number; alt: string }
const room = (id: string, label: string, alt: string, first: -1 | 1 = 1): Room => ({ id, label, alt, first, image: `${M}${id}.webp`, depth: `${M}${id}-depth.png`, fov: 88 });
export const ROOMS: Record<string, Room> = Object.fromEntries([
  room('lounge', 'The Lounge', 'Sunken seating pit with a fire bowl, copper globe lights and a glowing onyx wall', -1),
  room('kitchen', 'The Kitchen', 'Marble island with cream stools, a lit wine wall and golf course windows'),
  room('suite', 'The Master Suite', 'Rust velvet bed facing open balcony doors at sunrise'),
  room('a-living', 'The Living Room', 'Pale oak living room with a travertine fireplace and sage chairs in morning light', -1),
  room('a-bedroom', 'The Bedroom', 'Pale oak bedroom with a window seat and a freestanding stone bath'),
  room('b-living', 'The Drawing Room', 'Emerald marble fireplace, two cream sofas and a grand piano at sunset', -1),
  room('b-bedroom', 'The Bedroom', 'Emerald velvet bed, smoked oak walls and sunset over the course'),
  room('d-living', 'The Great Room', 'Double-height room with a spiral limestone stair and an indoor olive tree', -1),
  room('d-library', 'The Mezzanine', 'Library mezzanine looking over the double-height room'),
  room('p-salon', 'The Salon', 'Penthouse salon at night with ring chandeliers and the city skyline', -1),
  room('p-terrace', 'The Sky Terrace', 'Private rooftop pool terrace above the city at blue hour'),
].map(r => [r.id, r]));

/* ---------- home types ---------- */
/** Floor plan room: name, x, y, width, depth in metres. The golf course is at the top. */
export type PlanRoom = [string, number, number, number, number];
export interface HomeType { name: string; beds: number; baths: number; intro: string; points: string[]; rooms: string[]; w: number; d: number; plans: [string, PlanRoom[]][] }
const planA: PlanRoom[] = [['Living and dining', 0, 0, 10, 7.6], ['Kitchen', 0, 7.6, 4.7, 4], ['Entry', 4.7, 7.6, 5.3, 4], ['Bedroom 2', 0, 11.6, 4.7, 4.2], ['Hall', 4.7, 11.6, 1.5, 6.4], ['Study', 6.2, 11.6, 3.8, 3.4], ['Bath', 6.2, 15, 3.8, 3], ['Bedroom 3', 0, 15.8, 4.7, 3.7], ['Primary bedroom', 4.7, 18, 5.3, 5], ['Primary bath', 0, 19.5, 4.7, 3.5]];
const planB: PlanRoom[] = [['Drawing room', 0, 0, 10, 8.6], ['Dining room', 10, 0, 6, 8.6], ['Gallery', 0, 8.6, 4, 5], ['Family room', 4, 8.6, 6, 5], ['Kitchen', 10, 8.6, 6, 5], ['Hall', 0, 13.6, 16, 1.6], ['Bedroom 2', 0, 15.2, 5, 5.2], ['Bedroom 3', 5, 15.2, 5, 5.2], ['Primary bedroom', 10, 15.2, 6, 5.2], ['Bath 2', 0, 20.4, 5, 3.6], ['Bath 3', 5, 20.4, 5, 3.6], ['Primary bath', 10, 20.4, 6, 3.6]];
export const TYPES: Record<string, HomeType> = {
  A: { name: 'West Wing residence', beds: 3, baths: 2, w: 10, d: 23, rooms: ['a-living', 'a-bedroom'], plans: [['Floor plan', planA]],
    intro: 'A calm, light home across one full floor of the slimmer west wing. Pale oak, travertine and linen keep the attention on the fairways outside.',
    points: ['One home per floor in the wing', 'Living and dining across the full width of the glass', 'Ribbon fireplace in travertine', 'Study beside the primary bedroom'] },
  B: { name: 'East Wing residence', beds: 3, baths: 3, w: 16, d: 24, rooms: ['b-living', 'b-bedroom'], plans: [['Floor plan', planB]],
    intro: 'A full floor of the wider east wing, made for evenings. Emerald marble, smoked oak and brass catch the last of the sun over the course.',
    points: ['One home per floor in the wing', 'Drawing room with bar and space for a grand piano', 'Separate dining room and family room', 'Every bedroom has its own bath'] },
  DA: { name: 'West Wing duplex', beds: 4, baths: 4, w: 10, d: 23, rooms: ['d-living', 'd-library'],
    intro: 'Two floors joined by a sweeping limestone stair, opening onto the planted garden terrace you can see from the ground.',
    points: ['Double-height great room', 'Private garden terrace with olive trees', 'Library mezzanine', 'Four bedrooms upstairs and down'],
    plans: [['Lower floor', [['Great room', 0, 0, 10, 9], ['Stair', 0, 9, 3, 4], ['Kitchen and dining', 3, 9, 7, 5], ['Entry', 0, 13, 3, 4], ['Hall', 3, 14, 7, 1.6], ['Guest bedroom', 3, 15.6, 7, 4], ['Powder', 0, 17, 3, 2.6], ['Guest bath', 3, 19.6, 4, 3.4], ['Store', 7, 19.6, 3, 3.4], ['Utility', 0, 19.6, 3, 3.4]]],
      ['Upper floor', [['Open to below', 0, 0, 10, 5.5], ['Library mezzanine', 0, 5.5, 10, 3.5], ['Stair', 0, 9, 3, 4], ['Bedroom 2', 3, 9, 7, 4], ['Hall', 0, 13, 10, 1.6], ['Bedroom 3', 0, 14.6, 4.6, 4.4], ['Bath', 0, 19, 4.6, 4], ['Primary bedroom', 4.6, 14.6, 5.4, 5], ['Primary bath', 4.6, 19.6, 5.4, 3.4]]]] },
  DB: { name: 'East Wing duplex', beds: 5, baths: 5, w: 16, d: 24, rooms: ['d-living', 'd-library'],
    intro: 'The largest home in the tower, set behind the glowing double-height hall in the middle of the east wing.',
    points: ['Double-height great room behind the bronze columns', 'Sweeping limestone stair', 'Library mezzanine', 'Five bedrooms, each with a bath'],
    plans: [['Lower floor', [['Great room', 0, 0, 16, 9.5], ['Stair', 0, 9.5, 4, 4.5], ['Dining', 4, 9.5, 6, 4.5], ['Kitchen', 10, 9.5, 6, 6], ['Entry gallery', 0, 14, 10, 3], ['Guest suite', 0, 17, 6, 7], ['Guest bath', 6, 17, 4, 3.5], ['Powder', 6, 20.5, 4, 3.5], ['Family room', 10, 15.5, 6, 8.5]]],
      ['Upper floor', [['Open to below', 0, 0, 16, 6], ['Library mezzanine', 0, 6, 16, 3.5], ['Stair', 0, 9.5, 4, 4.5], ['Bedroom 2', 4, 9.5, 6, 4.5], ['Bedroom 3', 10, 9.5, 6, 4.5], ['Hall', 0, 14, 16, 1.6], ['Bedroom 4', 0, 15.6, 5, 5], ['Baths', 0, 20.6, 9, 3.4], ['Dressing', 5, 15.6, 4, 5], ['Primary bedroom', 9, 15.6, 7, 5], ['Primary bath', 9, 20.6, 7, 3.4]]]] },
  C: { name: 'Penthouse', beds: 3, baths: 3, w: 10, d: 23, rooms: ['p-salon', 'p-terrace'],
    intro: 'The top two floors beneath the bronze crown. A salon lit by ring chandeliers, a private pool terrace, and the whole skyline after dark.',
    points: ['Top two floors of the west wing', 'Double-height curved glass', 'Private pool terrace', 'Dining for twelve'],
    plans: [['Lower floor', [['Salon', 0, 0, 10, 9], ['Dining', 0, 9, 6, 5], ['Stair', 6, 9, 4, 5], ['Gallery', 0, 14, 10, 2.6], ['Kitchen', 0, 16.6, 5.6, 6.4], ['Guest suite', 5.6, 16.6, 4.4, 4], ['Bath', 5.6, 20.6, 4.4, 2.4]]],
      ['Upper floor', [['Open to below', 0, 0, 10, 5], ['Sky terrace and pool', 0, 5, 10, 5], ['Stair', 6, 10, 4, 4], ['Primary bedroom', 0, 10, 6, 6], ['Hall', 6, 14, 4, 2], ['Primary bath', 0, 16, 5, 3.5], ['Bedroom 3', 5, 16, 5, 4], ['Dressing', 0, 19.5, 5, 3.5], ['Bath 3', 5, 20, 5, 3]]]] },
  S: { name: 'The Sky Diwan', beds: 1, baths: 2, w: 16, d: 24, rooms: ['lounge', 'kitchen', 'suite'],
    intro: 'One of one. A single great suite arranged around a sunken fire lounge, with onyx walls that glow like late sun.',
    points: ['Sunken lounge around a travertine fire bowl', 'Backlit onyx in every room', 'Marble kitchen with an illuminated wine wall', 'Master suite opening onto its own balcony'],
    plans: [['Floor plan', [['Lounge', 5, 0, 11, 10], ['Dining', 0, 0, 5, 8], ['Kitchen', 0, 8, 7.5, 7], ['Entry', 7.5, 10, 4, 5], ['Study', 11.5, 10, 4.5, 5], ['Guest bath', 0, 15, 3, 3], ['Hall', 3, 15, 3, 3], ['Master suite', 6, 15, 10, 9], ['Master bath', 0, 18, 6, 6]]]] },
};

/* ---------- residences ---------- */
export type Pt = [number, number];
export interface Unit { id: string; slug: string; name: string; wing: 'A' | 'B'; type: string; floor: number; sold: boolean; line: string; height: string; area: string; button: string; beds: number }
export const FACTS = { VIEW: 'GOLF · BURJ', PRICE: 'ON REQUEST' };
// floor and wing, name, S = sold
const list: [string, string, 'S'?][] = [
  ['5A', 'The Dune', 'S'], ['6A', 'The Palm'], ['7A', 'The Breeze'], ['8A', 'The Reed'], ['9A', 'The Coral', 'S'], ['10A', 'The Gazelle'], ['11–12A', 'The Majlis'],
  ['13A', 'The Falcon', 'S'], ['14A', 'The Amber'], ['15A', 'The Dhow'], ['16A', 'The Saffron', 'S'], ['17A', 'The Crescent'], ['18A', 'The Mirage'], ['19–20A', 'The Crown'],
  ['5B', 'The Courtyard'], ['6B', 'The Orchard', 'S'], ['7–8B', 'The Garden'], ['9B', 'The Lantern', 'S'], ['10B', 'The Oasis'], ['11B', 'The Sky Diwan'], ['12B', 'The Pearl'],
  ['13B', 'The Compass', 'S'], ['14B', 'The Cedar'], ['15B', 'The Horizon'], ['16B', 'The Silk', 'S'], ['17B', 'The Astrolabe'], ['18B', 'The Zenith'], ['19B', 'The Meridian', 'S'], ['20B', 'The Observatory'],
];
export const UNITS: Unit[] = list.map(([id, name, s]) => {
  const wing = id.at(-1) as 'A' | 'B', two = id.includes('–'), type = id === '11B' ? 'S' : id === '19–20A' ? 'C' : two ? 'D' + wing : wing, sold = !!s, floor = parseInt(id);
  return {
    id, name, wing, type, floor, sold, slug: id.toLowerCase().replace('–', '-'), beds: TYPES[type].beds,
    line: type === 'S' ? 'ONE OF ONE' : `${type === 'C' ? 'PENTHOUSE' : two ? 'DUPLEX' : 'RESIDENCE'} · ${sold ? 'SOLD' : 'AVAILABLE'}`,
    height: `${floor * 4 - 1} M`, area: `${(wing === 'A' ? 230 : 380) * (two ? 2 : 1)} M²`,
    button: type === 'S' ? 'ENTER THE SKY DIWAN' : sold ? `LOOK INSIDE ${id}` : `ENTER LEVEL ${id}`,
  };
});
export const DEFAULT_UNIT = '7A';
/** 11B has filmed camera moves between its rooms; every other home uses the zoom built into the page. */
export const FILMED: Record<string, { in: string; between: string[]; out: string }> = { '11B': { in: 'fly-in', between: ['lounge-kitchen', 'kitchen-suite'], out: 'fly-out' } };
/** Which way the camera goes to reach a room: right unless listed. */
export const ARROWS: Record<string, 'left' | 'right' | 'up'> = { suite: 'left', 'd-library': 'up' };

/** Floor outlines on the tower image, in a 1600 × 900 space. Add #calibrate to the address to adjust them. */
export const HOTSPOTS = hotspots as unknown as Record<string, Pt[]>;

/* ---------- pages ---------- */
export const NAV: [string, string][] = [['residences', 'Residences'], ['amenities', 'Amenities'], ['location', 'Location'], ['gallery', 'Gallery'], ['contact', 'Contact']];
export const AMENITIES: { image: string; title: string; text: string; alt: string }[] = [
  { image: M + 'pool.webp', title: 'The long pool', text: 'A dark-tiled pool on the podium roof, level with the treetops and facing west for the sunset.', alt: 'Long infinity pool on the podium roof at sunset' },
  { image: M + 'lobby.webp', title: 'The arrival hall', text: 'Cars turn around the fountain and guests step into a double-height hall of bronze and pale stone.', alt: 'Double-height lobby with bronze columns and a stone desk' },
  { image: M + 'hammam.webp', title: 'The hammam', text: 'Warm marble, low light and still water. Steam, plunge pool and two treatment rooms.', alt: 'Marble hammam with a round plunge pool and pierced dome light' },
  { image: M + 'majlis.webp', title: 'The garden majlis', text: 'Long sofas under the olive trees on the roof garden, for mint tea in the cool months.', alt: 'Outdoor lounge under olive trees on a roof garden at dusk' },
];

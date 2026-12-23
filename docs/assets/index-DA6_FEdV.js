// \0vite/modulepreload-polyfill.js
(function polyfill() {
	const relList = document.createElement("link").relList;
	if (relList && relList.supports && relList.supports("modulepreload")) return;
	for (const link of document.querySelectorAll("link[rel=\"modulepreload\"]")) processPreload(link);
	new MutationObserver((mutations) => {
		for (const mutation of mutations) {
			if (mutation.type !== "childList") continue;
			for (const node of mutation.addedNodes) if (node.tagName === "LINK" && node.rel === "modulepreload") processPreload(node);
		}
	}).observe(document, {
		childList: true,
		subtree: true
	});
	function getFetchOpts(link) {
		const fetchOpts = {};
		if (link.integrity) fetchOpts.integrity = link.integrity;
		if (link.referrerPolicy) fetchOpts.referrerPolicy = link.referrerPolicy;
		if (link.crossOrigin === "use-credentials") fetchOpts.credentials = "include";
		else if (link.crossOrigin === "anonymous") fetchOpts.credentials = "omit";
		else fetchOpts.credentials = "same-origin";
		return fetchOpts;
	}
	function processPreload(link) {
		if (link.ep) return;
		link.ep = true;
		const fetchOpts = getFetchOpts(link);
		fetch(link.href, fetchOpts);
	}
})();
// src/hotspots.json
var hotspots_default = {
	"5A": [
		[746.1, 552.2],
		[818, 552.2],
		[818, 578.7],
		[746.1, 578.7]
	],
	"6A": [
		[746.1, 523.5],
		[818, 523.5],
		[818, 549.9],
		[746.1, 549.9]
	],
	"7A": [
		[746.1, 494.7],
		[818, 494.7],
		[818, 521.2],
		[746.1, 521.2]
	],
	"8A": [
		[746.1, 466],
		[818, 466],
		[818, 492.4],
		[746.1, 492.4]
	],
	"9A": [
		[746.1, 437.2],
		[818, 437.2],
		[818, 463.7],
		[746.1, 463.7]
	],
	"10A": [
		[746.1, 408.5],
		[818, 408.5],
		[818, 434.9],
		[746.1, 434.9]
	],
	"11–12A": [
		[746.1, 350.9],
		[818, 350.9],
		[818, 406.2],
		[746.1, 406.2]
	],
	"13A": [
		[746.1, 322.2],
		[818, 322.2],
		[818, 348.6],
		[746.1, 348.6]
	],
	"14A": [
		[746.1, 293.4],
		[818, 293.4],
		[818, 319.9],
		[746.1, 319.9]
	],
	"15A": [
		[746.1, 264.7],
		[818, 264.7],
		[818, 291.1],
		[746.1, 291.1]
	],
	"16A": [
		[746.1, 235.9],
		[818, 235.9],
		[818, 262.4],
		[746.1, 262.4]
	],
	"17A": [
		[746.1, 207.2],
		[818, 207.2],
		[818, 233.6],
		[746.1, 233.6]
	],
	"18A": [
		[746.1, 178.4],
		[818, 178.4],
		[818, 204.9],
		[746.1, 204.9]
	],
	"19–20A": [
		[746.1, 120.9],
		[818, 120.9],
		[818, 176.1],
		[746.1, 176.1]
	],
	"5B": [
		[839.5, 552.2],
		[954.5, 552.2],
		[954.5, 578.7],
		[839.5, 578.7]
	],
	"6B": [
		[839.5, 523.5],
		[954.5, 523.5],
		[954.5, 549.9],
		[839.5, 549.9]
	],
	"7–8B": [
		[839.5, 466],
		[954.5, 466],
		[954.5, 521.2],
		[839.5, 521.2]
	],
	"9B": [
		[839.5, 437.2],
		[954.5, 437.2],
		[954.5, 463.7],
		[839.5, 463.7]
	],
	"10B": [
		[839.5, 408.5],
		[954.5, 408.5],
		[954.5, 434.9],
		[839.5, 434.9]
	],
	"11B": [
		[839.5, 379.7],
		[954.5, 379.7],
		[954.5, 406.2],
		[839.5, 406.2]
	],
	"12B": [
		[839.5, 350.9],
		[954.5, 350.9],
		[954.5, 377.4],
		[839.5, 377.4]
	],
	"13B": [
		[839.5, 322.2],
		[954.5, 322.2],
		[954.5, 348.6],
		[839.5, 348.6]
	],
	"14B": [
		[839.5, 293.4],
		[954.5, 293.4],
		[954.5, 319.9],
		[839.5, 319.9]
	],
	"15B": [
		[839.5, 264.7],
		[954.5, 264.7],
		[954.5, 291.1],
		[839.5, 291.1]
	],
	"16B": [
		[839.5, 235.9],
		[954.5, 235.9],
		[954.5, 262.4],
		[839.5, 262.4]
	],
	"17B": [
		[839.5, 207.2],
		[954.5, 207.2],
		[954.5, 233.6],
		[839.5, 233.6]
	],
	"18B": [
		[839.5, 178.4],
		[954.5, 178.4],
		[954.5, 204.9],
		[839.5, 204.9]
	],
	"19B": [
		[839.5, 149.7],
		[954.5, 149.7],
		[954.5, 176.1],
		[839.5, 176.1]
	],
	"20B": [
		[839.5, 120.9],
		[954.5, 120.9],
		[954.5, 147.4],
		[839.5, 147.4]
	]
};
// src/content.ts
var BRAND = "Burj Al Sahar";
var BRAND_AR = "برج السَّحَر";
var DISCLAIMER = "Concept demo. Not a real development.";
/** How far the camera moves inside the photos. 0 switches the 3D depth off. */
var DEPTH = {
	towerMouse: .034,
	towerDrift: .012,
	roomOrbit: .12,
	roomMouse: .022,
	roomDrift: .01,
	push: .03
};
/** Where the picture is anchored when the window is narrower or wider than 16:9 (0 to 1). */
var FOCUS = {
	tower: {
		x: .535,
		y: .2
	},
	room: {
		x: .5,
		y: .5
	}
};
/** The resting view in a room is the middle of its still, at this share of the still's height. */
var ROOM_CROP = 865 / 1328;
var M = "./media/";
var HERO = {
	image: M + "hero.webp",
	depth: M + "hero-depth.png",
	/** the photo's width in degrees */ fov: 65.8,
	night: M + "night.webp"
};
var CLIPS = Object.fromEntries([
	"fly-in",
	"lounge-kitchen",
	"kitchen-suite",
	"fly-out"
].map((k) => [k, `${M}${k}.mp4`]));
var room$1 = (id, label, alt, first = 1) => ({
	id,
	label,
	alt,
	first,
	image: `${M}${id}.webp`,
	depth: `${M}${id}-depth.png`,
	fov: 88
});
var ROOMS = Object.fromEntries([
	room$1("lounge", "The Lounge", "Sunken seating pit with a fire bowl, copper globe lights and a glowing onyx wall", -1),
	room$1("kitchen", "The Kitchen", "Marble island with cream stools, a lit wine wall and golf course windows"),
	room$1("suite", "The Master Suite", "Rust velvet bed facing open balcony doors at sunrise"),
	room$1("a-living", "The Living Room", "Pale oak living room with a travertine fireplace and sage chairs in morning light", -1),
	room$1("a-bedroom", "The Bedroom", "Pale oak bedroom with a window seat and a freestanding stone bath"),
	room$1("b-living", "The Drawing Room", "Emerald marble fireplace, two cream sofas and a grand piano at sunset", -1),
	room$1("b-bedroom", "The Bedroom", "Emerald velvet bed, smoked oak walls and sunset over the course"),
	room$1("d-living", "The Great Room", "Double-height room with a spiral limestone stair and an indoor olive tree", -1),
	room$1("d-library", "The Mezzanine", "Library mezzanine looking over the double-height room"),
	room$1("p-salon", "The Salon", "Penthouse salon at night with ring chandeliers and the city skyline", -1),
	room$1("p-terrace", "The Sky Terrace", "Private rooftop pool terrace above the city at blue hour")
].map((r) => [r.id, r]));
var TYPES = {
	A: {
		name: "West Wing residence",
		beds: 3,
		baths: 2,
		w: 10,
		d: 23,
		rooms: ["a-living", "a-bedroom"],
		plans: [["Floor plan", [
			[
				"Living and dining",
				0,
				0,
				10,
				7.6
			],
			[
				"Kitchen",
				0,
				7.6,
				4.7,
				4
			],
			[
				"Entry",
				4.7,
				7.6,
				5.3,
				4
			],
			[
				"Bedroom 2",
				0,
				11.6,
				4.7,
				4.2
			],
			[
				"Hall",
				4.7,
				11.6,
				1.5,
				6.4
			],
			[
				"Study",
				6.2,
				11.6,
				3.8,
				3.4
			],
			[
				"Bath",
				6.2,
				15,
				3.8,
				3
			],
			[
				"Bedroom 3",
				0,
				15.8,
				4.7,
				3.7
			],
			[
				"Primary bedroom",
				4.7,
				18,
				5.3,
				5
			],
			[
				"Primary bath",
				0,
				19.5,
				4.7,
				3.5
			]
		]]],
		intro: "A calm, light home across one full floor of the slimmer west wing. Pale oak, travertine and linen keep the attention on the fairways outside.",
		points: [
			"One home per floor in the wing",
			"Living and dining across the full width of the glass",
			"Ribbon fireplace in travertine",
			"Study beside the primary bedroom"
		]
	},
	B: {
		name: "East Wing residence",
		beds: 3,
		baths: 3,
		w: 16,
		d: 24,
		rooms: ["b-living", "b-bedroom"],
		plans: [["Floor plan", [
			[
				"Drawing room",
				0,
				0,
				10,
				8.6
			],
			[
				"Dining room",
				10,
				0,
				6,
				8.6
			],
			[
				"Gallery",
				0,
				8.6,
				4,
				5
			],
			[
				"Family room",
				4,
				8.6,
				6,
				5
			],
			[
				"Kitchen",
				10,
				8.6,
				6,
				5
			],
			[
				"Hall",
				0,
				13.6,
				16,
				1.6
			],
			[
				"Bedroom 2",
				0,
				15.2,
				5,
				5.2
			],
			[
				"Bedroom 3",
				5,
				15.2,
				5,
				5.2
			],
			[
				"Primary bedroom",
				10,
				15.2,
				6,
				5.2
			],
			[
				"Bath 2",
				0,
				20.4,
				5,
				3.6
			],
			[
				"Bath 3",
				5,
				20.4,
				5,
				3.6
			],
			[
				"Primary bath",
				10,
				20.4,
				6,
				3.6
			]
		]]],
		intro: "A full floor of the wider east wing, made for evenings. Emerald marble, smoked oak and brass catch the last of the sun over the course.",
		points: [
			"One home per floor in the wing",
			"Drawing room with bar and space for a grand piano",
			"Separate dining room and family room",
			"Every bedroom has its own bath"
		]
	},
	DA: {
		name: "West Wing duplex",
		beds: 4,
		baths: 4,
		w: 10,
		d: 23,
		rooms: ["d-living", "d-library"],
		intro: "Two floors joined by a sweeping limestone stair, opening onto the planted garden terrace you can see from the ground.",
		points: [
			"Double-height great room",
			"Private garden terrace with olive trees",
			"Library mezzanine",
			"Four bedrooms upstairs and down"
		],
		plans: [["Lower floor", [
			[
				"Great room",
				0,
				0,
				10,
				9
			],
			[
				"Stair",
				0,
				9,
				3,
				4
			],
			[
				"Kitchen and dining",
				3,
				9,
				7,
				5
			],
			[
				"Entry",
				0,
				13,
				3,
				4
			],
			[
				"Hall",
				3,
				14,
				7,
				1.6
			],
			[
				"Guest bedroom",
				3,
				15.6,
				7,
				4
			],
			[
				"Powder",
				0,
				17,
				3,
				2.6
			],
			[
				"Guest bath",
				3,
				19.6,
				4,
				3.4
			],
			[
				"Store",
				7,
				19.6,
				3,
				3.4
			],
			[
				"Utility",
				0,
				19.6,
				3,
				3.4
			]
		]], ["Upper floor", [
			[
				"Open to below",
				0,
				0,
				10,
				5.5
			],
			[
				"Library mezzanine",
				0,
				5.5,
				10,
				3.5
			],
			[
				"Stair",
				0,
				9,
				3,
				4
			],
			[
				"Bedroom 2",
				3,
				9,
				7,
				4
			],
			[
				"Hall",
				0,
				13,
				10,
				1.6
			],
			[
				"Bedroom 3",
				0,
				14.6,
				4.6,
				4.4
			],
			[
				"Bath",
				0,
				19,
				4.6,
				4
			],
			[
				"Primary bedroom",
				4.6,
				14.6,
				5.4,
				5
			],
			[
				"Primary bath",
				4.6,
				19.6,
				5.4,
				3.4
			]
		]]]
	},
	DB: {
		name: "East Wing duplex",
		beds: 5,
		baths: 5,
		w: 16,
		d: 24,
		rooms: ["d-living", "d-library"],
		intro: "The largest home in the tower, set behind the glowing double-height hall in the middle of the east wing.",
		points: [
			"Double-height great room behind the bronze columns",
			"Sweeping limestone stair",
			"Library mezzanine",
			"Five bedrooms, each with a bath"
		],
		plans: [["Lower floor", [
			[
				"Great room",
				0,
				0,
				16,
				9.5
			],
			[
				"Stair",
				0,
				9.5,
				4,
				4.5
			],
			[
				"Dining",
				4,
				9.5,
				6,
				4.5
			],
			[
				"Kitchen",
				10,
				9.5,
				6,
				6
			],
			[
				"Entry gallery",
				0,
				14,
				10,
				3
			],
			[
				"Guest suite",
				0,
				17,
				6,
				7
			],
			[
				"Guest bath",
				6,
				17,
				4,
				3.5
			],
			[
				"Powder",
				6,
				20.5,
				4,
				3.5
			],
			[
				"Family room",
				10,
				15.5,
				6,
				8.5
			]
		]], ["Upper floor", [
			[
				"Open to below",
				0,
				0,
				16,
				6
			],
			[
				"Library mezzanine",
				0,
				6,
				16,
				3.5
			],
			[
				"Stair",
				0,
				9.5,
				4,
				4.5
			],
			[
				"Bedroom 2",
				4,
				9.5,
				6,
				4.5
			],
			[
				"Bedroom 3",
				10,
				9.5,
				6,
				4.5
			],
			[
				"Hall",
				0,
				14,
				16,
				1.6
			],
			[
				"Bedroom 4",
				0,
				15.6,
				5,
				5
			],
			[
				"Baths",
				0,
				20.6,
				9,
				3.4
			],
			[
				"Dressing",
				5,
				15.6,
				4,
				5
			],
			[
				"Primary bedroom",
				9,
				15.6,
				7,
				5
			],
			[
				"Primary bath",
				9,
				20.6,
				7,
				3.4
			]
		]]]
	},
	C: {
		name: "Penthouse",
		beds: 3,
		baths: 3,
		w: 10,
		d: 23,
		rooms: ["p-salon", "p-terrace"],
		intro: "The top two floors beneath the bronze crown. A salon lit by ring chandeliers, a private pool terrace, and the whole skyline after dark.",
		points: [
			"Top two floors of the west wing",
			"Double-height curved glass",
			"Private pool terrace",
			"Dining for twelve"
		],
		plans: [["Lower floor", [
			[
				"Salon",
				0,
				0,
				10,
				9
			],
			[
				"Dining",
				0,
				9,
				6,
				5
			],
			[
				"Stair",
				6,
				9,
				4,
				5
			],
			[
				"Gallery",
				0,
				14,
				10,
				2.6
			],
			[
				"Kitchen",
				0,
				16.6,
				5.6,
				6.4
			],
			[
				"Guest suite",
				5.6,
				16.6,
				4.4,
				4
			],
			[
				"Bath",
				5.6,
				20.6,
				4.4,
				2.4
			]
		]], ["Upper floor", [
			[
				"Open to below",
				0,
				0,
				10,
				5
			],
			[
				"Sky terrace and pool",
				0,
				5,
				10,
				5
			],
			[
				"Stair",
				6,
				10,
				4,
				4
			],
			[
				"Primary bedroom",
				0,
				10,
				6,
				6
			],
			[
				"Hall",
				6,
				14,
				4,
				2
			],
			[
				"Primary bath",
				0,
				16,
				5,
				3.5
			],
			[
				"Bedroom 3",
				5,
				16,
				5,
				4
			],
			[
				"Dressing",
				0,
				19.5,
				5,
				3.5
			],
			[
				"Bath 3",
				5,
				20,
				5,
				3
			]
		]]]
	},
	S: {
		name: "The Sky Diwan",
		beds: 1,
		baths: 2,
		w: 16,
		d: 24,
		rooms: [
			"lounge",
			"kitchen",
			"suite"
		],
		intro: "One of one. A single great suite arranged around a sunken fire lounge, with onyx walls that glow like late sun.",
		points: [
			"Sunken lounge around a travertine fire bowl",
			"Backlit onyx in every room",
			"Marble kitchen with an illuminated wine wall",
			"Master suite opening onto its own balcony"
		],
		plans: [["Floor plan", [
			[
				"Lounge",
				5,
				0,
				11,
				10
			],
			[
				"Dining",
				0,
				0,
				5,
				8
			],
			[
				"Kitchen",
				0,
				8,
				7.5,
				7
			],
			[
				"Entry",
				7.5,
				10,
				4,
				5
			],
			[
				"Study",
				11.5,
				10,
				4.5,
				5
			],
			[
				"Guest bath",
				0,
				15,
				3,
				3
			],
			[
				"Hall",
				3,
				15,
				3,
				3
			],
			[
				"Master suite",
				6,
				15,
				10,
				9
			],
			[
				"Master bath",
				0,
				18,
				6,
				6
			]
		]]]
	}
};
var FACTS = {
	VIEW: "GOLF · BURJ",
	PRICE: "ON REQUEST"
};
var UNITS = [
	[
		"5A",
		"The Dune",
		"S"
	],
	["6A", "The Palm"],
	["7A", "The Breeze"],
	["8A", "The Reed"],
	[
		"9A",
		"The Coral",
		"S"
	],
	["10A", "The Gazelle"],
	["11–12A", "The Majlis"],
	[
		"13A",
		"The Falcon",
		"S"
	],
	["14A", "The Amber"],
	["15A", "The Dhow"],
	[
		"16A",
		"The Saffron",
		"S"
	],
	["17A", "The Crescent"],
	["18A", "The Mirage"],
	["19–20A", "The Crown"],
	["5B", "The Courtyard"],
	[
		"6B",
		"The Orchard",
		"S"
	],
	["7–8B", "The Garden"],
	[
		"9B",
		"The Lantern",
		"S"
	],
	["10B", "The Oasis"],
	["11B", "The Sky Diwan"],
	["12B", "The Pearl"],
	[
		"13B",
		"The Compass",
		"S"
	],
	["14B", "The Cedar"],
	["15B", "The Horizon"],
	[
		"16B",
		"The Silk",
		"S"
	],
	["17B", "The Astrolabe"],
	["18B", "The Zenith"],
	[
		"19B",
		"The Meridian",
		"S"
	],
	["20B", "The Observatory"]
].map(([id, name, s]) => {
	const wing = id.at(-1), two = id.includes("–"), type = id === "11B" ? "S" : id === "19–20A" ? "C" : two ? "D" + wing : wing, sold = !!s, floor = parseInt(id);
	return {
		id,
		name,
		wing,
		type,
		floor,
		sold,
		slug: id.toLowerCase().replace("–", "-"),
		beds: TYPES[type].beds,
		line: type === "S" ? "ONE OF ONE" : `${type === "C" ? "PENTHOUSE" : two ? "DUPLEX" : "RESIDENCE"} · ${sold ? "SOLD" : "AVAILABLE"}`,
		height: `${floor * 4 - 1} M`,
		area: `${(wing === "A" ? 230 : 380) * (two ? 2 : 1)} M²`,
		button: type === "S" ? "ENTER THE SKY DIWAN" : sold ? `LOOK INSIDE ${id}` : `ENTER LEVEL ${id}`
	};
});
/** 11B has filmed camera moves between its rooms; every other home uses the zoom built into the page. */
var FILMED = { "11B": {
	in: "fly-in",
	between: ["lounge-kitchen", "kitchen-suite"],
	out: "fly-out"
} };
/** Which way the camera goes to reach a room: right unless listed. */
var ARROWS = {
	suite: "left",
	"d-library": "up"
};
/** Floor outlines on the tower image, in a 1600 × 900 space. Add #calibrate to the address to adjust them. */
var HOTSPOTS = hotspots_default;
var NAV = [
	["residences", "Residences"],
	["amenities", "Amenities"],
	["location", "Location"],
	["gallery", "Gallery"],
	["contact", "Contact"]
];
var AMENITIES = [
	{
		image: M + "pool.webp",
		title: "The long pool",
		text: "A dark-tiled pool on the podium roof, level with the treetops and facing west for the sunset.",
		alt: "Long infinity pool on the podium roof at sunset"
	},
	{
		image: M + "lobby.webp",
		title: "The arrival hall",
		text: "Cars turn around the fountain and guests step into a double-height hall of bronze and pale stone.",
		alt: "Double-height lobby with bronze columns and a stone desk"
	},
	{
		image: M + "hammam.webp",
		title: "The hammam",
		text: "Warm marble, low light and still water. Steam, plunge pool and two treatment rooms.",
		alt: "Marble hammam with a round plunge pool and pierced dome light"
	},
	{
		image: M + "majlis.webp",
		title: "The garden majlis",
		text: "Long sofas under the olive trees on the roof garden, for mint tea in the cool months.",
		alt: "Outdoor lounge under olive trees on a roof garden at dusk"
	}
];
// src/depth.ts
var VERT = `#version 300 es
in vec2 p; out vec2 v; void main(){ v = p; gl_Position = vec4(p, 0., 1.); }`;
var FRAG = `#version 300 es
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
var DepthView = class {
	cv;
	maxWidth;
	angle = 0;
	limit = .3;
	/** above 1 shows more of the photo than at rest */ zoom = 1;
	/** camera offset: right, up, forward */ cam = [
		0,
		0,
		0
	];
	gl;
	c2 = null;
	flat = /* @__PURE__ */ new Map();
	u = {};
	shots = /* @__PURE__ */ new Map();
	T = 1;
	Th = .43;
	crop = 1;
	half = [.6, .36];
	off = [0, 0];
	constructor(cv, maxWidth = 3e3) {
		this.cv = cv;
		this.maxWidth = maxWidth;
		this.gl = cv.getContext("webgl2", {
			antialias: false,
			alpha: false
		});
		if (!this.gl) {
			this.c2 = cv.getContext("2d");
			return;
		}
		this.setup();
		cv.addEventListener("webglcontextlost", (e) => e.preventDefault());
	}
	setup() {
		const gl = this.gl;
		const sh = (type, src) => {
			const x = gl.createShader(type);
			gl.shaderSource(x, src);
			gl.compileShader(x);
			return x;
		};
		const pr = gl.createProgram();
		gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT));
		gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
		gl.linkProgram(pr);
		gl.useProgram(pr);
		gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
		gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
			-1,
			-1,
			3,
			-1,
			-1,
			3
		]), gl.STATIC_DRAW);
		const loc = gl.getAttribLocation(pr, "p");
		gl.enableVertexAttribArray(loc);
		gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
		for (const n of [
			"photo",
			"depth",
			"half_",
			"off",
			"size",
			"s",
			"k",
			"cam"
		]) this.u[n] = gl.getUniformLocation(pr, n);
		gl.uniform1i(this.u.photo, 0);
		gl.uniform1i(this.u.depth, 1);
	}
	texture(img, mip) {
		const gl = this.gl, t = gl.createTexture();
		gl.activeTexture(gl.TEXTURE2);
		gl.bindTexture(gl.TEXTURE_2D, t);
		mip ? gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img) : gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, img);
		if (mip) gl.generateMipmap(gl.TEXTURE_2D);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
		return t;
	}
	/** fov: the photo's full width in degrees. crop: the share of its height shown at rest. */
	add(id, photo, depth, fov, crop) {
		const aspect = photo.naturalWidth / photo.naturalHeight, T = Math.tan(fov * Math.PI / 360);
		if (!this.gl) {
			this.flat.set(id, photo);
			this.shots.set(id, {
				photo: 0,
				depth: 0,
				aspect,
				T,
				crop
			});
			return;
		}
		if (!this.shots.has(id)) this.shots.set(id, {
			photo: this.texture(photo, true),
			depth: this.texture(depth, false),
			aspect,
			T,
			crop
		});
	}
	/** Frees the memory of a picture that is no longer needed. */
	drop(id) {
		const s = this.shots.get(id);
		if (!s || id === this.cur) return false;
		this.gl?.deleteTexture(s.photo);
		this.gl?.deleteTexture(s.depth);
		this.shots.delete(id);
		this.flat.delete(id);
		return true;
	}
	cur = "";
	use(id) {
		const s = this.shots.get(id);
		if (!s) return;
		this.cur = id;
		this.T = s.T;
		this.Th = s.T / s.aspect;
		this.crop = s.crop;
		this.angle = 0;
		this.zoom = 1;
		this.cam = [
			0,
			0,
			0
		];
		const gl = this.gl;
		if (!gl) return;
		gl.activeTexture(gl.TEXTURE0);
		gl.bindTexture(gl.TEXTURE_2D, s.photo);
		gl.activeTexture(gl.TEXTURE1);
		gl.bindTexture(gl.TEXTURE_2D, s.depth);
	}
	/** frame: where the full 16:9 picture sits inside this canvas, in CSS pixels */
	resize(vw, vh, frame) {
		const dpr = Math.min(devicePixelRatio || 1, 2, this.maxWidth / vw), W = Math.round(vw * dpr), H = Math.round(vh * dpr);
		if (this.cv.width !== W || this.cv.height !== H) {
			this.cv.width = W;
			this.cv.height = H;
		}
		this.gl?.viewport(0, 0, W, H);
		const vt = this.crop * this.Th;
		this.half = [vt * 16 / 9 * vw / frame.w, vt * vh / frame.h];
		this.off = [(vw / 2 - (frame.x + frame.w / 2)) / (vw / 2), -(vh / 2 - (frame.y + frame.h / 2)) / (vh / 2)];
		const X = this.half[0] * (1 + Math.abs(this.off[0])), Y = this.half[1] * (1 + Math.abs(this.off[1]));
		let a = Math.atan(this.T) - Math.atan(X);
		while (a > 0 && Y / (Math.cos(a) - X * Math.sin(a)) > this.Th) a -= .004;
		this.limit = Math.max(.02, a - .006);
	}
	/** width of the visible view in radians, so a drag moves the scene with the pointer */
	get span() {
		return 2 * Math.atan(this.half[0]);
	}
	draw() {
		const gl = this.gl, half = [this.half[0] * this.zoom, this.half[1] * this.zoom];
		if (gl) {
			const u = this.u;
			gl.uniform2f(u.half_, ...half);
			gl.uniform2f(u.off, ...this.off);
			gl.uniform2f(u.size, this.T, this.Th);
			gl.uniform1f(u.s, Math.sin(this.angle));
			gl.uniform1f(u.k, Math.cos(this.angle));
			gl.uniform3f(u.cam, ...this.cam);
			gl.drawArrays(gl.TRIANGLES, 0, 3);
			return;
		}
		const im = this.flat.get(this.cur), c = this.c2;
		if (!im || !c) return;
		const w = half[0] / this.T * im.width, h = half[1] / this.Th * im.height, x = (im.width - w) / 2 * (1 + this.angle / this.limit);
		c.drawImage(im, x, (im.height - h) / 2 - this.off[1] * h / 2, w, h, 0, 0, this.cv.width, this.cv.height);
	}
};
// src/pages.ts
var bySlug = (s) => UNITS.find((u) => u.slug === s);
var wingName = {
	A: "West Wing",
	B: "East Wing"
};
var tidy = (s) => s.replace(" · ", ", ").toLowerCase().replace(/^./, (c) => c.toUpperCase());
var d = (id) => "M" + HOTSPOTS[id].map((p) => p.join(" ")).join("L") + "Z";
var area = (u) => u.area.replace(" M²", " m²");
var high = (u) => u.height.replace(" M", " m");
/** The tower photo, cropped, with every floor a link. */
var stack = (on = "") => `<svg class="stack" viewBox="712 82 272 510" role="group" aria-label="Pick a floor on the tower"><image href="${HERO.image}" width="1600" height="900" preserveAspectRatio="none"/>${UNITS.map((u) => `<a href="#residence-${u.slug}" data-u="${u.slug}" class="${u.sold ? "sold" : ""}${u.id === on ? " on" : ""}" aria-label="${u.id}, ${u.name}${u.sold ? ", sold" : ""}"><path d="${d(u.id)}"/></a>`).join("")}</svg>`;
/** Draws a floor plan from a list of rooms in metres. */
function plan(w, dp, rooms, title) {
	const k = 20, fs = w > 12 ? 9.4 : 8.6, W = w * k, H = dp * k;
	const label = ([n, x, y, rw, rh]) => {
		const cx = (x + rw / 2) * k, cy = (y + rh / 2) * k, wide = (s) => s.length * fs * .53, turn = rw * k < wide(n) && rh > rw * 2.2, words = n.split(" ");
		let lines = [n];
		if (!turn && wide(n) > rw * k - 8 && words.length > 1) {
			const m = Math.ceil(words.length / 2);
			lines = [words.slice(0, m).join(" "), words.slice(m).join(" ")];
		}
		const size = `${Math.round(rw * rh)} m²`, all = rh * k > lines.length * 12 + 16 && !turn ? [...lines, size] : lines, y0 = cy - (all.length - 1) * fs * .62;
		return `<text ${turn ? `transform="rotate(-90 ${cx} ${cy})"` : ""}>${all.map((t, i) => `<tspan x="${cx}" y="${(y0 + i * fs * 1.24).toFixed(1)}"${t === size && i ? " class=\"m\"" : ""}>${t}</tspan>`).join("")}</text>`;
	};
	return `<figure class="plan"><svg viewBox="-8 -14 ${W + 16} ${H + 42}" style="font-size:${fs}px" role="img" aria-label="${title}: ${rooms.map((r) => r[0]).join(", ")}">${rooms.map((r) => `<rect x="${r[1] * k}" y="${r[2] * k}" width="${r[3] * k}" height="${r[4] * k}" class="${/bath|powder|store|utility|dressing/i.test(r[0]) ? "wet" : /open|terrace|stair/i.test(r[0]) ? "air" : ""}"/>`).join("")}<rect x="0" y="0" width="${W}" height="${H}" class="wall"/><path d="M14 0H${W - 14}" class="glass"/><path d="M0 ${H + 14}h100M0 ${H + 10}v8M100 ${H + 10}v8" class="scale"/><text class="s"><tspan x="108" y="${H + 14}">5 metres</tspan></text>${rooms.map(label).join("")}</svg><figcaption>${title}</figcaption></figure>`;
}
var foot = () => `<footer><a class="mark" href="#">${BRAND}</a><nav aria-label="Footer">${NAV.map(([h, t]) => `<a href="#${h}">${t}</a>`).join("")}</nav><p>${DISCLAIMER} Every home, name, plan and picture here is invented.</p></footer>`;
var row = (u) => `<a class="home${u.sold ? " sold" : ""}" href="#residence-${u.slug}" data-u="${u.slug}" data-f="${u.wing} ${u.sold ? "sold" : "open"} ${u.type.length > 1 || u.type === "C" ? "two" : ""}"><b>${u.id}</b><span class="n"><em>${u.name}</em><small>${TYPES[u.type].name === u.name ? "One of one" : TYPES[u.type].name.replace(" residence", "")}</small></span><span class="q">${area(u)}</span><span class="q">${u.beds} bed${u.beds > 1 ? "s" : ""}</span><span class="st">${u.sold ? "Sold" : "Available"}</span></a>`;
var pages = {
	residences: () => ({
		title: "Residences",
		html: `
    <section class="split list"><div class="side">${stack()}</div><div>
      <h1>29 homes, one to a floor</h1><p class="lead">The tower is two slim wings side by side, and every home has a whole floor of its wing. Pick one on the tower or in the list.</p>
      <div class="chips" role="group" aria-label="Filter homes">${[
			["", "All"],
			["open", "Available"],
			["A", "West Wing"],
			["B", "East Wing"],
			["two", "Duplex and penthouse"]
		].map(([f, t], i) => `<button type="button" data-f="${f}" aria-pressed="${!i}">${t}</button>`).join("")}</div>
      <div class="homes">${[...UNITS].sort((a, b) => b.floor - a.floor || a.wing.localeCompare(b.wing)).map(row).join("")}</div>
    </div></section>`
	}),
	amenities: () => ({
		title: "Amenities",
		html: `
    <section class="intro"><h1>Below the homes, a garden, a pool and a place to be quiet</h1><p class="lead">The two low buildings at the foot of the tower are shared by everyone who lives here.</p></section>
    ${AMENITIES.map((a, i) => `<section class="band${i % 2 ? " flip" : ""}"><img src="${a.image}" alt="${a.alt}" loading="${i ? "lazy" : "eager"}"><div><h2>${a.title}</h2><p>${a.text}</p></div></section>`).join("")}
    <section class="cta"><h2>See it from the inside</h2><a class="btn" href="#tour-11b">Walk through the Sky Diwan</a><a class="btn line" href="#residences">Browse the homes</a></section>`
	}),
	location: () => ({
		title: "Location",
		html: `
    <section class="cover"><img class="bg" src="${HERO.image}" alt=""><div><h1>Fairways in front, the skyline behind</h1><p class="lead">The tower stands alone beside a golf course, so nothing comes between the windows and the view.</p></div></section>
    <section class="split map"><div>${map()}<p class="fine">Illustration only. Not to scale and not a real site.</p></div><div>
      <h2>What each side sees</h2><dl class="facts tall"><div><dt>North</dt><dd>The course, the lakes and the Burj Khalifa beyond</dd></div><div><dt>East</dt><dd>Sunrise over the fairways, seen from the balcony of the Sky Diwan</dd></div><div><dt>South</dt><dd>The fountain court, the avenue and the palms</dd></div><div><dt>West</dt><dd>Sunset, best from the long pool</dd></div></dl>
      <a class="btn" href="#">Look around the tower</a></div></section>`
	}),
	gallery: () => ({
		title: "Gallery",
		html: `
    <section class="intro"><h1>Gallery</h1><p class="lead">Open any picture to see it full size.</p></section>
    <section class="grid">${shots().map((s, i, all) => `<button type="button" class="${i % 5 === 0 || i === all.length - 1 ? "big" : ""}${/tower/.test(s.title) ? " high" : ""}" data-i="${i}"><img src="${s.src}" alt="${s.alt}" loading="${i < 3 ? "eager" : "lazy"}"><span>${s.title}</span></button>`).join("")}</section>`
	}),
	contact: () => contact()
};
function contact(u) {
	return {
		title: "Contact",
		html: `
    <section class="cover form"><img class="bg" src="${HERO.night}" alt=""><div><h1>Arrange a viewing</h1><p class="lead">Tell us which floor caught your eye.</p></div>
      <form novalidate><label>Your name<input id="f-name" name="name" autocomplete="name" required></label><label>Email<input id="f-email" name="email" type="email" autocomplete="email" required></label>
      <label>Home<select id="f-home" name="home"><option value="">Not sure yet</option>${UNITS.filter((x) => !x.sold).map((x) => `<option${x === u ? " selected" : ""}>${x.id}, ${x.name}</option>`).join("")}</select></label>
      <label>Message<textarea id="f-msg" name="message" rows="4"></textarea></label><p class="err" role="alert"></p><button class="btn" type="submit">Send request</button><p class="fine">This is a demo. Nothing you type is sent or saved.</p></form></section>`
	};
}
function residence(u) {
	const t = TYPES[u.type], rooms = t.rooms.map((r) => ROOMS[r]), wing = UNITS.filter((x) => x.wing === u.wing), i = wing.indexOf(u), up = wing[i + 1], down = wing[i - 1];
	return {
		title: `${u.id} ${u.name}`,
		html: `
    <section class="cover home-top"><img class="bg" src="${rooms[0].image}" alt=""><div><p class="crumb"><a href="#residences">Residences</a> / ${wingName[u.wing]}</p><h1><b>${u.id}</b> <em>${u.name}</em></h1><p class="lead">${t.intro}</p><p class="acts"><a class="btn" href="#tour-${u.slug}">Walk through in 3D</a>${u.sold ? "<span class=\"tag sold\">Sold</span>" : `<a class="btn line" href="#contact-${u.slug}">Arrange a viewing</a>`}</p></div></section>
    <section class="strip"><dl class="facts">${[
			["Status", u.sold ? "Sold" : "Available"],
			["Area", area(u)],
			["Bedrooms", u.beds],
			["Bathrooms", t.baths],
			["Height", high(u)],
			...u.sold ? [] : [["Price", tidy(FACTS.PRICE)]]
		].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl></section>
    <section class="split about"><div><h2>${t.name === u.name ? "One of one" : t.name}</h2><ul class="points">${t.points.map((p) => `<li>${p}</li>`).join("")}</ul><p class="fine">${"SC".includes(u.type) ? "" : "Pictures show the typical interior for this kind of home. "}The plan is indicative.</p></div><div class="plans${t.w > 12 ? " big" : ""}">${t.plans.map(([n, r]) => plan(t.w, t.d, r, n)).join("")}</div></section>
    <section class="rooms">${rooms.map((r, n) => `<a href="#tour-${u.slug}${n ? `-${n + 1}` : ""}"><img src="${r.image}" alt="${r.alt}" loading="lazy"><span>${r.label}</span></a>`).join("")}</section>
    <section class="split where"><div class="side">${stack(u.id)}</div><div><h2>Where it sits</h2><p>${u.name} is on floor${u.id.includes("–") ? "s" : ""} ${u.id.replace(/[AB]/, "").replace("–", " and ")} of the ${wingName[u.wing]}, about ${high(u)} above the ground.</p>
      <nav class="near" aria-label="Neighbouring floors">${up ? `<a href="#residence-${up.slug}"><small>One floor up</small><b>${up.id}</b> <em>${up.name}</em></a>` : ""}${down ? `<a href="#residence-${down.slug}"><small>One floor down</small><b>${down.id}</b> <em>${down.name}</em></a>` : ""}</nav></div></section>`
	};
}
var shots = () => [
	{
		src: HERO.image,
		title: "The tower at dawn",
		alt: "The tower above the golf course at golden hour"
	},
	...Object.values(ROOMS).map((r) => ({
		src: r.image,
		title: {
			"a-bedroom": "West Wing bedroom",
			"b-bedroom": "East Wing bedroom"
		}[r.id] ?? r.label,
		alt: r.alt
	})),
	...AMENITIES.map((a) => ({
		src: a.image,
		title: a.title,
		alt: a.alt
	})),
	{
		src: HERO.night,
		title: "The tower at night",
		alt: "The tower lit from within at night"
	}
];
function map() {
	return `<svg class="mapart" viewBox="0 0 620 560" role="img" aria-label="Illustrated map: the tower stands south of a golf course, with an avenue along its south side"><rect width="620" height="560" fill="#6e7a52"/>
    <path d="M-10 90C120 10 200 160 320 110S560 30 640 110V-10H-10Z" fill="#83905f"/><path d="M60 300C40 210 150 190 190 250S330 330 300 380 90 400 60 300Z" fill="#94a36c"/><path d="M360 260C350 170 470 150 520 200S600 330 520 350 370 340 360 260Z" fill="#94a36c"/>
    <path d="M210 180c60-34 130-8 140 26s-60 48-110 34-70-40-30-60Z" fill="#9fc0c6"/><path d="M455 95c40-14 90 4 88 26s-60 26-92 12-26-30 4-38Z" fill="#9fc0c6"/>
    ${[
		[130, 290],
		[255, 345],
		[430, 245],
		[500, 300],
		[90, 120],
		[330, 60]
	].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="17" ry="9" fill="#e3d3ae"/>`).join("")}${[
		[170, 275],
		[470, 215],
		[560, 75]
	].map(([x, y]) => `<path d="M${x} ${y}v-20l13 5-13 5" fill="#c96f52" stroke="#2a1f16" stroke-width="1.6"/>`).join("")}
    ${[
		[70, 70],
		[120, 250],
		[210, 60],
		[330, 95],
		[470, 60],
		[540, 150],
		[560, 260],
		[90, 330],
		[250, 300],
		[420, 320],
		[500, 345],
		[160, 170],
		[395, 200],
		[40, 190],
		[585, 60]
	].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#4f5e3c"/><circle cx="${x + 8}" cy="${y + 6}" r="7" fill="#5c6b45"/>`).join("")}
    <path d="M-10 505H630" stroke="#cbbfa6" stroke-width="44"/><path d="M-10 505H630" stroke="#77716a" stroke-width="30"/><path d="M-10 505H630" stroke="#f3e6c9" stroke-width="1.5" stroke-dasharray="12 12"/><path d="M255 488C255 450 275 440 310 440s55 10 55 48" fill="none" stroke="#77716a" stroke-width="14"/>
    <circle cx="310" cy="452" r="13" fill="#cbbfa6"/><circle cx="310" cy="452" r="8" fill="#9fc0c6"/><rect x="190" y="396" width="92" height="36" rx="12" fill="#a57c50"/><rect x="338" y="398" width="104" height="32" rx="12" fill="#a57c50"/><rect x="282" y="386" width="22" height="44" rx="6" fill="#fcebc8"/><rect x="304" y="392" width="7" height="34" fill="#7a5430"/><rect x="311" y="384" width="34" height="46" rx="7" fill="#fcebc8"/>
    <g font-family="Hanken Grotesk Variable,sans-serif" font-size="16" font-weight="600" fill="#15100a"><g fill="#fff6e0"><text x="316" y="370" text-anchor="middle" font-size="18">${BRAND}</text><text x="265" y="212" text-anchor="middle" fill="#25383c">Lake</text><text x="78" y="205">Golf course</text><rect x="24" y="493" width="74" height="24" fill="#77716a"/><text x="34" y="511">Avenue</text></g><text x="236" y="419" text-anchor="middle">Pool</text><text x="390" y="419" text-anchor="middle">Garden</text></g>
    <g transform="translate(572 440)"><circle r="21" fill="#17110b"/><path d="M0-14 5 0H-5Z" fill="#fcebc8"/><path d="M0 14 5 0H-5Z" fill="#8a7a63"/></g><text x="572" y="412" text-anchor="middle" font-family="Hanken Grotesk Variable,sans-serif" font-size="14" font-weight="700" fill="#fff6e0">N</text>
    <g transform="translate(310 26)" fill="#17110b"><rect x="-70" y="-13" width="140" height="27" rx="13.5"/><text y="6" text-anchor="middle" font-family="Hanken Grotesk Variable,sans-serif" font-size="14" font-weight="600" fill="#fcebc8">To the skyline</text></g></svg>`;
}
/** Finds the page for an address such as residence-10a. */
function pageFor(h) {
	const pick = (pre) => h.startsWith(pre) ? bySlug(h.slice(pre.length)) : void 0, r = pick("residence-"), c = pick("contact-");
	const p = r ? residence(r) : c ? contact(c) : pages[h]?.();
	return p && {
		...p,
		html: p.html + foot(),
		nav: r ? "residences" : c ? "contact" : h
	};
}
function wire(root, open) {
	root.querySelectorAll("[data-u]").forEach((a) => {
		const same = () => root.querySelectorAll(`[data-u="${a.dataset.u}"]`), set = (on) => same().forEach((x) => x.classList.toggle("hot", on));
		a.addEventListener("pointerenter", () => set(true));
		a.addEventListener("pointerleave", () => set(false));
		a.addEventListener("focus", () => set(true));
		a.addEventListener("blur", () => set(false));
	});
	const chips = root.querySelectorAll(".chips button");
	chips.forEach((b) => b.addEventListener("click", () => {
		chips.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
		const f = b.dataset.f;
		root.querySelectorAll(".homes .home").forEach((h) => {
			h.hidden = !!f && !h.dataset.f.split(" ").includes(f);
		});
	}));
	root.querySelectorAll(".grid button").forEach((b) => b.addEventListener("click", () => open(+b.dataset.i)));
	const form = root.querySelector("form");
	form?.addEventListener("submit", (e) => {
		e.preventDefault();
		const v = (n) => form.elements.namedItem(n), err = form.querySelector(".err");
		const bad = !v("name").value.trim() ? ["Please add your name.", "name"] : !/^\S+@\S+\.\S+$/.test(v("email").value) ? ["Please add an email address we could reply to, like name@example.com.", "email"] : null;
		if (bad) {
			err.textContent = bad[0];
			v(bad[1]).focus();
			return;
		}
		const box = document.createElement("div");
		box.className = "thanks";
		box.tabIndex = -1;
		const h = document.createElement("h2"), p = document.createElement("p");
		h.textContent = `Thank you, ${v("name").value.trim().split(/\s+/)[0]}`;
		p.textContent = "On a live site, your request would now be on its way to the sales team. This is a demo, so nothing was sent.";
		box.append(h, p);
		form.replaceWith(box);
		box.focus();
	});
}
// \0vite/preload-helper.js
var scriptRel = "modulepreload";
var assetsURL = function(dep, importerUrl) {
	return new URL(dep, importerUrl).href;
};
var seen$1 = {};
var failedCssLinks = {};
var isCssPreloadUrl = function isCssPreloadUrl(url) {
	return url.pathname.endsWith(".css");
};
var preloadOnce = function preloadOnce(seen, href, preload) {
	if (href in seen) return seen[href];
	const promise = preload();
	if (!promise) {
		seen[href] = void 0;
		return;
	}
	const preloadPromise = promise.then(() => {
		seen[href] = void 0;
	}, (err) => {
		delete seen[href];
		throw err;
	});
	seen[href] = preloadPromise;
	return preloadPromise;
};
var __vitePreload = function preload(baseModule, deps, importerUrl) {
	let promise = Promise.resolve();
	if (deps && deps.length > 0) {
		let preloadedHrefs;
		const cspNonceMeta = document.querySelector("meta[property=csp-nonce]");
		const cspNonce = cspNonceMeta?.nonce || cspNonceMeta?.getAttribute("nonce");
		function allSettled(promises) {
			return Promise.all(promises.map((p) => Promise.resolve(p).then((value) => ({
				status: "fulfilled",
				value
			}), (reason) => ({
				status: "rejected",
				reason
			}))));
		}
		function importMetaResolve(specifier) {
			if (import.meta.resolve) return new URL(import.meta.resolve(specifier));
			return new URL(
				specifier,
				/** #__KEEP__ */
				import.meta.url
			);
		}
		promise = allSettled(deps.map((depString) => {
			depString = assetsURL(depString, importerUrl);
			const dep = importMetaResolve(depString);
			const isCss = isCssPreloadUrl(dep);
			return preloadOnce(seen$1, dep.href, () => {
				if (preloadedHrefs === void 0) {
					preloadedHrefs = {
						all: /* @__PURE__ */ new Set(),
						styles: /* @__PURE__ */ new Set()
					};
					const links = document.getElementsByTagName("link");
					for (let i = links.length - 1; i >= 0; i--) {
						const link = links[i];
						preloadedHrefs.all.add(link.href);
						if (link.rel === "stylesheet") preloadedHrefs.styles.add(link.href);
					}
				}
				const preloadedHrefSet = isCss ? preloadedHrefs.styles : preloadedHrefs.all;
				const failedCssLink = isCss ? failedCssLinks[dep.href] : void 0;
				if (!failedCssLink && preloadedHrefSet.has(dep.href)) return;
				const link = document.createElement("link");
				link.rel = isCss ? "stylesheet" : scriptRel;
				if (!isCss) link.as = "script";
				link.crossOrigin = "";
				link.href = dep.href;
				if (cspNonce) link.setAttribute("nonce", cspNonce);
				if (failedCssLink) delete failedCssLinks[dep.href];
				if (failedCssLink?.isConnected) failedCssLink.replaceWith(link);
				else document.head.appendChild(link);
				if (isCss) return new Promise((res, rej) => {
					const handleSettle = (e) => {
						link.removeEventListener("load", handleSettle);
						link.removeEventListener("error", handleSettle);
						if (e.type === "error") {
							failedCssLinks[dep.href] = link;
							rej(/* @__PURE__ */ new Error(`Unable to preload CSS for ${dep}`));
						} else res(e);
					};
					link.addEventListener("load", handleSettle);
					link.addEventListener("error", handleSettle);
				});
			});
		}).filter((p) => p !== void 0));
	}
	function handlePreloadError(err) {
		const e = new Event("vite:preloadError", { cancelable: true });
		e.payload = err;
		window.dispatchEvent(e);
		if (!e.defaultPrevented) throw err;
	}
	return promise.then((res) => {
		for (const item of res || []) {
			if (item.status !== "rejected") continue;
			handlePreloadError(item.reason);
		}
		return baseModule().catch(handlePreloadError);
	});
};
// src/main.ts
var $ = (s) => document.querySelector(s);
var body = document.body;
var scene = $("#scene");
var clipBox = $("#clips");
var floors = $("#floors");
var roomEl = $("#room");
var ghost = $("#ghost");
var hero = $("#hero");
var pageEl = $("#page");
var topEl = $("#top");
var card = $("#card");
var enterBtn = $("#enter");
var nextBtn = $("#next");
var dot = $("#dot");
var welcome = $("#welcome");
var towerEl = $("#tower3d");
var modelEl = $("#model");
var spinBtn = $("#spin");
var calm = matchMedia("(prefers-reduced-motion: reduce)");
var wait = (ms) => new Promise((r) => setTimeout(r, ms));
var frame = () => new Promise((r) => requestAnimationFrame(r));
var ease = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
document.querySelectorAll(".brand").forEach((b) => {
	b.innerHTML = `<span class="ar" lang="ar" dir="rtl">${BRAND_AR}</span><i></i><span class="en">${BRAND}</span>`;
});
$("#home-title").textContent = `${BRAND}, interactive tower tour`;
$("#note").textContent = DISCLAIMER;
$("#c-view").textContent = FACTS.VIEW;
$("#c-price").textContent = FACTS.PRICE;
var links = (l) => l.map(([h, t]) => `<a href="#${h}">${t}</a>`).join("");
$("#nav-l").innerHTML = links(NAV.slice(0, 3));
$("#nav-r").innerHTML = links(NAV.slice(3));
$("#sheet").innerHTML = `<a href="#">The tower</a>${links(NAV)}`;
var state = "moving";
var room = null;
var run = 0;
var tour = null;
var stage = $("#stage");
var setState = (s) => {
	state = s;
	body.dataset.state = s;
	body.classList.toggle("inside", s === "room");
	stage.inert = s === "page";
};
var view = new DepthView(roomEl);
var towerView = new DepthView(towerEl);
var towerReady = false;
var model = null;
var focus = { ...FOCUS.tower };
var box = {
	x: 0,
	y: 0,
	w: 1600,
	h: 900
};
function layout() {
	const vw = innerWidth, vh = innerHeight, s = Math.max(vw / 1600, vh / 900), w = 1600 * s, h = 900 * s;
	const x = Math.min(0, Math.max(vw - w, vw / 2 - focus.x * w)), y = (vh - h) * focus.y;
	box = {
		x,
		y,
		w,
		h
	};
	for (const el of [scene, clipBox]) {
		el.style.width = w + "px";
		el.style.height = h + "px";
		el.style.transform = `translate(${x}px,${y}px) scale(1)`;
	}
}
function layoutRoom() {
	const f = FOCUS.room, vw = innerWidth, vh = innerHeight;
	view.resize(vw, vh, {
		x: vw / 2 - f.x * box.w,
		y: (vh - box.h) * f.y,
		w: box.w,
		h: box.h
	});
}
var lowest = Math.max(...Object.values(HOTSPOTS).flat().map((p) => p[1]));
/** Keeps the card clear of the lowest floors, so that every floor can be clicked in any window. */
function placeCard() {
	body.classList.remove("beside", "brief");
	const wide = innerWidth > innerHeight * 1.1, gap = matchMedia("(max-aspect-ratio: 4/5)").matches ? 38 : innerHeight * .045;
	if (innerHeight - gap - card.offsetHeight < box.y + lowest * box.w / 1600 + 8) body.classList.add(wide ? "beside" : "brief");
}
function layoutTower() {
	placeCard();
	body.style.setProperty("--cardh", card.offsetHeight + "px");
	if (towerReady) {
		towerView.resize(box.w, box.h, {
			x: 0,
			y: 0,
			w: box.w,
			h: box.h
		});
		towerView.draw();
	}
	model?.resize(box.w, box.h);
}
addEventListener("resize", () => {
	layout();
	layoutTower();
	if (room) {
		layoutRoom();
		view.draw();
	}
});
var clips = /* @__PURE__ */ new Map();
var images = /* @__PURE__ */ new Map();
function loadClip(id) {
	if (!clips.has(id)) clips.set(id, (async () => {
		const v = document.createElement("video");
		v.muted = true;
		v.playsInline = true;
		v.preload = "auto";
		v.setAttribute("muted", "");
		v.setAttribute("playsinline", "");
		v.disablePictureInPicture = true;
		clipBox.append(v);
		try {
			const r = await fetch(CLIPS[id]);
			if (!r.ok) throw 0;
			v.src = URL.createObjectURL(await r.blob());
		} catch {
			v.src = CLIPS[id];
		}
		return await new Promise((res) => {
			v.oncanplaythrough = () => res(true);
			v.onerror = () => res(false);
			v.load();
			setTimeout(() => res(v.readyState >= 2), 15e3);
		}) ? v : null;
	})());
	return clips.get(id);
}
async function picture(src) {
	const i = new Image();
	i.src = src;
	await i.decode();
	return i;
}
/** Loads a room's photo and depth map, and lets go of the ones used longest ago. */
function loadRoom(r) {
	const had = images.get(r.id);
	if (had) {
		images.delete(r.id);
		images.set(r.id, had);
		return had;
	}
	const job = (async () => {
		try {
			const [photo, depth] = await Promise.all([picture(r.image), picture(r.depth)]);
			view.add(r.id, photo, depth, r.fov, ROOM_CROP);
			return true;
		} catch {
			images.delete(r.id);
			return false;
		}
	})();
	images.set(r.id, job);
	if (images.size > 6) {
		const old = images.keys().next().value;
		if (view.drop(old)) images.delete(old);
	}
	return job;
}
function showRoom(r) {
	room = r;
	view.use(r.id);
	layoutRoom();
	view.draw();
	roomEl.classList.remove("gone", "fade");
	roomEl.classList.add("on");
}
function hideRoom() {
	room = null;
	roomEl.classList.remove("on", "gone", "fade");
}
var lens = null;
function zoomRoom(a, b, ms) {
	view.zoom = a;
	lens = {
		a,
		b,
		t: 0,
		d: ms / 1
	};
	tick();
}
/** Plays a filmed move and lands on the next picture. Resolves false if it was abandoned. */
async function film(id, dest) {
	const me = ++run, from = { ...focus }, to = dest ? FOCUS.room : FOCUS.tower;
	setState("moving");
	body.classList.remove("ui");
	const [v] = await Promise.all([
		calm.matches ? null : loadClip(id),
		settle(),
		dest ? loadRoom(dest) : hero.decode().catch(() => {})
	]);
	if (me !== run) return false;
	if (v) {
		v.currentTime = 0;
		v.playbackRate = 1;
		v.classList.remove("out");
		let shown = false;
		const show = () => {
			if (!shown && me === run) {
				shown = true;
				v.classList.add("on");
			}
		};
		"requestVideoFrameCallback" in v ? v.requestVideoFrameCallback(show) : v.addEventListener("playing", show, { once: true });
		if (await v.play().then(() => true, () => false)) {
			while (!v.ended && me === run) {
				const t = ease(Math.min(1, v.currentTime / v.duration));
				focus.x = from.x + (to.x - from.x) * t;
				focus.y = from.y + (to.y - from.y) * t;
				layout();
				if (id === "fly-in") welcome.classList.toggle("on", v.currentTime / v.duration > .64);
				await frame();
			}
			if (me !== run) {
				v.pause();
				v.classList.remove("on", "out");
				return false;
			}
			Object.assign(focus, to);
			layout();
			dest ? showRoom(dest) : hideRoom();
			await frame();
			await frame();
			v.classList.add("out");
			v.classList.remove("on");
			setTimeout(() => v.classList.remove("out"), 340);
			return true;
		}
	}
	await fadeTo(dest);
	return me === run;
}
/** A plain 400ms crossfade to a room, or to the tower. */
async function fadeTo(dest) {
	const wasRoom = !!room;
	if (dest) {
		if (!await loadRoom(dest)) return;
		showRoom(dest);
		roomEl.classList.add("gone");
		await frame();
		roomEl.classList.add("fade");
		await frame();
		roomEl.classList.remove("gone");
		await wait(420);
		Object.assign(focus, FOCUS.room);
		layout();
	} else {
		Object.assign(focus, FOCUS.tower);
		layout();
		if (wasRoom) {
			roomEl.classList.add("fade");
			await frame();
			roomEl.classList.add("gone");
			await wait(420);
		}
		hideRoom();
	}
}
/** The tower photo moved so that one floor fills the middle of the window. */
function closeUp(u, s = 8.5) {
	const p = HOTSPOTS[u.id], k = box.w / 1600, x = (p[0][0] + p[1][0]) / 2 * k, y = (p[0][1] + p[3][1]) / 2 * k;
	return `translate(${innerWidth / 2 - x * s}px,${innerHeight / 2 - y * s}px) scale(${s})`;
}
var still = () => `translate(${box.x}px,${box.y}px) scale(1)`;
/** Flies at one floor of the tower and through its window. */
async function zoomIn(u, dest) {
	const me = ++run;
	setState("moving");
	body.classList.remove("ui");
	body.classList.add("waiting");
	const [ok] = await Promise.all([loadRoom(dest), settle()]);
	body.classList.remove("waiting");
	if (me !== run) return false;
	if (!ok) return false;
	if (calm.matches) {
		await fadeTo(dest);
		return me === run;
	}
	const fly = scene.animate([{ transform: still() }, { transform: closeUp(u) }], {
		duration: 1500,
		easing: "cubic-bezier(.62,0,.82,.5)",
		fill: "forwards"
	});
	await wait(620);
	if (me !== run) return fly.cancel(), false;
	welcome.classList.add("on");
	await wait(420);
	if (me !== run) return fly.cancel(), false;
	showRoom(dest);
	roomEl.classList.add("gone");
	zoomRoom(1.46, 1, 1700);
	await frame();
	roomEl.classList.add("fade", "long");
	await frame();
	roomEl.classList.remove("gone");
	await wait(1500);
	roomEl.classList.remove("long");
	fly.cancel();
	if (me !== run) return false;
	Object.assign(focus, FOCUS.room);
	layout();
	await wait(200);
	return me === run;
}
/** Walks from one room into the next. */
async function walk(dest) {
	const me = ++run;
	setState("moving");
	body.classList.remove("ui");
	const [ok] = await Promise.all([loadRoom(dest), settle()]);
	if (me !== run) return false;
	if (!ok) return true;
	if (calm.matches) {
		await fadeTo(dest);
		return me === run;
	}
	view.draw();
	ghost.width = roomEl.width;
	ghost.height = roomEl.height;
	ghost.getContext("2d").drawImage(roomEl, 0, 0);
	ghost.classList.add("on");
	ghost.style.transformOrigin = {
		left: "12% 52%",
		right: "88% 52%",
		up: "50% 24%"
	}[ARROWS[dest.id] ?? "right"];
	const go = ghost.animate([
		{
			opacity: 1,
			transform: "none"
		},
		{
			opacity: 1,
			transform: "scale(1.22)",
			offset: .45
		},
		{
			opacity: 0,
			transform: "scale(1.7)"
		}
	], {
		duration: 1150,
		easing: "cubic-bezier(.45,0,.8,.7)",
		fill: "forwards"
	});
	await wait(430);
	if (me === run) {
		showRoom(dest);
		zoomRoom(1.4, 1, 1500);
	}
	await go.finished.catch(() => {});
	ghost.classList.remove("on");
	go.cancel();
	if (me !== run) return false;
	await wait(700);
	return me === run;
}
/** Backs out through the window until the whole tower is in view. */
async function zoomOut(u) {
	const me = ++run;
	setState("moving");
	body.classList.remove("ui");
	await settle();
	if (me !== run) return false;
	if (calm.matches) {
		await fadeTo(null);
		return me === run;
	}
	Object.assign(focus, FOCUS.tower);
	layout();
	const fly = scene.animate([{ transform: closeUp(u) }, { transform: still() }], {
		duration: 1700,
		easing: "cubic-bezier(.16,.5,.3,1)"
	});
	zoomRoom(1, 1.4, 700);
	roomEl.classList.add("fade", "long");
	await frame();
	roomEl.classList.add("gone");
	await wait(620);
	roomEl.classList.remove("long");
	if (me !== run) return fly.cancel(), false;
	hideRoom();
	await fly.finished.catch(() => {});
	return me === run;
}
var cut = () => {
	run++;
	stopTurn();
	lens = null;
	welcome.classList.remove("on");
	body.classList.remove("ui", "waiting");
	nextBtn.tabIndex = -1;
	scene.getAnimations().forEach((a) => a.cancel());
	ghost.getAnimations().forEach((a) => a.cancel());
	ghost.classList.remove("on");
	document.querySelectorAll("#clips video").forEach((v) => {
		v.pause();
		v.classList.remove("on", "out");
	});
};
function setTour(u, i) {
	tour = {
		unit: u,
		rooms: TYPES[u.type].rooms.map((r) => ROOMS[r]),
		i
	};
	$("#w-name").textContent = u.name;
	$("#w-floor").textContent = `Floor ${u.id}`;
	$("#b-id").textContent = u.id;
	$("#b-name").textContent = u.name;
	$("#b-home").setAttribute("href", `#residence-${u.slug}`);
	$("#b-plan").setAttribute("href", `#residence-${u.slug}`);
}
async function startTour(u, i, direct) {
	if (state === "model") await closeModel();
	if (state === "page" && i === 0 && !direct) {
		closePage();
		await wait(520);
	}
	if (state === "room" || state === "moving" && !direct) {
		cut();
		await fadeTo(null);
	}
	if (here !== `tour-${u.slug}${i ? `-${i + 1}` : ""}`) return;
	select(u);
	setTour(u, i);
	const dest = tour.rooms[i], clip = FILMED[u.id];
	let ok;
	if (direct || state === "page") {
		const me = ++run;
		setState("moving");
		await loadRoom(dest);
		if (me !== run) return;
		await fadeTo(dest);
		body.classList.remove("paged");
		ok = me === run;
	} else {
		setState("tower");
		if (dark && clip) await nightfall(false);
		if (here !== `tour-${u.slug}`) return;
		ok = clip ? await film(clip.in, dest) : await zoomIn(u, dest);
	}
	if (ok && room) {
		arrive();
		await wait(650);
		welcome.classList.remove("on");
	} else if (ok || state === "moving" && here.startsWith("tour-" + u.slug)) {
		welcome.classList.remove("on");
		setHash("", false);
		here = "";
		toTower();
	}
}
async function onward() {
	if (state !== "room" || !room || !tour) return;
	const { unit, rooms, i } = tour, me = run, clip = FILMED[unit.id], dest = rooms[i + 1];
	body.classList.remove("ui");
	nextBtn.tabIndex = -1;
	setState("moving");
	stopTurn();
	await centre();
	if (me !== run) return;
	if (!dest) {
		if (!(clip ? await film(clip.out, null) : await zoomOut(unit))) return;
		here = "";
		setHash("", false);
		return toTower();
	}
	if (!(clip ? await film(clip.between[i], dest) : await walk(dest))) return;
	tour.i++;
	here = `tour-${unit.slug}-${i + 2}`;
	setHash(here, false);
	arrive();
}
function toTower() {
	Object.assign(focus, FOCUS.tower);
	layout();
	layoutTower();
	hideRoom();
	tour = null;
	setState("tower");
	document.title = BRAND;
	loadClip("fly-in");
	tick();
}
/** Escape, the close button and the browser's back button */
async function leave() {
	if (state === "tower") return;
	if (state === "model") return void closeModel();
	cut();
	setState("moving");
	const me = run;
	await fadeTo(null);
	if (me === run) toTower();
}
var here = "";
var places = /* @__PURE__ */ new Map();
var setHash = (h, push) => {
	try {
		const u = location.pathname + location.search + (h ? "#" + h : "");
		push ? history.pushState(null, "", u) : history.replaceState(null, "", u);
	} catch {}
};
var tourOf = (h) => {
	const m = /^tour-([\d-]+[ab])(?:-(\d))?$/.exec(h === "sky-diwan" ? "tour-11b" : h), u = m && bySlug(m[1]);
	return u ? {
		u,
		i: Math.min(TYPES[u.type].rooms.length, +(m[2] ?? 1)) - 1
	} : null;
};
function go(h) {
	if (h === here) {
		if (state === "model") closeModel();
		else if (state === "page") pageEl.scrollTo({
			top: 0,
			behavior: calm.matches ? "auto" : "smooth"
		});
		return;
	}
	setHash(h, true);
	route(h);
}
function route(h, back = false, direct = false) {
	const t = tourOf(h), p = t ? null : pageFor(h), real = t ? `tour-${t.u.slug}${t.i ? `-${t.i + 1}` : ""}` : p ? h : "";
	if (real !== h) {
		h = real;
		setHash(h, false);
	}
	if (state === "page") places.set(here, pageEl.scrollTop);
	here = h;
	if (box2.open) box2.close();
	menu(false);
	topEl.querySelectorAll("a").forEach((a) => a.getAttribute("href") === "#" + p?.nav && !a.classList.contains("brand") ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
	if (p) return openPage(p, back ? places.get(h) ?? 0 : 0);
	if (t) {
		document.title = `${t.u.id} ${t.u.name} · ${BRAND}`;
		startTour(t.u, t.i, direct);
		return;
	}
	if (state === "page") closePage();
	else leave();
}
function openPage(p, y) {
	const already = state === "page";
	if (!already) {
		cut();
		if (state === "model") dropModel();
		setState("page");
	}
	document.title = `${p.title} · ${BRAND}`;
	pageEl.innerHTML = p.html;
	pageEl.scrollTop = y;
	topEl.classList.toggle("solid", y > 30);
	wire(pageEl, openBox);
	body.classList.add("paged");
	if (!calm.matches) pageEl.animate([{ opacity: 0 }, { opacity: 1 }], {
		duration: already ? 260 : 420,
		easing: "ease"
	});
	pageEl.focus({ preventScroll: true });
	if (!already) setTimeout(() => {
		if (state === "page") {
			hideRoom();
			Object.assign(focus, FOCUS.tower);
			layout();
			layoutTower();
		}
	}, 450);
}
function closePage() {
	body.classList.remove("paged");
	topEl.classList.remove("solid");
	toTower();
	setTimeout(() => {
		if (state !== "page") pageEl.innerHTML = "";
	}, 450);
}
pageEl.addEventListener("scroll", () => topEl.classList.toggle("solid", pageEl.scrollTop > 30), { passive: true });
document.addEventListener("click", (e) => {
	const a = e.target.closest?.("a[href^=\"#\"]");
	if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
	e.preventDefault();
	go(a.getAttribute("href").slice(1));
});
addEventListener("popstate", () => {
	const h = location.hash.slice(1);
	if (h !== here) route(h, true);
});
var menuBtn = $("#menu");
function menu(on) {
	body.classList.toggle("menu", on);
	menuBtn.setAttribute("aria-expanded", String(on));
	menuBtn.setAttribute("aria-label", on ? "Close menu" : "Open menu");
}
menuBtn.addEventListener("click", () => menu(!body.classList.contains("menu")));
var box2 = $("#lightbox");
var shot = 0;
var all = shots();
function openBox(i) {
	shot = (i + all.length) % all.length;
	const s = all[shot], im = box2.querySelector("img");
	im.src = s.src;
	im.alt = s.alt;
	box2.querySelector("p").textContent = `${s.title}, ${shot + 1} of ${all.length}`;
	if (!box2.open) box2.showModal();
}
box2.addEventListener("click", (e) => {
	const b = e.target.closest("button");
	if (b?.dataset.d) openBox(shot + +b.dataset.d);
	else if (b || e.target.tagName !== "IMG") box2.close();
});
box2.addEventListener("keydown", (e) => {
	const d = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
	if (d) openBox(shot + d);
});
var raw = 0;
var vel = 0;
var auto = 0;
var seen = {
	l: false,
	r: false
};
var ticking = false;
var last = 0;
var dragId = -1;
var dragX = 0;
var tween = null;
var soft = (r) => {
	const a = .8, m = Math.abs(r);
	return m <= a ? r : Math.sign(r) * (a + .19999999999999996 * (1 - Math.exp(-(m - a) / .19999999999999996)));
};
var stopTurn = () => {
	clearTimeout(auto);
	tween = null;
	vel = 0;
};
function glide(to, ms) {
	return new Promise((done) => {
		tween = {
			a: raw,
			b: to,
			t: 0,
			d: Math.max(1, ms),
			done
		};
		vel = 0;
		tick();
	});
}
function tick() {
	if (!ticking) {
		ticking = true;
		last = performance.now();
		requestAnimationFrame(step);
	}
}
var hold = false;
var shownAngle = 0;
var life = 0;
var clock = 0;
var resting = null;
var mouse = {
	x: 0,
	y: 0,
	sx: 0,
	sy: 0
};
/** Brings the camera back to exactly where the photo was taken, so that a clip can take over. */
function settle() {
	return new Promise((done) => {
		if (life < .002) return done();
		resting?.();
		resting = done;
		tick();
	});
}
var slow = 0;
/** On a device that cannot keep up, draws fewer pixels until it can. */
function pace(ms) {
	slow = ms > 34 && ms < 1500 ? slow + 1 : Math.max(0, slow - 2);
	if (slow < 12 || view.maxWidth <= 560) return;
	slow = 0;
	const w = Math.min(view.maxWidth, innerWidth * Math.min(devicePixelRatio || 1, 2)) * .68;
	view.maxWidth = towerView.maxWidth = Math.max(560, w);
	layoutTower();
	if (room) layoutRoom();
}
function step(now) {
	const ms = now - last, dt = Math.min(.1, ms / 1e3);
	last = now;
	clock += dt;
	pace(ms);
	if (lens) {
		lens.t += Math.min(ms, 250);
		const k = Math.min(1, lens.t / lens.d);
		view.zoom = lens.a + (lens.b - lens.a) * (1 - Math.pow(1 - k, 3));
		if (k === 1) lens = null;
	}
	if (tween) {
		tween.t += Math.min(ms, 250);
		const k = Math.min(1, tween.t / tween.d);
		raw = tween.a + (tween.b - tween.a) * ease(k);
		if (k === 1) {
			const d = tween.done;
			tween = null;
			d();
		}
	} else if (dragId < 0 && Math.abs(vel) > .002) {
		raw += vel * dt;
		vel *= Math.exp(-dt * 3.4);
	}
	raw = Math.max(-1.35, Math.min(1.35, raw));
	const goal = soft(raw);
	shownAngle += (goal - shownAngle) * (tween ? 1 : 1 - Math.exp(-dt * 16));
	const on = (state === "tower" || state === "room") && !resting && !hold && !calm.matches;
	life = on ? Math.min(1, life + dt * .8) : Math.max(0, life - dt * 4.5);
	const e = life * life * (3 - 2 * life), f = 1 - Math.exp(-dt * 5);
	mouse.sx += (mouse.x - mouse.sx) * f;
	mouse.sy += (mouse.y - mouse.sy) * f;
	const sway = Math.sin(clock * .5), bob = Math.sin(clock * .37 + 1), push = (.5 - .5 * Math.cos(clock * .42)) * DEPTH.push;
	if (room) {
		view.angle = shownAngle * view.limit;
		view.cam = [
			-Math.sin(view.angle) * DEPTH.roomOrbit + e * (mouse.sx * DEPTH.roomMouse + sway * DEPTH.roomDrift),
			e * (-mouse.sy * DEPTH.roomMouse * .5 + bob * DEPTH.roomDrift * .5),
			e * push
		];
		view.draw();
	} else if (towerReady && state !== "model") {
		towerView.cam = [
			e * (mouse.sx * DEPTH.towerMouse + sway * DEPTH.towerDrift),
			e * (-mouse.sy * DEPTH.towerMouse * .3 + bob * DEPTH.towerDrift * .3),
			e * push
		];
		towerView.draw();
		followTower();
	}
	if (state === "room") {
		if (shownAngle < -.74) seen.l = true;
		if (shownAngle > .74) seen.r = true;
		if (seen.l && seen.r && !body.classList.contains("ui")) reveal();
	}
	if (life < .002 && resting) {
		const d = resting;
		resting = null;
		d();
	}
	if (on || life > 0 || lens || tween || dragId >= 0 || Math.abs(vel) > .002 || Math.abs(goal - shownAngle) > 4e-4) requestAnimationFrame(step);
	else ticking = false;
}
var centre = () => glide(0, Math.abs(raw) < .01 ? 0 : 260 + 420 * Math.min(1, Math.abs(raw)));
function arrive() {
	raw = shownAngle = vel = life = 0;
	seen = {
		l: false,
		r: false
	};
	setState("room");
	const r = room, { rooms, i, unit } = tour, n = rooms[i + 1];
	tick();
	const small = n ? "Continue to" : "Back to the tower", large = n ? n.label : "Step outside";
	nextBtn.querySelector("small").textContent = small;
	nextBtn.querySelector("em").textContent = large;
	nextBtn.setAttribute("aria-label", `${small} ${large}`);
	const [path, nx, ny] = {
		left: [
			"M20 12H4m6-6-6 6 6 6",
			"-3px",
			"0px"
		],
		right: [
			"M4 12h16m-6-6 6 6-6 6",
			"3px",
			"0px"
		],
		up: [
			"M12 20V4m-6 6 6-6 6 6",
			"0px",
			"-3px"
		]
	}[n ? ARROWS[n.id] ?? "right" : "up"];
	nextBtn.querySelector("path").setAttribute("d", path);
	nextBtn.style.setProperty("--nx", nx);
	nextBtn.style.setProperty("--ny", ny);
	$("#where small").textContent = `0${i + 1} — 0${rooms.length}`;
	$("#where em").textContent = r.label;
	const clip = FILMED[unit.id];
	if (clip) loadClip(n ? clip.between[i] : clip.out);
	if (n) loadRoom(n);
	clearTimeout(auto);
	if (calm.matches) auto = window.setTimeout(reveal, 700);
	else lookAround(1500);
}
/** After a pause, turns to whichever side has not been seen yet, then back to the middle. Any input cancels it. */
function lookAround(delay) {
	clearTimeout(auto);
	if (calm.matches || state !== "room" || body.classList.contains("ui")) return;
	auto = window.setTimeout(async () => {
		const me = run, r = room, turn = (to) => state === "room" && me === run ? glide(to, (900 + 1650 * Math.abs(to - raw)) / 1) : Promise.resolve();
		for (const side of [r.first, -r.first]) if (!(side < 0 ? seen.l : seen.r)) await turn(side * 1.05);
		await turn(0);
	}, delay);
}
function reveal() {
	if (state !== "room") return;
	body.classList.add("ui");
	nextBtn.tabIndex = 0;
}
stage.addEventListener("pointerdown", (e) => {
	if (state !== "room" || e.target.closest("button, a")) return;
	stopTurn();
	dragId = e.pointerId;
	dragX = e.clientX;
	stage.setPointerCapture(e.pointerId);
	body.classList.add("dragging");
	lastMove = performance.now();
	tick();
});
var lastMove = 0;
stage.addEventListener("pointermove", (e) => {
	body.classList.toggle("mouse", e.pointerType === "mouse");
	dot.style.transform = `translate(${e.clientX}px,${e.clientY}px)`;
	if (e.pointerType === "mouse") {
		mouse.x = e.clientX / innerWidth * 2 - 1;
		mouse.y = e.clientY / innerHeight * 2 - 1;
	}
	body.classList.toggle("overbtn", !!e.target.closest?.("button, a") && dragId < 0);
	if (e.pointerId !== dragId) return;
	const d = -(e.clientX - dragX) / innerWidth * view.span / view.limit, now = performance.now(), dt = Math.max(1, now - lastMove) / 1e3;
	dragX = e.clientX;
	lastMove = now;
	raw = Math.max(-1.35, Math.min(1.35, raw + d));
	vel = vel * .6 + d / dt * .4;
	tick();
});
var drop = (e) => {
	if (e.pointerId !== dragId) return;
	dragId = -1;
	body.classList.remove("dragging");
	if (performance.now() - lastMove > 90) vel = 0;
	vel = Math.max(-5, Math.min(5, vel));
	tick();
	lookAround(2400);
};
stage.addEventListener("pointerup", drop);
stage.addEventListener("pointercancel", drop);
stage.addEventListener("dragstart", (e) => e.preventDefault());
nextBtn.addEventListener("click", onward);
$("#b-out").addEventListener("click", () => go(""));
var current;
var early = 0;
var NS = "http://www.w3.org/2000/svg";
var band = document.createElementNS(NS, "g");
floors.append(band);
var towerNear = .4;
var el = (n, c) => {
	const e = document.createElementNS(NS, n);
	e.setAttribute("class", c);
	band.append(e);
	return e;
};
/** Moves the floor outlines with the tower as the camera shifts. */
function followTower() {
	const [x, y, z] = towerView.cam, S = 800 / Math.tan(HERO.fov * Math.PI / 360), k = 1 / (1 - towerNear * z);
	band.setAttribute("transform", `translate(800 450) scale(${k.toFixed(5)}) translate(${(-800 - towerNear * x * S).toFixed(2)} ${(-450 + towerNear * y * S).toFixed(2)})`);
}
var poly = (p, r = 0) => {
	if (!r) return "M" + p.map((q) => q.join(" ")).join("L") + "Z";
	return p.map((q, i) => {
		const a = p[(i + 3) % 4], b = p[(i + 1) % 4], to = (m) => {
			const l = Math.hypot(m[0] - q[0], m[1] - q[1]), k = Math.min(r, l / 2) / l;
			return [q[0] + (m[0] - q[0]) * k, q[1] + (m[1] - q[1]) * k].map((n) => n.toFixed(1)).join(" ");
		};
		return `${i ? "L" : "M"}${to(a)}Q${q.join(" ")} ${to(b)}`;
	}).join("") + "Z";
};
var hits = /* @__PURE__ */ new Map();
var leftEdge = Math.min(...Object.values(HOTSPOTS).flat().map((p) => p[0]));
for (const u of UNITS) {
	const h = el("path", "hit");
	h.setAttribute("d", poly(HOTSPOTS[u.id]));
	h.setAttribute("tabindex", "0");
	h.setAttribute("role", "button");
	h.setAttribute("aria-label", `${u.id}, ${u.name}, ${u.sold ? "sold, look inside" : "walk through"}`);
	hits.set(u.id, h);
	const on = () => {
		select(u);
		floors.classList.add("hot");
	};
	h.addEventListener("pointerenter", on);
	h.addEventListener("focus", on);
	h.addEventListener("pointerleave", () => floors.classList.remove("hot"));
	h.addEventListener("blur", () => floors.classList.remove("hot"));
	h.addEventListener("click", (e) => {
		const touch = e.pointerType === "touch";
		select(u);
		if (!touch) act();
	});
	h.addEventListener("keydown", (e) => {
		const k = e.key;
		if (k === "Enter" || k === " ") {
			e.preventDefault();
			act();
		}
		const d = k === "ArrowUp" ? 1 : k === "ArrowDown" ? -1 : 0;
		if (d) {
			e.preventDefault();
			const wing = UNITS.filter((x) => x.wing === u.wing), n = wing[wing.indexOf(u) + d];
			if (n) hits.get(n.id).focus();
		}
	});
}
var lit = el("path", "lit");
var lead = el("line", "lead");
var tag = el("text", "tag");
function select(u) {
	if (u === current) return;
	current = u;
	clearTimeout(early);
	early = window.setTimeout(() => {
		if (state === "tower" || state === "model") loadRoom(ROOMS[TYPES[u.type].rooms[0]]);
	}, 350);
	$("#c-id").textContent = u.id;
	$("#c-name").textContent = u.name;
	$("#c-line").textContent = u.line;
	$("#c-height").textContent = u.height;
	$("#c-area").textContent = u.area;
	enterBtn.textContent = u.button;
	$("#c-more").setAttribute("href", `#residence-${u.slug}`);
	card.classList.toggle("sold", u.sold);
	card.classList.toggle("wide", u.id.length > 4);
	const p = HOTSPOTS[u.id], y = (p[0][1] + p[3][1]) / 2;
	lit.setAttribute("d", poly(p, 5));
	tag.textContent = u.id;
	tag.setAttribute("x", String(leftEdge - 24));
	tag.setAttribute("y", String(y));
	model?.light(u.id);
	lead.setAttribute("x1", String(leftEdge - 18));
	lead.setAttribute("x2", String(leftEdge - 4));
	lead.setAttribute("y1", String(y));
	lead.setAttribute("y2", String(y));
}
/** Every floor opens: straight into that home's walkthrough. */
function act() {
	if (state === "tower" || state === "model") go(`tour-${current.slug}`);
}
enterBtn.addEventListener("click", act);
var dark = false;
var sky = $("#sky");
var duskBtn = $("#dusk");
async function nightfall(on) {
	if (state !== "tower" || !towerReady || on === dark || hold) return;
	duskBtn.disabled = true;
	try {
		const im = on ? await picture(HERO.night) : hero;
		if (on) towerView.add("night", im, await picture(HERO.depth), HERO.fov, 1);
		sky.src = im.src;
		await sky.decode();
	} catch {
		duskBtn.disabled = false;
		return;
	}
	if (state !== "tower") {
		duskBtn.disabled = false;
		return;
	}
	hold = true;
	await settle();
	sky.classList.add("on");
	await wait(calm.matches ? 0 : 950);
	dark = on;
	towerView.use(on ? "night" : "tower");
	layoutTower();
	await frame();
	sky.classList.remove("on");
	hold = false;
	tick();
	duskBtn.setAttribute("aria-pressed", String(on));
	duskBtn.querySelector("span").textContent = on ? "Day" : "Night";
	duskBtn.querySelector("path").setAttribute("d", on ? "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" : "M19.5 14.2A8 8 0 0 1 9.8 4.5a8 8 0 1 0 9.7 9.7z");
	duskBtn.disabled = false;
}
duskBtn.addEventListener("click", () => nightfall(!dark));
var making = null;
function getModel() {
	return making ??= __vitePreload(async () => {
		const { TowerModel } = await import("./model-H4xBKZ6d.js");
		return { TowerModel };
	}, [], import.meta.url).then(async ({ TowerModel }) => {
		const m = new TowerModel(modelEl, $("#mtag"), {
			hover: (id) => {
				const u = UNITS.find((x) => x.id === id);
				if (u) select(u);
				$("#mtag").classList.toggle("on", !!u);
			},
			pick: (id, touch) => {
				select(UNITS.find((x) => x.id === id));
				$("#mtag").classList.add("on");
				if (!touch) act();
			}
		}, calm.matches);
		for (const u of UNITS) m.addFloor(u.id);
		m.light(current.id);
		return m;
	});
}
var spinText = (on) => {
	spinBtn.setAttribute("aria-pressed", String(on));
	spinBtn.querySelector("span").textContent = on ? "Back to photo" : "View in 3D";
	spinBtn.disabled = false;
};
async function openModel() {
	if (state !== "tower") return;
	const me = ++run;
	spinBtn.disabled = true;
	body.classList.add("waiting");
	try {
		model = await getModel();
	} catch {
		making = null;
		spinBtn.disabled = false;
		body.classList.remove("waiting");
		return;
	}
	body.classList.remove("waiting");
	if (me !== run || state !== "tower") {
		spinBtn.disabled = false;
		return;
	}
	await settle();
	if (me !== run) {
		spinBtn.disabled = false;
		return;
	}
	model.resize(box.w, box.h);
	model.open();
	setState("model");
	modelEl.classList.add("on");
	spinText(true);
	spinBtn.disabled = true;
	await wait(calm.matches ? 0 : 650);
	if (state === "model") await model.rise();
	spinBtn.disabled = false;
}
async function closeModel() {
	if (state !== "model" || !model) return;
	spinBtn.disabled = true;
	$("#mtag").classList.remove("on");
	await model.home();
	if (state !== "model") return;
	towerView.cam = [
		0,
		0,
		0
	];
	if (towerReady) towerView.draw();
	followTower();
	modelEl.classList.remove("on");
	await wait(calm.matches ? 0 : 620);
	model.close();
	life = 0;
	if (state === "model") toTower();
	spinText(false);
}
function dropModel() {
	$("#mtag").classList.remove("on");
	modelEl.classList.remove("on");
	model?.close();
	life = 0;
	spinText(false);
}
spinBtn.addEventListener("click", () => state === "model" ? closeModel() : openModel());
addEventListener("keydown", (e) => {
	if (e.key === "Escape" && body.classList.contains("menu")) return menu(false);
	if (state === "model" && model) {
		const d = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
		if (d) {
			e.preventDefault();
			model.turn(d * 1.1);
		}
	}
	if (e.key === "Escape" && (state === "room" || state === "moving")) go("");
	else if (e.key === "Escape" && state === "model") closeModel();
	if (state === "room" && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
		e.preventDefault();
		clearTimeout(auto);
		tween = null;
		vel = Math.max(-3, Math.min(3, vel + (e.key === "ArrowRight" ? .9 : -.9)));
		tick();
		lookAround(2400);
	}
});
layout();
select(UNITS.find((u) => u.id === "7A"));
(async () => {
	const h = location.hash.slice(1);
	if (pageFor(h)) {
		setState("tower");
		route(h);
		await hero.decode().catch(() => {});
		readyTower();
		return;
	}
	await hero.decode().catch(() => {});
	if (h === "calibrate") {
		setState("tower");
		(await __vitePreload(async () => {
			const { calibrate } = await import("./calibrate-BgpHqERn.js");
			return { calibrate };
		}, [], import.meta.url)).calibrate(floors, HOTSPOTS, poly);
		return;
	}
	if (tourOf(h)) {
		route(h, false, true);
		await wait(1500);
		readyTower();
		return;
	}
	toTower();
	readyTower();
})();
/** Swaps the flat tower photo for the 3D one once its depth map is in. */
async function readyTower() {
	try {
		const d = await picture(HERO.depth);
		towerView.add("tower", hero, d, HERO.fov, 1);
		towerView.use("tower");
		const c = document.createElement("canvas"), W = c.width = 160, H = c.height = 90, x = c.getContext("2d", { willReadFrequently: true });
		x.drawImage(d, 0, 0, W, H);
		const p = x.getImageData(85, 20, 9, 22).data;
		let s = 0;
		for (let i = 0; i < p.length; i += 4) s += p[i];
		towerNear = s / (p.length / 4) / 255;
		towerReady = true;
		duskBtn.disabled = false;
		if (state === "tower") life = 0;
		layoutTower();
		towerEl.classList.add("on");
		tick();
	} catch {}
}

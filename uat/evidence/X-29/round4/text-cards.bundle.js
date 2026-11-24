// \0rolldown/runtime.js
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __esmMin = (fn, res, err) => () => {
	if (err) throw err[0];
	try {
		return fn && (res = fn(fn = 0)), res;
	} catch (e) {
		throw err = [e], e;
	}
};
var __commonJSMin = (cb, mod) => () => (mod || (cb((mod = { exports: {} }).exports, mod, mod.exports), cb = null), mod.exports);
var __exportAll = (all, no_symbols) => {
	let target = {};
	for (var name in all) __defProp(target, name, {
		get: all[name],
		enumerable: true
	});
	if (!no_symbols) __defProp(target, Symbol.toStringTag, { value: "Module" });
	return target;
};
var __copyProps = (to, from, except, desc) => {
	if (from && typeof from === "object" || typeof from === "function") for (var keys = __getOwnPropNames(from), i = 0, n = keys.length, key; i < n; i++) {
		key = keys[i];
		if (!__hasOwnProp.call(to, key) && key !== except) __defProp(to, key, {
			get: ((k) => from[k]).bind(null, key),
			enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable
		});
	}
	return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", {
	value: mod,
	enumerable: true
}) : target, mod));
// packages/ui/src/tv-text.ts
/** NFR-A11Y / D-489: preserve full letter height and at least 80% width. */
var TV_TEXT_MIN_WIDTH = .8;
// packages/ui/src/type.ts
/** Complete `font-family` values with real fallbacks. */
var fontStack = {
	/** Headings. */
	display: "\"DM Serif Display\", \"Iowan Old Style\", \"Palatino Linotype\", Georgia, \"Times New Roman\", serif",
	/** Everything else. */
	body: "\"DM Sans\", system-ui, -apple-system, \"Segoe UI\", Roboto, \"Helvetica Neue\", Arial, sans-serif",
	/** Codes and numbers. */
	mono: "\"JetBrains Mono\", ui-monospace, \"SF Mono\", Menlo, Consolas, \"Liberation Mono\", monospace"
};
({
	regular: 400,
	medium: 500,
	bold: 700
}).bold;
/** Type sizes on the big screen, in px at true size on 1920 × 1080 (§4.2). */
var tvType = {
	/** Smallest text on the TV: labels and captions nobody must read in play. */
	label: 21,
	/** Smallest text a player must read in play (§6: 34 px at 1080p). */
	body: 34,
	title: 55,
	display: 89,
	/** Room code, final score. */
	hero: 144,
	roomCode: 233
};
/** Line heights: headings sit tight, running text is open. */
var lineHeight = {
	display: 1,
	body: 1.3
};
// packages/ui/src/scale.ts
/** The golden ratio as the design rules write it. */
var PHI = 1.618;
/** Spacing by its px value: `space[21]` is 21. Keys are the only spacing values there are. */
var space = {
	0: 0,
	5: 5,
	8: 8,
	13: 13,
	21: 21,
	34: 34,
	55: 55,
	89: 89,
	144: 144,
	233: 233,
	377: 377
};
/** The big screen: fixed 1920 × 1080 with a 55 px safe margin, never scrolling (§4.3). */
var tv = {
	width: 1920,
	height: 1080,
	safeMargin: 55
};
space[55] + space[34];
var DEPTH = .866;
/** D-044 camera, with grid south increasing down screen. */
function projectX(x, width) {
	return 960 + (x - width / 2) * 120;
}
/** Centre the level above the HUD with a 55 px gap; D-044 tilt and tile scale remain intact. */
function cameraCentreY(height) {
	return Math.min(540, 826 - height * DEPTH * 120 / 2);
}
function projectY(y, height, z = 0) {
	return cameraCentreY(height) - ((height / 2 - y) * DEPTH + z * .5) * 120;
}
// games/tabao-rush/host/type-layout.ts
/** Preparation-time compensation, independent of outer viewport scaling. */
function worldTypeSize(fit) {
	if (!(fit > 0 && fit <= 1)) throw new Error("Invalid kitchen fit");
	return Math.ceil(tvType.body / fit);
}
/** Whole words only; an oversized word retains its own line for follow-up review. */
function wordLines(value, width, measure) {
	const lines = [];
	for (const word of value.split(/\s+/).filter(Boolean)) {
		const last = lines.at(-1);
		if (last && measure(`${last} ${word}`) <= width) lines[lines.length - 1] = `${last} ${word}`;
		else lines.push(word);
	}
	return lines;
}
function plaqueTypeLayout(fit) {
	return {
		size: worldTypeSize(fit),
		inset: space[5],
		gap: space[0],
		width: 120,
		height: space[34],
		artGap: space[0]
	};
}
function horizontalTextScale(measured, width) {
	const scale = measured > width ? Math.max(TV_TEXT_MIN_WIDTH, width / measured) : 1;
	return scale > .8 && measured * scale > width ? Math.max(TV_TEXT_MIN_WIDTH, scale - Number.EPSILON) : scale;
}
/** Full-height ink; words still too wide at 0.8 deliberately remain oversized. */
function condensedText(ctx, value, x, y, width) {
	const scale = horizontalTextScale(ctx.measureText(value).width, width);
	if (scale === 1) {
		ctx.fillText(value, x, y);
		return;
	}
	ctx.save();
	ctx.translate(x, y);
	ctx.scale(scale, 1);
	ctx.fillText(value, 0, 0);
	ctx.restore();
}
/** NFR-A11Y / TR-030: authored syllables, never an automatic character split. */
var NAME_BREAKS = {
	Chicken: ["Chick-", "en"],
	Cucumber: ["Cu-", "cumber"],
	Extinguisher: ["Extin-", "guisher"],
	Noodles: ["Noo-", "dles"],
	Pineapple: ["Pine-", "apple"]
};
function nameLines(value, width, measure) {
	if (value.includes(" ") && measure(value) > width) return wordLines(value, width, measure);
	if (measure(value) * .8 <= width) return [value];
	return NAME_BREAKS[value] ?? wordLines(value, width, measure);
}
// games/tabao-rush/host/card-layout.ts
/** TR-032: shared card, room and feedback geometry at the 1080p board. */
var rowHeight = 3 * space[89] + 2 * space[5];
var compactHeight = 2 * space[55] + space[55] + space[34];
var centreWidth = space[233] + space[55] + space[13];
var versusWidth = Math.floor((tv.width - 2 * space[55] - centreWidth - 2 * space[21] - 2 * (space[55] + space[8])) / 2);
var layouts$2 = [{
	width: 440,
	height: rowHeight,
	count: 3,
	x: space[55],
	y: tv.height - space[55] - rowHeight,
	gap: space[13]
}, {
	width: versusWidth,
	height: compactHeight,
	count: 1,
	x: space[55],
	y: tv.height - space[55] - compactHeight,
	gap: space[13]
}];
function cardLayout(versus = false) {
	return layouts$2[versus ? 1 : 0];
}
tv.width - space[55] - 301, tv.height - space[55] - space[89], space[89];
space[55], space[55], space[55], tv.width - space[55] - 377, space[55], space[55];
tv.width - space[55] - 383, cardLayout().y, cardLayout().height;
// games/tabao-rush/src/rules/ingredient-names.ts
/** TR-032/TR-036: ingredient names shared by routes and crate plaques. */
var names = {
	"laksa-broth": "Broth",
	"kway-teow": "Kway teow"
};
function ingredientName(value) {
	return names[value] ?? value.charAt(0).toUpperCase() + value.slice(1);
}
// packages/platform/src/game/types.ts
/**
* Bits of the button mask in a sampled frame, shared by every game and the controller kit:
* `isHeld(frame, BUTTON.FACE_BOTTOM)`. Buttons are named by where they sit, never by a letter
* or a symbol: what is printed on a face button belongs to each game's theme. The console's
* pause button is not here; it is never given to a game.
*/
var BUTTON = {
	DPAD_UP: 0,
	DPAD_DOWN: 1,
	DPAD_LEFT: 2,
	DPAD_RIGHT: 3,
	FACE_BOTTOM: 4,
	FACE_RIGHT: 5,
	FACE_LEFT: 6,
	FACE_TOP: 7,
	SHOULDER_LEFT: 8,
	SHOULDER_RIGHT: 9,
	START: 10,
	SHAKE: 11
};
/**
* A length of time as a whole number of steps (0.25 s is 15; 30 s is 1,800). Keep timers in
* the state as steps left, or as the step number at which something happens, and count them
* with whole numbers: adding up `dtMs` drifts, because 1000 / 60 is not exact.
*/
function secondsToSteps(seconds) {
	return Math.round(seconds * 60);
}
Object.freeze({
	firstInRoom: false,
	data: Object.freeze({}),
	saved: null,
	teams: false
});
var SEAT_NUMERAL = "#2B2118";
/** Text and symbols drawn on a team, shape or chip colour. */
var ON_COLOUR = "#FFFFFF";
/** Player colours by seat, 1 to 8. */
var PLAYER_COLOURS = [
	{
		seat: 1,
		token: "seat-1",
		colour: "#D9483B"
	},
	{
		seat: 2,
		token: "seat-2",
		colour: "#2F7FD6"
	},
	{
		seat: 3,
		token: "seat-3",
		colour: "#F2B21B"
	},
	{
		seat: 4,
		token: "seat-4",
		colour: "#39A85B"
	},
	{
		seat: 5,
		token: "seat-5",
		colour: "#8E5BD0"
	},
	{
		seat: 6,
		token: "seat-6",
		colour: "#F07C2A"
	},
	{
		seat: 7,
		token: "seat-7",
		colour: "#22A6A6"
	},
	{
		seat: 8,
		token: "seat-8",
		colour: "#D95C9A"
	}
];
/** Team themes; Gold and Green use dark marks on the existing seat fills. */
var TEAM_THEMES = {
	red: {
		team: "red",
		token: "team-red",
		label: "Red team",
		ink: ON_COLOUR,
		colour: "#D9483B"
	},
	blue: {
		team: "blue",
		token: "team-blue",
		label: "Blue team",
		ink: ON_COLOUR,
		colour: "#2F7FD6"
	},
	gold: {
		team: "gold",
		token: "seat-3",
		label: "Gold team",
		ink: SEAT_NUMERAL,
		colour: PLAYER_COLOURS[2].colour
	},
	green: {
		team: "green",
		token: "seat-4",
		label: "Green team",
		ink: SEAT_NUMERAL,
		colour: PLAYER_COLOURS[3].colour
	}
};
/**
* The four face buttons and the four Rabakz answers: one shape and one colour each, in Kaki
* Arcade's own colours, with no letters.
*/
var SHAPE_BUTTONS = {
	cross: {
		shape: "cross",
		token: "shape-cross",
		colour: "#D9483B",
		position: "bottom",
		path: "M5 5 19 19M19 5 5 19"
	},
	circle: {
		shape: "circle",
		token: "shape-circle",
		colour: "#2F7FD6",
		position: "right",
		path: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18Z"
	},
	square: {
		shape: "square",
		token: "shape-square",
		colour: "#B87D0C",
		position: "left",
		path: "M4 4H20V20H4Z"
	},
	triangle: {
		shape: "triangle",
		token: "shape-triangle",
		colour: "#2E9A5B",
		position: "top",
		path: "M12 4 21 20H3Z"
	}
};
/**
* Every colour a controller layout or a game may ask for by name. The game interface carries
* these names, never colour values.
*/
var COLOUR_TOKEN_NAMES = [
	"seat-1",
	"seat-2",
	"seat-3",
	"seat-4",
	"seat-5",
	"seat-6",
	"seat-7",
	"seat-8",
	"team-red",
	"team-blue",
	"shape-cross",
	"shape-circle",
	"shape-square",
	"shape-triangle"
];
PLAYER_COLOURS[0].colour, PLAYER_COLOURS[1].colour, PLAYER_COLOURS[2].colour, PLAYER_COLOURS[3].colour, PLAYER_COLOURS[4].colour, PLAYER_COLOURS[5].colour, PLAYER_COLOURS[6].colour, PLAYER_COLOURS[7].colour, TEAM_THEMES.red.colour, TEAM_THEMES.blue.colour, SHAPE_BUTTONS.cross.colour, SHAPE_BUTTONS.circle.colour, SHAPE_BUTTONS.square.colour, SHAPE_BUTTONS.triangle.colour;
new Set(COLOUR_TOKEN_NAMES);
// packages/ui/src/themes.ts
var THEME_NAMES = [
	"console",
	"rabakz",
	"peek-poker",
	"tabao-rush"
];
var PANEL_ANGLE = "165deg";
function panelTreatment(from, to) {
	return {
		name: "soft paper gradient",
		image: `linear-gradient(${PANEL_ANGLE}, ${from}, ${to})`,
		size: "auto",
		position: "0 0",
		paints: [from, to]
	};
}
/** Terrazzo speckle on white marble: three chips of stone on an 89 px tile. */
var MARBLE = {
	name: "terrazzo speckle",
	image: [
		"radial-gradient(circle at 20% 30%, #D6CBBB 0 6px, transparent 6.5px)",
		"radial-gradient(circle at 72% 62%, #C7B6A2 0 4px, transparent 4.5px)",
		"radial-gradient(circle at 44% 86%, #B9C6B6 0 5px, transparent 5.5px)"
	].join(", "),
	size: "89px 89px",
	position: "0 0",
	paints: [
		"#D6CBBB",
		"#C7B6A2",
		"#B9C6B6"
	]
};
/** The four themes by name. */
var THEMES = {
	console: {
		name: "console",
		label: "Marble table",
		background: {
			colour: "#EFEAE2",
			treatment: MARBLE,
			ink: "#2B2118",
			secondary: "#706151"
		},
		panel: {
			from: "#FFFFFF",
			to: "#F6F1E7",
			treatment: panelTreatment("#FFFFFF", "#F6F1E7"),
			edge: {
				width: 3,
				style: "solid",
				colour: "#D8CDBB"
			},
			ink: "#2B2118",
			secondary: "#706151"
		},
		accent: {
			fill: "#B5371F",
			ink: ON_COLOUR
		},
		stickOutline: "#6B4426",
		highlight: "#805700",
		chip: {
			fill: "#6B4426",
			ink: ON_COLOUR
		}
	},
	rabakz: {
		name: "rabakz",
		label: "R1 Bandung",
		background: {
			colour: "#4A1F3D",
			treatment: {
				name: "halftone dots",
				image: "radial-gradient(#5C2A4D 7px, transparent 7.5px), radial-gradient(#5C2A4D 7px, transparent 7.5px)",
				size: "42px 42px",
				position: "0 0, 21px 21px",
				paints: ["#5C2A4D"]
			},
			ink: "#FFF1F4",
			secondary: "#E9B7C8"
		},
		panel: {
			from: "#FFFFFF",
			to: "#FBEFF2",
			treatment: panelTreatment("#FFFFFF", "#FBEFF2"),
			edge: {
				width: 3,
				style: "solid",
				colour: "#F2C9D6"
			},
			ink: "#3A1730",
			secondary: "#7D5670"
		},
		accent: {
			fill: "#FF9DB8",
			ink: "#3A1730"
		},
		stickOutline: "#E9B7C8",
		highlight: "#E0A63A",
		chip: {
			fill: "#7A3563",
			ink: ON_COLOUR
		}
	},
	"peek-poker": {
		name: "peek-poker",
		label: "K1 Green baize",
		background: {
			colour: "#1D5741",
			treatment: {
				name: "fine diagonal weave",
				image: "repeating-linear-gradient(45deg, rgba(255, 255, 255, 0.04) 0 2px, transparent 2px 5px)",
				size: "auto",
				position: "0 0",
				paints: ["#265E49"]
			},
			ink: "#F6EFE2",
			secondary: "#BFE3D2"
		},
		panel: {
			from: "#FFFFFF",
			to: "#F6F1E7",
			treatment: panelTreatment("#FFFFFF", "#F6F1E7"),
			edge: {
				width: 3,
				style: "solid",
				colour: "#CFE3D8"
			},
			ink: "#17352A",
			secondary: "#597469"
		},
		accent: {
			fill: "#E0A63A",
			ink: "#17352A"
		},
		stickOutline: "#BFE3D2",
		highlight: "#E0A63A",
		chip: {
			fill: "#14402F",
			ink: ON_COLOUR
		}
	},
	"tabao-rush": {
		name: "tabao-rush",
		label: "T1 Order chit",
		background: {
			colour: "#EFEAE2",
			treatment: MARBLE,
			ink: "#2B2118",
			secondary: "#706151"
		},
		panel: {
			from: "#FFFFFF",
			to: "#FBF7F0",
			treatment: panelTreatment("#FFFFFF", "#FBF7F0"),
			edge: {
				width: 3,
				style: "dashed",
				colour: "#B5371F"
			},
			ink: "#8E2A18",
			secondary: "#8E2A18"
		},
		accent: {
			fill: "#B5371F",
			ink: ON_COLOUR
		},
		stickOutline: "#B5371F",
		highlight: "#805700",
		chip: {
			fill: "#B5371F",
			ink: ON_COLOUR
		}
	}
};
new Set(THEME_NAMES);
// packages/ui/src/motion-tokens.ts
/** Durations in ms. Each step is 1.618 times the last. */
var duration = {
	/** Press, small changes. */
	fast: 144,
	/** Menus, rows. */
	base: 233,
	/** Tiles, screens, throws. */
	slow: 377
};
/** An exit runs at this fraction of its entrance: about 20% shorter. */
var EXIT_FACTOR = .8;
/** Duration of the exit that undoes an entrance of the given tempo, in whole ms. */
function exitDuration(tempo) {
	return Math.round(duration[tempo] * EXIT_FACTOR);
}
Math.round(duration.slow * PHI), Math.round(duration.slow * 1.2), Math.round(duration.slow * (PHI + 1));
/**
* Easing curves. `out` and `inOut` are the two chosen on board 5 (2A, soft landing). `in`
* is the leaving half of board 5 split moves.
* No curve leaves the 0 to 1 range, so nothing bounces or overshoots.
*/
var bezier = {
	/** Entrances: starts fast, settles gently. */
	out: [
		.16,
		1,
		.3,
		1
	],
	/** Moves. */
	inOut: [
		.65,
		0,
		.35,
		1
	],
	/** ease-in: exits and the falling half of an arc only, never entrances. */
	in: [
		.6,
		0,
		1,
		1
	]
};
function trim(value) {
	return String(value).replace(/^0\./, ".");
}
/** A curve as a CSS `cubic-bezier()` value. */
function bezierCss(curve) {
	return `cubic-bezier(${curve.map(trim).join(",")})`;
}
bezierCss(bezier.out), bezierCss(bezier.inOut), bezierCss(bezier.in);
/** A pressed control is drawn at this scale. */
var PRESS_SCALE = .97;
/**
* The value of a cubic Bézier easing at time `x` (0 to 1): what CSS and the Web Animations
* API compute for `cubic-bezier(x1, y1, x2, y2)`.
*/
function bezierAt(curve, x) {
	if (x <= 0) return 0;
	if (x >= 1) return 1;
	const [x1, y1, x2, y2] = curve;
	const sample = (a, b, t) => {
		const u = 1 - t;
		return 3 * u * u * t * a + 3 * u * t * t * b + t * t * t;
	};
	let low = 0;
	let high = 1;
	for (let i = 0; i < 40; i += 1) {
		const mid = (low + high) / 2;
		if (sample(x1, x2, mid) < x) low = mid;
		else high = mid;
	}
	return sample(y1, y2, (low + high) / 2);
}
2 * (space[13] + 3);
2 * (3 + space[5]);
lineHeight.body;
BUTTON.FACE_BOTTOM, BUTTON.FACE_RIGHT, BUTTON.FACE_LEFT, BUTTON.FACE_TOP, BUTTON.SHOULDER_LEFT, BUTTON.SHOULDER_RIGHT;
/**
* The phone, in px at 844 by 390, as decided on board 4 (`tools/boards/board4_template.html`)
* and in docs/DESIGN.md section 4.4. Every number here is either read off that board or is
* one of the three floors; the comment on each says which.
*/
var PHONE = {
	width: 844,
	height: 390,
	/** Board 4: 13 px margin; the seat-and-name bar ends at 50 px and play starts at 63 px. */
	play: {
		width: 818,
		height: 314
	},
	/** Board 4: 21 px between columns (`ppB`), 13 px between rows (`.pbtns`), 8 px in a grid. */
	columnGap: 21,
	rowGap: 13,
	gridGap: 8,
	/** CTRL-001: compact schema gap mirrors space[5]; the interface stays UI-independent. */
	compactGap: 5,
	/** FLOOR (D-051): a face button is at least 110 px. */
	face: 110,
	/** FLOOR (D-053): any other control tapped during play is at least 89 px wide, 68 px tall. */
	inPlay: {
		width: 89,
		height: 68
	},
	/** FLOOR (D-051): nothing tappable is under 55 px. */
	tappable: 55,
	/** Board 4: the diamond of four face buttons is a 300 px square. */
	diamond: 300,
	/** Board 4: the floating stick is drawn 178 px across. A swipe area gets the same. */
	stick: 178,
	/** Board 4 `.pbtn`: 21 px padding each side; a 55 px shape and a 13 px gap when it has one. */
	optionPadding: 42,
	optionShape: 68,
	/** Board 4: Lock in is 144 px; taken as the narrowest an option button may be. */
	optionWidth: 144,
	/** Board 4 `.mini`: a card to look at is 68 by 93 px. A card to tap keeps that shape at 89 wide. */
	card: {
		width: 68,
		height: 93
	},
	cardTappable: {
		width: 89,
		height: 122
	},
	/** A cell of a grid that is only looked at. Derived: one 34 px line. */
	cellShown: 34,
	/**
	* Text. Body is 21 px on a 34 px line, a title 34 px on 55, a note 13 px on 21 (board 4's 15 px, set to 13 by D-056: no 15 px type; private panels keep notes at 13, D-175).
	* Derived: an average letter is 0.57 of the type size (12, 19 and 8 px), and an option's
	* text may wrap to three lines of 21 px inside its 68 px (R-10's limit for long options).
	*/
	line: {
		body: 34,
		title: 55,
		note: 21
	},
	letter: {
		body: 12,
		title: 19,
		note: 8
	},
	optionLines: 3,
	/** The narrowest column that text may be set in beside a grid (board 4 `ppB` gives it 198). */
	infoColumn: 144
};
PHONE.width, PHONE.height, PHONE.play, PHONE.face, PHONE.inPlay, PHONE.tappable, Math.floor((PHONE.play.height + PHONE.gridGap) / (PHONE.inPlay.height + PHONE.gridGap)), Math.floor((PHONE.play.width + PHONE.gridGap) / (PHONE.inPlay.width + PHONE.gridGap)), Math.floor((PHONE.play.height + PHONE.gridGap) / (PHONE.cellShown + PHONE.gridGap)), Math.floor((PHONE.play.width + PHONE.gridGap) / (PHONE.cellShown + PHONE.gridGap));
Object.freeze([]);
Object.freeze({
	ordered: false,
	maxRetransmits: 0
});
Object.freeze({ ordered: true });
Object.freeze({
	buttons: 0,
	stickX: 0,
	stickY: 0,
	tilt: null
});
Object.freeze(new Array(8).fill(0));
/**
* Encodes any signalling message. Encoders do not validate: in development, run the matching
* validator on what you are about to send.
*/
function encodeSignal(message) {
	return JSON.stringify(message);
}
encodeSignal({
	v: 1,
	t: "ping"
});
encodeSignal({
	v: 1,
	t: "pong"
});
// packages/platform/src/room/case-fold.ts
/** Identity folding after compatibility normalisation. */
function caseFold(value) {
	return value.normalize("NFKC").toLowerCase().replace(/ß/gu, "ss").replace(/ς/gu, "σ").replace(/ᾲ/gu, "ὰι");
}
// packages/platform/src/room/blocked-words.ts
/** Bounded Greek/Cyrillic confusables shared by two independent normalisations. */
var LOOKALIKES = {
	а: "a",
	е: "e",
	о: "o",
	р: "p",
	с: "c",
	х: "x",
	у: "y",
	і: "i",
	ј: "j",
	ѕ: "s",
	υ: "u",
	α: "a",
	ε: "e",
	ο: "o",
	ρ: "p",
	χ: "x",
	ι: "i",
	κ: "k",
	τ: "t",
	ν: "v"
};
var LEET = {
	"0": "o",
	"1": "i",
	"3": "e",
	"4": "a",
	"5": "s",
	"7": "t",
	"@": "a",
	"$": "s",
	"!": "i"
};
function uniquenessKey(name) {
	return caseFold(name.normalize("NFKC")).replace(/[\p{Cf}\p{Default_Ignorable_Code_Point}]/gu, "").replace(/[\s\S]/gu, (c) => LOOKALIKES[c] ?? c).replace(/\s+/gu, " ").trim();
}
function filterSkeleton(name) {
	return uniquenessKey(name).normalize("NFD").replace(/\p{M}/gu, "").replace(/[\s\S]/gu, (c) => LEET[c] ?? c);
}
/** Original curated vocabulary, one reviewable entry per line. */
var BLOCKED_GROUPS = {
	english: {
		roots: [
			"fuck",
			"fvck",
			"phuck",
			"fck",
			"cunt",
			"nigger",
			"nigga",
			"faggot",
			"motherf",
			"shit",
			"bitch",
			"asshole",
			"heilhitler",
			"whitepower",
			"blowjob",
			"bestial",
			"zoophil",
			"necrophil",
			"pedophil",
			"paedophil",
			"fuxk",
			"fcuk",
			"dumbass",
			"jackass",
			"asshat",
			"cocksuck",
			"killyourself"
		],
		tokens: [
			"porn",
			"phuk",
			"porno",
			"pornhub",
			"pornstar",
			"phuking",
			"phuker",
			"fuk",
			"fuq",
			"paki",
			"spic",
			"wog",
			"dyke",
			"kys",
			"pedo",
			"paedo",
			"molest",
			"raped",
			"kkk",
			"heil",
			"sht",
			"shitty",
			"shite",
			"biatch",
			"cock",
			"pussy",
			"slut",
			"whore",
			"nazi",
			"coon",
			"gook",
			"kike",
			"azz",
			"ass",
			"retard",
			"hitler",
			"hitlerite",
			"chink",
			"arsehole",
			"bastard",
			"bollocks",
			"wanker",
			"twat",
			"cockhead",
			"cockface",
			"dickhead",
			"dickface",
			"penis",
			"vagina",
			"clitoris",
			"anal",
			"sex",
			"sexy",
			"sexting",
			"rape",
			"rapist",
			"incest",
			"orgasm",
			"cum",
			"jizz",
			"semen",
			"boobs",
			"tits",
			"titty",
			"sodomy",
			"handjob",
			"rimjob",
			"cumshot",
			"gangbang",
			"dildo",
			"tranny",
			"shemale",
			"wetback",
			"raghead",
			"towelhead"
		]
	},
	hokkien: {
		roots: [
			"kanina",
			"kannina",
			"cheebye",
			"cheebai",
			"chibai",
			"jibai",
			"cibai",
			"lanjiao",
			"lanciao",
			"knnccb",
			"kninabu"
		],
		tokens: [
			"sohai",
			"nabei",
			"nabeh",
			"kanasai",
			"knn",
			"cb",
			"ccb",
			"knnb",
			"knnbccb"
		]
	},
	malay: {
		roots: ["pukimak"],
		tokens: [
			"babi",
			"puki",
			"sundal",
			"jalang",
			"konek",
			"pkmk",
			"kimak",
			"pantat",
			"kontol",
			"ngentot",
			"memek",
			"pepek",
			"bangsat",
			"bodoh",
			"anjing",
			"celaka",
			"lancau",
			"butoh",
			"pukima"
		]
	},
	tamil: {
		roots: [
			"thevdiya",
			"pundamavane",
			"thevidiya",
			"thevudiya"
		],
		tokens: [
			"ommala",
			"ottha",
			"pundai",
			"pundek",
			"oombu",
			"mayiru",
			"mayir",
			"koothi",
			"kuthi",
			"punda"
		]
	},
	pinyin: {
		roots: ["caonima"],
		tokens: [
			"cnm",
			"nmsl",
			"tmd",
			"shabi",
			"tamade",
			"wangbadan"
		]
	},
	chinese: {
		roots: [
			"干你娘",
			"机掰",
			"去死",
			"妈的",
			"操你妈",
			"草你妈",
			"肏你妈",
			"他妈的",
			"傻逼",
			"傻屄",
			"牛逼",
			"狗日",
			"王八蛋",
			"混蛋",
			"婊子",
			"贱人",
			"鸡巴",
			"屌你",
			"妈逼",
			"你妈的"
		],
		tokens: [
			"操",
			"肏",
			"屄",
			"屌"
		]
	}
};
new Set([
	"Scunthorpe",
	"Essex",
	"Hancock",
	"Cockburn",
	"Dickson",
	"Dick",
	"Assunta",
	"Shitij",
	"Shital",
	"Matsushita",
	"Pornchai",
	"Pornsak",
	"Pornthip",
	"Pornpimol",
	"Shitake",
	"Shiitake",
	"Shitara",
	"Shithil",
	"Shittu",
	"Nazir",
	"Nazira",
	"Nazim",
	"Sohail",
	"Sohaib",
	"Shabir",
	"Shabina",
	"Kothandaraman",
	"Gotham",
	"Babita",
	"Babu",
	"Analise",
	"Niger",
	"Nigeria",
	"Connor",
	"Connie",
	"Bacon",
	"Raccoon",
	"Tycoon",
	"Gokul",
	"Sunil",
	"Sunita",
	"Kanika",
	"Nabeel",
	"Titus"
].map(filterSkeleton));
function pattern(entry) {
	return Array.from(filterSkeleton(entry)).map((c) => `${c}+`).join("");
}
Object.values(BLOCKED_GROUPS).flatMap((group) => group.roots).map((entry) => ({
	entry,
	regex: new RegExp(pattern(entry), "gu")
}));
Object.values(BLOCKED_GROUPS).flatMap((group) => group.tokens).filter((entry) => entry !== "cb" && entry !== "babi").map((entry) => {
	const stem = entry.endsWith("y") ? pattern(entry.slice(0, -1)) : pattern(entry);
	const suffix = "(s+|e+s+|e+d+|i+e+s+|y+|t+y+)?";
	const ending = entry.endsWith("y") ? `(y+${suffix}|i+e+s+)` : suffix;
	return new RegExp(`^${stem}${ending}$`, "u");
});
secondsToSteps(3);
var part = (ingredient, ...steps) => ({
	ingredient,
	steps
});
/** D-085: step order is per ingredient, never across ingredients. Spec §4: one entry per launch dish; kopi and teh are alternatives within dish seven. */
var RECIPES = [
	{
		id: "chicken-rice",
		basePoints: 100,
		patienceSeconds: 60,
		name: "Chicken rice",
		container: "plate",
		ingredients: [
			part("rice", "rice"),
			part("chicken", "chop"),
			part("cucumber", "chop")
		],
		assembly: []
	},
	{
		id: "char-kway-teow",
		basePoints: 80,
		patienceSeconds: 55,
		name: "Char kway teow",
		container: "plate",
		ingredients: [part("kway-teow", "chop", "wok")],
		assembly: []
	},
	{
		id: "satay",
		basePoints: 100,
		patienceSeconds: 60,
		name: "Satay",
		container: "plate",
		ingredients: [part("satay", "chop", "grill"), part("cucumber", "chop")],
		assembly: []
	},
	{
		id: "laksa",
		basePoints: 80,
		patienceSeconds: 55,
		potSequence: ["laksa-broth", "noodles"],
		name: "Laksa",
		container: "bowl",
		ingredients: [part("laksa-broth", "pot"), part("noodles", "pot")],
		assembly: []
	},
	{
		id: "rojak",
		basePoints: 120,
		patienceSeconds: 75,
		name: "Rojak",
		container: "plate",
		ingredients: [
			part("pineapple", "chop"),
			part("turnip", "chop"),
			part("cucumber", "chop")
		],
		assembly: ["mix"]
	},
	{
		id: "kaya-toast",
		basePoints: 120,
		patienceSeconds: 75,
		name: "Kaya toast set",
		container: "plate",
		ingredients: [part("bread", "grill", "spread"), part("drink", "drinks")],
		assembly: []
	},
	{
		id: "kopi-teh",
		basePoints: 40,
		patienceSeconds: 40,
		name: "Kopi / teh",
		container: "cup",
		ingredients: [part("drink", "drinks")],
		assembly: []
	}
];
// games/tabao-rush/src/rules/route.ts
/** TR-032/TR-036: the route and the station plaques share these words. */
var STATION_WORDS = {
	chop: "Chop",
	grill: "Grill",
	wok: "Wok",
	pot: "Soup",
	rice: "Cook",
	drinks: "Drinks",
	plating: "Plate",
	serving: "Serve",
	sink: "Wash",
	bin: "Bin",
	"return-counter": "Dishes",
	"dish-rack": "Clean dishes"
};
/** Each ingredient keeps its own operations; only exact repeated stops may collapse. */
var DISH_ROUTES = new Map(RECIPES.map((recipe) => {
	const stops = [];
	for (const part of recipe.ingredients) for (const operation of part.steps) {
		if (operation === "spread") continue;
		const ingredient = ingredientName(part.ingredient).toLowerCase();
		const detail = operation === "drinks" ? " · cup" : " " + ingredient;
		stops.push({
			word: stationLabel(operation) + detail,
			operation
		});
	}
	stops.push({
		word: "Plate" + (recipe.container === "plate" ? "" : " · " + recipe.container),
		operation: "plating"
	});
	if (recipe.ingredients.some((part) => part.steps.includes("spread"))) stops.push({
		word: "Plate: spread",
		operation: "spread"
	});
	for (const operation of recipe.assembly) stops.push({
		word: "Plate: " + operation,
		operation
	});
	stops.push({
		word: "Serve",
		operation: "serving"
	});
	return [recipe.id, stops];
}));
function stationLabel(level, at = -1) {
	if (typeof level === "string") return STATION_WORDS[level] ?? "Plate";
	const tile = level.tiles[at];
	if (tile?.kind !== "station") return tile?.kind === "counter" ? tile.label ?? "" : "";
	if (tile.ingredient) return ingredientName(tile.ingredient);
	if (tile.stationType === "dish-rack") return tile.container === "bowl" ? "Bowls" : tile.container === "cup" ? "Cups" : "Plates";
	return stationLabel(tile.stationType ?? "");
}
// games/tabao-rush/host/plaque-layout.ts
var PLAQUE_Y = Math.floor((120 * DEPTH - 34) / 34) * 34;
/** Exactly the authored pieces drawn by the versus panels. */
function twistHasPlaque(level, kind, versusPrepared) {
	return versusPrepared && !!level.kitchenIds?.length && (kind === "shared-pantry" || kind === "gold-order" || kind === "trade-across" || kind === "sabo");
}
// games/tabao-rush/host/versus-model.ts
var WALL_Z = 1.2;
/** Anchor the south trim to the order row: 13 px trim, then an 8 px gap. */
function versusCameraCentreY(height) {
	return 860 - height * DEPTH * 120 / 2;
}
function versusProjectY(y, height, z = 0) {
	return versusCameraCentreY(height) - (height / 2 - y) * DEPTH * 120 - z * .5 * 120;
}
// games/tabao-rush/host/content-bounds.ts
/** TR-032/TR-034/TR-042: fit the complete wall, brackets and south trim into
* the remaining safe area, starting at the 55px margin with 5px clearance;
* cards start at ROUTE_CARD.y, with 5px clearance above them. */
function kitchenDrawnBounds(width, height, versus = false) {
	const project = versus ? versusProjectY : projectY;
	const northClearance = versus ? space[5] : space[13];
	return {
		x: projectX(0, width) - space[21],
		y: project(0, height, WALL_Z) - northClearance,
		width: width * 120 + 2 * space[21],
		height: height * 120 * DEPTH + WALL_Z * 120 / 2 + northClearance + space[13]
	};
}
function kitchenFit(width, height, versus = false) {
	const source = kitchenDrawnBounds(width, height, versus);
	const top = space[55] + space[5] + (versus ? space[55] : 0), bottom = cardLayout(versus).y - space[5];
	const scale = Math.min(1, (1920 - 2 * space[55]) / source.width, (bottom - top) / source.height);
	const x = (1920 - source.width * scale) / 2 - source.x * scale, y = bottom - (source.y + source.height) * scale;
	return {
		scale,
		x,
		y,
		bounds: {
			x: source.x * scale + x,
			y: source.y * scale + y,
			width: source.width * scale,
			height: source.height * scale
		}
	};
}
tvType.title;
tvType.body;
cardLayout(true).x + cardLayout(true).width + space[8] + space[55] + space[21], cardLayout(true).y, space[89];
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/extensions/Extensions.mjs
var ExtensionType, normalizeExtension, normalizeExtensionPriority, extensions;
var init_Extensions = __esmMin((() => {
	ExtensionType = /* @__PURE__ */ ((ExtensionType2) => {
		ExtensionType2["Application"] = "application";
		ExtensionType2["WebGLPipes"] = "webgl-pipes";
		ExtensionType2["WebGLPipesAdaptor"] = "webgl-pipes-adaptor";
		ExtensionType2["WebGLSystem"] = "webgl-system";
		ExtensionType2["WebGLLoader"] = "webgl-loader";
		ExtensionType2["WebGPUPipes"] = "webgpu-pipes";
		ExtensionType2["WebGPUPipesAdaptor"] = "webgpu-pipes-adaptor";
		ExtensionType2["WebGPUSystem"] = "webgpu-system";
		ExtensionType2["WebGPULoader"] = "webgpu-loader";
		ExtensionType2["CanvasSystem"] = "canvas-system";
		ExtensionType2["CanvasPipesAdaptor"] = "canvas-pipes-adaptor";
		ExtensionType2["CanvasPipes"] = "canvas-pipes";
		ExtensionType2["CanvasLoader"] = "canvas-loader";
		ExtensionType2["Asset"] = "asset";
		ExtensionType2["LoadParser"] = "load-parser";
		ExtensionType2["ResolveParser"] = "resolve-parser";
		ExtensionType2["CacheParser"] = "cache-parser";
		ExtensionType2["DetectionParser"] = "detection-parser";
		ExtensionType2["MaskEffect"] = "mask-effect";
		ExtensionType2["BlendMode"] = "blend-mode";
		ExtensionType2["TextureSource"] = "texture-source";
		ExtensionType2["TextureUploaderWebGL"] = "texture-uploader-webgl";
		ExtensionType2["TextureUploaderWebGPU"] = "texture-uploader-webgpu";
		ExtensionType2["Environment"] = "environment";
		ExtensionType2["ShapeBuilder"] = "shape-builder";
		ExtensionType2["Batcher"] = "batcher";
		return ExtensionType2;
	})(ExtensionType || {});
	normalizeExtension = (ext) => {
		if (typeof ext === "function" || typeof ext === "object" && ext.extension) {
			if (!ext.extension) throw new Error("Extension class must have an extension object");
			ext = {
				...typeof ext.extension !== "object" ? { type: ext.extension } : ext.extension,
				ref: ext
			};
		}
		if (typeof ext === "object") ext = { ...ext };
		else throw new Error("Invalid extension type");
		if (typeof ext.type === "string") ext.type = [ext.type];
		return ext;
	};
	normalizeExtensionPriority = (ext, defaultPriority) => normalizeExtension(ext).priority ?? defaultPriority;
	extensions = {
		/** @ignore */
		_addHandlers: {},
		/** @ignore */
		_removeHandlers: {},
		/** @ignore */
		_queue: {},
		/**
		* Remove extensions from PixiJS.
		* @param extensions - Extensions to be removed. Can be:
		* - Extension class with static `extension` property
		* - Extension format object with `type` and `ref`
		* - Multiple extensions as separate arguments
		* @returns {extensions} this for chaining
		* @example
		* ```ts
		* // Remove a single extension
		* extensions.remove(MyRendererPlugin);
		*
		* // Remove multiple extensions
		* extensions.remove(
		*     MyRendererPlugin,
		*     MySystemPlugin
		* );
		* ```
		* @see {@link ExtensionType} For available extension types
		* @see {@link ExtensionFormat} For extension format details
		*/
		remove(...extensions2) {
			extensions2.map(normalizeExtension).forEach((ext) => {
				ext.type.forEach((type) => this._removeHandlers[type]?.(ext));
			});
			return this;
		},
		/**
		* Register new extensions with PixiJS. Extensions can be registered in multiple formats:
		* - As a class with a static `extension` property
		* - As an extension format object
		* - As multiple extensions passed as separate arguments
		* @param extensions - Extensions to add to PixiJS. Each can be:
		* - A class with static `extension` property
		* - An extension format object with `type` and `ref`
		* - Multiple extensions as separate arguments
		* @returns This extensions instance for chaining
		* @example
		* ```ts
		* // Register a simple extension
		* extensions.add(MyRendererPlugin);
		*
		* // Register multiple extensions
		* extensions.add(
		*     MyRendererPlugin,
		*     MySystemPlugin,
		* });
		* ```
		* @see {@link ExtensionType} For available extension types
		* @see {@link ExtensionFormat} For extension format details
		* @see {@link extensions.remove} For removing registered extensions
		*/
		add(...extensions2) {
			extensions2.map(normalizeExtension).forEach((ext) => {
				ext.type.forEach((type) => {
					const handlers = this._addHandlers;
					const queue = this._queue;
					if (!handlers[type]) {
						queue[type] = queue[type] || [];
						queue[type]?.push(ext);
					} else handlers[type]?.(ext);
				});
			});
			return this;
		},
		/**
		* Internal method to handle extensions by name.
		* @param type - The extension type.
		* @param onAdd  - Function handler when extensions are added/registered {@link StrictExtensionFormat}.
		* @param onRemove  - Function handler when extensions are removed/unregistered {@link StrictExtensionFormat}.
		* @returns this for chaining.
		* @internal
		* @ignore
		*/
		handle(type, onAdd, onRemove) {
			const addHandlers = this._addHandlers;
			const removeHandlers = this._removeHandlers;
			if (addHandlers[type] || removeHandlers[type]) throw new Error(`Extension type ${type} already has a handler`);
			addHandlers[type] = onAdd;
			removeHandlers[type] = onRemove;
			const queue = this._queue;
			if (queue[type]) {
				queue[type]?.forEach((ext) => onAdd(ext));
				delete queue[type];
			}
			return this;
		},
		/**
		* Handle a type, but using a map by `name` property.
		* @param type - Type of extension to handle.
		* @param map - The object map of named extensions.
		* @returns this for chaining.
		* @ignore
		*/
		handleByMap(type, map) {
			return this.handle(type, (extension) => {
				if (extension.name) map[extension.name] = extension.ref;
			}, (extension) => {
				if (extension.name) delete map[extension.name];
			});
		},
		/**
		* Handle a type, but using a list of extensions with a `name` property.
		* @param type - Type of extension to handle.
		* @param map - The array of named extensions.
		* @param defaultPriority - Fallback priority if none is defined.
		* @returns this for chaining.
		* @ignore
		*/
		handleByNamedList(type, map, defaultPriority = -1) {
			return this.handle(type, (extension) => {
				if (map.findIndex((item) => item.name === extension.name) >= 0) return;
				map.push({
					name: extension.name,
					value: extension.ref
				});
				map.sort((a, b) => normalizeExtensionPriority(b.value, defaultPriority) - normalizeExtensionPriority(a.value, defaultPriority));
			}, (extension) => {
				const index = map.findIndex((item) => item.name === extension.name);
				if (index !== -1) map.splice(index, 1);
			});
		},
		/**
		* Handle a type, but using a list of extensions.
		* @param type - Type of extension to handle.
		* @param list - The list of extensions.
		* @param defaultPriority - The default priority to use if none is specified.
		* @returns this for chaining.
		* @ignore
		*/
		handleByList(type, list, defaultPriority = -1) {
			return this.handle(type, (extension) => {
				if (list.includes(extension.ref)) return;
				list.push(extension.ref);
				list.sort((a, b) => normalizeExtensionPriority(b, defaultPriority) - normalizeExtensionPriority(a, defaultPriority));
			}, (extension) => {
				const index = list.indexOf(extension.ref);
				if (index !== -1) list.splice(index, 1);
			});
		},
		/**
		* Mixin the source object(s) properties into the target class's prototype.
		* Copies all property descriptors from source objects to the target's prototype.
		* @param Target - The target class to mix properties into
		* @param sources - One or more source objects containing properties to mix in
		* @example
		* ```ts
		* // Create a mixin with shared properties
		* const moveable = {
		*     x: 0,
		*     y: 0,
		*     move(x: number, y: number) {
		*         this.x += x;
		*         this.y += y;
		*     }
		* };
		*
		* // Create a mixin with computed properties
		* const scalable = {
		*     scale: 1,
		*     get scaled() {
		*         return this.scale > 1;
		*     }
		* };
		*
		* // Apply mixins to a class
		* extensions.mixin(Sprite, moveable, scalable);
		*
		* // Use mixed-in properties
		* const sprite = new Sprite();
		* sprite.move(10, 20);
		* console.log(sprite.x, sprite.y); // 10, 20
		* ```
		* @remarks
		* - Copies all properties including getters/setters
		* - Does not modify source objects
		* - Preserves property descriptors
		* @see {@link Object.defineProperties} For details on property descriptors
		* @see {@link Object.getOwnPropertyDescriptors} For details on property copying
		*/
		mixin(Target, ...sources) {
			for (const source of sources) Object.defineProperties(Target.prototype, Object.getOwnPropertyDescriptors(source));
		}
	};
}));
// node_modules/.pnpm/eventemitter3@5.0.4/node_modules/eventemitter3/index.js
var require_eventemitter3 = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var has = Object.prototype.hasOwnProperty;
	var prefix = "~";
	/**
	* Constructor to create a storage for our `EE` objects.
	* An `Events` instance is a plain object whose properties are event names.
	*
	* @constructor
	* @private
	*/
	function Events() {}
	if (Object.create) {
		Events.prototype = Object.create(null);
		if (!new Events().__proto__) prefix = false;
	}
	/**
	* Representation of a single event listener.
	*
	* @param {Function} fn The listener function.
	* @param {*} context The context to invoke the listener with.
	* @param {Boolean} [once=false] Specify if the listener is a one-time listener.
	* @constructor
	* @private
	*/
	function EE(fn, context, once) {
		this.fn = fn;
		this.context = context;
		this.once = once || false;
	}
	/**
	* Add a listener for a given event.
	*
	* @param {EventEmitter} emitter Reference to the `EventEmitter` instance.
	* @param {(String|Symbol)} event The event name.
	* @param {Function} fn The listener function.
	* @param {*} context The context to invoke the listener with.
	* @param {Boolean} once Specify if the listener is a one-time listener.
	* @returns {EventEmitter}
	* @private
	*/
	function addListener(emitter, event, fn, context, once) {
		if (typeof fn !== "function") throw new TypeError("The listener must be a function");
		var listener = new EE(fn, context || emitter, once), evt = prefix ? prefix + event : event;
		if (!emitter._events[evt]) emitter._events[evt] = listener, emitter._eventsCount++;
		else if (!emitter._events[evt].fn) emitter._events[evt].push(listener);
		else emitter._events[evt] = [emitter._events[evt], listener];
		return emitter;
	}
	/**
	* Clear event by name.
	*
	* @param {EventEmitter} emitter Reference to the `EventEmitter` instance.
	* @param {(String|Symbol)} evt The Event name.
	* @private
	*/
	function clearEvent(emitter, evt) {
		if (--emitter._eventsCount === 0) emitter._events = new Events();
		else delete emitter._events[evt];
	}
	/**
	* Minimal `EventEmitter` interface that is molded against the Node.js
	* `EventEmitter` interface.
	*
	* @constructor
	* @public
	*/
	function EventEmitter() {
		this._events = new Events();
		this._eventsCount = 0;
	}
	/**
	* Return an array listing the events for which the emitter has registered
	* listeners.
	*
	* @returns {Array}
	* @public
	*/
	EventEmitter.prototype.eventNames = function eventNames() {
		var names = [], events, name;
		if (this._eventsCount === 0) return names;
		for (name in events = this._events) if (has.call(events, name)) names.push(prefix ? name.slice(1) : name);
		if (Object.getOwnPropertySymbols) return names.concat(Object.getOwnPropertySymbols(events));
		return names;
	};
	/**
	* Return the listeners registered for a given event.
	*
	* @param {(String|Symbol)} event The event name.
	* @returns {Array} The registered listeners.
	* @public
	*/
	EventEmitter.prototype.listeners = function listeners(event) {
		var evt = prefix ? prefix + event : event, handlers = this._events[evt];
		if (!handlers) return [];
		if (handlers.fn) return [handlers.fn];
		for (var i = 0, l = handlers.length, ee = new Array(l); i < l; i++) ee[i] = handlers[i].fn;
		return ee;
	};
	/**
	* Return the number of listeners listening to a given event.
	*
	* @param {(String|Symbol)} event The event name.
	* @returns {Number} The number of listeners.
	* @public
	*/
	EventEmitter.prototype.listenerCount = function listenerCount(event) {
		var evt = prefix ? prefix + event : event, listeners = this._events[evt];
		if (!listeners) return 0;
		if (listeners.fn) return 1;
		return listeners.length;
	};
	/**
	* Calls each of the listeners registered for a given event.
	*
	* @param {(String|Symbol)} event The event name.
	* @returns {Boolean} `true` if the event had listeners, else `false`.
	* @public
	*/
	EventEmitter.prototype.emit = function emit(event, a1, a2, a3, a4, a5) {
		var evt = prefix ? prefix + event : event;
		if (!this._events[evt]) return false;
		var listeners = this._events[evt], len = arguments.length, args, i;
		if (listeners.fn) {
			if (listeners.once) this.removeListener(event, listeners.fn, void 0, true);
			switch (len) {
				case 1: return listeners.fn.call(listeners.context), true;
				case 2: return listeners.fn.call(listeners.context, a1), true;
				case 3: return listeners.fn.call(listeners.context, a1, a2), true;
				case 4: return listeners.fn.call(listeners.context, a1, a2, a3), true;
				case 5: return listeners.fn.call(listeners.context, a1, a2, a3, a4), true;
				case 6: return listeners.fn.call(listeners.context, a1, a2, a3, a4, a5), true;
			}
			for (i = 1, args = new Array(len - 1); i < len; i++) args[i - 1] = arguments[i];
			listeners.fn.apply(listeners.context, args);
		} else {
			var length = listeners.length, j;
			for (i = 0; i < length; i++) {
				if (listeners[i].once) this.removeListener(event, listeners[i].fn, void 0, true);
				switch (len) {
					case 1:
						listeners[i].fn.call(listeners[i].context);
						break;
					case 2:
						listeners[i].fn.call(listeners[i].context, a1);
						break;
					case 3:
						listeners[i].fn.call(listeners[i].context, a1, a2);
						break;
					case 4:
						listeners[i].fn.call(listeners[i].context, a1, a2, a3);
						break;
					default:
						if (!args) for (j = 1, args = new Array(len - 1); j < len; j++) args[j - 1] = arguments[j];
						listeners[i].fn.apply(listeners[i].context, args);
				}
			}
		}
		return true;
	};
	/**
	* Add a listener for a given event.
	*
	* @param {(String|Symbol)} event The event name.
	* @param {Function} fn The listener function.
	* @param {*} [context=this] The context to invoke the listener with.
	* @returns {EventEmitter} `this`.
	* @public
	*/
	EventEmitter.prototype.on = function on(event, fn, context) {
		return addListener(this, event, fn, context, false);
	};
	/**
	* Add a one-time listener for a given event.
	*
	* @param {(String|Symbol)} event The event name.
	* @param {Function} fn The listener function.
	* @param {*} [context=this] The context to invoke the listener with.
	* @returns {EventEmitter} `this`.
	* @public
	*/
	EventEmitter.prototype.once = function once(event, fn, context) {
		return addListener(this, event, fn, context, true);
	};
	/**
	* Remove the listeners of a given event.
	*
	* @param {(String|Symbol)} event The event name.
	* @param {Function} fn Only remove the listeners that match this function.
	* @param {*} context Only remove the listeners that have this context.
	* @param {Boolean} once Only remove one-time listeners.
	* @returns {EventEmitter} `this`.
	* @public
	*/
	EventEmitter.prototype.removeListener = function removeListener(event, fn, context, once) {
		var evt = prefix ? prefix + event : event;
		if (!this._events[evt]) return this;
		if (!fn) {
			clearEvent(this, evt);
			return this;
		}
		var listeners = this._events[evt];
		if (listeners.fn) {
			if (listeners.fn === fn && (!once || listeners.once) && (!context || listeners.context === context)) clearEvent(this, evt);
		} else {
			for (var i = 0, events = [], length = listeners.length; i < length; i++) if (listeners[i].fn !== fn || once && !listeners[i].once || context && listeners[i].context !== context) events.push(listeners[i]);
			if (events.length) this._events[evt] = events.length === 1 ? events[0] : events;
			else clearEvent(this, evt);
		}
		return this;
	};
	/**
	* Remove all listeners, or those of the specified event.
	*
	* @param {(String|Symbol)} [event] The event name.
	* @returns {EventEmitter} `this`.
	* @public
	*/
	EventEmitter.prototype.removeAllListeners = function removeAllListeners(event) {
		var evt;
		if (event) {
			evt = prefix ? prefix + event : event;
			if (this._events[evt]) clearEvent(this, evt);
		} else {
			this._events = new Events();
			this._eventsCount = 0;
		}
		return this;
	};
	EventEmitter.prototype.off = EventEmitter.prototype.removeListener;
	EventEmitter.prototype.addListener = EventEmitter.prototype.on;
	EventEmitter.prefixed = prefix;
	EventEmitter.EventEmitter = EventEmitter;
	if ("undefined" !== typeof module) module.exports = EventEmitter;
}));
// node_modules/.pnpm/eventemitter3@5.0.4/node_modules/eventemitter3/index.mjs
var import_eventemitter3, eventemitter3_default;
var init_eventemitter3 = __esmMin((() => {
	import_eventemitter3 = /* @__PURE__ */ __toESM(require_eventemitter3(), 1);
	eventemitter3_default = import_eventemitter3.default;
}));
// node_modules/.pnpm/@pixi+colord@2.9.6/node_modules/@pixi/colord/index.mjs
var r, t, n, e, u, a, o, i, s, h, b, g, d, f, c, l, p, v, m, y, N, x, M, H, $, j, w, S, k;
var init_colord = __esmMin((() => {
	r = {
		grad: .9,
		turn: 360,
		rad: 360 / (2 * Math.PI)
	};
	t = function(r) {
		return "string" == typeof r ? r.length > 0 : "number" == typeof r;
	};
	n = function(r, t, n) {
		return void 0 === t && (t = 0), void 0 === n && (n = Math.pow(10, t)), Math.round(n * r) / n + 0;
	};
	e = function(r, t, n) {
		return void 0 === t && (t = 0), void 0 === n && (n = 1), r > n ? n : r > t ? r : t;
	};
	u = function(r) {
		return (r = isFinite(r) ? r % 360 : 0) > 0 ? r : r + 360;
	};
	a = function(r) {
		return {
			r: e(r.r, 0, 255),
			g: e(r.g, 0, 255),
			b: e(r.b, 0, 255),
			a: e(r.a)
		};
	};
	o = function(r) {
		return {
			r: n(r.r),
			g: n(r.g),
			b: n(r.b),
			a: n(r.a, 3)
		};
	};
	i = /^#([0-9a-f]{3,8})$/i;
	s = function(r) {
		var t = r.toString(16);
		return t.length < 2 ? "0" + t : t;
	};
	h = function(r) {
		var t = r.r, n = r.g, e = r.b, u = r.a, a = Math.max(t, n, e), o = a - Math.min(t, n, e), i = o ? a === t ? (n - e) / o : a === n ? 2 + (e - t) / o : 4 + (t - n) / o : 0;
		return {
			h: 60 * (i < 0 ? i + 6 : i),
			s: a ? o / a * 100 : 0,
			v: a / 255 * 100,
			a: u
		};
	};
	b = function(r) {
		var t = r.h, n = r.s, e = r.v, u = r.a;
		t = t / 360 * 6, n /= 100, e /= 100;
		var a = Math.floor(t), o = e * (1 - n), i = e * (1 - (t - a) * n), s = e * (1 - (1 - t + a) * n), h = a % 6;
		return {
			r: 255 * [
				e,
				i,
				o,
				o,
				s,
				e
			][h],
			g: 255 * [
				s,
				e,
				e,
				i,
				o,
				o
			][h],
			b: 255 * [
				o,
				o,
				s,
				e,
				e,
				i
			][h],
			a: u
		};
	};
	g = function(r) {
		return {
			h: u(r.h),
			s: e(r.s, 0, 100),
			l: e(r.l, 0, 100),
			a: e(r.a)
		};
	};
	d = function(r) {
		return {
			h: n(r.h),
			s: n(r.s),
			l: n(r.l),
			a: n(r.a, 3)
		};
	};
	f = function(r) {
		return b((n = (t = r).s, {
			h: t.h,
			s: (n *= ((e = t.l) < 50 ? e : 100 - e) / 100) > 0 ? 2 * n / (e + n) * 100 : 0,
			v: e + n,
			a: t.a
		}));
		var t, n, e;
	};
	c = function(r) {
		return {
			h: (t = h(r)).h,
			s: (u = (200 - (n = t.s)) * (e = t.v) / 100) > 0 && u < 200 ? n * e / 100 / (u <= 100 ? u : 200 - u) * 100 : 0,
			l: u / 2,
			a: t.a
		};
		var t, n, e, u;
	};
	l = /^hsla?\(\s*([+-]?\d*\.?\d+)(deg|rad|grad|turn)?\s*,\s*([+-]?\d*\.?\d+)%\s*,\s*([+-]?\d*\.?\d+)%\s*(?:,\s*([+-]?\d*\.?\d+)(%)?\s*)?\)$/i;
	p = /^hsla?\(\s*([+-]?\d*\.?\d+)(deg|rad|grad|turn)?\s+([+-]?\d*\.?\d+)%\s+([+-]?\d*\.?\d+)%\s*(?:\/\s*([+-]?\d*\.?\d+)(%)?\s*)?\)$/i;
	v = /^rgba?\(\s*([+-]?\d*\.?\d+)(%)?\s*,\s*([+-]?\d*\.?\d+)(%)?\s*,\s*([+-]?\d*\.?\d+)(%)?\s*(?:,\s*([+-]?\d*\.?\d+)(%)?\s*)?\)$/i;
	m = /^rgba?\(\s*([+-]?\d*\.?\d+)(%)?\s+([+-]?\d*\.?\d+)(%)?\s+([+-]?\d*\.?\d+)(%)?\s*(?:\/\s*([+-]?\d*\.?\d+)(%)?\s*)?\)$/i;
	y = {
		string: [
			[function(r) {
				var t = i.exec(r);
				return t ? (r = t[1]).length <= 4 ? {
					r: parseInt(r[0] + r[0], 16),
					g: parseInt(r[1] + r[1], 16),
					b: parseInt(r[2] + r[2], 16),
					a: 4 === r.length ? n(parseInt(r[3] + r[3], 16) / 255, 2) : 1
				} : 6 === r.length || 8 === r.length ? {
					r: parseInt(r.substr(0, 2), 16),
					g: parseInt(r.substr(2, 2), 16),
					b: parseInt(r.substr(4, 2), 16),
					a: 8 === r.length ? n(parseInt(r.substr(6, 2), 16) / 255, 2) : 1
				} : null : null;
			}, "hex"],
			[function(r) {
				var t = v.exec(r) || m.exec(r);
				return t ? t[2] !== t[4] || t[4] !== t[6] ? null : a({
					r: Number(t[1]) / (t[2] ? 100 / 255 : 1),
					g: Number(t[3]) / (t[4] ? 100 / 255 : 1),
					b: Number(t[5]) / (t[6] ? 100 / 255 : 1),
					a: void 0 === t[7] ? 1 : Number(t[7]) / (t[8] ? 100 : 1)
				}) : null;
			}, "rgb"],
			[function(t) {
				var n = l.exec(t) || p.exec(t);
				if (!n) return null;
				var e, u;
				return f(g({
					h: (e = n[1], u = n[2], void 0 === u && (u = "deg"), Number(e) * (r[u] || 1)),
					s: Number(n[3]),
					l: Number(n[4]),
					a: void 0 === n[5] ? 1 : Number(n[5]) / (n[6] ? 100 : 1)
				}));
			}, "hsl"]
		],
		object: [
			[function(r) {
				var n = r.r, e = r.g, u = r.b, o = r.a, i = void 0 === o ? 1 : o;
				return t(n) && t(e) && t(u) ? a({
					r: Number(n),
					g: Number(e),
					b: Number(u),
					a: Number(i)
				}) : null;
			}, "rgb"],
			[function(r) {
				var n = r.h, e = r.s, u = r.l, a = r.a, o = void 0 === a ? 1 : a;
				if (!t(n) || !t(e) || !t(u)) return null;
				return f(g({
					h: Number(n),
					s: Number(e),
					l: Number(u),
					a: Number(o)
				}));
			}, "hsl"],
			[function(r) {
				var n = r.h, a = r.s, o = r.v, i = r.a, s = void 0 === i ? 1 : i;
				if (!t(n) || !t(a) || !t(o)) return null;
				return b(function(r) {
					return {
						h: u(r.h),
						s: e(r.s, 0, 100),
						v: e(r.v, 0, 100),
						a: e(r.a)
					};
				}({
					h: Number(n),
					s: Number(a),
					v: Number(o),
					a: Number(s)
				}));
			}, "hsv"]
		]
	};
	N = function(r, t) {
		for (var n = 0; n < t.length; n++) {
			var e = t[n][0](r);
			if (e) return [e, t[n][1]];
		}
		return [null, void 0];
	};
	x = function(r) {
		return "string" == typeof r ? N(r.trim(), y.string) : "object" == typeof r && null !== r ? N(r, y.object) : [null, void 0];
	};
	M = function(r, t) {
		var n = c(r);
		return {
			h: n.h,
			s: e(n.s + 100 * t, 0, 100),
			l: n.l,
			a: n.a
		};
	};
	H = function(r) {
		return (299 * r.r + 587 * r.g + 114 * r.b) / 1e3 / 255;
	};
	$ = function(r, t) {
		var n = c(r);
		return {
			h: n.h,
			s: n.s,
			l: e(n.l + 100 * t, 0, 100),
			a: n.a
		};
	};
	j = function() {
		function r(r) {
			this.parsed = x(r)[0], this.rgba = this.parsed || {
				r: 0,
				g: 0,
				b: 0,
				a: 1
			};
		}
		return r.prototype.isValid = function() {
			return null !== this.parsed;
		}, r.prototype.brightness = function() {
			return n(H(this.rgba), 2);
		}, r.prototype.isDark = function() {
			return H(this.rgba) < .5;
		}, r.prototype.isLight = function() {
			return H(this.rgba) >= .5;
		}, r.prototype.toHex = function() {
			return r = o(this.rgba), t = r.r, e = r.g, u = r.b, i = (a = r.a) < 1 ? s(n(255 * a)) : "", "#" + s(t) + s(e) + s(u) + i;
			var r, t, e, u, a, i;
		}, r.prototype.toRgb = function() {
			return o(this.rgba);
		}, r.prototype.toRgbString = function() {
			return r = o(this.rgba), t = r.r, n = r.g, e = r.b, (u = r.a) < 1 ? "rgba(" + t + ", " + n + ", " + e + ", " + u + ")" : "rgb(" + t + ", " + n + ", " + e + ")";
			var r, t, n, e, u;
		}, r.prototype.toHsl = function() {
			return d(c(this.rgba));
		}, r.prototype.toHslString = function() {
			return r = d(c(this.rgba)), t = r.h, n = r.s, e = r.l, (u = r.a) < 1 ? "hsla(" + t + ", " + n + "%, " + e + "%, " + u + ")" : "hsl(" + t + ", " + n + "%, " + e + "%)";
			var r, t, n, e, u;
		}, r.prototype.toHsv = function() {
			return r = h(this.rgba), {
				h: n(r.h),
				s: n(r.s),
				v: n(r.v),
				a: n(r.a, 3)
			};
			var r;
		}, r.prototype.invert = function() {
			return w({
				r: 255 - (r = this.rgba).r,
				g: 255 - r.g,
				b: 255 - r.b,
				a: r.a
			});
			var r;
		}, r.prototype.saturate = function(r) {
			return void 0 === r && (r = .1), w(M(this.rgba, r));
		}, r.prototype.desaturate = function(r) {
			return void 0 === r && (r = .1), w(M(this.rgba, -r));
		}, r.prototype.grayscale = function() {
			return w(M(this.rgba, -1));
		}, r.prototype.lighten = function(r) {
			return void 0 === r && (r = .1), w($(this.rgba, r));
		}, r.prototype.darken = function(r) {
			return void 0 === r && (r = .1), w($(this.rgba, -r));
		}, r.prototype.rotate = function(r) {
			return void 0 === r && (r = 15), this.hue(this.hue() + r);
		}, r.prototype.alpha = function(r) {
			return "number" == typeof r ? w({
				r: (t = this.rgba).r,
				g: t.g,
				b: t.b,
				a: r
			}) : n(this.rgba.a, 3);
			var t;
		}, r.prototype.hue = function(r) {
			var t = c(this.rgba);
			return "number" == typeof r ? w({
				h: r,
				s: t.s,
				l: t.l,
				a: t.a
			}) : n(t.h);
		}, r.prototype.isEqual = function(r) {
			return this.toHex() === w(r).toHex();
		}, r;
	}();
	w = function(r) {
		return r instanceof j ? r : new j(r);
	};
	S = [];
	k = function(r) {
		r.forEach(function(r) {
			S.indexOf(r) < 0 && (r(j, y), S.push(r));
		});
	};
}));
// node_modules/.pnpm/@pixi+colord@2.9.6/node_modules/@pixi/colord/plugins/names.mjs
function names_default(e, f) {
	var a = {
		white: "#ffffff",
		bisque: "#ffe4c4",
		blue: "#0000ff",
		cadetblue: "#5f9ea0",
		chartreuse: "#7fff00",
		chocolate: "#d2691e",
		coral: "#ff7f50",
		antiquewhite: "#faebd7",
		aqua: "#00ffff",
		azure: "#f0ffff",
		whitesmoke: "#f5f5f5",
		papayawhip: "#ffefd5",
		plum: "#dda0dd",
		blanchedalmond: "#ffebcd",
		black: "#000000",
		gold: "#ffd700",
		goldenrod: "#daa520",
		gainsboro: "#dcdcdc",
		cornsilk: "#fff8dc",
		cornflowerblue: "#6495ed",
		burlywood: "#deb887",
		aquamarine: "#7fffd4",
		beige: "#f5f5dc",
		crimson: "#dc143c",
		cyan: "#00ffff",
		darkblue: "#00008b",
		darkcyan: "#008b8b",
		darkgoldenrod: "#b8860b",
		darkkhaki: "#bdb76b",
		darkgray: "#a9a9a9",
		darkgreen: "#006400",
		darkgrey: "#a9a9a9",
		peachpuff: "#ffdab9",
		darkmagenta: "#8b008b",
		darkred: "#8b0000",
		darkorchid: "#9932cc",
		darkorange: "#ff8c00",
		darkslateblue: "#483d8b",
		gray: "#808080",
		darkslategray: "#2f4f4f",
		darkslategrey: "#2f4f4f",
		deeppink: "#ff1493",
		deepskyblue: "#00bfff",
		wheat: "#f5deb3",
		firebrick: "#b22222",
		floralwhite: "#fffaf0",
		ghostwhite: "#f8f8ff",
		darkviolet: "#9400d3",
		magenta: "#ff00ff",
		green: "#008000",
		dodgerblue: "#1e90ff",
		grey: "#808080",
		honeydew: "#f0fff0",
		hotpink: "#ff69b4",
		blueviolet: "#8a2be2",
		forestgreen: "#228b22",
		lawngreen: "#7cfc00",
		indianred: "#cd5c5c",
		indigo: "#4b0082",
		fuchsia: "#ff00ff",
		brown: "#a52a2a",
		maroon: "#800000",
		mediumblue: "#0000cd",
		lightcoral: "#f08080",
		darkturquoise: "#00ced1",
		lightcyan: "#e0ffff",
		ivory: "#fffff0",
		lightyellow: "#ffffe0",
		lightsalmon: "#ffa07a",
		lightseagreen: "#20b2aa",
		linen: "#faf0e6",
		mediumaquamarine: "#66cdaa",
		lemonchiffon: "#fffacd",
		lime: "#00ff00",
		khaki: "#f0e68c",
		mediumseagreen: "#3cb371",
		limegreen: "#32cd32",
		mediumspringgreen: "#00fa9a",
		lightskyblue: "#87cefa",
		lightblue: "#add8e6",
		midnightblue: "#191970",
		lightpink: "#ffb6c1",
		mistyrose: "#ffe4e1",
		moccasin: "#ffe4b5",
		mintcream: "#f5fffa",
		lightslategray: "#778899",
		lightslategrey: "#778899",
		navajowhite: "#ffdead",
		navy: "#000080",
		mediumvioletred: "#c71585",
		powderblue: "#b0e0e6",
		palegoldenrod: "#eee8aa",
		oldlace: "#fdf5e6",
		paleturquoise: "#afeeee",
		mediumturquoise: "#48d1cc",
		mediumorchid: "#ba55d3",
		rebeccapurple: "#663399",
		lightsteelblue: "#b0c4de",
		mediumslateblue: "#7b68ee",
		thistle: "#d8bfd8",
		tan: "#d2b48c",
		orchid: "#da70d6",
		mediumpurple: "#9370db",
		purple: "#800080",
		pink: "#ffc0cb",
		skyblue: "#87ceeb",
		springgreen: "#00ff7f",
		palegreen: "#98fb98",
		red: "#ff0000",
		yellow: "#ffff00",
		slateblue: "#6a5acd",
		lavenderblush: "#fff0f5",
		peru: "#cd853f",
		palevioletred: "#db7093",
		violet: "#ee82ee",
		teal: "#008080",
		slategray: "#708090",
		slategrey: "#708090",
		aliceblue: "#f0f8ff",
		darkseagreen: "#8fbc8f",
		darkolivegreen: "#556b2f",
		greenyellow: "#adff2f",
		seagreen: "#2e8b57",
		seashell: "#fff5ee",
		tomato: "#ff6347",
		silver: "#c0c0c0",
		sienna: "#a0522d",
		lavender: "#e6e6fa",
		lightgreen: "#90ee90",
		orange: "#ffa500",
		orangered: "#ff4500",
		steelblue: "#4682b4",
		royalblue: "#4169e1",
		turquoise: "#40e0d0",
		yellowgreen: "#9acd32",
		salmon: "#fa8072",
		saddlebrown: "#8b4513",
		sandybrown: "#f4a460",
		rosybrown: "#bc8f8f",
		darksalmon: "#e9967a",
		lightgoldenrodyellow: "#fafad2",
		snow: "#fffafa",
		lightgrey: "#d3d3d3",
		lightgray: "#d3d3d3",
		dimgray: "#696969",
		dimgrey: "#696969",
		olivedrab: "#6b8e23",
		olive: "#808000"
	}, r = {};
	for (var d in a) r[a[d]] = d;
	var l = {};
	e.prototype.toName = function(f) {
		if (!(this.rgba.a || this.rgba.r || this.rgba.g || this.rgba.b)) return "transparent";
		var d, i, n = r[this.toHex()];
		if (n) return n;
		if (null == f ? void 0 : f.closest) {
			var o = this.toRgb(), t = 1 / 0, b = "black";
			if (!l.length) for (var c in a) l[c] = new e(a[c]).toRgb();
			for (var g in a) {
				var u = (d = o, i = l[g], Math.pow(d.r - i.r, 2) + Math.pow(d.g - i.g, 2) + Math.pow(d.b - i.b, 2));
				u < t && (t = u, b = g);
			}
			return b;
		}
	};
	f.string.push([function(f) {
		var r = f.toLowerCase(), d = "transparent" === r ? "#0000" : a[r];
		return d ? new e(d).toRgb() : null;
	}, "name"]);
}
var init_names = __esmMin((() => {}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/color/Color.mjs
var _Color, Color;
var init_Color = __esmMin((() => {
	init_colord();
	init_names();
	k([names_default]);
	_Color = class _Color {
		/**
		* @param {ColorSource} value - Optional value to use, if not provided, white is used.
		*/
		constructor(value = 16777215) {
			this._value = null;
			this._components = /* @__PURE__ */ new Float32Array(4);
			this._components.fill(1);
			this._int = 16777215;
			this.value = value;
		}
		/**
		* Get the red component of the color, normalized between 0 and 1.
		* @example
		* ```ts
		* const color = new Color('red');
		* console.log(color.red); // 1
		*
		* const green = new Color('#00ff00');
		* console.log(green.red); // 0
		* ```
		*/
		get red() {
			return this._components[0];
		}
		/**
		* Get the green component of the color, normalized between 0 and 1.
		* @example
		* ```ts
		* const color = new Color('lime');
		* console.log(color.green); // 1
		*
		* const red = new Color('#ff0000');
		* console.log(red.green); // 0
		* ```
		*/
		get green() {
			return this._components[1];
		}
		/**
		* Get the blue component of the color, normalized between 0 and 1.
		* @example
		* ```ts
		* const color = new Color('blue');
		* console.log(color.blue); // 1
		*
		* const yellow = new Color('#ffff00');
		* console.log(yellow.blue); // 0
		* ```
		*/
		get blue() {
			return this._components[2];
		}
		/**
		* Get the alpha component of the color, normalized between 0 and 1.
		* @example
		* ```ts
		* const color = new Color('red');
		* console.log(color.alpha); // 1 (fully opaque)
		*
		* const transparent = new Color('rgba(255, 0, 0, 0.5)');
		* console.log(transparent.alpha); // 0.5 (semi-transparent)
		* ```
		*/
		get alpha() {
			return this._components[3];
		}
		/**
		* Sets the color value and returns the instance for chaining.
		*
		* This is a chainable version of setting the `value` property.
		* @param value - The color to set. Accepts various formats:
		* - Hex strings/numbers (e.g., '#ff0000', 0xff0000)
		* - RGB/RGBA values (arrays, objects)
		* - CSS color names
		* - HSL/HSLA values
		* - HSV/HSVA values
		* @returns The Color instance for chaining
		* @example
		* ```ts
		* // Basic usage
		* const color = new Color();
		* color.setValue('#ff0000')
		*     .setAlpha(0.5)
		*     .premultiply(0.8);
		*
		* // Different formats
		* color.setValue(0xff0000);          // Hex number
		* color.setValue('#ff0000');         // Hex string
		* color.setValue([1, 0, 0]);         // RGB array
		* color.setValue([1, 0, 0, 0.5]);    // RGBA array
		* color.setValue({ r: 1, g: 0, b: 0 }); // RGB object
		*
		* // Copy from another color
		* const red = new Color('red');
		* color.setValue(red);
		* ```
		* @throws {Error} If the color value is invalid or null
		* @see {@link Color.value} For the underlying value property
		*/
		setValue(value) {
			this.value = value;
			return this;
		}
		/**
		* The current color source. This property allows getting and setting the color value
		* while preserving the original format where possible.
		* @remarks
		* When setting:
		* - Setting to a `Color` instance copies its source and components
		* - Setting to other valid sources normalizes and stores the value
		* - Setting to `null` throws an Error
		* - The color remains unchanged if normalization fails
		*
		* When getting:
		* - Returns `null` if color was modified by {@link Color.multiply} or {@link Color.premultiply}
		* - Otherwise returns the original color source
		* @example
		* ```ts
		* // Setting different color formats
		* const color = new Color();
		*
		* color.value = 0xff0000;         // Hex number
		* color.value = '#ff0000';        // Hex string
		* color.value = [1, 0, 0];        // RGB array
		* color.value = [1, 0, 0, 0.5];   // RGBA array
		* color.value = { r: 1, g: 0, b: 0 }; // RGB object
		*
		* // Copying from another color
		* const red = new Color('red');
		* color.value = red;  // Copies red's components
		*
		* // Getting the value
		* console.log(color.value);  // Returns original format
		*
		* // After modifications
		* color.multiply([0.5, 0.5, 0.5]);
		* console.log(color.value);  // Returns null
		* ```
		* @throws {Error} When attempting to set `null`
		*/
		set value(value) {
			if (value instanceof _Color) {
				this._value = this._cloneSource(value._value);
				this._int = value._int;
				this._components.set(value._components);
			} else if (value === null) throw new Error("Cannot set Color#value to null");
			else if (this._value === null || !this._isSourceEqual(this._value, value)) {
				this._value = this._cloneSource(value);
				this._normalize(this._value);
			}
		}
		get value() {
			return this._value;
		}
		/**
		* Copy a color source internally.
		* @param value - Color source
		*/
		_cloneSource(value) {
			if (typeof value === "string" || typeof value === "number" || value instanceof Number || value === null) return value;
			else if (Array.isArray(value) || ArrayBuffer.isView(value)) return value.slice(0);
			else if (typeof value === "object" && value !== null) return { ...value };
			return value;
		}
		/**
		* Equality check for color sources.
		* @param value1 - First color source
		* @param value2 - Second color source
		* @returns `true` if the color sources are equal, `false` otherwise.
		*/
		_isSourceEqual(value1, value2) {
			const type1 = typeof value1;
			if (type1 !== typeof value2) return false;
			else if (type1 === "number" || type1 === "string" || value1 instanceof Number) return value1 === value2;
			else if (Array.isArray(value1) && Array.isArray(value2) || ArrayBuffer.isView(value1) && ArrayBuffer.isView(value2)) {
				if (value1.length !== value2.length) return false;
				return value1.every((v, i) => v === value2[i]);
			} else if (value1 !== null && value2 !== null) {
				const keys1 = Object.keys(value1);
				const keys2 = Object.keys(value2);
				if (keys1.length !== keys2.length) return false;
				return keys1.every((key) => value1[key] === value2[key]);
			}
			return value1 === value2;
		}
		/**
		* Convert to a RGBA color object with normalized components (0-1).
		* @example
		* ```ts
		* import { Color } from 'pixi.js';
		*
		* // Convert colors to RGBA objects
		* new Color('white').toRgba();     // returns { r: 1, g: 1, b: 1, a: 1 }
		* new Color('#ff0000').toRgba();   // returns { r: 1, g: 0, b: 0, a: 1 }
		*
		* // With transparency
		* new Color('rgba(255,0,0,0.5)').toRgba(); // returns { r: 1, g: 0, b: 0, a: 0.5 }
		* ```
		* @returns An RGBA object with normalized components
		*/
		toRgba() {
			const [r, g, b, a] = this._components;
			return {
				r,
				g,
				b,
				a
			};
		}
		/**
		* Convert to a RGB color object with normalized components (0-1).
		*
		* Alpha component is omitted in the output.
		* @example
		* ```ts
		* import { Color } from 'pixi.js';
		*
		* // Convert colors to RGB objects
		* new Color('white').toRgb();     // returns { r: 1, g: 1, b: 1 }
		* new Color('#ff0000').toRgb();   // returns { r: 1, g: 0, b: 0 }
		*
		* // Alpha is ignored
		* new Color('rgba(255,0,0,0.5)').toRgb(); // returns { r: 1, g: 0, b: 0 }
		* ```
		* @returns An RGB object with normalized components
		*/
		toRgb() {
			const [r, g, b] = this._components;
			return {
				r,
				g,
				b
			};
		}
		/**
		* Convert to a CSS-style rgba string representation.
		*
		* RGB components are scaled to 0-255 range, alpha remains 0-1.
		* @example
		* ```ts
		* import { Color } from 'pixi.js';
		*
		* // Convert colors to RGBA strings
		* new Color('white').toRgbaString();     // returns "rgba(255,255,255,1)"
		* new Color('#ff0000').toRgbaString();   // returns "rgba(255,0,0,1)"
		*
		* // With transparency
		* new Color([1, 0, 0, 0.5]).toRgbaString(); // returns "rgba(255,0,0,0.5)"
		* ```
		* @returns A CSS-compatible rgba string
		*/
		toRgbaString() {
			const [r, g, b] = this.toUint8RgbArray();
			return `rgba(${r},${g},${b},${this.alpha})`;
		}
		/**
		* Convert to an [R, G, B] array of clamped uint8 values (0 to 255).
		* @param {number[]|Uint8Array|Uint8ClampedArray} [out] - Optional output array. If not provided,
		* a cached array will be used and returned.
		* @returns Array containing RGB components as integers between 0-255
		* @example
		* ```ts
		* // Basic usage
		* new Color('white').toUint8RgbArray(); // returns [255, 255, 255]
		* new Color('#ff0000').toUint8RgbArray(); // returns [255, 0, 0]
		*
		* // Using custom output array
		* const rgb = new Uint8Array(3);
		* new Color('blue').toUint8RgbArray(rgb); // rgb is now [0, 0, 255]
		*
		* // Using different array types
		* new Color('red').toUint8RgbArray(new Uint8ClampedArray(3)); // [255, 0, 0]
		* new Color('red').toUint8RgbArray([]); // [255, 0, 0]
		* ```
		* @remarks
		* - Output values are always clamped between 0-255
		* - Alpha component is not included in output
		* - Reuses internal cache array if no output array provided
		*/
		toUint8RgbArray(out) {
			const [r, g, b] = this._components;
			if (!this._arrayRgb) this._arrayRgb = [];
			out || (out = this._arrayRgb);
			out[0] = Math.round(r * 255);
			out[1] = Math.round(g * 255);
			out[2] = Math.round(b * 255);
			return out;
		}
		/**
		* Convert to an [R, G, B, A] array of normalized floats (numbers from 0.0 to 1.0).
		* @param {number[]|Float32Array} [out] - Optional output array. If not provided,
		* a cached array will be used and returned.
		* @returns Array containing RGBA components as floats between 0-1
		* @example
		* ```ts
		* // Basic usage
		* new Color('white').toArray();  // returns [1, 1, 1, 1]
		* new Color('red').toArray();    // returns [1, 0, 0, 1]
		*
		* // With alpha
		* new Color('rgba(255,0,0,0.5)').toArray(); // returns [1, 0, 0, 0.5]
		*
		* // Using custom output array
		* const rgba = new Float32Array(4);
		* new Color('blue').toArray(rgba); // rgba is now [0, 0, 1, 1]
		* ```
		* @remarks
		* - Output values are normalized between 0-1
		* - Includes alpha component as the fourth value
		* - Reuses internal cache array if no output array provided
		*/
		toArray(out) {
			if (!this._arrayRgba) this._arrayRgba = [];
			out || (out = this._arrayRgba);
			const [r, g, b, a] = this._components;
			out[0] = r;
			out[1] = g;
			out[2] = b;
			out[3] = a;
			return out;
		}
		/**
		* Convert to an [R, G, B] array of normalized floats (numbers from 0.0 to 1.0).
		* @param {number[]|Float32Array} [out] - Optional output array. If not provided,
		* a cached array will be used and returned.
		* @returns Array containing RGB components as floats between 0-1
		* @example
		* ```ts
		* // Basic usage
		* new Color('white').toRgbArray(); // returns [1, 1, 1]
		* new Color('red').toRgbArray();   // returns [1, 0, 0]
		*
		* // Using custom output array
		* const rgb = new Float32Array(3);
		* new Color('blue').toRgbArray(rgb); // rgb is now [0, 0, 1]
		* ```
		* @remarks
		* - Output values are normalized between 0-1
		* - Alpha component is omitted from output
		* - Reuses internal cache array if no output array provided
		*/
		toRgbArray(out) {
			if (!this._arrayRgb) this._arrayRgb = [];
			out || (out = this._arrayRgb);
			const [r, g, b] = this._components;
			out[0] = r;
			out[1] = g;
			out[2] = b;
			return out;
		}
		/**
		* Convert to a hexadecimal number.
		* @returns The color as a 24-bit RGB integer
		* @example
		* ```ts
		* // Basic usage
		* new Color('white').toNumber(); // returns 0xffffff
		* new Color('red').toNumber();   // returns 0xff0000
		*
		* // Store as hex
		* const color = new Color('blue');
		* const hex = color.toNumber(); // 0x0000ff
		* ```
		*/
		toNumber() {
			return this._int;
		}
		/**
		* Convert to a BGR number.
		*
		* Useful for platforms that expect colors in BGR format.
		* @returns The color as a 24-bit BGR integer
		* @example
		* ```ts
		* // Convert RGB to BGR
		* new Color(0xffcc99).toBgrNumber(); // returns 0x99ccff
		*
		* // Common use case: platform-specific color format
		* const color = new Color('orange');
		* const bgrColor = color.toBgrNumber(); // Color with swapped R/B channels
		* ```
		* @remarks
		* This swaps the red and blue channels compared to the normal RGB format:
		* - RGB 0xRRGGBB becomes BGR 0xBBGGRR
		*/
		toBgrNumber() {
			const [r, g, b] = this.toUint8RgbArray();
			return (b << 16) + (g << 8) + r;
		}
		/**
		* Convert to a hexadecimal number in little endian format (e.g., BBGGRR).
		*
		* Useful for platforms that expect colors in little endian byte order.
		* @example
		* ```ts
		* import { Color } from 'pixi.js';
		*
		* // Convert RGB color to little endian format
		* new Color(0xffcc99).toLittleEndianNumber(); // returns 0x99ccff
		*
		* // Common use cases:
		* const color = new Color('orange');
		* const leColor = color.toLittleEndianNumber(); // Swaps byte order for LE systems
		*
		* // Multiple conversions
		* const colors = {
		*     normal: 0xffcc99,
		*     littleEndian: new Color(0xffcc99).toLittleEndianNumber(), // 0x99ccff
		*     backToNormal: new Color(0x99ccff).toLittleEndianNumber()  // 0xffcc99
		* };
		* ```
		* @remarks
		* - Swaps R and B channels in the color value
		* - RGB 0xRRGGBB becomes 0xBBGGRR
		* - Useful for systems that use little endian byte order
		* - Can be used to convert back and forth between formats
		* @returns The color as a number in little endian format (BBGGRR)
		* @see {@link Color.toBgrNumber} For BGR format without byte swapping
		*/
		toLittleEndianNumber() {
			const value = this._int;
			return (value >> 16) + (value & 65280) + ((value & 255) << 16);
		}
		/**
		* Multiply with another color.
		*
		* This action is destructive and modifies the original color.
		* @param {ColorSource} value - The color to multiply by. Accepts any valid color format:
		* - Hex strings/numbers (e.g., '#ff0000', 0xff0000)
		* - RGB/RGBA arrays ([1, 0, 0], [1, 0, 0, 1])
		* - Color objects ({ r: 1, g: 0, b: 0 })
		* - CSS color names ('red', 'blue')
		* @returns this - The Color instance for chaining
		* @example
		* ```ts
		* // Basic multiplication
		* const color = new Color('#ff0000');
		* color.multiply(0x808080); // 50% darker red
		*
		* // With transparency
		* color.multiply([1, 1, 1, 0.5]); // 50% transparent
		*
		* // Chain operations
		* color
		*     .multiply('#808080')
		*     .multiply({ r: 1, g: 1, b: 1, a: 0.5 });
		* ```
		* @remarks
		* - Multiplies each RGB component and alpha separately
		* - Values are clamped between 0-1
		* - Original color format is lost (value becomes null)
		* - Operation cannot be undone
		*/
		multiply(value) {
			const [r, g, b, a] = _Color._temp.setValue(value)._components;
			this._components[0] *= r;
			this._components[1] *= g;
			this._components[2] *= b;
			this._components[3] *= a;
			this._refreshInt();
			this._value = null;
			return this;
		}
		/**
		* Converts color to a premultiplied alpha format.
		*
		* This action is destructive and modifies the original color.
		* @param alpha - The alpha value to multiply by (0-1)
		* @param {boolean} [applyToRGB=true] - Whether to premultiply RGB channels
		* @returns {Color} The Color instance for chaining
		* @example
		* ```ts
		* // Basic premultiplication
		* const color = new Color('red');
		* color.premultiply(0.5); // 50% transparent red with premultiplied RGB
		*
		* // Alpha only (RGB unchanged)
		* color.premultiply(0.5, false); // 50% transparent, original RGB
		*
		* // Chain with other operations
		* color
		*     .multiply(0x808080)
		*     .premultiply(0.5)
		*     .toNumber();
		* ```
		* @remarks
		* - RGB channels are multiplied by alpha when applyToRGB is true
		* - Alpha is always set to the provided value
		* - Values are clamped between 0-1
		* - Original color format is lost (value becomes null)
		* - Operation cannot be undone
		*/
		premultiply(alpha, applyToRGB = true) {
			if (applyToRGB) {
				this._components[0] *= alpha;
				this._components[1] *= alpha;
				this._components[2] *= alpha;
			}
			this._components[3] = alpha;
			this._refreshInt();
			this._value = null;
			return this;
		}
		/**
		* Returns the color as a 32-bit premultiplied alpha integer.
		*
		* Format: 0xAARRGGBB
		* @param {number} alpha - The alpha value to multiply by (0-1)
		* @param {boolean} [applyToRGB=true] - Whether to premultiply RGB channels
		* @returns {number} The premultiplied color as a 32-bit integer
		* @example
		* ```ts
		* // Convert to premultiplied format
		* const color = new Color('red');
		*
		* // Full opacity (0xFFRRGGBB)
		* color.toPremultiplied(1.0); // 0xFFFF0000
		*
		* // 50% transparency with premultiplied RGB
		* color.toPremultiplied(0.5); // 0x7F7F0000
		*
		* // 50% transparency without RGB premultiplication
		* color.toPremultiplied(0.5, false); // 0x7FFF0000
		* ```
		* @remarks
		* - Returns full opacity (0xFF000000) when alpha is 1.0
		* - Returns 0 when alpha is 0.0 and applyToRGB is true
		* - RGB values are rounded during premultiplication
		*/
		toPremultiplied(alpha, applyToRGB = true) {
			if (alpha === 1) return (255 << 24) + this._int;
			if (alpha === 0) return applyToRGB ? 0 : this._int;
			let r = this._int >> 16 & 255;
			let g = this._int >> 8 & 255;
			let b = this._int & 255;
			if (applyToRGB) {
				r = r * alpha + .5 | 0;
				g = g * alpha + .5 | 0;
				b = b * alpha + .5 | 0;
			}
			return (alpha * 255 << 24) + (r << 16) + (g << 8) + b;
		}
		/**
		* Convert to a hexadecimal string (6 characters).
		* @returns A CSS-compatible hex color string (e.g., "#ff0000")
		* @example
		* ```ts
		* import { Color } from 'pixi.js';
		*
		* // Basic colors
		* new Color('red').toHex();    // returns "#ff0000"
		* new Color('white').toHex();  // returns "#ffffff"
		* new Color('black').toHex();  // returns "#000000"
		*
		* // From different formats
		* new Color(0xff0000).toHex(); // returns "#ff0000"
		* new Color([1, 0, 0]).toHex(); // returns "#ff0000"
		* new Color({ r: 1, g: 0, b: 0 }).toHex(); // returns "#ff0000"
		* ```
		* @remarks
		* - Always returns a 6-character hex string
		* - Includes leading "#" character
		* - Alpha channel is ignored
		* - Values are rounded to nearest hex value
		*/
		toHex() {
			const hexString = this._int.toString(16);
			return `#${"000000".substring(0, 6 - hexString.length) + hexString}`;
		}
		/**
		* Convert to a hexadecimal string with alpha (8 characters).
		* @returns A CSS-compatible hex color string with alpha (e.g., "#ff0000ff")
		* @example
		* ```ts
		* import { Color } from 'pixi.js';
		*
		* // Fully opaque colors
		* new Color('red').toHexa();   // returns "#ff0000ff"
		* new Color('white').toHexa(); // returns "#ffffffff"
		*
		* // With transparency
		* new Color('rgba(255, 0, 0, 0.5)').toHexa(); // returns "#ff00007f"
		* new Color([1, 0, 0, 0]).toHexa(); // returns "#ff000000"
		* ```
		* @remarks
		* - Returns an 8-character hex string
		* - Includes leading "#" character
		* - Alpha is encoded in last two characters
		* - Values are rounded to nearest hex value
		*/
		toHexa() {
			const alphaString = Math.round(this._components[3] * 255).toString(16);
			return this.toHex() + "00".substring(0, 2 - alphaString.length) + alphaString;
		}
		/**
		* Set alpha (transparency) value while preserving color components.
		*
		* Provides a chainable interface for setting alpha.
		* @param alpha - Alpha value between 0 (fully transparent) and 1 (fully opaque)
		* @returns The Color instance for chaining
		* @example
		* ```ts
		* // Basic alpha setting
		* const color = new Color('red');
		* color.setAlpha(0.5);  // 50% transparent red
		*
		* // Chain with other operations
		* color
		*     .setValue('#ff0000')
		*     .setAlpha(0.8)    // 80% opaque
		*     .premultiply(0.5); // Further modify alpha
		*
		* // Reset to fully opaque
		* color.setAlpha(1);
		* ```
		* @remarks
		* - Alpha value is clamped between 0-1
		* - Can be chained with other color operations
		*/
		setAlpha(alpha) {
			this._components[3] = this._clamp(alpha);
			this._value = null;
			return this;
		}
		/**
		* Normalize the input value into rgba
		* @param value - Input value
		*/
		_normalize(value) {
			let r;
			let g;
			let b;
			let a;
			if ((typeof value === "number" || value instanceof Number) && value >= 0 && value <= 16777215) {
				const int = value;
				r = (int >> 16 & 255) / 255;
				g = (int >> 8 & 255) / 255;
				b = (int & 255) / 255;
				a = 1;
			} else if ((Array.isArray(value) || value instanceof Float32Array) && value.length >= 3 && value.length <= 4) {
				value = this._clamp(value);
				[r, g, b, a = 1] = value;
			} else if ((value instanceof Uint8Array || value instanceof Uint8ClampedArray) && value.length >= 3 && value.length <= 4) {
				value = this._clamp(value, 0, 255);
				[r, g, b, a = 255] = value;
				r /= 255;
				g /= 255;
				b /= 255;
				a /= 255;
			} else if (typeof value === "string" || typeof value === "object") {
				if (typeof value === "string") {
					const match = _Color.HEX_PATTERN.exec(value);
					if (match) value = `#${match[2]}`;
				}
				const color = w(value);
				if (color.isValid()) {
					({r, g, b, a} = color.rgba);
					r /= 255;
					g /= 255;
					b /= 255;
				}
			}
			if (r !== void 0) {
				this._components[0] = r;
				this._components[1] = g;
				this._components[2] = b;
				this._components[3] = a;
				this._refreshInt();
			} else throw new Error(`Unable to convert color ${value}`);
		}
		/** Refresh the internal color rgb number */
		_refreshInt() {
			this._clamp(this._components);
			const [r, g, b] = this._components;
			this._int = (r * 255 << 16) + (g * 255 << 8) + (b * 255 | 0);
		}
		/**
		* Clamps values to a range. Will override original values
		* @param value - Value(s) to clamp
		* @param min - Minimum value
		* @param max - Maximum value
		*/
		_clamp(value, min = 0, max = 1) {
			if (typeof value === "number") return Math.min(Math.max(value, min), max);
			value.forEach((v, i) => {
				value[i] = Math.min(Math.max(v, min), max);
			});
			return value;
		}
		/**
		* Check if a value can be interpreted as a valid color format.
		* Supports all color formats that can be used with the Color class.
		* @param value - Value to check
		* @returns True if the value can be used as a color
		* @example
		* ```ts
		* import { Color } from 'pixi.js';
		*
		* // CSS colors and hex values
		* Color.isColorLike('red');          // true
		* Color.isColorLike('#ff0000');      // true
		* Color.isColorLike(0xff0000);       // true
		*
		* // Arrays (RGB/RGBA)
		* Color.isColorLike([1, 0, 0]);      // true
		* Color.isColorLike([1, 0, 0, 0.5]); // true
		*
		* // TypedArrays
		* Color.isColorLike(new Float32Array([1, 0, 0]));          // true
		* Color.isColorLike(new Uint8Array([255, 0, 0]));          // true
		* Color.isColorLike(new Uint8ClampedArray([255, 0, 0]));   // true
		*
		* // Object formats
		* Color.isColorLike({ r: 1, g: 0, b: 0 });            // true (RGB)
		* Color.isColorLike({ r: 1, g: 0, b: 0, a: 0.5 });    // true (RGBA)
		* Color.isColorLike({ h: 0, s: 100, l: 50 });         // true (HSL)
		* Color.isColorLike({ h: 0, s: 100, l: 50, a: 0.5 }); // true (HSLA)
		* Color.isColorLike({ h: 0, s: 100, v: 100 });        // true (HSV)
		* Color.isColorLike({ h: 0, s: 100, v: 100, a: 0.5 });// true (HSVA)
		*
		* // Color instances
		* Color.isColorLike(new Color('red')); // true
		*
		* // Invalid values
		* Color.isColorLike(null);           // false
		* Color.isColorLike(undefined);      // false
		* Color.isColorLike({});             // false
		* Color.isColorLike([]);             // false
		* Color.isColorLike('not-a-color');  // false
		* ```
		* @remarks
		* Checks for the following formats:
		* - Numbers (0x000000 to 0xffffff)
		* - CSS color strings
		* - RGB/RGBA arrays and objects
		* - HSL/HSLA objects
		* - HSV/HSVA objects
		* - TypedArrays (Float32Array, Uint8Array, Uint8ClampedArray)
		* - Color instances
		* @see {@link ColorSource} For supported color format types
		* @see {@link Color.setValue} For setting color values
		* @category utility
		*/
		static isColorLike(value) {
			return typeof value === "number" || typeof value === "string" || value instanceof Number || value instanceof _Color || Array.isArray(value) || value instanceof Uint8Array || value instanceof Uint8ClampedArray || value instanceof Float32Array || value.r !== void 0 && value.g !== void 0 && value.b !== void 0 || value.r !== void 0 && value.g !== void 0 && value.b !== void 0 && value.a !== void 0 || value.h !== void 0 && value.s !== void 0 && value.l !== void 0 || value.h !== void 0 && value.s !== void 0 && value.l !== void 0 && value.a !== void 0 || value.h !== void 0 && value.s !== void 0 && value.v !== void 0 || value.h !== void 0 && value.s !== void 0 && value.v !== void 0 && value.a !== void 0;
		}
	};
	/**
	* Static shared Color instance used for utility operations. This is a singleton color object
	* that can be reused to avoid creating unnecessary Color instances.
	* > [!IMPORTANT] You should be careful when using this shared instance, as it is mutable and can be
	* > changed by any code that uses it.
	* >
	* > It is best used for one-off color operations or temporary transformations.
	* > For persistent colors, create your own Color instance instead.
	* @example
	* ```ts
	* import { Color } from 'pixi.js';
	*
	* // Use shared instance for one-off color operations
	* Color.shared.setValue(0xff0000);
	* const redHex = Color.shared.toHex();     // "#ff0000"
	* const redRgb = Color.shared.toRgbArray(); // [1, 0, 0]
	*
	* // Temporary color transformations
	* const colorNumber = Color.shared
	*     .setValue('#ff0000')     // Set to red
	*     .setAlpha(0.5)          // Make semi-transparent
	*     .premultiply(0.8)       // Apply premultiplication
	*     .toNumber();            // Convert to number
	*
	* // Chain multiple operations
	* const result = Color.shared
	*     .setValue(someColor)
	*     .multiply(tintColor)
	*     .toPremultiplied(alpha);
	* ```
	* @remarks
	* - This is a shared instance - be careful about multiple code paths using it simultaneously
	* - Use for temporary color operations to avoid allocating new Color instances
	* - The value is preserved between operations, so reset if needed
	* - For persistent colors, create your own Color instance instead
	*/
	_Color.shared = new _Color();
	/**
	* Temporary Color object for static uses internally.
	* As to not conflict with Color.shared.
	* @ignore
	*/
	_Color._temp = new _Color();
	/** Pattern for hex strings */
	_Color.HEX_PATTERN = /^(#|0x)?(([a-f0-9]{3}){1,2}([a-f0-9]{2})?)$/i;
	Color = _Color;
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/culling/cullingMixin.mjs
var cullingMixin;
var init_cullingMixin = __esmMin((() => {
	cullingMixin = {
		cullArea: null,
		cullable: false,
		cullableChildren: true
	};
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/maths/misc/const.mjs
var PI_2, RAD_TO_DEG, DEG_TO_RAD;
var init_const$3 = __esmMin((() => {
	PI_2 = Math.PI * 2;
	RAD_TO_DEG = 180 / Math.PI;
	DEG_TO_RAD = Math.PI / 180;
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/maths/point/Point.mjs
var Point, tempPoint;
var init_Point = __esmMin((() => {
	Point = class Point {
		/**
		* Creates a new `Point`
		* @param {number} [x=0] - position of the point on the x axis
		* @param {number} [y=0] - position of the point on the y axis
		*/
		constructor(x = 0, y = 0) {
			/**
			* Position of the point on the x axis
			* @example
			* ```ts
			* // Set x position
			* const point = new Point();
			* point.x = 100;
			*
			* // Use in calculations
			* const width = rightPoint.x - leftPoint.x;
			* ```
			*/
			this.x = 0;
			/**
			* Position of the point on the y axis
			* @example
			* ```ts
			* // Set y position
			* const point = new Point();
			* point.y = 200;
			*
			* // Use in calculations
			* const height = bottomPoint.y - topPoint.y;
			* ```
			*/
			this.y = 0;
			this.x = x;
			this.y = y;
		}
		/**
		* Creates a clone of this point, which is a new instance with the same `x` and `y` values.
		* @example
		* ```ts
		* // Basic point cloning
		* const original = new Point(100, 200);
		* const copy = original.clone();
		*
		* // Clone and modify
		* const modified = original.clone();
		* modified.set(300, 400);
		*
		* // Verify independence
		* console.log(original); // Point(100, 200)
		* console.log(modified); // Point(300, 400)
		* ```
		* @remarks
		* - Creates new Point instance
		* - Deep copies x and y values
		* - Independent from original
		* - Useful for preserving values
		* @returns A clone of this point
		* @see {@link Point.copyFrom} For copying into existing point
		* @see {@link Point.copyTo} For copying to existing point
		*/
		clone() {
			return new Point(this.x, this.y);
		}
		/**
		* Copies x and y from the given point into this point.
		* @example
		* ```ts
		* // Basic copying
		* const source = new Point(100, 200);
		* const target = new Point();
		* target.copyFrom(source);
		*
		* // Copy and chain operations
		* const point = new Point()
		*     .copyFrom(source)
		*     .set(x + 50, y + 50);
		*
		* // Copy from any PointData
		* const data = { x: 10, y: 20 };
		* point.copyFrom(data);
		* ```
		* @param p - The point to copy from
		* @returns The point instance itself
		* @see {@link Point.copyTo} For copying to another point
		* @see {@link Point.clone} For creating new point copy
		*/
		copyFrom(p) {
			this.set(p.x, p.y);
			return this;
		}
		/**
		* Copies this point's x and y into the given point.
		* @example
		* ```ts
		* // Basic copying
		* const source = new Point(100, 200);
		* const target = new Point();
		* source.copyTo(target);
		* ```
		* @param p - The point to copy to. Can be any type that is or extends `PointLike`
		* @returns The point (`p`) with values updated
		* @see {@link Point.copyFrom} For copying from another point
		* @see {@link Point.clone} For creating new point copy
		*/
		copyTo(p) {
			p.set(this.x, this.y);
			return p;
		}
		/**
		* Checks if another point is equal to this point.
		*
		* Compares x and y values using strict equality.
		* @example
		* ```ts
		* // Basic equality check
		* const p1 = new Point(100, 200);
		* const p2 = new Point(100, 200);
		* console.log(p1.equals(p2)); // true
		*
		* // Compare with PointData
		* const data = { x: 100, y: 200 };
		* console.log(p1.equals(data)); // true
		*
		* // Check different points
		* const p3 = new Point(200, 300);
		* console.log(p1.equals(p3)); // false
		* ```
		* @param p - The point to check
		* @returns `true` if both `x` and `y` are equal
		* @see {@link Point.copyFrom} For making points equal
		* @see {@link PointData} For point data interface
		*/
		equals(p) {
			return p.x === this.x && p.y === this.y;
		}
		/**
		* Sets the point to a new x and y position.
		*
		* If y is omitted, both x and y will be set to x.
		* @example
		* ```ts
		* // Basic position setting
		* const point = new Point();
		* point.set(100, 200);
		*
		* // Set both x and y to same value
		* point.set(50); // x=50, y=50
		*
		* // Chain with other operations
		* point
		*     .set(10, 20)
		*     .copyTo(otherPoint);
		* ```
		* @param x - Position on the x axis
		* @param y - Position on the y axis, defaults to x
		* @returns The point instance itself
		* @see {@link Point.copyFrom} For copying from another point
		* @see {@link Point.equals} For comparing positions
		*/
		set(x = 0, y = x) {
			this.x = x;
			this.y = y;
			return this;
		}
		toString() {
			return `[pixi.js/math:Point x=${this.x} y=${this.y}]`;
		}
		/**
		* A static Point object with `x` and `y` values of `0`.
		*
		* This shared instance is reset to zero values when accessed.
		*
		* > [!IMPORTANT] This point is shared and temporary. Do not store references to it.
		* @example
		* ```ts
		* // Use for temporary calculations
		* const tempPoint = Point.shared;
		* tempPoint.set(100, 200);
		* matrix.apply(tempPoint);
		*
		* // Will be reset to (0,0) on next access
		* const fresh = Point.shared; // x=0, y=0
		* ```
		* @readonly
		* @returns A fresh zeroed point for temporary use
		* @see {@link Point.constructor} For creating new points
		* @see {@link PointData} For basic point interface
		*/
		static get shared() {
			tempPoint.x = 0;
			tempPoint.y = 0;
			return tempPoint;
		}
	};
	tempPoint = new Point();
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/maths/matrix/Matrix.mjs
var Matrix, tempMatrix$2, identityMatrix;
var init_Matrix = __esmMin((() => {
	init_const$3();
	init_Point();
	Matrix = class Matrix {
		/**
		* @param a - x scale
		* @param b - y skew
		* @param c - x skew
		* @param d - y scale
		* @param tx - x translation
		* @param ty - y translation
		*/
		constructor(a = 1, b = 0, c = 0, d = 1, tx = 0, ty = 0) {
			/**
			* Array representation of the matrix.
			* Only populated when `toArray()` is called.
			* @default null
			* @see {@link Matrix.toArray} For filling this array
			*/
			this.array = null;
			this.a = a;
			this.b = b;
			this.c = c;
			this.d = d;
			this.tx = tx;
			this.ty = ty;
		}
		/**
		* Creates a Matrix object based on the given array.
		* Populates matrix components from a flat array in column-major order.
		*
		* > [!NOTE] Array mapping order:
		* > ```
		* > array[0] = a  (x scale)
		* > array[1] = b  (y skew)
		* > array[2] = tx (x translation)
		* > array[3] = c  (x skew)
		* > array[4] = d  (y scale)
		* > array[5] = ty (y translation)
		* > ```
		* @example
		* ```ts
		* // Create matrix from array
		* const matrix = new Matrix();
		* matrix.fromArray([
		*     2, 0,  100,  // a, b, tx
		*     0, 2,  100   // c, d, ty
		* ]);
		*
		* // Create matrix from typed array
		* const float32Array = new Float32Array([
		*     1, 0, 0,     // Scale x1, no skew
		*     0, 1, 0      // No skew, scale x1
		* ]);
		* matrix.fromArray(float32Array);
		* ```
		* @param array - The array to populate the matrix from
		* @see {@link Matrix.toArray} For converting matrix to array
		* @see {@link Matrix.set} For setting values directly
		*/
		fromArray(array) {
			this.a = array[0];
			this.b = array[1];
			this.c = array[3];
			this.d = array[4];
			this.tx = array[2];
			this.ty = array[5];
		}
		/**
		* Sets the matrix properties directly.
		* All matrix components can be set in one call.
		* @example
		* ```ts
		* // Set to identity matrix
		* matrix.set(1, 0, 0, 1, 0, 0);
		*
		* // Set to scale matrix
		* matrix.set(2, 0, 0, 2, 0, 0); // Scale 2x
		*
		* // Set to translation matrix
		* matrix.set(1, 0, 0, 1, 100, 50); // Move 100,50
		* ```
		* @param a - Scale on x axis
		* @param b - Shear on y axis
		* @param c - Shear on x axis
		* @param d - Scale on y axis
		* @param tx - Translation on x axis
		* @param ty - Translation on y axis
		* @returns This matrix. Good for chaining method calls.
		* @see {@link Matrix.identity} For resetting to identity
		* @see {@link Matrix.fromArray} For setting from array
		*/
		set(a, b, c, d, tx, ty) {
			this.a = a;
			this.b = b;
			this.c = c;
			this.d = d;
			this.tx = tx;
			this.ty = ty;
			return this;
		}
		/**
		* Creates an array from the current Matrix object.
		*
		* > [!NOTE] The array format is:
		* > ```
		* > Non-transposed:
		* > [a, c, tx,
		* > b, d, ty,
		* > 0, 0, 1]
		* >
		* > Transposed:
		* > [a, b, 0,
		* > c, d, 0,
		* > tx,ty,1]
		* > ```
		* @example
		* ```ts
		* // Basic array conversion
		* const matrix = new Matrix(2, 0, 0, 2, 100, 100);
		* const array = matrix.toArray();
		*
		* // Using existing array
		* const float32Array = new Float32Array(9);
		* matrix.toArray(false, float32Array);
		*
		* // Get transposed array
		* const transposed = matrix.toArray(true);
		* ```
		* @param transpose - Whether to transpose the matrix
		* @param out - Optional Float32Array to store the result
		* @returns The array containing the matrix values
		* @see {@link Matrix.fromArray} For creating matrix from array
		* @see {@link Matrix.array} For cached array storage
		*/
		toArray(transpose, out) {
			if (!this.array) this.array = /* @__PURE__ */ new Float32Array(9);
			const array = out || this.array;
			if (transpose) {
				array[0] = this.a;
				array[1] = this.b;
				array[2] = 0;
				array[3] = this.c;
				array[4] = this.d;
				array[5] = 0;
				array[6] = this.tx;
				array[7] = this.ty;
				array[8] = 1;
			} else {
				array[0] = this.a;
				array[1] = this.c;
				array[2] = this.tx;
				array[3] = this.b;
				array[4] = this.d;
				array[5] = this.ty;
				array[6] = 0;
				array[7] = 0;
				array[8] = 1;
			}
			return array;
		}
		/**
		* Get a new position with the current transformation applied.
		*
		* Can be used to go from a child's coordinate space to the world coordinate space. (e.g. rendering)
		* @example
		* ```ts
		* // Basic point transformation
		* const matrix = new Matrix().translate(100, 50).rotate(Math.PI / 4);
		* const point = new Point(10, 20);
		* const transformed = matrix.apply(point);
		*
		* // Reuse existing point
		* const output = new Point();
		* matrix.apply(point, output);
		* ```
		* @param pos - The origin point to transform
		* @param newPos - Optional point to store the result
		* @returns The transformed point
		* @see {@link Matrix.applyInverse} For inverse transformation
		* @see {@link Point} For point operations
		*/
		apply(pos, newPos) {
			newPos = newPos || new Point();
			const x = pos.x;
			const y = pos.y;
			newPos.x = this.a * x + this.c * y + this.tx;
			newPos.y = this.b * x + this.d * y + this.ty;
			return newPos;
		}
		/**
		* Get a new position with the inverse of the current transformation applied.
		*
		* Can be used to go from the world coordinate space to a child's coordinate space. (e.g. input)
		* @example
		* ```ts
		* // Basic inverse transformation
		* const matrix = new Matrix().translate(100, 50).rotate(Math.PI / 4);
		* const worldPoint = new Point(150, 100);
		* const localPoint = matrix.applyInverse(worldPoint);
		*
		* // Reuse existing point
		* const output = new Point();
		* matrix.applyInverse(worldPoint, output);
		*
		* // Convert mouse position to local space
		* const mousePoint = new Point(mouseX, mouseY);
		* const localMouse = matrix.applyInverse(mousePoint);
		* ```
		* @param pos - The origin point to inverse-transform
		* @param newPos - Optional point to store the result
		* @returns The inverse-transformed point
		* @see {@link Matrix.apply} For forward transformation
		* @see {@link Matrix.invert} For getting inverse matrix
		*/
		applyInverse(pos, newPos) {
			newPos = newPos || new Point();
			const a = this.a;
			const b = this.b;
			const c = this.c;
			const d = this.d;
			const tx = this.tx;
			const ty = this.ty;
			const id = 1 / (a * d + c * -b);
			const x = pos.x;
			const y = pos.y;
			newPos.x = d * id * x + -c * id * y + (ty * c - tx * d) * id;
			newPos.y = a * id * y + -b * id * x + (-ty * a + tx * b) * id;
			return newPos;
		}
		/**
		* Translates the matrix on the x and y axes.
		* Adds to the position values while preserving scale, rotation and skew.
		* @example
		* ```ts
		* // Basic translation
		* const matrix = new Matrix();
		* matrix.translate(100, 50); // Move right 100, down 50
		*
		* // Chain with other transformations
		* matrix
		*     .scale(2, 2)
		*     .translate(100, 0)
		*     .rotate(Math.PI / 4);
		* ```
		* @param x - How much to translate on the x axis
		* @param y - How much to translate on the y axis
		* @returns This matrix. Good for chaining method calls.
		* @see {@link Matrix.set} For setting position directly
		* @see {@link Matrix.setTransform} For complete transform setup
		*/
		translate(x, y) {
			this.tx += x;
			this.ty += y;
			return this;
		}
		/**
		* Applies a scale transformation to the matrix.
		* Multiplies the scale values with existing matrix components.
		* @example
		* ```ts
		* // Basic scaling
		* const matrix = new Matrix();
		* matrix.scale(2, 3); // Scale 2x horizontally, 3x vertically
		*
		* // Chain with other transformations
		* matrix
		*     .translate(100, 100)
		*     .scale(2, 2)     // Scales after translation
		*     .rotate(Math.PI / 4);
		* ```
		* @param x - The amount to scale horizontally
		* @param y - The amount to scale vertically
		* @returns This matrix. Good for chaining method calls.
		* @see {@link Matrix.setTransform} For setting scale directly
		* @see {@link Matrix.append} For combining transformations
		*/
		scale(x, y) {
			this.a *= x;
			this.d *= y;
			this.c *= x;
			this.b *= y;
			this.tx *= x;
			this.ty *= y;
			return this;
		}
		/**
		* Applies a rotation transformation to the matrix.
		*
		* Rotates around the origin (0,0) by the given angle in radians.
		* @example
		* ```ts
		* // Basic rotation
		* const matrix = new Matrix();
		* matrix.rotate(Math.PI / 4); // Rotate 45 degrees
		*
		* // Chain with other transformations
		* matrix
		*     .translate(100, 100) // Move to rotation center
		*     .rotate(Math.PI)     // Rotate 180 degrees
		*     .scale(2, 2);        // Scale after rotation
		*
		* // Common angles
		* matrix.rotate(Math.PI / 2);  // 90 degrees
		* matrix.rotate(Math.PI);      // 180 degrees
		* matrix.rotate(Math.PI * 2);  // 360 degrees
		* ```
		* @remarks
		* - Rotates around origin point (0,0)
		* - Affects position if translation was set
		* - Uses counter-clockwise rotation
		* - Order of operations matters when chaining
		* @param angle - The angle in radians
		* @returns This matrix. Good for chaining method calls.
		* @see {@link Matrix.setTransform} For setting rotation directly
		* @see {@link Matrix.append} For combining transformations
		*/
		rotate(angle) {
			const cos = Math.cos(angle);
			const sin = Math.sin(angle);
			const a1 = this.a;
			const c1 = this.c;
			const tx1 = this.tx;
			this.a = a1 * cos - this.b * sin;
			this.b = a1 * sin + this.b * cos;
			this.c = c1 * cos - this.d * sin;
			this.d = c1 * sin + this.d * cos;
			this.tx = tx1 * cos - this.ty * sin;
			this.ty = tx1 * sin + this.ty * cos;
			return this;
		}
		/**
		* Appends the given Matrix to this Matrix.
		* Combines two matrices by multiplying them together: this = this * matrix
		* @example
		* ```ts
		* // Basic matrix combination
		* const matrix = new Matrix();
		* const other = new Matrix().translate(100, 0).rotate(Math.PI / 4);
		* matrix.append(other);
		* ```
		* @remarks
		* - Order matters: A.append(B) !== B.append(A)
		* - Modifies current matrix
		* - Preserves transformation order
		* - Commonly used for combining transforms
		* @param matrix - The matrix to append
		* @returns This matrix. Good for chaining method calls.
		* @see {@link Matrix.prepend} For prepending transformations
		* @see {@link Matrix.appendFrom} For appending two external matrices
		*/
		append(matrix) {
			const a1 = this.a;
			const b1 = this.b;
			const c1 = this.c;
			const d1 = this.d;
			this.a = matrix.a * a1 + matrix.b * c1;
			this.b = matrix.a * b1 + matrix.b * d1;
			this.c = matrix.c * a1 + matrix.d * c1;
			this.d = matrix.c * b1 + matrix.d * d1;
			this.tx = matrix.tx * a1 + matrix.ty * c1 + this.tx;
			this.ty = matrix.tx * b1 + matrix.ty * d1 + this.ty;
			return this;
		}
		/**
		* Appends two matrices and sets the result to this matrix.
		* Performs matrix multiplication: this = A * B
		* @example
		* ```ts
		* // Basic matrix multiplication
		* const result = new Matrix();
		* const matrixA = new Matrix().scale(2, 2);
		* const matrixB = new Matrix().rotate(Math.PI / 4);
		* result.appendFrom(matrixA, matrixB);
		* ```
		* @remarks
		* - Order matters: A * B !== B * A
		* - Creates a new transformation from two others
		* - More efficient than append() for multiple operations
		* - Does not modify input matrices
		* @param a - The first matrix to multiply
		* @param b - The second matrix to multiply
		* @returns This matrix. Good for chaining method calls.
		* @see {@link Matrix.append} For single matrix combination
		* @see {@link Matrix.prepend} For reverse order multiplication
		*/
		appendFrom(a, b) {
			const a1 = a.a;
			const b1 = a.b;
			const c1 = a.c;
			const d1 = a.d;
			const tx = a.tx;
			const ty = a.ty;
			const a2 = b.a;
			const b2 = b.b;
			const c2 = b.c;
			const d2 = b.d;
			this.a = a1 * a2 + b1 * c2;
			this.b = a1 * b2 + b1 * d2;
			this.c = c1 * a2 + d1 * c2;
			this.d = c1 * b2 + d1 * d2;
			this.tx = tx * a2 + ty * c2 + b.tx;
			this.ty = tx * b2 + ty * d2 + b.ty;
			return this;
		}
		/**
		* Sets the matrix based on all the available properties.
		* Combines position, scale, rotation, skew and pivot in a single operation.
		* @example
		* ```ts
		* // Basic transform setup
		* const matrix = new Matrix();
		* matrix.setTransform(
		*     100, 100,    // position
		*     0, 0,        // pivot
		*     2, 2,        // scale
		*     Math.PI / 4, // rotation (45 degrees)
		*     0, 0         // skew
		* );
		* ```
		* @remarks
		* - Updates all matrix components at once
		* - More efficient than separate transform calls
		* - Uses radians for rotation and skew
		* - Pivot affects rotation center
		* @param x - Position on the x axis
		* @param y - Position on the y axis
		* @param pivotX - Pivot on the x axis
		* @param pivotY - Pivot on the y axis
		* @param scaleX - Scale on the x axis
		* @param scaleY - Scale on the y axis
		* @param rotation - Rotation in radians
		* @param skewX - Skew on the x axis
		* @param skewY - Skew on the y axis
		* @returns This matrix. Good for chaining method calls.
		* @see {@link Matrix.decompose} For extracting transform properties
		* @see {@link TransformableObject} For transform data structure
		*/
		setTransform(x, y, pivotX, pivotY, scaleX, scaleY, rotation, skewX, skewY) {
			this.a = Math.cos(rotation + skewY) * scaleX;
			this.b = Math.sin(rotation + skewY) * scaleX;
			this.c = -Math.sin(rotation - skewX) * scaleY;
			this.d = Math.cos(rotation - skewX) * scaleY;
			this.tx = x - (pivotX * this.a + pivotY * this.c);
			this.ty = y - (pivotX * this.b + pivotY * this.d);
			return this;
		}
		/**
		* Prepends the given Matrix to this Matrix.
		* Combines two matrices by multiplying them together: this = matrix * this
		* @example
		* ```ts
		* // Basic matrix prepend
		* const matrix = new Matrix().scale(2, 2);
		* const other = new Matrix().translate(100, 0);
		* matrix.prepend(other); // Translation happens before scaling
		* ```
		* @remarks
		* - Order matters: A.prepend(B) !== B.prepend(A)
		* - Modifies current matrix
		* - Reverses transformation order compared to append()
		* @param matrix - The matrix to prepend
		* @returns This matrix. Good for chaining method calls.
		* @see {@link Matrix.append} For appending transformations
		* @see {@link Matrix.appendFrom} For combining external matrices
		*/
		prepend(matrix) {
			const tx1 = this.tx;
			if (matrix.a !== 1 || matrix.b !== 0 || matrix.c !== 0 || matrix.d !== 1) {
				const a1 = this.a;
				const c1 = this.c;
				this.a = a1 * matrix.a + this.b * matrix.c;
				this.b = a1 * matrix.b + this.b * matrix.d;
				this.c = c1 * matrix.a + this.d * matrix.c;
				this.d = c1 * matrix.b + this.d * matrix.d;
			}
			this.tx = tx1 * matrix.a + this.ty * matrix.c + matrix.tx;
			this.ty = tx1 * matrix.b + this.ty * matrix.d + matrix.ty;
			return this;
		}
		/**
		* Decomposes the matrix into its individual transform components.
		* Extracts position, scale, rotation and skew values from the matrix.
		* @example
		* ```ts
		* // Basic decomposition
		* const matrix = new Matrix()
		*     .translate(100, 100)
		*     .rotate(Math.PI / 4)
		*     .scale(2, 2);
		*
		* const transform = {
		*     position: new Point(),
		*     scale: new Point(),
		*     pivot: new Point(),
		*     skew: new Point(),
		*     rotation: 0
		* };
		*
		* matrix.decompose(transform);
		* console.log(transform.position); // Point(100, 100)
		* console.log(transform.rotation); // ~0.785 (PI/4)
		* console.log(transform.scale); // Point(2, 2)
		* ```
		* @remarks
		* - Handles combined transformations
		* - Accounts for pivot points
		* - Chooses between rotation/skew based on transform type
		* - Uses radians for rotation and skew
		* @param transform - The transform object to store the decomposed values
		* @returns The transform with the newly applied properties
		* @see {@link Matrix.setTransform} For composing from components
		* @see {@link TransformableObject} For transform structure
		*/
		decompose(transform) {
			const a = this.a;
			const b = this.b;
			const c = this.c;
			const d = this.d;
			const pivot = transform.pivot;
			const skewX = -Math.atan2(-c, d);
			const skewY = Math.atan2(b, a);
			const delta = Math.abs(skewX + skewY);
			let scaleX = Math.sqrt(a * a + b * b);
			if (delta < 1e-5 || Math.abs(PI_2 - delta) < 1e-5) {
				transform.rotation = skewY;
				transform.skew.x = transform.skew.y = 0;
			} else if (Math.abs(Math.PI - delta) < 1e-5) {
				transform.rotation = skewY - Math.PI;
				transform.skew.x = transform.skew.y = 0;
				scaleX = -scaleX;
			} else {
				transform.rotation = 0;
				transform.skew.x = skewX;
				transform.skew.y = skewY;
			}
			transform.scale.x = scaleX;
			transform.scale.y = Math.sqrt(c * c + d * d);
			transform.position.x = this.tx + (pivot.x * a + pivot.y * c);
			transform.position.y = this.ty + (pivot.x * b + pivot.y * d);
			return transform;
		}
		/**
		* Inverts this matrix.
		* Creates the matrix that when multiplied with this matrix results in an identity matrix.
		* @example
		* ```ts
		* // Basic matrix inversion
		* const matrix = new Matrix()
		*     .translate(100, 50)
		*     .scale(2, 2);
		*
		* matrix.invert(); // Now transforms in opposite direction
		*
		* // Verify inversion
		* const point = new Point(50, 50);
		* const transformed = matrix.apply(point);
		* const original = matrix.invert().apply(transformed);
		* // original ≈ point
		* ```
		* @remarks
		* - Modifies the current matrix
		* - Useful for reversing transformations
		* - Cannot invert matrices with zero determinant
		* @returns This matrix. Good for chaining method calls.
		* @see {@link Matrix.identity} For resetting to identity
		* @see {@link Matrix.applyInverse} For inverse transformations
		*/
		invert() {
			const a1 = this.a;
			const b1 = this.b;
			const c1 = this.c;
			const d1 = this.d;
			const tx1 = this.tx;
			const n = a1 * d1 - b1 * c1;
			this.a = d1 / n;
			this.b = -b1 / n;
			this.c = -c1 / n;
			this.d = a1 / n;
			this.tx = (c1 * this.ty - d1 * tx1) / n;
			this.ty = -(a1 * this.ty - b1 * tx1) / n;
			return this;
		}
		/**
		* Checks if this matrix is an identity matrix.
		*
		* An identity matrix has no transformations applied (default state).
		* @example
		* ```ts
		* // Check if matrix is identity
		* const matrix = new Matrix();
		* console.log(matrix.isIdentity()); // true
		*
		* // Check after transformations
		* matrix.translate(100, 0);
		* console.log(matrix.isIdentity()); // false
		*
		* // Reset and verify
		* matrix.identity();
		* console.log(matrix.isIdentity()); // true
		* ```
		* @remarks
		* - Verifies a = 1, d = 1 (no scale)
		* - Verifies b = 0, c = 0 (no skew)
		* - Verifies tx = 0, ty = 0 (no translation)
		* @returns True if matrix has no transformations
		* @see {@link Matrix.identity} For resetting to identity
		* @see {@link Matrix.IDENTITY} For constant identity matrix
		*/
		isIdentity() {
			return this.a === 1 && this.b === 0 && this.c === 0 && this.d === 1 && this.tx === 0 && this.ty === 0;
		}
		/**
		* Resets this Matrix to an identity (default) matrix.
		* Sets all components to their default values: scale=1, no skew, no translation.
		* @example
		* ```ts
		* // Reset transformed matrix
		* const matrix = new Matrix()
		*     .scale(2, 2)
		*     .rotate(Math.PI / 4);
		* matrix.identity(); // Back to default state
		*
		* // Chain after reset
		* matrix
		*     .identity()
		*     .translate(100, 100)
		*     .scale(2, 2);
		*
		* // Compare with identity constant
		* const isDefault = matrix.equals(Matrix.IDENTITY);
		* ```
		* @remarks
		* - Sets a=1, d=1 (default scale)
		* - Sets b=0, c=0 (no skew)
		* - Sets tx=0, ty=0 (no translation)
		* @returns This matrix. Good for chaining method calls.
		* @see {@link Matrix.IDENTITY} For constant identity matrix
		* @see {@link Matrix.isIdentity} For checking identity state
		*/
		identity() {
			this.a = 1;
			this.b = 0;
			this.c = 0;
			this.d = 1;
			this.tx = 0;
			this.ty = 0;
			return this;
		}
		/**
		* Creates a new Matrix object with the same values as this one.
		* @returns A copy of this matrix. Good for chaining method calls.
		*/
		clone() {
			const matrix = new Matrix();
			matrix.a = this.a;
			matrix.b = this.b;
			matrix.c = this.c;
			matrix.d = this.d;
			matrix.tx = this.tx;
			matrix.ty = this.ty;
			return matrix;
		}
		/**
		* Creates a new Matrix object with the same values as this one.
		* @param matrix
		* @example
		* ```ts
		* // Basic matrix cloning
		* const matrix = new Matrix()
		*     .translate(100, 100)
		*     .rotate(Math.PI / 4);
		* const copy = matrix.clone();
		*
		* // Clone and modify
		* const modified = matrix.clone()
		*     .scale(2, 2);
		*
		* // Compare matrices
		* console.log(matrix.equals(copy));     // true
		* console.log(matrix.equals(modified)); // false
		* ```
		* @returns A copy of this matrix. Good for chaining method calls.
		* @see {@link Matrix.copyTo} For copying to existing matrix
		* @see {@link Matrix.copyFrom} For copying from another matrix
		*/
		copyTo(matrix) {
			matrix.a = this.a;
			matrix.b = this.b;
			matrix.c = this.c;
			matrix.d = this.d;
			matrix.tx = this.tx;
			matrix.ty = this.ty;
			return matrix;
		}
		/**
		* Changes the values of the matrix to be the same as the ones in given matrix.
		* @example
		* ```ts
		* // Basic matrix copying
		* const source = new Matrix()
		*     .translate(100, 100)
		*     .rotate(Math.PI / 4);
		* const target = new Matrix();
		* target.copyFrom(source);
		* ```
		* @param matrix - The matrix to copy from
		* @returns This matrix. Good for chaining method calls.
		* @see {@link Matrix.clone} For creating new matrix copy
		* @see {@link Matrix.copyTo} For copying to another matrix
		*/
		copyFrom(matrix) {
			this.a = matrix.a;
			this.b = matrix.b;
			this.c = matrix.c;
			this.d = matrix.d;
			this.tx = matrix.tx;
			this.ty = matrix.ty;
			return this;
		}
		/**
		* Checks if this matrix equals another matrix.
		* Compares all components for exact equality.
		* @example
		* ```ts
		* // Basic equality check
		* const m1 = new Matrix();
		* const m2 = new Matrix();
		* console.log(m1.equals(m2)); // true
		*
		* // Compare transformed matrices
		* const transform = new Matrix()
		*     .translate(100, 100)
		* const clone = new Matrix()
		*     .scale(2, 2);
		* console.log(transform.equals(clone)); // false
		* ```
		* @param matrix - The matrix to compare to
		* @returns True if matrices are identical
		* @see {@link Matrix.copyFrom} For copying matrix values
		* @see {@link Matrix.isIdentity} For identity comparison
		*/
		equals(matrix) {
			return matrix.a === this.a && matrix.b === this.b && matrix.c === this.c && matrix.d === this.d && matrix.tx === this.tx && matrix.ty === this.ty;
		}
		toString() {
			return `[pixi.js:Matrix a=${this.a} b=${this.b} c=${this.c} d=${this.d} tx=${this.tx} ty=${this.ty}]`;
		}
		/**
		* A default (identity) matrix with no transformations applied.
		*
		* > [!IMPORTANT] This is a shared read-only object. Create a new Matrix if you need to modify it.
		* @example
		* ```ts
		* // Get identity matrix reference
		* const identity = Matrix.IDENTITY;
		* console.log(identity.isIdentity()); // true
		*
		* // Compare with identity
		* const matrix = new Matrix();
		* console.log(matrix.equals(Matrix.IDENTITY)); // true
		*
		* // Create new matrix instead of modifying IDENTITY
		* const transform = new Matrix()
		*     .copyFrom(Matrix.IDENTITY)
		*     .translate(100, 100);
		* ```
		* @readonly
		* @returns A read-only identity matrix
		* @see {@link Matrix.shared} For temporary calculations
		* @see {@link Matrix.identity} For resetting matrices
		*/
		static get IDENTITY() {
			return identityMatrix.identity();
		}
		/**
		* A static Matrix that can be used to avoid creating new objects.
		* Will always ensure the matrix is reset to identity when requested.
		*
		* > [!IMPORTANT] This matrix is shared and temporary. Do not store references to it.
		* @example
		* ```ts
		* // Use for temporary calculations
		* const tempMatrix = Matrix.shared;
		* tempMatrix.translate(100, 100).rotate(Math.PI / 4);
		* const point = tempMatrix.apply({ x: 10, y: 20 });
		*
		* // Will be reset to identity on next access
		* const fresh = Matrix.shared; // Back to identity
		* ```
		* @remarks
		* - Always returns identity matrix
		* - Safe to modify temporarily
		* - Not safe to store references
		* - Useful for one-off calculations
		* @readonly
		* @returns A fresh identity matrix for temporary use
		* @see {@link Matrix.IDENTITY} For immutable identity matrix
		* @see {@link Matrix.identity} For resetting matrices
		*/
		static get shared() {
			return tempMatrix$2.identity();
		}
	};
	tempMatrix$2 = new Matrix();
	identityMatrix = new Matrix();
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/maths/point/ObservablePoint.mjs
var ObservablePoint;
var init_ObservablePoint = __esmMin((() => {
	ObservablePoint = class ObservablePoint {
		/**
		* Creates a new `ObservablePoint`
		* @param observer - Observer to pass to listen for change events.
		* @param {number} [x=0] - position of the point on the x axis
		* @param {number} [y=0] - position of the point on the y axis
		*/
		constructor(observer, x, y) {
			this._x = x || 0;
			this._y = y || 0;
			this._observer = observer;
		}
		/**
		* Creates a clone of this point.
		* @example
		* ```ts
		* // Basic cloning
		* const point = new ObservablePoint(observer, 100, 200);
		* const copy = point.clone();
		*
		* // Clone with new observer
		* const newObserver = {
		*     _onUpdate: (p) => console.log(`Clone updated: (${p.x}, ${p.y})`)
		* };
		* const watched = point.clone(newObserver);
		*
		* // Verify independence
		* watched.set(300, 400); // Only triggers new observer
		* ```
		* @param observer - Optional observer to pass to the new observable point
		* @returns A copy of this observable point
		* @see {@link ObservablePoint.copyFrom} For copying into existing point
		* @see {@link Observer} For observer interface details
		*/
		clone(observer) {
			return new ObservablePoint(observer ?? this._observer, this._x, this._y);
		}
		/**
		* Sets the point to a new x and y position.
		*
		* If y is omitted, both x and y will be set to x.
		* @example
		* ```ts
		* // Basic position setting
		* const point = new ObservablePoint(observer);
		* point.set(100, 200);
		*
		* // Set both x and y to same value
		* point.set(50); // x=50, y=50
		* ```
		* @param x - Position on the x axis
		* @param y - Position on the y axis, defaults to x
		* @returns The point instance itself
		* @see {@link ObservablePoint.copyFrom} For copying from another point
		* @see {@link ObservablePoint.equals} For comparing positions
		*/
		set(x = 0, y = x) {
			if (this._x !== x || this._y !== y) {
				this._x = x;
				this._y = y;
				this._observer._onUpdate(this);
			}
			return this;
		}
		/**
		* Copies x and y from the given point into this point.
		* @example
		* ```ts
		* // Basic copying
		* const source = new ObservablePoint(observer, 100, 200);
		* const target = new ObservablePoint();
		* target.copyFrom(source);
		*
		* // Copy and chain operations
		* const point = new ObservablePoint()
		*     .copyFrom(source)
		*     .set(x + 50, y + 50);
		*
		* // Copy from any PointData
		* const data = { x: 10, y: 20 };
		* point.copyFrom(data);
		* ```
		* @param p - The point to copy from
		* @returns The point instance itself
		* @see {@link ObservablePoint.copyTo} For copying to another point
		* @see {@link ObservablePoint.clone} For creating new point copy
		*/
		copyFrom(p) {
			if (this._x !== p.x || this._y !== p.y) {
				this._x = p.x;
				this._y = p.y;
				this._observer._onUpdate(this);
			}
			return this;
		}
		/**
		* Copies this point's x and y into the given point.
		* @example
		* ```ts
		* // Basic copying
		* const source = new ObservablePoint(100, 200);
		* const target = new ObservablePoint();
		* source.copyTo(target);
		* ```
		* @param p - The point to copy to. Can be any type that is or extends `PointLike`
		* @returns The point (`p`) with values updated
		* @see {@link ObservablePoint.copyFrom} For copying from another point
		* @see {@link ObservablePoint.clone} For creating new point copy
		*/
		copyTo(p) {
			p.set(this._x, this._y);
			return p;
		}
		/**
		* Checks if another point is equal to this point.
		*
		* Compares x and y values using strict equality.
		* @example
		* ```ts
		* // Basic equality check
		* const p1 = new ObservablePoint(100, 200);
		* const p2 = new ObservablePoint(100, 200);
		* console.log(p1.equals(p2)); // true
		*
		* // Compare with PointData
		* const data = { x: 100, y: 200 };
		* console.log(p1.equals(data)); // true
		*
		* // Check different points
		* const p3 = new ObservablePoint(200, 300);
		* console.log(p1.equals(p3)); // false
		* ```
		* @param p - The point to check
		* @returns `true` if both `x` and `y` are equal
		* @see {@link ObservablePoint.copyFrom} For making points equal
		* @see {@link PointData} For point data interface
		*/
		equals(p) {
			return p.x === this._x && p.y === this._y;
		}
		toString() {
			return `[pixi.js/math:ObservablePoint x=${this._x} y=${this._y} scope=${this._observer}]`;
		}
		/**
		* Position of the observable point on the x axis.
		* Triggers observer callback when value changes.
		* @example
		* ```ts
		* // Basic x position
		* const point = new ObservablePoint(observer);
		* point.x = 100; // Triggers observer
		*
		* // Use in calculations
		* const width = rightPoint.x - leftPoint.x;
		* ```
		* @default 0
		*/
		get x() {
			return this._x;
		}
		set x(value) {
			if (this._x !== value) {
				this._x = value;
				this._observer._onUpdate(this);
			}
		}
		/**
		* Position of the observable point on the y axis.
		* Triggers observer callback when value changes.
		* @example
		* ```ts
		* // Basic y position
		* const point = new ObservablePoint(observer);
		* point.y = 200; // Triggers observer
		*
		* // Use in calculations
		* const height = bottomPoint.y - topPoint.y;
		* ```
		* @default 0
		*/
		get y() {
			return this._y;
		}
		set y(value) {
			if (this._y !== value) {
				this._y = value;
				this._observer._onUpdate(this);
			}
		}
	};
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/utils/data/uid.mjs
function uid(name = "default") {
	if (uidCache[name] === void 0) uidCache[name] = -1;
	return ++uidCache[name];
}
var uidCache;
var init_uid = __esmMin((() => {
	uidCache = { default: -1 };
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/utils/logging/deprecation.mjs
var warnings, v8_0_0, v8_21_0, v8_22_0, deprecationState, deprecation;
var init_deprecation = __esmMin((() => {
	warnings = /* @__PURE__ */ new Set();
	v8_0_0 = "8.0.0";
	v8_21_0 = "8.21.0";
	v8_22_0 = "8.22.0";
	deprecationState = {
		quiet: false,
		noColor: false
	};
	deprecation = ((version, message, ignoreDepth = 3) => {
		if (deprecationState.quiet || warnings.has(message)) return;
		let stack = (/* @__PURE__ */ new Error()).stack;
		const deprecationMessage = `${message}
Deprecated since v${version}`;
		const useGroup = typeof console.groupCollapsed === "function" && !deprecationState.noColor;
		if (typeof stack === "undefined") console.warn("PixiJS Deprecation Warning: ", deprecationMessage);
		else {
			stack = stack.split("\n").splice(ignoreDepth).join("\n");
			if (useGroup) {
				console.groupCollapsed("%cPixiJS Deprecation Warning: %c%s", "color:#614108;background:#fffbe6", "font-weight:normal;color:#614108;background:#fffbe6", deprecationMessage);
				console.warn(stack);
				console.groupEnd();
			} else {
				console.warn("PixiJS Deprecation Warning: ", deprecationMessage);
				console.warn(stack);
			}
		}
		warnings.add(message);
	});
	Object.defineProperties(deprecation, {
		quiet: {
			get: () => deprecationState.quiet,
			set: (value) => {
				deprecationState.quiet = value;
			},
			enumerable: true,
			configurable: false
		},
		noColor: {
			get: () => deprecationState.noColor,
			set: (value) => {
				deprecationState.noColor = value;
			},
			enumerable: true,
			configurable: false
		}
	});
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/utils/logging/warn.mjs
function warn(...args) {
	if (warnCount === maxWarnings) return;
	warnCount++;
	if (warnCount === maxWarnings) console.warn("PixiJS Warning: too many warnings, no more warnings will be reported to the console by PixiJS.");
	else console.warn("PixiJS Warning: ", ...args);
}
var warnCount, maxWarnings;
var init_warn = __esmMin((() => {
	warnCount = 0;
	maxWarnings = 500;
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/utils/pool/GlobalResourceRegistry.mjs
var GlobalResourceRegistry;
var init_GlobalResourceRegistry = __esmMin((() => {
	GlobalResourceRegistry = {
		/**
		* Set of registered pools and cleanable objects.
		* @private
		*/
		_registeredResources: /* @__PURE__ */ new Set(),
		/**
		* Registers a pool or cleanable object for cleanup.
		* @param {Cleanable} pool - The pool or object to register.
		*/
		register(pool) {
			this._registeredResources.add(pool);
		},
		/**
		* Unregisters a pool or cleanable object from cleanup.
		* @param {Cleanable} pool - The pool or object to unregister.
		*/
		unregister(pool) {
			this._registeredResources.delete(pool);
		},
		/** Clears all registered pools and cleanable objects. This will call clear() on each registered item. */
		release() {
			this._registeredResources.forEach((pool) => pool.clear());
		},
		/**
		* Gets the number of registered pools and cleanable objects.
		* @returns {number} The count of registered items.
		*/
		get registeredCount() {
			return this._registeredResources.size;
		},
		/**
		* Checks if a specific pool or cleanable object is registered.
		* @param {Cleanable} pool - The pool or object to check.
		* @returns {boolean} True if the item is registered, false otherwise.
		*/
		isRegistered(pool) {
			return this._registeredResources.has(pool);
		},
		/**
		* Removes all registrations without clearing the pools.
		* Useful if you want to reset the collector without affecting the pools.
		*/
		reset() {
			this._registeredResources.clear();
		}
	};
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/utils/pool/Pool.mjs
var Pool;
var init_Pool = __esmMin((() => {
	Pool = class {
		/**
		* Constructs a new Pool.
		* @param ClassType - The constructor of the items in the pool.
		* @param {number} [initialSize] - The initial size of the pool.
		*/
		constructor(ClassType, initialSize) {
			this._pool = [];
			this._count = 0;
			this._index = 0;
			this._classType = ClassType;
			if (initialSize) this.prepopulate(initialSize);
		}
		/**
		* Prepopulates the pool with a given number of items.
		* @param total - The number of items to add to the pool.
		*/
		prepopulate(total) {
			for (let i = 0; i < total; i++) this._pool[this._index++] = new this._classType();
			this._count += total;
		}
		/**
		* Gets an item from the pool. Calls the item's `init` method if it exists.
		* If there are no items left in the pool, a new one will be created.
		* @param {I} [data] - Optional data to pass to the item's constructor.
		* @returns {T} The item from the pool.
		*/
		get(data) {
			let item;
			if (this._index > 0) item = this._pool[--this._index];
			else {
				item = new this._classType();
				this._count++;
			}
			item.init?.(data);
			return item;
		}
		/**
		* Returns an item to the pool. Calls the item's `reset` method if it exists.
		* @param {T} item - The item to return to the pool.
		*/
		return(item) {
			item.reset?.();
			this._pool[this._index++] = item;
		}
		/**
		* Gets the number of items in the pool.
		* @readonly
		*/
		get totalSize() {
			return this._count;
		}
		/**
		* Gets the number of items in the pool that are free to use without needing to create more.
		* @readonly
		*/
		get totalFree() {
			return this._index;
		}
		/**
		* Gets the number of items in the pool that are currently in use.
		* @readonly
		*/
		get totalUsed() {
			return this._count - this._index;
		}
		/** clears the pool */
		clear() {
			if (this._pool.length > 0 && this._pool[0].destroy) for (let i = 0; i < this._index; i++) this._pool[i].destroy();
			this._pool.length = 0;
			this._count = 0;
			this._index = 0;
		}
	};
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/utils/pool/PoolGroup.mjs
var PoolGroupClass, BigPool;
var init_PoolGroup = __esmMin((() => {
	init_GlobalResourceRegistry();
	init_Pool();
	PoolGroupClass = class {
		constructor() {
			/**
			* A map to store the pools by their class type.
			* @private
			*/
			this._poolsByClass = /* @__PURE__ */ new Map();
		}
		/**
		* Prepopulates a specific pool with a given number of items.
		* @template T The type of items in the pool. Must extend PoolItem.
		* @param {PoolItemConstructor<T>} Class - The constructor of the items in the pool.
		* @param {number} total - The number of items to add to the pool.
		*/
		prepopulate(Class, total) {
			this.getPool(Class).prepopulate(total);
		}
		/**
		* Gets an item from a specific pool.
		* @template T The type of items in the pool. Must extend PoolItem.
		* @param {PoolItemConstructor<T>} Class - The constructor of the items in the pool.
		* @param {unknown} [data] - Optional data to pass to the item's constructor.
		* @returns {T} The item from the pool.
		*/
		get(Class, data) {
			return this.getPool(Class).get(data);
		}
		/**
		* Returns an item to its respective pool.
		* @param {PoolItem} item - The item to return to the pool.
		*/
		return(item) {
			this.getPool(item.constructor).return(item);
		}
		/**
		* Gets a specific pool based on the class type.
		* @template T The type of items in the pool. Must extend PoolItem.
		* @param {PoolItemConstructor<T>} ClassType - The constructor of the items in the pool.
		* @returns {Pool<T>} The pool of the given class type.
		*/
		getPool(ClassType) {
			if (!this._poolsByClass.has(ClassType)) this._poolsByClass.set(ClassType, new Pool(ClassType));
			return this._poolsByClass.get(ClassType);
		}
		/** gets the usage stats of each pool in the system */
		stats() {
			const stats = {};
			this._poolsByClass.forEach((pool) => {
				const name = stats[pool._classType.name] ? pool._classType.name + pool._classType.ID : pool._classType.name;
				stats[name] = {
					free: pool.totalFree,
					used: pool.totalUsed,
					size: pool.totalSize
				};
			});
			return stats;
		}
		/** Clears all pools in the group. This will reset all pools and free their resources. */
		clear() {
			this._poolsByClass.forEach((pool) => pool.clear());
			this._poolsByClass.clear();
		}
	};
	BigPool = new PoolGroupClass();
	GlobalResourceRegistry.register(BigPool);
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/scene/container/container-mixins/cacheAsTextureMixin.mjs
var cacheAsTextureMixin;
var init_cacheAsTextureMixin = __esmMin((() => {
	init_deprecation();
	cacheAsTextureMixin = {
		get isCachedAsTexture() {
			return !!this.renderGroup?.isCachedAsTexture;
		},
		cacheAsTexture(val) {
			if (typeof val === "boolean" && val === false) this.disableRenderGroup();
			else {
				this.enableRenderGroup();
				this.renderGroup.enableCacheAsTexture(val === true ? {} : val);
			}
		},
		updateCacheTexture() {
			this.renderGroup?.updateCacheTexture();
		},
		get cacheAsBitmap() {
			return this.isCachedAsTexture;
		},
		set cacheAsBitmap(val) {
			deprecation("v8.6.0", "cacheAsBitmap is deprecated, use cacheAsTexture instead.");
			this.cacheAsTexture(val);
		}
	};
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/utils/data/removeItems.mjs
function removeItems(arr, startIdx, removeCount) {
	const length = arr.length;
	let i;
	if (startIdx >= length || removeCount === 0) return;
	removeCount = startIdx + removeCount > length ? length - startIdx : removeCount;
	const len = length - removeCount;
	for (i = startIdx; i < len; ++i) arr[i] = arr[i + removeCount];
	arr.length = len;
}
var init_removeItems = __esmMin((() => {}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/scene/container/container-mixins/childrenHelperMixin.mjs
var childrenHelperMixin;
var init_childrenHelperMixin = __esmMin((() => {
	init_removeItems();
	init_deprecation();
	childrenHelperMixin = {
		allowChildren: true,
		removeChildren(beginIndex = 0, endIndex) {
			const end = endIndex ?? this.children.length;
			const range = end - beginIndex;
			const removed = [];
			if (range > 0 && range <= end) {
				for (let i = end - 1; i >= beginIndex; i--) {
					const child = this.children[i];
					if (!child) continue;
					removed.push(child);
					child.parent = null;
				}
				removeItems(this.children, beginIndex, end);
				const renderGroup = this.renderGroup || this.parentRenderGroup;
				if (renderGroup) renderGroup.removeChildren(removed);
				for (let i = 0; i < removed.length; ++i) {
					const child = removed[i];
					child.parentRenderLayer?.detach(child);
					this.emit("childRemoved", child, this, i);
					removed[i].emit("removed", this);
				}
				if (removed.length > 0) this._didViewChangeTick++;
				return removed;
			} else if (range === 0 && this.children.length === 0) return removed;
			throw new RangeError("removeChildren: numeric values are outside the acceptable range.");
		},
		removeChildAt(index) {
			const child = this.getChildAt(index);
			return this.removeChild(child);
		},
		getChildAt(index) {
			if (index < 0 || index >= this.children.length) throw new Error(`getChildAt: Index (${index}) does not exist.`);
			return this.children[index];
		},
		setChildIndex(child, index) {
			if (index < 0 || index >= this.children.length) throw new Error(`The index ${index} supplied is out of bounds ${this.children.length}`);
			this.getChildIndex(child);
			this.addChildAt(child, index);
		},
		getChildIndex(child) {
			const index = this.children.indexOf(child);
			if (index === -1) throw new Error("The supplied Container must be a child of the caller");
			return index;
		},
		addChildAt(child, index) {
			if (!this.allowChildren) deprecation(v8_0_0, "addChildAt: Only Containers will be allowed to add children in v8.0.0");
			const { children } = this;
			if (index < 0 || index > children.length) throw new Error(`${child}addChildAt: The index ${index} supplied is out of bounds ${children.length}`);
			const sameParent = child.parent === this;
			if (child.parent) {
				const currentIndex = child.parent.children.indexOf(child);
				if (sameParent) {
					if (currentIndex === index) return child;
					child.parent.children.splice(currentIndex, 1);
				} else child.removeFromParent();
			}
			if (index === children.length) children.push(child);
			else children.splice(index, 0, child);
			const renderGroup = this.renderGroup || this.parentRenderGroup;
			if (this.sortableChildren) this.sortDirty = true;
			if (sameParent) {
				if (renderGroup) renderGroup.structureDidChange = true;
				return child;
			}
			child.parent = this;
			child.didChange = true;
			child._updateFlags = 15;
			if (renderGroup) renderGroup.addChild(child);
			this.emit("childAdded", child, this, index);
			child.emit("added", this);
			return child;
		},
		swapChildren(child, child2) {
			if (child === child2) return;
			const index1 = this.getChildIndex(child);
			const index2 = this.getChildIndex(child2);
			this.children[index1] = child2;
			this.children[index2] = child;
			const renderGroup = this.renderGroup || this.parentRenderGroup;
			if (renderGroup) renderGroup.structureDidChange = true;
			this._didContainerChangeTick++;
		},
		removeFromParent() {
			this.parent?.removeChild(this);
		},
		reparentChild(...child) {
			if (child.length === 1) return this.reparentChildAt(child[0], this.children.length);
			child.forEach((c) => this.reparentChildAt(c, this.children.length));
			return child[0];
		},
		reparentChildAt(child, index) {
			if (child.parent === this) {
				this.setChildIndex(child, index);
				return child;
			}
			const childMat = child.worldTransform.clone();
			child.removeFromParent();
			this.addChildAt(child, index);
			const newMatrix = this.worldTransform.clone();
			newMatrix.invert();
			childMat.prepend(newMatrix);
			child.setFromMatrix(childMat);
			return child;
		},
		replaceChild(oldChild, newChild) {
			oldChild.updateLocalTransform();
			this.addChildAt(newChild, this.getChildIndex(oldChild));
			newChild.setFromMatrix(oldChild.localTransform);
			newChild.updateLocalTransform();
			this.removeChild(oldChild);
		}
	};
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/scene/container/container-mixins/collectRenderablesMixin.mjs
var collectRenderablesMixin;
var init_collectRenderablesMixin = __esmMin((() => {
	collectRenderablesMixin = {
		collectRenderables(instructionSet, renderer, currentLayer) {
			if (this.parentRenderLayer && this.parentRenderLayer !== currentLayer || this.globalDisplayStatus < 7 || !this.includeInBuild) return;
			if (this.sortableChildren) this.sortChildren();
			if (this.isSimple) this.collectRenderablesSimple(instructionSet, renderer, currentLayer);
			else if (this.renderGroup) renderer.renderPipes.renderGroup.addRenderGroup(this.renderGroup, instructionSet);
			else this.collectRenderablesWithEffects(instructionSet, renderer, currentLayer);
		},
		collectRenderablesSimple(instructionSet, renderer, currentLayer) {
			const children = this.children;
			const length = children.length;
			for (let i = 0; i < length; i++) children[i].collectRenderables(instructionSet, renderer, currentLayer);
		},
		collectRenderablesWithEffects(instructionSet, renderer, currentLayer) {
			const { renderPipes } = renderer;
			for (let i = 0; i < this.effects.length; i++) {
				const effect = this.effects[i];
				renderPipes[effect.pipe].push(effect, this, instructionSet);
			}
			this.collectRenderablesSimple(instructionSet, renderer, currentLayer);
			for (let i = this.effects.length - 1; i >= 0; i--) {
				const effect = this.effects[i];
				renderPipes[effect.pipe].pop(effect, this, instructionSet);
			}
		}
	};
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/filters/FilterEffect.mjs
var FilterEffect;
var init_FilterEffect = __esmMin((() => {
	FilterEffect = class {
		constructor() {
			/** the pipe that knows how to handle this effect */
			this.pipe = "filter";
			/** the priority of this effect */
			this.priority = 1;
		}
		destroy() {
			for (let i = 0; i < this.filters.length; i++) this.filters[i].destroy();
			this.filters = null;
			this.filterArea = null;
		}
	};
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/rendering/mask/MaskEffectManager.mjs
var MaskEffectManagerClass, MaskEffectManager;
var init_MaskEffectManager = __esmMin((() => {
	init_Extensions();
	init_PoolGroup();
	MaskEffectManagerClass = class {
		constructor() {
			/** @private */
			this._effectClasses = [];
			this._tests = [];
			this._initialized = false;
		}
		init() {
			if (this._initialized) return;
			this._initialized = true;
			this._effectClasses.forEach((test) => {
				this.add({
					test: test.test,
					maskClass: test
				});
			});
		}
		add(test) {
			this._tests.push(test);
		}
		getMaskEffect(item) {
			if (!this._initialized) this.init();
			for (let i = 0; i < this._tests.length; i++) {
				const test = this._tests[i];
				if (test.test(item)) return BigPool.get(test.maskClass, item);
			}
			return item;
		}
		returnMaskEffect(effect) {
			BigPool.return(effect);
		}
	};
	MaskEffectManager = new MaskEffectManagerClass();
	extensions.handleByList(ExtensionType.MaskEffect, MaskEffectManager._effectClasses);
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/scene/container/container-mixins/effectsMixin.mjs
var effectsMixin;
var init_effectsMixin = __esmMin((() => {
	init_FilterEffect();
	init_MaskEffectManager();
	effectsMixin = {
		_maskEffect: null,
		_maskOptions: {
			inverse: false,
			channel: "red"
		},
		_filterEffect: null,
		effects: [],
		_markStructureAsChanged() {
			const renderGroup = this.renderGroup || this.parentRenderGroup;
			if (renderGroup) renderGroup.structureDidChange = true;
		},
		addEffect(effect) {
			if (this.effects.indexOf(effect) !== -1) return;
			this.effects.push(effect);
			this.effects.sort((a, b) => a.priority - b.priority);
			this._markStructureAsChanged();
			this._updateIsSimple();
		},
		removeEffect(effect) {
			const index = this.effects.indexOf(effect);
			if (index === -1) return;
			this.effects.splice(index, 1);
			this._markStructureAsChanged();
			this._updateIsSimple();
		},
		set mask(value) {
			const effect = this._maskEffect;
			if (effect?.mask === value) return;
			if (effect) {
				this.removeEffect(effect);
				MaskEffectManager.returnMaskEffect(effect);
				this._maskEffect = null;
			}
			if (value === null || value === void 0) return;
			this._maskEffect = MaskEffectManager.getMaskEffect(value);
			this.addEffect(this._maskEffect);
		},
		get mask() {
			return this._maskEffect?.mask;
		},
		setMask(options) {
			this._maskOptions = {
				...this._maskOptions,
				...options
			};
			if (options.mask) this.mask = options.mask;
			this._markStructureAsChanged();
		},
		set filters(value) {
			if (!Array.isArray(value) && value) value = [value];
			const effect = this._filterEffect || (this._filterEffect = new FilterEffect());
			value = value;
			const hasFilters = value?.length > 0;
			const didChange = hasFilters !== effect.filters?.length > 0;
			value = Array.isArray(value) ? value.slice(0) : value;
			effect.filters = Object.freeze(value);
			if (didChange) {
				if (hasFilters) this.addEffect(effect);
				else {
					this.removeEffect(effect);
					effect.filters = value ?? null;
				}
			}
		},
		get filters() {
			return this._filterEffect?.filters;
		},
		set filterArea(value) {
			this._filterEffect || (this._filterEffect = new FilterEffect());
			this._filterEffect.filterArea = value;
		},
		get filterArea() {
			return this._filterEffect?.filterArea;
		}
	};
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/scene/container/container-mixins/findMixin.mjs
var findMixin;
var init_findMixin = __esmMin((() => {
	init_deprecation();
	findMixin = {
		label: null,
		get name() {
			deprecation(v8_0_0, "Container.name property has been removed, use Container.label instead");
			return this.label;
		},
		set name(value) {
			deprecation(v8_0_0, "Container.name property has been removed, use Container.label instead");
			this.label = value;
		},
		getChildByName(name, deep = false) {
			return this.getChildByLabel(name, deep);
		},
		getChildByLabel(label, deep = false) {
			const children = this.children;
			for (let i = 0; i < children.length; i++) {
				const child = children[i];
				if (child.label === label || label instanceof RegExp && label.test(child.label)) return child;
			}
			if (deep) for (let i = 0; i < children.length; i++) {
				const found = children[i].getChildByLabel(label, true);
				if (found) return found;
			}
			return null;
		},
		getChildrenByLabel(label, deep = false, out = []) {
			const children = this.children;
			for (let i = 0; i < children.length; i++) {
				const child = children[i];
				if (child.label === label || label instanceof RegExp && label.test(child.label)) out.push(child);
			}
			if (deep) for (let i = 0; i < children.length; i++) children[i].getChildrenByLabel(label, true, out);
			return out;
		}
	};
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/maths/shapes/Rectangle.mjs
var tempPoints, Rectangle;
var init_Rectangle = __esmMin((() => {
	init_Point();
	tempPoints = [
		new Point(),
		new Point(),
		new Point(),
		new Point()
	];
	Rectangle = class Rectangle {
		/**
		* @param x - The X coordinate of the upper-left corner of the rectangle
		* @param y - The Y coordinate of the upper-left corner of the rectangle
		* @param width - The overall width of the rectangle
		* @param height - The overall height of the rectangle
		*/
		constructor(x = 0, y = 0, width = 0, height = 0) {
			/**
			* The type of the object, mainly used to avoid `instanceof` checks
			* @example
			* ```ts
			* // Check shape type
			* const shape = new Rectangle(0, 0, 100, 100);
			* console.log(shape.type); // 'rectangle'
			*
			* // Use in type guards
			* if (shape.type === 'rectangle') {
			*     console.log(shape.width, shape.height);
			* }
			* ```
			* @readonly
			* @default 'rectangle'
			* @see {@link SHAPE_PRIMITIVE} For all shape types
			*/
			this.type = "rectangle";
			this.x = Number(x);
			this.y = Number(y);
			this.width = Number(width);
			this.height = Number(height);
		}
		/**
		* Returns the left edge (x-coordinate) of the rectangle.
		* @example
		* ```ts
		* // Get left edge position
		* const rect = new Rectangle(100, 100, 200, 150);
		* console.log(rect.left); // 100
		*
		* // Use in alignment calculations
		* sprite.x = rect.left + padding;
		*
		* // Compare positions
		* if (point.x > rect.left) {
		*     console.log('Point is right of rectangle');
		* }
		* ```
		* @readonly
		* @returns The x-coordinate of the left edge
		* @see {@link Rectangle.right} For right edge position
		* @see {@link Rectangle.x} For direct x-coordinate access
		*/
		get left() {
			return this.x;
		}
		/**
		* Returns the right edge (x + width) of the rectangle.
		* @example
		* ```ts
		* // Get right edge position
		* const rect = new Rectangle(100, 100, 200, 150);
		* console.log(rect.right); // 300
		*
		* // Align to right edge
		* sprite.x = rect.right - sprite.width;
		*
		* // Check boundaries
		* if (point.x < rect.right) {
		*     console.log('Point is inside right bound');
		* }
		* ```
		* @readonly
		* @returns The x-coordinate of the right edge
		* @see {@link Rectangle.left} For left edge position
		* @see {@link Rectangle.width} For width value
		*/
		get right() {
			return this.x + this.width;
		}
		/**
		* Returns the top edge (y-coordinate) of the rectangle.
		* @example
		* ```ts
		* // Get top edge position
		* const rect = new Rectangle(100, 100, 200, 150);
		* console.log(rect.top); // 100
		*
		* // Position above rectangle
		* sprite.y = rect.top - sprite.height;
		*
		* // Check vertical position
		* if (point.y > rect.top) {
		*     console.log('Point is below top edge');
		* }
		* ```
		* @readonly
		* @returns The y-coordinate of the top edge
		* @see {@link Rectangle.bottom} For bottom edge position
		* @see {@link Rectangle.y} For direct y-coordinate access
		*/
		get top() {
			return this.y;
		}
		/**
		* Returns the bottom edge (y + height) of the rectangle.
		* @example
		* ```ts
		* // Get bottom edge position
		* const rect = new Rectangle(100, 100, 200, 150);
		* console.log(rect.bottom); // 250
		*
		* // Stack below rectangle
		* sprite.y = rect.bottom + margin;
		*
		* // Check vertical bounds
		* if (point.y < rect.bottom) {
		*     console.log('Point is above bottom edge');
		* }
		* ```
		* @readonly
		* @returns The y-coordinate of the bottom edge
		* @see {@link Rectangle.top} For top edge position
		* @see {@link Rectangle.height} For height value
		*/
		get bottom() {
			return this.y + this.height;
		}
		/**
		* Determines whether the Rectangle is empty (has no area).
		* @example
		* ```ts
		* // Check zero dimensions
		* const rect = new Rectangle(100, 100, 0, 50);
		* console.log(rect.isEmpty()); // true
		* ```
		* @returns True if the rectangle has no area
		* @see {@link Rectangle.width} For width value
		* @see {@link Rectangle.height} For height value
		*/
		isEmpty() {
			return this.left === this.right || this.top === this.bottom;
		}
		/**
		* A constant empty rectangle. This is a new object every time the property is accessed.
		* @example
		* ```ts
		* // Get fresh empty rectangle
		* const empty = Rectangle.EMPTY;
		* console.log(empty.isEmpty()); // true
		* ```
		* @returns A new empty rectangle instance
		* @see {@link Rectangle.isEmpty} For empty state testing
		*/
		static get EMPTY() {
			return new Rectangle(0, 0, 0, 0);
		}
		/**
		* Creates a clone of this Rectangle
		* @example
		* ```ts
		* // Basic cloning
		* const original = new Rectangle(100, 100, 200, 150);
		* const copy = original.clone();
		*
		* // Clone and modify
		* const modified = original.clone();
		* modified.width *= 2;
		* modified.height += 50;
		*
		* // Verify independence
		* console.log(original.width);  // 200
		* console.log(modified.width);  // 400
		* ```
		* @returns A copy of the rectangle
		* @see {@link Rectangle.copyFrom} For copying into existing rectangle
		* @see {@link Rectangle.copyTo} For copying to another rectangle
		*/
		clone() {
			return new Rectangle(this.x, this.y, this.width, this.height);
		}
		/**
		* Converts a Bounds object to a Rectangle object.
		* @example
		* ```ts
		* // Convert bounds to rectangle
		* const bounds = container.getBounds();
		* const rect = new Rectangle().copyFromBounds(bounds);
		* ```
		* @param bounds - The bounds to copy and convert to a rectangle
		* @returns Returns itself
		* @see {@link Bounds} For bounds object structure
		* @see {@link Rectangle.getBounds} For getting rectangle bounds
		*/
		copyFromBounds(bounds) {
			this.x = bounds.minX;
			this.y = bounds.minY;
			this.width = bounds.maxX - bounds.minX;
			this.height = bounds.maxY - bounds.minY;
			return this;
		}
		/**
		* Copies another rectangle to this one.
		* @example
		* ```ts
		* // Basic copying
		* const source = new Rectangle(100, 100, 200, 150);
		* const target = new Rectangle();
		* target.copyFrom(source);
		*
		* // Chain with other operations
		* const rect = new Rectangle()
		*     .copyFrom(source)
		*     .pad(10);
		* ```
		* @param rectangle - The rectangle to copy from
		* @returns Returns itself
		* @see {@link Rectangle.copyTo} For copying to another rectangle
		* @see {@link Rectangle.clone} For creating new rectangle copy
		*/
		copyFrom(rectangle) {
			this.x = rectangle.x;
			this.y = rectangle.y;
			this.width = rectangle.width;
			this.height = rectangle.height;
			return this;
		}
		/**
		* Copies this rectangle to another one.
		* @example
		* ```ts
		* // Basic copying
		* const source = new Rectangle(100, 100, 200, 150);
		* const target = new Rectangle();
		* source.copyTo(target);
		*
		* // Chain with other operations
		* const result = source
		*     .copyTo(new Rectangle())
		*     .getBounds();
		* ```
		* @param rectangle - The rectangle to copy to
		* @returns Returns given parameter
		* @see {@link Rectangle.copyFrom} For copying from another rectangle
		* @see {@link Rectangle.clone} For creating new rectangle copy
		*/
		copyTo(rectangle) {
			rectangle.copyFrom(this);
			return rectangle;
		}
		/**
		* Checks whether the x and y coordinates given are contained within this Rectangle
		* @example
		* ```ts
		* // Basic containment check
		* const rect = new Rectangle(100, 100, 200, 150);
		* const isInside = rect.contains(150, 125); // true
		* // Check edge cases
		* console.log(rect.contains(100, 100)); // true (on edge)
		* console.log(rect.contains(300, 250)); // false (outside)
		* ```
		* @param x - The X coordinate of the point to test
		* @param y - The Y coordinate of the point to test
		* @returns Whether the x/y coordinates are within this Rectangle
		* @see {@link Rectangle.containsRect} For rectangle containment
		* @see {@link Rectangle.strokeContains} For checking stroke intersection
		*/
		contains(x, y) {
			if (this.width <= 0 || this.height <= 0) return false;
			if (x >= this.x && x < this.x + this.width) {
				if (y >= this.y && y < this.y + this.height) return true;
			}
			return false;
		}
		/**
		* Checks whether the x and y coordinates given are contained within this rectangle including the stroke.
		* @example
		* ```ts
		* // Basic stroke check
		* const rect = new Rectangle(100, 100, 200, 150);
		* const isOnStroke = rect.strokeContains(150, 100, 4); // 4px line width
		*
		* // Check with different alignments
		* const innerStroke = rect.strokeContains(150, 100, 4, 1);   // Inside
		* const centerStroke = rect.strokeContains(150, 100, 4, 0.5); // Centered
		* const outerStroke = rect.strokeContains(150, 100, 4, 0);   // Outside
		* ```
		* @param x - The X coordinate of the point to test
		* @param y - The Y coordinate of the point to test
		* @param strokeWidth - The width of the line to check
		* @param alignment - The alignment of the stroke (1 = inner, 0.5 = centered, 0 = outer)
		* @returns Whether the x/y coordinates are within this rectangle's stroke
		* @see {@link Rectangle.contains} For checking fill containment
		* @see {@link Rectangle.getBounds} For getting stroke bounds
		*/
		strokeContains(x, y, strokeWidth, alignment = .5) {
			const { width, height } = this;
			if (width <= 0 || height <= 0) return false;
			const _x = this.x;
			const _y = this.y;
			const strokeWidthOuter = strokeWidth * (1 - alignment);
			const strokeWidthInner = strokeWidth - strokeWidthOuter;
			const outerLeft = _x - strokeWidthOuter;
			const outerRight = _x + width + strokeWidthOuter;
			const outerTop = _y - strokeWidthOuter;
			const outerBottom = _y + height + strokeWidthOuter;
			const innerLeft = _x + strokeWidthInner;
			const innerRight = _x + width - strokeWidthInner;
			const innerTop = _y + strokeWidthInner;
			const innerBottom = _y + height - strokeWidthInner;
			return x >= outerLeft && x <= outerRight && y >= outerTop && y <= outerBottom && !(x > innerLeft && x < innerRight && y > innerTop && y < innerBottom);
		}
		/**
		* Determines whether the `other` Rectangle transformed by `transform` intersects with `this` Rectangle object.
		* Returns true only if the area of the intersection is >0, this means that Rectangles
		* sharing a side are not overlapping. Another side effect is that an arealess rectangle
		* (width or height equal to zero) can't intersect any other rectangle.
		* @param {Rectangle} other - The Rectangle to intersect with `this`.
		* @param {Matrix} transform - The transformation matrix of `other`.
		* @returns {boolean} A value of `true` if the transformed `other` Rectangle intersects with `this`; otherwise `false`.
		*/
		/**
		* Determines whether the `other` Rectangle transformed by `transform` intersects with `this` Rectangle object.
		*
		* Returns true only if the area of the intersection is greater than 0.
		* This means that rectangles sharing only a side are not considered intersecting.
		* @example
		* ```ts
		* // Basic intersection check
		* const rect1 = new Rectangle(0, 0, 100, 100);
		* const rect2 = new Rectangle(50, 50, 100, 100);
		* console.log(rect1.intersects(rect2)); // true
		*
		* // With transformation matrix
		* const matrix = new Matrix();
		* matrix.rotate(Math.PI / 4); // 45 degrees
		* console.log(rect1.intersects(rect2, matrix)); // Checks with rotation
		*
		* // Edge cases
		* const zeroWidth = new Rectangle(0, 0, 0, 100);
		* console.log(rect1.intersects(zeroWidth)); // false (no area)
		* ```
		* @remarks
		* - Returns true only if intersection area is > 0
		* - Rectangles sharing only a side are not intersecting
		* - Zero-area rectangles cannot intersect anything
		* - Supports optional transformation matrix
		* @param other - The Rectangle to intersect with `this`
		* @param transform - Optional transformation matrix of `other`
		* @returns True if the transformed `other` Rectangle intersects with `this`
		* @see {@link Rectangle.containsRect} For containment testing
		* @see {@link Rectangle.contains} For point testing
		*/
		intersects(other, transform) {
			if (!transform) {
				const x02 = this.x < other.x ? other.x : this.x;
				if ((this.right > other.right ? other.right : this.right) <= x02) return false;
				const y02 = this.y < other.y ? other.y : this.y;
				return (this.bottom > other.bottom ? other.bottom : this.bottom) > y02;
			}
			const x0 = this.left;
			const x1 = this.right;
			const y0 = this.top;
			const y1 = this.bottom;
			if (x1 <= x0 || y1 <= y0) return false;
			const lt = tempPoints[0].set(other.left, other.top);
			const lb = tempPoints[1].set(other.left, other.bottom);
			const rt = tempPoints[2].set(other.right, other.top);
			const rb = tempPoints[3].set(other.right, other.bottom);
			if (rt.x <= lt.x || lb.y <= lt.y) return false;
			const s = Math.sign(transform.a * transform.d - transform.b * transform.c);
			if (s === 0) return false;
			transform.apply(lt, lt);
			transform.apply(lb, lb);
			transform.apply(rt, rt);
			transform.apply(rb, rb);
			if (Math.max(lt.x, lb.x, rt.x, rb.x) <= x0 || Math.min(lt.x, lb.x, rt.x, rb.x) >= x1 || Math.max(lt.y, lb.y, rt.y, rb.y) <= y0 || Math.min(lt.y, lb.y, rt.y, rb.y) >= y1) return false;
			const nx = s * (lb.y - lt.y);
			const ny = s * (lt.x - lb.x);
			const n00 = nx * x0 + ny * y0;
			const n10 = nx * x1 + ny * y0;
			const n01 = nx * x0 + ny * y1;
			const n11 = nx * x1 + ny * y1;
			if (Math.max(n00, n10, n01, n11) <= nx * lt.x + ny * lt.y || Math.min(n00, n10, n01, n11) >= nx * rb.x + ny * rb.y) return false;
			const mx = s * (lt.y - rt.y);
			const my = s * (rt.x - lt.x);
			const m00 = mx * x0 + my * y0;
			const m10 = mx * x1 + my * y0;
			const m01 = mx * x0 + my * y1;
			const m11 = mx * x1 + my * y1;
			if (Math.max(m00, m10, m01, m11) <= mx * lt.x + my * lt.y || Math.min(m00, m10, m01, m11) >= mx * rb.x + my * rb.y) return false;
			return true;
		}
		/**
		* Pads the rectangle making it grow in all directions.
		*
		* If paddingY is omitted, both paddingX and paddingY will be set to paddingX.
		* @example
		* ```ts
		* // Basic padding
		* const rect = new Rectangle(100, 100, 200, 150);
		* rect.pad(10); // Adds 10px padding on all sides
		*
		* // Different horizontal and vertical padding
		* const uiRect = new Rectangle(0, 0, 100, 50);
		* uiRect.pad(20, 10); // 20px horizontal, 10px vertical
		* ```
		* @remarks
		* - Adjusts x/y by subtracting padding
		* - Increases width/height by padding * 2
		* - Common in UI layout calculations
		* - Chainable with other methods
		* @param paddingX - The horizontal padding amount
		* @param paddingY - The vertical padding amount
		* @returns Returns itself
		* @see {@link Rectangle.enlarge} For growing to include another rectangle
		* @see {@link Rectangle.fit} For shrinking to fit within another rectangle
		*/
		pad(paddingX = 0, paddingY = paddingX) {
			this.x -= paddingX;
			this.y -= paddingY;
			this.width += paddingX * 2;
			this.height += paddingY * 2;
			return this;
		}
		/**
		* Fits this rectangle around the passed one.
		* @example
		* ```ts
		* // Basic fitting
		* const container = new Rectangle(0, 0, 100, 100);
		* const content = new Rectangle(25, 25, 200, 200);
		* content.fit(container); // Clips to container bounds
		* ```
		* @param rectangle - The rectangle to fit around
		* @returns Returns itself
		* @see {@link Rectangle.enlarge} For growing to include another rectangle
		* @see {@link Rectangle.pad} For adding padding around the rectangle
		*/
		fit(rectangle) {
			const x1 = Math.max(this.x, rectangle.x);
			const x2 = Math.min(this.x + this.width, rectangle.x + rectangle.width);
			const y1 = Math.max(this.y, rectangle.y);
			const y2 = Math.min(this.y + this.height, rectangle.y + rectangle.height);
			this.x = x1;
			this.width = Math.max(x2 - x1, 0);
			this.y = y1;
			this.height = Math.max(y2 - y1, 0);
			return this;
		}
		/**
		* Enlarges rectangle so that its corners lie on a grid defined by resolution.
		* @example
		* ```ts
		* // Basic grid alignment
		* const rect = new Rectangle(10.2, 10.6, 100.8, 100.4);
		* rect.ceil(); // Aligns to whole pixels
		*
		* // Custom resolution grid
		* const uiRect = new Rectangle(5.3, 5.7, 50.2, 50.8);
		* uiRect.ceil(0.5); // Aligns to half pixels
		*
		* // Use with precision value
		* const preciseRect = new Rectangle(20.001, 20.999, 100.001, 100.999);
		* preciseRect.ceil(1, 0.01); // Handles small decimal variations
		* ```
		* @param resolution - The grid size to align to (1 = whole pixels)
		* @param eps - Small number to prevent floating point errors
		* @returns Returns itself
		* @see {@link Rectangle.fit} For constraining to bounds
		* @see {@link Rectangle.enlarge} For growing dimensions
		*/
		ceil(resolution = 1, eps = .001) {
			const x2 = Math.ceil((this.x + this.width - eps) * resolution) / resolution;
			const y2 = Math.ceil((this.y + this.height - eps) * resolution) / resolution;
			this.x = Math.floor((this.x + eps) * resolution) / resolution;
			this.y = Math.floor((this.y + eps) * resolution) / resolution;
			this.width = x2 - this.x;
			this.height = y2 - this.y;
			return this;
		}
		/**
		* Scales the rectangle's dimensions and position by the specified factors.
		* @example
		* ```ts
		* const rect = new Rectangle(50, 50, 100, 100);
		*
		* // Scale uniformly
		* rect.scale(0.5, 0.5);
		* // rect is now: x=25, y=25, width=50, height=50
		*
		* // non-uniformly
		* rect.scale(0.5, 1);
		* // rect is now: x=25, y=50, width=50, height=100
		* ```
		* @param x - The factor by which to scale the horizontal properties (x, width).
		* @param y - The factor by which to scale the vertical properties (y, height).
		* @returns Returns itself
		*/
		scale(x, y = x) {
			this.x *= x;
			this.y *= y;
			this.width *= x;
			this.height *= y;
			return this;
		}
		/**
		* Enlarges this rectangle to include the passed rectangle.
		* @example
		* ```ts
		* // Basic enlargement
		* const rect = new Rectangle(50, 50, 100, 100);
		* const other = new Rectangle(0, 0, 200, 75);
		* rect.enlarge(other);
		* // rect is now: x=0, y=0, width=200, height=150
		*
		* // Use for bounding box calculation
		* const bounds = new Rectangle();
		* objects.forEach((obj) => {
		*     bounds.enlarge(obj.getBounds());
		* });
		* ```
		* @param rectangle - The rectangle to include
		* @returns Returns itself
		* @see {@link Rectangle.fit} For shrinking to fit within another rectangle
		* @see {@link Rectangle.pad} For adding padding around the rectangle
		*/
		enlarge(rectangle) {
			const x1 = Math.min(this.x, rectangle.x);
			const x2 = Math.max(this.x + this.width, rectangle.x + rectangle.width);
			const y1 = Math.min(this.y, rectangle.y);
			const y2 = Math.max(this.y + this.height, rectangle.y + rectangle.height);
			this.x = x1;
			this.width = x2 - x1;
			this.y = y1;
			this.height = y2 - y1;
			return this;
		}
		/**
		* Returns the framing rectangle of the rectangle as a Rectangle object
		* @example
		* ```ts
		* // Basic bounds retrieval
		* const rect = new Rectangle(100, 100, 200, 150);
		* const bounds = rect.getBounds();
		*
		* // Reuse existing rectangle
		* const out = new Rectangle();
		* rect.getBounds(out);
		* ```
		* @param out - Optional rectangle to store the result
		* @returns The framing rectangle
		* @see {@link Rectangle.copyFrom} For direct copying
		* @see {@link Rectangle.clone} For creating new copy
		*/
		getBounds(out) {
			out || (out = new Rectangle());
			out.copyFrom(this);
			return out;
		}
		/**
		* Determines whether another Rectangle is fully contained within this Rectangle.
		*
		* Rectangles that occupy the same space are considered to be containing each other.
		*
		* Rectangles without area (width or height equal to zero) can't contain anything,
		* not even other arealess rectangles.
		* @example
		* ```ts
		* // Check if one rectangle contains another
		* const container = new Rectangle(0, 0, 100, 100);
		* const inner = new Rectangle(25, 25, 50, 50);
		*
		* console.log(container.containsRect(inner)); // true
		*
		* // Check overlapping rectangles
		* const partial = new Rectangle(75, 75, 50, 50);
		* console.log(container.containsRect(partial)); // false
		*
		* // Zero-area rectangles can't contain anything
		* const empty = new Rectangle(0, 0, 0, 100);
		* console.log(empty.containsRect(inner)); // false
		* ```
		* @param other - The Rectangle to check for containment
		* @returns True if other is fully contained within this Rectangle
		* @see {@link Rectangle.contains} For point containment
		* @see {@link Rectangle.intersects} For overlap testing
		*/
		containsRect(other) {
			if (this.width <= 0 || this.height <= 0) return false;
			const x1 = other.x;
			const y1 = other.y;
			const x2 = other.x + other.width;
			const y2 = other.y + other.height;
			return x1 >= this.x && x1 < this.x + this.width && y1 >= this.y && y1 < this.y + this.height && x2 >= this.x && x2 <= this.x + this.width && y2 >= this.y && y2 <= this.y + this.height;
		}
		/**
		* Sets the position and dimensions of the rectangle.
		* @example
		* ```ts
		* // Basic usage
		* const rect = new Rectangle();
		* rect.set(100, 100, 200, 150);
		*
		* // Chain with other operations
		* const bounds = new Rectangle()
		*     .set(0, 0, 100, 100)
		*     .pad(10);
		* ```
		* @param x - The X coordinate of the upper-left corner of the rectangle
		* @param y - The Y coordinate of the upper-left corner of the rectangle
		* @param width - The overall width of the rectangle
		* @param height - The overall height of the rectangle
		* @returns Returns itself for method chaining
		* @see {@link Rectangle.copyFrom} For copying from another rectangle
		* @see {@link Rectangle.clone} For creating a new copy
		*/
		set(x, y, width, height) {
			this.x = x;
			this.y = y;
			this.width = width;
			this.height = height;
			return this;
		}
		toString() {
			return `[pixi.js/math:Rectangle x=${this.x} y=${this.y} width=${this.width} height=${this.height}]`;
		}
	};
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/scene/container/bounds/Bounds.mjs
var defaultMatrix, Bounds;
var init_Bounds = __esmMin((() => {
	init_Matrix();
	init_Rectangle();
	defaultMatrix = new Matrix();
	Bounds = class Bounds {
		/**
		* Creates a new Bounds object.
		* @param minX - The minimum X coordinate of the bounds.
		* @param minY - The minimum Y coordinate of the bounds.
		* @param maxX - The maximum X coordinate of the bounds.
		* @param maxY - The maximum Y coordinate of the bounds.
		*/
		constructor(minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity) {
			/**
			* The minimum X coordinate of the bounds.
			* Represents the leftmost edge of the bounding box.
			* @example
			* ```ts
			* const bounds = new Bounds();
			* // Set left edge
			* bounds.minX = 100;
			* ```
			* @default Infinity
			*/
			this.minX = Infinity;
			/**
			* The minimum Y coordinate of the bounds.
			* Represents the topmost edge of the bounding box.
			* @example
			* ```ts
			* const bounds = new Bounds();
			* // Set top edge
			* bounds.minY = 100;
			* ```
			* @default Infinity
			*/
			this.minY = Infinity;
			/**
			* The maximum X coordinate of the bounds.
			* Represents the rightmost edge of the bounding box.
			* @example
			* ```ts
			* const bounds = new Bounds();
			* // Set right edge
			* bounds.maxX = 200;
			* // Get width
			* const width = bounds.maxX - bounds.minX;
			* ```
			* @default -Infinity
			*/
			this.maxX = -Infinity;
			/**
			* The maximum Y coordinate of the bounds.
			* Represents the bottommost edge of the bounding box.
			* @example
			* ```ts
			* const bounds = new Bounds();
			* // Set bottom edge
			* bounds.maxY = 200;
			* // Get height
			* const height = bounds.maxY - bounds.minY;
			* ```
			* @default -Infinity
			*/
			this.maxY = -Infinity;
			/**
			* The transformation matrix applied to this bounds object.
			* Used when calculating bounds with transforms.
			* @example
			* ```ts
			* const bounds = new Bounds();
			*
			* // Apply translation matrix
			* bounds.matrix = new Matrix()
			*     .translate(100, 100);
			*
			* // Combine transformations
			* bounds.matrix = new Matrix()
			*     .translate(50, 50)
			*     .rotate(Math.PI / 4)
			*     .scale(2, 2);
			*
			* // Use in bounds calculations
			* bounds.addFrame(0, 0, 100, 100); // Uses current matrix
			* bounds.addFrame(0, 0, 100, 100, customMatrix); // Override matrix
			* ```
			* @advanced
			*/
			this.matrix = defaultMatrix;
			this.minX = minX;
			this.minY = minY;
			this.maxX = maxX;
			this.maxY = maxY;
		}
		/**
		* Checks if bounds are empty, meaning either width or height is zero or negative.
		* Empty bounds occur when min values exceed max values on either axis.
		* @example
		* ```ts
		* const bounds = new Bounds();
		*
		* // Check if newly created bounds are empty
		* console.log(bounds.isEmpty()); // true, default bounds are empty
		*
		* // Add frame and check again
		* bounds.addFrame(0, 0, 100, 100);
		* console.log(bounds.isEmpty()); // false, bounds now have area
		*
		* // Clear bounds
		* bounds.clear();
		* console.log(bounds.isEmpty()); // true, bounds are empty again
		* ```
		* @returns True if bounds are empty (have no area)
		* @see {@link Bounds#clear} For resetting bounds
		* @see {@link Bounds#isValid} For checking validity
		*/
		isEmpty() {
			return this.minX > this.maxX || this.minY > this.maxY;
		}
		/**
		* The bounding rectangle representation of these bounds.
		* Lazily creates and updates a Rectangle instance based on the current bounds.
		* @example
		* ```ts
		* const bounds = new Bounds(0, 0, 100, 100);
		*
		* // Get rectangle representation
		* const rect = bounds.rectangle;
		* console.log(rect.x, rect.y, rect.width, rect.height);
		*
		* // Use for hit testing
		* if (bounds.rectangle.contains(mouseX, mouseY)) {
		*     console.log('Mouse is inside bounds!');
		* }
		* ```
		* @see {@link Rectangle} For rectangle methods
		* @see {@link Bounds.isEmpty} For bounds validation
		*/
		get rectangle() {
			if (!this._rectangle) this._rectangle = new Rectangle();
			const rectangle = this._rectangle;
			if (this.minX > this.maxX || this.minY > this.maxY) {
				rectangle.x = 0;
				rectangle.y = 0;
				rectangle.width = 0;
				rectangle.height = 0;
			} else rectangle.copyFromBounds(this);
			return rectangle;
		}
		/**
		* Clears the bounds and resets all coordinates to their default values.
		* Resets the transformation matrix back to identity.
		* @example
		* ```ts
		* const bounds = new Bounds(0, 0, 100, 100);
		* console.log(bounds.isEmpty()); // false
		* // Clear the bounds
		* bounds.clear();
		* console.log(bounds.isEmpty()); // true
		* ```
		* @returns This bounds object for chaining
		*/
		clear() {
			this.minX = Infinity;
			this.minY = Infinity;
			this.maxX = -Infinity;
			this.maxY = -Infinity;
			this.matrix = defaultMatrix;
			return this;
		}
		/**
		* Sets the bounds directly using coordinate values.
		* Provides a way to set all bounds values at once.
		* @example
		* ```ts
		* const bounds = new Bounds();
		* bounds.set(0, 0, 100, 100);
		* ```
		* @param x0 - Left X coordinate of frame
		* @param y0 - Top Y coordinate of frame
		* @param x1 - Right X coordinate of frame
		* @param y1 - Bottom Y coordinate of frame
		* @see {@link Bounds#addFrame} For matrix-aware bounds setting
		* @see {@link Bounds#clear} For resetting bounds
		*/
		set(x0, y0, x1, y1) {
			this.minX = x0;
			this.minY = y0;
			this.maxX = x1;
			this.maxY = y1;
		}
		/**
		* Adds a rectangular frame to the bounds, optionally transformed by a matrix.
		* Updates the bounds to encompass the new frame coordinates.
		* @example
		* ```ts
		* const bounds = new Bounds();
		* bounds.addFrame(0, 0, 100, 100);
		*
		* // Add transformed frame
		* const matrix = new Matrix()
		*     .translate(50, 50)
		*     .rotate(Math.PI / 4);
		* bounds.addFrame(0, 0, 100, 100, matrix);
		* ```
		* @param x0 - Left X coordinate of frame
		* @param y0 - Top Y coordinate of frame
		* @param x1 - Right X coordinate of frame
		* @param y1 - Bottom Y coordinate of frame
		* @param matrix - Optional transformation matrix
		* @see {@link Bounds#addRect} For adding Rectangle objects
		* @see {@link Bounds#addBounds} For adding other Bounds
		*/
		addFrame(x0, y0, x1, y1, matrix) {
			matrix || (matrix = this.matrix);
			const a = matrix.a;
			const b = matrix.b;
			const c = matrix.c;
			const d = matrix.d;
			const tx = matrix.tx;
			const ty = matrix.ty;
			let minX = this.minX;
			let minY = this.minY;
			let maxX = this.maxX;
			let maxY = this.maxY;
			let x = a * x0 + c * y0 + tx;
			let y = b * x0 + d * y0 + ty;
			if (x < minX) minX = x;
			if (y < minY) minY = y;
			if (x > maxX) maxX = x;
			if (y > maxY) maxY = y;
			x = a * x1 + c * y0 + tx;
			y = b * x1 + d * y0 + ty;
			if (x < minX) minX = x;
			if (y < minY) minY = y;
			if (x > maxX) maxX = x;
			if (y > maxY) maxY = y;
			x = a * x0 + c * y1 + tx;
			y = b * x0 + d * y1 + ty;
			if (x < minX) minX = x;
			if (y < minY) minY = y;
			if (x > maxX) maxX = x;
			if (y > maxY) maxY = y;
			x = a * x1 + c * y1 + tx;
			y = b * x1 + d * y1 + ty;
			if (x < minX) minX = x;
			if (y < minY) minY = y;
			if (x > maxX) maxX = x;
			if (y > maxY) maxY = y;
			this.minX = minX;
			this.minY = minY;
			this.maxX = maxX;
			this.maxY = maxY;
		}
		/**
		* Adds a rectangle to the bounds, optionally transformed by a matrix.
		* Updates the bounds to encompass the given rectangle.
		* @example
		* ```ts
		* const bounds = new Bounds();
		* // Add simple rectangle
		* const rect = new Rectangle(0, 0, 100, 100);
		* bounds.addRect(rect);
		*
		* // Add transformed rectangle
		* const matrix = new Matrix()
		*     .translate(50, 50)
		*     .rotate(Math.PI / 4);
		* bounds.addRect(rect, matrix);
		* ```
		* @param rect - The rectangle to be added
		* @param matrix - Optional transformation matrix
		* @see {@link Bounds#addFrame} For adding raw coordinates
		* @see {@link Bounds#addBounds} For adding other bounds
		*/
		addRect(rect, matrix) {
			this.addFrame(rect.x, rect.y, rect.x + rect.width, rect.y + rect.height, matrix);
		}
		/**
		* Adds another bounds object to this one, optionally transformed by a matrix.
		* Expands the bounds to include the given bounds' area.
		* @example
		* ```ts
		* const bounds = new Bounds();
		*
		* // Add child bounds
		* const childBounds = sprite.getBounds();
		* bounds.addBounds(childBounds);
		*
		* // Add transformed bounds
		* const matrix = new Matrix()
		*     .scale(2, 2);
		* bounds.addBounds(childBounds, matrix);
		* ```
		* @param bounds - The bounds to be added
		* @param matrix - Optional transformation matrix
		* @see {@link Bounds#addFrame} For adding raw coordinates
		* @see {@link Bounds#addRect} For adding rectangles
		*/
		addBounds(bounds, matrix) {
			this.addFrame(bounds.minX, bounds.minY, bounds.maxX, bounds.maxY, matrix);
		}
		/**
		* Adds other Bounds as a mask, creating an intersection of the two bounds.
		* Only keeps the overlapping region between current bounds and mask bounds.
		* @example
		* ```ts
		* const bounds = new Bounds(0, 0, 100, 100);
		* // Create mask bounds
		* const mask = new Bounds();
		* mask.addFrame(50, 50, 150, 150);
		* // Apply mask - results in bounds of (50,50,100,100)
		* bounds.addBoundsMask(mask);
		* ```
		* @param mask - The Bounds to use as a mask
		* @see {@link Bounds#addBounds} For union operation
		* @see {@link Bounds#fit} For fitting to rectangle
		*/
		addBoundsMask(mask) {
			this.minX = this.minX > mask.minX ? this.minX : mask.minX;
			this.minY = this.minY > mask.minY ? this.minY : mask.minY;
			this.maxX = this.maxX < mask.maxX ? this.maxX : mask.maxX;
			this.maxY = this.maxY < mask.maxY ? this.maxY : mask.maxY;
		}
		/**
		* Applies a transformation matrix to the bounds, updating its coordinates.
		* Transforms all corners of the bounds using the given matrix.
		* @example
		* ```ts
		* const bounds = new Bounds(0, 0, 100, 100);
		* // Apply translation
		* const translateMatrix = new Matrix()
		*     .translate(50, 50);
		* bounds.applyMatrix(translateMatrix);
		* ```
		* @param matrix - The matrix to apply to the bounds
		* @see {@link Matrix} For matrix operations
		* @see {@link Bounds#addFrame} For adding transformed frames
		*/
		applyMatrix(matrix) {
			const minX = this.minX;
			const minY = this.minY;
			const maxX = this.maxX;
			const maxY = this.maxY;
			const { a, b, c, d, tx, ty } = matrix;
			let x = a * minX + c * minY + tx;
			let y = b * minX + d * minY + ty;
			this.minX = x;
			this.minY = y;
			this.maxX = x;
			this.maxY = y;
			x = a * maxX + c * minY + tx;
			y = b * maxX + d * minY + ty;
			this.minX = x < this.minX ? x : this.minX;
			this.minY = y < this.minY ? y : this.minY;
			this.maxX = x > this.maxX ? x : this.maxX;
			this.maxY = y > this.maxY ? y : this.maxY;
			x = a * minX + c * maxY + tx;
			y = b * minX + d * maxY + ty;
			this.minX = x < this.minX ? x : this.minX;
			this.minY = y < this.minY ? y : this.minY;
			this.maxX = x > this.maxX ? x : this.maxX;
			this.maxY = y > this.maxY ? y : this.maxY;
			x = a * maxX + c * maxY + tx;
			y = b * maxX + d * maxY + ty;
			this.minX = x < this.minX ? x : this.minX;
			this.minY = y < this.minY ? y : this.minY;
			this.maxX = x > this.maxX ? x : this.maxX;
			this.maxY = y > this.maxY ? y : this.maxY;
		}
		/**
		* Resizes the bounds object to fit within the given rectangle.
		* Clips the bounds if they extend beyond the rectangle's edges.
		* @example
		* ```ts
		* const bounds = new Bounds(0, 0, 200, 200);
		* // Fit within viewport
		* const viewport = new Rectangle(50, 50, 100, 100);
		* bounds.fit(viewport);
		* // bounds are now (50, 50, 150, 150)
		* ```
		* @param rect - The rectangle to fit within
		* @returns This bounds object for chaining
		* @see {@link Bounds#addBoundsMask} For intersection
		* @see {@link Bounds#pad} For expanding bounds
		*/
		fit(rect) {
			if (this.minX < rect.left) this.minX = rect.left;
			if (this.maxX > rect.right) this.maxX = rect.right;
			if (this.minY < rect.top) this.minY = rect.top;
			if (this.maxY > rect.bottom) this.maxY = rect.bottom;
			return this;
		}
		/**
		* Resizes the bounds object to include the given bounds.
		* Similar to fit() but works with raw coordinate values instead of a Rectangle.
		* @example
		* ```ts
		* const bounds = new Bounds(0, 0, 200, 200);
		* // Fit to specific coordinates
		* bounds.fitBounds(50, 150, 50, 150);
		* // bounds are now (50, 50, 150, 150)
		* ```
		* @param left - The left value of the bounds
		* @param right - The right value of the bounds
		* @param top - The top value of the bounds
		* @param bottom - The bottom value of the bounds
		* @returns This bounds object for chaining
		* @see {@link Bounds#fit} For fitting to Rectangle
		* @see {@link Bounds#addBoundsMask} For intersection
		*/
		fitBounds(left, right, top, bottom) {
			if (this.minX < left) this.minX = left;
			if (this.maxX > right) this.maxX = right;
			if (this.minY < top) this.minY = top;
			if (this.maxY > bottom) this.maxY = bottom;
			return this;
		}
		/**
		* Pads bounds object, making it grow in all directions.
		* If paddingY is omitted, both paddingX and paddingY will be set to paddingX.
		* @example
		* ```ts
		* const bounds = new Bounds(0, 0, 100, 100);
		*
		* // Add equal padding
		* bounds.pad(10);
		* // bounds are now (-10, -10, 110, 110)
		*
		* // Add different padding for x and y
		* bounds.pad(20, 10);
		* // bounds are now (-30, -20, 130, 120)
		* ```
		* @param paddingX - The horizontal padding amount
		* @param paddingY - The vertical padding amount
		* @returns This bounds object for chaining
		* @see {@link Bounds#fit} For constraining bounds
		* @see {@link Bounds#scale} For uniform scaling
		*/
		pad(paddingX, paddingY = paddingX) {
			this.minX -= paddingX;
			this.maxX += paddingX;
			this.minY -= paddingY;
			this.maxY += paddingY;
			return this;
		}
		/**
		* Ceils the bounds by rounding up max values and rounding down min values.
		* Useful for pixel-perfect calculations and avoiding fractional pixels.
		* @example
		* ```ts
		* const bounds = new Bounds();
		* bounds.set(10.2, 10.9, 50.1, 50.8);
		*
		* // Round to whole pixels
		* bounds.ceil();
		* // bounds are now (10, 10, 51, 51)
		* ```
		* @returns This bounds object for chaining
		* @see {@link Bounds#scale} For size adjustments
		* @see {@link Bounds#fit} For constraining bounds
		*/
		ceil() {
			this.minX = Math.floor(this.minX);
			this.minY = Math.floor(this.minY);
			this.maxX = Math.ceil(this.maxX);
			this.maxY = Math.ceil(this.maxY);
			return this;
		}
		/**
		* Creates a new Bounds instance with the same values.
		* @example
		* ```ts
		* const bounds = new Bounds(0, 0, 100, 100);
		*
		* // Create a copy
		* const copy = bounds.clone();
		*
		* // Original and copy are independent
		* bounds.pad(10);
		* console.log(copy.width === bounds.width); // false
		* ```
		* @returns A new Bounds instance with the same values
		* @see {@link Bounds#copyFrom} For reusing existing bounds
		*/
		clone() {
			return new Bounds(this.minX, this.minY, this.maxX, this.maxY);
		}
		/**
		* Scales the bounds by the given values, adjusting all edges proportionally.
		* @example
		* ```ts
		* const bounds = new Bounds(0, 0, 100, 100);
		*
		* // Scale uniformly
		* bounds.scale(2);
		* // bounds are now (0, 0, 200, 200)
		*
		* // Scale non-uniformly
		* bounds.scale(0.5, 2);
		* // bounds are now (0, 0, 100, 400)
		* ```
		* @param x - The X value to scale by
		* @param y - The Y value to scale by (defaults to x)
		* @returns This bounds object for chaining
		* @see {@link Bounds#pad} For adding padding
		* @see {@link Bounds#fit} For constraining size
		*/
		scale(x, y = x) {
			this.minX *= x;
			this.minY *= y;
			this.maxX *= x;
			this.maxY *= y;
			return this;
		}
		/**
		* The x position of the bounds in local space.
		* Setting this value will move the bounds while maintaining its width.
		* @example
		* ```ts
		* const bounds = new Bounds(0, 0, 100, 100);
		* // Get x position
		* console.log(bounds.x); // 0
		*
		* // Move bounds horizontally
		* bounds.x = 50;
		* console.log(bounds.minX, bounds.maxX); // 50, 150
		*
		* // Width stays the same
		* console.log(bounds.width); // Still 100
		* ```
		*/
		get x() {
			return this.minX;
		}
		set x(value) {
			const width = this.maxX - this.minX;
			this.minX = value;
			this.maxX = value + width;
		}
		/**
		* The y position of the bounds in local space.
		* Setting this value will move the bounds while maintaining its height.
		* @example
		* ```ts
		* const bounds = new Bounds(0, 0, 100, 100);
		* // Get y position
		* console.log(bounds.y); // 0
		*
		* // Move bounds vertically
		* bounds.y = 50;
		* console.log(bounds.minY, bounds.maxY); // 50, 150
		*
		* // Height stays the same
		* console.log(bounds.height); // Still 100
		* ```
		*/
		get y() {
			return this.minY;
		}
		set y(value) {
			const height = this.maxY - this.minY;
			this.minY = value;
			this.maxY = value + height;
		}
		/**
		* The width value of the bounds.
		* Represents the distance between minX and maxX coordinates.
		* @example
		* ```ts
		* const bounds = new Bounds(0, 0, 100, 100);
		* // Get width
		* console.log(bounds.width); // 100
		* // Resize width
		* bounds.width = 200;
		* console.log(bounds.maxX - bounds.minX); // 200
		* ```
		*/
		get width() {
			return this.maxX - this.minX;
		}
		set width(value) {
			this.maxX = this.minX + value;
		}
		/**
		* The height value of the bounds.
		* Represents the distance between minY and maxY coordinates.
		* @example
		* ```ts
		* const bounds = new Bounds(0, 0, 100, 100);
		* // Get height
		* console.log(bounds.height); // 100
		* // Resize height
		* bounds.height = 150;
		* console.log(bounds.maxY - bounds.minY); // 150
		* ```
		*/
		get height() {
			return this.maxY - this.minY;
		}
		set height(value) {
			this.maxY = this.minY + value;
		}
		/**
		* The left edge coordinate of the bounds.
		* Alias for minX.
		* @example
		* ```ts
		* const bounds = new Bounds(50, 0, 150, 100);
		* console.log(bounds.left); // 50
		* console.log(bounds.left === bounds.minX); // true
		* ```
		* @readonly
		*/
		get left() {
			return this.minX;
		}
		/**
		* The right edge coordinate of the bounds.
		* Alias for maxX.
		* @example
		* ```ts
		* const bounds = new Bounds(0, 0, 100, 100);
		* console.log(bounds.right); // 100
		* console.log(bounds.right === bounds.maxX); // true
		* ```
		* @readonly
		*/
		get right() {
			return this.maxX;
		}
		/**
		* The top edge coordinate of the bounds.
		* Alias for minY.
		* @example
		* ```ts
		* const bounds = new Bounds(0, 25, 100, 125);
		* console.log(bounds.top); // 25
		* console.log(bounds.top === bounds.minY); // true
		* ```
		* @readonly
		*/
		get top() {
			return this.minY;
		}
		/**
		* The bottom edge coordinate of the bounds.
		* Alias for maxY.
		* @example
		* ```ts
		* const bounds = new Bounds(0, 0, 100, 200);
		* console.log(bounds.bottom); // 200
		* console.log(bounds.bottom === bounds.maxY); // true
		* ```
		* @readonly
		*/
		get bottom() {
			return this.maxY;
		}
		/**
		* Whether the bounds has positive width and height.
		* Checks if both dimensions are greater than zero.
		* @example
		* ```ts
		* const bounds = new Bounds(0, 0, 100, 100);
		* // Check if bounds are positive
		* console.log(bounds.isPositive); // true
		*
		* // Negative bounds
		* bounds.maxX = bounds.minX;
		* console.log(bounds.isPositive); // false, width is 0
		* ```
		* @readonly
		* @see {@link Bounds#isEmpty} For checking empty state
		* @see {@link Bounds#isValid} For checking validity
		*/
		get isPositive() {
			return this.maxX - this.minX > 0 && this.maxY - this.minY > 0;
		}
		/**
		* Whether the bounds has valid coordinates.
		* Checks if the bounds has been initialized with real values.
		* @example
		* ```ts
		* const bounds = new Bounds();
		* console.log(bounds.isValid); // false, default state
		*
		* // Set valid bounds
		* bounds.addFrame(0, 0, 100, 100);
		* console.log(bounds.isValid); // true
		* ```
		* @readonly
		* @see {@link Bounds#isEmpty} For checking empty state
		* @see {@link Bounds#isPositive} For checking dimensions
		*/
		get isValid() {
			return this.minX + this.minY !== Infinity;
		}
		/**
		* Adds vertices from a Float32Array to the bounds, optionally transformed by a matrix.
		* Used for efficiently updating bounds from raw vertex data.
		* @example
		* ```ts
		* const bounds = new Bounds();
		*
		* // Add vertices from geometry
		* const vertices = new Float32Array([
		*     0, 0,    // Vertex 1
		*     100, 0,  // Vertex 2
		*     100, 100 // Vertex 3
		* ]);
		* bounds.addVertexData(vertices, 0, 6);
		*
		* // Add transformed vertices
		* const matrix = new Matrix()
		*     .translate(50, 50)
		*     .rotate(Math.PI / 4);
		* bounds.addVertexData(vertices, 0, 6, matrix);
		*
		* // Add subset of vertices
		* bounds.addVertexData(vertices, 2, 4); // Only second vertex
		* ```
		* @param vertexData - The array of vertices to add
		* @param beginOffset - Starting index in the vertex array
		* @param endOffset - Ending index in the vertex array (excluded)
		* @param matrix - Optional transformation matrix
		* @see {@link Bounds#addFrame} For adding rectangular frames
		* @see {@link Matrix} For transformation details
		*/
		addVertexData(vertexData, beginOffset, endOffset, matrix) {
			let minX = this.minX;
			let minY = this.minY;
			let maxX = this.maxX;
			let maxY = this.maxY;
			matrix || (matrix = this.matrix);
			const a = matrix.a;
			const b = matrix.b;
			const c = matrix.c;
			const d = matrix.d;
			const tx = matrix.tx;
			const ty = matrix.ty;
			for (let i = beginOffset; i < endOffset; i += 2) {
				const localX = vertexData[i];
				const localY = vertexData[i + 1];
				const x = a * localX + c * localY + tx;
				const y = b * localX + d * localY + ty;
				minX = x < minX ? x : minX;
				minY = y < minY ? y : minY;
				maxX = x > maxX ? x : maxX;
				maxY = y > maxY ? y : maxY;
			}
			this.minX = minX;
			this.minY = minY;
			this.maxX = maxX;
			this.maxY = maxY;
		}
		/**
		* Checks if a point is contained within the bounds.
		* Returns true if the point's coordinates fall within the bounds' area.
		* @example
		* ```ts
		* const bounds = new Bounds(0, 0, 100, 100);
		* // Basic point check
		* console.log(bounds.containsPoint(50, 50)); // true
		* console.log(bounds.containsPoint(150, 150)); // false
		*
		* // Check edges
		* console.log(bounds.containsPoint(0, 0));   // true, includes edges
		* console.log(bounds.containsPoint(100, 100)); // true, includes edges
		* ```
		* @param x - x coordinate to check
		* @param y - y coordinate to check
		* @returns True if the point is inside the bounds
		* @see {@link Bounds#isPositive} For valid bounds check
		* @see {@link Bounds#rectangle} For Rectangle representation
		*/
		containsPoint(x, y) {
			if (this.minX <= x && this.minY <= y && this.maxX >= x && this.maxY >= y) return true;
			return false;
		}
		/**
		* Returns a string representation of the bounds.
		* Useful for debugging and logging bounds information.
		* @example
		* ```ts
		* const bounds = new Bounds(0, 0, 100, 100);
		* console.log(bounds.toString()); // "[pixi.js:Bounds minX=0 minY=0 maxX=100 maxY=100 width=100 height=100]"
		* ```
		* @returns A string describing the bounds
		* @see {@link Bounds#copyFrom} For copying bounds
		* @see {@link Bounds#clone} For creating a new instance
		*/
		toString() {
			return `[pixi.js:Bounds minX=${this.minX} minY=${this.minY} maxX=${this.maxX} maxY=${this.maxY} width=${this.width} height=${this.height}]`;
		}
		/**
		* Copies the bounds from another bounds object.
		* Useful for reusing bounds objects and avoiding allocations.
		* @example
		* ```ts
		* const sourceBounds = new Bounds(0, 0, 100, 100);
		* // Copy bounds
		* const targetBounds = new Bounds();
		* targetBounds.copyFrom(sourceBounds);
		* ```
		* @param bounds - The bounds to copy from
		* @returns This bounds object for chaining
		* @see {@link Bounds#clone} For creating new instances
		*/
		copyFrom(bounds) {
			this.minX = bounds.minX;
			this.minY = bounds.minY;
			this.maxX = bounds.maxX;
			this.maxY = bounds.maxY;
			return this;
		}
	};
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/scene/container/bounds/utils/matrixAndBoundsPool.mjs
var matrixPool, boundsPool;
var init_matrixAndBoundsPool = __esmMin((() => {
	init_Matrix();
	init_PoolGroup();
	init_Bounds();
	matrixPool = BigPool.getPool(Matrix);
	boundsPool = BigPool.getPool(Bounds);
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/scene/container/container-mixins/getFastGlobalBoundsMixin.mjs
var tempMatrix$1, getFastGlobalBoundsMixin;
var init_getFastGlobalBoundsMixin = __esmMin((() => {
	init_Matrix();
	init_Bounds();
	init_matrixAndBoundsPool();
	tempMatrix$1 = new Matrix();
	getFastGlobalBoundsMixin = {
		getFastGlobalBounds(factorRenderLayers, bounds) {
			bounds || (bounds = new Bounds());
			bounds.clear();
			this._getGlobalBoundsRecursive(!!factorRenderLayers, bounds, this.parentRenderLayer);
			if (!bounds.isValid) bounds.set(0, 0, 0, 0);
			const renderGroup = this.renderGroup || this.parentRenderGroup;
			bounds.applyMatrix(renderGroup.worldTransform);
			return bounds;
		},
		_getGlobalBoundsRecursive(factorRenderLayers, bounds, currentLayer) {
			let localBounds = bounds;
			if (factorRenderLayers && this.parentRenderLayer && this.parentRenderLayer !== currentLayer) return;
			if (this.localDisplayStatus !== 7 || !this.measurable) return;
			const manageEffects = !!this.effects.length;
			if (this.renderGroup || manageEffects) localBounds = boundsPool.get().clear();
			if (this.boundsArea) bounds.addRect(this.boundsArea, this.worldTransform);
			else {
				if (this.renderPipeId) {
					const viewBounds = this.bounds;
					localBounds.addFrame(viewBounds.minX, viewBounds.minY, viewBounds.maxX, viewBounds.maxY, this.groupTransform);
				}
				const children = this.children;
				for (let i = 0; i < children.length; i++) children[i]._getGlobalBoundsRecursive(factorRenderLayers, localBounds, currentLayer);
			}
			if (manageEffects) {
				let advanced = false;
				const renderGroup = this.renderGroup || this.parentRenderGroup;
				for (let i = 0; i < this.effects.length; i++) if (this.effects[i].addBounds) {
					if (!advanced) {
						advanced = true;
						localBounds.applyMatrix(renderGroup.worldTransform);
					}
					this.effects[i].addBounds(localBounds, true);
				}
				if (advanced) localBounds.applyMatrix(renderGroup.worldTransform.copyTo(tempMatrix$1).invert());
				bounds.addBounds(localBounds);
				boundsPool.return(localBounds);
			} else if (this.renderGroup) {
				bounds.addBounds(localBounds, this.relativeGroupTransform);
				boundsPool.return(localBounds);
			}
		}
	};
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/scene/container/bounds/getGlobalBounds.mjs
function getGlobalBounds(target, skipUpdateTransform, bounds) {
	bounds.clear();
	let parentTransform;
	let pooledMatrix;
	if (target.parent) {
		if (!skipUpdateTransform) {
			pooledMatrix = matrixPool.get().identity();
			parentTransform = updateTransformBackwards(target, pooledMatrix);
		} else parentTransform = target.parent.worldTransform;
	} else parentTransform = Matrix.IDENTITY;
	_getGlobalBounds(target, bounds, parentTransform, skipUpdateTransform);
	if (pooledMatrix) matrixPool.return(pooledMatrix);
	if (!bounds.isValid) bounds.set(0, 0, 0, 0);
	return bounds;
}
function _getGlobalBounds(target, bounds, parentTransform, skipUpdateTransform) {
	if (!target.visible || !target.measurable) return;
	let worldTransform;
	if (!skipUpdateTransform) {
		target.updateLocalTransform();
		worldTransform = matrixPool.get();
		worldTransform.appendFrom(target.localTransform, parentTransform);
	} else worldTransform = target.worldTransform;
	const parentBounds = bounds;
	const preserveBounds = !!target.effects.length;
	if (preserveBounds) bounds = boundsPool.get().clear();
	if (target.boundsArea) bounds.addRect(target.boundsArea, worldTransform);
	else {
		const renderableBounds = target.bounds;
		if (renderableBounds && !renderableBounds.isEmpty()) {
			bounds.matrix = worldTransform;
			bounds.addBounds(renderableBounds);
		}
		for (let i = 0; i < target.children.length; i++) _getGlobalBounds(target.children[i], bounds, worldTransform, skipUpdateTransform);
	}
	if (preserveBounds) {
		for (let i = 0; i < target.effects.length; i++) target.effects[i].addBounds?.(bounds);
		parentBounds.addBounds(bounds, Matrix.IDENTITY);
		boundsPool.return(bounds);
	}
	if (!skipUpdateTransform) matrixPool.return(worldTransform);
}
function updateTransformBackwards(target, parentTransform) {
	const parent = target.parent;
	if (parent) {
		updateTransformBackwards(parent, parentTransform);
		parent.updateLocalTransform();
		parentTransform.append(parent.localTransform);
	}
	return parentTransform;
}
var init_getGlobalBounds = __esmMin((() => {
	init_Matrix();
	init_matrixAndBoundsPool();
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/scene/container/utils/multiplyHexColors.mjs
function multiplyHexColors(color1, color2) {
	if (color1 === 16777215 || !color2) return color2;
	if (color2 === 16777215 || !color1) return color1;
	const r1 = color1 >> 16 & 255;
	const g1 = color1 >> 8 & 255;
	const b1 = color1 & 255;
	const r2 = color2 >> 16 & 255;
	const g2 = color2 >> 8 & 255;
	const b2 = color2 & 255;
	const r = r1 * r2 / 255 | 0;
	const g = g1 * g2 / 255 | 0;
	const b = b1 * b2 / 255 | 0;
	return (r << 16) + (g << 8) + b;
}
var init_multiplyHexColors = __esmMin((() => {}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/scene/container/utils/multiplyColors.mjs
function multiplyColors(localBGRColor, parentBGRColor) {
	if (localBGRColor === WHITE_BGR) return parentBGRColor;
	if (parentBGRColor === WHITE_BGR) return localBGRColor;
	return multiplyHexColors(localBGRColor, parentBGRColor);
}
var WHITE_BGR;
var init_multiplyColors = __esmMin((() => {
	init_multiplyHexColors();
	WHITE_BGR = 16777215;
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/scene/container/container-mixins/getGlobalMixin.mjs
function bgr2rgb(color) {
	return ((color & 255) << 16) + (color & 65280) + (color >> 16 & 255);
}
var getGlobalMixin;
var init_getGlobalMixin = __esmMin((() => {
	init_Matrix();
	init_getGlobalBounds();
	init_matrixAndBoundsPool();
	init_multiplyColors();
	getGlobalMixin = {
		getGlobalAlpha(skipUpdate) {
			if (skipUpdate) {
				if (this.renderGroup) return this.renderGroup.worldAlpha;
				if (this.parentRenderGroup) return this.parentRenderGroup.worldAlpha * this.alpha;
				return this.alpha;
			}
			let alpha = this.alpha;
			let current = this.parent;
			while (current) {
				alpha *= current.alpha;
				current = current.parent;
			}
			return alpha;
		},
		getGlobalTransform(matrix = new Matrix(), skipUpdate) {
			if (skipUpdate) return matrix.copyFrom(this.worldTransform);
			this.updateLocalTransform();
			const parentTransform = updateTransformBackwards(this, matrixPool.get().identity());
			matrix.appendFrom(this.localTransform, parentTransform);
			matrixPool.return(parentTransform);
			return matrix;
		},
		getGlobalTint(skipUpdate) {
			if (skipUpdate) {
				if (this.renderGroup) return bgr2rgb(this.renderGroup.worldColor);
				if (this.parentRenderGroup) return bgr2rgb(multiplyColors(this.localColor, this.parentRenderGroup.worldColor));
				return this.tint;
			}
			let color = this.localColor;
			let parent = this.parent;
			while (parent) {
				color = multiplyColors(color, parent.localColor);
				parent = parent.parent;
			}
			return bgr2rgb(color);
		}
	};
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/scene/container/bounds/getLocalBounds.mjs
function getLocalBounds(target, bounds, relativeMatrix) {
	bounds.clear();
	relativeMatrix || (relativeMatrix = Matrix.IDENTITY);
	_getLocalBounds(target, bounds, relativeMatrix, target, true);
	if (!bounds.isValid) bounds.set(0, 0, 0, 0);
	return bounds;
}
function _getLocalBounds(target, bounds, parentTransform, rootContainer, isRoot) {
	let relativeTransform;
	if (!isRoot) {
		if (!target.visible || !target.measurable) return;
		target.updateLocalTransform();
		const localTransform = target.localTransform;
		relativeTransform = matrixPool.get();
		relativeTransform.appendFrom(localTransform, parentTransform);
	} else {
		relativeTransform = matrixPool.get();
		relativeTransform = parentTransform.copyTo(relativeTransform);
	}
	const parentBounds = bounds;
	const preserveBounds = !!target.effects.length;
	if (preserveBounds) bounds = boundsPool.get().clear();
	if (target.boundsArea) bounds.addRect(target.boundsArea, relativeTransform);
	else {
		if (target.renderPipeId) {
			bounds.matrix = relativeTransform;
			bounds.addBounds(target.bounds);
		}
		const children = target.children;
		for (let i = 0; i < children.length; i++) _getLocalBounds(children[i], bounds, relativeTransform, rootContainer, false);
	}
	if (preserveBounds) {
		for (let i = 0; i < target.effects.length; i++) target.effects[i].addLocalBounds?.(bounds, rootContainer);
		parentBounds.addBounds(bounds, Matrix.IDENTITY);
		boundsPool.return(bounds);
	}
	matrixPool.return(relativeTransform);
}
var init_getLocalBounds = __esmMin((() => {
	init_Matrix();
	init_matrixAndBoundsPool();
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/scene/container/utils/checkChildrenDidChange.mjs
function checkChildrenDidChange(container, previousData) {
	const children = container.children;
	for (let i = 0; i < children.length; i++) {
		const child = children[i];
		const uid = child.uid;
		const didChange = (child._didViewChangeTick & 65535) << 16 | child._didContainerChangeTick & 65535;
		const index = previousData.index;
		if (previousData.data[index] !== uid || previousData.data[index + 1] !== didChange) {
			previousData.data[previousData.index] = uid;
			previousData.data[previousData.index + 1] = didChange;
			previousData.didChange = true;
		}
		previousData.index = index + 2;
		if (child.children.length) checkChildrenDidChange(child, previousData);
	}
	return previousData.didChange;
}
var init_checkChildrenDidChange = __esmMin((() => {}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/scene/container/container-mixins/measureMixin.mjs
var tempMatrix, measureMixin;
var init_measureMixin = __esmMin((() => {
	init_Matrix();
	init_Bounds();
	init_getGlobalBounds();
	init_getLocalBounds();
	init_checkChildrenDidChange();
	tempMatrix = new Matrix();
	measureMixin = {
		_localBoundsCacheId: -1,
		_localBoundsCacheData: null,
		_setWidth(value, localWidth) {
			const sign = Math.sign(this.scale.x) || 1;
			if (localWidth !== 0) this.scale.x = value / localWidth * sign;
			else this.scale.x = sign;
		},
		_setHeight(value, localHeight) {
			const sign = Math.sign(this.scale.y) || 1;
			if (localHeight !== 0) this.scale.y = value / localHeight * sign;
			else this.scale.y = sign;
		},
		getLocalBounds() {
			if (!this._localBoundsCacheData) this._localBoundsCacheData = {
				data: [],
				index: 1,
				didChange: false,
				localBounds: new Bounds()
			};
			const localBoundsCacheData = this._localBoundsCacheData;
			localBoundsCacheData.index = 1;
			localBoundsCacheData.didChange = false;
			if (localBoundsCacheData.data[0] !== this._didViewChangeTick) {
				localBoundsCacheData.didChange = true;
				localBoundsCacheData.data[0] = this._didViewChangeTick;
			}
			checkChildrenDidChange(this, localBoundsCacheData);
			if (localBoundsCacheData.didChange) getLocalBounds(this, localBoundsCacheData.localBounds, tempMatrix);
			return localBoundsCacheData.localBounds;
		},
		getBounds(skipUpdate, bounds) {
			return getGlobalBounds(this, skipUpdate, bounds || new Bounds());
		}
	};
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/scene/container/container-mixins/onRenderMixin.mjs
var onRenderMixin;
var init_onRenderMixin = __esmMin((() => {
	onRenderMixin = {
		_onRender: null,
		set onRender(func) {
			const renderGroup = this.renderGroup || this.parentRenderGroup;
			if (!func) {
				if (this._onRender) renderGroup?.removeOnRender(this);
				this._onRender = null;
				return;
			}
			if (!this._onRender) renderGroup?.addOnRender(this);
			this._onRender = func;
		},
		get onRender() {
			return this._onRender;
		}
	};
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/scene/container/container-mixins/sortMixin.mjs
function sortChildren(a, b) {
	return a._zIndex - b._zIndex;
}
var sortMixin;
var init_sortMixin = __esmMin((() => {
	sortMixin = {
		_zIndex: 0,
		sortDirty: false,
		sortableChildren: false,
		get zIndex() {
			return this._zIndex;
		},
		set zIndex(value) {
			if (this._zIndex === value) return;
			this._zIndex = value;
			this.depthOfChildModified();
		},
		depthOfChildModified() {
			if (this.parent) {
				this.parent.sortableChildren = true;
				this.parent.sortDirty = true;
			}
			if (this.parentRenderGroup) this.parentRenderGroup.structureDidChange = true;
		},
		sortChildren() {
			if (!this.sortDirty) return;
			this.sortDirty = false;
			this.children.sort(sortChildren);
		}
	};
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/scene/container/container-mixins/toLocalGlobalMixin.mjs
var toLocalGlobalMixin;
var init_toLocalGlobalMixin = __esmMin((() => {
	init_Point();
	init_matrixAndBoundsPool();
	toLocalGlobalMixin = {
		getGlobalPosition(point = new Point(), skipUpdate = false) {
			if (this.parent) this.parent.toGlobal(this._position, point, skipUpdate);
			else {
				point.x = this._position.x;
				point.y = this._position.y;
			}
			return point;
		},
		toGlobal(position, point, skipUpdate = false) {
			const globalMatrix = this.getGlobalTransform(matrixPool.get(), skipUpdate);
			point = globalMatrix.apply(position, point);
			matrixPool.return(globalMatrix);
			return point;
		},
		toLocal(position, from, point, skipUpdate) {
			if (from) position = from.toGlobal(position, point, skipUpdate);
			const globalMatrix = this.getGlobalTransform(matrixPool.get(), skipUpdate);
			point = globalMatrix.applyInverse(position, point);
			matrixPool.return(globalMatrix);
			return point;
		}
	};
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/rendering/renderers/shared/instructions/InstructionSet.mjs
var InstructionSet;
var init_InstructionSet = __esmMin((() => {
	init_uid();
	InstructionSet = class {
		constructor() {
			/** a unique id for this instruction set used through the renderer */
			this.uid = uid("instructionSet");
			/** the array of instructions */
			this.instructions = [];
			/** the actual size of the array (any instructions passed this should be ignored) */
			this.instructionSize = 0;
			this.renderables = [];
			/** used by the garbage collector to track when the instruction set was last used */
			this.gcTick = 0;
		}
		/** reset the instruction set so it can be reused set size back to 0 */
		reset() {
			this.instructionSize = 0;
		}
		/**
		* Destroy the instruction set, clearing the instructions and renderables and notifying
		* each render pipe so it can release any per-InstructionSet cached resources.
		* @internal
		*/
		destroy() {
			if (this.renderPipes) for (const i in this.renderPipes) this.renderPipes[i].destroyInstructionSet?.(this);
			this.instructions.length = 0;
			this.renderables.length = 0;
			this.renderPipes = null;
			this.gcTick = 0;
		}
		/**
		* Add an instruction to the set
		* @param instruction - add an instruction to the set
		*/
		add(instruction) {
			this.instructions[this.instructionSize++] = instruction;
		}
		/**
		* Log the instructions to the console (for debugging)
		* @internal
		*/
		log() {
			this.instructions.length = this.instructionSize;
			console.table(this.instructions, ["type", "action"]);
		}
	};
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/maths/misc/pow2.mjs
function nextPow2(v) {
	v += v === 0 ? 1 : 0;
	--v;
	v |= v >>> 1;
	v |= v >>> 2;
	v |= v >>> 4;
	v |= v >>> 8;
	v |= v >>> 16;
	return v + 1;
}
function isPow2(v) {
	return !(v & v - 1) && !!v;
}
var init_pow2 = __esmMin((() => {}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/scene/container/utils/definedProps.mjs
function definedProps(obj) {
	const result = {};
	for (const key in obj) if (obj[key] !== void 0) result[key] = obj[key];
	return result;
}
var init_definedProps = __esmMin((() => {}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/rendering/renderers/shared/texture/TextureStyle.mjs
function createResourceIdFromString(value) {
	const id = idHash$1[value];
	if (id === void 0) idHash$1[value] = uid("resource");
	return id;
}
var idHash$1, _TextureStyle, TextureStyle;
var init_TextureStyle = __esmMin((() => {
	init_eventemitter3();
	init_uid();
	init_deprecation();
	idHash$1 = /* @__PURE__ */ Object.create(null);
	_TextureStyle = class _TextureStyle extends eventemitter3_default {
		/**
		* @param options - options for the style
		*/
		constructor(options = {}) {
			super();
			/** @internal */
			this._resourceType = "textureSampler";
			/**
			* Specifies the maximum anisotropy value clamp used by the sampler.
			* Note: Most implementations support {@link TextureStyle#maxAnisotropy} values in range
			* between 1 and 16, inclusive. The used value of {@link TextureStyle#maxAnisotropy} will
			* be clamped to the maximum value that the platform supports.
			* @internal
			*/
			this._maxAnisotropy = 1;
			/**
			* Has the style been destroyed?
			* @readonly
			*/
			this.destroyed = false;
			options = {
				..._TextureStyle.defaultOptions,
				...options
			};
			this.addressMode = options.addressMode;
			this.addressModeU = options.addressModeU ?? this.addressModeU;
			this.addressModeV = options.addressModeV ?? this.addressModeV;
			this.addressModeW = options.addressModeW ?? this.addressModeW;
			this.scaleMode = options.scaleMode;
			this.magFilter = options.magFilter ?? this.magFilter;
			this.minFilter = options.minFilter ?? this.minFilter;
			this.mipmapFilter = options.mipmapFilter ?? this.mipmapFilter;
			this.lodMinClamp = options.lodMinClamp;
			this.lodMaxClamp = options.lodMaxClamp;
			this.compare = options.compare;
			this.maxAnisotropy = options.maxAnisotropy ?? 1;
		}
		set addressMode(value) {
			this.addressModeU = value;
			this.addressModeV = value;
			this.addressModeW = value;
		}
		/** setting this will set wrapModeU,wrapModeV and wrapModeW all at once! */
		get addressMode() {
			return this.addressModeU;
		}
		set wrapMode(value) {
			deprecation(v8_0_0, "TextureStyle.wrapMode is now TextureStyle.addressMode");
			this.addressMode = value;
		}
		get wrapMode() {
			return this.addressMode;
		}
		set scaleMode(value) {
			this.magFilter = value;
			this.minFilter = value;
			this.mipmapFilter = value;
		}
		/** setting this will set magFilter,minFilter and mipmapFilter all at once!  */
		get scaleMode() {
			return this.magFilter;
		}
		/** Specifies the maximum anisotropy value clamp used by the sampler. */
		set maxAnisotropy(value) {
			this._maxAnisotropy = Math.min(value, 16);
			if (this._maxAnisotropy > 1) this.scaleMode = "linear";
		}
		get maxAnisotropy() {
			return this._maxAnisotropy;
		}
		get _resourceId() {
			return this._sharedResourceId || this._generateResourceId();
		}
		update() {
			this._sharedResourceId = null;
			this.emit("change", this);
		}
		_generateResourceId() {
			const bigKey = `${this.addressModeU}-${this.addressModeV}-${this.addressModeW}-${this.magFilter}-${this.minFilter}-${this.mipmapFilter}-${this.lodMinClamp}-${this.lodMaxClamp}-${this.compare}-${this._maxAnisotropy}`;
			this._sharedResourceId = createResourceIdFromString(bigKey);
			return this._resourceId;
		}
		/** Destroys the style */
		destroy() {
			this.destroyed = true;
			this.emit("destroy", this);
			this.emit("change", this);
			this.removeAllListeners();
		}
	};
	/** default options for the style */
	_TextureStyle.defaultOptions = {
		addressMode: "clamp-to-edge",
		scaleMode: "linear"
	};
	TextureStyle = _TextureStyle;
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/rendering/renderers/shared/texture/sources/TextureSource.mjs
function resolveViewDimension(options) {
	if (options.viewDimension) return options.viewDimension;
	if (options.depth) return "3d";
	return options.arrayLayerCount > 1 ? "2d-array" : "2d";
}
function validateTextureShape(options, viewDimension, dimension) {
	if (options.depth !== void 0 && typeof options.depth !== "number") throw new Error(`[TextureSource] depth is a 3D texture's depth in texels, but got ${options.depth}. For a depth buffer, use the depth option of a RenderTarget or the renderer.`);
	if (options.depth && options.arrayLayerCount > 1) throw new Error("[TextureSource] depth and arrayLayerCount can't be combined: use depth for a 3D texture or arrayLayerCount for a 2D array.");
	if (options.depth && viewDimension !== "3d") throw new Error(`[TextureSource] depth makes a 3D texture, but viewDimension is '${viewDimension}'. Use arrayLayerCount for layered textures.`);
	if (viewDimension === "3d" && options.arrayLayerCount > 1) throw new Error("[TextureSource] a 3D texture takes depth, not arrayLayerCount.");
	if (options.dimensions && options.dimensions !== dimension) throw new Error(`[TextureSource] dimensions '${options.dimensions}' doesn't match viewDimension '${viewDimension}'. Leave dimensions out; it is derived from the view.`);
	else if (options.dimensions) deprecation(v8_22_0, "TextureSource dimensions is derived from viewDimension and depth; leave it out.");
	if (dimension === "3d" && options.antialias) throw new Error("[TextureSource] a 3D texture can't be antialiased: WebGPU has no multisampled 3D textures.");
}
var _TextureSource, TextureSource;
var init_TextureSource = __esmMin((() => {
	init_eventemitter3();
	init_pow2();
	init_definedProps();
	init_uid();
	init_deprecation();
	init_TextureStyle();
	_TextureSource = class _TextureSource extends eventemitter3_default {
		/**
		* @param options - options for creating a new TextureSource
		*/
		constructor(options = {}) {
			super();
			this.options = options;
			/** @internal */
			this._gpuData = /* @__PURE__ */ Object.create(null);
			/** @internal */
			this._gcLastUsed = -1;
			/** unique id for this Texture source */
			this.uid = uid("textureSource");
			/**
			* The resource type used by this TextureSource. This is used by the bind groups to determine
			* how to handle this resource.
			* @internal
			*/
			this._resourceType = "textureSource";
			/**
			* i unique resource id, used by the bind group systems.
			* This can change if the texture is resized or its resource changes
			* @internal
			*/
			this._resourceId = uid("resource");
			/**
			* this is how the backends know how to upload this texture to the GPU
			* It changes depending on the resource type. Classes that extend TextureSource
			* should override this property.
			* @internal
			*/
			this.uploadMethodId = "unknown";
			/** @internal */
			this._resolution = 1;
			/** the pixel width of this texture source. This is the REAL pure number, not accounting resolution */
			this.pixelWidth = 1;
			/** the pixel height of this texture source. This is the REAL pure number, not accounting resolution */
			this.pixelHeight = 1;
			/**
			* the width of this texture source, accounting for resolution
			* eg pixelWidth 200, resolution 2, then width will be 100
			*/
			this.width = 1;
			/**
			* the height of this texture source, accounting for resolution
			* eg pixelHeight 200, resolution 2, then height will be 100
			*/
			this.height = 1;
			/**
			* The number of samples of a multisample texture. This is always 1 for non-multisample textures.
			* To enable multisample for a texture, set antialias to true
			* @internal
			*/
			this.sampleCount = 1;
			/**
			* The number of mip levels to generate for this texture.
			* this is overridden if autoGenerateMipmaps is true. it is read only!
			*/
			this.mipLevelCount = 1;
			/**
			* Should we auto generate mipmaps for this texture? This will automatically generate mipmaps
			* for this texture when uploading to the GPU. Mipmapped textures take up more memory, but
			* can look better when scaled down.
			*
			* For performance reasons, it is recommended to NOT use this with RenderTextures, as they are often updated every frame.
			* If you do, make sure to call `updateMipmaps` after you update the texture.
			*
			* A 3D texture on WebGPU needs {@link TextureSourceOptions.storage} and `rgba8unorm` or `rgba16float`,
			* because a compute shader writes the mips. WebGL fills the chain with `gl.generateMipmap`.
			*/
			this.autoGenerateMipmaps = false;
			/** the format that the texture data has */
			this.format = "rgba8unorm";
			/** how the texture is stored (WebGPU texture dimension), derived from {@link TextureSource#viewDimension} */
			this.dimension = "2d";
			/** how this texture is viewed/sampled by shaders (WebGPU view dimension) */
			this.viewDimension = "2d";
			/** how many array layers this texture has; 1 for a 3D texture */
			this.arrayLayerCount = 1;
			/** the depth of a 3D texture in texels; 1 for every other texture */
			this.depth = 1;
			this._ownsStyle = false;
			/**
			* Only really affects RenderTextures.
			* Should we use antialiasing for this texture. It will look better, but may impact performance as a
			* Blit operation will be required to resolve the texture.
			*/
			this.antialias = false;
			/**
			* Treat the underlying GPU texture as transient — see {@link TextureSourceOptions.transient}.
			* Internal flag, populated from options.
			* @internal
			*/
			this.transient = false;
			/**
			* Whether compute shaders can write to this texture on WebGPU. See {@link TextureSourceOptions.storage}.
			* Read when the GPU texture is created.
			*/
			this.storage = false;
			/**
			* Used by the batcher to build texture batches. faster to have the variable here!
			* @protected
			*/
			this._batchTick = -1;
			/**
			* A temporary batch location for the texture batching. Here for performance reasons only!
			* @protected
			*/
			this._textureBindLocation = -1;
			const passedOptions = options;
			options = {
				..._TextureSource.defaultOptions,
				...options
			};
			const viewDimension = resolveViewDimension(options);
			const dimension = viewDimension === "3d" || viewDimension === "1d" ? viewDimension : "2d";
			validateTextureShape(passedOptions, viewDimension, dimension);
			this.label = options.label ?? "";
			this.resource = options.resource;
			this.autoGarbageCollect = options.autoGarbageCollect;
			this._resolution = options.resolution;
			if (options.width) this.pixelWidth = options.width * this._resolution;
			else this.pixelWidth = this.resource ? this.resourceWidth ?? 1 : 1;
			if (options.height) this.pixelHeight = options.height * this._resolution;
			else this.pixelHeight = this.resource ? this.resourceHeight ?? 1 : 1;
			this.width = this.pixelWidth / this._resolution;
			this.height = this.pixelHeight / this._resolution;
			this.format = options.format;
			this.dimension = dimension;
			this.viewDimension = viewDimension;
			this.arrayLayerCount = options.arrayLayerCount;
			this.depth = dimension === "3d" ? options.depth ?? 1 : 1;
			this.mipLevelCount = options.mipLevelCount;
			this.autoGenerateMipmaps = options.autoGenerateMipmaps;
			this.sampleCount = options.sampleCount;
			this.antialias = dimension === "3d" ? false : options.antialias;
			this.transient = options.transient ?? false;
			this.storage = options.storage ?? false;
			this.alphaMode = options.alphaMode;
			this.style = new TextureStyle(definedProps(options));
			this._ownsStyle = true;
			this.destroyed = false;
			this._refreshPOT();
		}
		/**
		* The size along z that the GPU allocates: {@link TextureSource#depth} for a 3D texture,
		* {@link TextureSource#arrayLayerCount} otherwise. WebGPU's `depthOrArrayLayers`.
		*/
		get depthOrArrayLayers() {
			return this.dimension === "3d" ? this.depth : this.arrayLayerCount || 1;
		}
		/** returns itself */
		get source() {
			return this;
		}
		/** the style of the texture */
		get style() {
			return this._style;
		}
		set style(value) {
			if (this.style === value) return;
			this._ownsStyle = false;
			this._style?.off("change", this._onStyleChange, this);
			this._style = value;
			this._style?.on("change", this._onStyleChange, this);
			this._onStyleChange();
		}
		/** Specifies the maximum anisotropy value clamp used by the sampler. */
		set maxAnisotropy(value) {
			this._style.maxAnisotropy = value;
		}
		get maxAnisotropy() {
			return this._style.maxAnisotropy;
		}
		/** setting this will set wrapModeU, wrapModeV and wrapModeW all at once! */
		get addressMode() {
			return this._style.addressMode;
		}
		set addressMode(value) {
			this._style.addressMode = value;
		}
		/** setting this will set wrapModeU, wrapModeV and wrapModeW all at once! */
		get repeatMode() {
			return this._style.addressMode;
		}
		set repeatMode(value) {
			this._style.addressMode = value;
		}
		/** Specifies the sampling behavior when the sample footprint is smaller than or equal to one texel. */
		get magFilter() {
			return this._style.magFilter;
		}
		set magFilter(value) {
			this._style.magFilter = value;
		}
		/** Specifies the sampling behavior when the sample footprint is larger than one texel. */
		get minFilter() {
			return this._style.minFilter;
		}
		set minFilter(value) {
			this._style.minFilter = value;
		}
		/** Specifies behavior for sampling between mipmap levels. */
		get mipmapFilter() {
			return this._style.mipmapFilter;
		}
		set mipmapFilter(value) {
			this._style.mipmapFilter = value;
		}
		/** Specifies the minimum and maximum levels of detail, respectively, used internally when sampling a texture. */
		get lodMinClamp() {
			return this._style.lodMinClamp;
		}
		set lodMinClamp(value) {
			this._style.lodMinClamp = value;
		}
		/** Specifies the minimum and maximum levels of detail, respectively, used internally when sampling a texture. */
		get lodMaxClamp() {
			return this._style.lodMaxClamp;
		}
		set lodMaxClamp(value) {
			this._style.lodMaxClamp = value;
		}
		_onStyleChange() {
			this.emit("styleChange", this);
		}
		/** call this if you have modified the texture outside of the constructor */
		update() {
			if (this.resource) {
				const resolution = this._resolution;
				if (this.resize(this.resourceWidth / resolution, this.resourceHeight / resolution)) return;
			}
			this.emit("update", this);
		}
		/** Destroys this texture source */
		destroy() {
			this.destroyed = true;
			this.unload();
			this.emit("destroy", this);
			if (this._style) {
				if (this._ownsStyle) this._style.destroy();
				this._style = null;
			}
			this.uploadMethodId = null;
			this.resource = null;
			this.removeAllListeners();
		}
		/**
		* This will unload the Texture source from the GPU. This will free up the GPU memory
		* As soon as it is required fore rendering, it will be re-uploaded.
		*/
		unload() {
			this._resourceId = uid("resource");
			this.emit("change", this);
			this.emit("unload", this);
			for (const key in this._gpuData) this._gpuData[key]?.destroy?.();
			this._gpuData = /* @__PURE__ */ Object.create(null);
		}
		/** the width of the resource. This is the REAL pure number, not accounting resolution   */
		get resourceWidth() {
			const { resource } = this;
			return resource.naturalWidth || resource.videoWidth || resource.displayWidth || resource.width;
		}
		/** the height of the resource. This is the REAL pure number, not accounting resolution */
		get resourceHeight() {
			const { resource } = this;
			return resource.naturalHeight || resource.videoHeight || resource.displayHeight || resource.height;
		}
		/**
		* the resolution of the texture. Changing this number, will not change the number of pixels in the actual texture
		* but will the size of the texture when rendered.
		*
		* changing the resolution of this texture to 2 for example will make it appear twice as small when rendered (as pixel
		* density will have increased)
		*/
		get resolution() {
			return this._resolution;
		}
		set resolution(resolution) {
			if (this._resolution === resolution) return;
			this._resolution = resolution;
			this.width = this.pixelWidth / resolution;
			this.height = this.pixelHeight / resolution;
		}
		/**
		* Resize the texture, this is handy if you want to use the texture as a render texture
		* @param width - the new width of the texture
		* @param height - the new height of the texture
		* @param resolution - the new resolution of the texture
		* @returns - if the texture was resized
		*/
		resize(width, height, resolution) {
			resolution || (resolution = this._resolution);
			width || (width = this.width);
			height || (height = this.height);
			const newPixelWidth = Math.round(width * resolution);
			const newPixelHeight = Math.round(height * resolution);
			this.width = newPixelWidth / resolution;
			this.height = newPixelHeight / resolution;
			this._resolution = resolution;
			if (this.pixelWidth === newPixelWidth && this.pixelHeight === newPixelHeight) return false;
			this._refreshPOT();
			this.pixelWidth = newPixelWidth;
			this.pixelHeight = newPixelHeight;
			this.emit("resize", this);
			this._resourceId = uid("resource");
			this.emit("change", this);
			return true;
		}
		/**
		* Lets the renderer know that this texture has been updated and its mipmaps should be re-generated.
		* This is only important for RenderTexture instances, as standard Texture instances will have their
		* mipmaps generated on upload. You should call this method after you make any change to the texture
		*
		* The reason for this is is can be quite expensive to update mipmaps for a texture. So by default,
		* We want you, the developer to specify when this action should happen.
		*
		* Generally you don't want to have mipmaps generated on Render targets that are changed every frame,
		*/
		updateMipmaps() {
			if (this.autoGenerateMipmaps && this.mipLevelCount > 1) this.emit("updateMipmaps", this);
		}
		set wrapMode(value) {
			this._style.wrapMode = value;
		}
		get wrapMode() {
			return this._style.wrapMode;
		}
		set scaleMode(value) {
			this._style.scaleMode = value;
		}
		/** setting this will set magFilter,minFilter and mipmapFilter all at once!  */
		get scaleMode() {
			return this._style.scaleMode;
		}
		/**
		* Refresh check for isPowerOfTwo texture based on size
		* @private
		*/
		_refreshPOT() {
			this.isPowerOfTwo = isPow2(this.pixelWidth) && isPow2(this.pixelHeight);
		}
		static test(_resource) {
			throw new Error("Unimplemented");
		}
	};
	/** The default options used when creating a new TextureSource. override these to add your own defaults */
	_TextureSource.defaultOptions = {
		resolution: 1,
		format: "bgra8unorm",
		alphaMode: "premultiply-alpha-on-upload",
		arrayLayerCount: 1,
		mipLevelCount: 1,
		autoGenerateMipmaps: false,
		sampleCount: 1,
		antialias: false,
		autoGarbageCollect: false
	};
	TextureSource = _TextureSource;
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/maths/matrix/groupD8.mjs
function init() {
	for (let i = 0; i < 16; i++) {
		const row = [];
		rotationCayley.push(row);
		for (let j = 0; j < 16; j++) {
			const _ux = signum(ux[i] * ux[j] + vx[i] * uy[j]);
			const _uy = signum(uy[i] * ux[j] + vy[i] * uy[j]);
			const _vx = signum(ux[i] * vx[j] + vx[i] * vy[j]);
			const _vy = signum(uy[i] * vx[j] + vy[i] * vy[j]);
			for (let k = 0; k < 16; k++) if (ux[k] === _ux && uy[k] === _uy && vx[k] === _vx && vy[k] === _vy) {
				row.push(k);
				break;
			}
		}
	}
	for (let i = 0; i < 16; i++) {
		const mat = new Matrix();
		mat.set(ux[i], uy[i], vx[i], vy[i], 0, 0);
		rotationMatrices.push(mat);
	}
}
var ux, uy, vx, vy, rotationCayley, rotationMatrices, signum, groupD8;
var init_groupD8 = __esmMin((() => {
	init_Matrix();
	ux = [
		1,
		1,
		0,
		-1,
		-1,
		-1,
		0,
		1,
		1,
		1,
		0,
		-1,
		-1,
		-1,
		0,
		1
	];
	uy = [
		0,
		1,
		1,
		1,
		0,
		-1,
		-1,
		-1,
		0,
		1,
		1,
		1,
		0,
		-1,
		-1,
		-1
	];
	vx = [
		0,
		-1,
		-1,
		-1,
		0,
		1,
		1,
		1,
		0,
		1,
		1,
		1,
		0,
		-1,
		-1,
		-1
	];
	vy = [
		1,
		1,
		0,
		-1,
		-1,
		-1,
		0,
		1,
		-1,
		-1,
		0,
		1,
		1,
		1,
		0,
		-1
	];
	rotationCayley = [];
	rotationMatrices = [];
	signum = Math.sign;
	init();
	groupD8 = {
		/**
		* | Rotation | Direction |
		* |----------|-----------|
		* | 0°       | East      |
		* @group groupD8
		* @type {GD8Symmetry}
		*/
		E: 0,
		/**
		* | Rotation | Direction |
		* |----------|-----------|
		* | 45°↻     | Southeast |
		* @group groupD8
		* @type {GD8Symmetry}
		*/
		SE: 1,
		/**
		* | Rotation | Direction |
		* |----------|-----------|
		* | 90°↻     | South     |
		* @group groupD8
		* @type {GD8Symmetry}
		*/
		S: 2,
		/**
		* | Rotation | Direction |
		* |----------|-----------|
		* | 135°↻    | Southwest |
		* @group groupD8
		* @type {GD8Symmetry}
		*/
		SW: 3,
		/**
		* | Rotation | Direction |
		* |----------|-----------|
		* | 180°     | West      |
		* @group groupD8
		* @type {GD8Symmetry}
		*/
		W: 4,
		/**
		* | Rotation    | Direction    |
		* |-------------|--------------|
		* | -135°/225°↻ | Northwest    |
		* @group groupD8
		* @type {GD8Symmetry}
		*/
		NW: 5,
		/**
		* | Rotation    | Direction    |
		* |-------------|--------------|
		* | -90°/270°↻  | North        |
		* @group groupD8
		* @type {GD8Symmetry}
		*/
		N: 6,
		/**
		* | Rotation    | Direction    |
		* |-------------|--------------|
		* | -45°/315°↻  | Northeast    |
		* @group groupD8
		* @type {GD8Symmetry}
		*/
		NE: 7,
		/**
		* Reflection about Y-axis.
		* @group groupD8
		* @type {GD8Symmetry}
		*/
		MIRROR_VERTICAL: 8,
		/**
		* Reflection about the main diagonal.
		* @group groupD8
		* @type {GD8Symmetry}
		*/
		MAIN_DIAGONAL: 10,
		/**
		* Reflection about X-axis.
		* @group groupD8
		* @type {GD8Symmetry}
		*/
		MIRROR_HORIZONTAL: 12,
		/**
		* Reflection about reverse diagonal.
		* @group groupD8
		* @type {GD8Symmetry}
		*/
		REVERSE_DIAGONAL: 14,
		/**
		* @group groupD8
		* @param {GD8Symmetry} ind - sprite rotation angle.
		* @returns {GD8Symmetry} The X-component of the U-axis
		*    after rotating the axes.
		*/
		uX: (ind) => ux[ind],
		/**
		* @group groupD8
		* @param {GD8Symmetry} ind - sprite rotation angle.
		* @returns {GD8Symmetry} The Y-component of the U-axis
		*    after rotating the axes.
		*/
		uY: (ind) => uy[ind],
		/**
		* @group groupD8
		* @param {GD8Symmetry} ind - sprite rotation angle.
		* @returns {GD8Symmetry} The X-component of the V-axis
		*    after rotating the axes.
		*/
		vX: (ind) => vx[ind],
		/**
		* @group groupD8
		* @param {GD8Symmetry} ind - sprite rotation angle.
		* @returns {GD8Symmetry} The Y-component of the V-axis
		*    after rotating the axes.
		*/
		vY: (ind) => vy[ind],
		/**
		* @group groupD8
		* @param {GD8Symmetry} rotation - symmetry whose opposite
		*   is needed. Only rotations have opposite symmetries while
		*   reflections don't.
		* @returns {GD8Symmetry} The opposite symmetry of `rotation`
		*/
		inv: (rotation) => {
			if (rotation & 8) return rotation & 15;
			return -rotation & 7;
		},
		/**
		* Composes the two D8 operations.
		*
		* Taking `^` as reflection:
		*
		* |       | E=0 | S=2 | W=4 | N=6 | E^=8 | S^=10 | W^=12 | N^=14 |
		* |-------|-----|-----|-----|-----|------|-------|-------|-------|
		* | E=0   | E   | S   | W   | N   | E^   | S^    | W^    | N^    |
		* | S=2   | S   | W   | N   | E   | S^   | W^    | N^    | E^    |
		* | W=4   | W   | N   | E   | S   | W^   | N^    | E^    | S^    |
		* | N=6   | N   | E   | S   | W   | N^   | E^    | S^    | W^    |
		* | E^=8  | E^  | N^  | W^  | S^  | E    | N     | W     | S     |
		* | S^=10 | S^  | E^  | N^  | W^  | S    | E     | N     | W     |
		* | W^=12 | W^  | S^  | E^  | N^  | W    | S     | E     | N     |
		* | N^=14 | N^  | W^  | S^  | E^  | N    | W     | S     | E     |
		*
		* [This is a Cayley table]{@link https://en.wikipedia.org/wiki/Cayley_table}
		* @group groupD8
		* @param {GD8Symmetry} rotationSecond - Second operation, which
		*   is the row in the above cayley table.
		* @param {GD8Symmetry} rotationFirst - First operation, which
		*   is the column in the above cayley table.
		* @returns {GD8Symmetry} Composed operation
		*/
		add: (rotationSecond, rotationFirst) => rotationCayley[rotationSecond][rotationFirst],
		/**
		* Reverse of `add`.
		* @group groupD8
		* @param {GD8Symmetry} rotationSecond - Second operation
		* @param {GD8Symmetry} rotationFirst - First operation
		* @returns {GD8Symmetry} Result
		*/
		sub: (rotationSecond, rotationFirst) => rotationCayley[rotationSecond][groupD8.inv(rotationFirst)],
		/**
		* Adds 180 degrees to rotation, which is a commutative
		* operation.
		* @group groupD8
		* @param {number} rotation - The number to rotate.
		* @returns {number} Rotated number
		*/
		rotate180: (rotation) => rotation ^ 4,
		/**
		* Checks if the rotation angle is vertical, i.e. south
		* or north. It doesn't work for reflections.
		* @group groupD8
		* @param {GD8Symmetry} rotation - The number to check.
		* @returns {boolean} Whether or not the direction is vertical
		*/
		isVertical: (rotation) => (rotation & 3) === 2,
		/**
		* Approximates the vector `V(dx,dy)` into one of the
		* eight directions provided by `groupD8`.
		* @group groupD8
		* @param {number} dx - X-component of the vector
		* @param {number} dy - Y-component of the vector
		* @returns {GD8Symmetry} Approximation of the vector into
		*  one of the eight symmetries.
		*/
		byDirection: (dx, dy) => {
			if (Math.abs(dx) * 2 <= Math.abs(dy)) {
				if (dy >= 0) return groupD8.S;
				return groupD8.N;
			} else if (Math.abs(dy) * 2 <= Math.abs(dx)) {
				if (dx > 0) return groupD8.E;
				return groupD8.W;
			} else if (dy > 0) {
				if (dx > 0) return groupD8.SE;
				return groupD8.SW;
			} else if (dx > 0) return groupD8.NE;
			return groupD8.NW;
		},
		/**
		* Helps sprite to compensate texture packer rotation.
		* @group groupD8
		* @param {Matrix} matrix - sprite world matrix
		* @param {GD8Symmetry} rotation - The rotation factor to use.
		* @param {number} tx - sprite anchoring
		* @param {number} ty - sprite anchoring
		* @param {number} dw - sprite width
		* @param {number} dh - sprite height
		*/
		matrixAppendRotationInv: (matrix, rotation, tx = 0, ty = 0, dw = 0, dh = 0) => {
			const mat = rotationMatrices[groupD8.inv(rotation)];
			const a = mat.a;
			const b = mat.b;
			const c = mat.c;
			const d = mat.d;
			const finalTx = tx - Math.min(0, a * dw, c * dh, a * dw + c * dh);
			const finalTy = ty - Math.min(0, b * dw, d * dh, b * dw + d * dh);
			const a1 = matrix.a;
			const b1 = matrix.b;
			const c1 = matrix.c;
			const d1 = matrix.d;
			matrix.a = a * a1 + b * c1;
			matrix.b = a * b1 + b * d1;
			matrix.c = c * a1 + d * c1;
			matrix.d = c * b1 + d * d1;
			matrix.tx = finalTx * a1 + finalTy * c1 + matrix.tx;
			matrix.ty = finalTx * b1 + finalTy * d1 + matrix.ty;
		},
		/**
		* Transforms rectangle coordinates based on texture packer rotation.
		* Used when texture atlas pages are rotated and coordinates need to be adjusted.
		* @group groupD8
		* @param {RectangleLike} rect - Rectangle with original coordinates to transform
		* @param {RectangleLike} sourceFrame - Source texture frame (includes offset and dimensions)
		* @param {GD8Symmetry} rotation - The groupD8 rotation value
		* @param {Rectangle} out - Rectangle to store the result
		* @returns {Rectangle} Transformed coordinates (includes source frame offset)
		*/
		transformRectCoords: (rect, sourceFrame, rotation, out) => {
			const { x, y, width, height } = rect;
			const { x: frameX, y: frameY, width: frameWidth, height: frameHeight } = sourceFrame;
			if (rotation === groupD8.E) {
				out.set(x + frameX, y + frameY, width, height);
				return out;
			} else if (rotation === groupD8.S) return out.set(frameWidth - y - height + frameX, x + frameY, height, width);
			else if (rotation === groupD8.W) return out.set(frameWidth - x - width + frameX, frameHeight - y - height + frameY, width, height);
			else if (rotation === groupD8.N) return out.set(y + frameX, frameHeight - x - width + frameY, height, width);
			return out.set(x + frameX, y + frameY, width, height);
		}
	};
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/utils/misc/NOOP.mjs
var NOOP;
var init_NOOP = __esmMin((() => {
	NOOP = () => {};
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/rendering/renderers/shared/texture/utils/isIntegerFormat.mjs
function isIntegerFormat(format) {
	return format.endsWith("int");
}
var init_isIntegerFormat = __esmMin((() => {}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/rendering/renderers/shared/texture/sources/BufferImageSource.mjs
var BufferImageSource;
var init_BufferImageSource = __esmMin((() => {
	init_Extensions();
	init_isIntegerFormat();
	init_TextureSource();
	BufferImageSource = class extends TextureSource {
		constructor(options) {
			const depthOrArrayLayers = options.depth ?? options.arrayLayerCount ?? 1;
			const buffer = options.resource || new Float32Array(options.width * options.height * depthOrArrayLayers * 4);
			let format = options.format;
			if (!format) {
				if (buffer instanceof Float32Array) format = "rgba32float";
				else if (buffer instanceof Int32Array) format = "rgba32uint";
				else if (buffer instanceof Uint32Array) format = "rgba32uint";
				else if (buffer instanceof Int16Array) format = "rgba16uint";
				else if (buffer instanceof Uint16Array) format = "rgba16uint";
				else if (buffer instanceof Int8Array) format = "bgra8unorm";
				else format = "bgra8unorm";
			}
			const noPremultiply = isIntegerFormat(format) || depthOrArrayLayers > 1;
			super({
				...noPremultiply && { alphaMode: "no-premultiply-alpha" },
				...options,
				resource: buffer,
				format
			});
			this.uploadMethodId = "buffer";
			/**
			* First texel of the range being uploaded by the current {@link BufferImageSource#update} call.
			* @internal
			*/
			this._updateStart = 0;
			/**
			* One past the last texel of the range being uploaded by the current
			* {@link BufferImageSource#update} call. `Infinity` means the whole texture.
			* @internal
			*/
			this._updateEnd = Infinity;
		}
		/**
		* Uploads the buffer to the GPU. Call this after changing the data in {@link TextureSource#resource}.
		*
		* The buffer is a flat list of texels in row-major order, so texel `i` sits at
		* `x = i % width`, `y = floor(i / width)`. Pass a texel range to upload only that part of
		* the texture; leave it out to upload everything.
		*
		* The upload happens immediately for every renderer that already holds the texture, and the
		* range applies to this call only. If you change several parts of the buffer, track the dirty
		* span yourself and call `update` once with the combined range. Each call has a fixed cost on
		* top of the bytes it moves, which reaches tens of microseconds on some mobile GPUs. One span
		* usually beats many small calls.
		*
		* Partial uploads assume the buffer holds exactly `width * height` texels. A 3D texture or 2D array
		* always uploads whole, so it takes no range.
		* @example
		* ```ts
		* const data = new Float32Array(4096 * 64 * 4);
		* const source = new BufferImageSource({ resource: data, width: 4096, height: 64 });
		*
		* // change texels 100 to 115 (4 floats per rgba32float texel)
		* data.fill(1, 100 * 4, 116 * 4);
		*
		* // upload only those 16 texels
		* source.update(100, 116);
		* ```
		* @param start - index of the first texel to upload
		* @param end - index one past the last texel to upload (exclusive, like `TypedArray.subarray`)
		*/
		update(start = 0, end = Infinity) {
			if ((start > 0 || end < Infinity) && this.depthOrArrayLayers > 1) throw new Error("[BufferImageSource] a 3D texture or 2D array uploads whole: call update() with no range.");
			this._updateStart = start;
			this._updateEnd = end;
			super.update();
			this._updateStart = 0;
			this._updateEnd = Infinity;
		}
		static test(resource) {
			return resource instanceof Int8Array || resource instanceof Uint8Array || resource instanceof Uint8ClampedArray || resource instanceof Int16Array || resource instanceof Uint16Array || resource instanceof Int32Array || resource instanceof Uint32Array || resource instanceof Float32Array;
		}
	};
	BufferImageSource.extension = ExtensionType.TextureSource;
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/rendering/renderers/shared/texture/TextureMatrix.mjs
var tempMat, TextureMatrix;
var init_TextureMatrix = __esmMin((() => {
	init_Matrix();
	tempMat = new Matrix();
	TextureMatrix = class {
		/**
		* @param texture - observed texture
		* @param clampMargin - Changes frame clamping, 0.5 by default. Use -0.5 for extra border.
		*/
		constructor(texture, clampMargin) {
			this.mapCoord = new Matrix();
			this.uClampFrame = /* @__PURE__ */ new Float32Array(4);
			this.uClampOffset = /* @__PURE__ */ new Float32Array(2);
			this._updateID = 0;
			this.clampOffset = 0;
			if (typeof clampMargin === "undefined") this.clampMargin = texture.width < 10 ? 0 : .5;
			else this.clampMargin = clampMargin;
			this.isSimple = false;
			this.texture = texture;
		}
		/** Texture property. */
		get texture() {
			return this._texture;
		}
		set texture(value) {
			if (this._texture !== value) {
				this._texture?.removeListener("update", this.update, this);
				this._texture = value;
				this._texture.addListener("update", this.update, this);
			}
			this.update();
		}
		/** Releases the observed texture, removing the `update` listener from it. */
		destroy() {
			this._texture?.removeListener("update", this.update, this);
			this._texture = null;
		}
		/**
		* Multiplies uvs array to transform
		* @param uvs - mesh uvs
		* @param [out=uvs] - output
		* @returns - output
		*/
		multiplyUvs(uvs, out) {
			if (out === void 0) out = uvs;
			const mat = this.mapCoord;
			for (let i = 0; i < uvs.length; i += 2) {
				const x = uvs[i];
				const y = uvs[i + 1];
				out[i] = x * mat.a + y * mat.c + mat.tx;
				out[i + 1] = x * mat.b + y * mat.d + mat.ty;
			}
			return out;
		}
		/**
		* Updates matrices if texture was changed
		* @returns - whether or not it was updated
		*/
		update() {
			const tex = this._texture;
			this._updateID++;
			const uvs = tex.uvs;
			this.mapCoord.set(uvs.x1 - uvs.x0, uvs.y1 - uvs.y0, uvs.x3 - uvs.x0, uvs.y3 - uvs.y0, uvs.x0, uvs.y0);
			const orig = tex.orig;
			const trim = tex.trim;
			if (trim) {
				tempMat.set(orig.width / trim.width, 0, 0, orig.height / trim.height, -trim.x / trim.width, -trim.y / trim.height);
				this.mapCoord.append(tempMat);
			}
			const texBase = tex.source;
			const frame = this.uClampFrame;
			const margin = this.clampMargin / texBase._resolution;
			const offset = this.clampOffset / texBase._resolution;
			frame[0] = (tex.frame.x + margin + offset) / texBase.width;
			frame[1] = (tex.frame.y + margin + offset) / texBase.height;
			frame[2] = (tex.frame.x + tex.frame.width - margin + offset) / texBase.width;
			frame[3] = (tex.frame.y + tex.frame.height - margin + offset) / texBase.height;
			this.uClampOffset[0] = this.clampOffset / texBase.pixelWidth;
			this.uClampOffset[1] = this.clampOffset / texBase.pixelHeight;
			this.isSimple = tex.frame.width === texBase.width && tex.frame.height === texBase.height && tex.rotate === 0;
			return true;
		}
	};
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/rendering/renderers/shared/texture/Texture.mjs
var Texture;
var init_Texture = __esmMin((() => {
	init_eventemitter3();
	init_groupD8();
	init_Rectangle();
	init_uid();
	init_deprecation();
	init_NOOP();
	init_BufferImageSource();
	init_TextureSource();
	init_TextureMatrix();
	Texture = class extends eventemitter3_default {
		/**
		* @param {TextureOptions} options - Options for the texture
		*/
		constructor({ source, label, frame, orig, trim, defaultAnchor, defaultBorders, rotate, dynamic } = {}) {
			super();
			/** unique id for this texture */
			this.uid = uid("texture");
			/** A uvs object based on the given frame and the texture source */
			this.uvs = {
				x0: 0,
				y0: 0,
				x1: 0,
				y1: 0,
				x2: 0,
				y2: 0,
				x3: 0,
				y3: 0
			};
			/**
			* This is the area of the BaseTexture image to actually copy to the Canvas / WebGL when rendering,
			* irrespective of the actual frame size or placement (which can be influenced by trimmed texture atlases)
			*/
			this.frame = new Rectangle();
			/**
			* Does this Texture have any frame data assigned to it?
			*
			* This mode is enabled automatically if no frame was passed inside constructor.
			*
			* In this mode texture is subscribed to baseTexture events, and fires `update` on any change.
			*
			* Beware, after loading or resize of baseTexture event can fired two times!
			* If you want more control, subscribe on baseTexture itself.
			* @example
			* texture.on('update', () => {});
			*/
			this.noFrame = false;
			/**
			* Set to true if you plan on modifying the uvs of this texture.
			* When this is the case, sprites and other objects using the texture will
			* make sure to listen for changes to the uvs and update their vertices accordingly.
			*/
			this.dynamic = false;
			/** is it a texture? yes! used for type checking */
			this.isTexture = true;
			this.label = label;
			this.source = source?.source ?? new TextureSource();
			this.noFrame = !frame;
			if (frame) this.frame.copyFrom(frame);
			else {
				const { width, height } = this._source;
				this.frame.width = width;
				this.frame.height = height;
			}
			this.orig = orig || this.frame;
			this.trim = trim;
			this.rotate = rotate ?? 0;
			this.defaultAnchor = defaultAnchor;
			this.defaultBorders = defaultBorders;
			this.destroyed = false;
			this.dynamic = dynamic || false;
			this.updateUvs();
		}
		set source(value) {
			if (this._source) this._source.off("resize", this.update, this);
			this._source = value;
			value.on("resize", this.update, this);
			this.emit("update", this);
		}
		/** the underlying source of the texture (equivalent of baseTexture in v7) */
		get source() {
			return this._source;
		}
		/** returns a TextureMatrix instance for this texture. By default, that object is not created because its heavy. */
		get textureMatrix() {
			if (!this._textureMatrix) this._textureMatrix = new TextureMatrix(this);
			return this._textureMatrix;
		}
		/** The width of the Texture in pixels. */
		get width() {
			return this.orig.width;
		}
		/** The height of the Texture in pixels. */
		get height() {
			return this.orig.height;
		}
		/** Call this function when you have modified the frame of this texture. */
		updateUvs() {
			const { uvs, frame } = this;
			const { width, height } = this._source;
			const nX = frame.x / width;
			const nY = frame.y / height;
			const nW = frame.width / width;
			const nH = frame.height / height;
			let rotate = this.rotate;
			if (rotate) {
				const w2 = nW / 2;
				const h2 = nH / 2;
				const cX = nX + w2;
				const cY = nY + h2;
				rotate = groupD8.add(rotate, groupD8.NW);
				uvs.x0 = cX + w2 * groupD8.uX(rotate);
				uvs.y0 = cY + h2 * groupD8.uY(rotate);
				rotate = groupD8.add(rotate, 2);
				uvs.x1 = cX + w2 * groupD8.uX(rotate);
				uvs.y1 = cY + h2 * groupD8.uY(rotate);
				rotate = groupD8.add(rotate, 2);
				uvs.x2 = cX + w2 * groupD8.uX(rotate);
				uvs.y2 = cY + h2 * groupD8.uY(rotate);
				rotate = groupD8.add(rotate, 2);
				uvs.x3 = cX + w2 * groupD8.uX(rotate);
				uvs.y3 = cY + h2 * groupD8.uY(rotate);
			} else {
				uvs.x0 = nX;
				uvs.y0 = nY;
				uvs.x1 = nX + nW;
				uvs.y1 = nY;
				uvs.x2 = nX + nW;
				uvs.y2 = nY + nH;
				uvs.x3 = nX;
				uvs.y3 = nY + nH;
			}
		}
		/**
		* Destroys this texture
		* @param destroySource - Destroy the source when the texture is destroyed.
		*/
		destroy(destroySource = false) {
			if (this._source) {
				this._source.off("resize", this.update, this);
				if (destroySource) {
					this._source.destroy();
					this._source = null;
				}
			}
			this._textureMatrix = null;
			this.destroyed = true;
			this.emit("destroy", this);
			this.removeAllListeners();
		}
		/**
		* Call this if you have modified the `texture outside` of the constructor.
		*
		* If you have modified this texture's source, you must separately call `texture.source.update()` to see those changes.
		*/
		update() {
			if (this.noFrame) {
				this.frame.width = this._source.width;
				this.frame.height = this._source.height;
			}
			this.updateUvs();
			this.emit("update", this);
		}
		/** @deprecated since 8.0.0 */
		get baseTexture() {
			deprecation(v8_0_0, "Texture.baseTexture is now Texture.source");
			return this._source;
		}
	};
	Texture.EMPTY = new Texture({
		label: "EMPTY",
		source: new TextureSource({ label: "EMPTY" })
	});
	Texture.EMPTY.destroy = NOOP;
	Texture.WHITE = new Texture({
		source: new BufferImageSource({
			resource: new Uint8Array([
				255,
				255,
				255,
				255
			]),
			width: 1,
			height: 1,
			alphaMode: "premultiply-alpha-on-upload",
			label: "WHITE"
		}),
		label: "WHITE"
	});
	Texture.WHITE.destroy = NOOP;
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/rendering/renderers/shared/texture/utils/ScreenSizeRegistry.mjs
var ScreenSizeRegistry;
var init_ScreenSizeRegistry = __esmMin((() => {
	ScreenSizeRegistry = class {
		constructor() {
			/** the live screen sizes in physical pixels, keyed by renderer uid */
			this._screenSizes = /* @__PURE__ */ new Map();
			/** the unique registered screen widths in physical pixels, sorted ascending */
			this._widths = [];
			/** the unique registered screen heights in physical pixels, sorted ascending */
			this._heights = [];
		}
		/** The number of renderers with a registered screen. */
		get size() {
			return this._screenSizes.size;
		}
		/**
		* Registers, or updates, the screen size of a renderer.
		* @param rendererUid - The uid of the renderer, used to update or remove this screen later.
		* @param pixelWidth - The width of the screen in physical pixels.
		* @param pixelHeight - The height of the screen in physical pixels.
		* @returns `true` if this changed the registered screens, `false` if the size was already registered.
		*/
		set(rendererUid, pixelWidth, pixelHeight) {
			const current = this._screenSizes.get(rendererUid);
			if (current && current.pixelWidth === pixelWidth && current.pixelHeight === pixelHeight) return false;
			this._screenSizes.set(rendererUid, {
				pixelWidth,
				pixelHeight
			});
			this._update();
			return true;
		}
		/**
		* Removes the screen of a renderer.
		* @param rendererUid - The uid the screen was registered with.
		* @returns `true` if a screen was removed, `false` if the renderer had none registered.
		*/
		remove(rendererUid) {
			if (!this._screenSizes.delete(rendererUid)) return false;
			this._update();
			return true;
		}
		/**
		* The smallest registered screen width the request fits in.
		* @param pixelWidth - The requested width in physical pixels.
		* @returns The smallest live screen width that is at least `pixelWidth`, or `undefined` if none.
		*/
		getFittingWidth(pixelWidth) {
			return this._getFittingAxis(pixelWidth, this._widths);
		}
		/**
		* The smallest registered screen height the request fits in.
		* @param pixelHeight - The requested height in physical pixels.
		* @returns The smallest live screen height that is at least `pixelHeight`, or `undefined` if none.
		*/
		getFittingHeight(pixelHeight) {
			return this._getFittingAxis(pixelHeight, this._heights);
		}
		/**
		* Whether a live screen uses this width.
		* @param width - The width in physical pixels.
		*/
		hasWidth(width) {
			return this._widths.includes(width);
		}
		/**
		* Whether a live screen uses this height.
		* @param height - The height in physical pixels.
		*/
		hasHeight(height) {
			return this._heights.includes(height);
		}
		/**
		* The smallest registered screen on this axis that the request still fits in.
		* @param pixelSize - The requested size on this axis in physical pixels.
		* @param screenSizes - The live screen sizes on this axis, sorted ascending.
		* @returns The smallest screen size that is at least `pixelSize`, or `undefined` if none.
		*/
		_getFittingAxis(pixelSize, screenSizes) {
			for (let i = 0; i < screenSizes.length; i++) {
				const screenSize = screenSizes[i];
				if (screenSize >= pixelSize) return screenSize;
			}
		}
		/** Rebuilds the sorted unique sizes for each axis. */
		_update() {
			this._widths = [...this._screenSizes.values()].map((screenSize) => screenSize.pixelWidth).filter((width, i, widths) => widths.indexOf(width) === i).sort((a, b) => a - b);
			this._heights = [...this._screenSizes.values()].map((screenSize) => screenSize.pixelHeight).filter((height, i, heights) => heights.indexOf(height) === i).sort((a, b) => a - b);
		}
	};
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/rendering/renderers/shared/texture/TexturePool.mjs
function formatId(format) {
	const id = formatIds[format];
	if (id !== void 0) return id;
	return formatIds[format] = nextFormatId++;
}
function bucketKey$1(width, height, antialias, autoGenerateMipmaps, format, scaleMode) {
	return (width << 17) + (height << 2) + ((autoGenerateMipmaps ? 1 : 0) << 1) + (antialias ? 1 : 0) + (scaleMode === "nearest" ? 1 : 0) * scaleBit + formatId(format) * formatBit;
}
var count, maxKeyDimension$1, scaleBit, formatBit, formatIds, nextFormatId, TexturePoolClass, TexturePool;
var init_TexturePool = __esmMin((() => {
	init_pow2();
	init_deprecation();
	init_warn();
	init_GlobalResourceRegistry();
	init_TextureSource();
	init_Texture();
	init_TextureStyle();
	init_ScreenSizeRegistry();
	count = 0;
	maxKeyDimension$1 = 32767;
	scaleBit = 4294967296;
	formatBit = 8589934592;
	formatIds = /* @__PURE__ */ Object.create(null);
	nextFormatId = 0;
	TexturePoolClass = class {
		/**
		* @param textureOptions - options that will be passed to BaseRenderTexture constructor
		* @param {SCALE_MODE} [textureOptions.scaleMode] - See {@link SCALE_MODE} for possible values.
		*/
		constructor(textureOptions) {
			/** idle textures, keyed by format, scale mode, size and flags */
			this._buckets = /* @__PURE__ */ new Map();
			/** the bucket key of every texture handed out, by texture uid */
			this._poolKey = /* @__PURE__ */ Object.create(null);
			/** the style the pool created for every texture handed out, by texture uid */
			this._poolStyle = /* @__PURE__ */ Object.create(null);
			/** the screens this pool is sizing its textures for */
			this._screens = new ScreenSizeRegistry();
			this._enableFullScreen = false;
			this.textureOptions = textureOptions || {};
		}
		/**
		* A style built from the pool options. The pool no longer applies it to anything.
		* @deprecated since 8.21.0, pooled textures carry their own style; pass `scaleMode` in the request instead.
		*/
		get textureStyle() {
			deprecation(v8_21_0, "TexturePool.textureStyle is no longer used, pooled textures carry their own style. Pass scaleMode in the request instead.");
			if (!this._textureStyle) this._textureStyle = new TextureStyle(this.textureOptions);
			return this._textureStyle;
		}
		set textureStyle(value) {
			deprecation(v8_21_0, "TexturePool.textureStyle is no longer used, pooled textures carry their own style. Pass scaleMode in the request instead.");
			this._textureStyle = value;
		}
		/**
		* Has no effect. The pool sizes textures to the screens registered with
		* {@link TexturePoolClass#setScreenSize|setScreenSize}.
		* @deprecated since 8.21.0
		*/
		get enableFullScreen() {
			deprecation(v8_21_0, "TexturePool.enableFullScreen is no longer used, the pool sizes textures to the screens registered with setScreenSize.");
			return this._enableFullScreen;
		}
		set enableFullScreen(value) {
			deprecation(v8_21_0, "TexturePool.enableFullScreen is no longer used, the pool sizes textures to the screens registered with setScreenSize.");
			this._enableFullScreen = value;
		}
		createTexture(...args) {
			let options = args[0];
			if (typeof options === "number") {
				deprecation(v8_21_0, "TexturePool.createTexture params are now an options object. See params: { width, height, antialias, autoGenerateMipmaps }");
				options = {
					width: options,
					height: args[1],
					antialias: args[2] ?? false,
					autoGenerateMipmaps: args[3] ?? false
				};
			}
			const format = options.format ?? this.textureOptions.format ?? TextureSource.defaultOptions.format;
			const scaleMode = options.scaleMode ?? this.textureOptions.scaleMode ?? TextureStyle.defaultOptions.scaleMode;
			const textureSource = new TextureSource({
				...this.textureOptions,
				width: options.width,
				height: options.height,
				resolution: 1,
				antialias: options.antialias ?? false,
				autoGarbageCollect: false,
				autoGenerateMipmaps: options.autoGenerateMipmaps ?? false,
				format,
				scaleMode
			});
			return new Texture({
				source: textureSource,
				label: `texturePool_${count++}`
			});
		}
		getOptimalTexture(...args) {
			let options = args[0];
			if (typeof options === "number") {
				deprecation(v8_21_0, "TexturePool.getOptimalTexture params are now an options object. See params: { width, height, resolution, antialias, autoGenerateMipmaps }");
				options = {
					width: options,
					height: args[1],
					resolution: args[2] ?? 1,
					antialias: args[3] ?? false,
					autoGenerateMipmaps: args[4] ?? false
				};
			}
			const frameWidth = options.width;
			const frameHeight = options.height;
			const resolution = options.resolution ?? 1;
			const antialias = options.antialias ?? false;
			const autoGenerateMipmaps = options.autoGenerateMipmaps ?? false;
			const format = options.format ?? this.textureOptions.format ?? TextureSource.defaultOptions.format;
			const scaleMode = options.scaleMode ?? this.textureOptions.scaleMode ?? TextureStyle.defaultOptions.scaleMode;
			const { width: textureWidth, height: textureHeight } = this.getOptimalSize(frameWidth, frameHeight, resolution);
			if (textureWidth > maxKeyDimension$1 || textureHeight > maxKeyDimension$1) warn(`TexturePool: ${textureWidth}x${textureHeight} is larger than the ${maxKeyDimension$1}px pool key limit, textures of this size may be pooled together`);
			const key = bucketKey$1(textureWidth, textureHeight, antialias, autoGenerateMipmaps, format, scaleMode);
			let bucket = this._buckets.get(key);
			if (!bucket) {
				bucket = [];
				this._buckets.set(key, bucket);
			}
			let texture = bucket.pop();
			if (!texture) {
				texture = this.createTexture({
					width: textureWidth,
					height: textureHeight,
					antialias,
					autoGenerateMipmaps,
					format,
					scaleMode
				});
				this._poolStyle[texture.uid] = texture.source.style;
			}
			texture.source._resolution = resolution;
			texture.source.width = textureWidth / resolution;
			texture.source.height = textureHeight / resolution;
			texture.source.pixelWidth = textureWidth;
			texture.source.pixelHeight = textureHeight;
			texture.frame.x = 0;
			texture.frame.y = 0;
			texture.frame.width = frameWidth;
			texture.frame.height = frameHeight;
			texture.updateUvs();
			this._poolKey[texture.uid] = key;
			return texture;
		}
		/**
		* The backing size, in physical pixels, that {@link TexturePoolClass#getOptimalTexture|getOptimalTexture}
		* would allocate for a request, without taking a texture from the pool.
		*
		* Each axis is the next power of two, or the smallest registered screen the request fits inside
		* (see {@link TexturePoolClass#setScreenSize|setScreenSize}). Use it when a consumer needs to know
		* where a request's content will sit inside its pooled texture before it has one, such as a uniform
		* that maps content space onto texture space.
		* @param frameWidth - The minimum width of the texture.
		* @param frameHeight - The minimum height of the texture.
		* @param resolution - The resolution of the texture.
		* @returns The width and height the pooled texture would have, in physical pixels.
		*/
		getOptimalSize(frameWidth, frameHeight, resolution = 1) {
			const pixelWidth = Math.ceil(frameWidth * resolution - 1e-6);
			const pixelHeight = Math.ceil(frameHeight * resolution - 1e-6);
			const po2Width = nextPow2(pixelWidth);
			const screenWidth = this._screens.getFittingWidth(pixelWidth);
			const po2Height = nextPow2(pixelHeight);
			const screenHeight = this._screens.getFittingHeight(pixelHeight);
			return {
				width: screenWidth !== void 0 ? Math.min(screenWidth, po2Width) : po2Width,
				height: screenHeight !== void 0 ? Math.min(screenHeight, po2Height) : po2Height
			};
		}
		/**
		* Gets a pooled texture matching the dimensions and resolution of the given texture.
		*
		* This is a convenience wrapper around {@link TexturePoolClass#getOptimalTexture|getOptimalTexture}
		* that copies width, height, and resolution from an existing texture. Useful when a filter needs
		* a temporary texture the same size as its input (e.g., for multi-pass blur).
		* @param texture - The texture whose dimensions to match.
		* @param antialias - Whether to use antialias on the pooled texture. Defaults to `false`.
		* @returns A pooled texture with power-of-two or screen sized backing dimensions at the source resolution.
		*/
		getSameSizeTexture(texture, antialias = false) {
			const source = texture.source;
			return this.getOptimalTexture({
				width: texture.width,
				height: texture.height,
				resolution: source._resolution,
				antialias
			});
		}
		/**
		* Returns a texture to the pool so it can be reused by future
		* {@link TexturePoolClass#getOptimalTexture|getOptimalTexture}
		* or {@link TexturePoolClass#getSameSizeTexture|getSameSizeTexture} calls.
		*
		* If you gave the texture a style of your own after obtaining it (a different address mode, anisotropy
		* or similar), pass `resetStyle = true` so the pool puts its own style back. Otherwise your style stays
		* on the texture and the next consumer inherits it.
		* @param renderTexture - The texture to return to the pool.
		* @param resetStyle - When `true`, restores the style the pool created for this texture. Defaults to `false`.
		*/
		returnTexture(renderTexture, resetStyle = false) {
			const uid = renderTexture.uid;
			const key = this._poolKey[uid];
			if (key === void 0) {
				warn("TexturePool: returnTexture was passed a texture that did not come from this pool, ignoring it");
				return;
			}
			const poolStyle = this._poolStyle[uid];
			if (resetStyle && renderTexture.source.style !== poolStyle) renderTexture.source.style = poolStyle;
			const textures = this._buckets.get(key);
			if (!textures) {
				delete this._poolKey[uid];
				delete this._poolStyle[uid];
				renderTexture.destroy(true);
				return;
			}
			textures.push(renderTexture);
		}
		/**
		* Registers the screen size of a renderer with the pool, in physical pixels.
		*
		* While a screen is registered, a request that fits inside it on an axis is given that screen's size on
		* that axis instead of the next power of two, which stops a full screen filter from allocating a texture
		* far larger than the screen. Requests larger than every registered screen on an axis keep the power of
		* two size - the pool never rounds a request up to a screen it does not fit in.
		* @param rendererUid - The uid of the renderer, used to update or remove this screen later.
		* @param pixelWidth - The width of the screen in physical pixels.
		* @param pixelHeight - The height of the screen in physical pixels.
		*/
		setScreenSize(rendererUid, pixelWidth, pixelHeight) {
			if (!this._screens.set(rendererUid, pixelWidth, pixelHeight)) return;
			this._pruneScreenTextures();
		}
		/**
		* Removes a screen previously registered with
		* {@link TexturePoolClass#setScreenSize|setScreenSize}, destroying any idle textures that were
		* only being kept for it.
		* @param rendererUid - The uid the screen was registered with.
		*/
		removeScreen(rendererUid) {
			if (!this._screens.remove(rendererUid)) return;
			this._pruneScreenTextures();
		}
		/**
		* Destroys the idle textures in every bucket that has a non power of two dimension matching no live
		* screen. Power of two buckets are always kept, as any request can fall back to them.
		*/
		_pruneScreenTextures() {
			for (const [key, textures] of this._buckets) {
				const packed = key >>> 0;
				const width = packed >>> 17;
				const height = packed >>> 2 & 32767;
				if ((isPow2(width) || this._screens.hasWidth(width)) && (isPow2(height) || this._screens.hasHeight(height))) continue;
				this._dropTextures(textures, true);
				this._buckets.delete(key);
			}
		}
		/**
		* Forgets idle textures were ever handed out, so a later return is ignored, and optionally destroys them.
		* @param textures - The textures of one bucket.
		* @param destroy - Whether to destroy the textures as well.
		*/
		_dropTextures(textures, destroy) {
			for (let i = 0; i < textures.length; i++) {
				const texture = textures[i];
				delete this._poolKey[texture.uid];
				delete this._poolStyle[texture.uid];
				if (destroy) texture.destroy(true);
			}
		}
		/**
		* Clears the pool.
		* @param destroyTextures - Destroy all stored textures.
		*/
		clear(destroyTextures) {
			for (const textures of this._buckets.values()) this._dropTextures(textures, destroyTextures !== false);
			this._buckets.clear();
		}
	};
	TexturePool = new TexturePoolClass();
	GlobalResourceRegistry.register(TexturePool);
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/scene/container/RenderGroup.mjs
var RenderGroup;
var init_RenderGroup = __esmMin((() => {
	init_Matrix();
	init_InstructionSet();
	init_TexturePool();
	RenderGroup = class {
		constructor() {
			this.renderPipeId = "renderGroup";
			this.root = null;
			this.canBundle = false;
			this.renderGroupParent = null;
			this.renderGroupChildren = [];
			this.worldTransform = new Matrix();
			this.worldColorAlpha = 4294967295;
			this.worldColor = 16777215;
			this.worldAlpha = 1;
			this.childrenToUpdate = /* @__PURE__ */ Object.create(null);
			this.updateTick = 0;
			this.gcTick = 0;
			this.childrenRenderablesToUpdate = {
				list: [],
				index: 0
			};
			this.structureDidChange = true;
			this.instructionSet = new InstructionSet();
			this._onRenderContainers = [];
			/**
			* Indicates if the cached texture needs to be updated.
			* @default true
			*/
			this.textureNeedsUpdate = true;
			/**
			* Indicates if the container should be cached as a texture.
			* @default false
			*/
			this.isCachedAsTexture = false;
			this._matrixDirty = 7;
		}
		init(root) {
			this.root = root;
			if (root._onRender) this.addOnRender(root);
			root.didChange = true;
			const children = root.children;
			for (let i = 0; i < children.length; i++) {
				const child = children[i];
				child._updateFlags = 15;
				this.addChild(child);
			}
		}
		enableCacheAsTexture(options = {}) {
			this.textureOptions = options;
			this.isCachedAsTexture = true;
			this.textureNeedsUpdate = true;
		}
		disableCacheAsTexture() {
			this.isCachedAsTexture = false;
			if (this.texture) {
				TexturePool.returnTexture(this.texture);
				this.texture = null;
			}
		}
		updateCacheTexture() {
			this.textureNeedsUpdate = true;
			const cachedParent = this._parentCacheAsTextureRenderGroup;
			if (cachedParent && !cachedParent.textureNeedsUpdate) cachedParent.updateCacheTexture();
		}
		reset() {
			this.renderGroupChildren.length = 0;
			for (const i in this.childrenToUpdate) {
				const childrenAtDepth = this.childrenToUpdate[i];
				childrenAtDepth.list.fill(null);
				childrenAtDepth.index = 0;
			}
			this.childrenRenderablesToUpdate.index = 0;
			this.childrenRenderablesToUpdate.list.fill(null);
			this.root = null;
			this.updateTick = 0;
			this.structureDidChange = true;
			this._onRenderContainers.length = 0;
			this.renderGroupParent = null;
			this.disableCacheAsTexture();
		}
		get localTransform() {
			return this.root.localTransform;
		}
		addRenderGroupChild(renderGroupChild) {
			if (renderGroupChild.renderGroupParent) renderGroupChild.renderGroupParent._removeRenderGroupChild(renderGroupChild);
			renderGroupChild.renderGroupParent = this;
			this.renderGroupChildren.push(renderGroupChild);
		}
		_removeRenderGroupChild(renderGroupChild) {
			const index = this.renderGroupChildren.indexOf(renderGroupChild);
			if (index > -1) this.renderGroupChildren.splice(index, 1);
			renderGroupChild.renderGroupParent = null;
		}
		addChild(child) {
			this.structureDidChange = true;
			child.parentRenderGroup = this;
			child.updateTick = -1;
			if (child.parent === this.root) child.relativeRenderGroupDepth = 1;
			else child.relativeRenderGroupDepth = child.parent.relativeRenderGroupDepth + 1;
			child.didChange = true;
			this.onChildUpdate(child);
			if (child.renderGroup) {
				this.addRenderGroupChild(child.renderGroup);
				return;
			}
			if (child._onRender) this.addOnRender(child);
			const children = child.children;
			for (let i = 0; i < children.length; i++) this.addChild(children[i]);
		}
		removeChild(child) {
			this.structureDidChange = true;
			if (child._onRender) {
				if (!child.renderGroup) this.removeOnRender(child);
			}
			child.parentRenderGroup = null;
			if (child.renderGroup) {
				this._removeRenderGroupChild(child.renderGroup);
				return;
			}
			const children = child.children;
			for (let i = 0; i < children.length; i++) this.removeChild(children[i]);
		}
		removeChildren(children) {
			for (let i = 0; i < children.length; i++) this.removeChild(children[i]);
		}
		onChildUpdate(child) {
			let childrenToUpdate = this.childrenToUpdate[child.relativeRenderGroupDepth];
			if (!childrenToUpdate) childrenToUpdate = this.childrenToUpdate[child.relativeRenderGroupDepth] = {
				index: 0,
				list: []
			};
			childrenToUpdate.list[childrenToUpdate.index++] = child;
		}
		updateRenderable(renderable) {
			if (renderable.globalDisplayStatus < 7) return;
			this.instructionSet.renderPipes[renderable.renderPipeId].updateRenderable(renderable);
			renderable.didViewUpdate = false;
		}
		onChildViewUpdate(child) {
			this.childrenRenderablesToUpdate.list[this.childrenRenderablesToUpdate.index++] = child;
		}
		get isRenderable() {
			return this.root.localDisplayStatus === 7 && this.worldAlpha > 0;
		}
		/**
		* adding a container to the onRender list will make sure the user function
		* passed in to the user defined 'onRender` callBack
		* @param container - the container to add to the onRender list
		*/
		addOnRender(container) {
			if (this._onRenderContainers.indexOf(container) === -1) this._onRenderContainers.push(container);
		}
		removeOnRender(container) {
			const idx = this._onRenderContainers.indexOf(container);
			if (idx !== -1) this._onRenderContainers.splice(idx, 1);
		}
		runOnRender(renderer) {
			for (let i = 0; i < this._onRenderContainers.length; i++) this._onRenderContainers[i]._onRender(renderer);
		}
		destroy() {
			this.disableCacheAsTexture();
			this.renderGroupParent = null;
			this.root = null;
			this.childrenRenderablesToUpdate = null;
			this.childrenToUpdate = null;
			this.renderGroupChildren = null;
			this._onRenderContainers = null;
			this.instructionSet?.destroy();
			this.instructionSet = null;
		}
		getChildren(out = []) {
			const children = this.root.children;
			for (let i = 0; i < children.length; i++) this._getChildren(children[i], out);
			return out;
		}
		_getChildren(container, out = []) {
			out.push(container);
			if (container.renderGroup) return out;
			const children = container.children;
			for (let i = 0; i < children.length; i++) this._getChildren(children[i], out);
			return out;
		}
		invalidateMatrices() {
			this._matrixDirty = 7;
		}
		/**
		* Returns the inverse of the world transform matrix.
		* @returns {Matrix} The inverse of the world transform matrix.
		*/
		get inverseWorldTransform() {
			if ((this._matrixDirty & 1) === 0) return this._inverseWorldTransform;
			this._matrixDirty &= -2;
			this._inverseWorldTransform || (this._inverseWorldTransform = new Matrix());
			return this._inverseWorldTransform.copyFrom(this.worldTransform).invert();
		}
		/**
		* Returns the inverse of the texture offset transform matrix.
		* @returns {Matrix} The inverse of the texture offset transform matrix.
		*/
		get textureOffsetInverseTransform() {
			if ((this._matrixDirty & 2) === 0) return this._textureOffsetInverseTransform;
			this._matrixDirty &= -3;
			this._textureOffsetInverseTransform || (this._textureOffsetInverseTransform = new Matrix());
			return this._textureOffsetInverseTransform.copyFrom(this.inverseWorldTransform).translate(-this._textureBounds.x, -this._textureBounds.y);
		}
		/**
		* Returns the inverse of the parent texture transform matrix.
		* This is used to properly transform coordinates when rendering into cached textures.
		* @returns {Matrix} The inverse of the parent texture transform matrix.
		*/
		get inverseParentTextureTransform() {
			if ((this._matrixDirty & 4) === 0) return this._inverseParentTextureTransform;
			this._matrixDirty &= -5;
			const parentCacheAsTexture = this._parentCacheAsTextureRenderGroup;
			if (parentCacheAsTexture) {
				this._inverseParentTextureTransform || (this._inverseParentTextureTransform = new Matrix());
				return this._inverseParentTextureTransform.copyFrom(this.worldTransform).prepend(parentCacheAsTexture.inverseWorldTransform).translate(-parentCacheAsTexture._textureBounds.x, -parentCacheAsTexture._textureBounds.y);
			}
			return this.worldTransform;
		}
		/**
		* Returns a matrix that transforms coordinates to the correct coordinate space of the texture being rendered to.
		* This is the texture offset inverse transform of the closest parent RenderGroup that is cached as a texture.
		* @returns {Matrix | null} The transform matrix for the cached texture coordinate space,
		* or null if no parent is cached as texture.
		*/
		get cacheToLocalTransform() {
			if (this.isCachedAsTexture) return this.textureOffsetInverseTransform;
			if (!this._parentCacheAsTextureRenderGroup) return null;
			return this._parentCacheAsTextureRenderGroup.textureOffsetInverseTransform;
		}
	};
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/scene/container/utils/assignWithIgnore.mjs
function assignWithIgnore(target, options, ignore = {}) {
	for (const key in options) if (!ignore[key] && options[key] !== void 0) target[key] = options[key];
}
var init_assignWithIgnore = __esmMin((() => {})), defaultSkew, defaultPivot, defaultScale, defaultOrigin, Container;
var init_Container = __esmMin((() => {
	init_eventemitter3();
	init_Color();
	init_cullingMixin();
	init_Extensions();
	init_Matrix();
	init_const$3();
	init_ObservablePoint();
	init_uid();
	init_deprecation();
	init_warn();
	init_PoolGroup();
	init_cacheAsTextureMixin();
	init_childrenHelperMixin();
	init_collectRenderablesMixin();
	init_effectsMixin();
	init_findMixin();
	init_getFastGlobalBoundsMixin();
	init_getGlobalMixin();
	init_measureMixin();
	init_onRenderMixin();
	init_sortMixin();
	init_toLocalGlobalMixin();
	init_RenderGroup();
	init_assignWithIgnore();
	defaultSkew = new ObservablePoint(null);
	defaultPivot = new ObservablePoint(null);
	defaultScale = new ObservablePoint(null, 1, 1);
	defaultOrigin = new ObservablePoint(null);
	Container = class Container extends eventemitter3_default {
		constructor(options = {}) {
			super();
			/**
			* unique id for this container
			* @internal
			*/
			this.uid = uid("renderable");
			/** @private */
			this._updateFlags = 15;
			/** @private */
			this.renderGroup = null;
			/** @private */
			this.parentRenderGroup = null;
			/** @private */
			this.parentRenderGroupIndex = 0;
			/** @private */
			this.didChange = false;
			/** @private */
			this.didViewUpdate = false;
			/** @private */
			this.relativeRenderGroupDepth = 0;
			/**
			* The array of children of this container. Each child must be a Container or extend from it.
			*
			* The array is read-only, but its contents can be modified using Container methods.
			* @example
			* ```ts
			* // Access children
			* const firstChild = container.children[0];
			* const lastChild = container.children[container.children.length - 1];
			* ```
			* @readonly
			* @see {@link Container#addChild} For adding children
			* @see {@link Container#removeChild} For removing children
			*/
			this.children = [];
			/**
			* The display object container that contains this display object.
			* This represents the parent-child relationship in the display tree.
			* @example
			* ```ts
			* // Basic parent access
			* const parent = sprite.parent;
			*
			* // Walk up the tree
			* let current = sprite;
			* while (current.parent) {
			*     console.log('Level up:', current.parent.constructor.name);
			*     current = current.parent;
			* }
			* ```
			* @readonly
			* @see {@link Container#addChild} For adding to a parent
			* @see {@link Container#removeChild} For removing from parent
			*/
			this.parent = null;
			/** @private */
			this.includeInBuild = true;
			/** @private */
			this.measurable = true;
			/** @private */
			this.isSimple = true;
			/**
			* The RenderLayer this container belongs to, if any.
			* If it belongs to a RenderLayer, it will be rendered from the RenderLayer's position in the scene.
			* @readonly
			* @advanced
			*/
			this.parentRenderLayer = null;
			/** @internal */
			this.updateTick = -1;
			/**
			* Current transform of the object based on local factors: position, scale, other stuff.
			* This matrix represents the local transformation without any parent influence.
			* @example
			* ```ts
			* // Basic transform access
			* const localMatrix = sprite.localTransform;
			* console.log(localMatrix.toString());
			* ```
			* @readonly
			* @see {@link Container#worldTransform} For global transform
			* @see {@link Container#groupTransform} For render group transform
			*/
			this.localTransform = new Matrix();
			/**
			* The relative group transform is a transform relative to the render group it belongs too. It will include all parent
			* transforms and up to the render group (think of it as kind of like a stage - but the stage can be nested).
			* If this container is is self a render group matrix will be relative to its parent render group
			* @readonly
			* @advanced
			*/
			this.relativeGroupTransform = new Matrix();
			/**
			* The group transform is a transform relative to the render group it belongs too.
			* If this container is render group then this will be an identity matrix. other wise it
			* will be the same as the relativeGroupTransform.
			* Use this value when actually rendering things to the screen
			* @readonly
			* @advanced
			*/
			this.groupTransform = this.relativeGroupTransform;
			/**
			* Whether this object has been destroyed. If true, the object should no longer be used.
			* After an object is destroyed, all of its functionality is disabled and references are removed.
			* @example
			* ```ts
			* // Cleanup with destroy
			* sprite.destroy();
			* console.log(sprite.destroyed); // true
			* ```
			* @default false
			* @see {@link Container#destroy} For destroying objects
			*/
			this.destroyed = false;
			/**
			* The coordinate of the object relative to the local coordinates of the parent.
			* @internal
			*/
			this._position = new ObservablePoint(this, 0, 0);
			/**
			* The scale factor of the object.
			* @internal
			*/
			this._scale = defaultScale;
			/**
			* The pivot point of the container that it rotates around.
			* @internal
			*/
			this._pivot = defaultPivot;
			/**
			* The origin point around which the container rotates and scales.
			* Unlike pivot, changing origin will not move the container's position.
			* @private
			*/
			this._origin = defaultOrigin;
			/**
			* The skew amount, on the x and y axis.
			* @internal
			*/
			this._skew = defaultSkew;
			/**
			* The X-coordinate value of the normalized local X axis,
			* the first column of the local transformation matrix without a scale.
			* @internal
			*/
			this._cx = 1;
			/**
			* The Y-coordinate value of the normalized local X axis,
			* the first column of the local transformation matrix without a scale.
			* @internal
			*/
			this._sx = 0;
			/**
			* The X-coordinate value of the normalized local Y axis,
			* the second column of the local transformation matrix without a scale.
			* @internal
			*/
			this._cy = 0;
			/**
			* The Y-coordinate value of the normalized local Y axis,
			* the second column of the local transformation matrix without a scale.
			* @internal
			*/
			this._sy = 1;
			/**
			* The rotation amount.
			* @internal
			*/
			this._rotation = 0;
			/** @internal */
			this.localColor = 16777215;
			/** @internal */
			this.localAlpha = 1;
			/** @internal */
			this.groupAlpha = 1;
			/** @internal */
			this.groupColor = 16777215;
			/** @internal */
			this.groupColorAlpha = 4294967295;
			/** @internal */
			this.localBlendMode = "inherit";
			/** @internal */
			this.groupBlendMode = "normal";
			/**
			* This property holds three bits: culled, visible, renderable
			* the third bit represents culling (0 = culled, 1 = not culled) 0b100
			* the second bit represents visibility (0 = not visible, 1 = visible) 0b010
			* the first bit represents renderable (0 = not renderable, 1 = renderable) 0b001
			* @internal
			*/
			this.localDisplayStatus = 7;
			/** @internal */
			this.globalDisplayStatus = 7;
			/**
			* A value that increments each time the containe is modified
			* eg children added, removed etc
			* @ignore
			*/
			this._didContainerChangeTick = 0;
			/**
			* A value that increments each time the container view is modified
			* eg texture swap, geometry change etc
			* @ignore
			*/
			this._didViewChangeTick = 0;
			/**
			* property that tracks if the container transform has changed
			* @ignore
			*/
			this._didLocalTransformChangeId = -1;
			this.effects = [];
			assignWithIgnore(this, options, {
				children: true,
				parent: true,
				effects: true
			});
			options.children?.forEach((child) => this.addChild(child));
			options.parent?.addChild(this);
		}
		/**
		* Mixes all enumerable properties and methods from a source object to Container.
		* @param source - The source of properties and methods to mix in.
		* @deprecated since 8.8.0
		*/
		static mixin(source) {
			deprecation("8.8.0", "Container.mixin is deprecated, please use extensions.mixin instead.");
			extensions.mixin(Container, source);
		}
		/**
		* We now use the _didContainerChangeTick and _didViewChangeTick to track changes
		* @deprecated since 8.2.6
		* @ignore
		*/
		set _didChangeId(value) {
			this._didViewChangeTick = value >> 12 & 4095;
			this._didContainerChangeTick = value & 4095;
		}
		/** @ignore */
		get _didChangeId() {
			return this._didContainerChangeTick & 4095 | (this._didViewChangeTick & 4095) << 12;
		}
		/**
		* Adds one or more children to the container.
		* The children will be rendered as part of this container's display list.
		* @example
		* ```ts
		* // Add a single child
		* container.addChild(sprite);
		*
		* // Add multiple children
		* container.addChild(background, player, foreground);
		*
		* // Add with type checking
		* const sprite = container.addChild<Sprite>(new Sprite(texture));
		* sprite.tint = 'red';
		* ```
		* @param children - The Container(s) to add to the container
		* @returns The first child that was added
		* @see {@link Container#removeChild} For removing children
		* @see {@link Container#addChildAt} For adding at specific index
		*/
		addChild(...children) {
			if (!this.allowChildren) deprecation(v8_0_0, "addChild: Only Containers will be allowed to add children in v8.0.0");
			if (children.length > 1) {
				for (let i = 0; i < children.length; i++) this.addChild(children[i]);
				return children[0];
			}
			const child = children[0];
			const renderGroup = this.renderGroup || this.parentRenderGroup;
			if (child.parent === this) {
				this.children.splice(this.children.indexOf(child), 1);
				this.children.push(child);
				if (renderGroup) renderGroup.structureDidChange = true;
				return child;
			}
			if (child.parent) child.parent.removeChild(child);
			this.children.push(child);
			if (this.sortableChildren) this.sortDirty = true;
			child.parent = this;
			child.didChange = true;
			child._updateFlags = 15;
			if (renderGroup) renderGroup.addChild(child);
			this.emit("childAdded", child, this, this.children.length - 1);
			child.emit("added", this);
			this._didViewChangeTick++;
			if (child._zIndex !== 0) child.depthOfChildModified();
			return child;
		}
		/**
		* Removes one or more children from the container.
		* When removing multiple children, events will be triggered for each child in sequence.
		* @example
		* ```ts
		* // Remove a single child
		* const removed = container.removeChild(sprite);
		*
		* // Remove multiple children
		* const bg = container.removeChild(background, player, userInterface);
		*
		* // Remove with type checking
		* const sprite = container.removeChild<Sprite>(childSprite);
		* sprite.texture = newTexture;
		* ```
		* @param children - The Container(s) to remove
		* @returns The first child that was removed
		* @see {@link Container#addChild} For adding children
		* @see {@link Container#removeChildren} For removing multiple children
		*/
		removeChild(...children) {
			if (children.length > 1) {
				for (let i = 0; i < children.length; i++) this.removeChild(children[i]);
				return children[0];
			}
			const child = children[0];
			const index = this.children.indexOf(child);
			if (index > -1) {
				this._didViewChangeTick++;
				this.children.splice(index, 1);
				if (this.renderGroup) this.renderGroup.removeChild(child);
				else if (this.parentRenderGroup) this.parentRenderGroup.removeChild(child);
				if (child.parentRenderLayer) child.parentRenderLayer.detach(child);
				child.parent = null;
				this.emit("childRemoved", child, this, index);
				child.emit("removed", this);
			}
			return child;
		}
		/** @ignore */
		_onUpdate(point) {
			if (point) {
				if (point === this._skew) this._updateSkew();
			}
			this._didContainerChangeTick++;
			if (this.didChange) return;
			this.didChange = true;
			if (this.parentRenderGroup) this.parentRenderGroup.onChildUpdate(this);
		}
		set isRenderGroup(value) {
			if (!!this.renderGroup === value) return;
			if (value) this.enableRenderGroup();
			else this.disableRenderGroup();
		}
		/**
		* Returns true if this container is a render group.
		* This means that it will be rendered as a separate pass, with its own set of instructions
		* @advanced
		*/
		get isRenderGroup() {
			return !!this.renderGroup;
		}
		/**
		* Calling this enables a render group for this container.
		* This means it will be rendered as a separate set of instructions.
		* The transform of the container will also be handled on the GPU rather than the CPU.
		* @advanced
		*/
		enableRenderGroup() {
			if (this.renderGroup) return;
			const parentRenderGroup = this.parentRenderGroup;
			parentRenderGroup?.removeChild(this);
			this.renderGroup = BigPool.get(RenderGroup, this);
			this.groupTransform = Matrix.IDENTITY;
			parentRenderGroup?.addChild(this);
			this._updateIsSimple();
		}
		/**
		* This will disable the render group for this container.
		* @advanced
		*/
		disableRenderGroup() {
			if (!this.renderGroup) return;
			const parentRenderGroup = this.parentRenderGroup;
			parentRenderGroup?.removeChild(this);
			BigPool.return(this.renderGroup);
			this.renderGroup = null;
			this.groupTransform = this.relativeGroupTransform;
			parentRenderGroup?.addChild(this);
			this._updateIsSimple();
		}
		/** @ignore */
		_updateIsSimple() {
			this.isSimple = !this.renderGroup && this.effects.length === 0;
		}
		/**
		* Current transform of the object based on world (parent) factors.
		*
		* This matrix represents the absolute transformation in the scene graph.
		* @example
		* ```ts
		* // Get world position
		* const worldPos = container.worldTransform;
		* console.log(`World position: (${worldPos.tx}, ${worldPos.ty})`);
		* ```
		* @readonly
		* @see {@link Container#localTransform} For local space transform
		*/
		get worldTransform() {
			this._worldTransform || (this._worldTransform = new Matrix());
			if (this.renderGroup) this._worldTransform.copyFrom(this.renderGroup.worldTransform);
			else if (this.parentRenderGroup) this._worldTransform.appendFrom(this.relativeGroupTransform, this.parentRenderGroup.worldTransform);
			return this._worldTransform;
		}
		/**
		* The position of the container on the x axis relative to the local coordinates of the parent.
		*
		* An alias to position.x
		* @example
		* ```ts
		* // Basic position
		* container.x = 100;
		* ```
		*/
		get x() {
			return this._position.x;
		}
		set x(value) {
			this._position.x = value;
		}
		/**
		* The position of the container on the y axis relative to the local coordinates of the parent.
		*
		* An alias to position.y
		* @example
		* ```ts
		* // Basic position
		* container.y = 200;
		* ```
		*/
		get y() {
			return this._position.y;
		}
		set y(value) {
			this._position.y = value;
		}
		/**
		* The coordinate of the object relative to the local coordinates of the parent.
		* @example
		* ```ts
		* // Basic position setting
		* container.position.set(100, 200);
		* container.position.set(100); // Sets both x and y to 100
		* // Using point data
		* container.position = { x: 50, y: 75 };
		* ```
		* @since 4.0.0
		*/
		get position() {
			return this._position;
		}
		set position(value) {
			this._position.copyFrom(value);
		}
		/**
		* The rotation of the object in radians.
		*
		* > [!NOTE] 'rotation' and 'angle' have the same effect on a display object;
		* > rotation is in radians, angle is in degrees.
		* @example
		* ```ts
		* // Basic rotation
		* container.rotation = Math.PI / 4; // 45 degrees
		*
		* // Convert from degrees
		* const degrees = 45;
		* container.rotation = degrees * Math.PI / 180;
		*
		* // Rotate around center
		* container.pivot.set(container.width / 2, container.height / 2);
		* container.rotation = Math.PI; // 180 degrees
		*
		* // Rotate around center with origin
		* container.origin.set(container.width / 2, container.height / 2);
		* container.rotation = Math.PI; // 180 degrees
		* ```
		*/
		get rotation() {
			return this._rotation;
		}
		set rotation(value) {
			if (this._rotation !== value) {
				this._rotation = value;
				this._onUpdate(this._skew);
			}
		}
		/**
		* The angle of the object in degrees.
		*
		* > [!NOTE] 'rotation' and 'angle' have the same effect on a display object;
		* > rotation is in radians, angle is in degrees.
		* @example
		* ```ts
		* // Basic angle rotation
		* sprite.angle = 45; // 45 degrees
		*
		* // Rotate around center
		* sprite.pivot.set(sprite.width / 2, sprite.height / 2);
		* sprite.angle = 180; // Half rotation
		*
		* // Rotate around center with origin
		* sprite.origin.set(sprite.width / 2, sprite.height / 2);
		* sprite.angle = 180; // Half rotation
		*
		* // Reset rotation
		* sprite.angle = 0;
		* ```
		*/
		get angle() {
			return this.rotation * RAD_TO_DEG;
		}
		set angle(value) {
			this.rotation = value * DEG_TO_RAD;
		}
		/**
		* The center of rotation, scaling, and skewing for this display object in its local space.
		* The `position` is the projection of `pivot` in the parent's local space.
		*
		* By default, the pivot is the origin (0, 0).
		* @example
		* ```ts
		* // Rotate around center
		* container.pivot.set(container.width / 2, container.height / 2);
		* container.rotation = Math.PI; // Rotates around center
		* ```
		* @since 4.0.0
		*/
		get pivot() {
			if (this._pivot === defaultPivot) this._pivot = new ObservablePoint(this, 0, 0);
			return this._pivot;
		}
		set pivot(value) {
			if (this._pivot === defaultPivot) {
				this._pivot = new ObservablePoint(this, 0, 0);
				if (this._origin !== defaultOrigin) warn(`Setting both a pivot and origin on a Container is not recommended. This can lead to unexpected behavior if not handled carefully.`);
			}
			typeof value === "number" ? this._pivot.set(value) : this._pivot.copyFrom(value);
		}
		/**
		* The skew factor for the object in radians. Skewing is a transformation that distorts
		* the object by rotating it differently at each point, creating a non-uniform shape.
		* @example
		* ```ts
		* // Basic skewing
		* container.skew.set(0.5, 0); // Skew horizontally
		* container.skew.set(0, 0.5); // Skew vertically
		*
		* // Skew with point data
		* container.skew = { x: 0.3, y: 0.3 }; // Diagonal skew
		*
		* // Reset skew
		* container.skew.set(0, 0);
		*
		* // Animate skew
		* app.ticker.add(() => {
		*     // Create wave effect
		*     container.skew.x = Math.sin(Date.now() / 1000) * 0.3;
		* });
		*
		* // Combine with rotation
		* container.rotation = Math.PI / 4; // 45 degrees
		* container.skew.set(0.2, 0.2); // Skew the rotated object
		* ```
		* @since 4.0.0
		* @type {ObservablePoint} Point-like object with x/y properties in radians
		* @default {x: 0, y: 0}
		*/
		get skew() {
			if (this._skew === defaultSkew) this._skew = new ObservablePoint(this, 0, 0);
			return this._skew;
		}
		set skew(value) {
			if (this._skew === defaultSkew) this._skew = new ObservablePoint(this, 0, 0);
			this._skew.copyFrom(value);
		}
		/**
		* The scale factors of this object along the local coordinate axes.
		*
		* The default scale is (1, 1).
		* @example
		* ```ts
		* // Basic scaling
		* container.scale.set(2, 2); // Scales to double size
		* container.scale.set(2); // Scales uniformly to double size
		* container.scale = 2; // Scales uniformly to double size
		* // Scale to a specific width and height
		* container.setSize(200, 100); // Sets width to 200 and height to 100
		* ```
		* @since 4.0.0
		*/
		get scale() {
			if (this._scale === defaultScale) this._scale = new ObservablePoint(this, 1, 1);
			return this._scale;
		}
		set scale(value) {
			if (this._scale === defaultScale) this._scale = new ObservablePoint(this, 0, 0);
			if (typeof value === "string") value = parseFloat(value);
			typeof value === "number" ? this._scale.set(value) : this._scale.copyFrom(value);
		}
		/**
		* @experimental
		* The origin point around which the container rotates and scales without affecting its position.
		* Unlike pivot, changing the origin will not move the container's position.
		* @example
		* ```ts
		* // Rotate around center point
		* container.origin.set(container.width / 2, container.height / 2);
		* container.rotation = Math.PI; // Rotates around center
		*
		* // Reset origin
		* container.origin.set(0, 0);
		* ```
		*/
		get origin() {
			if (this._origin === defaultOrigin) this._origin = new ObservablePoint(this, 0, 0);
			return this._origin;
		}
		set origin(value) {
			if (this._origin === defaultOrigin) {
				this._origin = new ObservablePoint(this, 0, 0);
				if (this._pivot !== defaultPivot) warn(`Setting both a pivot and origin on a Container is not recommended. This can lead to unexpected behavior if not handled carefully.`);
			}
			typeof value === "number" ? this._origin.set(value) : this._origin.copyFrom(value);
		}
		/**
		* The width of the Container, setting this will actually modify the scale to achieve the value set.
		* > [!NOTE] Changing the width will adjust the scale.x property of the container while maintaining its aspect ratio.
		* > [!NOTE] If you want to set both width and height at the same time, use {@link Container#setSize}
		* as it is more optimized by not recalculating the local bounds twice.
		* @example
		* ```ts
		* // Basic width setting
		* container.width = 100;
		* // Optimized width setting
		* container.setSize(100, 100);
		* ```
		*/
		get width() {
			return Math.abs(this.scale.x * this.getLocalBounds().width);
		}
		set width(value) {
			const localWidth = this.getLocalBounds().width;
			this._setWidth(value, localWidth);
		}
		/**
		* The height of the Container,
		* > [!NOTE] Changing the height will adjust the scale.y property of the container while maintaining its aspect ratio.
		* > [!NOTE] If you want to set both width and height at the same time, use {@link Container#setSize}
		* as it is more optimized by not recalculating the local bounds twice.
		* @example
		* ```ts
		* // Basic height setting
		* container.height = 200;
		* // Optimized height setting
		* container.setSize(100, 200);
		* ```
		*/
		get height() {
			return Math.abs(this.scale.y * this.getLocalBounds().height);
		}
		set height(value) {
			const localHeight = this.getLocalBounds().height;
			this._setHeight(value, localHeight);
		}
		/**
		* Retrieves the size of the container as a [Size]{@link Size} object.
		*
		* This is faster than get the width and height separately.
		* @example
		* ```ts
		* // Basic size retrieval
		* const size = container.getSize();
		* console.log(`Size: ${size.width}x${size.height}`);
		*
		* // Reuse existing size object
		* const reuseSize = { width: 0, height: 0 };
		* container.getSize(reuseSize);
		* ```
		* @param out - Optional object to store the size in.
		* @returns The size of the container.
		*/
		getSize(out) {
			if (!out) out = {};
			const bounds = this.getLocalBounds();
			out.width = Math.abs(this.scale.x * bounds.width);
			out.height = Math.abs(this.scale.y * bounds.height);
			return out;
		}
		/**
		* Sets the size of the container to the specified width and height.
		* This is more efficient than setting width and height separately as it only recalculates bounds once.
		* @example
		* ```ts
		* // Basic size setting
		* container.setSize(100, 200);
		*
		* // Set uniform size
		* container.setSize(100); // Sets both width and height to 100
		* ```
		* @param value - This can be either a number or a [Size]{@link Size} object.
		* @param height - The height to set. Defaults to the value of `width` if not provided.
		*/
		setSize(value, height) {
			const size = this.getLocalBounds();
			if (typeof value === "object") {
				height = value.height ?? value.width;
				value = value.width;
			} else height ?? (height = value);
			value !== void 0 && this._setWidth(value, size.width);
			height !== void 0 && this._setHeight(height, size.height);
		}
		/** Called when the skew or the rotation changes. */
		_updateSkew() {
			const rotation = this._rotation;
			const skew = this._skew;
			this._cx = Math.cos(rotation + skew._y);
			this._sx = Math.sin(rotation + skew._y);
			this._cy = -Math.sin(rotation - skew._x);
			this._sy = Math.cos(rotation - skew._x);
		}
		/**
		* Updates the transform properties of the container.
		* Allows partial updates of transform properties for optimized manipulation.
		* @example
		* ```ts
		* // Basic transform update
		* container.updateTransform({
		*     x: 100,
		*     y: 200,
		*     rotation: Math.PI / 4
		* });
		*
		* // Scale and rotate around center
		* sprite.updateTransform({
		*     pivotX: sprite.width / 2,
		*     pivotY: sprite.height / 2,
		*     scaleX: 2,
		*     scaleY: 2,
		*     rotation: Math.PI
		* });
		*
		* // Update position only
		* button.updateTransform({
		*     x: button.x + 10, // Move right
		*     y: button.y      // Keep same y
		* });
		* ```
		* @param opts - Transform options to update
		* @param opts.x - The x position
		* @param opts.y - The y position
		* @param opts.scaleX - The x-axis scale factor
		* @param opts.scaleY - The y-axis scale factor
		* @param opts.rotation - The rotation in radians
		* @param opts.skewX - The x-axis skew factor
		* @param opts.skewY - The y-axis skew factor
		* @param opts.pivotX - The x-axis pivot point
		* @param opts.pivotY - The y-axis pivot point
		* @returns This container, for chaining
		* @see {@link Container#setFromMatrix} For matrix-based transforms
		* @see {@link Container#position} For direct position access
		*/
		updateTransform(opts) {
			this.position.set(typeof opts.x === "number" ? opts.x : this.position.x, typeof opts.y === "number" ? opts.y : this.position.y);
			this.scale.set(typeof opts.scaleX === "number" ? opts.scaleX : this.scale.x, typeof opts.scaleY === "number" ? opts.scaleY : this.scale.y);
			this.rotation = typeof opts.rotation === "number" ? opts.rotation : this.rotation;
			this.skew.set(typeof opts.skewX === "number" ? opts.skewX : this.skew.x, typeof opts.skewY === "number" ? opts.skewY : this.skew.y);
			this.pivot.set(typeof opts.pivotX === "number" ? opts.pivotX : this.pivot.x, typeof opts.pivotY === "number" ? opts.pivotY : this.pivot.y);
			this.origin.set(typeof opts.originX === "number" ? opts.originX : this.origin.x, typeof opts.originY === "number" ? opts.originY : this.origin.y);
			return this;
		}
		/**
		* Updates the local transform properties by decomposing the given matrix.
		* Extracts position, scale, rotation, and skew from a transformation matrix.
		* @example
		* ```ts
		* // Basic matrix transform
		* const matrix = new Matrix()
		*     .translate(100, 100)
		*     .rotate(Math.PI / 4)
		*     .scale(2, 2);
		*
		* container.setFromMatrix(matrix);
		*
		* // Copy transform from another container
		* const source = new Container();
		* source.position.set(100, 100);
		* source.rotation = Math.PI / 2;
		*
		* target.setFromMatrix(source.localTransform);
		*
		* // Reset transform
		* container.setFromMatrix(Matrix.IDENTITY);
		* ```
		* @param matrix - The matrix to use for updating the transform
		* @see {@link Container#updateTransform} For property-based updates
		* @see {@link Matrix#decompose} For matrix decomposition details
		*/
		setFromMatrix(matrix) {
			matrix.decompose(this);
		}
		/** Updates the local transform. */
		updateLocalTransform() {
			const localTransformChangeId = this._didContainerChangeTick;
			if (this._didLocalTransformChangeId === localTransformChangeId) return;
			this._didLocalTransformChangeId = localTransformChangeId;
			const lt = this.localTransform;
			const scale = this._scale;
			const pivot = this._pivot;
			const origin = this._origin;
			const position = this._position;
			const sx = scale._x;
			const sy = scale._y;
			const px = pivot._x;
			const py = pivot._y;
			const ox = -origin._x;
			const oy = -origin._y;
			lt.a = this._cx * sx;
			lt.b = this._sx * sx;
			lt.c = this._cy * sy;
			lt.d = this._sy * sy;
			lt.tx = position._x - (px * lt.a + py * lt.c) + (ox * lt.a + oy * lt.c) - ox;
			lt.ty = position._y - (px * lt.b + py * lt.d) + (ox * lt.b + oy * lt.d) - oy;
		}
		set alpha(value) {
			if (value === this.localAlpha) return;
			this.localAlpha = value;
			this._updateFlags |= 1;
			this._onUpdate();
		}
		/**
		* The opacity of the object relative to its parent's opacity.
		* Value ranges from 0 (fully transparent) to 1 (fully opaque).
		* @example
		* ```ts
		* // Basic transparency
		* sprite.alpha = 0.5; // 50% opacity
		*
		* // Inherited opacity
		* container.alpha = 0.5;
		* const child = new Sprite(texture);
		* child.alpha = 0.5;
		* container.addChild(child);
		* // child's effective opacity is 0.25 (0.5 * 0.5)
		* ```
		* @default 1
		* @see {@link Container#visible} For toggling visibility
		* @see {@link Container#renderable} For render control
		*/
		get alpha() {
			return this.localAlpha;
		}
		set tint(value) {
			const bgr = Color.shared.setValue(value ?? 16777215).toBgrNumber();
			if (bgr === this.localColor) return;
			this.localColor = bgr;
			this._updateFlags |= 1;
			this._onUpdate();
		}
		/**
		* The tint applied to the sprite.
		*
		* This can be any valid {@link ColorSource}.
		* @example
		* ```ts
		* // Basic color tinting
		* container.tint = 0xff0000; // Red tint
		* container.tint = 'red';    // Same as above
		* container.tint = '#00ff00'; // Green
		* container.tint = 'rgb(0,0,255)'; // Blue
		*
		* // Remove tint
		* container.tint = 0xffffff; // White = no tint
		* container.tint = null;     // Also removes tint
		* ```
		* @default 0xFFFFFF
		* @see {@link Container#alpha} For transparency
		* @see {@link Container#visible} For visibility control
		*/
		get tint() {
			return bgr2rgb(this.localColor);
		}
		set blendMode(value) {
			if (this.localBlendMode === value) return;
			if (this.parentRenderGroup) this.parentRenderGroup.structureDidChange = true;
			this._updateFlags |= 2;
			this.localBlendMode = value;
			this._onUpdate();
		}
		/**
		* The blend mode to be applied to the sprite. Controls how pixels are blended when rendering.
		*
		* Setting to 'normal' will reset to default blending.
		* > [!NOTE] More blend modes are available after importing the `pixi.js/advanced-blend-modes` sub-export.
		* @example
		* ```ts
		* // Basic blend modes
		* sprite.blendMode = 'add';        // Additive blending
		* sprite.blendMode = 'multiply';   // Multiply colors
		* sprite.blendMode = 'screen';     // Screen blend
		*
		* // Reset blend mode
		* sprite.blendMode = 'normal';     // Normal blending
		* ```
		* @default 'normal'
		* @see {@link Container#alpha} For transparency
		* @see {@link Container#tint} For color adjustments
		*/
		get blendMode() {
			return this.localBlendMode;
		}
		/**
		* The visibility of the object. If false the object will not be drawn,
		* and the transform will not be updated.
		* @example
		* ```ts
		* // Basic visibility toggle
		* sprite.visible = false; // Hide sprite
		* sprite.visible = true;  // Show sprite
		* ```
		* @default true
		* @see {@link Container#renderable} For render-only control
		* @see {@link Container#alpha} For transparency
		*/
		get visible() {
			return !!(this.localDisplayStatus & 2);
		}
		set visible(value) {
			const valueNumber = value ? 2 : 0;
			if ((this.localDisplayStatus & 2) === valueNumber) return;
			if (this.parentRenderGroup) this.parentRenderGroup.structureDidChange = true;
			this._updateFlags |= 4;
			this.localDisplayStatus ^= 2;
			this._onUpdate();
			this.emit("visibleChanged", value);
		}
		/** @ignore */
		get culled() {
			return !(this.localDisplayStatus & 4);
		}
		/** @ignore */
		set culled(value) {
			const valueNumber = value ? 0 : 4;
			if ((this.localDisplayStatus & 4) === valueNumber) return;
			if (this.parentRenderGroup) this.parentRenderGroup.structureDidChange = true;
			this._updateFlags |= 4;
			this.localDisplayStatus ^= 4;
			this._onUpdate();
		}
		/**
		* Controls whether this object can be rendered. If false the object will not be drawn,
		* but the transform will still be updated. This is different from visible, which skips
		* transform updates.
		* @example
		* ```ts
		* // Basic render control
		* sprite.renderable = false; // Skip rendering
		* sprite.renderable = true;  // Enable rendering
		* ```
		* @default true
		* @see {@link Container#visible} For skipping transform updates
		* @see {@link Container#alpha} For transparency
		*/
		get renderable() {
			return !!(this.localDisplayStatus & 1);
		}
		set renderable(value) {
			const valueNumber = value ? 1 : 0;
			if ((this.localDisplayStatus & 1) === valueNumber) return;
			this._updateFlags |= 4;
			this.localDisplayStatus ^= 1;
			if (this.parentRenderGroup) this.parentRenderGroup.structureDidChange = true;
			this._onUpdate();
		}
		/**
		* Whether or not the object should be rendered.
		* @advanced
		*/
		get isRenderable() {
			return this.localDisplayStatus === 7 && this.groupAlpha > 0;
		}
		/**
		* Removes all internal references and listeners as well as removes children from the display list.
		* Do not use a Container after calling `destroy`.
		* @param options - Options parameter. A boolean will act as if all options
		*  have been set to that value
		* @example
		* ```ts
		* container.destroy();
		* container.destroy(true);
		* container.destroy({ children: true });
		* container.destroy({ children: true, texture: true, textureSource: true });
		* ```
		*/
		destroy(options = false) {
			if (this.destroyed) return;
			this.destroyed = true;
			let oldChildren;
			if (this.children.length) oldChildren = this.removeChildren(0, this.children.length);
			this.removeFromParent();
			this.parent = null;
			this._maskEffect = null;
			this._filterEffect = null;
			this.effects = null;
			this._position = null;
			this._scale = null;
			this._pivot = null;
			this._origin = null;
			this._skew = null;
			this.emit("destroyed", this);
			this.removeAllListeners();
			if ((typeof options === "boolean" ? options : options?.children) && oldChildren) for (let i = 0; i < oldChildren.length; ++i) oldChildren[i].destroy(options);
			this.renderGroup?.destroy();
			this.renderGroup = null;
		}
	};
	extensions.mixin(Container, childrenHelperMixin, getFastGlobalBoundsMixin, toLocalGlobalMixin, onRenderMixin, measureMixin, effectsMixin, findMixin, sortMixin, cullingMixin, cacheAsTextureMixin, getGlobalMixin, collectRenderablesMixin);
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/ticker/const.mjs
var UPDATE_PRIORITY;
var init_const$2 = __esmMin((() => {
	UPDATE_PRIORITY = /* @__PURE__ */ ((UPDATE_PRIORITY2) => {
		UPDATE_PRIORITY2[UPDATE_PRIORITY2["INTERACTION"] = 50] = "INTERACTION";
		UPDATE_PRIORITY2[UPDATE_PRIORITY2["HIGH"] = 25] = "HIGH";
		UPDATE_PRIORITY2[UPDATE_PRIORITY2["NORMAL"] = 0] = "NORMAL";
		UPDATE_PRIORITY2[UPDATE_PRIORITY2["LOW"] = -25] = "LOW";
		UPDATE_PRIORITY2[UPDATE_PRIORITY2["UTILITY"] = -50] = "UTILITY";
		return UPDATE_PRIORITY2;
	})(UPDATE_PRIORITY || {});
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/ticker/TickerListener.mjs
var TickerListener;
var init_TickerListener = __esmMin((() => {
	TickerListener = class {
		/**
		* Constructor
		* @private
		* @param fn - The listener function to be added for one update
		* @param context - The listener context
		* @param priority - The priority for emitting
		* @param once - If the handler should fire once
		*/
		constructor(fn, context = null, priority = 0, once = false) {
			/** The next item in chain. */
			this.next = null;
			/** The previous item in chain. */
			this.previous = null;
			/** `true` if this listener has been destroyed already. */
			this._destroyed = false;
			this._fn = fn;
			this._context = context;
			this.priority = priority;
			this._once = once;
		}
		/**
		* Simple compare function to figure out if a function and context match.
		* @param fn - The listener function to be added for one update
		* @param context - The listener context
		* @returns `true` if the listener match the arguments
		*/
		match(fn, context = null) {
			return this._fn === fn && this._context === context;
		}
		/**
		* Emit by calling the current function.
		* @param ticker - The ticker emitting.
		* @returns Next ticker
		*/
		emit(ticker) {
			if (this._fn) {
				if (this._context) this._fn.call(this._context, ticker);
				else this._fn(ticker);
			}
			const redirect = this.next;
			if (this._once) this.destroy(true);
			if (this._destroyed) this.next = null;
			return redirect;
		}
		/**
		* Connect to the list.
		* @param previous - Input node, previous listener
		*/
		connect(previous) {
			this.previous = previous;
			if (previous.next) previous.next.previous = this;
			this.next = previous.next;
			previous.next = this;
		}
		/**
		* Destroy and don't use after this.
		* @param hard - `true` to remove the `next` reference, this
		*        is considered a hard destroy. Soft destroy maintains the next reference.
		* @returns The listener to redirect while emitting or removing.
		*/
		destroy(hard = false) {
			this._destroyed = true;
			this._fn = null;
			this._context = null;
			if (this.previous) this.previous.next = this.next;
			if (this.next) this.next.previous = this.previous;
			const redirect = this.next;
			this.next = hard ? null : redirect;
			this.previous = null;
			return redirect;
		}
	};
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/ticker/Ticker.mjs
var _Ticker, Ticker;
var init_Ticker = __esmMin((() => {
	init_const$2();
	init_TickerListener();
	_Ticker = class _Ticker {
		constructor() {
			/**
			* Whether or not this ticker should invoke the method {@link Ticker#start|start}
			* automatically when a listener is added.
			* @example
			* ```ts
			* // Default behavior (manual start)
			* const ticker = new Ticker();
			* ticker.autoStart = false;
			* ticker.add(() => {
			*     // Won't run until ticker.start() is called
			* });
			*
			* // Auto-start behavior
			* const autoTicker = new Ticker();
			* autoTicker.autoStart = true;
			* autoTicker.add(() => {
			*     // Runs immediately when added
			* });
			* ```
			* @default false
			* @see {@link Ticker#start} For manually starting the ticker
			* @see {@link Ticker#stop} For manually stopping the ticker
			*/
			this.autoStart = false;
			/**
			* Scalar representing the delta time factor.
			* This is a dimensionless value representing the fraction of a frame at the target framerate.
			* At 60 FPS, this value is typically around 1.0.
			*
			* This is NOT in milliseconds - it's a scalar multiplier for frame-independent animations.
			* For actual milliseconds, use {@link Ticker#deltaMS}.
			* @example
			* ```ts
			* // Frame-independent animation using deltaTime scalar
			* ticker.add((ticker) => {
			*     // Rotate sprite by 0.1 radians per frame, scaled by deltaTime
			*     sprite.rotation += 0.1 * ticker.deltaTime;
			* });
			* ```
			*/
			this.deltaTime = 1;
			/**
			* The last time update was invoked, in milliseconds since epoch.
			* Similar to performance.now() timestamp format.
			*
			* Used internally for calculating time deltas between frames.
			* @example
			* ```ts
			* ticker.add((ticker) => {
			*     const currentTime = performance.now();
			*     const timeSinceLastFrame = currentTime - ticker.lastTime;
			*     console.log(`Time since last frame: ${timeSinceLastFrame}ms`);
			* });
			* ```
			*/
			this.lastTime = -1;
			/**
			* Factor of current {@link Ticker#deltaTime|deltaTime}.
			* Used to scale time for slow motion or fast-forward effects.
			* @example
			* ```ts
			* // Basic speed adjustment
			* ticker.speed = 0.5; // Half speed (slow motion)
			* ticker.speed = 2.0; // Double speed (fast forward)
			*
			* // Temporary speed changes
			* function slowMotion() {
			*     const normalSpeed = ticker.speed;
			*     ticker.speed = 0.2;
			*     setTimeout(() => {
			*         ticker.speed = normalSpeed;
			*     }, 1000);
			* }
			* ```
			*/
			this.speed = 1;
			/**
			* Whether or not this ticker has been started.
			*
			* `true` if {@link Ticker#start|start} has been called.
			* `false` if {@link Ticker#stop|Stop} has been called.
			*
			* While `false`, this value may change to `true` in the
			* event of {@link Ticker#autoStart|autoStart} being `true`
			* and a listener is added.
			* @example
			* ```ts
			* // Check ticker state
			* const ticker = new Ticker();
			* console.log(ticker.started); // false
			*
			* // Start and verify
			* ticker.start();
			* console.log(ticker.started); // true
			* ```
			*/
			this.started = false;
			/** Internal current frame request ID */
			this._requestId = null;
			/**
			* Internal value managed by minFPS property setter and getter.
			* This is the maximum allowed milliseconds between updates.
			*/
			this._maxElapsedMS = 100;
			/**
			* Internal value managed by maxFPS property setter and getter.
			* This is the minimum allowed milliseconds between updates.
			*/
			this._minElapsedMS = 0;
			/** If enabled, deleting is disabled.*/
			this._protected = false;
			/** The last time keyframe was executed. Maintains a relatively fixed interval with the previous value. */
			this._lastFrame = -1;
			this._head = new TickerListener(null, null, Infinity);
			this.deltaMS = 1 / _Ticker.targetFPMS;
			this.elapsedMS = 1 / _Ticker.targetFPMS;
			this._tick = (time) => {
				this._requestId = null;
				if (this.started) {
					this.update(time);
					if (this.started && this._requestId === null && this._head.next) this._requestId = requestAnimationFrame(this._tick);
				}
			};
		}
		/**
		* Conditionally requests a new animation frame.
		* If a frame has not already been requested, and if the internal
		* emitter has listeners, a new frame is requested.
		*/
		_requestIfNeeded() {
			if (this._requestId === null && this._head.next) {
				this.lastTime = performance.now();
				this._lastFrame = this.lastTime;
				this._requestId = requestAnimationFrame(this._tick);
			}
		}
		/** Conditionally cancels a pending animation frame. */
		_cancelIfNeeded() {
			if (this._requestId !== null) {
				cancelAnimationFrame(this._requestId);
				this._requestId = null;
			}
		}
		/**
		* Conditionally requests a new animation frame.
		* If the ticker has been started it checks if a frame has not already
		* been requested, and if the internal emitter has listeners. If these
		* conditions are met, a new frame is requested. If the ticker has not
		* been started, but autoStart is `true`, then the ticker starts now,
		* and continues with the previous conditions to request a new frame.
		*/
		_startIfPossible() {
			if (this.started) this._requestIfNeeded();
			else if (this.autoStart) this.start();
		}
		/**
		* Register a handler for tick events.
		* @param fn - The listener function to add. Receives the Ticker instance as parameter
		* @param context - The context for the listener
		* @param priority - The priority of the listener
		* @example
		* ```ts
		* // Access time properties through the ticker parameter
		* ticker.add((ticker) => {
		*     // Use deltaTime (dimensionless scalar) for frame-independent animations
		*     sprite.rotation += 0.1 * ticker.deltaTime;
		*
		*     // Use deltaMS (milliseconds) for time-based calculations
		*     const progress = ticker.deltaMS / animationDuration;
		*
		*     // Use elapsedMS for raw timing measurements
		*     console.log(`Raw frame time: ${ticker.elapsedMS}ms`);
		* });
		* ```
		*/
		add(fn, context, priority = UPDATE_PRIORITY.NORMAL) {
			return this._addListener(new TickerListener(fn, context, priority));
		}
		/**
		* Add a handler for the tick event which is only executed once on the next frame.
		* @example
		* ```ts
		* // Basic one-time update
		* ticker.addOnce(() => {
		*     console.log('Runs next frame only');
		* });
		*
		* // With specific context
		* const game = {
		*     init(ticker) {
		*         this.loadResources();
		*         console.log('Game initialized');
		*     }
		* };
		* ticker.addOnce(game.init, game);
		*
		* // With priority
		* ticker.addOnce(
		*     () => {
		*         // High priority one-time setup
		*         physics.init();
		*     },
		*     undefined,
		*     UPDATE_PRIORITY.HIGH
		* );
		* ```
		* @param fn - The listener function to be added for one update
		* @param context - The listener context
		* @param priority - The priority for emitting (default: UPDATE_PRIORITY.NORMAL)
		* @returns This instance of a ticker
		* @see {@link Ticker#add} For continuous updates
		* @see {@link Ticker#remove} For removing handlers
		*/
		addOnce(fn, context, priority = UPDATE_PRIORITY.NORMAL) {
			return this._addListener(new TickerListener(fn, context, priority, true));
		}
		/**
		* Internally adds the event handler so that it can be sorted by priority.
		* Priority allows certain handler (user, AnimatedSprite, Interaction) to be run
		* before the rendering.
		* @private
		* @param listener - Current listener being added.
		* @returns This instance of a ticker
		*/
		_addListener(listener) {
			let current = this._head.next;
			let previous = this._head;
			if (!current) listener.connect(previous);
			else {
				while (current) {
					if (listener.priority > current.priority) {
						listener.connect(previous);
						break;
					}
					previous = current;
					current = current.next;
				}
				if (!listener.previous) listener.connect(previous);
			}
			this._startIfPossible();
			return this;
		}
		/**
		* Removes any handlers matching the function and context parameters.
		* If no handlers are left after removing, then it cancels the animation frame.
		* @example
		* ```ts
		* // Basic removal
		* const onTick = () => {
		*     sprite.rotation += 0.1;
		* };
		* ticker.add(onTick);
		* ticker.remove(onTick);
		*
		* // Remove with context
		* const game = {
		*     update(ticker) {
		*         this.physics.update(ticker.deltaTime);
		*     }
		* };
		* ticker.add(game.update, game);
		* ticker.remove(game.update, game);
		*
		* // Remove all matching handlers
		* // (if same function was added multiple times)
		* ticker.add(onTick);
		* ticker.add(onTick);
		* ticker.remove(onTick); // Removes all instances
		* ```
		* @param fn - The listener function to be removed
		* @param context - The listener context to be removed
		* @returns This instance of a ticker
		* @see {@link Ticker#add} For adding handlers
		* @see {@link Ticker#addOnce} For one-time handlers
		*/
		remove(fn, context) {
			let listener = this._head.next;
			while (listener) if (listener.match(fn, context)) listener = listener.destroy();
			else listener = listener.next;
			if (!this._head.next) this._cancelIfNeeded();
			return this;
		}
		/**
		* The number of listeners on this ticker, calculated by walking through linked list.
		* @example
		* ```ts
		* // Check number of active listeners
		* const ticker = new Ticker();
		* console.log(ticker.count); // 0
		*
		* // Add some listeners
		* ticker.add(() => {});
		* ticker.add(() => {});
		* console.log(ticker.count); // 2
		*
		* // Check after cleanup
		* ticker.destroy();
		* console.log(ticker.count); // 0
		* ```
		* @readonly
		* @see {@link Ticker#add} For adding listeners
		* @see {@link Ticker#remove} For removing listeners
		*/
		get count() {
			if (!this._head) return 0;
			let count = 0;
			let current = this._head;
			while (current = current.next) count++;
			return count;
		}
		/**
		* Starts the ticker. If the ticker has listeners a new animation frame is requested at this point.
		* @example
		* ```ts
		* // Basic manual start
		* const ticker = new Ticker();
		* ticker.add(() => {
		*     // Animation code here
		* });
		* ticker.start();
		* ```
		* @see {@link Ticker#stop} For stopping the ticker
		* @see {@link Ticker#autoStart} For automatic starting
		* @see {@link Ticker#started} For checking ticker state
		*/
		start() {
			if (!this.started) {
				this.started = true;
				this._requestIfNeeded();
			}
		}
		/**
		* Stops the ticker. If the ticker has requested an animation frame it is canceled at this point.
		* @example
		* ```ts
		* // Basic stop
		* const ticker = new Ticker();
		* ticker.stop();
		* ```
		* @see {@link Ticker#start} For starting the ticker
		* @see {@link Ticker#started} For checking ticker state
		* @see {@link Ticker#destroy} For cleaning up the ticker
		*/
		stop() {
			if (this.started) {
				this.started = false;
				this._cancelIfNeeded();
			}
		}
		/**
		* Destroy the ticker and don't use after this. Calling this method removes all references to internal events.
		* @example
		* ```ts
		* // Clean up with active listeners
		* const ticker = new Ticker();
		* ticker.add(() => {});
		* ticker.destroy(); // Removes all listeners
		* ```
		* @see {@link Ticker#stop} For stopping without destroying
		* @see {@link Ticker#remove} For removing specific listeners
		*/
		destroy() {
			if (!this._protected) {
				this.stop();
				let listener = this._head.next;
				while (listener) listener = listener.destroy(true);
				this._head.destroy();
				this._head = null;
			}
		}
		/**
		* Triggers an update.
		*
		* An update entails setting the
		* current {@link Ticker#elapsedMS|elapsedMS},
		* the current {@link Ticker#deltaTime|deltaTime},
		* invoking all listeners with current deltaTime,
		* and then finally setting {@link Ticker#lastTime|lastTime}
		* with the value of currentTime that was provided.
		*
		* This method will be called automatically by animation
		* frame callbacks if the ticker instance has been started
		* and listeners are added.
		* @example
		* ```ts
		* // Basic manual update
		* const ticker = new Ticker();
		* ticker.update(performance.now());
		* ```
		* @param currentTime - The current time of execution (defaults to performance.now())
		* @see {@link Ticker#deltaTime} For frame delta value
		* @see {@link Ticker#elapsedMS} For raw elapsed time
		*/
		update(currentTime = performance.now()) {
			let elapsedMS;
			if (currentTime > this.lastTime) {
				elapsedMS = this.elapsedMS = currentTime - this.lastTime;
				if (elapsedMS > this._maxElapsedMS) elapsedMS = this._maxElapsedMS;
				elapsedMS *= this.speed;
				if (this._minElapsedMS) {
					const delta = currentTime - this._lastFrame | 0;
					if (delta < this._minElapsedMS) return;
					this._lastFrame = currentTime - delta % this._minElapsedMS;
				}
				this.deltaMS = elapsedMS;
				this.deltaTime = this.deltaMS * _Ticker.targetFPMS;
				const head = this._head;
				let listener = head.next;
				while (listener) listener = listener.emit(this);
				if (!head.next) this._cancelIfNeeded();
			} else this.deltaTime = this.deltaMS = this.elapsedMS = 0;
			this.lastTime = currentTime;
		}
		/**
		* The frames per second at which this ticker is running.
		* The default is approximately 60 in most modern browsers.
		* > [!NOTE] This does not factor in the value of
		* > {@link Ticker#speed|speed}, which is specific
		* > to scaling {@link Ticker#deltaTime|deltaTime}.
		* @example
		* ```ts
		* // Basic FPS monitoring
		* ticker.add(() => {
		*     console.log(`Current FPS: ${Math.round(ticker.FPS)}`);
		* });
		* ```
		* @readonly
		*/
		get FPS() {
			return 1e3 / this.elapsedMS;
		}
		/**
		* Manages the maximum amount of milliseconds allowed to
		* elapse between invoking {@link Ticker#update|update}.
		*
		* This value is used to cap {@link Ticker#deltaTime|deltaTime},
		* but does not effect the measured value of {@link Ticker#FPS|FPS}.
		*
		* When setting this property it is clamped to a value between
		* `0` and `Ticker.targetFPMS * 1000` (typically 60).
		*
		* If `maxFPS` is currently set (non-zero) and `minFPS` is set above it,
		* `maxFPS` is automatically raised to match. This keeps the two limits consistent.
		* @example
		* ```ts
		* // Set minimum acceptable frame rate
		* const ticker = new Ticker();
		* ticker.minFPS = 30; // Never go below 30 FPS
		*
		* // Use with maxFPS for frame rate clamping
		* ticker.minFPS = 30;
		* ticker.maxFPS = 60;
		*
		* // minFPS above maxFPS pushes maxFPS up
		* ticker.minFPS = 50; // maxFPS is raised to 50
		* ```
		* @default 10
		*/
		get minFPS() {
			return 1e3 / this._maxElapsedMS;
		}
		set minFPS(fps) {
			const minFPMS = Math.min(Math.max(0, fps) / 1e3, _Ticker.targetFPMS);
			this._maxElapsedMS = 1 / minFPMS;
			if (this._minElapsedMS && fps > this.maxFPS) this.maxFPS = fps;
		}
		/**
		* Manages the minimum amount of milliseconds required to
		* elapse between invoking {@link Ticker#update|update}.
		*
		* This will effect the measured value of {@link Ticker#FPS|FPS}.
		*
		* If it is set to `0`, then there is no limit; PixiJS will render as many frames as it can.
		* Otherwise it will be at least `minFPS`.
		*
		* If `maxFPS` is set below the current `minFPS`, `minFPS` is automatically lowered to match.
		* This keeps the two limits consistent.
		* @example
		* ```ts
		* // Cap the frame rate
		* const ticker = new Ticker();
		* ticker.maxFPS = 60; // Never go above 60 FPS
		*
		* // Use with minFPS for frame rate clamping
		* ticker.minFPS = 30;
		* ticker.maxFPS = 60;
		*
		* // maxFPS below minFPS pushes minFPS down
		* ticker.maxFPS = 20; // minFPS is now also 20
		* ```
		* @default 0
		*/
		get maxFPS() {
			if (this._minElapsedMS) return Math.round(1e3 / this._minElapsedMS);
			return 0;
		}
		set maxFPS(fps) {
			if (fps === 0) this._minElapsedMS = 0;
			else {
				if (fps < this.minFPS) this.minFPS = fps;
				this._minElapsedMS = 1 / (fps / 1e3);
			}
		}
		/**
		* The shared ticker instance used by {@link AnimatedSprite} and by
		* {@link VideoSource} to update animation frames / video textures.
		*
		* It may also be used by {@link Application} if created with the `sharedTicker` option property set to true.
		*
		* The property {@link Ticker#autoStart|autoStart} is set to `true` for this instance.
		* Please follow the examples for usage, including how to opt-out of auto-starting the shared ticker.
		* @example
		* import { Ticker } from 'pixi.js';
		*
		* const ticker = Ticker.shared;
		* // Set this to prevent starting this ticker when listeners are added.
		* // By default this is true only for the Ticker.shared instance.
		* ticker.autoStart = false;
		*
		* // FYI, call this to ensure the ticker is stopped. It should be stopped
		* // if you have not attempted to render anything yet.
		* ticker.stop();
		*
		* // Call this when you are ready for a running shared ticker.
		* ticker.start();
		* @example
		* import { autoDetectRenderer, Container } from 'pixi.js';
		*
		* // You may use the shared ticker to render...
		* const renderer = autoDetectRenderer();
		* const stage = new Container();
		* document.body.appendChild(renderer.view);
		* ticker.add((time) => renderer.render(stage));
		*
		* // Or you can just update it manually.
		* ticker.autoStart = false;
		* ticker.stop();
		* const animate = (time) => {
		*     ticker.update(time);
		*     renderer.render(stage);
		*     requestAnimationFrame(animate);
		* };
		* animate(performance.now());
		* @type {Ticker}
		* @readonly
		*/
		static get shared() {
			if (!_Ticker._shared) {
				const shared = _Ticker._shared = new _Ticker();
				shared.autoStart = true;
				shared._protected = true;
			}
			return _Ticker._shared;
		}
		/**
		* The system ticker instance used by {@link PrepareBase} for core timing
		* functionality that shouldn't usually need to be paused, unlike the `shared`
		* ticker which drives visual animations and rendering which may want to be paused.
		*
		* The property {@link Ticker#autoStart|autoStart} is set to `true` for this instance.
		* @type {Ticker}
		* @readonly
		* @advanced
		*/
		static get system() {
			if (!_Ticker._system) {
				const system = _Ticker._system = new _Ticker();
				system.autoStart = true;
				system._protected = true;
			}
			return _Ticker._system;
		}
	};
	/**
	* Target frame rate in frames per millisecond.
	* Used for converting deltaTime to a scalar time delta.
	* @example
	* ```ts
	* // Default is 0.06 (60 FPS)
	* console.log(Ticker.targetFPMS); // 0.06
	*
	* // Calculate target frame duration
	* const frameDuration = 1 / Ticker.targetFPMS; // ≈ 16.67ms
	*
	* // Use in custom timing calculations
	* const deltaTime = elapsedMS * Ticker.targetFPMS;
	* ```
	* @remarks
	* - Default is 0.06 (equivalent to 60 FPS)
	* - Used in deltaTime calculations
	* - Affects all ticker instances
	* @default 0.06
	* @see {@link Ticker#deltaTime} For time scaling
	* @see {@link Ticker#FPS} For actual frame rate
	*/
	_Ticker.targetFPMS = .06;
	Ticker = _Ticker;
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/dom/CanvasObserver.mjs
var CanvasObserver;
var init_CanvasObserver = __esmMin((() => {
	init_const$2();
	init_Ticker();
	CanvasObserver = class {
		constructor(options) {
			/** A cached value of the last transform applied to the DOM element. */
			this._lastTransform = "";
			/** A ResizeObserver instance to observe changes in the canvas size. */
			this._observer = null;
			/** A flag to indicate whether the observer is attached to the Ticker for continuous updates. */
			this._tickerAttached = false;
			/**
			* Updates the transform of the DOM element based on the canvas size and position.
			* This method calculates the scale and translation needed to keep the DOM element in sync with the canvas.
			*/
			this.updateTranslation = () => {
				if (!this._canvas) return;
				const rect = this._canvas.getBoundingClientRect();
				const contentWidth = this._canvas.width;
				const contentHeight = this._canvas.height;
				const sx = rect.width / contentWidth * this._renderer.resolution;
				const sy = rect.height / contentHeight * this._renderer.resolution;
				const newTransform = `translate(${rect.left}px, ${rect.top}px) scale(${sx}, ${sy})`;
				if (newTransform !== this._lastTransform) {
					this._domElement.style.transform = newTransform;
					this._lastTransform = newTransform;
				}
			};
			this._domElement = options.domElement;
			this._renderer = options.renderer;
			if (globalThis.OffscreenCanvas && this._renderer.canvas instanceof OffscreenCanvas) return;
			this._canvas = this._renderer.canvas;
			this._attachObserver();
		}
		/** The canvas element that this CanvasObserver is associated with. */
		get canvas() {
			return this._canvas;
		}
		/** Attaches the DOM element to the canvas parent if it is not already attached. */
		ensureAttached() {
			if (!this._domElement.parentNode && this._canvas.parentNode) {
				this._canvas.parentNode.appendChild(this._domElement);
				this.updateTranslation();
			}
		}
		/** Sets up a ResizeObserver if available. This ensures that the DOM element is kept in sync with the canvas size . */
		_attachObserver() {
			if ("ResizeObserver" in globalThis) {
				if (this._observer) {
					this._observer.disconnect();
					this._observer = null;
				}
				this._observer = new ResizeObserver((entries) => {
					for (const entry of entries) {
						if (entry.target !== this._canvas) continue;
						const contentWidth = this.canvas.width;
						const contentHeight = this.canvas.height;
						const sx = entry.contentRect.width / contentWidth * this._renderer.resolution;
						const sy = entry.contentRect.height / contentHeight * this._renderer.resolution;
						if (this._lastScaleX !== sx || this._lastScaleY !== sy) {
							this.updateTranslation();
							this._lastScaleX = sx;
							this._lastScaleY = sy;
						}
					}
				});
				this._observer.observe(this._canvas);
			} else if (!this._tickerAttached) Ticker.shared.add(this.updateTranslation, this, UPDATE_PRIORITY.HIGH);
		}
		/** Destroys the CanvasObserver instance, cleaning up observers and Ticker. */
		destroy() {
			if (this._observer) {
				this._observer.disconnect();
				this._observer = null;
			} else if (this._tickerAttached) Ticker.shared.remove(this.updateTranslation);
			this._domElement = null;
			this._renderer = null;
			this._canvas = null;
			this._tickerAttached = false;
			this._lastTransform = "";
			this._lastScaleX = null;
			this._lastScaleY = null;
		}
	};
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/events/FederatedEvent.mjs
var FederatedEvent;
var init_FederatedEvent = __esmMin((() => {
	init_Point();
	FederatedEvent = class FederatedEvent {
		/**
		* @param manager - The event boundary which manages this event. Propagation can only occur
		*  within the boundary's jurisdiction.
		*/
		constructor(manager) {
			/** Flags whether this event bubbles. This will take effect only if it is set before propagation. */
			this.bubbles = true;
			/** @deprecated since 7.0.0 */
			this.cancelBubble = true;
			/**
			* Flags whether this event can be canceled using {@link FederatedEvent.preventDefault}. This is always
			* false (for now).
			*/
			this.cancelable = false;
			/**
			* Flag added for compatibility with DOM `Event`. It is not used in the Federated Events
			* API.
			* @see https://dom.spec.whatwg.org/#dom-event-composed
			* @ignore
			*/
			this.composed = false;
			/** Flags whether the default response of the user agent was prevent through this event. */
			this.defaultPrevented = false;
			/**
			* The propagation phase.
			* @default {@link FederatedEvent.NONE}
			*/
			this.eventPhase = FederatedEvent.prototype.NONE;
			/** Flags whether propagation was stopped. */
			this.propagationStopped = false;
			/** Flags whether propagation was immediately stopped. */
			this.propagationImmediatelyStopped = false;
			/** The coordinates of the event relative to the nearest DOM layer. This is a non-standard property. */
			this.layer = new Point();
			/** The coordinates of the event relative to the DOM document. This is a non-standard property. */
			this.page = new Point();
			/**
			* The event propagation phase NONE that indicates that the event is not in any phase.
			* @default 0
			* @advanced
			*/
			this.NONE = 0;
			/**
			* The event propagation phase CAPTURING_PHASE that indicates that the event is in the capturing phase.
			* @default 1
			* @advanced
			*/
			this.CAPTURING_PHASE = 1;
			/**
			* The event propagation phase AT_TARGET that indicates that the event is at the target.
			* @default 2
			* @advanced
			*/
			this.AT_TARGET = 2;
			/**
			* The event propagation phase BUBBLING_PHASE that indicates that the event is in the bubbling phase.
			* @default 3
			* @advanced
			*/
			this.BUBBLING_PHASE = 3;
			this.manager = manager;
		}
		/** @readonly */
		get layerX() {
			return this.layer.x;
		}
		/** @readonly */
		get layerY() {
			return this.layer.y;
		}
		/** @readonly */
		get pageX() {
			return this.page.x;
		}
		/** @readonly */
		get pageY() {
			return this.page.y;
		}
		/**
		* Fallback for the deprecated `InteractionEvent.data`.
		* @deprecated since 7.0.0
		*/
		get data() {
			return this;
		}
		/**
		* The propagation path for this event. Alias for {@link EventBoundary.propagationPath}.
		* @advanced
		*/
		composedPath() {
			if (this.manager && (!this.path || this.path[this.path.length - 1] !== this.target)) this.path = this.target ? this.manager.propagationPath(this.target) : [];
			return this.path;
		}
		/**
		* Unimplemented method included for implementing the DOM interface `Event`. It will throw an `Error`.
		* @deprecated
		* @ignore
		* @param _type
		* @param _bubbles
		* @param _cancelable
		*/
		initEvent(_type, _bubbles, _cancelable) {
			throw new Error("initEvent() is a legacy DOM API. It is not implemented in the Federated Events API.");
		}
		/**
		* Unimplemented method included for implementing the DOM interface `UIEvent`. It will throw an `Error`.
		* @ignore
		* @deprecated
		* @param _typeArg
		* @param _bubblesArg
		* @param _cancelableArg
		* @param _viewArg
		* @param _detailArg
		*/
		initUIEvent(_typeArg, _bubblesArg, _cancelableArg, _viewArg, _detailArg) {
			throw new Error("initUIEvent() is a legacy DOM API. It is not implemented in the Federated Events API.");
		}
		/**
		* Prevent default behavior of both PixiJS and the user agent.
		* @example
		* ```ts
		* sprite.on('click', (event) => {
		*     // Prevent both browser's default click behavior
		*     // and PixiJS's default handling
		*     event.preventDefault();
		*
		*     // Custom handling
		*     customClickHandler();
		* });
		* ```
		* @remarks
		* - Only works if the native event is cancelable
		* - Does not stop event propagation
		*/
		preventDefault() {
			if (this.nativeEvent instanceof Event && this.nativeEvent.cancelable) this.nativeEvent.preventDefault();
			this.defaultPrevented = true;
		}
		/**
		* Stop this event from propagating to any additional listeners, including those
		* on the current target and any following targets in the propagation path.
		* @example
		* ```ts
		* container.on('pointerdown', (event) => {
		*     // Stop all further event handling
		*     event.stopImmediatePropagation();
		*
		*     // These handlers won't be called:
		*     // - Other pointerdown listeners on this container
		*     // - Any pointerdown listeners on parent containers
		* });
		* ```
		* @remarks
		* - Immediately stops all event propagation
		* - Prevents other listeners on same target from being called
		* - More aggressive than stopPropagation()
		*/
		stopImmediatePropagation() {
			this.propagationImmediatelyStopped = true;
		}
		/**
		* Stop this event from propagating to the next target in the propagation path.
		* The rest of the listeners on the current target will still be notified.
		* @example
		* ```ts
		* child.on('pointermove', (event) => {
		*     // Handle event on child
		*     updateChild();
		*
		*     // Prevent parent handlers from being called
		*     event.stopPropagation();
		* });
		*
		* // This won't be called if child handles the event
		* parent.on('pointermove', (event) => {
		*     updateParent();
		* });
		* ```
		* @remarks
		* - Stops event bubbling to parent containers
		* - Does not prevent other listeners on same target
		* - Less aggressive than stopImmediatePropagation()
		*/
		stopPropagation() {
			this.propagationStopped = true;
		}
	};
}));
// node_modules/.pnpm/ismobilejs@1.1.1/node_modules/ismobilejs/esm/isMobile.js
function createMatch(userAgent) {
	return function(regex) {
		return regex.test(userAgent);
	};
}
function isMobile$1(param) {
	var nav = {
		userAgent: "",
		platform: "",
		maxTouchPoints: 0
	};
	if (!param && typeof navigator !== "undefined") nav = {
		userAgent: navigator.userAgent,
		platform: navigator.platform,
		maxTouchPoints: navigator.maxTouchPoints || 0
	};
	else if (typeof param === "string") nav.userAgent = param;
	else if (param && param.userAgent) nav = {
		userAgent: param.userAgent,
		platform: param.platform,
		maxTouchPoints: param.maxTouchPoints || 0
	};
	var userAgent = nav.userAgent;
	var tmp = userAgent.split("[FBAN");
	if (typeof tmp[1] !== "undefined") userAgent = tmp[0];
	tmp = userAgent.split("Twitter");
	if (typeof tmp[1] !== "undefined") userAgent = tmp[0];
	var match = createMatch(userAgent);
	var result = {
		apple: {
			phone: match(appleIphone) && !match(windowsPhone),
			ipod: match(appleIpod),
			tablet: !match(appleIphone) && (match(appleTablet) || isAppleTabletOnIos13(nav)) && !match(windowsPhone),
			universal: match(appleUniversal),
			device: (match(appleIphone) || match(appleIpod) || match(appleTablet) || match(appleUniversal) || isAppleTabletOnIos13(nav)) && !match(windowsPhone)
		},
		amazon: {
			phone: match(amazonPhone),
			tablet: !match(amazonPhone) && match(amazonTablet),
			device: match(amazonPhone) || match(amazonTablet)
		},
		android: {
			phone: !match(windowsPhone) && match(amazonPhone) || !match(windowsPhone) && match(androidPhone),
			tablet: !match(windowsPhone) && !match(amazonPhone) && !match(androidPhone) && (match(amazonTablet) || match(androidTablet)),
			device: !match(windowsPhone) && (match(amazonPhone) || match(amazonTablet) || match(androidPhone) || match(androidTablet)) || match(/\bokhttp\b/i)
		},
		windows: {
			phone: match(windowsPhone),
			tablet: match(windowsTablet),
			device: match(windowsPhone) || match(windowsTablet)
		},
		other: {
			blackberry: match(otherBlackBerry),
			blackberry10: match(otherBlackBerry10),
			opera: match(otherOpera),
			firefox: match(otherFirefox),
			chrome: match(otherChrome),
			device: match(otherBlackBerry) || match(otherBlackBerry10) || match(otherOpera) || match(otherFirefox) || match(otherChrome)
		},
		any: false,
		phone: false,
		tablet: false
	};
	result.any = result.apple.device || result.android.device || result.windows.device || result.other.device;
	result.phone = result.apple.phone || result.android.phone || result.windows.phone;
	result.tablet = result.apple.tablet || result.android.tablet || result.windows.tablet;
	return result;
}
var appleIphone, appleIpod, appleTablet, appleUniversal, androidPhone, androidTablet, amazonPhone, amazonTablet, windowsPhone, windowsTablet, otherBlackBerry, otherBlackBerry10, otherOpera, otherChrome, otherFirefox, isAppleTabletOnIos13;
var init_isMobile$1 = __esmMin((() => {
	appleIphone = /iPhone/i;
	appleIpod = /iPod/i;
	appleTablet = /iPad/i;
	appleUniversal = /\biOS-universal(?:.+)Mac\b/i;
	androidPhone = /\bAndroid(?:.+)Mobile\b/i;
	androidTablet = /Android/i;
	amazonPhone = /(?:SD4930UR|\bSilk(?:.+)Mobile\b)/i;
	amazonTablet = /Silk/i;
	windowsPhone = /Windows Phone/i;
	windowsTablet = /\bWindows(?:.+)ARM\b/i;
	otherBlackBerry = /BlackBerry/i;
	otherBlackBerry10 = /BB10/i;
	otherOpera = /Opera Mini/i;
	otherChrome = /\b(CriOS|Chrome)(?:.+)Mobile/i;
	otherFirefox = /Mobile(?:.+)Firefox\b/i;
	isAppleTabletOnIos13 = function(navigator) {
		return typeof navigator !== "undefined" && navigator.platform === "MacIntel" && typeof navigator.maxTouchPoints === "number" && navigator.maxTouchPoints > 1 && typeof MSStream === "undefined";
	};
}));
// node_modules/.pnpm/ismobilejs@1.1.1/node_modules/ismobilejs/esm/index.js
var init_esm = __esmMin((() => {
	init_isMobile$1();
	init_isMobile$1();
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/utils/browser/isMobile.mjs
var isMobile;
var init_isMobile = __esmMin((() => {
	init_esm();
	isMobile = (isMobile$1.default ?? isMobile$1)(globalThis.navigator);
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/accessibility/AccessibilitySystem.mjs
var KEY_CODE_TAB, DIV_TOUCH_SIZE, DIV_TOUCH_POS_X, DIV_TOUCH_POS_Y, DIV_TOUCH_ZINDEX, DIV_HOOK_SIZE, DIV_HOOK_POS_X, DIV_HOOK_POS_Y, DIV_HOOK_ZINDEX, _AccessibilitySystem, AccessibilitySystem;
var init_AccessibilitySystem = __esmMin((() => {
	init_CanvasObserver();
	init_FederatedEvent();
	init_Extensions();
	init_isMobile();
	init_removeItems();
	KEY_CODE_TAB = 9;
	DIV_TOUCH_SIZE = 100;
	DIV_TOUCH_POS_X = 0;
	DIV_TOUCH_POS_Y = 0;
	DIV_TOUCH_ZINDEX = 2;
	DIV_HOOK_SIZE = 1;
	DIV_HOOK_POS_X = -1e3;
	DIV_HOOK_POS_Y = -1e3;
	DIV_HOOK_ZINDEX = 2;
	_AccessibilitySystem = class _AccessibilitySystem {
		/**
		* @param {WebGLRenderer|WebGPURenderer} renderer - A reference to the current renderer
		*/
		constructor(renderer, _mobileInfo = isMobile) {
			this._mobileInfo = _mobileInfo;
			/** Whether accessibility divs are visible for debugging */
			this.debug = false;
			/** Whether to activate on tab key press */
			this._activateOnTab = true;
			/** Whether to deactivate accessibility when mouse moves */
			this._deactivateOnMouseMove = true;
			/** Internal variable, see isActive getter. */
			this._isActive = false;
			/** Internal variable, see isMobileAccessibility getter. */
			this._isMobileAccessibility = false;
			/** This is the dom element that will sit over the PixiJS element. This is where the div overlays will go. */
			this._div = null;
			/** A simple pool for storing divs. */
			this._pools = {};
			/** This is a tick used to check if an object is no longer being rendered. */
			this._renderId = 0;
			/** The array of currently active accessible items. */
			this._children = [];
			/** Count to throttle div updates on android devices. */
			this._androidUpdateCount = 0;
			/**  The frequency to update the div elements. */
			this._androidUpdateFrequency = 500;
			this._isRunningTests = false;
			/** Bound function references for proper event listener removal */
			this._boundOnKeyDown = this._onKeyDown.bind(this);
			this._boundOnMouseMove = this._onMouseMove.bind(this);
			this._hookDiv = null;
			if (_mobileInfo.tablet || _mobileInfo.phone) this._createTouchHook();
			this._renderer = renderer;
		}
		/**
		* Value of `true` if accessibility is currently active and accessibility layers are showing.
		* @type {boolean}
		* @readonly
		*/
		get isActive() {
			return this._isActive;
		}
		/**
		* Value of `true` if accessibility is enabled for touch devices.
		* @type {boolean}
		* @readonly
		*/
		get isMobileAccessibility() {
			return this._isMobileAccessibility;
		}
		/**
		* Button element for handling touch hooks.
		* @readonly
		*/
		get hookDiv() {
			return this._hookDiv;
		}
		/**
		* The DOM element that will sit over the PixiJS element. This is where the div overlays will go.
		* @readonly
		*/
		get div() {
			return this._div;
		}
		/**
		* Creates the touch hooks.
		* @private
		*/
		_createTouchHook() {
			const hookDiv = document.createElement("button");
			hookDiv.style.width = `${DIV_HOOK_SIZE}px`;
			hookDiv.style.height = `${DIV_HOOK_SIZE}px`;
			hookDiv.style.position = "absolute";
			hookDiv.style.top = `${DIV_HOOK_POS_X}px`;
			hookDiv.style.left = `${DIV_HOOK_POS_Y}px`;
			hookDiv.style.zIndex = DIV_HOOK_ZINDEX.toString();
			hookDiv.style.backgroundColor = "#FF0000";
			hookDiv.title = "select to enable accessibility for this content";
			hookDiv.addEventListener("focus", () => {
				this._isMobileAccessibility = true;
				this._activate();
				this._destroyTouchHook();
			});
			document.body.appendChild(hookDiv);
			this._hookDiv = hookDiv;
		}
		/**
		* Destroys the touch hooks.
		* @private
		*/
		_destroyTouchHook() {
			if (!this._hookDiv) return;
			document.body.removeChild(this._hookDiv);
			this._hookDiv = null;
		}
		/**
		* Activating will cause the Accessibility layer to be shown.
		* This is called when a user presses the tab key.
		* @private
		*/
		_activate() {
			if (this._isActive) return;
			this._isActive = true;
			if (!this._div) {
				this._div = document.createElement("div");
				this._div.style.position = "absolute";
				this._div.style.top = `${DIV_TOUCH_POS_X}px`;
				this._div.style.left = `${DIV_TOUCH_POS_Y}px`;
				this._div.style.pointerEvents = "none";
				this._div.style.zIndex = DIV_TOUCH_ZINDEX.toString();
				this._canvasObserver = new CanvasObserver({
					domElement: this._div,
					renderer: this._renderer
				});
			}
			if (this._deactivateOnMouseMove) globalThis.document.addEventListener("mousemove", this._boundOnMouseMove, true);
			const canvas = this._renderer.view.canvas;
			if (!canvas.parentNode) {
				const observer = new MutationObserver(() => {
					if (canvas.parentNode) {
						observer.disconnect();
						this._canvasObserver.ensureAttached();
						this._initAccessibilitySetup();
					}
				});
				observer.observe(document.body, {
					childList: true,
					subtree: true
				});
			} else {
				this._canvasObserver.ensureAttached();
				this._initAccessibilitySetup();
			}
		}
		_initAccessibilitySetup() {
			this._renderer.runners.postrender.add(this);
			if (this._renderer.lastObjectRendered) this._updateAccessibleObjects(this._renderer.lastObjectRendered);
		}
		/**
		* Deactivates the accessibility system. Removes listeners and accessibility elements.
		* @private
		*/
		_deactivate() {
			if (!this._isActive || this._isMobileAccessibility) return;
			this._isActive = false;
			globalThis.document.removeEventListener("mousemove", this._boundOnMouseMove, true);
			this._renderer.runners.postrender.remove(this);
			for (const child of this._children) {
				if (child._accessibleDiv?.parentNode) {
					child._accessibleDiv.parentNode.removeChild(child._accessibleDiv);
					child._accessibleDiv = null;
				}
				child._accessibleActive = false;
			}
			for (const accessibleType in this._pools) {
				this._pools[accessibleType].forEach((div) => {
					if (div.parentNode) div.parentNode.removeChild(div);
				});
				delete this._pools[accessibleType];
			}
			if (this._div?.parentNode) this._div.parentNode.removeChild(this._div);
			this._pools = {};
			this._children = [];
		}
		/**
		* This recursive function will run through the scene graph and add any new accessible objects to the DOM layer.
		* @private
		* @param {Container} container - The Container to check.
		*/
		_updateAccessibleObjects(container) {
			if (!container.visible || !container.accessibleChildren) return;
			if (container.accessible) {
				if (!container._accessibleActive) this._addChild(container);
				container._renderId = this._renderId;
			}
			const children = container.children;
			if (children) for (let i = 0; i < children.length; i++) this._updateAccessibleObjects(children[i]);
		}
		/**
		* Runner init called, view is available at this point.
		* @ignore
		*/
		init(options) {
			const mergedOptions = { accessibilityOptions: {
				..._AccessibilitySystem.defaultOptions,
				...options?.accessibilityOptions || {}
			} };
			this.debug = mergedOptions.accessibilityOptions.debug;
			this._activateOnTab = mergedOptions.accessibilityOptions.activateOnTab;
			this._deactivateOnMouseMove = mergedOptions.accessibilityOptions.deactivateOnMouseMove;
			if (this._activateOnTab) globalThis.addEventListener("keydown", this._boundOnKeyDown, false);
			if (mergedOptions.accessibilityOptions.enabledByDefault) this._activate();
			this._renderer.runners.postrender.remove(this);
		}
		/**
		* Updates the accessibility layer during rendering.
		* - Removes divs for containers no longer in the scene
		* - Updates the position and dimensions of the root div
		* - Updates positions of active accessibility divs
		* Only fires while the accessibility system is active.
		* @ignore
		*/
		postrender() {
			const now = performance.now();
			if (this._mobileInfo.android.device && now < this._androidUpdateCount) return;
			this._androidUpdateCount = now + this._androidUpdateFrequency;
			if ((!this._renderer.renderingToScreen || !this._renderer.view.canvas) && !this._isRunningTests) return;
			const activeIds = /* @__PURE__ */ new Set();
			if (this._renderer.lastObjectRendered) {
				this._updateAccessibleObjects(this._renderer.lastObjectRendered);
				for (const child of this._children) if (child._renderId === this._renderId) activeIds.add(this._children.indexOf(child));
			}
			for (let i = this._children.length - 1; i >= 0; i--) {
				const child = this._children[i];
				if (!activeIds.has(i)) {
					if (child._accessibleDiv && child._accessibleDiv.parentNode) {
						child._accessibleDiv.parentNode.removeChild(child._accessibleDiv);
						this._getPool(child.accessibleType).push(child._accessibleDiv);
						child._accessibleDiv = null;
					}
					child._accessibleActive = false;
					removeItems(this._children, i, 1);
				}
			}
			if (this._renderer.renderingToScreen) this._canvasObserver.ensureAttached();
			for (let i = 0; i < this._children.length; i++) {
				const child = this._children[i];
				if (!child._accessibleActive || !child._accessibleDiv) continue;
				const div = child._accessibleDiv;
				const hitArea = child.hitArea || child.getBounds().rectangle;
				if (child.hitArea) {
					const wt = child.worldTransform;
					div.style.left = `${wt.tx + hitArea.x * wt.a}px`;
					div.style.top = `${wt.ty + hitArea.y * wt.d}px`;
					div.style.width = `${hitArea.width * wt.a}px`;
					div.style.height = `${hitArea.height * wt.d}px`;
				} else {
					this._capHitArea(hitArea);
					div.style.left = `${hitArea.x}px`;
					div.style.top = `${hitArea.y}px`;
					div.style.width = `${hitArea.width}px`;
					div.style.height = `${hitArea.height}px`;
				}
			}
			this._renderId++;
		}
		/**
		* private function that will visually add the information to the
		* accessibility div
		* @param {HTMLElement} div -
		*/
		_updateDebugHTML(div) {
			div.innerHTML = `type: ${div.type}</br> title : ${div.title}</br> tabIndex: ${div.tabIndex}`;
		}
		/**
		* Adjust the hit area based on the bounds of a display object
		* @param {Rectangle} hitArea - Bounds of the child
		*/
		_capHitArea(hitArea) {
			if (hitArea.x < 0) {
				hitArea.width += hitArea.x;
				hitArea.x = 0;
			}
			if (hitArea.y < 0) {
				hitArea.height += hitArea.y;
				hitArea.y = 0;
			}
			const { width: viewWidth, height: viewHeight } = this._renderer;
			if (hitArea.x + hitArea.width > viewWidth) hitArea.width = viewWidth - hitArea.x;
			if (hitArea.y + hitArea.height > viewHeight) hitArea.height = viewHeight - hitArea.y;
		}
		/**
		* Creates or reuses a div element for a Container and adds it to the accessibility layer.
		* Sets up ARIA attributes, event listeners, and positioning based on the container's properties.
		* @private
		* @param {Container} container - The child to make accessible.
		*/
		_addChild(container) {
			let div = this._getPool(container.accessibleType).pop();
			if (div) {
				div.innerHTML = "";
				div.removeAttribute("title");
				div.removeAttribute("aria-label");
				div.tabIndex = 0;
			} else {
				if (container.accessibleType === "button") {
					div = document.createElement("button");
					if (!this.debug) div.style.color = "transparent";
				} else {
					div = document.createElement(container.accessibleType);
					div.style.cssText = `
                        color: transparent;
                        pointer-events: none;
                        padding: 0;
                        margin: 0;
                        border: 0;
                        outline: 0;
                        background: transparent;
                        box-sizing: border-box;
                        user-select: none;
                        -webkit-user-select: none;
                        -moz-user-select: none;
                        -ms-user-select: none;
                    `;
				}
				div.style.width = `${DIV_TOUCH_SIZE}px`;
				div.style.height = `${DIV_TOUCH_SIZE}px`;
				div.style.backgroundColor = this.debug ? "rgba(255,255,255,0.5)" : "transparent";
				div.style.position = "absolute";
				div.style.zIndex = DIV_TOUCH_ZINDEX.toString();
				div.style.borderStyle = "none";
				if (navigator.userAgent.toLowerCase().includes("chrome")) div.setAttribute("aria-live", "off");
				else div.setAttribute("aria-live", "polite");
				if (navigator.userAgent.match(/rv:.*Gecko\//)) div.setAttribute("aria-relevant", "additions");
				else div.setAttribute("aria-relevant", "text");
				div.addEventListener("click", this._onClick.bind(this));
				div.addEventListener("focus", this._onFocus.bind(this));
				div.addEventListener("focusout", this._onFocusOut.bind(this));
			}
			div.style.pointerEvents = container.accessiblePointerEvents;
			div.type = container.accessibleType;
			if (container.accessibleText) div.innerText = container.accessibleText;
			if (container.accessibleTitle && container.accessibleTitle !== null) div.title = container.accessibleTitle;
			else if (!container.accessibleHint || container.accessibleHint === null) div.title = `container ${container.tabIndex}`;
			if (container.accessibleHint && container.accessibleHint !== null) div.setAttribute("aria-label", container.accessibleHint);
			if (container.interactive) div.tabIndex = container.tabIndex;
			else div.tabIndex = 0;
			if (this.debug) this._updateDebugHTML(div);
			container._accessibleActive = true;
			container._accessibleDiv = div;
			div.container = container;
			this._children.push(container);
			this._div.appendChild(container._accessibleDiv);
		}
		/**
		* Dispatch events with the EventSystem.
		* @param e
		* @param type
		* @private
		*/
		_dispatchEvent(e, type) {
			const { container: target } = e.target;
			const boundary = this._renderer.events.rootBoundary;
			const event = Object.assign(new FederatedEvent(boundary), { target });
			boundary.rootTarget = this._renderer.lastObjectRendered;
			type.forEach((type2) => boundary.dispatchEvent(event, type2));
		}
		/**
		* Maps the div button press to pixi's EventSystem (click)
		* @private
		* @param {MouseEvent} e - The click event.
		*/
		_onClick(e) {
			this._dispatchEvent(e, [
				"click",
				"pointertap",
				"tap"
			]);
		}
		/**
		* Maps the div focus events to pixi's EventSystem (mouseover)
		* @private
		* @param {FocusEvent} e - The focus event.
		*/
		_onFocus(e) {
			if (!e.target.getAttribute("aria-live")) e.target.setAttribute("aria-live", "assertive");
			this._dispatchEvent(e, ["mouseover"]);
		}
		/**
		* Maps the div focus events to pixi's EventSystem (mouseout)
		* @private
		* @param {FocusEvent} e - The focusout event.
		*/
		_onFocusOut(e) {
			if (!e.target.getAttribute("aria-live")) e.target.setAttribute("aria-live", "polite");
			this._dispatchEvent(e, ["mouseout"]);
		}
		/**
		* Is called when a key is pressed
		* @private
		* @param {KeyboardEvent} e - The keydown event.
		*/
		_onKeyDown(e) {
			if (e.keyCode !== KEY_CODE_TAB || !this._activateOnTab) return;
			this._activate();
		}
		/**
		* Is called when the mouse moves across the renderer element
		* @private
		* @param {MouseEvent} e - The mouse event.
		*/
		_onMouseMove(e) {
			if (e.movementX === 0 && e.movementY === 0) return;
			this._deactivate();
		}
		/**
		* Destroys the accessibility system. Removes all elements and listeners.
		* > [!IMPORTANT] This is typically called automatically when the {@link Application} is destroyed.
		* > A typically user should not need to call this method directly.
		*/
		destroy() {
			this._deactivate();
			this._destroyTouchHook();
			this._canvasObserver?.destroy();
			this._canvasObserver = null;
			this._div = null;
			this._pools = null;
			this._children = null;
			this._renderer = null;
			this._hookDiv = null;
			globalThis.removeEventListener("keydown", this._boundOnKeyDown);
			this._boundOnKeyDown = null;
			globalThis.document.removeEventListener("mousemove", this._boundOnMouseMove, true);
			this._boundOnMouseMove = null;
		}
		/**
		* Enables or disables the accessibility system.
		* @param enabled - Whether to enable or disable accessibility.
		* @example
		* ```js
		* app.renderer.accessibility.setAccessibilityEnabled(true); // Enable accessibility
		* app.renderer.accessibility.setAccessibilityEnabled(false); // Disable accessibility
		* ```
		*/
		setAccessibilityEnabled(enabled) {
			if (enabled) this._activate();
			else this._deactivate();
		}
		_getPool(accessibleType) {
			if (!this._pools[accessibleType]) this._pools[accessibleType] = [];
			return this._pools[accessibleType];
		}
	};
	/** @ignore */
	_AccessibilitySystem.extension = {
		type: [ExtensionType.WebGLSystem, ExtensionType.WebGPUSystem],
		name: "accessibility"
	};
	/**
	* The default options used by the system.
	* You can set these before initializing the {@link Application} to change the default behavior.
	* @example
	* ```js
	* import { AccessibilitySystem } from 'pixi.js';
	*
	* AccessibilitySystem.defaultOptions.enabledByDefault = true;
	*
	* const app = new Application()
	* app.init()
	* ```
	*/
	_AccessibilitySystem.defaultOptions = {
		/**
		* Whether to enable accessibility features on initialization
		* @default false
		*/
		enabledByDefault: false,
		/**
		* Whether to visually show the accessibility divs for debugging
		* @default false
		*/
		debug: false,
		/**
		* Whether to activate accessibility when tab key is pressed
		* @default true
		*/
		activateOnTab: true,
		/**
		* Whether to deactivate accessibility when mouse moves
		* @default true
		*/
		deactivateOnMouseMove: true
	};
	AccessibilitySystem = _AccessibilitySystem;
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/accessibility/accessibilityTarget.mjs
var accessibilityTarget;
var init_accessibilityTarget = __esmMin((() => {
	accessibilityTarget = {
		accessible: false,
		accessibleTitle: null,
		accessibleHint: null,
		tabIndex: 0,
		accessibleType: "button",
		accessibleText: null,
		accessiblePointerEvents: "auto",
		accessibleChildren: true,
		_accessibleActive: false,
		_accessibleDiv: null,
		_renderId: -1
	};
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/accessibility/init.mjs
var init_init$5 = __esmMin((() => {
	init_Extensions();
	init_Container();
	init_AccessibilitySystem();
	init_accessibilityTarget();
	extensions.add(AccessibilitySystem);
	extensions.mixin(Container, accessibilityTarget);
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/dom/DOMPipe.mjs
var DOMPipe;
var init_DOMPipe = __esmMin((() => {
	init_Extensions();
	init_CanvasObserver();
	DOMPipe = class {
		/**
		* Constructor for the DOMPipe class.
		* @param renderer - The renderer instance that this DOMPipe will be associated with.
		*/
		constructor(renderer) {
			/** Array to keep track of attached DOM elements */
			this._attachedDomElements = [];
			this._renderer = renderer;
			this._renderer.runners.postrender.add(this);
			this._renderer.runners.init.add(this);
			this._domElement = document.createElement("div");
			this._domElement.style.position = "absolute";
			this._domElement.style.top = "0";
			this._domElement.style.left = "0";
			this._domElement.style.pointerEvents = "none";
			this._domElement.style.zIndex = "1000";
		}
		/** Initializes the DOMPipe, setting up the main DOM element and adding it to the document body. */
		init() {
			this._canvasObserver = new CanvasObserver({
				domElement: this._domElement,
				renderer: this._renderer
			});
		}
		/**
		* Adds a renderable DOM container to the list of attached elements.
		* @param domContainer - The DOM container to be added.
		* @param _instructionSet - The instruction set (unused).
		*/
		addRenderable(domContainer, _instructionSet) {
			if (!this._attachedDomElements.includes(domContainer)) this._attachedDomElements.push(domContainer);
		}
		/**
		* Updates a renderable DOM container.
		* @param _domContainer - The DOM container to be updated (unused).
		*/
		updateRenderable(_domContainer) {}
		/**
		* Validates a renderable DOM container.
		* @param _domContainer - The DOM container to be validated (unused).
		* @returns Always returns true as validation is not required.
		*/
		validateRenderable(_domContainer) {
			return true;
		}
		/** Handles the post-rendering process, ensuring DOM elements are correctly positioned and visible. */
		postrender() {
			const attachedDomElements = this._attachedDomElements;
			if (attachedDomElements.length === 0) {
				this._domElement.remove();
				return;
			}
			this._canvasObserver.ensureAttached();
			for (let i = 0; i < attachedDomElements.length; i++) {
				const domContainer = attachedDomElements[i];
				const element = domContainer.element;
				if (!domContainer.parent || domContainer.globalDisplayStatus < 7) {
					element?.remove();
					attachedDomElements.splice(i, 1);
					i--;
				} else {
					if (!this._domElement.contains(element)) {
						element.style.position = "absolute";
						element.style.pointerEvents = "auto";
						this._domElement.appendChild(element);
					}
					const wt = domContainer.worldTransform;
					const anchor = domContainer._anchor;
					const ax = domContainer.width * anchor.x;
					const ay = domContainer.height * anchor.y;
					element.style.transformOrigin = `${ax}px ${ay}px`;
					element.style.transform = `matrix(${wt.a}, ${wt.b}, ${wt.c}, ${wt.d}, ${wt.tx - ax}, ${wt.ty - ay})`;
					element.style.opacity = domContainer.groupAlpha.toString();
				}
			}
		}
		/** Destroys the DOMPipe, removing all attached DOM elements and cleaning up resources. */
		destroy() {
			this._renderer.runners.postrender.remove(this);
			for (let i = 0; i < this._attachedDomElements.length; i++) this._attachedDomElements[i].element?.remove();
			this._attachedDomElements.length = 0;
			this._domElement.remove();
			this._canvasObserver.destroy();
			this._renderer = null;
		}
	};
	/**
	* Static property defining the extension type and name for the DOMPipe.
	* This is used to register the DOMPipe with different rendering pipelines.
	*/
	DOMPipe.extension = {
		type: [
			ExtensionType.WebGLPipes,
			ExtensionType.WebGPUPipes,
			ExtensionType.CanvasPipes
		],
		name: "dom"
	};
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/scene/view/ViewContainer.mjs
var ViewContainer;
var init_ViewContainer = __esmMin((() => {
	init_Bounds();
	init_Container();
	ViewContainer = class extends Container {
		constructor(options) {
			super(options);
			/** @internal */
			this.canBundle = true;
			/** @internal */
			this.allowChildren = false;
			/** @internal */
			this._roundPixels = 0;
			/** @internal */
			this._lastUsed = -1;
			/** @internal */
			this._gpuData = /* @__PURE__ */ Object.create(null);
			/** If set to true, the resource will be garbage collected automatically when it is not used. */
			this.autoGarbageCollect = true;
			/** @internal */
			this._gcLastUsed = -1;
			this._bounds = new Bounds(0, 1, 0, 0);
			this._boundsDirty = true;
			this.autoGarbageCollect = options.autoGarbageCollect ?? true;
		}
		/**
		* The local bounds of the view in its own coordinate space.
		* Bounds are automatically updated when the view's content changes.
		* @example
		* ```ts
		* // Get bounds dimensions
		* const bounds = view.bounds;
		* console.log(`Width: ${bounds.maxX - bounds.minX}`);
		* console.log(`Height: ${bounds.maxY - bounds.minY}`);
		* ```
		* @returns The rectangular bounds of the view
		* @see {@link Bounds} For bounds operations
		*/
		get bounds() {
			if (!this._boundsDirty) return this._bounds;
			this.updateBounds();
			this._boundsDirty = false;
			return this._bounds;
		}
		/**
		* Whether or not to round the x/y position of the sprite.
		* @example
		* ```ts
		* // Enable pixel rounding for crisp rendering
		* view.roundPixels = true;
		* ```
		* @default false
		*/
		get roundPixels() {
			return !!this._roundPixels;
		}
		set roundPixels(value) {
			this._roundPixels = value ? 1 : 0;
		}
		/**
		* Checks if the object contains the given point in local coordinates.
		* Uses the view's bounds for hit testing.
		* @example
		* ```ts
		* // Basic point check
		* const localPoint = { x: 50, y: 25 };
		* const contains = view.containsPoint(localPoint);
		* console.log('Point is inside:', contains);
		* ```
		* @param point - The point to check in local coordinates
		* @returns True if the point is within the view's bounds
		* @see {@link ViewContainer#bounds} For the bounds used in hit testing
		* @see {@link Container#toLocal} For converting global coordinates to local
		*/
		containsPoint(point) {
			const bounds = this.bounds;
			const { x, y } = point;
			return x >= bounds.minX && x <= bounds.maxX && y >= bounds.minY && y <= bounds.maxY;
		}
		/** @private */
		onViewUpdate() {
			this._didViewChangeTick++;
			this._boundsDirty = true;
			if (this.didViewUpdate) return;
			this.didViewUpdate = true;
			const renderGroup = this.renderGroup || this.parentRenderGroup;
			if (renderGroup) renderGroup.onChildViewUpdate(this);
		}
		/** Unloads the GPU data from the view. */
		unload() {
			this.emit("unload", this);
			for (const key in this._gpuData) this._gpuData[key]?.destroy();
			this._gpuData = /* @__PURE__ */ Object.create(null);
			this.onViewUpdate();
		}
		destroy(options) {
			this.unload();
			super.destroy(options);
			this._bounds = null;
		}
		/**
		* Collects renderables for the view container.
		* @param instructionSet - The instruction set to collect renderables for.
		* @param renderer - The renderer to collect renderables for.
		* @param currentLayer - The current render layer.
		* @internal
		*/
		collectRenderablesSimple(instructionSet, renderer, currentLayer) {
			const { renderPipes } = renderer;
			renderPipes.blendMode.pushBlendMode(this, this.groupBlendMode, instructionSet);
			const pipe = renderPipes[this.renderPipeId];
			if (pipe?.addRenderable) pipe.addRenderable(this, instructionSet);
			this.didViewUpdate = false;
			const children = this.children;
			const length = children.length;
			for (let i = 0; i < length; i++) children[i].collectRenderables(instructionSet, renderer, currentLayer);
			renderPipes.blendMode.popBlendMode(instructionSet);
		}
	};
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/dom/init.mjs
var init_init$4 = __esmMin((() => {
	init_Extensions();
	init_DOMPipe();
	init_CanvasObserver();
	init_Point();
	init_ViewContainer();
	extensions.add(DOMPipe);
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/events/EventTicker.mjs
var EventsTickerClass, EventsTicker;
var init_EventTicker = __esmMin((() => {
	init_const$2();
	init_Ticker();
	EventsTickerClass = class {
		constructor() {
			/** The frequency that fake events will be fired. */
			this.interactionFrequency = 10;
			this._deltaTime = 0;
			this._didMove = false;
			this._tickerAdded = false;
			this._pauseUpdate = true;
		}
		/**
		* Initializes the event ticker.
		* @param events - The event system.
		*/
		init(events) {
			this.removeTickerListener();
			this.events = events;
			this.interactionFrequency = 10;
			this._deltaTime = 0;
			this._didMove = false;
			this._tickerAdded = false;
			this._pauseUpdate = true;
		}
		/** Whether to pause the update checks or not. */
		get pauseUpdate() {
			return this._pauseUpdate;
		}
		set pauseUpdate(paused) {
			this._pauseUpdate = paused;
		}
		/** Adds the ticker listener. */
		addTickerListener() {
			if (this._tickerAdded || !this.domElement) return;
			Ticker.system.add(this._tickerUpdate, this, UPDATE_PRIORITY.INTERACTION);
			this._tickerAdded = true;
		}
		/** Removes the ticker listener. */
		removeTickerListener() {
			if (!this._tickerAdded) return;
			Ticker.system.remove(this._tickerUpdate, this);
			this._tickerAdded = false;
		}
		/** Sets flag to not fire extra events when the user has already moved there mouse */
		pointerMoved() {
			this._didMove = true;
		}
		/** Updates the state of interactive objects. */
		_update() {
			if (!this.domElement || this._pauseUpdate) return;
			if (this._didMove) {
				this._didMove = false;
				return;
			}
			const rootPointerEvent = this.events["_rootPointerEvent"];
			if (this.events.supportsTouchEvents && rootPointerEvent.pointerType === "touch") return;
			globalThis.document.dispatchEvent(this.events.supportsPointerEvents ? new PointerEvent("pointermove", {
				clientX: rootPointerEvent.clientX,
				clientY: rootPointerEvent.clientY,
				pointerType: rootPointerEvent.pointerType,
				pointerId: rootPointerEvent.pointerId
			}) : new MouseEvent("mousemove", {
				clientX: rootPointerEvent.clientX,
				clientY: rootPointerEvent.clientY
			}));
		}
		/**
		* Updates the state of interactive objects if at least {@link interactionFrequency}
		* milliseconds have passed since the last invocation.
		*
		* Invoked by a throttled ticker update from {@link Ticker.system}.
		* @param ticker - The throttled ticker.
		*/
		_tickerUpdate(ticker) {
			this._deltaTime += ticker.deltaTime;
			if (this._deltaTime < this.interactionFrequency) return;
			this._deltaTime = 0;
			this._update();
		}
		/** Destroys the event ticker. */
		destroy() {
			this.removeTickerListener();
			this.events = null;
			this.domElement = null;
			this._deltaTime = 0;
			this._didMove = false;
			this._tickerAdded = false;
			this._pauseUpdate = true;
		}
	};
	EventsTicker = new EventsTickerClass();
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/events/FederatedMouseEvent.mjs
var FederatedMouseEvent;
var init_FederatedMouseEvent = __esmMin((() => {
	init_Point();
	init_FederatedEvent();
	FederatedMouseEvent = class extends FederatedEvent {
		constructor() {
			super(...arguments);
			/** The coordinates of the mouse event relative to the canvas. */
			this.client = new Point();
			/** The movement in this pointer relative to the last `mousemove` event. */
			this.movement = new Point();
			/** The offset of the pointer coordinates w.r.t. target Container in world space. This is not supported at the moment. */
			this.offset = new Point();
			/** The pointer coordinates in world space. */
			this.global = new Point();
			/**
			* The pointer coordinates in the renderer's {@link AbstractRenderer.screen screen}. This has slightly
			* different semantics than native PointerEvent screenX/screenY.
			*/
			this.screen = new Point();
		}
		/** @readonly */
		get clientX() {
			return this.client.x;
		}
		/** @readonly */
		get clientY() {
			return this.client.y;
		}
		/**
		* Alias for {@link FederatedMouseEvent.clientX this.clientX}.
		* @readonly
		*/
		get x() {
			return this.clientX;
		}
		/**
		* Alias for {@link FederatedMouseEvent.clientY this.clientY}.
		* @readonly
		*/
		get y() {
			return this.clientY;
		}
		/** @readonly */
		get movementX() {
			return this.movement.x;
		}
		/** @readonly */
		get movementY() {
			return this.movement.y;
		}
		/** @readonly */
		get offsetX() {
			return this.offset.x;
		}
		/** @readonly */
		get offsetY() {
			return this.offset.y;
		}
		/** @readonly */
		get globalX() {
			return this.global.x;
		}
		/** @readonly */
		get globalY() {
			return this.global.y;
		}
		/**
		* The pointer coordinates in the renderer's screen. Alias for `screen.x`.
		* @readonly
		*/
		get screenX() {
			return this.screen.x;
		}
		/**
		* The pointer coordinates in the renderer's screen. Alias for `screen.y`.
		* @readonly
		*/
		get screenY() {
			return this.screen.y;
		}
		/**
		* Converts global coordinates into container-local coordinates.
		*
		* This method transforms coordinates from world space to a container's local space,
		* useful for precise positioning and hit testing.
		* @param container - The Container to get local coordinates for
		* @param point - Optional Point object to store the result. If not provided, a new Point will be created
		* @param globalPos - Optional custom global coordinates. If not provided, the event's global position is used
		* @returns The local coordinates as a Point object
		* @example
		* ```ts
		* // Basic usage - get local coordinates relative to a container
		* sprite.on('pointermove', (event: FederatedMouseEvent) => {
		*     // Get position relative to the sprite
		*     const localPos = event.getLocalPosition(sprite);
		*     console.log('Local position:', localPos.x, localPos.y);
		* });
		* // Using custom global coordinates
		* const customGlobal = new Point(100, 100);
		* sprite.on('pointermove', (event: FederatedMouseEvent) => {
		*     // Transform custom coordinates
		*     const localPos = event.getLocalPosition(sprite, undefined, customGlobal);
		*     console.log('Custom local position:', localPos.x, localPos.y);
		* });
		* ```
		* @see {@link Container.worldTransform} For the transformation matrix
		* @see {@link Point} For the point class used to store coordinates
		*/
		getLocalPosition(container, point, globalPos) {
			return container.worldTransform.applyInverse(globalPos || this.global, point);
		}
		/**
		* Whether the modifier key was pressed when this event natively occurred.
		* @param key - The modifier key.
		*/
		getModifierState(key) {
			return "getModifierState" in this.nativeEvent && this.nativeEvent.getModifierState(key);
		}
		/**
		* Not supported.
		* @param _typeArg
		* @param _canBubbleArg
		* @param _cancelableArg
		* @param _viewArg
		* @param _detailArg
		* @param _screenXArg
		* @param _screenYArg
		* @param _clientXArg
		* @param _clientYArg
		* @param _ctrlKeyArg
		* @param _altKeyArg
		* @param _shiftKeyArg
		* @param _metaKeyArg
		* @param _buttonArg
		* @param _relatedTargetArg
		* @deprecated since 7.0.0
		* @ignore
		*/
		initMouseEvent(_typeArg, _canBubbleArg, _cancelableArg, _viewArg, _detailArg, _screenXArg, _screenYArg, _clientXArg, _clientYArg, _ctrlKeyArg, _altKeyArg, _shiftKeyArg, _metaKeyArg, _buttonArg, _relatedTargetArg) {
			throw new Error("Method not implemented.");
		}
	};
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/events/FederatedPointerEvent.mjs
var FederatedPointerEvent;
var init_FederatedPointerEvent = __esmMin((() => {
	init_FederatedMouseEvent();
	FederatedPointerEvent = class extends FederatedMouseEvent {
		constructor() {
			super(...arguments);
			/**
			* The width of the pointer's contact along the x-axis, measured in CSS pixels.
			* radiusX of TouchEvents will be represented by this value.
			* @see https://developer.mozilla.org/en-US/docs/Web/API/PointerEvent/width
			*/
			this.width = 0;
			/**
			* The height of the pointer's contact along the y-axis, measured in CSS pixels.
			* radiusY of TouchEvents will be represented by this value.
			* @see https://developer.mozilla.org/en-US/docs/Web/API/PointerEvent/height
			*/
			this.height = 0;
			/**
			* Indicates whether or not the pointer device that created the event is the primary pointer.
			* @see https://developer.mozilla.org/en-US/docs/Web/API/PointerEvent/isPrimary
			*/
			this.isPrimary = false;
			/**
			* A unique identifier for the pointing device generating the event, that persists across events.
			* @see https://developer.mozilla.org/en-US/docs/Web/API/PointerEvent/persistentDeviceId
			*/
			this.persistentDeviceId = 0;
		}
		/**
		* Only included for completeness for now
		* @ignore
		*/
		getCoalescedEvents() {
			if (this.type === "pointermove" || this.type === "mousemove" || this.type === "touchmove") return [this];
			return [];
		}
		/**
		* Only included for completeness for now
		* @ignore
		*/
		getPredictedEvents() {
			throw new Error("getPredictedEvents is not supported!");
		}
	};
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/events/FederatedWheelEvent.mjs
var FederatedWheelEvent;
var init_FederatedWheelEvent = __esmMin((() => {
	init_FederatedMouseEvent();
	FederatedWheelEvent = class extends FederatedMouseEvent {
		constructor() {
			super(...arguments);
			/**
			* Units specified in pixels.
			* @ignore
			*/
			this.DOM_DELTA_PIXEL = 0;
			/**
			* Units specified in lines.
			* @ignore
			*/
			this.DOM_DELTA_LINE = 1;
			/**
			* Units specified in pages.
			* @ignore
			*/
			this.DOM_DELTA_PAGE = 2;
		}
	};
	/**
	* Units specified in pixels.
	* @ignore
	*/
	FederatedWheelEvent.DOM_DELTA_PIXEL = 0;
	/**
	* Units specified in lines.
	* @ignore
	*/
	FederatedWheelEvent.DOM_DELTA_LINE = 1;
	/**
	* Units specified in pages.
	* @ignore
	*/
	FederatedWheelEvent.DOM_DELTA_PAGE = 2;
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/events/EventBoundary.mjs
var PROPAGATION_LIMIT, tempHitLocation, tempLocalMapping, EventBoundary;
var init_EventBoundary = __esmMin((() => {
	init_eventemitter3();
	init_Point();
	init_warn();
	init_EventTicker();
	init_FederatedMouseEvent();
	init_FederatedPointerEvent();
	init_FederatedWheelEvent();
	PROPAGATION_LIMIT = 2048;
	tempHitLocation = new Point();
	tempLocalMapping = new Point();
	EventBoundary = class {
		/**
		* @param rootTarget - The holder of the event boundary.
		*/
		constructor(rootTarget) {
			/**
			* Emits events after they were dispatched into the scene graph.
			*
			* This can be used for global events listening, regardless of the scene graph being used. It should
			* not be used by interactive libraries for normal use.
			*
			* Special events that do not bubble all the way to the root target are not emitted from here,
			* e.g. pointerenter, pointerleave, click.
			*/
			this.dispatch = new eventemitter3_default();
			/**
			* This flag would emit `pointermove`, `touchmove`, and `mousemove` events on all Containers.
			*
			* The `moveOnAll` semantics mirror those of earlier versions of PixiJS. This was disabled in favor of
			* the Pointer Event API's approach.
			*/
			this.moveOnAll = false;
			/** Enables the global move events. `globalpointermove`, `globaltouchmove`, and `globalmousemove` */
			this.enableGlobalMoveEvents = true;
			/**
			* State object for mapping methods.
			* @see EventBoundary#trackingData
			*/
			this.mappingState = { trackingData: {} };
			/**
			* The event pool maps event constructors to an free pool of instances of those specific events.
			* @see EventBoundary#allocateEvent
			* @see EventBoundary#freeEvent
			*/
			this.eventPool = /* @__PURE__ */ new Map();
			/** Every interactive element gathered from the scene. Only used in `pointermove` */
			this._allInteractiveElements = [];
			/** Every element that passed the hit test. Only used in `pointermove` */
			this._hitElements = [];
			/** Whether or not to collect all the interactive elements from the scene. Enabled in `pointermove` */
			this._isPointerMoveEvent = false;
			this.rootTarget = rootTarget;
			this.hitPruneFn = this.hitPruneFn.bind(this);
			this.hitTestFn = this.hitTestFn.bind(this);
			this.mapPointerDown = this.mapPointerDown.bind(this);
			this.mapPointerMove = this.mapPointerMove.bind(this);
			this.mapPointerOut = this.mapPointerOut.bind(this);
			this.mapPointerOver = this.mapPointerOver.bind(this);
			this.mapPointerUp = this.mapPointerUp.bind(this);
			this.mapPointerUpOutside = this.mapPointerUpOutside.bind(this);
			this.mapWheel = this.mapWheel.bind(this);
			this.mapContextMenu = this.mapContextMenu.bind(this);
			this.mappingTable = {};
			this.addEventMapping("pointerdown", this.mapPointerDown);
			this.addEventMapping("pointermove", this.mapPointerMove);
			this.addEventMapping("pointerout", this.mapPointerOut);
			this.addEventMapping("pointerleave", this.mapPointerOut);
			this.addEventMapping("pointerover", this.mapPointerOver);
			this.addEventMapping("pointerup", this.mapPointerUp);
			this.addEventMapping("pointerupoutside", this.mapPointerUpOutside);
			this.addEventMapping("wheel", this.mapWheel);
			this.addEventMapping("contextmenu", this.mapContextMenu);
		}
		/**
		* Adds an event mapping for the event `type` handled by `fn`.
		*
		* Event mappings can be used to implement additional or custom events. They take an event
		* coming from the upstream scene (or directly from the {@link EventSystem}) and dispatch new downstream events
		* generally trickling down and bubbling up to {@link EventBoundary.rootTarget this.rootTarget}.
		*
		* To modify the semantics of existing events, the built-in mapping methods of EventBoundary should be overridden
		* instead.
		* @param type - The type of upstream event to map.
		* @param fn - The mapping method. The context of this function must be bound manually, if desired.
		*/
		addEventMapping(type, fn) {
			if (!this.mappingTable[type]) this.mappingTable[type] = [];
			this.mappingTable[type].push({
				fn,
				priority: 0
			});
			this.mappingTable[type].sort((a, b) => a.priority - b.priority);
		}
		/**
		* Dispatches the given event
		* @param e - The event to dispatch.
		* @param type - The type of event to dispatch. Defaults to `e.type`.
		*/
		dispatchEvent(e, type) {
			e.propagationStopped = false;
			e.propagationImmediatelyStopped = false;
			this.propagate(e, type);
			this.dispatch.emit(type || e.type, e);
		}
		/**
		* Maps the given upstream event through the event boundary and propagates it downstream.
		* @param e - The event to map.
		*/
		mapEvent(e) {
			if (!this.rootTarget) return;
			const mappers = this.mappingTable[e.type];
			if (mappers) for (let i = 0, j = mappers.length; i < j; i++) mappers[i].fn(e);
			else warn(`[EventBoundary]: Event mapping not defined for ${e.type}`);
		}
		/**
		* Finds the Container that is the target of a event at the given coordinates.
		*
		* The passed (x,y) coordinates are in the world space above this event boundary.
		* @param x - The x coordinate of the event.
		* @param y - The y coordinate of the event.
		*/
		hitTest(x, y) {
			EventsTicker.pauseUpdate = true;
			const fn = this._isPointerMoveEvent && this.enableGlobalMoveEvents ? "hitTestMoveRecursive" : "hitTestRecursive";
			const invertedPath = this[fn](this.rootTarget, this.rootTarget.eventMode, tempHitLocation.set(x, y), this.hitTestFn, this.hitPruneFn);
			return invertedPath && invertedPath[0];
		}
		/**
		* Propagate the passed event from from {@link EventBoundary.rootTarget this.rootTarget} to its
		* target `e.target`.
		* @param e - The event to propagate.
		* @param type - The type of event to propagate. Defaults to `e.type`.
		*/
		propagate(e, type) {
			if (!e.target) return;
			const composedPath = e.composedPath();
			e.eventPhase = e.CAPTURING_PHASE;
			for (let i = 0, j = composedPath.length - 1; i < j; i++) {
				e.currentTarget = composedPath[i];
				this.notifyTarget(e, type);
				if (e.propagationStopped || e.propagationImmediatelyStopped) return;
			}
			e.eventPhase = e.AT_TARGET;
			e.currentTarget = e.target;
			this.notifyTarget(e, type);
			if (e.propagationStopped || e.propagationImmediatelyStopped) return;
			e.eventPhase = e.BUBBLING_PHASE;
			for (let i = composedPath.length - 2; i >= 0; i--) {
				e.currentTarget = composedPath[i];
				this.notifyTarget(e, type);
				if (e.propagationStopped || e.propagationImmediatelyStopped) return;
			}
		}
		/**
		* Emits the event `e` to all interactive containers. The event is propagated in the bubbling phase always.
		*
		* This is used in the `globalpointermove` event.
		* @param e - The emitted event.
		* @param type - The listeners to notify.
		* @param targets - The targets to notify.
		*/
		all(e, type, targets = this._allInteractiveElements) {
			if (targets.length === 0) return;
			e.eventPhase = e.BUBBLING_PHASE;
			const events = Array.isArray(type) ? type : [type];
			for (let i = targets.length - 1; i >= 0; i--) events.forEach((event) => {
				e.currentTarget = targets[i];
				this.notifyTarget(e, event);
			});
		}
		/**
		* Finds the propagation path from {@link EventBoundary.rootTarget rootTarget} to the passed
		* `target`. The last element in the path is `target`.
		* @param target - The target to find the propagation path to.
		*/
		propagationPath(target) {
			const propagationPath = [target];
			for (let i = 0; i < PROPAGATION_LIMIT && target !== this.rootTarget && target.parent; i++) {
				if (!target.parent) throw new Error("Cannot find propagation path to disconnected target");
				propagationPath.push(target.parent);
				target = target.parent;
			}
			propagationPath.reverse();
			return propagationPath;
		}
		hitTestMoveRecursive(currentTarget, eventMode, location, testFn, pruneFn, ignore = false) {
			let shouldReturn = false;
			if (this._interactivePrune(currentTarget)) return null;
			if (currentTarget.eventMode === "dynamic" || eventMode === "dynamic") EventsTicker.pauseUpdate = false;
			if (currentTarget.interactiveChildren && currentTarget.children) {
				const children = currentTarget.children;
				for (let i = children.length - 1; i >= 0; i--) {
					const child = children[i];
					const nestedHit = this.hitTestMoveRecursive(child, this._isInteractive(eventMode) ? eventMode : child.eventMode, location, testFn, pruneFn, ignore || pruneFn(currentTarget, location));
					if (nestedHit) {
						if (nestedHit.length > 0 && !nestedHit[nestedHit.length - 1].parent) continue;
						const isInteractive = currentTarget.isInteractive();
						if (nestedHit.length > 0 || isInteractive) {
							if (isInteractive) this._allInteractiveElements.push(currentTarget);
							nestedHit.push(currentTarget);
						}
						if (this._hitElements.length === 0) this._hitElements = nestedHit;
						shouldReturn = true;
					}
				}
			}
			const isInteractiveMode = this._isInteractive(eventMode);
			const isInteractiveTarget = currentTarget.isInteractive();
			if (isInteractiveTarget && isInteractiveTarget) this._allInteractiveElements.push(currentTarget);
			if (ignore || this._hitElements.length > 0) return null;
			if (shouldReturn) return this._hitElements;
			if (isInteractiveMode && !pruneFn(currentTarget, location) && testFn(currentTarget, location)) return isInteractiveTarget ? [currentTarget] : [];
			return null;
		}
		/**
		* Recursive implementation for {@link EventBoundary.hitTest hitTest}.
		* @param currentTarget - The Container that is to be hit tested.
		* @param eventMode - The event mode for the `currentTarget` or one of its parents.
		* @param location - The location that is being tested for overlap.
		* @param testFn - Callback that determines whether the target passes hit testing. This callback
		*  can assume that `pruneFn` failed to prune the container.
		* @param pruneFn - Callback that determiness whether the target and all of its children
		*  cannot pass the hit test. It is used as a preliminary optimization to prune entire subtrees
		*  of the scene graph.
		* @returns An array holding the hit testing target and all its ancestors in order. The first element
		*  is the target itself and the last is {@link EventBoundary.rootTarget rootTarget}. This is the opposite
		*  order w.r.t. the propagation path. If no hit testing target is found, null is returned.
		*/
		hitTestRecursive(currentTarget, eventMode, location, testFn, pruneFn) {
			if (this._interactivePrune(currentTarget) || pruneFn(currentTarget, location)) return null;
			if (currentTarget.eventMode === "dynamic" || eventMode === "dynamic") EventsTicker.pauseUpdate = false;
			if (currentTarget.interactiveChildren && currentTarget.children) {
				const children = currentTarget.children;
				const relativeLocation = location;
				for (let i = children.length - 1; i >= 0; i--) {
					const child = children[i];
					const nestedHit = this.hitTestRecursive(child, this._isInteractive(eventMode) ? eventMode : child.eventMode, relativeLocation, testFn, pruneFn);
					if (nestedHit) {
						if (nestedHit.length > 0 && !nestedHit[nestedHit.length - 1].parent) continue;
						const isInteractive = currentTarget.isInteractive();
						if (nestedHit.length > 0 || isInteractive) nestedHit.push(currentTarget);
						return nestedHit;
					}
				}
			}
			const isInteractiveMode = this._isInteractive(eventMode);
			const isInteractiveTarget = currentTarget.isInteractive();
			if (isInteractiveMode && testFn(currentTarget, location)) return isInteractiveTarget ? [currentTarget] : [];
			return null;
		}
		_isInteractive(int) {
			return int === "static" || int === "dynamic";
		}
		_interactivePrune(container) {
			if (!container || !container.visible || !container.renderable || !container.measurable) return true;
			if (container.eventMode === "none") return true;
			if (container.eventMode === "passive" && !container.interactiveChildren) return true;
			return false;
		}
		/**
		* Checks whether the container or any of its children cannot pass the hit test at all.
		*
		* {@link EventBoundary}'s implementation uses the {@link Container.hitArea hitArea}
		* and {@link Container._maskEffect} for pruning.
		* @param container - The container to prune.
		* @param location - The location to test for overlap.
		*/
		hitPruneFn(container, location) {
			if (container.hitArea) {
				container.worldTransform.applyInverse(location, tempLocalMapping);
				if (!container.hitArea.contains(tempLocalMapping.x, tempLocalMapping.y)) return true;
			}
			if (container.effects && container.effects.length) for (let i = 0; i < container.effects.length; i++) {
				const effect = container.effects[i];
				if (effect.containsPoint) {
					if (!effect.containsPoint(location, this.hitTestFn)) return true;
				}
			}
			return false;
		}
		/**
		* Checks whether the container passes hit testing for the given location.
		* @param container - The container to test.
		* @param location - The location to test for overlap.
		* @returns - Whether `container` passes hit testing for `location`.
		*/
		hitTestFn(container, location) {
			if (container.hitArea) return true;
			if (container?.containsPoint) {
				container.worldTransform.applyInverse(location, tempLocalMapping);
				return container.containsPoint(tempLocalMapping);
			}
			return false;
		}
		/**
		* Notify all the listeners to the event's `currentTarget`.
		*
		* If the `currentTarget` contains the property `on<type>`, then it is called here,
		* simulating the behavior from version 6.x and prior.
		* @param e - The event passed to the target.
		* @param type - The type of event to notify. Defaults to `e.type`.
		*/
		notifyTarget(e, type) {
			if (!e.currentTarget.isInteractive()) return;
			type ?? (type = e.type);
			const handlerKey = `on${type}`;
			e.currentTarget[handlerKey]?.(e);
			const key = e.eventPhase === e.CAPTURING_PHASE || e.eventPhase === e.AT_TARGET ? `${type}capture` : type;
			this._notifyListeners(e, key);
			if (e.eventPhase === e.AT_TARGET) this._notifyListeners(e, type);
		}
		/**
		* Maps the upstream `pointerdown` events to a downstream `pointerdown` event.
		*
		* `touchstart`, `rightdown`, `mousedown` events are also dispatched for specific pointer types.
		* @param from - The upstream `pointerdown` event.
		*/
		mapPointerDown(from) {
			if (!(from instanceof FederatedPointerEvent)) {
				warn("EventBoundary cannot map a non-pointer event as a pointer event");
				return;
			}
			const e = this.createPointerEvent(from);
			this.dispatchEvent(e, "pointerdown");
			if (e.pointerType === "touch") this.dispatchEvent(e, "touchstart");
			else if (e.pointerType === "mouse" || e.pointerType === "pen") {
				const isRightButton = e.button === 2;
				this.dispatchEvent(e, isRightButton ? "rightdown" : "mousedown");
			}
			const trackingData = this.trackingData(from.pointerId);
			trackingData.pressTargetsByButton[from.button] = e.composedPath();
			this.freeEvent(e);
		}
		/**
		* Maps the upstream `pointermove` to downstream `pointerout`, `pointerover`, and `pointermove` events, in that order.
		*
		* The tracking data for the specific pointer has an updated `overTarget`. `mouseout`, `mouseover`,
		* `mousemove`, and `touchmove` events are fired as well for specific pointer types.
		* @param from - The upstream `pointermove` event.
		*/
		mapPointerMove(from) {
			if (!(from instanceof FederatedPointerEvent)) {
				warn("EventBoundary cannot map a non-pointer event as a pointer event");
				return;
			}
			this._allInteractiveElements.length = 0;
			this._hitElements.length = 0;
			this._isPointerMoveEvent = true;
			const e = this.createPointerEvent(from);
			this._isPointerMoveEvent = false;
			const isMouse = e.pointerType === "mouse" || e.pointerType === "pen";
			const trackingData = this.trackingData(from.pointerId);
			const outTarget = this.findMountedTarget(trackingData.overTargets);
			if (trackingData.overTargets?.length > 0 && outTarget !== e.target) {
				const outType = from.type === "mousemove" ? "mouseout" : "pointerout";
				const outEvent = this.createPointerEvent(from, outType, outTarget);
				this.dispatchEvent(outEvent, "pointerout");
				if (isMouse) this.dispatchEvent(outEvent, "mouseout");
				if (!e.composedPath().includes(outTarget)) {
					const leaveEvent = this.createPointerEvent(from, "pointerleave", outTarget);
					leaveEvent.eventPhase = leaveEvent.AT_TARGET;
					while (leaveEvent.target && !e.composedPath().includes(leaveEvent.target)) {
						leaveEvent.currentTarget = leaveEvent.target;
						this.notifyTarget(leaveEvent);
						if (isMouse) this.notifyTarget(leaveEvent, "mouseleave");
						leaveEvent.target = leaveEvent.target.parent;
					}
					this.freeEvent(leaveEvent);
				}
				this.freeEvent(outEvent);
			}
			if (outTarget !== e.target) {
				const overType = from.type === "mousemove" ? "mouseover" : "pointerover";
				const overEvent = this.clonePointerEvent(e, overType);
				this.dispatchEvent(overEvent, "pointerover");
				if (isMouse) this.dispatchEvent(overEvent, "mouseover");
				let overTargetAncestor = outTarget?.parent;
				while (overTargetAncestor && overTargetAncestor !== this.rootTarget.parent) {
					if (overTargetAncestor === e.target) break;
					overTargetAncestor = overTargetAncestor.parent;
				}
				if (!overTargetAncestor || overTargetAncestor === this.rootTarget.parent) {
					const enterEvent = this.clonePointerEvent(e, "pointerenter");
					enterEvent.eventPhase = enterEvent.AT_TARGET;
					while (enterEvent.target && enterEvent.target !== outTarget && enterEvent.target !== this.rootTarget.parent) {
						enterEvent.currentTarget = enterEvent.target;
						this.notifyTarget(enterEvent);
						if (isMouse) this.notifyTarget(enterEvent, "mouseenter");
						enterEvent.target = enterEvent.target.parent;
					}
					this.freeEvent(enterEvent);
				}
				this.freeEvent(overEvent);
			}
			const allMethods = [];
			const allowGlobalPointerEvents = this.enableGlobalMoveEvents ?? true;
			this.moveOnAll ? allMethods.push("pointermove") : this.dispatchEvent(e, "pointermove");
			allowGlobalPointerEvents && allMethods.push("globalpointermove");
			if (e.pointerType === "touch") {
				this.moveOnAll ? allMethods.splice(1, 0, "touchmove") : this.dispatchEvent(e, "touchmove");
				allowGlobalPointerEvents && allMethods.push("globaltouchmove");
			}
			if (isMouse) {
				this.moveOnAll ? allMethods.splice(1, 0, "mousemove") : this.dispatchEvent(e, "mousemove");
				allowGlobalPointerEvents && allMethods.push("globalmousemove");
				this.cursor = e.target?.cursor;
			}
			if (allMethods.length > 0) this.all(e, allMethods);
			this._allInteractiveElements.length = 0;
			this._hitElements.length = 0;
			trackingData.overTargets = e.composedPath();
			this.freeEvent(e);
		}
		/**
		* Maps the upstream `pointerover` to downstream `pointerover` and `pointerenter` events, in that order.
		*
		* The tracking data for the specific pointer gets a new `overTarget`.
		* @param from - The upstream `pointerover` event.
		*/
		mapPointerOver(from) {
			if (!(from instanceof FederatedPointerEvent)) {
				warn("EventBoundary cannot map a non-pointer event as a pointer event");
				return;
			}
			const trackingData = this.trackingData(from.pointerId);
			const e = this.createPointerEvent(from);
			const isMouse = e.pointerType === "mouse" || e.pointerType === "pen";
			this.dispatchEvent(e, "pointerover");
			if (isMouse) this.dispatchEvent(e, "mouseover");
			if (e.pointerType === "mouse") this.cursor = e.target?.cursor;
			const enterEvent = this.clonePointerEvent(e, "pointerenter");
			enterEvent.eventPhase = enterEvent.AT_TARGET;
			while (enterEvent.target && enterEvent.target !== this.rootTarget.parent) {
				enterEvent.currentTarget = enterEvent.target;
				this.notifyTarget(enterEvent);
				if (isMouse) this.notifyTarget(enterEvent, "mouseenter");
				enterEvent.target = enterEvent.target.parent;
			}
			trackingData.overTargets = e.composedPath();
			this.freeEvent(e);
			this.freeEvent(enterEvent);
		}
		/**
		* Maps the upstream `pointerout` to downstream `pointerout`, `pointerleave` events, in that order.
		*
		* The tracking data for the specific pointer is cleared of a `overTarget`.
		* @param from - The upstream `pointerout` event.
		*/
		mapPointerOut(from) {
			if (!(from instanceof FederatedPointerEvent)) {
				warn("EventBoundary cannot map a non-pointer event as a pointer event");
				return;
			}
			const trackingData = this.trackingData(from.pointerId);
			if (trackingData.overTargets) {
				const isMouse = from.pointerType === "mouse" || from.pointerType === "pen";
				const outTarget = this.findMountedTarget(trackingData.overTargets);
				const outEvent = this.createPointerEvent(from, "pointerout", outTarget);
				this.dispatchEvent(outEvent);
				if (isMouse) this.dispatchEvent(outEvent, "mouseout");
				const leaveEvent = this.createPointerEvent(from, "pointerleave", outTarget);
				leaveEvent.eventPhase = leaveEvent.AT_TARGET;
				while (leaveEvent.target && leaveEvent.target !== this.rootTarget.parent) {
					leaveEvent.currentTarget = leaveEvent.target;
					this.notifyTarget(leaveEvent);
					if (isMouse) this.notifyTarget(leaveEvent, "mouseleave");
					leaveEvent.target = leaveEvent.target.parent;
				}
				trackingData.overTargets = null;
				this.freeEvent(outEvent);
				this.freeEvent(leaveEvent);
			}
			this.cursor = null;
		}
		/**
		* Maps the upstream `pointerup` event to downstream `pointerup`, `pointerupoutside`,
		* and `click`/`rightclick`/`pointertap` events, in that order.
		*
		* The `pointerupoutside` event bubbles from the original `pointerdown` target to the most specific
		* ancestor of the `pointerdown` and `pointerup` targets, which is also the `click` event's target. `touchend`,
		* `rightup`, `mouseup`, `touchendoutside`, `rightupoutside`, `mouseupoutside`, and `tap` are fired as well for
		* specific pointer types.
		* @param from - The upstream `pointerup` event.
		*/
		mapPointerUp(from) {
			if (!(from instanceof FederatedPointerEvent)) {
				warn("EventBoundary cannot map a non-pointer event as a pointer event");
				return;
			}
			const now = performance.now();
			const e = this.createPointerEvent(from);
			this.dispatchEvent(e, "pointerup");
			if (e.pointerType === "touch") this.dispatchEvent(e, "touchend");
			else if (e.pointerType === "mouse" || e.pointerType === "pen") {
				const isRightButton = e.button === 2;
				this.dispatchEvent(e, isRightButton ? "rightup" : "mouseup");
			}
			const trackingData = this.trackingData(from.pointerId);
			const pressTarget = this.findMountedTarget(trackingData.pressTargetsByButton[from.button]);
			let clickTarget = pressTarget;
			if (pressTarget && !e.composedPath().includes(pressTarget)) {
				let currentTarget = pressTarget;
				while (currentTarget && !e.composedPath().includes(currentTarget)) {
					e.currentTarget = currentTarget;
					this.notifyTarget(e, "pointerupoutside");
					if (e.pointerType === "touch") this.notifyTarget(e, "touchendoutside");
					else if (e.pointerType === "mouse" || e.pointerType === "pen") {
						const isRightButton = e.button === 2;
						this.notifyTarget(e, isRightButton ? "rightupoutside" : "mouseupoutside");
					}
					currentTarget = currentTarget.parent;
				}
				delete trackingData.pressTargetsByButton[from.button];
				clickTarget = currentTarget;
			}
			if (clickTarget) {
				const clickEvent = this.clonePointerEvent(e, "click");
				clickEvent.target = clickTarget;
				clickEvent.path = null;
				if (!trackingData.clicksByButton[from.button]) trackingData.clicksByButton[from.button] = {
					clickCount: 0,
					target: clickEvent.target,
					timeStamp: now
				};
				const clickHistory = trackingData.clicksByButton[from.button];
				if (clickHistory.target === clickEvent.target && now - clickHistory.timeStamp < 200) ++clickHistory.clickCount;
				else clickHistory.clickCount = 1;
				clickHistory.target = clickEvent.target;
				clickHistory.timeStamp = now;
				clickEvent.detail = clickHistory.clickCount;
				if (clickEvent.pointerType === "mouse") {
					const isRightButton = clickEvent.button === 2;
					this.dispatchEvent(clickEvent, isRightButton ? "rightclick" : "click");
				} else if (clickEvent.pointerType === "touch") this.dispatchEvent(clickEvent, "tap");
				this.dispatchEvent(clickEvent, "pointertap");
				this.freeEvent(clickEvent);
			}
			this.freeEvent(e);
		}
		/**
		* Maps the upstream `pointerupoutside` event to a downstream `pointerupoutside` event, bubbling from the original
		* `pointerdown` target to `rootTarget`.
		*
		* (The most specific ancestor of the `pointerdown` event and the `pointerup` event must the
		* `{@link EventBoundary}'s root because the `pointerup` event occurred outside of the boundary.)
		*
		* `touchendoutside`, `mouseupoutside`, and `rightupoutside` events are fired as well for specific pointer
		* types. The tracking data for the specific pointer is cleared of a `pressTarget`.
		* @param from - The upstream `pointerupoutside` event.
		*/
		mapPointerUpOutside(from) {
			if (!(from instanceof FederatedPointerEvent)) {
				warn("EventBoundary cannot map a non-pointer event as a pointer event");
				return;
			}
			const trackingData = this.trackingData(from.pointerId);
			const pressTarget = this.findMountedTarget(trackingData.pressTargetsByButton[from.button]);
			const e = this.createPointerEvent(from);
			if (pressTarget) {
				let currentTarget = pressTarget;
				while (currentTarget) {
					e.currentTarget = currentTarget;
					this.notifyTarget(e, "pointerupoutside");
					if (e.pointerType === "touch") this.notifyTarget(e, "touchendoutside");
					else if (e.pointerType === "mouse" || e.pointerType === "pen") this.notifyTarget(e, e.button === 2 ? "rightupoutside" : "mouseupoutside");
					currentTarget = currentTarget.parent;
				}
				delete trackingData.pressTargetsByButton[from.button];
			}
			this.freeEvent(e);
		}
		/**
		* Maps the upstream `wheel` event to a downstream `wheel` event.
		* @param from - The upstream `wheel` event.
		*/
		mapWheel(from) {
			if (!(from instanceof FederatedWheelEvent)) {
				warn("EventBoundary cannot map a non-wheel event as a wheel event");
				return;
			}
			const wheelEvent = this.createWheelEvent(from);
			this.dispatchEvent(wheelEvent);
			this.freeEvent(wheelEvent);
		}
		/**
		* Maps the upstream `contextmenu` event to a downstream `contextmenu` event.
		* @param from - The upstream `contextmenu` event.
		*/
		mapContextMenu(from) {
			if (!(from instanceof FederatedPointerEvent)) {
				warn("EventBoundary cannot map a non-pointer event as a pointer event");
				return;
			}
			const e = this.createPointerEvent(from);
			this.dispatchEvent(e, "contextmenu");
			this.freeEvent(e);
		}
		/**
		* Finds the most specific event-target in the given propagation path that is still mounted in the scene graph.
		*
		* This is used to find the correct `pointerup` and `pointerout` target in the case that the original `pointerdown`
		* or `pointerover` target was unmounted from the scene graph.
		* @param propagationPath - The propagation path was valid in the past.
		* @returns - The most specific event-target still mounted at the same location in the scene graph.
		*/
		findMountedTarget(propagationPath) {
			if (!propagationPath) return null;
			let currentTarget = propagationPath[0];
			for (let i = 1; i < propagationPath.length; i++) if (propagationPath[i].parent === currentTarget) currentTarget = propagationPath[i];
			else break;
			return currentTarget;
		}
		/**
		* Creates an event whose `originalEvent` is `from`, with an optional `type` and `target` override.
		*
		* The event is allocated using {@link EventBoundary#allocateEvent this.allocateEvent}.
		* @param from - The `originalEvent` for the returned event.
		* @param [type=from.type] - The type of the returned event.
		* @param target - The target of the returned event.
		*/
		createPointerEvent(from, type, target) {
			const event = this.allocateEvent(FederatedPointerEvent);
			this.copyPointerData(from, event);
			this.copyMouseData(from, event);
			this.copyData(from, event);
			event.nativeEvent = from.nativeEvent;
			event.originalEvent = from;
			event.target = target ?? this.hitTest(event.global.x, event.global.y) ?? this._hitElements[0];
			if (typeof type === "string") event.type = type;
			return event;
		}
		/**
		* Creates a wheel event whose `originalEvent` is `from`.
		*
		* The event is allocated using {@link EventBoundary#allocateEvent this.allocateEvent}.
		* @param from - The upstream wheel event.
		*/
		createWheelEvent(from) {
			const event = this.allocateEvent(FederatedWheelEvent);
			this.copyWheelData(from, event);
			this.copyMouseData(from, event);
			this.copyData(from, event);
			event.nativeEvent = from.nativeEvent;
			event.originalEvent = from;
			event.target = this.hitTest(event.global.x, event.global.y);
			return event;
		}
		/**
		* Clones the event `from`, with an optional `type` override.
		*
		* The event is allocated using {@link EventBoundary#allocateEvent this.allocateEvent}.
		* @param from - The event to clone.
		* @param [type=from.type] - The type of the returned event.
		*/
		clonePointerEvent(from, type) {
			const event = this.allocateEvent(FederatedPointerEvent);
			event.nativeEvent = from.nativeEvent;
			event.originalEvent = from.originalEvent;
			this.copyPointerData(from, event);
			this.copyMouseData(from, event);
			this.copyData(from, event);
			event.target = from.target;
			event.path = from.composedPath().slice();
			event.type = type ?? event.type;
			return event;
		}
		/**
		* Copies wheel {@link FederatedWheelEvent} data from `from` into `to`.
		*
		* The following properties are copied:
		* + deltaMode
		* + deltaX
		* + deltaY
		* + deltaZ
		* @param from - The event to copy data from.
		* @param to - The event to copy data into.
		*/
		copyWheelData(from, to) {
			to.deltaMode = from.deltaMode;
			to.deltaX = from.deltaX;
			to.deltaY = from.deltaY;
			to.deltaZ = from.deltaZ;
		}
		/**
		* Copies pointer {@link FederatedPointerEvent} data from `from` into `to`.
		*
		* The following properties are copied:
		* + pointerId
		* + width
		* + height
		* + isPrimary
		* + pointerType
		* + pressure
		* + tangentialPressure
		* + tiltX
		* + tiltY
		* @param from - The event to copy data from.
		* @param to - The event to copy data into.
		*/
		copyPointerData(from, to) {
			if (!(from instanceof FederatedPointerEvent && to instanceof FederatedPointerEvent)) return;
			to.pointerId = from.pointerId;
			to.width = from.width;
			to.height = from.height;
			to.isPrimary = from.isPrimary;
			to.pointerType = from.pointerType;
			to.pressure = from.pressure;
			to.tangentialPressure = from.tangentialPressure;
			to.tiltX = from.tiltX;
			to.tiltY = from.tiltY;
			to.twist = from.twist;
			to.persistentDeviceId = from.persistentDeviceId;
		}
		/**
		* Copies mouse {@link FederatedMouseEvent} data from `from` to `to`.
		*
		* The following properties are copied:
		* + altKey
		* + button
		* + buttons
		* + clientX
		* + clientY
		* + metaKey
		* + movementX
		* + movementY
		* + pageX
		* + pageY
		* + x
		* + y
		* + screen
		* + shiftKey
		* + global
		* @param from - The event to copy data from.
		* @param to - The event to copy data into.
		*/
		copyMouseData(from, to) {
			if (!(from instanceof FederatedMouseEvent && to instanceof FederatedMouseEvent)) return;
			to.altKey = from.altKey;
			to.button = from.button;
			to.buttons = from.buttons;
			to.client.copyFrom(from.client);
			to.ctrlKey = from.ctrlKey;
			to.metaKey = from.metaKey;
			to.movement.copyFrom(from.movement);
			to.screen.copyFrom(from.screen);
			to.shiftKey = from.shiftKey;
			to.global.copyFrom(from.global);
		}
		/**
		* Copies base {@link FederatedEvent} data from `from` into `to`.
		*
		* The following properties are copied:
		* + isTrusted
		* + srcElement
		* + timeStamp
		* + type
		* @param from - The event to copy data from.
		* @param to - The event to copy data into.
		*/
		copyData(from, to) {
			to.isTrusted = from.isTrusted;
			to.srcElement = from.srcElement;
			to.timeStamp = performance.now();
			to.type = from.type;
			to.detail = from.detail;
			to.view = from.view;
			to.which = from.which;
			to.layer.copyFrom(from.layer);
			to.page.copyFrom(from.page);
		}
		/**
		* @param id - The pointer ID.
		* @returns The tracking data stored for the given pointer. If no data exists, a blank
		*  state will be created.
		*/
		trackingData(id) {
			if (!this.mappingState.trackingData[id]) this.mappingState.trackingData[id] = {
				pressTargetsByButton: {},
				clicksByButton: {},
				overTarget: null
			};
			return this.mappingState.trackingData[id];
		}
		/**
		* Allocate a specific type of event from {@link EventBoundary#eventPool this.eventPool}.
		*
		* This allocation is constructor-agnostic, as long as it only takes one argument - this event
		* boundary.
		* @param constructor - The event's constructor.
		* @returns An event of the given type.
		*/
		allocateEvent(constructor) {
			if (!this.eventPool.has(constructor)) this.eventPool.set(constructor, []);
			const event = this.eventPool.get(constructor).pop() || new constructor(this);
			event.eventPhase = event.NONE;
			event.currentTarget = null;
			event.defaultPrevented = false;
			event.path = null;
			event.target = null;
			return event;
		}
		/**
		* Frees the event and puts it back into the event pool.
		*
		* It is illegal to reuse the event until it is allocated again, using `this.allocateEvent`.
		*
		* It is also advised that events not allocated from {@link EventBoundary#allocateEvent this.allocateEvent}
		* not be freed. This is because of the possibility that the same event is freed twice, which can cause
		* it to be allocated twice & result in overwriting.
		* @param event - The event to be freed.
		* @throws Error if the event is managed by another event boundary.
		*/
		freeEvent(event) {
			if (event.manager !== this) throw new Error("It is illegal to free an event not managed by this EventBoundary!");
			const constructor = event.constructor;
			if (!this.eventPool.has(constructor)) this.eventPool.set(constructor, []);
			this.eventPool.get(constructor).push(event);
		}
		/**
		* Similar to {@link EventEmitter.emit}, except it stops if the `propagationImmediatelyStopped` flag
		* is set on the event.
		* @param e - The event to call each listener with.
		* @param type - The event key.
		*/
		_notifyListeners(e, type) {
			const listeners = e.currentTarget._events[type];
			if (!listeners) return;
			if ("fn" in listeners) {
				if (listeners.once) e.currentTarget.removeListener(type, listeners.fn, void 0, true);
				listeners.fn.call(listeners.context, e);
			} else for (let i = 0, j = listeners.length; i < j && !e.propagationImmediatelyStopped; i++) {
				if (listeners[i].once) e.currentTarget.removeListener(type, listeners[i].fn, void 0, true);
				listeners[i].fn.call(listeners[i].context, e);
			}
		}
	};
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/events/EventSystem.mjs
var MOUSE_POINTER_ID, TOUCH_TO_POINTER, _EventSystem, EventSystem;
var init_EventSystem = __esmMin((() => {
	init_Extensions();
	init_EventBoundary();
	init_EventTicker();
	init_FederatedPointerEvent();
	init_FederatedWheelEvent();
	MOUSE_POINTER_ID = 1;
	TOUCH_TO_POINTER = {
		touchstart: "pointerdown",
		touchend: "pointerup",
		touchendoutside: "pointerupoutside",
		touchmove: "pointermove",
		touchcancel: "pointercancel"
	};
	_EventSystem = class _EventSystem {
		/**
		* @param {Renderer} renderer
		*/
		constructor(renderer) {
			/**
			* Indicates whether the current device supports touch events according to the W3C Touch Events spec.
			* This is used to determine the appropriate event handling strategy.
			* @see {@link https://www.w3.org/TR/touch-events/} W3C Touch Events Specification
			* @readonly
			* @default 'ontouchstart' in globalThis
			*/
			this.supportsTouchEvents = "ontouchstart" in globalThis;
			/**
			* Indicates whether the current device supports pointer events according to the W3C Pointer Events spec.
			* Used to optimize event handling and provide more consistent cross-device interaction.
			* @see {@link https://www.w3.org/TR/pointerevents/} W3C Pointer Events Specification
			* @readonly
			* @default !!globalThis.PointerEvent
			*/
			this.supportsPointerEvents = !!globalThis.PointerEvent;
			/**
			* The DOM element to which the root event listeners are bound. This is automatically set to
			* the renderer's {@link AbstractRenderer#canvas canvas}.
			*/
			this.domElement = null;
			/** The resolution used to convert between the DOM client space into world space. */
			this.resolution = 1;
			this.renderer = renderer;
			this.rootBoundary = new EventBoundary(null);
			EventsTicker.init(this);
			this.autoPreventDefault = true;
			this._eventsAdded = false;
			this._rootPointerEvent = new FederatedPointerEvent(null);
			this._rootWheelEvent = new FederatedWheelEvent(null);
			this._rootContextMenuEvent = new FederatedPointerEvent(null);
			this.cursorStyles = {
				default: "inherit",
				pointer: "pointer"
			};
			this.features = new Proxy({ ..._EventSystem.defaultEventFeatures }, { set: (target, key, value) => {
				if (key === "globalMove") this.rootBoundary.enableGlobalMoveEvents = value;
				target[key] = value;
				return true;
			} });
			this._onPointerDown = this._onPointerDown.bind(this);
			this._onPointerMove = this._onPointerMove.bind(this);
			this._onPointerUp = this._onPointerUp.bind(this);
			this._onPointerOverOut = this._onPointerOverOut.bind(this);
			this._onContextMenu = this._onContextMenu.bind(this);
			this.onWheel = this.onWheel.bind(this);
		}
		/**
		* The default interaction mode for all display objects.
		* @see Container.eventMode
		* @type {EventMode}
		* @readonly
		* @since 7.2.0
		*/
		static get defaultEventMode() {
			return this._defaultEventMode;
		}
		/**
		* Runner init called, view is available at this point.
		* @ignore
		*/
		init(options) {
			const { canvas, resolution } = this.renderer;
			this.setTargetElement(canvas);
			this.resolution = resolution;
			_EventSystem._defaultEventMode = options.eventMode ?? "passive";
			Object.assign(this.features, options.eventFeatures ?? {});
			this.rootBoundary.enableGlobalMoveEvents = this.features.globalMove;
		}
		/**
		* Handle changing resolution.
		* @ignore
		*/
		resolutionChange(resolution) {
			this.resolution = resolution;
		}
		/** Destroys all event listeners and detaches the renderer. */
		destroy() {
			EventsTicker.destroy();
			this.setTargetElement(null);
			this.renderer = null;
			this._currentCursor = null;
		}
		/**
		* Sets the current cursor mode, handling any callbacks or CSS style changes.
		* The cursor can be a CSS cursor string, a custom callback function, or a key from the cursorStyles dictionary.
		* @param mode - Cursor mode to set. Can be:
		* - A CSS cursor string (e.g., 'pointer', 'grab')
		* - A key from the cursorStyles dictionary
		* - null/undefined to reset to default
		* @example
		* ```ts
		* // Using predefined cursor styles
		* app.renderer.events.setCursor('pointer');    // Set standard pointer cursor
		* app.renderer.events.setCursor('grab');       // Set grab cursor
		* app.renderer.events.setCursor(null);         // Reset to default
		*
		* // Using custom cursor styles
		* app.renderer.events.cursorStyles.custom = 'url("cursor.png"), auto';
		* app.renderer.events.setCursor('custom');     // Apply custom cursor
		*
		* // Using callback-based cursor
		* app.renderer.events.cursorStyles.dynamic = (mode) => {
		*     document.body.style.cursor = mode === 'hover' ? 'pointer' : 'default';
		* };
		* app.renderer.events.setCursor('dynamic');    // Trigger cursor callback
		* ```
		* @remarks
		* - Has no effect on OffscreenCanvas except for callback-based cursors
		* - Caches current cursor to avoid unnecessary DOM updates
		* - Supports CSS cursor values, style objects, and callback functions
		* @see {@link EventSystem.cursorStyles} For defining custom cursor styles
		* @see {@link https://developer.mozilla.org/en-US/docs/Web/CSS/cursor} MDN Cursor Reference
		*/
		setCursor(mode) {
			mode || (mode = "default");
			let applyStyles = true;
			if (globalThis.OffscreenCanvas && this.domElement instanceof OffscreenCanvas) applyStyles = false;
			if (this._currentCursor === mode) return;
			this._currentCursor = mode;
			const style = this.cursorStyles[mode];
			if (style) switch (typeof style) {
				case "string":
					if (applyStyles) this.domElement.style.cursor = style;
					break;
				case "function":
					style(mode);
					break;
				case "object": if (applyStyles) Object.assign(this.domElement.style, style);
			}
			else if (applyStyles && typeof mode === "string" && !Object.prototype.hasOwnProperty.call(this.cursorStyles, mode)) this.domElement.style.cursor = mode;
		}
		/**
		* The global pointer event instance containing the most recent pointer state.
		* This is useful for accessing pointer information without listening to events.
		* @example
		* ```ts
		* // Access current pointer position at any time
		* const eventSystem = app.renderer.events;
		* const pointer = eventSystem.pointer;
		*
		* // Get global coordinates
		* console.log('Position:', pointer.global.x, pointer.global.y);
		*
		* // Check button state
		* console.log('Buttons pressed:', pointer.buttons);
		*
		* // Get pointer type and pressure
		* console.log('Type:', pointer.pointerType);
		* console.log('Pressure:', pointer.pressure);
		* ```
		* @readonly
		* @since 7.2.0
		* @see {@link FederatedPointerEvent} For all available pointer properties
		*/
		get pointer() {
			return this._rootPointerEvent;
		}
		/**
		* Event handler for pointer down events on {@link EventSystem#domElement this.domElement}.
		* @param nativeEvent - The native mouse/pointer/touch event.
		*/
		_onPointerDown(nativeEvent) {
			if (!this.features.click) return;
			this.rootBoundary.rootTarget = this.renderer.lastObjectRendered;
			const events = this._normalizeToPointerData(nativeEvent);
			if (this.autoPreventDefault && events[0].isNormalized) {
				if (nativeEvent.cancelable || !("cancelable" in nativeEvent)) nativeEvent.preventDefault();
			}
			for (let i = 0, j = events.length; i < j; i++) {
				const nativeEvent2 = events[i];
				const federatedEvent = this._bootstrapEvent(this._rootPointerEvent, nativeEvent2);
				this.rootBoundary.mapEvent(federatedEvent);
			}
			this.setCursor(this.rootBoundary.cursor);
		}
		/**
		* Event handler for pointer move events on on {@link EventSystem#domElement this.domElement}.
		* @param nativeEvent - The native mouse/pointer/touch events.
		*/
		_onPointerMove(nativeEvent) {
			if (!this.features.move) return;
			this.rootBoundary.rootTarget = this.renderer.lastObjectRendered;
			EventsTicker.pointerMoved();
			const normalizedEvents = this._normalizeToPointerData(nativeEvent);
			for (let i = 0, j = normalizedEvents.length; i < j; i++) {
				const event = this._bootstrapEvent(this._rootPointerEvent, normalizedEvents[i]);
				this.rootBoundary.mapEvent(event);
			}
			this.setCursor(this.rootBoundary.cursor);
		}
		/**
		* Event handler for pointer up events on {@link EventSystem#domElement this.domElement}.
		* @param nativeEvent - The native mouse/pointer/touch event.
		*/
		_onPointerUp(nativeEvent) {
			if (!this.features.click) return;
			this.rootBoundary.rootTarget = this.renderer.lastObjectRendered;
			let target = nativeEvent.target;
			if (nativeEvent.composedPath && nativeEvent.composedPath().length > 0) target = nativeEvent.composedPath()[0];
			const outside = target !== this.domElement ? "outside" : "";
			const normalizedEvents = this._normalizeToPointerData(nativeEvent);
			for (let i = 0, j = normalizedEvents.length; i < j; i++) {
				const event = this._bootstrapEvent(this._rootPointerEvent, normalizedEvents[i]);
				event.type += outside;
				this.rootBoundary.mapEvent(event);
			}
			this.setCursor(this.rootBoundary.cursor);
		}
		/**
		* Event handler for pointer over & out events on {@link EventSystem#domElement this.domElement}.
		* @param nativeEvent - The native mouse/pointer/touch event.
		*/
		_onPointerOverOut(nativeEvent) {
			if (!this.features.click) return;
			this.rootBoundary.rootTarget = this.renderer.lastObjectRendered;
			const normalizedEvents = this._normalizeToPointerData(nativeEvent);
			for (let i = 0, j = normalizedEvents.length; i < j; i++) {
				const event = this._bootstrapEvent(this._rootPointerEvent, normalizedEvents[i]);
				this.rootBoundary.mapEvent(event);
			}
			this.setCursor(this.rootBoundary.cursor);
		}
		/**
		* Event handler for `contextmenu` events on {@link EventSystem#domElement this.domElement}.
		*
		* {@link EventSystem#autoPreventDefault autoPreventDefault} does not apply, so the browser menu
		* opens unless a listener calls `preventDefault()`.
		* @param nativeEvent - The native mouse/pointer event.
		*/
		_onContextMenu(nativeEvent) {
			if (!this.features.click) return;
			this.rootBoundary.rootTarget = this.renderer.lastObjectRendered;
			const normalizedEvents = this._normalizeToPointerData(nativeEvent);
			for (let i = 0, j = normalizedEvents.length; i < j; i++) {
				const event = this._bootstrapEvent(this._rootContextMenuEvent, normalizedEvents[i]);
				this.rootBoundary.mapEvent(event);
			}
			this.setCursor(this.rootBoundary.cursor);
		}
		/**
		* Passive handler for `wheel` events on {@link EventSystem.domElement this.domElement}.
		* @param nativeEvent - The native wheel event.
		*/
		onWheel(nativeEvent) {
			if (!this.features.wheel) return;
			const wheelEvent = this.normalizeWheelEvent(nativeEvent);
			this.rootBoundary.rootTarget = this.renderer.lastObjectRendered;
			this.rootBoundary.mapEvent(wheelEvent);
		}
		/**
		* Sets the {@link EventSystem#domElement domElement} and binds event listeners.
		* This method manages the DOM event bindings for the event system, allowing you to
		* change or remove the target element that receives input events.
		* > [!IMPORTANT] This will default to the canvas element of the renderer, so you
		* > should not need to call this unless you are using a custom element.
		* @param element - The new DOM element to bind events to, or null to remove all event bindings
		* @example
		* ```ts
		* // Set a new canvas element as the target
		* const canvas = document.createElement('canvas');
		* app.renderer.events.setTargetElement(canvas);
		*
		* // Remove all event bindings
		* app.renderer.events.setTargetElement(null);
		*
		* // Switch to a different canvas
		* const newCanvas = document.querySelector('#game-canvas');
		* app.renderer.events.setTargetElement(newCanvas);
		* ```
		* @remarks
		* - Automatically removes event listeners from previous element
		* - Required for the event system to function
		* - Safe to call multiple times
		* @see {@link EventSystem#domElement} The current DOM element
		* @see {@link EventsTicker} For the ticker system that tracks pointer movement
		*/
		setTargetElement(element) {
			this._removeEvents();
			this.domElement = element;
			EventsTicker.domElement = element;
			this._addEvents();
		}
		/** Register event listeners on {@link Renderer#domElement this.domElement}. */
		_addEvents() {
			if (this._eventsAdded || !this.domElement) return;
			EventsTicker.addTickerListener();
			const style = this.domElement.style;
			if (style) {
				if (globalThis.navigator.msPointerEnabled) {
					style.msContentZooming = "none";
					style.msTouchAction = "none";
				} else if (this.supportsPointerEvents) style.touchAction = "none";
			}
			if (this.supportsPointerEvents) {
				globalThis.document.addEventListener("pointermove", this._onPointerMove, true);
				this.domElement.addEventListener("pointerdown", this._onPointerDown, true);
				this.domElement.addEventListener("pointerleave", this._onPointerOverOut, true);
				this.domElement.addEventListener("pointerover", this._onPointerOverOut, true);
				globalThis.addEventListener("pointerup", this._onPointerUp, true);
			} else {
				globalThis.document.addEventListener("mousemove", this._onPointerMove, true);
				this.domElement.addEventListener("mousedown", this._onPointerDown, true);
				this.domElement.addEventListener("mouseout", this._onPointerOverOut, true);
				this.domElement.addEventListener("mouseover", this._onPointerOverOut, true);
				globalThis.addEventListener("mouseup", this._onPointerUp, true);
				if (this.supportsTouchEvents) {
					this.domElement.addEventListener("touchstart", this._onPointerDown, true);
					this.domElement.addEventListener("touchend", this._onPointerUp, true);
					this.domElement.addEventListener("touchmove", this._onPointerMove, true);
				}
			}
			this.domElement.addEventListener("wheel", this.onWheel, {
				passive: true,
				capture: true
			});
			this.domElement.addEventListener("contextmenu", this._onContextMenu, true);
			this._eventsAdded = true;
		}
		/** Unregister event listeners on {@link EventSystem#domElement this.domElement}. */
		_removeEvents() {
			if (!this._eventsAdded || !this.domElement) return;
			EventsTicker.removeTickerListener();
			const style = this.domElement.style;
			if (style) {
				if (globalThis.navigator.msPointerEnabled) {
					style.msContentZooming = "";
					style.msTouchAction = "";
				} else if (this.supportsPointerEvents) style.touchAction = "";
			}
			if (this.supportsPointerEvents) {
				globalThis.document.removeEventListener("pointermove", this._onPointerMove, true);
				this.domElement.removeEventListener("pointerdown", this._onPointerDown, true);
				this.domElement.removeEventListener("pointerleave", this._onPointerOverOut, true);
				this.domElement.removeEventListener("pointerover", this._onPointerOverOut, true);
				globalThis.removeEventListener("pointerup", this._onPointerUp, true);
			} else {
				globalThis.document.removeEventListener("mousemove", this._onPointerMove, true);
				this.domElement.removeEventListener("mousedown", this._onPointerDown, true);
				this.domElement.removeEventListener("mouseout", this._onPointerOverOut, true);
				this.domElement.removeEventListener("mouseover", this._onPointerOverOut, true);
				globalThis.removeEventListener("mouseup", this._onPointerUp, true);
				if (this.supportsTouchEvents) {
					this.domElement.removeEventListener("touchstart", this._onPointerDown, true);
					this.domElement.removeEventListener("touchend", this._onPointerUp, true);
					this.domElement.removeEventListener("touchmove", this._onPointerMove, true);
				}
			}
			this.domElement.removeEventListener("wheel", this.onWheel, true);
			this.domElement.removeEventListener("contextmenu", this._onContextMenu, true);
			this.domElement = null;
			this._eventsAdded = false;
		}
		/**
		* Maps coordinates from DOM/screen space into PixiJS normalized coordinates.
		* This takes into account the current scale, position, and resolution of the DOM element.
		* @param point - The point to store the mapped coordinates in
		* @param x - The x coordinate in DOM/client space
		* @param y - The y coordinate in DOM/client space
		* @example
		* ```ts
		* // Map mouse coordinates to PixiJS space
		* const point = new Point();
		* app.renderer.events.mapPositionToPoint(
		*     point,
		*     event.clientX,
		*     event.clientY
		* );
		* console.log('Mapped position:', point.x, point.y);
		*
		* // Using with pointer events
		* sprite.on('pointermove', (event) => {
		*     // event.global already contains mapped coordinates
		*     console.log('Global:', event.global.x, event.global.y);
		*
		*     // Map to local coordinates
		*     const local = event.getLocalPosition(sprite);
		*     console.log('Local:', local.x, local.y);
		* });
		* ```
		* @remarks
		* - Accounts for element scaling and positioning
		* - Adjusts for device pixel ratio/resolution
		*/
		mapPositionToPoint(point, x, y) {
			const rect = this.domElement.isConnected ? this.domElement.getBoundingClientRect() : {
				x: 0,
				y: 0,
				width: this.domElement.width,
				height: this.domElement.height,
				left: 0,
				top: 0
			};
			const resolutionMultiplier = 1 / this.resolution;
			point.x = (x - rect.left) * (this.domElement.width / rect.width) * resolutionMultiplier;
			point.y = (y - rect.top) * (this.domElement.height / rect.height) * resolutionMultiplier;
		}
		/**
		* Ensures that the original event object contains all data that a regular pointer event would have
		* @param event - The original event data from a touch or mouse event
		* @returns An array containing a single normalized pointer event, in the case of a pointer
		*  or mouse event, or a multiple normalized pointer events if there are multiple changed touches
		*/
		_normalizeToPointerData(event) {
			const normalizedEvents = [];
			if (this.supportsTouchEvents && event instanceof TouchEvent) for (let i = 0, li = event.changedTouches.length; i < li; i++) {
				const touch = event.changedTouches[i];
				if (typeof touch.button === "undefined") touch.button = 0;
				if (typeof touch.buttons === "undefined") touch.buttons = 1;
				if (typeof touch.isPrimary === "undefined") touch.isPrimary = event.touches.length === 1 && event.type === "touchstart";
				if (typeof touch.width === "undefined") touch.width = touch.radiusX || 1;
				if (typeof touch.height === "undefined") touch.height = touch.radiusY || 1;
				if (typeof touch.tiltX === "undefined") touch.tiltX = 0;
				if (typeof touch.tiltY === "undefined") touch.tiltY = 0;
				if (typeof touch.pointerType === "undefined") touch.pointerType = "touch";
				if (typeof touch.pointerId === "undefined") touch.pointerId = touch.identifier || 0;
				if (typeof touch.pressure === "undefined") touch.pressure = touch.force || .5;
				if (typeof touch.twist === "undefined") touch.twist = 0;
				if (typeof touch.tangentialPressure === "undefined") touch.tangentialPressure = 0;
				if (typeof touch.layerX === "undefined") touch.layerX = touch.offsetX = touch.clientX;
				if (typeof touch.layerY === "undefined") touch.layerY = touch.offsetY = touch.clientY;
				touch.isNormalized = true;
				touch.type = event.type;
				touch.altKey ?? (touch.altKey = event.altKey);
				touch.ctrlKey ?? (touch.ctrlKey = event.ctrlKey);
				touch.metaKey ?? (touch.metaKey = event.metaKey);
				touch.shiftKey ?? (touch.shiftKey = event.shiftKey);
				normalizedEvents.push(touch);
			}
			else if (!globalThis.MouseEvent || event instanceof MouseEvent && (!this.supportsPointerEvents || !(event instanceof globalThis.PointerEvent))) {
				const tempEvent = event;
				if (typeof tempEvent.isPrimary === "undefined") tempEvent.isPrimary = true;
				if (typeof tempEvent.width === "undefined") tempEvent.width = 1;
				if (typeof tempEvent.height === "undefined") tempEvent.height = 1;
				if (typeof tempEvent.tiltX === "undefined") tempEvent.tiltX = 0;
				if (typeof tempEvent.tiltY === "undefined") tempEvent.tiltY = 0;
				if (typeof tempEvent.pointerType === "undefined") tempEvent.pointerType = "mouse";
				if (typeof tempEvent.pointerId === "undefined") tempEvent.pointerId = MOUSE_POINTER_ID;
				if (typeof tempEvent.pressure === "undefined") tempEvent.pressure = .5;
				if (typeof tempEvent.twist === "undefined") tempEvent.twist = 0;
				if (typeof tempEvent.tangentialPressure === "undefined") tempEvent.tangentialPressure = 0;
				tempEvent.isNormalized = true;
				normalizedEvents.push(tempEvent);
			} else normalizedEvents.push(event);
			return normalizedEvents;
		}
		/**
		* Normalizes the native {@link https://w3c.github.io/uievents/#interface-wheelevent WheelEvent}.
		*
		* The returned {@link FederatedWheelEvent} is a shared instance. It will not persist across
		* multiple native wheel events.
		* @param nativeEvent - The native wheel event that occurred on the canvas.
		* @returns A federated wheel event.
		*/
		normalizeWheelEvent(nativeEvent) {
			const event = this._rootWheelEvent;
			this._transferMouseData(event, nativeEvent);
			event.deltaX = nativeEvent.deltaX;
			event.deltaY = nativeEvent.deltaY;
			event.deltaZ = nativeEvent.deltaZ;
			event.deltaMode = nativeEvent.deltaMode;
			this.mapPositionToPoint(event.screen, nativeEvent.clientX, nativeEvent.clientY);
			event.global.copyFrom(event.screen);
			event.offset.copyFrom(event.screen);
			event.nativeEvent = nativeEvent;
			event.type = nativeEvent.type;
			return event;
		}
		/**
		* Normalizes the `nativeEvent` into a federateed {@link FederatedPointerEvent}.
		* @param event
		* @param nativeEvent
		*/
		_bootstrapEvent(event, nativeEvent) {
			event.originalEvent = null;
			event.nativeEvent = nativeEvent;
			event.pointerId = nativeEvent.pointerId;
			event.width = nativeEvent.width;
			event.height = nativeEvent.height;
			event.isPrimary = nativeEvent.isPrimary;
			event.pointerType = nativeEvent.pointerType;
			event.pressure = nativeEvent.pressure;
			event.tangentialPressure = nativeEvent.tangentialPressure;
			event.tiltX = nativeEvent.tiltX;
			event.tiltY = nativeEvent.tiltY;
			event.twist = nativeEvent.twist;
			this._transferMouseData(event, nativeEvent);
			this.mapPositionToPoint(event.screen, nativeEvent.clientX, nativeEvent.clientY);
			event.global.copyFrom(event.screen);
			event.offset.copyFrom(event.screen);
			event.isTrusted = nativeEvent.isTrusted;
			if (event.type === "pointerleave") event.type = "pointerout";
			if (event.type.startsWith("mouse")) event.type = event.type.replace("mouse", "pointer");
			if (event.type.startsWith("touch")) event.type = TOUCH_TO_POINTER[event.type] || event.type;
			return event;
		}
		/**
		* Transfers base & mouse event data from the `nativeEvent` to the federated event.
		* @param event
		* @param nativeEvent
		*/
		_transferMouseData(event, nativeEvent) {
			event.isTrusted = nativeEvent.isTrusted;
			event.srcElement = nativeEvent.srcElement;
			event.timeStamp = performance.now();
			event.type = nativeEvent.type;
			event.altKey = nativeEvent.altKey;
			event.button = nativeEvent.button;
			event.buttons = nativeEvent.buttons;
			event.client.x = nativeEvent.clientX;
			event.client.y = nativeEvent.clientY;
			event.ctrlKey = nativeEvent.ctrlKey;
			event.metaKey = nativeEvent.metaKey;
			event.movement.x = nativeEvent.movementX;
			event.movement.y = nativeEvent.movementY;
			event.page.x = nativeEvent.pageX;
			event.page.y = nativeEvent.pageY;
			event.relatedTarget = null;
			event.shiftKey = nativeEvent.shiftKey;
		}
	};
	/** @ignore */
	_EventSystem.extension = {
		name: "events",
		type: [
			ExtensionType.WebGLSystem,
			ExtensionType.CanvasSystem,
			ExtensionType.WebGPUSystem
		],
		priority: -1
	};
	/**
	* The event features that are enabled by the EventSystem
	* @since 7.2.0
	* @example
	* ```ts
	* import { EventSystem, EventSystemFeatures } from 'pixi.js';
	* // Access the default event features
	* EventSystem.defaultEventFeatures = {
	*     // Enable pointer movement events
	*     move: true,
	*     // Enable global pointer move events
	*     globalMove: true,
	*     // Enable click events
	*     click: true,
	*     // Enable wheel events
	*     wheel: true,
	* };
	* ```
	*/
	_EventSystem.defaultEventFeatures = {
		/** Enables pointer events associated with pointer movement. */
		move: true,
		/** Enables global pointer move events. */
		globalMove: true,
		/** Enables pointer events associated with clicking. */
		click: true,
		/** Enables wheel events. */
		wheel: true
	};
	EventSystem = _EventSystem;
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/events/FederatedEventTarget.mjs
var FederatedContainer;
var init_FederatedEventTarget = __esmMin((() => {
	init_EventSystem();
	init_FederatedEvent();
	FederatedContainer = {
		onclick: null,
		oncontextmenu: null,
		onmousedown: null,
		onmouseenter: null,
		onmouseleave: null,
		onmousemove: null,
		onglobalmousemove: null,
		onmouseout: null,
		onmouseover: null,
		onmouseup: null,
		onmouseupoutside: null,
		onpointercancel: null,
		onpointerdown: null,
		onpointerenter: null,
		onpointerleave: null,
		onpointermove: null,
		onglobalpointermove: null,
		onpointerout: null,
		onpointerover: null,
		onpointertap: null,
		onpointerup: null,
		onpointerupoutside: null,
		onrightclick: null,
		onrightdown: null,
		onrightup: null,
		onrightupoutside: null,
		ontap: null,
		ontouchcancel: null,
		ontouchend: null,
		ontouchendoutside: null,
		ontouchmove: null,
		onglobaltouchmove: null,
		ontouchstart: null,
		onwheel: null,
		get interactive() {
			return this.eventMode === "dynamic" || this.eventMode === "static";
		},
		set interactive(value) {
			this.eventMode = value ? "static" : "passive";
		},
		_internalEventMode: void 0,
		get eventMode() {
			return this._internalEventMode ?? EventSystem.defaultEventMode;
		},
		set eventMode(value) {
			this._internalEventMode = value;
		},
		isInteractive() {
			return this.eventMode === "static" || this.eventMode === "dynamic";
		},
		interactiveChildren: true,
		hitArea: null,
		addEventListener(type, listener, options) {
			const capture = typeof options === "boolean" && options || typeof options === "object" && options.capture;
			const signal = typeof options === "object" ? options.signal : void 0;
			const once = typeof options === "object" ? options.once === true : false;
			const context = typeof listener === "function" ? void 0 : listener;
			type = capture ? `${type}capture` : type;
			const listenerFn = typeof listener === "function" ? listener : listener.handleEvent;
			const emitter = this;
			if (signal) signal.addEventListener("abort", () => {
				emitter.off(type, listenerFn, context);
			});
			if (once) emitter.once(type, listenerFn, context);
			else emitter.on(type, listenerFn, context);
		},
		removeEventListener(type, listener, options) {
			const capture = typeof options === "boolean" && options || typeof options === "object" && options.capture;
			const context = typeof listener === "function" ? void 0 : listener;
			type = capture ? `${type}capture` : type;
			listener = typeof listener === "function" ? listener : listener.handleEvent;
			this.off(type, listener, context);
		},
		dispatchEvent(e) {
			if (!(e instanceof FederatedEvent)) throw new Error("Container cannot propagate events outside of the Federated Events API");
			e.defaultPrevented = false;
			e.path = null;
			e.target = this;
			e.manager.dispatchEvent(e);
			return !e.defaultPrevented;
		}
	};
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/events/init.mjs
var init_init$3 = __esmMin((() => {
	init_Extensions();
	init_Container();
	init_EventSystem();
	init_FederatedEventTarget();
	extensions.add(EventSystem);
	extensions.mixin(Container, FederatedContainer);
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/assets/loader/parsers/LoaderParser.mjs
var LoaderParserPriority;
var init_LoaderParser = __esmMin((() => {
	LoaderParserPriority = /* @__PURE__ */ ((LoaderParserPriority2) => {
		LoaderParserPriority2[LoaderParserPriority2["Low"] = 0] = "Low";
		LoaderParserPriority2[LoaderParserPriority2["Normal"] = 1] = "Normal";
		LoaderParserPriority2[LoaderParserPriority2["High"] = 2] = "High";
		return LoaderParserPriority2;
	})(LoaderParserPriority || {});
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/environment-browser/BrowserAdapter.mjs
var BrowserAdapter;
var init_BrowserAdapter = __esmMin((() => {
	BrowserAdapter = {
		createCanvas: (width, height) => {
			const canvas = document.createElement("canvas");
			canvas.width = width;
			canvas.height = height;
			return canvas;
		},
		createImage: () => new Image(),
		getCanvasRenderingContext2D: () => CanvasRenderingContext2D,
		getWebGLRenderingContext: () => WebGLRenderingContext,
		getNavigator: () => navigator,
		getBaseUrl: () => document.baseURI ?? window.location.href,
		getFontFaceSet: () => document.fonts,
		fetch: (url, options) => fetch(url, options),
		parseXML: (xml) => {
			return new DOMParser().parseFromString(xml, "text/xml");
		}
	};
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/environment/adapter.mjs
var currentAdapter, DOMAdapter;
var init_adapter = __esmMin((() => {
	init_BrowserAdapter();
	currentAdapter = BrowserAdapter;
	DOMAdapter = {
		/**
		* Returns the current adapter.
		* @returns {environment.Adapter} The current adapter.
		*/
		get() {
			return currentAdapter;
		},
		/**
		* Sets the current adapter.
		* @param adapter - The new adapter.
		*/
		set(adapter) {
			currentAdapter = adapter;
		}
	};
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/utils/path.mjs
function assertPath(path2) {
	if (typeof path2 !== "string") throw new TypeError(`Path must be a string. Received ${JSON.stringify(path2)}`);
}
function removeUrlParams(url) {
	return url.split("?")[0].split("#")[0];
}
function escapeRegExp(string) {
	return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function replaceAll(str, find, replace) {
	return str.replace(new RegExp(escapeRegExp(find), "g"), replace);
}
function normalizeStringPosix(path2, allowAboveRoot) {
	let res = "";
	let lastSegmentLength = 0;
	let lastSlash = -1;
	let dots = 0;
	let code = -1;
	for (let i = 0; i <= path2.length; ++i) {
		if (i < path2.length) code = path2.charCodeAt(i);
		else if (code === 47) break;
		else code = 47;
		if (code === 47) {
			if (lastSlash === i - 1 || dots === 1) {} else if (lastSlash !== i - 1 && dots === 2) {
				if (res.length < 2 || lastSegmentLength !== 2 || res.charCodeAt(res.length - 1) !== 46 || res.charCodeAt(res.length - 2) !== 46) {
					if (res.length > 2) {
						const lastSlashIndex = res.lastIndexOf("/");
						if (lastSlashIndex !== res.length - 1) {
							if (lastSlashIndex === -1) {
								res = "";
								lastSegmentLength = 0;
							} else {
								res = res.slice(0, lastSlashIndex);
								lastSegmentLength = res.length - 1 - res.lastIndexOf("/");
							}
							lastSlash = i;
							dots = 0;
							continue;
						}
					} else if (res.length === 2 || res.length === 1) {
						res = "";
						lastSegmentLength = 0;
						lastSlash = i;
						dots = 0;
						continue;
					}
				}
				if (allowAboveRoot) {
					if (res.length > 0) res += "/..";
					else res = "..";
					lastSegmentLength = 2;
				}
			} else {
				if (res.length > 0) res += `/${path2.slice(lastSlash + 1, i)}`;
				else res = path2.slice(lastSlash + 1, i);
				lastSegmentLength = i - lastSlash - 1;
			}
			lastSlash = i;
			dots = 0;
		} else if (code === 46 && dots !== -1) ++dots;
		else dots = -1;
	}
	return res;
}
var path;
var init_path = __esmMin((() => {
	init_adapter();
	path = {
		/**
		* Converts a path to posix format.
		* @param path - The path to convert to posix
		* @example
		* ```ts
		* // Convert a Windows path to POSIX format
		* path.toPosix('C:\\Users\\User\\Documents\\file.txt');
		* // -> 'C:/Users/User/Documents/file.txt'
		* ```
		*/
		toPosix(path2) {
			return replaceAll(path2, "\\", "/");
		},
		/**
		* Checks if the path is a URL e.g. http://, https://
		* @param path - The path to check
		* @example
		* ```ts
		* // Check if a path is a URL
		* path.isUrl('http://www.example.com');
		* // -> true
		* path.isUrl('C:/Users/User/Documents/file.txt');
		* // -> false
		* ```
		*/
		isUrl(path2) {
			return /^https?:/.test(this.toPosix(path2));
		},
		/**
		* Checks if the path is a data URL
		* @param path - The path to check
		* @example
		* ```ts
		* // Check if a path is a data URL
		* path.isDataUrl('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAUA...');
		* // -> true
		* ```
		*/
		isDataUrl(path2) {
			return /^data:([a-z]+\/[a-z0-9-+.]+(;[a-z0-9-.!#$%*+.{}|~`]+=[a-z0-9-.!#$%*+.{}()_|~`]+)*)?(;base64)?,([a-z0-9!$&',()*+;=\-._~:@\/?%\s<>]*?)$/i.test(path2);
		},
		/**
		* Checks if the path is a blob URL
		* @param path - The path to check
		* @example
		* ```ts
		* // Check if a path is a blob URL
		* path.isBlobUrl('blob:http://www.example.com/12345678-1234-1234-1234-123456789012');
		* // -> true
		* ```
		*/
		isBlobUrl(path2) {
			return path2.startsWith("blob:");
		},
		/**
		* Checks if the path has a protocol e.g. http://, https://, file:///, data:, blob:, C:/
		* This will return true for windows file paths
		* @param path - The path to check
		* @example
		* ```ts
		* // Check if a path has a protocol
		* path.hasProtocol('http://www.example.com');
		* // -> true
		* path.hasProtocol('C:/Users/User/Documents/file.txt');
		* // -> true
		* ```
		*/
		hasProtocol(path2) {
			return /^[^/:]+:/.test(this.toPosix(path2));
		},
		/**
		* Returns the protocol of the path e.g. http://, https://, file:///, data:, blob:, C:/
		* @param path - The path to get the protocol from
		* @example
		* ```ts
		* // Get the protocol from a URL
		* path.getProtocol('http://www.example.com/path/to/resource');
		* // -> 'http://'
		* // Get the protocol from a file path
		* path.getProtocol('C:/Users/User/Documents/file.txt');
		* // -> 'C:/'
		* ```
		*/
		getProtocol(path2) {
			assertPath(path2);
			path2 = this.toPosix(path2);
			const matchFile = /^file:\/\/\//.exec(path2);
			if (matchFile) return matchFile[0];
			const matchProtocol = /^[^/:]+:\/{0,2}/.exec(path2);
			if (matchProtocol) return matchProtocol[0];
			return "";
		},
		/**
		* Converts URL to an absolute path.
		* When loading from a Web Worker, we must use absolute paths.
		* If the URL is already absolute we return it as is
		* If it's not, we convert it
		* @param url - The URL to test
		* @param customBaseUrl - The base URL to use
		* @param customRootUrl - The root URL to use
		* @example
		* ```ts
		* // Convert a relative URL to an absolute path
		* path.toAbsolute('images/texture.png', 'http://example.com/assets/');
		* // -> 'http://example.com/assets/images/texture.png'
		* ```
		*/
		toAbsolute(url, customBaseUrl, customRootUrl) {
			assertPath(url);
			if (this.isDataUrl(url) || this.isBlobUrl(url)) return url;
			const baseUrl = removeUrlParams(this.toPosix(customBaseUrl ?? DOMAdapter.get().getBaseUrl()));
			const rootUrl = removeUrlParams(this.toPosix(customRootUrl ?? this.rootname(baseUrl)));
			url = this.toPosix(url);
			if (url.startsWith("/")) return path.join(rootUrl, url.slice(1));
			return this.isAbsolute(url) ? url : this.join(baseUrl, url);
		},
		/**
		* Normalizes the given path, resolving '..' and '.' segments
		* @param path - The path to normalize
		* @example
		* ```ts
		* // Normalize a path with relative segments
		* path.normalize('http://www.example.com/foo/bar/../baz');
		* // -> 'http://www.example.com/foo/baz'
		* // Normalize a file path with relative segments
		* path.normalize('C:\\Users\\User\\Documents\\..\\file.txt');
		* // -> 'C:/Users/User/file.txt'
		* ```
		*/
		normalize(path2) {
			assertPath(path2);
			if (path2.length === 0) return ".";
			if (this.isDataUrl(path2) || this.isBlobUrl(path2)) return path2;
			path2 = this.toPosix(path2);
			let protocol = "";
			const isAbsolute = path2.startsWith("/");
			if (this.hasProtocol(path2)) {
				protocol = this.rootname(path2);
				path2 = path2.slice(protocol.length);
			}
			const trailingSeparator = path2.endsWith("/");
			path2 = normalizeStringPosix(path2, false);
			if (path2.length > 0 && trailingSeparator) path2 += "/";
			if (isAbsolute) return `/${path2}`;
			return protocol + path2;
		},
		/**
		* Determines if path is an absolute path.
		* Absolute paths can be urls, data urls, or paths on disk
		* @param path - The path to test
		* @example
		* ```ts
		* // Check if a path is absolute
		* path.isAbsolute('http://www.example.com/foo/bar');
		* // -> true
		* path.isAbsolute('C:/Users/User/Documents/file.txt');
		* // -> true
		* ```
		*/
		isAbsolute(path2) {
			assertPath(path2);
			path2 = this.toPosix(path2);
			if (this.hasProtocol(path2)) return true;
			return path2.startsWith("/");
		},
		/**
		* Joins all given path segments together using the platform-specific separator as a delimiter,
		* then normalizes the resulting path
		* @param segments - The segments of the path to join
		* @example
		* ```ts
		* // Join multiple path segments
		* path.join('assets', 'images', 'sprite.png');
		* // -> 'assets/images/sprite.png'
		* // Join with relative segments
		* path.join('assets', 'images', '../textures', 'sprite.png');
		* // -> 'assets/textures/sprite.png'
		* ```
		*/
		join(...segments) {
			if (segments.length === 0) return ".";
			let joined;
			for (let i = 0; i < segments.length; ++i) {
				const arg = segments[i];
				assertPath(arg);
				if (arg.length > 0) {
					if (joined === void 0) joined = arg;
					else {
						const prevArg = segments[i - 1] ?? "";
						if (this.joinExtensions.includes(this.extname(prevArg).toLowerCase())) joined += `/../${arg}`;
						else joined += `/${arg}`;
					}
				}
			}
			if (joined === void 0) return ".";
			return this.normalize(joined);
		},
		/**
		* Returns the directory name of a path
		* @param path - The path to parse
		* @example
		* ```ts
		* // Get the directory name of a path
		* path.dirname('http://www.example.com/foo/bar/baz.png');
		* // -> 'http://www.example.com/foo/bar'
		* // Get the directory name of a file path
		* path.dirname('C:/Users/User/Documents/file.txt');
		* // -> 'C:/Users/User/Documents'
		* ```
		*/
		dirname(path2) {
			assertPath(path2);
			if (path2.length === 0) return ".";
			path2 = this.toPosix(path2);
			let code = path2.charCodeAt(0);
			const hasRoot = code === 47;
			let end = -1;
			let matchedSlash = true;
			const proto = this.getProtocol(path2);
			const origpath = path2;
			path2 = path2.slice(proto.length);
			for (let i = path2.length - 1; i >= 1; --i) {
				code = path2.charCodeAt(i);
				if (code === 47) {
					if (!matchedSlash) {
						end = i;
						break;
					}
				} else matchedSlash = false;
			}
			if (end === -1) return hasRoot ? "/" : this.isUrl(origpath) ? proto + path2 : proto;
			if (hasRoot && end === 1) return "//";
			return proto + path2.slice(0, end);
		},
		/**
		* Returns the root of the path e.g. /, C:/, file:///, http://domain.com/
		* @param path - The path to parse
		* @example
		* ```ts
		* // Get the root of a URL
		* path.rootname('http://www.example.com/foo/bar/baz.png');
		* // -> 'http://www.example.com/'
		* // Get the root of a file path
		* path.rootname('C:/Users/User/Documents/file.txt');
		* // -> 'C:/'
		* ```
		*/
		rootname(path2) {
			assertPath(path2);
			path2 = this.toPosix(path2);
			let root = "";
			if (path2.startsWith("/")) root = "/";
			else root = this.getProtocol(path2);
			if (this.isUrl(path2)) {
				const index = path2.indexOf("/", root.length);
				if (index !== -1) root = path2.slice(0, index);
				else root = path2;
				if (!root.endsWith("/")) root += "/";
			}
			return root;
		},
		/**
		* Returns the last portion of a path
		* @param path - The path to test
		* @param ext - Optional extension to remove
		* @example
		* ```ts
		* // Get the basename of a URL
		* path.basename('http://www.example.com/foo/bar/baz.png');
		* // -> 'baz.png'
		* // Get the basename of a file path
		* path.basename('C:/Users/User/Documents/file.txt');
		* // -> 'file.txt'
		* ```
		*/
		basename(path2, ext) {
			assertPath(path2);
			if (ext) assertPath(ext);
			path2 = removeUrlParams(this.toPosix(path2));
			let start = 0;
			let end = -1;
			let matchedSlash = true;
			let i;
			if (ext !== void 0 && ext.length > 0 && ext.length <= path2.length) {
				if (ext.length === path2.length && ext === path2) return "";
				let extIdx = ext.length - 1;
				let firstNonSlashEnd = -1;
				for (i = path2.length - 1; i >= 0; --i) {
					const code = path2.charCodeAt(i);
					if (code === 47) {
						if (!matchedSlash) {
							start = i + 1;
							break;
						}
					} else {
						if (firstNonSlashEnd === -1) {
							matchedSlash = false;
							firstNonSlashEnd = i + 1;
						}
						if (extIdx >= 0) {
							if (code === ext.charCodeAt(extIdx)) {
								if (--extIdx === -1) end = i;
							} else {
								extIdx = -1;
								end = firstNonSlashEnd;
							}
						}
					}
				}
				if (start === end) end = firstNonSlashEnd;
				else if (end === -1) end = path2.length;
				return path2.slice(start, end);
			}
			for (i = path2.length - 1; i >= 0; --i) if (path2.charCodeAt(i) === 47) {
				if (!matchedSlash) {
					start = i + 1;
					break;
				}
			} else if (end === -1) {
				matchedSlash = false;
				end = i + 1;
			}
			if (end === -1) return "";
			return path2.slice(start, end);
		},
		/**
		* Returns the extension of the path, from the last occurrence of the . (period) character to end of string in the last
		* portion of the path. If there is no . in the last portion of the path, or if there are no . characters other than
		* the first character of the basename of path, an empty string is returned.
		* @param path - The path to parse
		* @example
		* ```ts
		* // Get the extension of a URL
		* path.extname('http://www.example.com/foo/bar/baz.png');
		* // -> '.png'
		* // Get the extension of a file path
		* path.extname('C:/Users/User/Documents/file.txt');
		* // -> '.txt'
		* ```
		*/
		extname(path2) {
			assertPath(path2);
			path2 = removeUrlParams(this.toPosix(path2));
			let startDot = -1;
			let startPart = 0;
			let end = -1;
			let matchedSlash = true;
			let preDotState = 0;
			for (let i = path2.length - 1; i >= 0; --i) {
				const code = path2.charCodeAt(i);
				if (code === 47) {
					if (!matchedSlash) {
						startPart = i + 1;
						break;
					}
					continue;
				}
				if (end === -1) {
					matchedSlash = false;
					end = i + 1;
				}
				if (code === 46) {
					if (startDot === -1) startDot = i;
					else if (preDotState !== 1) preDotState = 1;
				} else if (startDot !== -1) preDotState = -1;
			}
			if (startDot === -1 || end === -1 || preDotState === 0 || preDotState === 1 && startDot === end - 1 && startDot === startPart + 1) return "";
			return path2.slice(startDot, end);
		},
		/**
		* Parses a path into an object containing the 'root', `dir`, `base`, `ext`, and `name` properties.
		* @param path - The path to parse
		* @example
		* ```ts
		* // Parse a URL
		* const parsed = path.parse('http://www.example.com/foo/bar/baz.png');
		* // -> {
		* //   root: 'http://www.example.com/',
		* //   dir: 'http://www.example.com/foo/bar',
		* //   base: 'baz.png',
		* //   ext: '.png',
		* //   name: 'baz'
		* // }
		* // Parse a file path
		* const parsedFile = path.parse('C:/Users/User/Documents/file.txt');
		* // -> {
		* //   root: 'C:/',
		* //   dir: 'C:/Users/User/Documents',
		* //   base: 'file.txt',
		* //   ext: '.txt',
		* //   name: 'file'
		* // }
		* ```
		*/
		parse(path2) {
			assertPath(path2);
			const ret = {
				root: "",
				dir: "",
				base: "",
				ext: "",
				name: ""
			};
			if (path2.length === 0) return ret;
			path2 = removeUrlParams(this.toPosix(path2));
			let code = path2.charCodeAt(0);
			const isAbsolute = this.isAbsolute(path2);
			let start;
			ret.root = this.rootname(path2);
			if (isAbsolute || this.hasProtocol(path2)) start = 1;
			else start = 0;
			let startDot = -1;
			let startPart = 0;
			let end = -1;
			let matchedSlash = true;
			let i = path2.length - 1;
			let preDotState = 0;
			for (; i >= start; --i) {
				code = path2.charCodeAt(i);
				if (code === 47) {
					if (!matchedSlash) {
						startPart = i + 1;
						break;
					}
					continue;
				}
				if (end === -1) {
					matchedSlash = false;
					end = i + 1;
				}
				if (code === 46) {
					if (startDot === -1) startDot = i;
					else if (preDotState !== 1) preDotState = 1;
				} else if (startDot !== -1) preDotState = -1;
			}
			if (startDot === -1 || end === -1 || preDotState === 0 || preDotState === 1 && startDot === end - 1 && startDot === startPart + 1) {
				if (end !== -1) {
					if (startPart === 0 && isAbsolute) ret.base = ret.name = path2.slice(1, end);
					else ret.base = ret.name = path2.slice(startPart, end);
				}
			} else {
				if (startPart === 0 && isAbsolute) {
					ret.name = path2.slice(1, startDot);
					ret.base = path2.slice(1, end);
				} else {
					ret.name = path2.slice(startPart, startDot);
					ret.base = path2.slice(startPart, end);
				}
				ret.ext = path2.slice(startDot, end);
			}
			ret.dir = this.dirname(path2);
			return ret;
		},
		sep: "/",
		delimiter: ":",
		joinExtensions: [".html"]
	};
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/assets/utils/convertToList.mjs
var convertToList;
var init_convertToList = __esmMin((() => {
	convertToList = (input, transform, forceTransform = false) => {
		if (!Array.isArray(input)) input = [input];
		if (!transform) return input;
		return input.map((item) => {
			if (typeof item === "string" || forceTransform) return transform(item);
			return item;
		});
	};
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/assets/utils/createStringVariations.mjs
function processX(base, ids, depth, result, tags) {
	const id = ids[depth];
	for (let i = 0; i < id.length; i++) {
		const value = id[i];
		if (depth < ids.length - 1) processX(base.replace(result[depth], value), ids, depth + 1, result, tags);
		else tags.push(base.replace(result[depth], value));
	}
}
function createStringVariations(string) {
	const result = string.match(/\{(.*?)\}/g);
	const tags = [];
	if (result) {
		const ids = [];
		result.forEach((vars) => {
			const split = vars.substring(1, vars.length - 1).split(",");
			ids.push(split);
		});
		processX(string, ids, 0, result, tags);
	} else tags.push(string);
	return tags;
}
var init_createStringVariations = __esmMin((() => {}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/assets/utils/isSingleItem.mjs
var isSingleItem;
var init_isSingleItem = __esmMin((() => {
	isSingleItem = (item) => !Array.isArray(item);
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/assets/resolver/Resolver.mjs
function getUrlExtension(url) {
	return url.split(".").pop().split("?").shift().split("#").shift();
}
var Resolver;
var init_Resolver = __esmMin((() => {
	init_warn();
	init_path();
	init_convertToList();
	init_createStringVariations();
	init_isSingleItem();
	Resolver = class {
		constructor() {
			this._defaultBundleIdentifierOptions = {
				connector: "-",
				createBundleAssetId: (bundleId, assetId) => `${bundleId}${this._bundleIdConnector}${assetId}`,
				extractAssetIdFromBundle: (bundleId, assetBundleId) => assetBundleId.replace(`${bundleId}${this._bundleIdConnector}`, "")
			};
			/** The character that is used to connect the bundleId and the assetId when generating a bundle asset id key */
			this._bundleIdConnector = this._defaultBundleIdentifierOptions.connector;
			/**
			* A function that generates a bundle asset id key from a bundleId and an assetId
			* @param bundleId - the bundleId
			* @param assetId  - the assetId
			* @returns the bundle asset id key
			*/
			this._createBundleAssetId = this._defaultBundleIdentifierOptions.createBundleAssetId;
			/**
			* A function that generates an assetId from a bundle asset id key. This is the reverse of generateBundleAssetId
			* @param bundleId - the bundleId
			* @param assetBundleId - the bundle asset id key
			* @returns the assetId
			*/
			this._extractAssetIdFromBundle = this._defaultBundleIdentifierOptions.extractAssetIdFromBundle;
			this._assetMap = {};
			this._preferredOrder = [];
			this._parsers = [];
			this._resolverHash = {};
			this._bundles = {};
		}
		/**
		* Override how the resolver deals with generating bundle ids.
		* must be called before any bundles are added
		* @param bundleIdentifier - the bundle identifier options
		*/
		setBundleIdentifier(bundleIdentifier) {
			this._bundleIdConnector = bundleIdentifier.connector ?? this._bundleIdConnector;
			this._createBundleAssetId = bundleIdentifier.createBundleAssetId ?? this._createBundleAssetId;
			this._extractAssetIdFromBundle = bundleIdentifier.extractAssetIdFromBundle ?? this._extractAssetIdFromBundle;
			if (this._extractAssetIdFromBundle("foo", this._createBundleAssetId("foo", "bar")) !== "bar") throw new Error("[Resolver] GenerateBundleAssetId are not working correctly");
		}
		/**
		* Let the resolver know which assets you prefer to use when resolving assets.
		* Multiple prefer user defined rules can be added.
		* @example
		* resolver.prefer({
		*     // first look for something with the correct format, and then then correct resolution
		*     priority: ['format', 'resolution'],
		*     params:{
		*         format:'webp', // prefer webp images
		*         resolution: 2, // prefer a resolution of 2
		*     }
		* })
		* resolver.add('foo', ['bar@2x.webp', 'bar@2x.png', 'bar.webp', 'bar.png']);
		* resolver.resolveUrl('foo') // => 'bar@2x.webp'
		* @param preferOrders - the prefer options
		*/
		prefer(...preferOrders) {
			preferOrders.forEach((prefer) => {
				this._preferredOrder.push(prefer);
				if (!prefer.priority) prefer.priority = Object.keys(prefer.params);
			});
			this._resolverHash = {};
		}
		/**
		* Set the base path to prepend to all urls when resolving
		* @example
		* resolver.basePath = 'https://home.com/';
		* resolver.add('foo', 'bar.ong');
		* resolver.resolveUrl('foo', 'bar.png'); // => 'https://home.com/bar.png'
		* @param basePath - the base path to use
		*/
		set basePath(basePath) {
			this._basePath = basePath;
		}
		get basePath() {
			return this._basePath;
		}
		/**
		* Set the root path for root-relative URLs. By default the `basePath`'s root is used. If no `basePath` is set, then the
		* default value for browsers is `window.location.origin`
		* @example
		* // Application hosted on https://home.com/some-path/index.html
		* resolver.basePath = 'https://home.com/some-path/';
		* resolver.rootPath = 'https://home.com/';
		* resolver.add('foo', '/bar.png');
		* resolver.resolveUrl('foo', '/bar.png'); // => 'https://home.com/bar.png'
		* @param rootPath - the root path to use
		*/
		set rootPath(rootPath) {
			this._rootPath = rootPath;
		}
		get rootPath() {
			return this._rootPath;
		}
		/**
		* All the active URL parsers that help the parser to extract information and create
		* an asset object-based on parsing the URL itself.
		*
		* Can be added using the extensions API
		* @example
		* resolver.add('foo', [
		*     {
		*         resolution: 2,
		*         format: 'png',
		*         src: 'image@2x.png',
		*     },
		*     {
		*         resolution:1,
		*         format:'png',
		*         src: 'image.png',
		*     },
		* ]);
		*
		* // With a url parser the information such as resolution and file format could extracted from the url itself:
		* extensions.add({
		*     extension: ExtensionType.ResolveParser,
		*     test: loadTextures.test, // test if url ends in an image
		*     parse: (value: string) =>
		*     ({
		*         resolution: parseFloat(Resolver.RETINA_PREFIX.exec(value)?.[1] ?? '1'),
		*         format: value.split('.').pop(),
		*         src: value,
		*     }),
		* });
		*
		* // Now resolution and format can be extracted from the url
		* resolver.add('foo', [
		*     'image@2x.png',
		*     'image.png',
		* ]);
		*/
		get parsers() {
			return this._parsers;
		}
		/** Used for testing, this resets the resolver to its initial state */
		reset() {
			this.setBundleIdentifier(this._defaultBundleIdentifierOptions);
			this._assetMap = {};
			this._preferredOrder = [];
			this._resolverHash = {};
			this._rootPath = null;
			this._basePath = null;
			this._manifest = null;
			this._bundles = {};
			this._defaultSearchParams = null;
		}
		/**
		* Sets the default URL search parameters for the URL resolver. The urls can be specified as a string or an object.
		* @param searchParams - the default url parameters to append when resolving urls
		*/
		setDefaultSearchParams(searchParams) {
			if (typeof searchParams === "string") this._defaultSearchParams = searchParams;
			else {
				const queryValues = searchParams;
				this._defaultSearchParams = Object.keys(queryValues).map((key) => `${encodeURIComponent(key)}=${encodeURIComponent(queryValues[key])}`).join("&");
			}
		}
		/**
		* Returns the aliases for a given asset
		* @param asset - the asset to get the aliases for
		*/
		getAlias(asset) {
			const { alias, src } = asset;
			return convertToList(alias || src, (value) => {
				if (typeof value === "string") return value;
				if (Array.isArray(value)) return value.map((v) => v?.src ?? v);
				if (value?.src) return value.src;
				return value;
			}, true);
		}
		/**
		* Removes the specified alias for an asset.
		*
		* This only removes the alias mapping. It does **not** remove, unload, or destroy the
		* underlying asset. If the asset is already cached, it stays in memory until you call
		* `Assets.unload`.
		*
		* If `asset` is provided, the alias is only removed when the resolver's current mapping for
		* that alias matches the given `ResolvedAsset`. This lets you avoid accidentally removing an
		* alias that has been reassigned.
		*
		* Silently returns if the alias does not exist or the asset does not match.
		* @param alias - the alias to remove
		* @param asset - only remove the alias if it is currently assigned to this asset
		* @example
		* ```ts
		* resolver.add({ alias: 'hero', src: 'hero.png' });
		*
		* // Simple removal
		* resolver.removeAlias('hero');
		*
		* // Conditional removal — only if alias currently maps to a specific asset
		* const resolved = resolver.resolve('hero');
		* resolver.removeAlias('hero', resolved);
		* ```
		*/
		removeAlias(alias, asset) {
			if (!this._assetMap[alias]) return;
			if (asset && asset !== this._resolverHash[alias]) return;
			delete this._resolverHash[alias];
			delete this._assetMap[alias];
		}
		/**
		* Add a manifest to the asset resolver. This is a nice way to add all the asset information in one go.
		* generally a manifest would be built using a tool.
		* @param manifest - the manifest to add to the resolver
		*/
		addManifest(manifest) {
			if (this._manifest) warn("[Resolver] Manifest already exists, this will be overwritten");
			this._manifest = manifest;
			manifest.bundles.forEach((bundle) => {
				this.addBundle(bundle.name, bundle.assets);
			});
		}
		/**
		* This adds a bundle of assets in one go so that you can resolve them as a group.
		* For example you could add a bundle for each screen in you pixi app
		* @example
		* resolver.addBundle('animals', [
		*  { alias: 'bunny', src: 'bunny.png' },
		*  { alias: 'chicken', src: 'chicken.png' },
		*  { alias: 'thumper', src: 'thumper.png' },
		* ]);
		* // or
		* resolver.addBundle('animals', {
		*     bunny: 'bunny.png',
		*     chicken: 'chicken.png',
		*     thumper: 'thumper.png',
		* });
		*
		* const resolvedAssets = await resolver.resolveBundle('animals');
		* @param bundleId - The id of the bundle to add
		* @param assets - A record of the asset or assets that will be chosen from when loading via the specified key
		*/
		addBundle(bundleId, assets) {
			const assetNames = [];
			let convertedAssets = assets;
			if (!Array.isArray(assets)) convertedAssets = Object.entries(assets).map(([alias, src]) => {
				if (typeof src === "string" || Array.isArray(src)) return {
					alias,
					src
				};
				return {
					alias,
					...src
				};
			});
			convertedAssets.forEach((asset) => {
				const srcs = asset.src;
				const aliases = asset.alias;
				let ids;
				if (typeof aliases === "string") {
					const bundleAssetId = this._createBundleAssetId(bundleId, aliases);
					assetNames.push(bundleAssetId);
					ids = [aliases, bundleAssetId];
				} else {
					const bundleIds = aliases.map((name) => this._createBundleAssetId(bundleId, name));
					assetNames.push(...bundleIds);
					ids = [...aliases, ...bundleIds];
				}
				this.add({
					...asset,
					alias: ids,
					src: srcs
				});
			});
			this._bundles[bundleId] = assetNames;
		}
		/**
		* Tells the resolver what keys are associated with witch asset.
		* The most important thing the resolver does
		* @example
		* // Single key, single asset:
		* resolver.add({alias: 'foo', src: 'bar.png');
		* resolver.resolveUrl('foo') // => 'bar.png'
		*
		* // Multiple keys, single asset:
		* resolver.add({alias: ['foo', 'boo'], src: 'bar.png'});
		* resolver.resolveUrl('foo') // => 'bar.png'
		* resolver.resolveUrl('boo') // => 'bar.png'
		*
		* // Multiple keys, multiple assets:
		* resolver.add({alias: ['foo', 'boo'], src: ['bar.png', 'bar.webp']});
		* resolver.resolveUrl('foo') // => 'bar.png'
		*
		* // Add custom data attached to the resolver
		* Resolver.add({
		*     alias: 'bunnyBooBooSmooth',
		*     src: 'bunny{png,webp}',
		*     data: { scaleMode:SCALE_MODES.NEAREST }, // Base texture options
		* });
		*
		* resolver.resolve('bunnyBooBooSmooth') // => { src: 'bunny.png', data: { scaleMode: SCALE_MODES.NEAREST } }
		* @param aliases - the UnresolvedAsset or array of UnresolvedAssets to add to the resolver
		*/
		add(aliases) {
			const assets = [];
			if (Array.isArray(aliases)) assets.push(...aliases);
			else assets.push(aliases);
			let keyCheck = (key) => {
				if (this.hasKey(key)) warn(`[Resolver] already has key: ${key} overwriting`);
			};
			convertToList(assets).forEach((asset) => {
				const { src } = asset;
				let { data, format, loadParser: userDefinedLoadParser, parser: userDefinedParser } = asset;
				const srcsToUse = convertToList(src).map((src2) => {
					if (typeof src2 === "string") return createStringVariations(src2);
					return Array.isArray(src2) ? src2 : [src2];
				});
				const aliasesToUse = this.getAlias(asset);
				Array.isArray(aliasesToUse) ? aliasesToUse.forEach(keyCheck) : keyCheck(aliasesToUse);
				const resolvedAssets = [];
				const parseUrl = (url) => {
					return {
						src: url,
						...this._parsers.find((p) => p.test(url))?.parse(url)
					};
				};
				srcsToUse.forEach((srcs) => {
					srcs.forEach((src2) => {
						let formattedAsset = {};
						if (typeof src2 !== "object") formattedAsset = parseUrl(src2);
						else {
							data = src2.data ?? data;
							format = src2.format ?? format;
							if (src2.loadParser || src2.parser) {
								userDefinedLoadParser = src2.loadParser ?? userDefinedLoadParser;
								userDefinedParser = src2.parser ?? userDefinedParser;
							}
							formattedAsset = {
								...parseUrl(src2.src),
								...src2
							};
						}
						if (!aliasesToUse) throw new Error(`[Resolver] alias is undefined for this asset: ${formattedAsset.src}`);
						formattedAsset = this._buildResolvedAsset(formattedAsset, {
							aliases: aliasesToUse,
							data,
							format,
							loadParser: userDefinedLoadParser,
							parser: userDefinedParser,
							progressSize: asset.progressSize
						});
						resolvedAssets.push(formattedAsset);
					});
				});
				aliasesToUse.forEach((alias) => {
					this._assetMap[alias] = resolvedAssets;
				});
			});
		}
		/**
		* If the resolver has had a manifest set via setManifest, this will return the assets urls for
		* a given bundleId or bundleIds.
		* @example
		* // Manifest Example
		* const manifest = {
		*     bundles: [
		*         {
		*             name: 'load-screen',
		*             assets: [
		*                 {
		*                     alias: 'background',
		*                     src: 'sunset.png',
		*                 },
		*                 {
		*                     alias: 'bar',
		*                     src: 'load-bar.{png,webp}',
		*                 },
		*             ],
		*         },
		*         {
		*             name: 'game-screen',
		*             assets: [
		*                 {
		*                     alias: 'character',
		*                     src: 'robot.png',
		*                 },
		*                 {
		*                     alias: 'enemy',
		*                     src: 'bad-guy.png',
		*                 },
		*             ],
		*         },
		*     ]
		* };
		*
		* resolver.setManifest(manifest);
		* const resolved = resolver.resolveBundle('load-screen');
		* @param bundleIds - The bundle ids to resolve
		* @returns All the bundles assets or a hash of assets for each bundle specified
		*/
		resolveBundle(bundleIds) {
			const singleAsset = isSingleItem(bundleIds);
			bundleIds = convertToList(bundleIds);
			const out = {};
			bundleIds.forEach((bundleId) => {
				const assetNames = this._bundles[bundleId];
				if (assetNames) {
					const results = this.resolve(assetNames);
					const assets = {};
					for (const key in results) {
						const asset = results[key];
						assets[this._extractAssetIdFromBundle(bundleId, key)] = asset;
					}
					out[bundleId] = assets;
				}
			});
			return singleAsset ? out[bundleIds[0]] : out;
		}
		/**
		* Does exactly what resolve does, but returns just the URL rather than the whole asset object
		* @param key - The key or keys to resolve
		* @returns - The URLs associated with the key(s)
		*/
		resolveUrl(key) {
			const result = this.resolve(key);
			if (typeof key !== "string") {
				const out = {};
				for (const i in result) out[i] = result[i].src;
				return out;
			}
			return result.src;
		}
		resolve(keys) {
			const singleAsset = isSingleItem(keys);
			keys = convertToList(keys);
			const result = {};
			keys.forEach((key) => {
				if (!this._resolverHash[key]) {
					if (this._assetMap[key]) {
						let assets = this._assetMap[key];
						const preferredOrder = this._getPreferredOrder(assets);
						preferredOrder?.priority.forEach((priorityKey) => {
							preferredOrder.params[priorityKey].forEach((value) => {
								const filteredAssets = assets.filter((asset) => {
									if (asset[priorityKey]) return asset[priorityKey] === value;
									return false;
								});
								if (filteredAssets.length) assets = filteredAssets;
							});
						});
						this._resolverHash[key] = assets[0];
					} else this._resolverHash[key] = this._buildResolvedAsset({
						alias: [key],
						src: key
					}, {});
				}
				result[key] = this._resolverHash[key];
			});
			return singleAsset ? result[keys[0]] : result;
		}
		/**
		* Checks if an asset with a given key exists in the resolver
		* @param key - The key of the asset
		*/
		hasKey(key) {
			return !!this._assetMap[key];
		}
		/**
		* Checks if a bundle with the given key exists in the resolver
		* @param key - The key of the bundle
		*/
		hasBundle(key) {
			return !!this._bundles[key];
		}
		/**
		* Internal function for figuring out what prefer criteria an asset should use.
		* @param assets
		*/
		_getPreferredOrder(assets) {
			for (let i = 0; i < assets.length; i++) {
				const asset = assets[i];
				const preferred = this._preferredOrder.find((preference) => preference.params.format.includes(asset.format));
				if (preferred) return preferred;
			}
			return this._preferredOrder[0];
		}
		/**
		* Appends the default url parameters to the url
		* @param url - The url to append the default parameters to
		* @returns - The url with the default parameters appended
		*/
		_appendDefaultSearchParams(url) {
			if (!this._defaultSearchParams) return url;
			return `${url}${/\?/.test(url) ? "&" : "?"}${this._defaultSearchParams}`;
		}
		_buildResolvedAsset(formattedAsset, data) {
			const { aliases, data: assetData, loadParser, parser, format, progressSize } = data;
			if (this._basePath || this._rootPath) formattedAsset.src = path.toAbsolute(formattedAsset.src, this._basePath, this._rootPath);
			formattedAsset.alias = aliases ?? formattedAsset.alias ?? [formattedAsset.src];
			formattedAsset.src = this._appendDefaultSearchParams(formattedAsset.src);
			formattedAsset.data = {
				...assetData || {},
				...formattedAsset.data
			};
			formattedAsset.loadParser = loadParser ?? formattedAsset.loadParser;
			formattedAsset.parser = parser ?? formattedAsset.parser;
			formattedAsset.format = format ?? formattedAsset.format ?? getUrlExtension(formattedAsset.src);
			if (progressSize !== void 0) formattedAsset.progressSize = progressSize;
			return formattedAsset;
		}
	};
	/**
	* The prefix that denotes a URL is for a retina asset.
	* @default /@([0-9\.]+)x/
	* @example `@2x`
	*/
	Resolver.RETINA_PREFIX = /@([0-9\.]+)x/;
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/assets/utils/copySearchParams.mjs
var copySearchParams;
var init_copySearchParams = __esmMin((() => {
	copySearchParams = (targetUrl, sourceUrl) => {
		const searchParams = sourceUrl.split("?")[1];
		if (searchParams) targetUrl += `?${searchParams}`;
		return targetUrl;
	};
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/spritesheet/Spritesheet.mjs
var _Spritesheet, Spritesheet;
var init_Spritesheet = __esmMin((() => {
	init_Rectangle();
	init_TextureSource();
	init_Texture();
	_Spritesheet = class _Spritesheet {
		constructor(optionsOrTexture, arg1) {
			/** For multi-packed spritesheets, this contains a reference to all the other spritesheets it depends on. */
			this.linkedSheets = [];
			let options = optionsOrTexture;
			if (optionsOrTexture?.source instanceof TextureSource) options = {
				texture: optionsOrTexture,
				data: arg1
			};
			const { texture, data, cachePrefix = "" } = options;
			this.cachePrefix = cachePrefix;
			this._texture = texture instanceof Texture ? texture : null;
			this.textureSource = texture.source;
			this.textures = {};
			this.animations = {};
			this.data = data;
			const metaResolution = parseFloat(data.meta.scale);
			if (metaResolution) {
				this.resolution = metaResolution;
				texture.source.resolution = this.resolution;
			} else this.resolution = texture.source._resolution;
			this._frames = this.data.frames;
			this._frameKeys = Object.keys(this._frames);
			this._batchIndex = 0;
			this._callback = null;
		}
		/**
		* Parse spritesheet from loaded data. This is done asynchronously
		* to prevent creating too many Texture within a single process.
		*/
		parse() {
			return new Promise((resolve) => {
				this._callback = resolve;
				this._batchIndex = 0;
				if (this._frameKeys.length <= _Spritesheet.BATCH_SIZE) {
					this._processFrames(0);
					this._processAnimations();
					this._parseComplete();
				} else this._nextBatch();
			});
		}
		/**
		* Parse spritesheet from loaded data. This is done synchronously
		* and is only suitable for smaller spritesheets (less than ~1000 frames)
		* or may cause too many Texture within a single process. However, synchronous parsing may be
		* more convenient since the called does not need to be asynchronous and is safe for
		* small-to-medium sized spritesheets.
		*
		* Other than being synchronous, `parseSync` is otherwise identical to `.parse()`.
		*/
		parseSync() {
			this._processFrames(0, true);
			this._processAnimations();
			return this.textures;
		}
		/**
		* Process a batch of frames
		* @param initialFrameIndex - The index of frame to start.
		* @param processAll - if true will process all frames in a single batch, ignoring BATCH_SIZE - this
		* is used for synchronous parsing.
		*/
		_processFrames(initialFrameIndex, processAll = false) {
			let frameIndex = initialFrameIndex;
			const maxFrames = processAll ? Infinity : _Spritesheet.BATCH_SIZE;
			while (frameIndex - initialFrameIndex < maxFrames && frameIndex < this._frameKeys.length) {
				const i = this._frameKeys[frameIndex];
				const data = this._frames[i];
				const rect = data.frame;
				if (rect) {
					let frame = null;
					let trim = null;
					const sourceSize = data.trimmed !== false && data.sourceSize ? data.sourceSize : data.frame;
					const orig = new Rectangle(0, 0, Math.floor(sourceSize.w) / this.resolution, Math.floor(sourceSize.h) / this.resolution);
					if (data.rotated) frame = new Rectangle(Math.floor(rect.x) / this.resolution, Math.floor(rect.y) / this.resolution, Math.floor(rect.h) / this.resolution, Math.floor(rect.w) / this.resolution);
					else frame = new Rectangle(Math.floor(rect.x) / this.resolution, Math.floor(rect.y) / this.resolution, Math.floor(rect.w) / this.resolution, Math.floor(rect.h) / this.resolution);
					if (data.trimmed !== false && data.spriteSourceSize) trim = new Rectangle(Math.floor(data.spriteSourceSize.x) / this.resolution, Math.floor(data.spriteSourceSize.y) / this.resolution, Math.floor(rect.w) / this.resolution, Math.floor(rect.h) / this.resolution);
					this.textures[i] = new Texture({
						source: this.textureSource,
						frame,
						orig,
						trim,
						rotate: data.rotated ? 2 : 0,
						defaultAnchor: data.anchor,
						defaultBorders: data.borders,
						label: i.toString()
					});
				}
				frameIndex++;
			}
		}
		/** Parse animations config. */
		_processAnimations() {
			const animations = this.data.animations || {};
			for (const animName in animations) {
				this.animations[animName] = [];
				for (let i = 0; i < animations[animName].length; i++) {
					const frameName = animations[animName][i];
					this.animations[animName].push(this.textures[frameName]);
				}
			}
		}
		/** The parse has completed. */
		_parseComplete() {
			const callback = this._callback;
			this._callback = null;
			this._batchIndex = 0;
			callback.call(this, this.textures);
		}
		/** Begin the next batch of textures. */
		_nextBatch() {
			this._processFrames(this._batchIndex * _Spritesheet.BATCH_SIZE);
			this._batchIndex++;
			setTimeout(() => {
				if (this._batchIndex * _Spritesheet.BATCH_SIZE < this._frameKeys.length) this._nextBatch();
				else {
					this._processAnimations();
					this._parseComplete();
				}
			}, 0);
		}
		/**
		* Destroy Spritesheet and don't use after this.
		* @param {boolean} [destroyBase=false] - Whether to destroy the base texture as well
		*/
		destroy(destroyBase = false) {
			for (const i in this.textures) this.textures[i].destroy();
			this._frames = null;
			this._frameKeys = null;
			this.data = null;
			this.textures = null;
			if (destroyBase) {
				this._texture?.destroy();
				this.textureSource.destroy();
			}
			this._texture = null;
			this.textureSource = null;
			this.linkedSheets = [];
		}
	};
	/**
	* The maximum number of Textures to build per process.
	* @advanced
	*/
	_Spritesheet.BATCH_SIZE = 1e3;
	Spritesheet = _Spritesheet;
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/spritesheet/spritesheetAsset.mjs
function getCacheableAssets(keys, asset, ignoreMultiPack) {
	const out = {};
	keys.forEach((key) => {
		out[key] = asset;
	});
	Object.keys(asset.textures).forEach((key) => {
		out[`${asset.cachePrefix}${key}`] = asset.textures[key];
	});
	if (!ignoreMultiPack) {
		const basePath = path.dirname(keys[0]);
		asset.linkedSheets.forEach((item, i) => {
			const out2 = getCacheableAssets([`${basePath}/${asset.data.meta.related_multi_packs[i]}`], item, true);
			Object.assign(out, out2);
		});
	}
	return out;
}
var validImages, spritesheetAsset;
var init_spritesheetAsset = __esmMin((() => {
	init_LoaderParser();
	init_Resolver();
	init_copySearchParams();
	init_Extensions();
	init_Texture();
	init_path();
	init_Spritesheet();
	validImages = [
		"jpg",
		"png",
		"jpeg",
		"avif",
		"webp",
		"basis",
		"etc2",
		"bc7",
		"bc6h",
		"bc5",
		"bc4",
		"bc3",
		"bc2",
		"bc1",
		"eac",
		"astc"
	];
	spritesheetAsset = {
		extension: ExtensionType.Asset,
		/** Handle the caching of the related Spritesheet Textures */
		cache: {
			test: (asset) => asset instanceof Spritesheet,
			getCacheableAssets: (keys, asset) => getCacheableAssets(keys, asset, false)
		},
		/** Resolve the resolution of the asset. */
		resolver: {
			extension: {
				type: ExtensionType.ResolveParser,
				name: "resolveSpritesheet"
			},
			test: (value) => {
				const split = value.split("?")[0].split(".");
				const extension = split.pop();
				const format = split.pop();
				return extension === "json" && validImages.includes(format);
			},
			parse: (value) => {
				const split = value.split(".");
				return {
					resolution: parseFloat(Resolver.RETINA_PREFIX.exec(value)?.[1] ?? "1"),
					format: split[split.length - 2],
					src: value
				};
			}
		},
		/**
		* Loader plugin that parses sprite sheets!
		* once the JSON has been loaded this checks to see if the JSON is spritesheet data.
		* If it is, we load the spritesheets image and parse the data into Spritesheet
		* All textures in the sprite sheet are then added to the cache
		*/
		loader: {
			/** used for deprecation purposes */
			name: "spritesheetLoader",
			id: "spritesheet",
			extension: {
				type: ExtensionType.LoadParser,
				priority: LoaderParserPriority.Normal,
				name: "spritesheetLoader"
			},
			async testParse(asset, options) {
				return path.extname(options.src).toLowerCase() === ".json" && !!asset.frames;
			},
			async parse(asset, options, loader) {
				const { texture: imageTexture, imageFilename, textureOptions, cachePrefix } = options?.data ?? {};
				let basePath = path.dirname(options.src);
				if (basePath && basePath.lastIndexOf("/") !== basePath.length - 1) basePath += "/";
				let texture;
				if (imageTexture instanceof Texture) texture = imageTexture;
				else {
					const imagePath = copySearchParams(basePath + (imageFilename ?? asset.meta.image), options.src);
					texture = (await loader.load([{
						src: imagePath,
						data: textureOptions
					}]))[imagePath];
				}
				const spritesheet = new Spritesheet({
					texture: texture.source,
					data: asset,
					cachePrefix
				});
				await spritesheet.parse();
				const multiPacks = asset?.meta?.related_multi_packs;
				if (Array.isArray(multiPacks)) {
					const promises = [];
					for (const item of multiPacks) {
						if (typeof item !== "string") continue;
						let itemUrl = basePath + item;
						if (options.data?.ignoreMultiPack) continue;
						itemUrl = copySearchParams(itemUrl, options.src);
						promises.push(loader.load({
							src: itemUrl,
							data: {
								textureOptions,
								ignoreMultiPack: true
							}
						}));
					}
					const res = await Promise.all(promises);
					spritesheet.linkedSheets = res;
					res.forEach((item) => {
						item.linkedSheets = [spritesheet].concat(spritesheet.linkedSheets.filter((sp) => sp !== item));
					});
				}
				return spritesheet;
			},
			async unload(spritesheet, _resolvedAsset, loader) {
				await loader.unload(spritesheet.textureSource._sourceOrigin);
				spritesheet.destroy(false);
			}
		}
	};
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/spritesheet/init.mjs
var init_init$2 = __esmMin((() => {
	init_Extensions();
	init_spritesheetAsset();
	extensions.add(spritesheetAsset);
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/utils/data/updateQuadBounds.mjs
function updateQuadBounds(bounds, anchor, texture) {
	const { width, height } = texture.orig;
	const trim = texture.trim;
	if (trim) {
		const sourceWidth = trim.width;
		const sourceHeight = trim.height;
		bounds.minX = trim.x - anchor._x * width;
		bounds.maxX = bounds.minX + sourceWidth;
		bounds.minY = trim.y - anchor._y * height;
		bounds.maxY = bounds.minY + sourceHeight;
	} else {
		bounds.minX = -anchor._x * width;
		bounds.maxX = bounds.minX + width;
		bounds.minY = -anchor._y * height;
		bounds.maxY = bounds.minY + height;
	}
}
var init_updateQuadBounds = __esmMin((() => {}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/scene/sprite/Sprite.mjs
var Sprite;
var init_Sprite = __esmMin((() => {
	init_ObservablePoint();
	init_Texture();
	init_updateQuadBounds();
	init_deprecation();
	init_ViewContainer();
	Sprite = class Sprite extends ViewContainer {
		/**
		* @param options - The options for creating the sprite.
		*/
		constructor(options = Texture.EMPTY) {
			if (options instanceof Texture) options = { texture: options };
			const { texture = Texture.EMPTY, anchor, roundPixels, width, height, ...rest } = options;
			super({
				label: "Sprite",
				...rest
			});
			/** @internal */
			this.renderPipeId = "sprite";
			/** @internal */
			this.batched = true;
			this._visualBounds = {
				minX: 0,
				maxX: 1,
				minY: 0,
				maxY: 0
			};
			this._anchor = new ObservablePoint({ _onUpdate: () => {
				this.onViewUpdate();
			} });
			if (anchor) this.anchor = anchor;
			else if (texture.defaultAnchor) this.anchor = texture.defaultAnchor;
			this.texture = texture;
			this.allowChildren = false;
			this.roundPixels = roundPixels ?? false;
			if (width !== void 0) this.width = width;
			if (height !== void 0) this.height = height;
		}
		/**
		* Creates a new sprite based on a source texture, image, video, or canvas element.
		* This is a convenience method that automatically creates and manages textures.
		* @example
		* ```ts
		* // Create from path or URL
		* const sprite = Sprite.from('assets/image.png');
		*
		* // Create from existing texture
		* const sprite = Sprite.from(texture);
		*
		* // Create from canvas
		* const canvas = document.createElement('canvas');
		* const sprite = Sprite.from(canvas, true); // Skip caching new texture
		* ```
		* @param source - The source to create the sprite from. Can be a path to an image, a texture,
		* or any valid texture source (canvas, video, etc.)
		* @param skipCache - Whether to skip adding to the texture cache when creating a new texture
		* @returns A new sprite based on the source
		* @see {@link Texture.from} For texture creation details
		* @see {@link Assets} For asset loading and management
		*/
		static from(source, skipCache = false) {
			if (source instanceof Texture) return new Sprite(source);
			return new Sprite(Texture.from(source, skipCache));
		}
		set texture(value) {
			value || (value = Texture.EMPTY);
			const currentTexture = this._texture;
			if (currentTexture === value) return;
			if (currentTexture && currentTexture.dynamic) currentTexture.off("update", this.onViewUpdate, this);
			if (value.dynamic) value.on("update", this.onViewUpdate, this);
			this._texture = value;
			if (this._width) this._setWidth(this._width, this._texture.orig.width);
			if (this._height) this._setHeight(this._height, this._texture.orig.height);
			this.onViewUpdate();
		}
		/**
		* The texture that is displayed by the sprite. When changed, automatically updates
		* the sprite dimensions and manages texture event listeners.
		* @example
		* ```ts
		* // Create sprite with texture
		* const sprite = new Sprite({
		*     texture: Texture.from('sprite.png')
		* });
		*
		* // Update texture
		* sprite.texture = Texture.from('newSprite.png');
		*
		* // Use texture from spritesheet
		* const sheet = await Assets.load('spritesheet.json');
		* sprite.texture = sheet.textures['frame1.png'];
		*
		* // Reset to empty texture
		* sprite.texture = Texture.EMPTY;
		* ```
		* @see {@link Texture} For texture creation and management
		* @see {@link Assets} For asset loading
		*/
		get texture() {
			return this._texture;
		}
		/**
		* The bounds of the sprite, taking into account the texture's trim area.
		* @example
		* ```ts
		* const texture = new Texture({
		*     source: new TextureSource({ width: 300, height: 300 }),
		*     frame: new Rectangle(196, 66, 58, 56),
		*     trim: new Rectangle(4, 4, 58, 56),
		*     orig: new Rectangle(0, 0, 64, 64),
		*     rotate: 2,
		* });
		* const sprite = new Sprite(texture);
		* const visualBounds = sprite.visualBounds;
		* // console.log(visualBounds); // { minX: -4, maxX: 62, minY: -4, maxY: 60 }
		*/
		get visualBounds() {
			updateQuadBounds(this._visualBounds, this._anchor, this._texture);
			return this._visualBounds;
		}
		/**
		* @deprecated
		* @ignore
		*/
		get sourceBounds() {
			deprecation("8.6.1", "Sprite.sourceBounds is deprecated, use visualBounds instead.");
			return this.visualBounds;
		}
		/** @private */
		updateBounds() {
			const anchor = this._anchor;
			const texture = this._texture;
			const bounds = this._bounds;
			const { width, height } = texture.orig;
			bounds.minX = -anchor._x * width;
			bounds.maxX = bounds.minX + width;
			bounds.minY = -anchor._y * height;
			bounds.maxY = bounds.minY + height;
		}
		/**
		* Destroys this sprite renderable and optionally its texture.
		* @param options - Options parameter. A boolean will act as if all options
		*  have been set to that value
		* @example
		* sprite.destroy();
		* sprite.destroy(true);
		* sprite.destroy({ texture: true, textureSource: true });
		*/
		destroy(options = false) {
			super.destroy(options);
			if (typeof options === "boolean" ? options : options?.texture) {
				const destroyTextureSource = typeof options === "boolean" ? options : options?.textureSource;
				this._texture.destroy(destroyTextureSource);
			}
			this._texture = null;
			this._visualBounds = null;
			this._bounds = null;
			this._anchor = null;
		}
		/**
		* The anchor sets the origin point of the sprite. The default value is taken from the {@link Texture}
		* and passed to the constructor.
		*
		* - The default is `(0,0)`, this means the sprite's origin is the top left.
		* - Setting the anchor to `(0.5,0.5)` means the sprite's origin is centered.
		* - Setting the anchor to `(1,1)` would mean the sprite's origin point will be the bottom right corner.
		*
		* If you pass only single parameter, it will set both x and y to the same value as shown in the example below.
		* @example
		* ```ts
		* // Center the anchor point
		* sprite.anchor = 0.5; // Sets both x and y to 0.5
		* sprite.position.set(400, 300); // Sprite will be centered at this position
		*
		* // Set specific x/y anchor points
		* sprite.anchor = {
		*     x: 1, // Right edge
		*     y: 0  // Top edge
		* };
		*
		* // Using individual coordinates
		* sprite.anchor.set(0.5, 1); // Center-bottom
		*
		* // For rotation around center
		* sprite.anchor.set(0.5);
		* sprite.rotation = Math.PI / 4; // 45 degrees around center
		*
		* // For scaling from center
		* sprite.anchor.set(0.5);
		* sprite.scale.set(2); // Scales from center point
		* ```
		*/
		get anchor() {
			return this._anchor;
		}
		set anchor(value) {
			typeof value === "number" ? this._anchor.set(value) : this._anchor.copyFrom(value);
		}
		/**
		* The width of the sprite, setting this will actually modify the scale to achieve the value set.
		* @example
		* ```ts
		* // Set width directly
		* sprite.width = 200;
		* console.log(sprite.scale.x); // Scale adjusted to match width
		*
		* // Set width while preserving aspect ratio
		* const ratio = sprite.height / sprite.width;
		* sprite.width = 300;
		* sprite.height = 300 * ratio;
		*
		* // For better performance when setting both width and height
		* sprite.setSize(300, 400); // Avoids recalculating bounds twice
		*
		* // Reset to original texture size
		* sprite.width = sprite.texture.orig.width;
		* ```
		*/
		get width() {
			return Math.abs(this.scale.x) * this._texture.orig.width;
		}
		set width(value) {
			this._setWidth(value, this._texture.orig.width);
			this._width = value;
		}
		/**
		* The height of the sprite, setting this will actually modify the scale to achieve the value set.
		* @example
		* ```ts
		* // Set height directly
		* sprite.height = 150;
		* console.log(sprite.scale.y); // Scale adjusted to match height
		*
		* // Set height while preserving aspect ratio
		* const ratio = sprite.width / sprite.height;
		* sprite.height = 200;
		* sprite.width = 200 * ratio;
		*
		* // For better performance when setting both width and height
		* sprite.setSize(300, 400); // Avoids recalculating bounds twice
		*
		* // Reset to original texture size
		* sprite.height = sprite.texture.orig.height;
		* ```
		*/
		get height() {
			return Math.abs(this.scale.y) * this._texture.orig.height;
		}
		set height(value) {
			this._setHeight(value, this._texture.orig.height);
			this._height = value;
		}
		/**
		* Retrieves the size of the Sprite as a [Size]{@link Size} object based on the texture dimensions and scale.
		* This is faster than getting width and height separately as it only calculates the bounds once.
		* @example
		* ```ts
		* // Basic size retrieval
		* const sprite = new Sprite(Texture.from('sprite.png'));
		* const size = sprite.getSize();
		* console.log(`Size: ${size.width}x${size.height}`);
		*
		* // Reuse existing size object
		* const reuseSize = { width: 0, height: 0 };
		* sprite.getSize(reuseSize);
		* ```
		* @param out - Optional object to store the size in, to avoid allocating a new object
		* @returns The size of the Sprite
		* @see {@link Sprite#width} For getting just the width
		* @see {@link Sprite#height} For getting just the height
		* @see {@link Sprite#setSize} For setting both width and height
		*/
		getSize(out) {
			out || (out = {});
			out.width = Math.abs(this.scale.x) * this._texture.orig.width;
			out.height = Math.abs(this.scale.y) * this._texture.orig.height;
			return out;
		}
		/**
		* Sets the size of the Sprite to the specified width and height.
		* This is faster than setting width and height separately as it only recalculates bounds once.
		* @example
		* ```ts
		* // Basic size setting
		* const sprite = new Sprite(Texture.from('sprite.png'));
		* sprite.setSize(100, 200); // Width: 100, Height: 200
		*
		* // Set uniform size
		* sprite.setSize(100); // Sets both width and height to 100
		*
		* // Set size with object
		* sprite.setSize({
		*     width: 200,
		*     height: 300
		* });
		*
		* // Reset to texture size
		* sprite.setSize(
		*     sprite.texture.orig.width,
		*     sprite.texture.orig.height
		* );
		* ```
		* @param value - This can be either a number or a {@link Size} object
		* @param height - The height to set. Defaults to the value of `width` if not provided
		* @see {@link Sprite#width} For setting width only
		* @see {@link Sprite#height} For setting height only
		* @see {@link Sprite#texture} For the source dimensions
		*/
		setSize(value, height) {
			if (typeof value === "object") {
				height = value.height ?? value.width;
				value = value.width;
			} else height ?? (height = value);
			value !== void 0 && this._setWidth(value, this._texture.orig.width);
			height !== void 0 && this._setHeight(height, this._texture.orig.height);
		}
	};
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/rendering/mask/utils/addMaskBounds.mjs
function addMaskBounds(mask, bounds, skipUpdateTransform) {
	const boundsToMask = tempBounds$1;
	mask.measurable = true;
	getGlobalBounds(mask, skipUpdateTransform, boundsToMask);
	bounds.addBoundsMask(boundsToMask);
	mask.measurable = false;
}
var tempBounds$1;
var init_addMaskBounds = __esmMin((() => {
	init_Bounds();
	init_getGlobalBounds();
	tempBounds$1 = new Bounds();
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/rendering/mask/utils/addMaskLocalBounds.mjs
function addMaskLocalBounds(mask, bounds, localRoot) {
	const boundsToMask = boundsPool.get();
	mask.measurable = true;
	const tempMatrix = matrixPool.get().identity();
	getLocalBounds(mask, boundsToMask, getMatrixRelativeToParent(mask, localRoot, tempMatrix));
	mask.measurable = false;
	bounds.addBoundsMask(boundsToMask);
	matrixPool.return(tempMatrix);
	boundsPool.return(boundsToMask);
}
function getMatrixRelativeToParent(target, root, matrix) {
	if (!target) {
		warn("Mask bounds, renderable is not inside the root container");
		return matrix;
	}
	if (target !== root) {
		getMatrixRelativeToParent(target.parent, root, matrix);
		target.updateLocalTransform();
		matrix.append(target.localTransform);
	}
	return matrix;
}
var init_addMaskLocalBounds = __esmMin((() => {
	init_getLocalBounds();
	init_matrixAndBoundsPool();
	init_warn();
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/rendering/mask/alpha/AlphaMask.mjs
var AlphaMask;
var init_AlphaMask = __esmMin((() => {
	init_Extensions();
	init_Sprite();
	init_addMaskBounds();
	init_addMaskLocalBounds();
	AlphaMask = class {
		constructor(options) {
			this.priority = 0;
			this.inverse = false;
			this.channel = "red";
			this.pipe = "alphaMask";
			if (options?.mask) this.init(options.mask);
		}
		init(mask) {
			this.mask = mask;
			this.renderMaskToTexture = !(mask instanceof Sprite);
			this.mask.renderable = this.renderMaskToTexture;
			this.mask.includeInBuild = !this.renderMaskToTexture;
			this.mask.measurable = false;
		}
		reset() {
			if (this.mask === null) return;
			this.mask.measurable = true;
			this.mask = null;
		}
		addBounds(bounds, skipUpdateTransform) {
			if (!this.inverse) addMaskBounds(this.mask, bounds, skipUpdateTransform);
		}
		addLocalBounds(bounds, localRoot) {
			addMaskLocalBounds(this.mask, bounds, localRoot);
		}
		containsPoint(point, hitTestFn) {
			const mask = this.mask;
			return hitTestFn(mask, point);
		}
		destroy() {
			this.reset();
		}
		static test(mask) {
			return mask instanceof Sprite;
		}
	};
	AlphaMask.extension = ExtensionType.MaskEffect;
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/rendering/mask/color/ColorMask.mjs
var ColorMask;
var init_ColorMask = __esmMin((() => {
	init_Extensions();
	ColorMask = class {
		constructor(options) {
			this.priority = 0;
			this.pipe = "colorMask";
			if (options?.mask) this.init(options.mask);
		}
		init(mask) {
			this.mask = mask;
		}
		destroy() {}
		static test(mask) {
			return typeof mask === "number";
		}
	};
	ColorMask.extension = ExtensionType.MaskEffect;
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/rendering/mask/stencil/StencilMask.mjs
var StencilMask;
var init_StencilMask = __esmMin((() => {
	init_Extensions();
	init_Container();
	init_addMaskBounds();
	init_addMaskLocalBounds();
	StencilMask = class {
		constructor(options) {
			this.priority = 0;
			this.pipe = "stencilMask";
			if (options?.mask) this.init(options.mask);
		}
		init(mask) {
			this.mask = mask;
			this.mask.includeInBuild = false;
			this.mask.measurable = false;
		}
		reset() {
			if (this.mask === null) return;
			this.mask.measurable = true;
			this.mask.includeInBuild = true;
			this.mask = null;
		}
		addBounds(bounds, skipUpdateTransform) {
			addMaskBounds(this.mask, bounds, skipUpdateTransform);
		}
		addLocalBounds(bounds, localRoot) {
			addMaskLocalBounds(this.mask, bounds, localRoot);
		}
		containsPoint(point, hitTestFn) {
			const mask = this.mask;
			return hitTestFn(mask, point);
		}
		destroy() {
			this.reset();
		}
		static test(mask) {
			return mask instanceof Container;
		}
	};
	StencilMask.extension = ExtensionType.MaskEffect;
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/rendering/renderers/shared/texture/sources/CanvasSource.mjs
var CanvasSource;
var init_CanvasSource = __esmMin((() => {
	init_adapter();
	init_Extensions();
	init_TextureSource();
	CanvasSource = class extends TextureSource {
		constructor(options) {
			if (!options.resource) options.resource = DOMAdapter.get().createCanvas();
			if (!options.width) {
				options.width = options.resource.width;
				if (!options.autoDensity) options.width /= options.resolution;
			}
			if (!options.height) {
				options.height = options.resource.height;
				if (!options.autoDensity) options.height /= options.resolution;
			}
			super(options);
			this.uploadMethodId = "image";
			this.autoDensity = options.autoDensity;
			this.resizeCanvas();
			this.transparent = !!options.transparent;
		}
		resizeCanvas() {
			if (this.autoDensity && "style" in this.resource) {
				this.resource.style.width = `${this.width}px`;
				this.resource.style.height = `${this.height}px`;
			}
			if (this.resource.width !== this.pixelWidth || this.resource.height !== this.pixelHeight) {
				this.resource.width = this.pixelWidth;
				this.resource.height = this.pixelHeight;
			}
		}
		resize(width = this.width, height = this.height, resolution = this._resolution) {
			const didResize = super.resize(width, height, resolution);
			if (didResize) this.resizeCanvas();
			return didResize;
		}
		static test(resource) {
			return globalThis.HTMLCanvasElement && resource instanceof HTMLCanvasElement || globalThis.OffscreenCanvas && resource instanceof OffscreenCanvas;
		}
		/**
		* Returns the 2D rendering context for the canvas.
		* Caches the context after creating it.
		* @returns The 2D rendering context of the canvas.
		*/
		get context2D() {
			return this._context2D || (this._context2D = this.resource.getContext("2d"));
		}
	};
	CanvasSource.extension = ExtensionType.TextureSource;
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/rendering/renderers/shared/texture/sources/ImageSource.mjs
var ImageSource;
var init_ImageSource = __esmMin((() => {
	init_Extensions();
	init_TextureSource();
	ImageSource = class extends TextureSource {
		constructor(options) {
			super(options);
			this.uploadMethodId = "image";
			this.autoGarbageCollect = true;
		}
		static test(resource) {
			return globalThis.HTMLImageElement && resource instanceof HTMLImageElement || typeof ImageBitmap !== "undefined" && resource instanceof ImageBitmap || globalThis.VideoFrame && resource instanceof VideoFrame;
		}
	};
	ImageSource.extension = ExtensionType.TextureSource;
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/utils/browser/detectVideoAlphaMode.mjs
async function detectVideoAlphaMode() {
	promise ?? (promise = (async () => {
		const gl = DOMAdapter.get().createCanvas(1, 1).getContext("webgl");
		if (!gl) return "premultiply-alpha-on-upload";
		const video = await new Promise((resolve) => {
			const video2 = document.createElement("video");
			video2.onloadeddata = () => resolve(video2);
			video2.onerror = () => resolve(null);
			video2.autoplay = false;
			video2.crossOrigin = "anonymous";
			video2.preload = "auto";
			video2.src = "data:video/webm;base64,GkXfo59ChoEBQveBAULygQRC84EIQoKEd2VibUKHgQJChYECGFOAZwEAAAAAAAHTEU2bdLpNu4tTq4QVSalmU6yBoU27i1OrhBZUrmtTrIHGTbuMU6uEElTDZ1OsggEXTbuMU6uEHFO7a1OsggG97AEAAAAAAABZAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVSalmoCrXsYMPQkBNgIRMYXZmV0GETGF2ZkSJiEBEAAAAAAAAFlSua8yuAQAAAAAAAEPXgQFzxYgAAAAAAAAAAZyBACK1nIN1bmSIgQCGhVZfVlA5g4EBI+ODhAJiWgDglLCBArqBApqBAlPAgQFVsIRVuYEBElTDZ9Vzc9JjwItjxYgAAAAAAAAAAWfInEWjh0VOQ09ERVJEh49MYXZjIGxpYnZweC12cDlnyKJFo4hEVVJBVElPTkSHlDAwOjAwOjAwLjA0MDAwMDAwMAAAH0O2dcfngQCgwqGggQAAAIJJg0IAABAAFgA4JBwYSgAAICAAEb///4r+AAB1oZ2mm+6BAaWWgkmDQgAAEAAWADgkHBhKAAAgIABIQBxTu2uRu4+zgQC3iveBAfGCAXHwgQM=";
			video2.load();
		});
		if (!video) return "premultiply-alpha-on-upload";
		const texture = gl.createTexture();
		gl.bindTexture(gl.TEXTURE_2D, texture);
		const framebuffer = gl.createFramebuffer();
		gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
		gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
		gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
		gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
		gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
		const pixel = /* @__PURE__ */ new Uint8Array(4);
		gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
		gl.deleteFramebuffer(framebuffer);
		gl.deleteTexture(texture);
		gl.getExtension("WEBGL_lose_context")?.loseContext();
		return pixel[0] <= pixel[3] ? "premultiplied-alpha" : "premultiply-alpha-on-upload";
	})());
	return promise;
}
var promise;
var init_detectVideoAlphaMode = __esmMin((() => {
	init_adapter();
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/rendering/renderers/shared/texture/sources/VideoSource.mjs
var _VideoSource, VideoSource;
var init_VideoSource = __esmMin((() => {
	init_Extensions();
	init_Ticker();
	init_detectVideoAlphaMode();
	init_TextureSource();
	_VideoSource = class _VideoSource extends TextureSource {
		constructor(options) {
			super(options);
			/** Whether or not the video is ready to play. */
			this.isReady = false;
			/** The upload method for this texture. */
			this.uploadMethodId = "video";
			options = {
				..._VideoSource.defaultOptions,
				...options
			};
			this._autoUpdate = true;
			this._isConnectedToTicker = false;
			this._updateFPS = options.updateFPS || 0;
			this._msToNextUpdate = 0;
			this.autoPlay = options.autoPlay !== false;
			this.alphaMode = options.alphaMode ?? "premultiply-alpha-on-upload";
			this._videoFrameRequestCallback = this._videoFrameRequestCallback.bind(this);
			this._videoFrameRequestCallbackHandle = null;
			this._load = null;
			this._resolve = null;
			this._reject = null;
			this._onCanPlay = this._onCanPlay.bind(this);
			this._onCanPlayThrough = this._onCanPlayThrough.bind(this);
			this._onError = this._onError.bind(this);
			this._onPlayStart = this._onPlayStart.bind(this);
			this._onPlayStop = this._onPlayStop.bind(this);
			this._onSeeked = this._onSeeked.bind(this);
			this._onLoadedMetadata = this._onLoadedMetadata.bind(this);
			if (options.autoLoad !== false) this.load();
		}
		/** Update the video frame if the source is not destroyed and meets certain conditions. */
		updateFrame() {
			if (this.destroyed) return;
			if (this._updateFPS) {
				const elapsedMS = Ticker.shared.elapsedMS * this.resource.playbackRate;
				this._msToNextUpdate = Math.floor(this._msToNextUpdate - elapsedMS);
			}
			if (!this._updateFPS || this._msToNextUpdate <= 0) this._msToNextUpdate = this._updateFPS ? Math.floor(1e3 / this._updateFPS) : 0;
			if (this.isValid) this.update();
		}
		/** Callback to update the video frame and potentially request the next frame update. */
		_videoFrameRequestCallback() {
			this.updateFrame();
			if (this.destroyed) this._videoFrameRequestCallbackHandle = null;
			else this._videoFrameRequestCallbackHandle = this.resource.requestVideoFrameCallback(this._videoFrameRequestCallback);
		}
		/**
		* Checks if the resource has valid dimensions.
		* @returns {boolean} True if width and height are set, otherwise false.
		*/
		get isValid() {
			return !!this.resource.videoWidth && !!this.resource.videoHeight;
		}
		/**
		* Start preloading the video resource.
		* @returns {Promise<this>} Handle the validate event
		*/
		async load() {
			if (this._load) return this._load;
			const source = this.resource;
			const options = this.options;
			if ((source.readyState === source.HAVE_ENOUGH_DATA || source.readyState === source.HAVE_FUTURE_DATA) && source.width && source.height) source.complete = true;
			source.addEventListener("play", this._onPlayStart);
			source.addEventListener("pause", this._onPlayStop);
			source.addEventListener("seeked", this._onSeeked);
			if (!this._isSourceReady()) {
				if (!options.preload) source.addEventListener("canplay", this._onCanPlay);
				source.addEventListener("canplaythrough", this._onCanPlayThrough);
				source.addEventListener("error", this._onError, true);
			} else this._mediaReady();
			if (!this.isValid) source.addEventListener("loadedmetadata", this._onLoadedMetadata);
			this.alphaMode = await detectVideoAlphaMode();
			this._load = new Promise((resolve, reject) => {
				if (this.isValid) resolve(this);
				else {
					this._resolve = resolve;
					this._reject = reject;
					if (options.preloadTimeoutMs !== void 0) this._preloadTimeout = setTimeout(() => {
						this._onError(new ErrorEvent(`Preload exceeded timeout of ${options.preloadTimeoutMs}ms`));
					});
					source.load();
				}
			});
			return this._load;
		}
		/**
		* Handle video error events.
		* @param event - The error event
		*/
		_onError(event) {
			this.resource.removeEventListener("error", this._onError, true);
			this.emit("error", event);
			if (this._reject) {
				this._reject(event);
				this._reject = null;
				this._resolve = null;
			}
		}
		/**
		* Checks if the underlying source is playing.
		* @returns True if playing.
		*/
		_isSourcePlaying() {
			const source = this.resource;
			return !source.paused && !source.ended;
		}
		/**
		* Checks if the underlying source is ready for playing.
		* @returns True if ready.
		*/
		_isSourceReady() {
			return this.resource.readyState > 2;
		}
		/** Runs the update loop when the video is ready to play. */
		_onPlayStart() {
			this._configureAutoUpdate();
		}
		/** Stops the update loop when a pause event is triggered. */
		_onPlayStop() {
			this._configureAutoUpdate();
		}
		/** Handles behavior when the video completes seeking to the current playback position. */
		_onSeeked() {
			if (this._autoUpdate && !this._isSourcePlaying()) {
				this._msToNextUpdate = 0;
				this.updateFrame();
				this._msToNextUpdate = 0;
			}
		}
		/** When intrinsic size becomes known after play / canplay (common with MediaStream). */
		_onLoadedMetadata() {
			if (!this.isValid) return;
			this._mediaReady();
		}
		_onCanPlay() {
			this.resource.removeEventListener("canplay", this._onCanPlay);
			this._mediaReady();
		}
		_onCanPlayThrough() {
			this.resource.removeEventListener("canplaythrough", this._onCanPlayThrough);
			if (this._preloadTimeout) {
				clearTimeout(this._preloadTimeout);
				this._preloadTimeout = void 0;
			}
			this._mediaReady();
		}
		/** Fired when the video is loaded and ready to play. */
		_mediaReady() {
			const source = this.resource;
			if (this.isValid) {
				this.isReady = true;
				this.resize(source.videoWidth, source.videoHeight);
			}
			this._msToNextUpdate = 0;
			this.updateFrame();
			this._msToNextUpdate = 0;
			if (this._resolve && this.isValid) {
				this._resolve(this);
				this._resolve = null;
				this._reject = null;
			}
			if (this._isSourcePlaying()) this._onPlayStart();
			else if (this.autoPlay) this.resource.play();
		}
		/** Cleans up resources and event listeners associated with this texture. */
		destroy() {
			this._configureAutoUpdate();
			const source = this.resource;
			if (source) {
				source.removeEventListener("play", this._onPlayStart);
				source.removeEventListener("pause", this._onPlayStop);
				source.removeEventListener("seeked", this._onSeeked);
				source.removeEventListener("canplay", this._onCanPlay);
				source.removeEventListener("canplaythrough", this._onCanPlayThrough);
				source.removeEventListener("loadedmetadata", this._onLoadedMetadata);
				source.removeEventListener("error", this._onError, true);
				source.pause();
				source.src = "";
				source.load();
			}
			super.destroy();
		}
		/** Should the base texture automatically update itself, set to true by default. */
		get autoUpdate() {
			return this._autoUpdate;
		}
		set autoUpdate(value) {
			if (value !== this._autoUpdate) {
				this._autoUpdate = value;
				this._configureAutoUpdate();
			}
		}
		/**
		* How many times a second to update the texture from the video.
		* Leave at 0 to update at every render.
		* A lower fps can help performance, as updating the texture at 60fps on a 30ps video may not be efficient.
		*/
		get updateFPS() {
			return this._updateFPS;
		}
		set updateFPS(value) {
			if (value !== this._updateFPS) {
				this._updateFPS = value;
				this._configureAutoUpdate();
			}
		}
		/**
		* Configures the updating mechanism based on the current state and settings.
		*
		* This method decides between using the browser's native video frame callback or a custom ticker
		* for updating the video frame. It ensures optimal performance and responsiveness
		* based on the video's state, playback status, and the desired frames-per-second setting.
		*
		* - If `_autoUpdate` is enabled and the video source is playing:
		*   - It will prefer the native video frame callback if available and no specific FPS is set.
		*   - Otherwise, it will use a custom ticker for manual updates.
		* - If `_autoUpdate` is disabled or the video isn't playing, any active update mechanisms are halted.
		*/
		_configureAutoUpdate() {
			if (this._autoUpdate && this._isSourcePlaying()) {
				if (!this._updateFPS && this.resource.requestVideoFrameCallback) {
					if (this._isConnectedToTicker) {
						Ticker.shared.remove(this.updateFrame, this);
						this._isConnectedToTicker = false;
						this._msToNextUpdate = 0;
					}
					if (this._videoFrameRequestCallbackHandle === null) this._videoFrameRequestCallbackHandle = this.resource.requestVideoFrameCallback(this._videoFrameRequestCallback);
				} else {
					if (this._videoFrameRequestCallbackHandle !== null) {
						this.resource.cancelVideoFrameCallback(this._videoFrameRequestCallbackHandle);
						this._videoFrameRequestCallbackHandle = null;
					}
					if (!this._isConnectedToTicker) {
						Ticker.shared.add(this.updateFrame, this);
						this._isConnectedToTicker = true;
						this._msToNextUpdate = 0;
					}
				}
			} else {
				if (this._videoFrameRequestCallbackHandle !== null) {
					this.resource.cancelVideoFrameCallback(this._videoFrameRequestCallbackHandle);
					this._videoFrameRequestCallbackHandle = null;
				}
				if (this._isConnectedToTicker) {
					Ticker.shared.remove(this.updateFrame, this);
					this._isConnectedToTicker = false;
					this._msToNextUpdate = 0;
				}
			}
		}
		static test(resource) {
			return globalThis.HTMLVideoElement && resource instanceof HTMLVideoElement;
		}
	};
	_VideoSource.extension = ExtensionType.TextureSource;
	/** The default options for video sources. */
	_VideoSource.defaultOptions = {
		...TextureSource.defaultOptions,
		/** If true, the video will start loading immediately. */
		autoLoad: true,
		/** If true, the video will start playing as soon as it is loaded. */
		autoPlay: true,
		/** The number of times a second to update the texture from the video. Leave at 0 to update at every render. */
		updateFPS: 0,
		/** If true, the video will be loaded with the `crossorigin` attribute. */
		crossorigin: true,
		/** If true, the video will loop when it ends. */
		loop: false,
		/** If true, the video will be muted. */
		muted: true,
		/** If true, the video will play inline. */
		playsinline: true,
		/** If true, the video will be preloaded. */
		preload: false
	};
	/**
	* Map of video MIME types that can't be directly derived from file extensions.
	* @readonly
	*/
	_VideoSource.MIME_TYPES = {
		ogv: "video/ogg",
		mov: "video/quicktime",
		m4v: "video/mp4"
	};
	VideoSource = _VideoSource;
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/assets/cache/Cache.mjs
var CacheClass, Cache;
var init_Cache = __esmMin((() => {
	init_warn();
	init_convertToList();
	CacheClass = class {
		constructor() {
			this._parsers = [];
			this._cache = /* @__PURE__ */ new Map();
			this._cacheMap = /* @__PURE__ */ new Map();
		}
		/** Clear all entries. */
		reset() {
			this._cacheMap.clear();
			this._cache.clear();
		}
		/**
		* Check if the key exists
		* @param key - The key to check
		*/
		has(key) {
			return this._cache.has(key);
		}
		/**
		* Fetch entry by key
		* @param key - The key of the entry to get
		*/
		get(key) {
			const result = this._cache.get(key);
			if (!result) warn(`[Assets] Asset id ${key} was not found in the Cache`);
			return result;
		}
		/**
		* Set a value by key or keys name
		* @param key - The key or keys to set
		* @param value - The value to store in the cache or from which cacheable assets will be derived.
		*/
		set(key, value) {
			const keys = convertToList(key);
			let cacheableAssets;
			for (let i = 0; i < this.parsers.length; i++) {
				const parser = this.parsers[i];
				if (parser.test(value)) {
					cacheableAssets = parser.getCacheableAssets(keys, value);
					break;
				}
			}
			const cacheableMap = new Map(Object.entries(cacheableAssets || {}));
			if (!cacheableAssets) keys.forEach((key2) => {
				cacheableMap.set(key2, value);
			});
			const cacheKeys = [...cacheableMap.keys()];
			const cachedAssets = {
				cacheKeys,
				keys
			};
			keys.forEach((key2) => {
				this._cacheMap.set(key2, cachedAssets);
			});
			cacheKeys.forEach((key2) => {
				const val = cacheableAssets ? cacheableAssets[key2] : value;
				if (this._cache.has(key2) && this._cache.get(key2) !== val) warn("[Cache] already has key:", key2);
				this._cache.set(key2, cacheableMap.get(key2));
			});
		}
		/**
		* Remove entry by key
		*
		* This function will also remove any associated alias from the cache also.
		* @param key - The key of the entry to remove
		*/
		remove(key) {
			if (!this._cacheMap.has(key)) {
				warn(`[Assets] Asset id ${key} was not found in the Cache`);
				return;
			}
			const cacheMap = this._cacheMap.get(key);
			cacheMap.cacheKeys.forEach((key2) => {
				this._cache.delete(key2);
			});
			cacheMap.keys.forEach((key2) => {
				this._cacheMap.delete(key2);
			});
		}
		/**
		* All loader parsers registered
		* @advanced
		*/
		get parsers() {
			return this._parsers;
		}
	};
	Cache = new CacheClass();
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/rendering/renderers/shared/texture/utils/textureFrom.mjs
function textureSourceFrom(options = {}) {
	const hasResource = options && options.resource;
	const res = hasResource ? options.resource : options;
	const opts = hasResource ? options : { resource: options };
	for (let i = 0; i < sources.length; i++) {
		const Source = sources[i];
		if (Source.test(res)) return new Source(opts);
	}
	throw new Error(`Could not find a source type for resource: ${opts.resource}`);
}
function resourceToTexture(options = {}, skipCache = false) {
	const hasResource = options && options.resource;
	const resource = hasResource ? options.resource : options;
	const opts = hasResource ? options : { resource: options };
	if (!skipCache && Cache.has(resource)) return Cache.get(resource);
	const texture = new Texture({ source: textureSourceFrom(opts) });
	texture.on("destroy", () => {
		if (Cache.has(resource)) Cache.remove(resource);
	});
	if (!skipCache) Cache.set(resource, texture);
	return texture;
}
function textureFrom(id, skipCache = false) {
	if (typeof id === "string") return Cache.get(id);
	else if (id instanceof TextureSource) return new Texture({ source: id });
	return resourceToTexture(id, skipCache);
}
var sources;
var init_textureFrom = __esmMin((() => {
	init_Cache();
	init_Extensions();
	init_TextureSource();
	init_Texture();
	sources = [];
	extensions.handleByList(ExtensionType.TextureSource, sources);
	Texture.from = textureFrom;
	TextureSource.from = textureSourceFrom;
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/rendering/init.mjs
var init_init$1 = __esmMin((() => {
	init_Extensions();
	init_AlphaMask();
	init_ColorMask();
	init_StencilMask();
	init_BufferImageSource();
	init_CanvasSource();
	init_ImageSource();
	init_VideoSource();
	init_textureFrom();
	extensions.add(AlphaMask, ColorMask, StencilMask, VideoSource, ImageSource, CanvasSource, BufferImageSource);
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/rendering/renderers/canvas/utils/canUseNewCanvasBlendModes.mjs
function createColoredCanvas(color) {
	const canvas = DOMAdapter.get().createCanvas(6, 1);
	const context = canvas.getContext("2d");
	context.fillStyle = color;
	context.fillRect(0, 0, 6, 1);
	return canvas;
}
function canUseNewCanvasBlendModes() {
	if (canUseNewCanvasBlendModesValue !== void 0) return canUseNewCanvasBlendModesValue;
	try {
		const magenta = createColoredCanvas("#ff00ff");
		const yellow = createColoredCanvas("#ffff00");
		const context = DOMAdapter.get().createCanvas(6, 1).getContext("2d");
		context.globalCompositeOperation = "multiply";
		context.drawImage(magenta, 0, 0);
		context.drawImage(yellow, 2, 0);
		const imageData = context.getImageData(2, 0, 1, 1);
		if (!imageData) canUseNewCanvasBlendModesValue = false;
		else {
			const data = imageData.data;
			canUseNewCanvasBlendModesValue = data[0] === 255 && data[1] === 0 && data[2] === 0;
		}
	} catch (_error) {
		canUseNewCanvasBlendModesValue = false;
	}
	return canUseNewCanvasBlendModesValue;
}
var canUseNewCanvasBlendModesValue;
var init_canUseNewCanvasBlendModes = __esmMin((() => {
	init_adapter();
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/rendering/renderers/canvas/utils/canvasUtils.mjs
var canvasUtils;
var init_canvasUtils = __esmMin((() => {
	init_Color();
	init_adapter();
	init_groupD8();
	init_canUseNewCanvasBlendModes();
	canvasUtils = {
		canvas: null,
		convertTintToImage: false,
		cacheStepsPerColorChannel: 8,
		canUseMultiply: canUseNewCanvasBlendModes(),
		tintMethod: null,
		_canvasSourceCache: /* @__PURE__ */ new WeakMap(),
		_unpremultipliedCache: /* @__PURE__ */ new WeakMap(),
		getCanvasSource: (texture) => {
			const source = texture.source;
			const resource = source?.resource;
			if (!resource) return null;
			const isPMA = source.alphaMode === "premultiplied-alpha";
			const resourceWidth = source.resourceWidth ?? source.pixelWidth;
			const resourceHeight = source.resourceHeight ?? source.pixelHeight;
			const needsResize = resourceWidth !== source.pixelWidth || resourceHeight !== source.pixelHeight;
			if (isPMA) {
				if (resource instanceof HTMLCanvasElement || typeof OffscreenCanvas !== "undefined" && resource instanceof OffscreenCanvas) {
					if (!needsResize) return resource;
				}
				const cached = canvasUtils._unpremultipliedCache.get(source);
				if (cached?.resourceId === source._resourceId) return cached.canvas;
			}
			if (resource instanceof Uint8Array || resource instanceof Uint8ClampedArray || resource instanceof Int8Array || resource instanceof Uint16Array || resource instanceof Int16Array || resource instanceof Uint32Array || resource instanceof Int32Array || resource instanceof Float32Array || resource instanceof ArrayBuffer) {
				const cached = canvasUtils._canvasSourceCache.get(source);
				if (cached?.resourceId === source._resourceId) return cached.canvas;
				const canvas = DOMAdapter.get().createCanvas(source.pixelWidth, source.pixelHeight);
				const context = canvas.getContext("2d");
				const imageData = context.createImageData(source.pixelWidth, source.pixelHeight);
				const data = imageData.data;
				const bytes = resource instanceof ArrayBuffer ? new Uint8Array(resource) : new Uint8Array(resource.buffer, resource.byteOffset, resource.byteLength);
				if (source.format === "bgra8unorm") for (let i = 0; i < data.length && i + 3 < bytes.length; i += 4) {
					data[i] = bytes[i + 2];
					data[i + 1] = bytes[i + 1];
					data[i + 2] = bytes[i];
					data[i + 3] = bytes[i + 3];
				}
				else data.set(bytes.subarray(0, data.length));
				context.putImageData(imageData, 0, 0);
				canvasUtils._canvasSourceCache.set(source, {
					canvas,
					resourceId: source._resourceId
				});
				return canvas;
			}
			if (isPMA) {
				const canvas = DOMAdapter.get().createCanvas(source.pixelWidth, source.pixelHeight);
				const context = canvas.getContext("2d", { willReadFrequently: true });
				canvas.width = source.pixelWidth;
				canvas.height = source.pixelHeight;
				context.drawImage(resource, 0, 0);
				const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
				const data = imageData.data;
				for (let i = 0; i < data.length; i += 4) {
					const a = data[i + 3];
					if (a > 0) {
						const alphaInv = 255 / a;
						data[i] = Math.min(255, data[i] * alphaInv + .5);
						data[i + 1] = Math.min(255, data[i + 1] * alphaInv + .5);
						data[i + 2] = Math.min(255, data[i + 2] * alphaInv + .5);
					}
				}
				context.putImageData(imageData, 0, 0);
				canvasUtils._unpremultipliedCache.set(source, {
					canvas,
					resourceId: source._resourceId
				});
				return canvas;
			}
			if (needsResize) {
				const cached = canvasUtils._canvasSourceCache.get(source);
				if (cached?.resourceId === source._resourceId) return cached.canvas;
				const canvas = DOMAdapter.get().createCanvas(source.pixelWidth, source.pixelHeight);
				const context = canvas.getContext("2d");
				canvas.width = source.pixelWidth;
				canvas.height = source.pixelHeight;
				context.drawImage(resource, 0, 0);
				canvasUtils._canvasSourceCache.set(source, {
					canvas,
					resourceId: source._resourceId
				});
				return canvas;
			}
			return resource;
		},
		getTintedCanvas: (sprite, color) => {
			const texture = sprite.texture;
			const stringColor = Color.shared.setValue(color).toHex();
			const cache = texture.tintCache || (texture.tintCache = {});
			const cachedCanvas = cache[stringColor];
			const resourceId = texture.source._resourceId;
			if (cachedCanvas?.tintId === resourceId) return cachedCanvas;
			const canvas = cachedCanvas && "getContext" in cachedCanvas ? cachedCanvas : DOMAdapter.get().createCanvas();
			canvasUtils.tintMethod(texture, color, canvas);
			canvas.tintId = resourceId;
			if (canvasUtils.convertTintToImage && canvas.toDataURL !== void 0) {
				const tintImage = DOMAdapter.get().createImage();
				tintImage.src = canvas.toDataURL();
				tintImage.tintId = resourceId;
				cache[stringColor] = tintImage;
			} else cache[stringColor] = canvas;
			return cache[stringColor];
		},
		getTintedPattern: (texture, color) => {
			const stringColor = Color.shared.setValue(color).toHex();
			const cache = texture.patternCache || (texture.patternCache = {});
			const resourceId = texture.source._resourceId;
			let pattern = cache[stringColor];
			if (pattern?.tintId === resourceId) return pattern;
			if (!canvasUtils.canvas) canvasUtils.canvas = DOMAdapter.get().createCanvas();
			canvasUtils.tintMethod(texture, color, canvasUtils.canvas);
			pattern = canvasUtils.canvas.getContext("2d").createPattern(canvasUtils.canvas, "repeat");
			pattern.tintId = resourceId;
			cache[stringColor] = pattern;
			return pattern;
		},
		/**
		* Applies a transform to a CanvasPattern.
		* @param pattern - The pattern to apply the transform to.
		* @param matrix - The matrix to apply.
		* @param matrix.a
		* @param matrix.b
		* @param matrix.c
		* @param matrix.d
		* @param matrix.tx
		* @param matrix.ty
		* @param invert
		*/
		applyPatternTransform: (pattern, matrix, invert = true) => {
			if (!matrix) return;
			const patternAny = pattern;
			if (!patternAny.setTransform) return;
			const DOMMatrixCtor = globalThis.DOMMatrix;
			if (!DOMMatrixCtor) return;
			const domMatrix = new DOMMatrixCtor([
				matrix.a,
				matrix.b,
				matrix.c,
				matrix.d,
				matrix.tx,
				matrix.ty
			]);
			patternAny.setTransform(invert ? domMatrix.inverse() : domMatrix);
		},
		tintWithMultiply: (texture, color, canvas) => {
			const context = canvas.getContext("2d");
			const crop = texture.frame.clone();
			const resolution = texture.source._resolution ?? texture.source.resolution ?? 1;
			const rotate = texture.rotate;
			crop.x *= resolution;
			crop.y *= resolution;
			crop.width *= resolution;
			crop.height *= resolution;
			const isVertical = groupD8.isVertical(rotate);
			const outWidth = isVertical ? crop.height : crop.width;
			const outHeight = isVertical ? crop.width : crop.height;
			canvas.width = Math.ceil(outWidth);
			canvas.height = Math.ceil(outHeight);
			context.save();
			if (color !== 16777215) {
				context.fillStyle = Color.shared.setValue(color).toHex();
				context.fillRect(0, 0, outWidth, outHeight);
				context.globalCompositeOperation = "multiply";
			}
			const source = canvasUtils.getCanvasSource(texture);
			if (!source) {
				context.restore();
				return;
			}
			if (rotate) canvasUtils._applyInverseRotation(context, rotate, crop.width, crop.height);
			context.drawImage(source, crop.x, crop.y, crop.width, crop.height, 0, 0, crop.width, crop.height);
			if (color !== 16777215) {
				context.globalCompositeOperation = "destination-atop";
				context.drawImage(source, crop.x, crop.y, crop.width, crop.height, 0, 0, crop.width, crop.height);
			}
			context.restore();
		},
		tintWithOverlay: (texture, color, canvas) => {
			const context = canvas.getContext("2d");
			const crop = texture.frame.clone();
			const resolution = texture.source._resolution ?? texture.source.resolution ?? 1;
			const rotate = texture.rotate;
			crop.x *= resolution;
			crop.y *= resolution;
			crop.width *= resolution;
			crop.height *= resolution;
			const isVertical = groupD8.isVertical(rotate);
			const outWidth = isVertical ? crop.height : crop.width;
			const outHeight = isVertical ? crop.width : crop.height;
			canvas.width = Math.ceil(outWidth);
			canvas.height = Math.ceil(outHeight);
			context.save();
			context.globalCompositeOperation = "copy";
			context.fillStyle = Color.shared.setValue(color).toHex();
			context.fillRect(0, 0, outWidth, outHeight);
			context.globalCompositeOperation = "destination-atop";
			const source = canvasUtils.getCanvasSource(texture);
			if (!source) {
				context.restore();
				return;
			}
			if (rotate) canvasUtils._applyInverseRotation(context, rotate, crop.width, crop.height);
			context.drawImage(source, crop.x, crop.y, crop.width, crop.height, 0, 0, crop.width, crop.height);
			context.restore();
		},
		tintWithPerPixel: (texture, color, canvas) => {
			const context = canvas.getContext("2d");
			const crop = texture.frame.clone();
			const resolution = texture.source._resolution ?? texture.source.resolution ?? 1;
			const rotate = texture.rotate;
			crop.x *= resolution;
			crop.y *= resolution;
			crop.width *= resolution;
			crop.height *= resolution;
			const isVertical = groupD8.isVertical(rotate);
			const outWidth = isVertical ? crop.height : crop.width;
			const outHeight = isVertical ? crop.width : crop.height;
			canvas.width = Math.ceil(outWidth);
			canvas.height = Math.ceil(outHeight);
			context.save();
			context.globalCompositeOperation = "copy";
			const source = canvasUtils.getCanvasSource(texture);
			if (!source) {
				context.restore();
				return;
			}
			if (rotate) canvasUtils._applyInverseRotation(context, rotate, crop.width, crop.height);
			context.drawImage(source, crop.x, crop.y, crop.width, crop.height, 0, 0, crop.width, crop.height);
			context.restore();
			const r = color >> 16 & 255;
			const g = color >> 8 & 255;
			const b = color & 255;
			const imageData = context.getImageData(0, 0, outWidth, outHeight);
			const data = imageData.data;
			for (let i = 0; i < data.length; i += 4) {
				data[i] = data[i] * r / 255;
				data[i + 1] = data[i + 1] * g / 255;
				data[i + 2] = data[i + 2] * b / 255;
			}
			context.putImageData(imageData, 0, 0);
		},
		/**
		* Applies inverse rotation transform to context for texture packer rotation compensation.
		* Supports all 16 groupD8 symmetries (rotations and reflections).
		* @param context - Canvas 2D context
		* @param rotate - The groupD8 rotation value
		* @param srcWidth - Source crop width (before rotation)
		* @param srcHeight - Source crop height (before rotation)
		*/
		_applyInverseRotation: (context, rotate, srcWidth, srcHeight) => {
			const inv = groupD8.inv(rotate);
			const a = groupD8.uX(inv);
			const b = groupD8.uY(inv);
			const c = groupD8.vX(inv);
			const d = groupD8.vY(inv);
			const tx = -Math.min(0, a * srcWidth, c * srcHeight, a * srcWidth + c * srcHeight);
			const ty = -Math.min(0, b * srcWidth, d * srcHeight, b * srcWidth + d * srcHeight);
			context.transform(a, b, c, d, tx, ty);
		}
	};
	canvasUtils.tintMethod = canvasUtils.canUseMultiply ? canvasUtils.tintWithMultiply : canvasUtils.tintWithPerPixel;
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/rendering/renderers/shared/texture/CanvasPool.mjs
function bucketKey(width, height) {
	return (width << 17) + (height << 2);
}
var maxKeyDimension, CanvasPoolClass, CanvasPool;
var init_CanvasPool = __esmMin((() => {
	init_adapter();
	init_pow2();
	init_deprecation();
	init_warn();
	init_GlobalResourceRegistry();
	init_ScreenSizeRegistry();
	maxKeyDimension = 32767;
	CanvasPoolClass = class {
		constructor(canvasOptions) {
			/** idle canvases, keyed by size */
			this._buckets = /* @__PURE__ */ new Map();
			/** the screens this pool is sizing its canvases for */
			this._screens = new ScreenSizeRegistry();
			this._enableFullScreen = false;
			this.canvasOptions = canvasOptions || {};
		}
		/**
		* Has no effect. The pool sizes canvases to the screens registered with
		* {@link CanvasPoolClass#setScreenSize|setScreenSize}.
		* @deprecated since 8.21.0
		*/
		get enableFullScreen() {
			deprecation(v8_21_0, "CanvasPool.enableFullScreen is no longer used, the pool sizes canvases to the screens registered with setScreenSize.");
			return this._enableFullScreen;
		}
		set enableFullScreen(value) {
			deprecation(v8_21_0, "CanvasPool.enableFullScreen is no longer used, the pool sizes canvases to the screens registered with setScreenSize.");
			this._enableFullScreen = value;
		}
		/**
		* Creates texture with params that were specified in pool constructor.
		* @param pixelWidth - Width of texture in pixels.
		* @param pixelHeight - Height of texture in pixels.
		*/
		_createCanvasAndContext(pixelWidth, pixelHeight) {
			const canvas = DOMAdapter.get().createCanvas();
			canvas.width = pixelWidth;
			canvas.height = pixelHeight;
			return {
				canvas,
				context: canvas.getContext("2d")
			};
		}
		/**
		* Gets a Power-of-Two canvas or screen sized canvas
		* @param minWidth - The minimum width of the canvas.
		* @param minHeight - The minimum height of the canvas.
		* @param resolution - The resolution of the canvas.
		* @returns The new canvas and its context.
		*/
		getOptimalCanvasAndContext(minWidth, minHeight, resolution = 1) {
			const { width: canvasWidth, height: canvasHeight } = this.getOptimalSize(minWidth, minHeight, resolution);
			if (canvasWidth > maxKeyDimension || canvasHeight > maxKeyDimension) warn(`CanvasPool: ${canvasWidth}x${canvasHeight} is larger than the ${maxKeyDimension}px pool key limit, canvases of this size may be pooled together`);
			const key = bucketKey(canvasWidth, canvasHeight);
			let bucket = this._buckets.get(key);
			if (!bucket) {
				bucket = [];
				this._buckets.set(key, bucket);
			}
			let canvasAndContext = bucket.pop();
			if (!canvasAndContext) canvasAndContext = this._createCanvasAndContext(canvasWidth, canvasHeight);
			return canvasAndContext;
		}
		/**
		* The backing size, in physical pixels, that
		* {@link CanvasPoolClass#getOptimalCanvasAndContext|getOptimalCanvasAndContext} would allocate for a request,
		* without taking a canvas from the pool.
		*
		* Each axis is the next power of two, or the smallest registered screen the request fits inside
		* (see {@link CanvasPoolClass#setScreenSize|setScreenSize}).
		* @param minWidth - The minimum width of the canvas.
		* @param minHeight - The minimum height of the canvas.
		* @param resolution - The resolution of the canvas.
		* @returns The width and height the pooled canvas would have, in physical pixels.
		*/
		getOptimalSize(minWidth, minHeight, resolution = 1) {
			const pixelWidth = Math.ceil(minWidth * resolution - 1e-6);
			const pixelHeight = Math.ceil(minHeight * resolution - 1e-6);
			const po2Width = nextPow2(pixelWidth);
			const screenWidth = this._screens.getFittingWidth(pixelWidth);
			const po2Height = nextPow2(pixelHeight);
			const screenHeight = this._screens.getFittingHeight(pixelHeight);
			return {
				width: screenWidth !== void 0 ? Math.min(screenWidth, po2Width) : po2Width,
				height: screenHeight !== void 0 ? Math.min(screenHeight, po2Height) : po2Height
			};
		}
		/**
		* Place a canvas back into the pool.
		* @param canvasAndContext
		*/
		returnCanvasAndContext(canvasAndContext) {
			const { width, height } = canvasAndContext.canvas;
			const canvases = this._buckets.get(bucketKey(width, height));
			if (!canvases) return;
			canvasAndContext.context.resetTransform();
			canvasAndContext.context.clearRect(0, 0, width, height);
			canvases.push(canvasAndContext);
		}
		/**
		* Registers the screen size of a renderer with the pool, in physical pixels.
		*
		* While a screen is registered, a request that fits inside it on an axis is given that screen's size on
		* that axis instead of the next power of two, which stops a full screen canvas from being allocated far
		* larger than the screen. Requests larger than every registered screen on an axis keep the power of two
		* size - the pool never rounds a request up to a screen it does not fit in.
		* @param rendererUid - The uid of the renderer, used to update or remove this screen later.
		* @param pixelWidth - The width of the screen in physical pixels.
		* @param pixelHeight - The height of the screen in physical pixels.
		*/
		setScreenSize(rendererUid, pixelWidth, pixelHeight) {
			if (!this._screens.set(rendererUid, pixelWidth, pixelHeight)) return;
			this._pruneScreenCanvases();
		}
		/**
		* Removes a screen previously registered with
		* {@link CanvasPoolClass#setScreenSize|setScreenSize}, dropping any idle canvases that were
		* only being kept for it.
		* @param rendererUid - The uid the screen was registered with.
		*/
		removeScreen(rendererUid) {
			if (!this._screens.remove(rendererUid)) return;
			this._pruneScreenCanvases();
		}
		/** Clears the pool. */
		clear() {
			this._buckets.clear();
		}
		/**
		* Drops the idle canvases in every bucket that has a non power of two dimension matching no live
		* screen. Power of two buckets are always kept, as any request can fall back to them.
		*/
		_pruneScreenCanvases() {
			for (const [key] of this._buckets) {
				const width = key >>> 17;
				const height = key >>> 2 & 32767;
				if ((isPow2(width) || this._screens.hasWidth(width)) && (isPow2(height) || this._screens.hasHeight(height))) continue;
				this._buckets.delete(key);
			}
		}
	};
	CanvasPool = new CanvasPoolClass();
	GlobalResourceRegistry.register(CanvasPool);
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/scene/container/bounds/getRenderableBounds.mjs
function getGlobalRenderableBounds(renderables, bounds) {
	bounds.clear();
	const actualMatrix = bounds.matrix;
	for (let i = 0; i < renderables.length; i++) {
		const renderable = renderables[i];
		if (renderable.globalDisplayStatus < 7) continue;
		const renderGroup = renderable.renderGroup ?? renderable.parentRenderGroup;
		if (renderGroup?.isCachedAsTexture) bounds.matrix = tempProjectionMatrix.copyFrom(renderGroup.textureOffsetInverseTransform).append(renderable.worldTransform);
		else if (renderGroup?._parentCacheAsTextureRenderGroup) bounds.matrix = tempProjectionMatrix.copyFrom(renderGroup._parentCacheAsTextureRenderGroup.inverseWorldTransform).append(renderable.groupTransform);
		else bounds.matrix = renderable.worldTransform;
		bounds.addBounds(renderable.bounds);
	}
	bounds.matrix = actualMatrix;
	return bounds;
}
var tempProjectionMatrix;
var init_getRenderableBounds = __esmMin((() => {
	init_Matrix();
	tempProjectionMatrix = new Matrix();
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/scene/text/utils/getPo2TextureFromSource.mjs
function getPo2TextureFromSource(image, width, height, resolution, autoGenerateMipmaps = false, scaleMode) {
	const bounds = tempBounds;
	bounds.minX = 0;
	bounds.minY = 0;
	bounds.maxX = image.width / resolution | 0;
	bounds.maxY = image.height / resolution | 0;
	const texture = TexturePool.getOptimalTexture({
		width: bounds.width,
		height: bounds.height,
		resolution,
		autoGenerateMipmaps,
		scaleMode
	});
	texture.source.uploadMethodId = "image";
	texture.source.resource = image;
	texture.source.alphaMode = "premultiply-alpha-on-upload";
	texture.frame.width = width / resolution;
	texture.frame.height = height / resolution;
	texture.source.emit("update", texture.source);
	texture.updateUvs();
	return texture;
}
var tempBounds;
var init_getPo2TextureFromSource = __esmMin((() => {
	init_TexturePool();
	init_Bounds();
	tempBounds = new Bounds();
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/filters/CanvasFilterSystem.mjs
function isCanvasFilterCapable(filter) {
	return typeof filter.getCanvasFilterString === "function";
}
var CanvasFilterFrame, CanvasFilterSystem;
var init_CanvasFilterSystem = __esmMin((() => {
	init_Extensions();
	init_canvasUtils();
	init_CanvasPool();
	init_Bounds();
	init_getRenderableBounds();
	init_getPo2TextureFromSource();
	CanvasFilterFrame = class {
		constructor() {
			this.skip = false;
			this.useClip = false;
			this.filters = null;
			this.container = null;
			this.bounds = new Bounds();
			this.cssFilterString = "";
		}
	};
	CanvasFilterSystem = class {
		/**
		* @param renderer - The Canvas renderer
		* @param renderer.canvasContext
		* @param renderer.canvasContext.activeContext
		* @param renderer.canvasContext.activeResolution
		*/
		constructor(renderer) {
			this._filterStack = [];
			this._filterStackIndex = 0;
			this._savedStates = [];
			this._alphaMultiplier = 1;
			this._warnedFilterTypes = /* @__PURE__ */ new Set();
			this.renderer = renderer;
		}
		/**
		* Push a filter instruction onto the stack.
		* Called when entering a filtered container.
		* @param instruction - The filter instruction from FilterPipe
		*/
		push(instruction) {
			const filterFrame = this._pushFilterFrame();
			const filters = instruction.filterEffect.filters;
			filterFrame.skip = false;
			filterFrame.useClip = false;
			filterFrame.filters = filters;
			filterFrame.container = instruction.container;
			filterFrame.cssFilterString = "";
			if (filters.every((filter) => !filter.enabled)) {
				filterFrame.skip = true;
				return;
			}
			const cssFilters = [];
			for (const filter of filters) {
				if (!filter.enabled) continue;
				if (!isCanvasFilterCapable(filter)) {
					this._warnUnsupportedFilter(filter);
					continue;
				}
				const cssString = filter.getCanvasFilterString();
				if (cssString === null) {
					this._warnUnsupportedFilter(filter);
					continue;
				}
				if (cssString) cssFilters.push(cssString);
			}
			if (cssFilters.length === 0 && true) {
				filterFrame.skip = true;
				return;
			}
			filterFrame.cssFilterString = cssFilters.join(" ");
			this._calculateFilterArea(instruction, filterFrame.bounds);
			filterFrame.useClip = !!instruction.filterEffect.filterArea;
			const context = this.renderer.canvasContext.activeContext;
			const previousFilter = context.filter || "none";
			this._savedStates.push({
				filter: previousFilter,
				alphaMultiplier: this._alphaMultiplier
			});
			if (filterFrame.useClip && Number.isFinite(filterFrame.bounds.width) && Number.isFinite(filterFrame.bounds.height) && filterFrame.bounds.width > 0 && filterFrame.bounds.height > 0) {
				const resolution = this.renderer.canvasContext.activeResolution || 1;
				context.save();
				context.setTransform(1, 0, 0, 1, 0, 0);
				context.beginPath();
				context.rect(filterFrame.bounds.x * resolution, filterFrame.bounds.y * resolution, filterFrame.bounds.width * resolution, filterFrame.bounds.height * resolution);
				context.clip();
			} else filterFrame.useClip = false;
			if (filterFrame.cssFilterString) context.filter = previousFilter !== "none" ? `${previousFilter} ${filterFrame.cssFilterString}` : filterFrame.cssFilterString;
		}
		/** Pop a filter from the stack. Called when exiting a filtered container. */
		pop() {
			const filterFrame = this._popFilterFrame();
			if (filterFrame.skip) return;
			const savedState = this._savedStates.pop();
			if (!savedState) return;
			const context = this.renderer.canvasContext.activeContext;
			if (filterFrame.useClip) context.restore();
			else context.filter = savedState.filter;
			this._alphaMultiplier = savedState.alphaMultiplier;
		}
		/**
		* Applies supported filters to a texture and returns a new texture.
		* Unsupported filters are skipped with a warn-once message.
		* @param params - The parameters for applying filters.
		* @param params.texture
		* @param params.filters
		* @returns The resulting texture after filters are applied.
		*/
		generateFilteredTexture({ texture, filters }) {
			if (!filters?.length || filters.every((filter) => !filter.enabled)) return texture;
			const cssFilters = [];
			for (const filter of filters) {
				if (!filter.enabled) continue;
				if (!isCanvasFilterCapable(filter)) {
					this._warnUnsupportedFilter(filter);
					continue;
				}
				const cssString = filter.getCanvasFilterString();
				if (cssString === null) {
					this._warnUnsupportedFilter(filter);
					continue;
				}
				if (cssString) cssFilters.push(cssString);
			}
			if (cssFilters.length === 0 && true) return texture;
			const source = canvasUtils.getCanvasSource(texture);
			if (!source) return texture;
			const frame = texture.frame;
			const resolution = texture.source._resolution ?? texture.source.resolution ?? 1;
			const width = frame.width;
			const height = frame.height;
			const { canvas, context } = CanvasPool.getOptimalCanvasAndContext(width, height, resolution);
			context.setTransform(1, 0, 0, 1, 0, 0);
			context.clearRect(0, 0, canvas.width, canvas.height);
			if (cssFilters.length) context.filter = cssFilters.join(" ");
			const sx = frame.x * resolution;
			const sy = frame.y * resolution;
			const sw = width * resolution;
			const sh = height * resolution;
			context.drawImage(source, sx, sy, sw, sh, 0, 0, sw, sh);
			context.filter = "none";
			context.globalAlpha = 1;
			return getPo2TextureFromSource(canvas, width, height, resolution);
		}
		/**
		* Calculate the filter area bounds.
		* @param instruction - Filter instruction
		* @param bounds - Bounds object to populate
		*/
		_calculateFilterArea(instruction, bounds) {
			if (instruction.renderables) getGlobalRenderableBounds(instruction.renderables, bounds);
			else if (instruction.filterEffect.filterArea) {
				bounds.clear();
				bounds.addRect(instruction.filterEffect.filterArea);
				bounds.applyMatrix(instruction.container.worldTransform);
			} else instruction.container.getFastGlobalBounds(true, bounds);
			if (instruction.container) {
				const filterFrameTransform = (instruction.container.renderGroup || instruction.container.parentRenderGroup)?.cacheToLocalTransform;
				if (filterFrameTransform) bounds.applyMatrix(filterFrameTransform);
			}
		}
		_warnUnsupportedFilter(filter) {
			const filterName = filter?.constructor?.name || "Filter";
			if (this._warnedFilterTypes.has(filterName)) return;
			this._warnedFilterTypes.add(filterName);
			console.warn(`CanvasRenderer: filter "${filterName}" is not supported in Canvas2D and will be skipped.`);
		}
		get alphaMultiplier() {
			return this._alphaMultiplier;
		}
		_pushFilterFrame() {
			let filterFrame = this._filterStack[this._filterStackIndex];
			if (!filterFrame) filterFrame = this._filterStack[this._filterStackIndex] = new CanvasFilterFrame();
			this._filterStackIndex++;
			return filterFrame;
		}
		_popFilterFrame() {
			if (this._filterStackIndex <= 0) return this._filterStack[0];
			this._filterStackIndex--;
			return this._filterStack[this._filterStackIndex];
		}
		/** Destroys the system */
		destroy() {
			this._filterStack = null;
			this._savedStates = null;
			this._warnedFilterTypes = null;
			this._alphaMultiplier = 1;
		}
	};
	/** @ignore */
	CanvasFilterSystem.extension = {
		type: [ExtensionType.CanvasSystem],
		name: "filter"
	};
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/filters/FilterPipe.mjs
var FilterPipe;
var init_FilterPipe = __esmMin((() => {
	init_Extensions();
	FilterPipe = class {
		constructor(renderer) {
			this._renderer = renderer;
		}
		push(filterEffect, container, instructionSet) {
			this._renderer.renderPipes.batch.break(instructionSet);
			instructionSet.add({
				renderPipeId: "filter",
				canBundle: false,
				action: "pushFilter",
				container,
				filterEffect
			});
		}
		pop(_filterEffect, _container, instructionSet) {
			this._renderer.renderPipes.batch.break(instructionSet);
			instructionSet.add({
				renderPipeId: "filter",
				action: "popFilter",
				canBundle: false
			});
		}
		execute(instruction) {
			if (instruction.action === "pushFilter") this._renderer.filter.push(instruction);
			else if (instruction.action === "popFilter") this._renderer.filter.pop();
		}
		destroy() {
			this._renderer = null;
		}
	};
	FilterPipe.extension = {
		type: [
			ExtensionType.WebGLPipes,
			ExtensionType.WebGPUPipes,
			ExtensionType.CanvasPipes
		],
		name: "filter"
	};
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/rendering/renderers/shared/utils/createIdFromString.mjs
function createIdFromString(value, groupId) {
	let id = idHash[value];
	if (id === void 0) {
		if (idCounts[groupId] === void 0) idCounts[groupId] = 1;
		idHash[value] = id = idCounts[groupId]++;
	}
	return id;
}
var idCounts, idHash;
var init_createIdFromString = __esmMin((() => {
	idCounts = /* @__PURE__ */ Object.create(null);
	idHash = /* @__PURE__ */ Object.create(null);
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/rendering/renderers/gl/shader/program/getTestContext.mjs
function getTestContext() {
	if (!context || context?.isContextLost()) context = DOMAdapter.get().createCanvas().getContext("webgl", {});
	return context;
}
var context;
var init_getTestContext = __esmMin((() => {
	init_adapter();
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/rendering/renderers/gl/shader/program/getMaxFragmentPrecision.mjs
function getMaxFragmentPrecision() {
	if (!maxFragmentPrecision) {
		maxFragmentPrecision = "mediump";
		const gl = getTestContext();
		if (gl) {
			if (gl.getShaderPrecisionFormat) maxFragmentPrecision = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT).precision ? "highp" : "mediump";
		}
	}
	return maxFragmentPrecision;
}
var maxFragmentPrecision;
var init_getMaxFragmentPrecision = __esmMin((() => {
	init_getTestContext();
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/rendering/renderers/gl/shader/program/preprocessors/addProgramDefines.mjs
function addProgramDefines(src, isES300, isFragment) {
	if (isES300) return src;
	if (isFragment) {
		src = src.replace("out vec4 finalColor;", "");
		return `

        #ifdef GL_ES // This checks if it is WebGL1
        #define in varying
        #define finalColor gl_FragColor
        #define texture texture2D
        #endif
        ${src}
        `;
	}
	return `

        #ifdef GL_ES // This checks if it is WebGL1
        #define in attribute
        #define out varying
        #endif
        ${src}
        `;
}
var init_addProgramDefines = __esmMin((() => {}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/rendering/renderers/gl/shader/program/preprocessors/ensurePrecision.mjs
function ensurePrecision(src, options, isFragment) {
	const maxSupportedPrecision = isFragment ? options.maxSupportedFragmentPrecision : options.maxSupportedVertexPrecision;
	if (src.substring(0, 9) !== "precision") {
		let precision = isFragment ? options.requestedFragmentPrecision : options.requestedVertexPrecision;
		if (precision === "highp" && maxSupportedPrecision !== "highp") precision = "mediump";
		src = `precision ${precision} float;
${src}`;
	} else if (maxSupportedPrecision !== "highp" && src.substring(0, 15) === "precision highp") src = src.replace("precision highp", "precision mediump");
	const samplerPrecision = options.maxSupportedFragmentPrecision === "highp" ? "highp" : "mediump";
	return ensureSamplerPrecision(src, samplerPrecision);
}
function ensureSamplerPrecision(src, dataPrecision) {
	const done = /* @__PURE__ */ new Set();
	let header = "";
	for (const [, type] of src.matchAll(declaredSamplerPattern)) done.add(type);
	for (const [, type] of src.matchAll(unqualifiedSamplerPattern)) {
		if (done.has(type)) continue;
		done.add(type);
		header += `precision ${defaultSamplerPrecisions[type] ?? dataPrecision} ${type};
`;
	}
	return header + src;
}
var unqualifiedSamplerPattern, declaredSamplerPattern, defaultSamplerPrecisions;
var init_ensurePrecision = __esmMin((() => {
	unqualifiedSamplerPattern = /\buniform\s+([iu]?sampler\w+)/g;
	declaredSamplerPattern = /\bprecision\s+\w+\s+([iu]?sampler\w+)\s*;/g;
	defaultSamplerPrecisions = {
		sampler2D: "lowp",
		samplerCube: "lowp"
	};
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/rendering/renderers/gl/shader/program/preprocessors/insertVersion.mjs
function insertVersion(src, isES300) {
	if (!isES300) return src;
	return `#version 300 es
${src}`;
}
var init_insertVersion = __esmMin((() => {}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/rendering/renderers/gl/shader/program/preprocessors/setProgramName.mjs
function setProgramName(src, { name = `pixi-program` }, isFragment = true) {
	name = name.replace(/\s+/g, "-");
	name += isFragment ? "-fragment" : "-vertex";
	const nameCache = isFragment ? fragmentNameCache : VertexNameCache;
	if (nameCache[name]) {
		nameCache[name]++;
		name += `-${nameCache[name]}`;
	} else nameCache[name] = 1;
	if (src.indexOf("#define SHADER_NAME") !== -1) return src;
	return `${`#define SHADER_NAME ${name}`}
${src}`;
}
var fragmentNameCache, VertexNameCache;
var init_setProgramName = __esmMin((() => {
	fragmentNameCache = {};
	VertexNameCache = {};
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/rendering/renderers/gl/shader/program/preprocessors/stripVersion.mjs
function stripVersion(src, isES300) {
	if (!isES300) return src;
	return src.replace("#version 300 es", "");
}
var init_stripVersion = __esmMin((() => {}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/rendering/renderers/gl/shader/GlProgram.mjs
var processes, programCache$1, _GlProgram, GlProgram;
var init_GlProgram = __esmMin((() => {
	init_createIdFromString();
	init_getMaxFragmentPrecision();
	init_addProgramDefines();
	init_ensurePrecision();
	init_insertVersion();
	init_setProgramName();
	init_stripVersion();
	processes = {
		stripVersion,
		ensurePrecision,
		addProgramDefines,
		setProgramName,
		insertVersion
	};
	programCache$1 = /* @__PURE__ */ Object.create(null);
	_GlProgram = class _GlProgram {
		/**
		* Creates a shiny new GlProgram. Used by WebGL renderer.
		* @param options - The options for the program.
		*/
		constructor(options) {
			options = {
				..._GlProgram.defaultOptions,
				...options
			};
			const isES300 = options.fragment.indexOf("#version 300 es") !== -1;
			const preprocessorOptions = {
				stripVersion: isES300,
				ensurePrecision: {
					requestedFragmentPrecision: options.preferredFragmentPrecision,
					requestedVertexPrecision: options.preferredVertexPrecision,
					maxSupportedVertexPrecision: "highp",
					maxSupportedFragmentPrecision: getMaxFragmentPrecision()
				},
				setProgramName: { name: options.name },
				addProgramDefines: isES300,
				insertVersion: isES300
			};
			let fragment = options.fragment;
			let vertex = options.vertex;
			Object.keys(processes).forEach((processKey) => {
				const processOptions = preprocessorOptions[processKey];
				fragment = processes[processKey](fragment, processOptions, true);
				vertex = processes[processKey](vertex, processOptions, false);
			});
			this.fragment = fragment;
			this.vertex = vertex;
			this.transformFeedbackVaryings = options.transformFeedbackVaryings;
			this._key = createIdFromString(`${this.vertex}:${this.fragment}`, "gl-program");
		}
		/** destroys the program */
		destroy() {
			this.fragment = null;
			this.vertex = null;
			this._attributeData = null;
			this._uniformData = null;
			this._uniformBlockData = null;
			this.transformFeedbackVaryings = null;
			programCache$1[this._cacheKey] = null;
		}
		/**
		* Helper function that creates a program for a given source.
		* It will check the program cache if the program has already been created.
		* If it has that one will be returned, if not a new one will be created and cached.
		* @param options - The options for the program.
		* @returns A program using the same source
		*/
		static from(options) {
			const key = `${options.vertex}:${options.fragment}`;
			if (!programCache$1[key]) {
				programCache$1[key] = new _GlProgram(options);
				programCache$1[key]._cacheKey = key;
			}
			return programCache$1[key];
		}
	};
	/** The default options used by the program. */
	_GlProgram.defaultOptions = {
		preferredVertexPrecision: "highp",
		preferredFragmentPrecision: "mediump"
	};
	GlProgram = _GlProgram;
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/rendering/renderers/shared/geometry/utils/getAttributeInfoFromFormat.mjs
function getAttributeInfoFromFormat(format) {
	return attributeFormatData[format] ?? attributeFormatData.float32;
}
var attributeFormatData;
var init_getAttributeInfoFromFormat = __esmMin((() => {
	attributeFormatData = {
		uint8x2: {
			size: 2,
			stride: 2,
			normalised: false
		},
		uint8x4: {
			size: 4,
			stride: 4,
			normalised: false
		},
		sint8x2: {
			size: 2,
			stride: 2,
			normalised: false
		},
		sint8x4: {
			size: 4,
			stride: 4,
			normalised: false
		},
		unorm8x2: {
			size: 2,
			stride: 2,
			normalised: true
		},
		unorm8x4: {
			size: 4,
			stride: 4,
			normalised: true
		},
		snorm8x2: {
			size: 2,
			stride: 2,
			normalised: true
		},
		snorm8x4: {
			size: 4,
			stride: 4,
			normalised: true
		},
		uint16x2: {
			size: 2,
			stride: 4,
			normalised: false
		},
		uint16x4: {
			size: 4,
			stride: 8,
			normalised: false
		},
		sint16x2: {
			size: 2,
			stride: 4,
			normalised: false
		},
		sint16x4: {
			size: 4,
			stride: 8,
			normalised: false
		},
		unorm16x2: {
			size: 2,
			stride: 4,
			normalised: true
		},
		unorm16x4: {
			size: 4,
			stride: 8,
			normalised: true
		},
		snorm16x2: {
			size: 2,
			stride: 4,
			normalised: true
		},
		snorm16x4: {
			size: 4,
			stride: 8,
			normalised: true
		},
		float16x2: {
			size: 2,
			stride: 4,
			normalised: false
		},
		float16x4: {
			size: 4,
			stride: 8,
			normalised: false
		},
		float32: {
			size: 1,
			stride: 4,
			normalised: false
		},
		float32x2: {
			size: 2,
			stride: 8,
			normalised: false
		},
		float32x3: {
			size: 3,
			stride: 12,
			normalised: false
		},
		float32x4: {
			size: 4,
			stride: 16,
			normalised: false
		},
		uint32: {
			size: 1,
			stride: 4,
			normalised: false
		},
		uint32x2: {
			size: 2,
			stride: 8,
			normalised: false
		},
		uint32x3: {
			size: 3,
			stride: 12,
			normalised: false
		},
		uint32x4: {
			size: 4,
			stride: 16,
			normalised: false
		},
		sint32: {
			size: 1,
			stride: 4,
			normalised: false
		},
		sint32x2: {
			size: 2,
			stride: 8,
			normalised: false
		},
		sint32x3: {
			size: 3,
			stride: 12,
			normalised: false
		},
		sint32x4: {
			size: 4,
			stride: 16,
			normalised: false
		}
	};
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/rendering/renderers/gpu/shader/utils/extractAttributesFromGpuProgram.mjs
function parseLocations(str, results) {
	let match;
	while ((match = LOCATION_REGEX.exec(str)) !== null) {
		const format = WGSL_TO_VERTEX_TYPES[match[3]] ?? "float32";
		results[match[2]] = {
			location: parseInt(match[1], 10),
			format,
			stride: getAttributeInfoFromFormat(format).stride,
			offset: 0,
			instance: false,
			start: 0
		};
	}
	LOCATION_REGEX.lastIndex = 0;
}
function stripComments(source) {
	return source.replace(/\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");
}
function extractAttributesFromGpuProgram({ source, entryPoint }) {
	const results = {};
	const cleanSource = stripComments(source);
	const mainVertStart = cleanSource.indexOf(`fn ${entryPoint}(`);
	if (mainVertStart === -1) return results;
	const arrowFunctionStart = cleanSource.indexOf("->", mainVertStart);
	if (arrowFunctionStart === -1) return results;
	const functionArgsSubstring = cleanSource.substring(mainVertStart, arrowFunctionStart);
	parseLocations(functionArgsSubstring, results);
	if (Object.keys(results).length === 0) {
		const structMatch = functionArgsSubstring.match(/\(\s*\w+\s*:\s*(\w+)/);
		if (structMatch) {
			const structName = structMatch[1];
			const structRegex = new RegExp(`struct\\s+${structName}\\s*\\{([^}]+)\\}`, "s");
			const structBody = cleanSource.match(structRegex);
			if (structBody) parseLocations(structBody[1], results);
		}
	}
	return results;
}
var WGSL_TO_VERTEX_TYPES, LOCATION_REGEX;
var init_extractAttributesFromGpuProgram = __esmMin((() => {
	init_getAttributeInfoFromFormat();
	WGSL_TO_VERTEX_TYPES = {
		f32: "float32",
		"vec2<f32>": "float32x2",
		"vec3<f32>": "float32x3",
		"vec4<f32>": "float32x4",
		vec2f: "float32x2",
		vec3f: "float32x3",
		vec4f: "float32x4",
		i32: "sint32",
		"vec2<i32>": "sint32x2",
		"vec3<i32>": "sint32x3",
		"vec4<i32>": "sint32x4",
		vec2i: "sint32x2",
		vec3i: "sint32x3",
		vec4i: "sint32x4",
		u32: "uint32",
		"vec2<u32>": "uint32x2",
		"vec3<u32>": "uint32x3",
		"vec4<u32>": "uint32x4",
		vec2u: "uint32x2",
		vec3u: "uint32x3",
		vec4u: "uint32x4",
		bool: "uint32",
		"vec2<bool>": "uint32x2",
		"vec3<bool>": "uint32x3",
		"vec4<bool>": "uint32x4"
	};
	LOCATION_REGEX = /@location\((\d+)\)\s+([a-zA-Z0-9_]+)\s*:\s*([a-zA-Z0-9_<>]+)(?:,|\s|\)|$)/g;
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/rendering/renderers/gpu/shader/utils/extractStructAndGroups.mjs
function extractStructAndGroups(wgsl) {
	const linePattern = /(^|[^/])@(group|binding)\(\d+\)[^;]+;/g;
	const groupPattern = /@group\((\d+)\)/;
	const bindingPattern = /@binding\((\d+)\)/;
	const namePattern = /var(<[^>]+>)? (\w+)/;
	const typePattern = /:\s*([\w<>]+)/;
	const structPattern = /struct\s+(\w+)\s*{([^}]+)}/g;
	const structMemberPattern = /(\w+)\s*:\s*([\w\<\>]+)/g;
	const structName = /struct\s+(\w+)/;
	const groups = wgsl.match(linePattern)?.map((item) => {
		const varMatch = item.match(namePattern);
		const varQualifier = varMatch?.[1] ?? "";
		let accessMode;
		if (varQualifier === "<uniform>") accessMode = "uniform";
		else if (varQualifier.startsWith("<storage")) accessMode = "storage";
		return {
			group: parseInt(item.match(groupPattern)[1], 10),
			binding: parseInt(item.match(bindingPattern)[1], 10),
			name: varMatch[2],
			accessMode,
			type: item.match(typePattern)[1]
		};
	});
	if (!groups) return {
		groups: [],
		structs: []
	};
	return {
		groups,
		structs: wgsl.match(structPattern)?.map((struct) => {
			const name = struct.match(structName)[1];
			const members = struct.match(structMemberPattern).reduce((acc, member) => {
				const [name2, type] = member.split(":");
				acc[name2.trim()] = type.trim();
				return acc;
			}, {});
			if (!members) return null;
			return {
				name,
				members
			};
		}).filter(({ name }) => groups.some((group) => group.type === name || group.type.includes(`<${name}>`))) ?? []
	};
}
var init_extractStructAndGroups = __esmMin((() => {}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/rendering/renderers/shared/shader/const.mjs
var ShaderStage;
var init_const$1 = __esmMin((() => {
	ShaderStage = /* @__PURE__ */ ((ShaderStage2) => {
		ShaderStage2[ShaderStage2["VERTEX"] = 1] = "VERTEX";
		ShaderStage2[ShaderStage2["FRAGMENT"] = 2] = "FRAGMENT";
		ShaderStage2[ShaderStage2["COMPUTE"] = 4] = "COMPUTE";
		return ShaderStage2;
	})(ShaderStage || {});
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/rendering/renderers/gpu/shader/utils/generateGpuLayoutGroups.mjs
function getTextureSampleType(type) {
	if (type.endsWith("<u32>")) return "uint";
	if (type.endsWith("<i32>")) return "sint";
	return "float";
}
function generateGpuLayoutGroups({ groups }) {
	const layout = [];
	for (let i = 0; i < groups.length; i++) {
		const group = groups[i];
		if (!layout[group.group]) layout[group.group] = [];
		if (group.accessMode === "uniform") layout[group.group].push({
			binding: group.binding,
			visibility: ShaderStage.VERTEX | ShaderStage.FRAGMENT,
			buffer: { type: "uniform" }
		});
		else if (group.accessMode === "storage") layout[group.group].push({
			binding: group.binding,
			visibility: ShaderStage.VERTEX | ShaderStage.FRAGMENT,
			buffer: { type: "read-only-storage" }
		});
		else if (group.type === "sampler") layout[group.group].push({
			binding: group.binding,
			visibility: ShaderStage.VERTEX | ShaderStage.FRAGMENT,
			sampler: { type: "filtering" }
		});
		else if (group.type === "sampler_comparison") layout[group.group].push({
			binding: group.binding,
			visibility: ShaderStage.VERTEX | ShaderStage.FRAGMENT,
			sampler: { type: "comparison" }
		});
		else if (group.type === "texture_2d" || group.type.startsWith("texture_2d<")) layout[group.group].push({
			binding: group.binding,
			visibility: ShaderStage.VERTEX | ShaderStage.FRAGMENT,
			texture: {
				sampleType: getTextureSampleType(group.type),
				viewDimension: "2d",
				multisampled: false
			}
		});
		else if (group.type === "texture_depth_2d") layout[group.group].push({
			binding: group.binding,
			visibility: ShaderStage.VERTEX | ShaderStage.FRAGMENT,
			texture: {
				sampleType: "depth",
				viewDimension: "2d",
				multisampled: false
			}
		});
		else if (group.type === "texture_depth_2d_array") layout[group.group].push({
			binding: group.binding,
			visibility: ShaderStage.VERTEX | ShaderStage.FRAGMENT,
			texture: {
				sampleType: "depth",
				viewDimension: "2d-array",
				multisampled: false
			}
		});
		else if (group.type === "texture_2d_array" || group.type.startsWith("texture_2d_array<")) layout[group.group].push({
			binding: group.binding,
			visibility: ShaderStage.VERTEX | ShaderStage.FRAGMENT,
			texture: {
				sampleType: getTextureSampleType(group.type),
				viewDimension: "2d-array",
				multisampled: false
			}
		});
		else if (group.type === "texture_3d" || group.type.startsWith("texture_3d<")) layout[group.group].push({
			binding: group.binding,
			visibility: ShaderStage.VERTEX | ShaderStage.FRAGMENT,
			texture: {
				sampleType: getTextureSampleType(group.type),
				viewDimension: "3d",
				multisampled: false
			}
		});
		else if (group.type === "texture_cube" || group.type.startsWith("texture_cube<")) layout[group.group].push({
			binding: group.binding,
			visibility: ShaderStage.VERTEX | ShaderStage.FRAGMENT,
			texture: {
				sampleType: getTextureSampleType(group.type),
				viewDimension: "cube",
				multisampled: false
			}
		});
	}
	for (let i = 0; i < layout.length; i++) layout[i] || (layout[i] = []);
	return layout;
}
var init_generateGpuLayoutGroups = __esmMin((() => {
	init_const$1();
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/rendering/renderers/gpu/shader/utils/generateLayoutHash.mjs
function generateLayoutHash({ groups }) {
	const layout = [];
	for (let i = 0; i < groups.length; i++) {
		const group = groups[i];
		if (!layout[group.group]) layout[group.group] = {};
		layout[group.group][group.name] = group.binding;
	}
	return layout;
}
var init_generateLayoutHash = __esmMin((() => {}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/rendering/renderers/gpu/shader/utils/removeStructAndGroupDuplicates.mjs
function removeStructAndGroupDuplicates(vertexStructsAndGroups, fragmentStructsAndGroups) {
	const structNameSet = /* @__PURE__ */ new Set();
	const dupeGroupKeySet = /* @__PURE__ */ new Set();
	return {
		structs: [...vertexStructsAndGroups.structs, ...fragmentStructsAndGroups.structs].filter((struct) => {
			if (structNameSet.has(struct.name)) return false;
			structNameSet.add(struct.name);
			return true;
		}),
		groups: [...vertexStructsAndGroups.groups, ...fragmentStructsAndGroups.groups].filter((group) => {
			const key = `${group.name}-${group.binding}`;
			if (dupeGroupKeySet.has(key)) return false;
			dupeGroupKeySet.add(key);
			return true;
		})
	};
}
var init_removeStructAndGroupDuplicates = __esmMin((() => {}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/rendering/renderers/gpu/shader/GpuProgram.mjs
var programCache, GpuProgram;
var init_GpuProgram = __esmMin((() => {
	init_createIdFromString();
	init_extractAttributesFromGpuProgram();
	init_extractStructAndGroups();
	init_generateGpuLayoutGroups();
	init_generateLayoutHash();
	init_removeStructAndGroupDuplicates();
	programCache = /* @__PURE__ */ Object.create(null);
	GpuProgram = class GpuProgram {
		/**
		* Create a new GpuProgram
		* @param options - The options for the gpu program
		*/
		constructor(options) {
			/** @internal */
			this._layoutKey = 0;
			/** @internal */
			this._attributeLocationsKey = 0;
			const { fragment, vertex, layout, gpuLayout, name } = options;
			this.name = name;
			this.fragment = fragment;
			this.vertex = vertex;
			if (fragment.source === vertex.source) {
				const structsAndGroups = extractStructAndGroups(fragment.source);
				this.structsAndGroups = structsAndGroups;
			} else {
				const vertexStructsAndGroups = extractStructAndGroups(vertex.source);
				const fragmentStructsAndGroups = extractStructAndGroups(fragment.source);
				this.structsAndGroups = removeStructAndGroupDuplicates(vertexStructsAndGroups, fragmentStructsAndGroups);
			}
			this.layout = layout ?? generateLayoutHash(this.structsAndGroups);
			this.gpuLayout = gpuLayout ?? generateGpuLayoutGroups(this.structsAndGroups);
			this.autoAssignGlobalUniforms = !!(this.layout[0]?.globalUniforms !== void 0);
			this.autoAssignLocalUniforms = !!(this.layout[1]?.localUniforms !== void 0);
			this._generateProgramKey();
		}
		_generateProgramKey() {
			const { vertex, fragment } = this;
			const bigKey = vertex.source + fragment.source + vertex.entryPoint + fragment.entryPoint;
			this._layoutKey = createIdFromString(bigKey, "program");
		}
		get attributeData() {
			this._attributeData ?? (this._attributeData = extractAttributesFromGpuProgram(this.vertex));
			return this._attributeData;
		}
		/** destroys the program */
		destroy() {
			this.gpuLayout = null;
			this.layout = null;
			this.structsAndGroups = null;
			this.fragment = null;
			this.vertex = null;
			programCache[this._cacheKey] = null;
		}
		/**
		* Helper function that creates a program for a given source.
		* It will check the program cache if the program has already been created.
		* If it has that one will be returned, if not a new one will be created and cached.
		* @param options - The options for the program.
		* @returns A program using the same source
		*/
		static from(options) {
			const key = `${options.vertex.source}:${options.fragment.source}:${options.fragment.entryPoint}:${options.vertex.entryPoint}`;
			if (!programCache[key]) {
				programCache[key] = new GpuProgram(options);
				programCache[key]._cacheKey = key;
			}
			return programCache[key];
		}
	};
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/rendering/renderers/gpu/shader/BindGroup.mjs
var BindGroup;
var init_BindGroup = __esmMin((() => {
	init_warn();
	BindGroup = class {
		/**
		* Create a new instance of the Bind Group.
		* @param resources - The resources that are bound together for use by a shader.
		*/
		constructor(resources) {
			/**
			* The resources that are bound together for use by a shader, keyed by binding number.
			*
			* Treat this as read-only and use {@link BindGroup#setResource} to add or replace a resource.
			* A direct write skips the bind group's change tracking: the GPU bind group is not rebuilt,
			* and the renderer never syncs the new resource's uniforms or marks it as in use.
			* @readonly
			*/
			this.resources = /* @__PURE__ */ Object.create(null);
			this._resourceKeysValue = null;
			this._dirty = true;
			let index = 0;
			for (const i in resources) {
				const resource = resources[i];
				this.setResource(resource, index++);
			}
		}
		/**
		* The binding numbers in use in {@link BindGroup#resources}, ascending. Binding numbers can
		* have gaps, so per-draw loops index this list instead of running `for...in` over
		* `resources`, which builds a fresh key list on every call for integer keys.
		* @internal
		*/
		get _resourceKeys() {
			this._resourceKeysValue ?? (this._resourceKeysValue = Object.keys(this.resources).map(Number));
			return this._resourceKeysValue;
		}
		/**
		* A key used internally to match it up to a WebGPU BindGroup.
		* Lazily rebuilt from resource IDs when dirty.
		* @internal
		*/
		get _key() {
			if (this._dirty) {
				this._dirty = false;
				const keyParts = [];
				let index = 0;
				for (const i in this.resources) keyParts[index++] = this.resources[i] ? this.resources[i]._resourceId : -1;
				this._keyValue = keyParts.join("|");
			}
			return this._keyValue;
		}
		/**
		* Set a resource at a given index. This function will
		* ensure that listeners will be removed from the current resource
		* and added to the new resource.
		* @param resource - The resource to set.
		* @param index - The index to set the resource at.
		*/
		setResource(resource, index) {
			const currentResource = this.resources[index];
			if (resource === currentResource) return;
			if (currentResource) currentResource.off?.("change", this.onResourceChange, this);
			resource.on?.("change", this.onResourceChange, this);
			if (currentResource === void 0) this._resourceKeysValue = null;
			this.resources[index] = resource;
			this._dirty = true;
		}
		/**
		* Returns the resource at the current specified index.
		* @param index - The index of the resource to get.
		* @returns - The resource at the specified index.
		*/
		getResource(index) {
			return this.resources[index];
		}
		/**
		* Used internally to 'touch' each resource, to ensure that the GC
		* knows that all resources in this bind group are still being used.
		* @param now - The current time in milliseconds.
		* @internal
		*/
		_touch(now) {
			const resources = this.resources;
			const keys = this._resourceKeys;
			for (let i = 0; i < keys.length; i++) {
				const resource = resources[keys[i]];
				if (!resource) continue;
				resource._gcLastUsed = now;
			}
		}
		/** Destroys this bind group and removes all listeners. */
		destroy() {
			const resources = this.resources;
			for (const i in resources) resources[i]?.off?.("change", this.onResourceChange, this);
			this.resources = null;
			this._resourceKeysValue = null;
		}
		onResourceChange(resource) {
			this._dirty = true;
			if (resource.destroyed) {
				const resources = this.resources;
				for (const i in resources) if (resources[i] === resource) resources[i] = null;
				warn(`[BindGroup] a '${resource._resourceType}' was destroyed while still bound to a shader. Remove it from the shader before destroying it.`);
			}
		}
	};
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/rendering/renderers/types.mjs
var RendererType;
var init_types$1 = __esmMin((() => {
	RendererType = /* @__PURE__ */ ((RendererType2) => {
		RendererType2[RendererType2["WEBGL"] = 1] = "WEBGL";
		RendererType2[RendererType2["WEBGPU"] = 2] = "WEBGPU";
		RendererType2[RendererType2["CANVAS"] = 4] = "CANVAS";
		RendererType2[RendererType2["BOTH"] = 3] = "BOTH";
		return RendererType2;
	})(RendererType || {});
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/rendering/renderers/shared/shader/ShaderOverrides.mjs
var ShaderOverrides;
var init_ShaderOverrides = __esmMin((() => {
	init_createIdFromString();
	ShaderOverrides = class ShaderOverrides {
		/**
		* @param data - A dictionary of constants to set on the shader.
		* Keys should match the constant names in the WGSL shader.
		*/
		constructor(data) {
			this.data = { ...data };
			const key = Object.keys(data).sort().map((k) => `${k}:${data[k]}`).join("|");
			this.id = createIdFromString(key, "shader-overrides");
		}
		/**
		* Creates a ShaderOverrides instance from a plain object or existing instance.
		* @param overrides - The overrides to convert.
		* @returns A ShaderOverrides instance.
		*/
		static from(overrides) {
			if (overrides instanceof ShaderOverrides) return overrides;
			return new ShaderOverrides(overrides);
		}
	};
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/rendering/renderers/shared/shader/types.mjs
var UNIFORM_TYPES_VALUES, UNIFORM_TYPES_MAP;
var init_types = __esmMin((() => {
	UNIFORM_TYPES_VALUES = [
		"f32",
		"i32",
		"u32",
		"vec2<f32>",
		"vec3<f32>",
		"vec4<f32>",
		"mat2x2<f32>",
		"mat3x3<f32>",
		"mat4x4<f32>",
		"mat3x2<f32>",
		"mat4x2<f32>",
		"mat2x3<f32>",
		"mat4x3<f32>",
		"mat2x4<f32>",
		"mat3x4<f32>",
		"vec2<i32>",
		"vec3<i32>",
		"vec4<i32>",
		"vec2<u32>",
		"vec3<u32>",
		"vec4<u32>"
	];
	UNIFORM_TYPES_MAP = UNIFORM_TYPES_VALUES.reduce((acc, type) => {
		acc[type] = true;
		return acc;
	}, {});
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/rendering/renderers/shared/shader/utils/getDefaultUniformValue.mjs
function getDefaultUniformValue(type, size) {
	switch (type) {
		case "f32": return 0;
		case "vec2<f32>": return new Float32Array(2 * size);
		case "vec3<f32>": return new Float32Array(3 * size);
		case "vec4<f32>": return new Float32Array(4 * size);
		case "mat2x2<f32>": return new Float32Array([
			1,
			0,
			0,
			1
		]);
		case "mat3x3<f32>": return new Float32Array([
			1,
			0,
			0,
			0,
			1,
			0,
			0,
			0,
			1
		]);
		case "mat4x4<f32>": return new Float32Array([
			1,
			0,
			0,
			0,
			0,
			1,
			0,
			0,
			0,
			0,
			1,
			0,
			0,
			0,
			0,
			1
		]);
	}
	return null;
}
var init_getDefaultUniformValue = __esmMin((() => {}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/rendering/renderers/shared/shader/UniformGroup.mjs
var _UniformGroup, UniformGroup;
var init_UniformGroup = __esmMin((() => {
	init_eventemitter3();
	init_uid();
	init_createIdFromString();
	init_types();
	init_getDefaultUniformValue();
	_UniformGroup = class _UniformGroup extends eventemitter3_default {
		/**
		* Create a new Uniform group
		* @param uniformStructures - The structures of the uniform group
		* @param options - The optional parameters of this uniform group
		*/
		constructor(uniformStructures, options) {
			super();
			/** a unique id for this uniform group used through the renderer */
			this.uid = uid("uniform");
			/**
			* a resource type, used to identify how to handle it when its in a bind group / shader resource
			* @internal
			*/
			this._resourceType = "uniformGroup";
			/**
			* the resource id used internally by the renderer to build bind group keys
			* @internal
			*/
			this._resourceId = uid("resource");
			/** used ito identify if this is a uniform group */
			this.isUniformGroup = true;
			/**
			* used to flag if this Uniform groups data is different from what it has stored in its buffer / on the GPU
			* @internal
			*/
			this._dirtyId = 0;
			this.destroyed = false;
			options = {
				..._UniformGroup.defaultOptions,
				...options
			};
			this.uniformStructures = uniformStructures;
			const uniforms = {};
			for (const i in uniformStructures) {
				const uniformData = uniformStructures[i];
				uniformData.name = i;
				uniformData.size = uniformData.size ?? 1;
				if (!UNIFORM_TYPES_MAP[uniformData.type]) {
					const arrayMatch = uniformData.type.match(/^array<(\w+(?:<\w+>)?),\s*(\d+)>$/);
					if (arrayMatch) {
						const [, innerType, size] = arrayMatch;
						throw new Error(`Uniform type ${uniformData.type} is not supported. Use type: '${innerType}', size: ${size} instead.`);
					}
					throw new Error(`Uniform type ${uniformData.type} is not supported. Supported uniform types are: ${UNIFORM_TYPES_VALUES.join(", ")}`);
				}
				uniformData.value ?? (uniformData.value = getDefaultUniformValue(uniformData.type, uniformData.size));
				uniforms[i] = uniformData.value;
			}
			this.uniforms = uniforms;
			this._dirtyId = 1;
			this.ubo = options.ubo;
			this.isStatic = options.isStatic;
			this._signature = createIdFromString(Object.keys(uniforms).map((i) => `${i}-${uniformStructures[i].type}`).join("-"), "uniform-group");
		}
		/**
		* an underlying buffer that will be uploaded to the GPU when using this UniformGroup.
		* It is created lazily by the renderer's ubo system on first use.
		*/
		get buffer() {
			return this._buffer;
		}
		set buffer(value) {
			if (this._buffer === value) return;
			this._buffer?.off("change", this.onBufferChange, this);
			this._buffer = value;
			value?.on("change", this.onBufferChange, this);
		}
		/**
		* The GC tracks this group's underlying buffer, not the group itself — a GC stamp on the
		* group (see BindGroup._touch) must land on the buffer, or the GC collects it while
		* cached bind groups still reference it.
		* @internal
		*/
		get _gcLastUsed() {
			return this._buffer?._gcLastUsed ?? -1;
		}
		set _gcLastUsed(value) {
			if (this._buffer) this._buffer._gcLastUsed = value;
		}
		/**
		* Bind group keys are built from this group's _resourceId, not the buffer's — so when the
		* buffer re-keys (it resized, or the GC unloaded its GPU copy), this group must re-key too,
		* or cached GPUBindGroups keep referencing the destroyed GPU buffer.
		*/
		onBufferChange() {
			this._resourceId = uid("resource");
			this.emit("change", this);
		}
		/** Call this if you want the uniform groups data to be uploaded to the GPU only useful if `isStatic` is true. */
		update() {
			this._dirtyId++;
		}
	};
	/**
	* emits when the underlying buffer needs to be re-bound (it resized or was unloaded),
	* letting cached bind groups know they must rebuild
	* @event change
	*/
	/** The default options used by the uniform group. */
	_UniformGroup.defaultOptions = {
		/** if true the UniformGroup is handled as an Uniform buffer object. */
		ubo: false,
		/** if true, then you are responsible for when the data is uploaded to the GPU by calling `update()` */
		isStatic: false
	};
	UniformGroup = _UniformGroup;
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/rendering/renderers/shared/shader/Shader.mjs
var Shader;
var init_Shader = __esmMin((() => {
	init_eventemitter3();
	init_uid();
	init_warn();
	init_GlProgram();
	init_BindGroup();
	init_GpuProgram();
	init_types$1();
	init_ShaderOverrides();
	init_UniformGroup();
	Shader = class Shader extends eventemitter3_default {
		constructor(options) {
			super();
			/** A unique identifier for the shader */
			this.uid = uid("shader");
			/**
			* A record of the uniform groups and resources used by the shader.
			* This is used by WebGL renderer to sync uniform data.
			* @internal
			*/
			this._uniformBindMap = /* @__PURE__ */ Object.create(null);
			this._ownedBindGroups = [];
			/** @internal */
			this._destroyed = false;
			let { gpuProgram, glProgram, groups, resources, compatibleRenderers, groupMap, overrides } = options;
			this._overrides = overrides ? ShaderOverrides.from(overrides) : null;
			this.gpuProgram = gpuProgram;
			this.glProgram = glProgram;
			if (compatibleRenderers === void 0) {
				compatibleRenderers = 0;
				if (gpuProgram) compatibleRenderers |= RendererType.WEBGPU;
				if (glProgram) compatibleRenderers |= RendererType.WEBGL;
			}
			this.compatibleRenderers = compatibleRenderers;
			const nameHash = {};
			if (groupMap) for (const i in groupMap) for (const j in groupMap[i]) {
				const uniformName = groupMap[i][j];
				nameHash[uniformName] = {
					group: i,
					binding: j,
					name: uniformName
				};
			}
			if (!resources && !groups) resources = {};
			if (resources && groups) throw new Error("[Shader] Cannot have both resources and groups");
			else if (!gpuProgram && groups && !groupMap) throw new Error("[Shader] No group map or WebGPU shader provided - consider using resources instead.");
			else if (gpuProgram && groups && !groupMap) {
				const groupData = gpuProgram.structsAndGroups.groups;
				groupMap = {};
				groupData.forEach((data) => {
					groupMap[data.group] = groupMap[data.group] || {};
					groupMap[data.group][data.binding] = data.name;
					nameHash[data.name] = data;
				});
			} else if (resources) {
				groups = {};
				groupMap || (groupMap = {});
				if (gpuProgram) gpuProgram.structsAndGroups.groups.forEach((data) => {
					groupMap[data.group] = groupMap[data.group] || {};
					groupMap[data.group][data.binding] = data.name;
					nameHash[data.name] = data;
				});
				let bindTick = 0;
				for (const i in resources) {
					if (nameHash[i]) continue;
					if (gpuProgram && !glProgram) warn(`[Shader] the resource '${i}' matches no binding in the WGSL source \u2014 is the name correct?`);
					if (!groups[99]) {
						groups[99] = new BindGroup();
						this._ownedBindGroups.push(groups[99]);
					}
					nameHash[i] = {
						group: 99,
						binding: bindTick,
						name: i
					};
					groupMap[99] = groupMap[99] || {};
					groupMap[99][bindTick] = i;
					bindTick++;
				}
				for (const i in resources) {
					const name = i;
					let value = resources[i];
					if (!value.source && !value._resourceType) value = new UniformGroup(value);
					const data = nameHash[name];
					if (data) {
						if (!groups[data.group]) {
							groups[data.group] = new BindGroup();
							this._ownedBindGroups.push(groups[data.group]);
						}
						groups[data.group].setResource(value, data.binding);
					}
				}
			}
			this.groups = groups;
			this._uniformBindMap = groupMap;
			this.resources = this._buildResourceAccessor(groups, nameHash);
		}
		/**
		* Sometimes a resource group will be provided later (for example global uniforms)
		* In such cases, this method can be used to let the shader know about the group.
		* @param name - the name of the resource group
		* @param groupIndex - the index of the group (should match the webGPU shader group location)
		* @param bindIndex - the index of the bind point (should match the webGPU shader bind point)
		*/
		addResource(name, groupIndex, bindIndex) {
			var _a, _b;
			(_a = this._uniformBindMap)[groupIndex] || (_a[groupIndex] = {});
			(_b = this._uniformBindMap[groupIndex])[bindIndex] || (_b[bindIndex] = name);
			if (!this.groups[groupIndex]) {
				this.groups[groupIndex] = new BindGroup();
				this._ownedBindGroups.push(this.groups[groupIndex]);
			}
		}
		_buildResourceAccessor(groups, nameHash) {
			const uniformsOut = {};
			for (const i in nameHash) {
				const data = nameHash[i];
				Object.defineProperty(uniformsOut, data.name, {
					get() {
						return groups[data.group].getResource(data.binding);
					},
					set(value) {
						groups[data.group].setResource(value, data.binding);
					}
				});
			}
			return uniformsOut;
		}
		/**
		* Use to destroy the shader when its not longer needed.
		* It will destroy the resources and remove listeners.
		* @param destroyPrograms - if the programs should be destroyed as well.
		* Make sure its not being used by other shaders!
		*/
		destroy(destroyPrograms = false) {
			if (this._destroyed) return;
			this._destroyed = true;
			this.emit("destroy", this);
			if (destroyPrograms) {
				this.gpuProgram?.destroy();
				this.glProgram?.destroy();
			}
			this.gpuProgram = null;
			this.glProgram = null;
			this.removeAllListeners();
			this._uniformBindMap = null;
			this._ownedBindGroups.forEach((bindGroup) => {
				bindGroup.destroy();
			});
			this._ownedBindGroups = null;
			this.resources = null;
			this.groups = null;
			this._overrides = null;
		}
		static from(options) {
			const { gpu, gl, ...rest } = options;
			let gpuProgram;
			let glProgram;
			if (gpu) gpuProgram = GpuProgram.from(gpu);
			if (gl) glProgram = GlProgram.from(gl);
			return new Shader({
				gpuProgram,
				glProgram,
				...rest
			});
		}
	};
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/rendering/renderers/shared/state/State.mjs
var blendModeIds, STATE_BITS, BLEND, OFFSET, CULLING, DEPTH_TEST, WINDING, DEPTH_MASK, _State, State;
var init_State = __esmMin((() => {
	blendModeIds = {
		normal: 0,
		add: 1,
		multiply: 2,
		screen: 3,
		overlay: 4,
		erase: 5,
		"normal-npm": 6,
		"add-npm": 7,
		"screen-npm": 8,
		min: 9,
		max: 10
	};
	STATE_BITS = {
		BLEND: 0,
		OFFSET: 1,
		CULLING: 2,
		DEPTH_TEST: 3,
		WINDING: 4,
		DEPTH_MASK: 5
	};
	({BLEND, OFFSET, CULLING, DEPTH_TEST, WINDING, DEPTH_MASK} = STATE_BITS);
	_State = class _State {
		constructor() {
			this.data = 0;
			this.blendMode = "normal";
			this.polygonOffset = 0;
			this.blend = true;
			this.depthMask = true;
		}
		/**
		* Activates blending of the computed fragment color values.
		* @default true
		*/
		get blend() {
			return !!(this.data & 1 << BLEND);
		}
		set blend(value) {
			if (!!(this.data & 1 << BLEND) !== value) this.data ^= 1 << BLEND;
		}
		/**
		* Activates adding an offset to depth values of polygon's fragments
		* @default false
		*/
		get offsets() {
			return !!(this.data & 1 << OFFSET);
		}
		set offsets(value) {
			if (!!(this.data & 1 << OFFSET) !== value) this.data ^= 1 << OFFSET;
		}
		/** The culling settings for this state none - No culling back - Back face culling front - Front face culling */
		set cullMode(value) {
			if (value === "none") {
				this.culling = false;
				return;
			}
			this.culling = true;
			this.clockwiseFrontFace = value === "front";
		}
		get cullMode() {
			if (!this.culling) return "none";
			return this.clockwiseFrontFace ? "front" : "back";
		}
		/**
		* Activates culling of polygons.
		* @default false
		*/
		get culling() {
			return !!(this.data & 1 << CULLING);
		}
		set culling(value) {
			if (!!(this.data & 1 << CULLING) !== value) this.data ^= 1 << CULLING;
		}
		/**
		* Activates depth comparisons and updates to the depth buffer.
		* @default false
		*/
		get depthTest() {
			return !!(this.data & 1 << DEPTH_TEST);
		}
		set depthTest(value) {
			if (!!(this.data & 1 << DEPTH_TEST) !== value) this.data ^= 1 << DEPTH_TEST;
		}
		/**
		* Enables or disables writing to the depth buffer.
		* @default true
		*/
		get depthMask() {
			return !!(this.data & 1 << DEPTH_MASK);
		}
		set depthMask(value) {
			if (!!(this.data & 1 << DEPTH_MASK) !== value) this.data ^= 1 << DEPTH_MASK;
		}
		/**
		* Specifies whether or not front or back-facing polygons can be culled.
		* @default false
		*/
		get clockwiseFrontFace() {
			return !!(this.data & 1 << WINDING);
		}
		set clockwiseFrontFace(value) {
			if (!!(this.data & 1 << WINDING) !== value) this.data ^= 1 << WINDING;
		}
		/**
		* The blend mode to be applied when this state is set. Apply a value of `normal` to reset the blend mode.
		* Setting this mode to anything other than NO_BLEND will automatically switch blending on.
		* @default 'normal'
		*/
		get blendMode() {
			return this._blendMode;
		}
		set blendMode(value) {
			this.blend = value !== "none";
			this._blendMode = value;
			this._blendModeId = blendModeIds[value] || 0;
		}
		/**
		* The polygon offset. Setting this property to anything other than 0 will automatically enable polygon offset fill.
		* @default 0
		*/
		get polygonOffset() {
			return this._polygonOffset;
		}
		set polygonOffset(value) {
			this.offsets = !!value;
			this._polygonOffset = value;
		}
		toString() {
			return `[pixi.js/core:State blendMode=${this.blendMode} clockwiseFrontFace=${this.clockwiseFrontFace} culling=${this.culling} depthMask=${this.depthMask} polygonOffset=${this.polygonOffset}]`;
		}
		/**
		* A quickly getting an instance of a State that is configured for 2d rendering.
		* @returns a new State with values set for 2d rendering
		*/
		static for2d() {
			const state = new _State();
			state.depthTest = false;
			state.depthMask = false;
			state.blend = true;
			return state;
		}
	};
	_State.default2d = _State.for2d();
	State = _State;
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/filters/Filter.mjs
var _Filter, Filter;
var init_Filter = __esmMin((() => {
	init_GlProgram();
	init_GpuProgram();
	init_Shader();
	init_State();
	_Filter = class _Filter extends Shader {
		/**
		* @param options - The optional parameters of this filter.
		*/
		constructor(options) {
			options = {
				..._Filter.defaultOptions,
				...options
			};
			super(options);
			/** If enabled is true the filter is applied, if false it will not. */
			this.enabled = true;
			/**
			* The gpu state the filter requires to render.
			* @internal
			*/
			this._state = State.for2d();
			this.blendMode = options.blendMode;
			this.padding = options.padding;
			if (typeof options.antialias === "boolean") this.antialias = options.antialias ? "on" : "off";
			else this.antialias = options.antialias;
			this.resolution = options.resolution;
			this.blendRequired = options.blendRequired;
			this.clipToViewport = options.clipToViewport;
			this.addResource("uTexture", 0, 1);
			if (options.blendRequired) this.addResource("uBackTexture", 0, 3);
		}
		/**
		* Applies the filter
		* @param filterManager - The renderer to retrieve the filter from
		* @param input - The input render target.
		* @param output - The target to output to.
		* @param clearMode - Should the output be cleared before rendering to it
		*/
		apply(filterManager, input, output, clearMode) {
			filterManager.applyFilter(this, input, output, clearMode);
		}
		/**
		* Get the blend mode of the filter.
		* @default "normal"
		*/
		get blendMode() {
			return this._state.blendMode;
		}
		/** Sets the blend mode of the filter. */
		set blendMode(value) {
			this._state.blendMode = value;
		}
		/**
		* A short hand function to create a filter based of a vertex and fragment shader src.
		* @param options
		* @returns A shiny new PixiJS filter!
		*/
		static from(options) {
			const { gpu, gl, ...rest } = options;
			let gpuProgram;
			let glProgram;
			if (gpu) gpuProgram = GpuProgram.from(gpu);
			if (gl) glProgram = GlProgram.from(gl);
			return new _Filter({
				gpuProgram,
				glProgram,
				...rest
			});
		}
	};
	/** The default filter settings */
	_Filter.defaultOptions = {
		blendMode: "normal",
		resolution: 1,
		padding: 0,
		antialias: "off",
		blendRequired: false,
		clipToViewport: true
	};
	Filter = _Filter;
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/filters/defaults/defaultFilter.vert.mjs
var vertex;
var init_defaultFilter_vert = __esmMin((() => {
	vertex = "in vec2 aPosition;\nout vec2 vTextureCoord;\n\nuniform vec4 uInputSize;\nuniform vec4 uOutputFrame;\nuniform vec4 uOutputTexture;\n\nvec4 filterVertexPosition( void )\n{\n    vec2 position = aPosition * uOutputFrame.zw + uOutputFrame.xy;\n    \n    position.x = position.x * (2.0 / uOutputTexture.x) - 1.0;\n    position.y = position.y * (2.0*uOutputTexture.z / uOutputTexture.y) - uOutputTexture.z;\n\n    return vec4(position, 0.0, 1.0);\n}\n\nvec2 filterTextureCoord( void )\n{\n    return aPosition * (uOutputFrame.zw * uInputSize.zw);\n}\n\nvoid main(void)\n{\n    gl_Position = filterVertexPosition();\n    vTextureCoord = filterTextureCoord();\n}\n";
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/filters/defaults/passthrough/passthrough.frag.mjs
var fragment;
var init_passthrough_frag = __esmMin((() => {
	fragment = "in vec2 vTextureCoord;\nout vec4 finalColor;\nuniform sampler2D uTexture;\nvoid main() {\n    finalColor = texture(uTexture, vTextureCoord);\n}\n";
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/filters/defaults/passthrough/passthrough.wgsl.mjs
var source;
var init_passthrough_wgsl = __esmMin((() => {
	source = "struct GlobalFilterUniforms {\n  uInputSize: vec4<f32>,\n  uInputPixel: vec4<f32>,\n  uInputClamp: vec4<f32>,\n  uOutputFrame: vec4<f32>,\n  uGlobalFrame: vec4<f32>,\n  uOutputTexture: vec4<f32>,\n};\n\n@group(0) @binding(0) var <uniform> gfu: GlobalFilterUniforms;\n@group(0) @binding(1) var uTexture: texture_2d<f32>;\n@group(0) @binding(2) var uSampler: sampler;\n\nstruct VSOutput {\n  @builtin(position) position: vec4<f32>,\n  @location(0) uv: vec2<f32>\n};\n\nfn filterVertexPosition(aPosition: vec2<f32>) -> vec4<f32>\n{\n    var position = aPosition * gfu.uOutputFrame.zw + gfu.uOutputFrame.xy;\n\n    position.x = position.x * (2.0 / gfu.uOutputTexture.x) - 1.0;\n    position.y = position.y * (2.0 * gfu.uOutputTexture.z / gfu.uOutputTexture.y) - gfu.uOutputTexture.z;\n\n    return vec4(position, 0.0, 1.0);\n}\n\nfn filterTextureCoord(aPosition: vec2<f32>) -> vec2<f32>\n{\n    return aPosition * (gfu.uOutputFrame.zw * gfu.uInputSize.zw);\n}\n\n@vertex\nfn mainVertex(\n  @location(0) aPosition: vec2<f32>,\n) -> VSOutput {\n  return VSOutput(\n   filterVertexPosition(aPosition),\n   filterTextureCoord(aPosition)\n  );\n}\n\n@fragment\nfn mainFragment(\n  @location(0) uv: vec2<f32>,\n) -> @location(0) vec4<f32> {\n    return textureSample(uTexture, uSampler, uv);\n}\n";
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/filters/defaults/passthrough/PassthroughFilter.mjs
var PassthroughFilter;
var init_PassthroughFilter = __esmMin((() => {
	init_GlProgram();
	init_GpuProgram();
	init_Filter();
	init_defaultFilter_vert();
	init_passthrough_frag();
	init_passthrough_wgsl();
	PassthroughFilter = class extends Filter {
		constructor() {
			const gpuProgram = GpuProgram.from({
				vertex: {
					source,
					entryPoint: "mainVertex"
				},
				fragment: {
					source,
					entryPoint: "mainFragment"
				},
				name: "passthrough-filter"
			});
			const glProgram = GlProgram.from({
				vertex,
				fragment,
				name: "passthrough-filter"
			});
			super({
				gpuProgram,
				glProgram
			});
		}
	};
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/rendering/renderers/shared/buffer/const.mjs
var BufferUsage;
var init_const = __esmMin((() => {
	BufferUsage = /* @__PURE__ */ ((BufferUsage2) => {
		BufferUsage2[BufferUsage2["MAP_READ"] = 1] = "MAP_READ";
		BufferUsage2[BufferUsage2["MAP_WRITE"] = 2] = "MAP_WRITE";
		BufferUsage2[BufferUsage2["COPY_SRC"] = 4] = "COPY_SRC";
		BufferUsage2[BufferUsage2["COPY_DST"] = 8] = "COPY_DST";
		BufferUsage2[BufferUsage2["INDEX"] = 16] = "INDEX";
		BufferUsage2[BufferUsage2["VERTEX"] = 32] = "VERTEX";
		BufferUsage2[BufferUsage2["UNIFORM"] = 64] = "UNIFORM";
		BufferUsage2[BufferUsage2["STORAGE"] = 128] = "STORAGE";
		BufferUsage2[BufferUsage2["INDIRECT"] = 256] = "INDIRECT";
		BufferUsage2[BufferUsage2["QUERY_RESOLVE"] = 512] = "QUERY_RESOLVE";
		BufferUsage2[BufferUsage2["STATIC"] = 1024] = "STATIC";
		return BufferUsage2;
	})(BufferUsage || {});
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/rendering/renderers/shared/buffer/Buffer.mjs
var Buffer$1;
var init_Buffer = __esmMin((() => {
	init_eventemitter3();
	init_uid();
	init_const();
	Buffer$1 = class extends eventemitter3_default {
		/**
		* Creates a new Buffer with the given options
		* @param options - the options for the buffer
		*/
		constructor(options) {
			let { data, size } = options;
			const { usage, label, shrinkToFit } = options;
			super();
			/**
			* emits when the underlying buffer has changed shape (i.e. resized) or been unloaded,
			* letting the renderer know that it needs to discard the old buffer on the GPU and create a new one
			* @event change
			*/
			/**
			* emits when the underlying buffer data has been updated. letting the renderer know
			* that it needs to update the buffer on the GPU
			* @event update
			*/
			/**
			* emits when the buffer is destroyed. letting the renderer know that it needs to destroy the buffer on the GPU
			* @event destroy
			*/
			/** @internal */
			this._gpuData = /* @__PURE__ */ Object.create(null);
			/** @internal */
			this._gcLastUsed = -1;
			/** If set to true, the buffer will be garbage collected automatically when it is not used. */
			this.autoGarbageCollect = true;
			/** a unique id for this uniform group used through the renderer */
			this.uid = uid("buffer");
			/**
			* a resource type, used to identify how to handle it when its in a bind group / shader resource
			* @internal
			*/
			this._resourceType = "buffer";
			/**
			* the resource id used internally by the renderer to build bind group keys
			* @internal
			*/
			this._resourceId = uid("resource");
			/** @internal */
			this._updateID = 1;
			/** @internal */
			this._updateOffset = 0;
			this._dataInt32 = null;
			/**
			* should the GPU buffer be shrunk when the data becomes smaller?
			* changing this will cause the buffer to be destroyed and a new one created on the GPU
			* this can be expensive, especially if the buffer is already big enough!
			* setting this to false will prevent the buffer from being shrunk. This will yield better performance
			* if you are constantly setting data that is changing size often.
			* @default true
			*/
			this.shrinkToFit = true;
			/**
			* Has the buffer been destroyed?
			* @readonly
			*/
			this.destroyed = false;
			if (data instanceof Array) data = new Float32Array(data);
			this._data = data;
			size ?? (size = data?.byteLength);
			const mappedAtCreation = !!data;
			this.descriptor = {
				size,
				usage,
				mappedAtCreation,
				label
			};
			this.shrinkToFit = shrinkToFit ?? true;
		}
		/** the data in the buffer */
		get data() {
			return this._data;
		}
		set data(value) {
			this.setDataWithSize(value, value.length, true);
		}
		get dataInt32() {
			if (!this._dataInt32) this._dataInt32 = new Int32Array(this.data.buffer);
			return this._dataInt32;
		}
		/** whether the buffer is static or not */
		get static() {
			return !!(this.descriptor.usage & BufferUsage.STATIC);
		}
		set static(value) {
			if (value) this.descriptor.usage |= BufferUsage.STATIC;
			else this.descriptor.usage &= ~BufferUsage.STATIC;
		}
		/**
		* Sets the data in the buffer to the given value. This will immediately update the buffer on the GPU.
		* If you only want to update a subset of the buffer, you can pass in the size of the data.
		* @param value - the data to set
		* @param size - the size of the data in bytes
		* @param syncGPU - should the buffer be updated on the GPU immediately?
		*/
		setDataWithSize(value, size, syncGPU) {
			this._updateID++;
			this._updateSize = size * value.BYTES_PER_ELEMENT;
			this._updateOffset = 0;
			if (this._data === value) {
				if (syncGPU) this.emit("update", this);
				return;
			}
			const oldData = this._data;
			this._data = value;
			this._dataInt32 = null;
			if (!oldData || oldData.length !== value.length) {
				if (!this.shrinkToFit && oldData && value.byteLength < oldData.byteLength) {
					if (syncGPU) this.emit("update", this);
				} else {
					this.descriptor.size = value.byteLength;
					this._resourceId = uid("resource");
					this.emit("change", this);
				}
				return;
			}
			if (syncGPU) this.emit("update", this);
		}
		/**
		* updates the buffer on the GPU to reflect the data in the buffer.
		* By default it will update the entire buffer. If you only want to update a subset of the buffer,
		* you can pass in the size of the buffer to update.
		* @param sizeInBytes - the new size of the buffer in bytes
		* @param offsetInBytes - the offset to start updating from
		*/
		update(sizeInBytes, offsetInBytes) {
			this._updateSize = sizeInBytes ?? this._updateSize;
			this._updateOffset = offsetInBytes || 0;
			this._updateID++;
			this.emit("update", this);
		}
		/** Unloads the buffer from the GPU */
		unload() {
			this.emit("unload", this);
			for (const key in this._gpuData) this._gpuData[key]?.destroy();
			this._gpuData = /* @__PURE__ */ Object.create(null);
			if (!this.destroyed) {
				this._resourceId = uid("resource");
				this.emit("change", this);
			}
		}
		/** Destroys the buffer */
		destroy() {
			this.destroyed = true;
			this.unload();
			this.emit("destroy", this);
			this.emit("change", this);
			this._data = null;
			this.descriptor = null;
			this.removeAllListeners();
		}
	};
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/rendering/renderers/shared/geometry/utils/ensureIsBuffer.mjs
function ensureIsBuffer(buffer, index) {
	if (!(buffer instanceof Buffer$1)) {
		let usage = index ? BufferUsage.INDEX : BufferUsage.VERTEX;
		if (buffer instanceof Array) {
			if (index) {
				buffer = new Uint32Array(buffer);
				usage = BufferUsage.INDEX | BufferUsage.COPY_DST;
			} else {
				buffer = new Float32Array(buffer);
				usage = BufferUsage.VERTEX | BufferUsage.COPY_DST;
			}
		}
		buffer = new Buffer$1({
			data: buffer,
			label: index ? "index-mesh-buffer" : "vertex-mesh-buffer",
			usage
		});
	}
	return buffer;
}
var init_ensureIsBuffer = __esmMin((() => {
	init_Buffer();
	init_const();
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/rendering/renderers/shared/geometry/utils/getGeometryBounds.mjs
function getGeometryBounds(geometry, attributeId, bounds) {
	const attribute = geometry.getAttribute(attributeId);
	if (!attribute) {
		bounds.minX = 0;
		bounds.minY = 0;
		bounds.maxX = 0;
		bounds.maxY = 0;
		return bounds;
	}
	const data = attribute.buffer.data;
	let minX = Infinity;
	let minY = Infinity;
	let maxX = -Infinity;
	let maxY = -Infinity;
	const byteSize = data.BYTES_PER_ELEMENT;
	const offset = (attribute.offset || 0) / byteSize;
	const stride = (attribute.stride || 8) / byteSize;
	for (let i = offset; i < data.length; i += stride) {
		const x = data[i];
		const y = data[i + 1];
		if (x > maxX) maxX = x;
		if (y > maxY) maxY = y;
		if (x < minX) minX = x;
		if (y < minY) minY = y;
	}
	bounds.minX = minX;
	bounds.minY = minY;
	bounds.maxX = maxX;
	bounds.maxY = maxY;
	return bounds;
}
var init_getGeometryBounds = __esmMin((() => {}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/rendering/renderers/shared/geometry/Geometry.mjs
function ensureIsAttribute(attribute) {
	if (attribute instanceof Buffer$1 || Array.isArray(attribute) || attribute.BYTES_PER_ELEMENT) attribute = { buffer: attribute };
	attribute.buffer = ensureIsBuffer(attribute.buffer, false);
	return attribute;
}
var Geometry;
var init_Geometry = __esmMin((() => {
	init_eventemitter3();
	init_Bounds();
	init_uid();
	init_deprecation();
	init_Buffer();
	init_ensureIsBuffer();
	init_getGeometryBounds();
	Geometry = class extends eventemitter3_default {
		/**
		* Create a new instance of a geometry
		* @param options - The options for the geometry.
		*/
		constructor(options = {}) {
			super();
			/** @internal */
			this._gpuData = /* @__PURE__ */ Object.create(null);
			/** If set to true, the resource will be garbage collected automatically when it is not used. */
			this.autoGarbageCollect = true;
			/** @internal */
			this._gcLastUsed = -1;
			/** The unique id of the geometry. */
			this.uid = uid("geometry");
			/**
			* the layout key will be generated by WebGPU all geometries that have the same structure
			* will have the same layout key. This is used to cache the pipeline layout
			* @internal
			*/
			this._layoutKey = 0;
			/** the instance count of the geometry to draw */
			this.instanceCount = 1;
			/**
			* The number of indices to draw, or `0` to draw the whole index buffer.
			*
			* Set this when a geometry only covers a prefix of an index buffer it shares with others - a
			* pool of identical quads, say, where one buffer holds the six indices per quad for the largest
			* batch and each geometry draws as many quads as it currently holds. A `size` passed to the
			* draw call still wins, and a geometry with no index buffer ignores this entirely
			* ({@link Geometry.vertexCount} drives those). Read at draw time only, so changing it never
			* re-uploads or re-lays-out anything.
			* @default 0
			*/
			this.indexCount = 0;
			this._bounds = new Bounds();
			this._boundsDirty = true;
			this._vertexCount = 0;
			this._vertexCountDirty = true;
			const { attributes, indexBuffer, topology } = options;
			this.buffers = [];
			this.attributes = {};
			if (attributes) for (const i in attributes) this.addAttribute(i, attributes[i]);
			this.instanceCount = options.instanceCount ?? 1;
			this.indexCount = options.indexCount ?? 0;
			if (indexBuffer) this.addIndex(indexBuffer);
			this.topology = topology || "triangle-list";
		}
		onBufferUpdate() {
			this._boundsDirty = true;
			this._vertexCountDirty = true;
			this.emit("update", this);
		}
		/**
		* Returns the requested attribute.
		* @param id - The name of the attribute required
		* @returns - The attribute requested.
		*/
		getAttribute(id) {
			return this.attributes[id];
		}
		/**
		* Returns the index buffer
		* @returns - The index buffer.
		*/
		getIndex() {
			return this.indexBuffer;
		}
		/**
		* Returns the requested buffer.
		* @param id - The name of the buffer required.
		* @returns - The buffer requested.
		*/
		getBuffer(id) {
			return this.getAttribute(id).buffer;
		}
		/**
		* The number of vertices in this geometry, derived from the first non-instanced attribute.
		* The value is cached and only recalculated when the geometry's buffers or attributes change.
		*/
		get vertexCount() {
			if (!this._vertexCountDirty) return this._vertexCount;
			this._vertexCountDirty = false;
			const attributes = this.attributes;
			for (const i in attributes) {
				const attribute = attributes[i];
				if (attribute.instance) continue;
				const buffer = attribute.buffer;
				this._vertexCount = buffer.data.length / (attribute.stride / 4 || attribute.size);
				return this._vertexCount;
			}
			this._vertexCount = 0;
			return 0;
		}
		/**
		* Used to figure out how many vertices there are in this geometry
		* @returns the number of vertices in the geometry
		* @deprecated since 8.20.0, use {@link Geometry.vertexCount} instead
		*/
		getSize() {
			deprecation("8.20.0", "Geometry.getSize is deprecated, please use Geometry.vertexCount instead.");
			return this.vertexCount;
		}
		/**
		* Adds an attribute to the geometry.
		* @param name - The name of the attribute to add.
		* @param attributeOption - The attribute option to add.
		*/
		addAttribute(name, attributeOption) {
			const attribute = ensureIsAttribute(attributeOption);
			if (this.buffers.indexOf(attribute.buffer) === -1) {
				this.buffers.push(attribute.buffer);
				attribute.buffer.on("update", this.onBufferUpdate, this);
				attribute.buffer.on("change", this.onBufferUpdate, this);
			}
			this.attributes[name] = attribute;
			this._vertexCountDirty = true;
		}
		/**
		* Adds an index buffer to the geometry.
		* @param indexBuffer - The index buffer to add. Can be a Buffer, TypedArray, or an array of numbers.
		*/
		addIndex(indexBuffer) {
			this.indexBuffer = ensureIsBuffer(indexBuffer, true);
			this.buffers.push(this.indexBuffer);
		}
		/** Returns the bounds of the geometry. */
		get bounds() {
			if (!this._boundsDirty) return this._bounds;
			this._boundsDirty = false;
			return getGeometryBounds(this, "aPosition", this._bounds);
		}
		/** Unloads the geometry from the GPU. */
		unload() {
			this.emit("unload", this);
			for (const key in this._gpuData) this._gpuData[key]?.destroy();
			this._gpuData = /* @__PURE__ */ Object.create(null);
		}
		/**
		* destroys the geometry.
		* @param destroyBuffers - destroy the buffers associated with this geometry
		*/
		destroy(destroyBuffers = false) {
			this.emit("destroy", this);
			for (const buffer of this.buffers) {
				buffer.off("update", this.onBufferUpdate, this);
				buffer.off("change", this.onBufferUpdate, this);
				if (destroyBuffers) buffer.destroy();
			}
			this.unload();
			this.removeAllListeners();
			this.attributes = null;
			this.buffers = null;
			this.indexBuffer = null;
			this._bounds = null;
		}
	};
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/filters/FilterSystem.mjs
var quadGeometry, FilterData, FilterSystem;
var init_FilterSystem = __esmMin((() => {
	init_Extensions();
	init_PassthroughFilter();
	init_Matrix();
	init_BindGroup();
	init_Geometry();
	init_UniformGroup();
	init_Texture();
	init_TexturePool();
	init_types$1();
	init_Bounds();
	init_getRenderableBounds();
	init_warn();
	quadGeometry = new Geometry({
		attributes: { aPosition: {
			buffer: new Float32Array([
				0,
				0,
				1,
				0,
				1,
				1,
				0,
				1
			]),
			format: "float32x2",
			stride: 8,
			offset: 0
		} },
		indexBuffer: new Uint32Array([
			0,
			1,
			2,
			0,
			2,
			3
		])
	});
	FilterData = class {
		constructor() {
			/**
			* Indicates whether the filter should be skipped.
			* @type {boolean}
			*/
			this.skip = false;
			/**
			* The texture to which the filter is applied.
			* @type {Texture}
			*/
			this.inputTexture = null;
			/**
			* The back texture used for blending, if required.
			* @type {Texture | null}
			*/
			this.backTexture = null;
			/**
			* The list of filters to be applied.
			* @type {Filter[]}
			*/
			this.filters = null;
			/**
			* The bounds of the filter area.
			* @type {Bounds}
			*/
			this.bounds = new Bounds();
			/**
			* The container to which the filter is applied.
			* @type {Container}
			*/
			this.container = null;
			/**
			* Indicates whether blending is required for the filter.
			* @type {boolean}
			*/
			this.blendRequired = false;
			/**
			* The render surface where the output of the filter is rendered.
			* @type {RenderSurface}
			*/
			this.outputRenderSurface = null;
			/** The first enabled filter index in the current filter list. */
			this.firstEnabledIndex = -1;
			/** The last enabled filter index in the current filter list. */
			this.lastEnabledIndex = -1;
		}
	};
	FilterSystem = class {
		constructor(renderer) {
			this._filterStackIndex = 0;
			this._filterStack = [];
			this._filterGlobalUniforms = new UniformGroup({
				uInputSize: {
					value: /* @__PURE__ */ new Float32Array(4),
					type: "vec4<f32>"
				},
				uInputPixel: {
					value: /* @__PURE__ */ new Float32Array(4),
					type: "vec4<f32>"
				},
				uInputClamp: {
					value: /* @__PURE__ */ new Float32Array(4),
					type: "vec4<f32>"
				},
				uOutputFrame: {
					value: /* @__PURE__ */ new Float32Array(4),
					type: "vec4<f32>"
				},
				uGlobalFrame: {
					value: /* @__PURE__ */ new Float32Array(4),
					type: "vec4<f32>"
				},
				uOutputTexture: {
					value: /* @__PURE__ */ new Float32Array(4),
					type: "vec4<f32>"
				}
			});
			this._globalFilterBindGroup = new BindGroup({});
			this.renderer = renderer;
		}
		/**
		* The back texture of the currently active filter. Requires the filter to have `blendRequired` set to true.
		* @readonly
		*/
		get activeBackTexture() {
			return this._activeFilterData?.backTexture;
		}
		/**
		* Pushes a filter instruction onto the filter stack.
		* @param instruction - The instruction containing the filter effect and container.
		* @internal
		*/
		push(instruction) {
			const renderer = this.renderer;
			const filters = instruction.filterEffect.filters;
			const filterData = this._pushFilterData();
			filterData.skip = false;
			filterData.filters = filters;
			filterData.container = instruction.container;
			filterData.outputRenderSurface = renderer.renderTarget.renderSurface;
			const colorTextureSource = renderer.renderTarget.renderTarget.colorTexture.source;
			const rootResolution = colorTextureSource.resolution;
			const rootAntialias = colorTextureSource.antialias;
			if (filters.every((filter) => !filter.enabled)) {
				filterData.skip = true;
				return;
			}
			const bounds = filterData.bounds;
			this._calculateFilterArea(instruction, bounds);
			this._calculateFilterBounds(filterData, renderer.renderTarget.rootViewPort, rootAntialias, rootResolution, 1);
			if (filterData.skip) return;
			const previousFilterData = this._getPreviousFilterData();
			this._setupFilterTextures(filterData, bounds, renderer, previousFilterData);
		}
		/**
		* Applies filters to a texture.
		*
		* This method takes a texture and a list of filters, applies the filters to the texture,
		* and returns the resulting texture.
		* @param {object} params - The parameters for applying filters.
		* @param {Texture} params.texture - The texture to apply filters to.
		* @param {Filter[]} params.filters - The filters to apply.
		* @returns {Texture} The resulting texture after all filters have been applied.
		* @example
		*
		* ```ts
		* // Create a texture and a list of filters
		* const texture = new Texture(...);
		* const filters = [new BlurFilter(), new ColorMatrixFilter()];
		*
		* // Apply the filters to the texture
		* const resultTexture = renderer.filter.generateFilteredTexture({ texture, filters });
		*
		* // Use the resulting texture
		* sprite.texture = resultTexture;
		* ```
		*
		* Key Points:
		* 1. padding is not currently supported here - so clipping may occur with filters that use padding.
		* 2. If all filters are disabled or skipped, the original texture is returned.
		*/
		generateFilteredTexture({ texture, filters }) {
			if (filters.every((filter) => !filter.enabled)) return texture;
			const filterData = this._pushFilterData();
			this._activeFilterData = filterData;
			filterData.skip = false;
			filterData.filters = filters;
			const colorTextureSource = texture.source;
			const rootResolution = colorTextureSource.resolution;
			const rootAntialias = colorTextureSource.antialias;
			const bounds = filterData.bounds;
			bounds.clear();
			bounds.addRect(texture.frame);
			this._calculateFilterBounds(filterData, bounds.rectangle, rootAntialias, rootResolution, 0);
			if (filterData.skip) {
				this._popFilterData();
				return texture;
			}
			filterData.outputRenderSurface = TexturePool.getOptimalTexture({
				width: bounds.width,
				height: bounds.height,
				resolution: filterData.resolution,
				antialias: filterData.antialias
			});
			filterData.backTexture = Texture.EMPTY;
			filterData.inputTexture = texture;
			this.renderer.renderTarget.finishRenderPass();
			this._applyFiltersToTexture(filterData, true);
			const outputTexture = filterData.outputRenderSurface;
			outputTexture.source.alphaMode = "premultiplied-alpha";
			this._popFilterData();
			return outputTexture;
		}
		/** @internal */
		pop() {
			const renderer = this.renderer;
			const filterData = this._popFilterData();
			if (filterData.skip) return;
			renderer.globalUniforms.pop();
			renderer.renderTarget.finishRenderPass();
			this._activeFilterData = filterData;
			this._applyFiltersToTexture(filterData, false);
			if (filterData.blendRequired) TexturePool.returnTexture(filterData.backTexture);
			TexturePool.returnTexture(filterData.inputTexture);
		}
		/**
		* Copies the last render surface to a texture.
		* @param lastRenderSurface - The last render surface to copy from.
		* @param bounds - The bounds of the area to copy.
		* @param previousBounds - The previous bounds to use for offsetting the copy.
		*/
		getBackTexture(lastRenderSurface, bounds, previousBounds) {
			const backgroundResolution = lastRenderSurface.colorTexture.source._resolution;
			const backTexture = TexturePool.getOptimalTexture({
				width: bounds.width,
				height: bounds.height,
				resolution: backgroundResolution
			});
			let x = bounds.minX;
			let y = bounds.minY;
			if (previousBounds) {
				x -= previousBounds.minX;
				y -= previousBounds.minY;
			}
			x = Math.floor(x * backgroundResolution);
			y = Math.floor(y * backgroundResolution);
			const width = Math.ceil(bounds.width * backgroundResolution);
			const height = Math.ceil(bounds.height * backgroundResolution);
			this.renderer.renderTarget.copyToTexture(lastRenderSurface, backTexture, {
				x,
				y
			}, {
				width,
				height
			}, {
				x: 0,
				y: 0
			});
			return backTexture;
		}
		/**
		* Applies a filter to a texture.
		* @param filter - The filter to apply.
		* @param input - The input texture.
		* @param output - The output render surface.
		* @param clear - Whether to clear the output surface before applying the filter.
		*/
		applyFilter(filter, input, output, clear) {
			const renderer = this.renderer;
			const filterData = this._activeFilterData;
			const isFinalTarget = filterData.outputRenderSurface === output;
			const closestFilterData = this._findClosestFilterData();
			const resolution = closestFilterData ? closestFilterData.inputTexture.source._resolution : renderer.renderTarget.rootRenderTarget.colorTexture.source._resolution;
			let offsetX = 0;
			let offsetY = 0;
			if (isFinalTarget && closestFilterData) {
				offsetX = closestFilterData.bounds.minX;
				offsetY = closestFilterData.bounds.minY;
			}
			this._updateFilterUniforms(input, output, filterData, offsetX, offsetY, resolution, isFinalTarget, clear);
			const filterToApply = filter.enabled ? filter : this._getPassthroughFilter();
			this._setupBindGroupsAndRender(filterToApply, input, renderer);
		}
		/**
		* Multiply _input normalized coordinates_ to this matrix to get _sprite texture normalized coordinates_.
		*
		* Use `outputMatrix * vTextureCoord` in the shader.
		* @param outputMatrix - The matrix to output to.
		* @param {Sprite} sprite - The sprite to map to.
		* @returns The mapped matrix.
		*/
		calculateSpriteMatrix(outputMatrix, sprite) {
			const data = this._activeFilterData;
			const mappedMatrix = outputMatrix.set(data.inputTexture._source.width, 0, 0, data.inputTexture._source.height, data.bounds.minX, data.bounds.minY);
			const worldTransform = sprite.worldTransform.copyTo(Matrix.shared);
			const renderGroup = sprite.renderGroup || sprite.parentRenderGroup;
			if (renderGroup && renderGroup.cacheToLocalTransform) worldTransform.prepend(renderGroup.cacheToLocalTransform);
			worldTransform.invert();
			mappedMatrix.prepend(worldTransform);
			mappedMatrix.scale(1 / sprite.texture.orig.width, 1 / sprite.texture.orig.height);
			mappedMatrix.translate(sprite.anchor.x, sprite.anchor.y);
			return mappedMatrix;
		}
		destroy() {
			this._passthroughFilter?.destroy(true);
			this._passthroughFilter = null;
		}
		_getPassthroughFilter() {
			this._passthroughFilter ?? (this._passthroughFilter = new PassthroughFilter());
			return this._passthroughFilter;
		}
		/**
		* Sets up the bind groups and renders the filter.
		* @param filter - The filter to apply
		* @param input - The input texture
		* @param renderer - The renderer instance
		*/
		_setupBindGroupsAndRender(filter, input, renderer) {
			if (renderer.renderPipes.uniformBatch) {
				const batchUniforms = renderer.renderPipes.uniformBatch.getUboResource(this._filterGlobalUniforms);
				this._globalFilterBindGroup.setResource(batchUniforms, 0);
			} else this._globalFilterBindGroup.setResource(this._filterGlobalUniforms, 0);
			this._globalFilterBindGroup.setResource(input.source, 1);
			this._globalFilterBindGroup.setResource(input.source.style, 2);
			filter.groups[0] = this._globalFilterBindGroup;
			renderer.encoder.draw({
				geometry: quadGeometry,
				shader: filter,
				state: filter._state,
				topology: "triangle-list"
			});
			if (renderer.type === RendererType.WEBGL) renderer.renderTarget.finishRenderPass();
		}
		/**
		* Sets up the filter textures including input texture and back texture if needed.
		* @param filterData - The filter data to update
		* @param bounds - The bounds for the texture
		* @param renderer - The renderer instance
		* @param previousFilterData - The previous filter data for back texture calculation
		*/
		_setupFilterTextures(filterData, bounds, renderer, previousFilterData) {
			filterData.backTexture = Texture.EMPTY;
			filterData.inputTexture = TexturePool.getOptimalTexture({
				width: bounds.width,
				height: bounds.height,
				resolution: filterData.resolution,
				antialias: filterData.antialias
			});
			if (filterData.blendRequired) {
				renderer.renderTarget.finishRenderPass();
				const renderTarget = renderer.renderTarget.getRenderTarget(filterData.outputRenderSurface);
				filterData.backTexture = this.getBackTexture(renderTarget, bounds, previousFilterData?.bounds);
			}
			renderer.renderTarget.bind({
				target: filterData.inputTexture,
				clear: true
			});
			renderer.globalUniforms.push({ offset: bounds });
		}
		/**
		* Updates the filter uniforms with the current filter state.
		* @param input - The input texture
		* @param output - The output render surface
		* @param filterData - The current filter data
		* @param offsetX - The X offset for positioning
		* @param offsetY - The Y offset for positioning
		* @param resolution - The current resolution
		* @param isFinalTarget - Whether this is the final render target
		* @param clear - Whether to clear the output surface
		*/
		_updateFilterUniforms(input, output, filterData, offsetX, offsetY, resolution, isFinalTarget, clear) {
			const uniforms = this._filterGlobalUniforms.uniforms;
			const outputFrame = uniforms.uOutputFrame;
			const inputSize = uniforms.uInputSize;
			const inputPixel = uniforms.uInputPixel;
			const inputClamp = uniforms.uInputClamp;
			const globalFrame = uniforms.uGlobalFrame;
			const outputTexture = uniforms.uOutputTexture;
			if (isFinalTarget) {
				outputFrame[0] = filterData.bounds.minX - offsetX;
				outputFrame[1] = filterData.bounds.minY - offsetY;
			} else {
				outputFrame[0] = 0;
				outputFrame[1] = 0;
			}
			outputFrame[2] = input.frame.width;
			outputFrame[3] = input.frame.height;
			inputSize[0] = input.source.width;
			inputSize[1] = input.source.height;
			inputSize[2] = 1 / inputSize[0];
			inputSize[3] = 1 / inputSize[1];
			inputPixel[0] = input.source.pixelWidth;
			inputPixel[1] = input.source.pixelHeight;
			inputPixel[2] = 1 / inputPixel[0];
			inputPixel[3] = 1 / inputPixel[1];
			inputClamp[0] = .5 * inputPixel[2];
			inputClamp[1] = .5 * inputPixel[3];
			inputClamp[2] = input.frame.width * inputSize[2] - .5 * inputPixel[2];
			inputClamp[3] = input.frame.height * inputSize[3] - .5 * inputPixel[3];
			const rootTexture = this.renderer.renderTarget.rootRenderTarget.colorTexture;
			globalFrame[0] = offsetX * resolution;
			globalFrame[1] = offsetY * resolution;
			globalFrame[2] = rootTexture.source.width * resolution;
			globalFrame[3] = rootTexture.source.height * resolution;
			if (output instanceof Texture) output.source.resource = null;
			const renderTarget = this.renderer.renderTarget.getRenderTarget(output);
			this.renderer.renderTarget.bind({
				target: output,
				clear: !!clear
			});
			if (output instanceof Texture) {
				outputTexture[0] = output.frame.width;
				outputTexture[1] = output.frame.height;
			} else {
				outputTexture[0] = renderTarget.width;
				outputTexture[1] = renderTarget.height;
			}
			outputTexture[2] = renderTarget.isRoot ? -1 : 1;
			this._filterGlobalUniforms.update();
		}
		/**
		* Finds the non-skipped entry closest to the top of the filter stack.
		*
		* `pop()` removes its entry before it applies the filters, so the result is the enclosing filter's entry.
		* `generateFilteredTexture()` applies the filters while its entry is still on the stack, so the result is that entry.
		* @returns The entry, or null if there is none
		*/
		_findClosestFilterData() {
			for (let i = this._filterStackIndex - 1; i >= 0; i--) {
				const filterData = this._filterStack[i];
				if (!filterData.skip) return filterData;
			}
			return null;
		}
		/**
		* Calculates the filter area bounds based on the instruction type.
		* @param instruction - The filter instruction
		* @param bounds - The bounds object to populate
		*/
		_calculateFilterArea(instruction, bounds) {
			if (instruction.renderables) getGlobalRenderableBounds(instruction.renderables, bounds);
			else if (instruction.filterEffect.filterArea) {
				bounds.clear();
				bounds.addRect(instruction.filterEffect.filterArea);
				bounds.applyMatrix(instruction.container.worldTransform);
			} else instruction.container.getFastGlobalBounds(true, bounds);
			if (instruction.container) {
				const filterFrameTransform = (instruction.container.renderGroup || instruction.container.parentRenderGroup).cacheToLocalTransform;
				if (filterFrameTransform) bounds.applyMatrix(filterFrameTransform);
			}
		}
		_applyFiltersToTexture(filterData, clear) {
			const inputTexture = filterData.inputTexture;
			const bounds = filterData.bounds;
			const filters = filterData.filters;
			const firstEnabled = filterData.firstEnabledIndex;
			const lastEnabled = filterData.lastEnabledIndex;
			this._globalFilterBindGroup.setResource(inputTexture.source.style, 2);
			this._globalFilterBindGroup.setResource(filterData.backTexture.source, 3);
			if (firstEnabled === lastEnabled) filters[firstEnabled].apply(this, inputTexture, filterData.outputRenderSurface, clear);
			else {
				let flip = filterData.inputTexture;
				const tempTexture = TexturePool.getOptimalTexture({
					width: bounds.width,
					height: bounds.height,
					resolution: flip.source._resolution
				});
				let flop = tempTexture;
				for (let i = firstEnabled; i < lastEnabled; i++) {
					const filter = filters[i];
					if (!filter.enabled) continue;
					filter.apply(this, flip, flop, true);
					const t = flip;
					flip = flop;
					flop = t;
				}
				filters[lastEnabled].apply(this, flip, filterData.outputRenderSurface, clear);
				TexturePool.returnTexture(tempTexture);
			}
		}
		_calculateFilterBounds(filterData, viewPort, rootAntialias, rootResolution, paddingMultiplier) {
			const renderer = this.renderer;
			const bounds = filterData.bounds;
			const filters = filterData.filters;
			let resolution = Infinity;
			let padding = 0;
			let antialias = true;
			let blendRequired = false;
			let enabled = false;
			let clipToViewport = true;
			let firstEnabledIndex = -1;
			let lastEnabledIndex = -1;
			for (let i = 0; i < filters.length; i++) {
				const filter = filters[i];
				if (!filter.enabled) continue;
				if (firstEnabledIndex === -1) firstEnabledIndex = i;
				lastEnabledIndex = i;
				resolution = Math.min(resolution, filter.resolution === "inherit" ? rootResolution : filter.resolution);
				padding += filter.padding;
				if (filter.antialias === "off") antialias = false;
				else if (filter.antialias === "inherit") antialias && (antialias = rootAntialias);
				if (!filter.clipToViewport) clipToViewport = false;
				if (!!!(filter.compatibleRenderers & renderer.type)) {
					enabled = false;
					break;
				}
				if (filter.blendRequired && !(renderer.backBuffer?.useBackBuffer ?? true)) {
					warn("Blend filter requires backBuffer on WebGL renderer to be enabled. Set `useBackBuffer: true` in the renderer options.");
					enabled = false;
					break;
				}
				enabled = true;
				blendRequired || (blendRequired = filter.blendRequired);
			}
			if (!enabled) {
				filterData.skip = true;
				return;
			}
			if (clipToViewport) bounds.fitBounds(0, viewPort.width / rootResolution, 0, viewPort.height / rootResolution);
			bounds.scale(resolution).ceil().scale(1 / resolution).pad((padding | 0) * paddingMultiplier);
			if (!bounds.isPositive) {
				filterData.skip = true;
				return;
			}
			filterData.antialias = antialias;
			filterData.resolution = resolution;
			filterData.blendRequired = blendRequired;
			filterData.firstEnabledIndex = firstEnabledIndex;
			filterData.lastEnabledIndex = lastEnabledIndex;
		}
		_popFilterData() {
			this._filterStackIndex--;
			return this._filterStack[this._filterStackIndex];
		}
		/**
		* Finds the closest non-skipped entry that encloses the filter being pushed.
		*
		* `push()` has already added that filter's own entry, so the search starts one entry below it.
		* @returns The entry, or null if there is none
		*/
		_getPreviousFilterData() {
			for (let i = this._filterStackIndex - 2; i >= 0; i--) {
				const filterData = this._filterStack[i];
				if (!filterData.skip) return filterData;
			}
			return null;
		}
		_pushFilterData() {
			let filterData = this._filterStack[this._filterStackIndex];
			if (!filterData) filterData = this._filterStack[this._filterStackIndex] = new FilterData();
			this._filterStackIndex++;
			return filterData;
		}
	};
	/** @ignore */
	FilterSystem.extension = {
		type: [ExtensionType.WebGLSystem, ExtensionType.WebGPUSystem],
		name: "filter"
	};
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/filters/init.mjs
var init_init = __esmMin((() => {
	init_Extensions();
	init_CanvasFilterSystem();
	init_FilterPipe();
	init_FilterSystem();
	extensions.add(FilterSystem, CanvasFilterSystem);
	extensions.add(FilterPipe);
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/environment-browser/browserAll.mjs
var browserAll_exports = /* @__PURE__ */ __exportAll({});
var init_browserAll = __esmMin((() => {
	init_init$5();
	init_init$4();
	init_init$3();
	init_init$2();
	init_init$1();
	init_init();
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/environment-browser/browserExt.mjs
init_Extensions();
var browserExt = {
	extension: {
		type: ExtensionType.Environment,
		name: "browser",
		priority: -1
	},
	test: () => true,
	load: async () => {
		await Promise.resolve().then(() => (init_browserAll(), browserAll_exports));
	}
};
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/environment-webworker/webworkerAll.mjs
var webworkerAll_exports = /* @__PURE__ */ __exportAll({});
var init_webworkerAll = __esmMin((() => {
	init_init$2();
	init_init$1();
	init_init();
}));
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/environment-webworker/webworkerExt.mjs
init_Extensions();
var webworkerExt = {
	extension: {
		type: ExtensionType.Environment,
		name: "webworker",
		priority: 0
	},
	test: () => typeof self !== "undefined" && self.WorkerGlobalScope !== void 0,
	load: async () => {
		await Promise.resolve().then(() => (init_webworkerAll(), webworkerAll_exports));
	}
};
// node_modules/.pnpm/pixi.js@8.22.0/node_modules/pixi.js/lib/index.mjs
init_Extensions();
init_init$1();
init_init$2();
init_textureFrom();
init_eventemitter3();
extensions.add(browserExt, webworkerExt);
// games/tabao-rush/host/cook-drawing.ts
/** Projected front height from the counter bake. */
var COUNTER_FRONT_HEIGHT = 41.1;
space[89], space[55], space[89];
// games/tabao-rush/src/rules/level.ts
var FLOOR = { kind: "floor" };
var WALL = { kind: "wall" };
var COUNTER = { kind: "counter" };
[
	"##########",
	"#..ss.c..#",
	"#........#",
	"#..##....#",
	"#........#",
	"#........#",
	"##########"
].flatMap((row, y) => Array.from(row, (mark, x) => {
	if (x === 0 && y === 0) return {
		kind: "station",
		stationId: "returns",
		stationType: "return-counter"
	};
	if (mark === "#") return WALL;
	if (mark === "s") return {
		kind: "station",
		stationId: `anchor-${String(y * 10 + x)}`,
		...x === 3 ? { ingredient: "cucumber" } : {}
	};
	if (mark === "c") return COUNTER;
	return FLOOR;
}));
Object.fromEntries(RECIPES.map((r) => [r.id, r.basePoints]));
secondsToSteps(1);
secondsToSteps(5);
secondsToSteps(3);
secondsToSteps(5);
secondsToSteps(3);
secondsToSteps(5);
secondsToSteps(5);
secondsToSteps(6);
secondsToSteps(1);
secondsToSteps(.377);
secondsToSteps(4);
secondsToSteps(6);
secondsToSteps(30);
secondsToSteps(.377);
secondsToSteps(.144);
space[8];
space[8] + Math.ceil((1 - PRESS_SCALE) * 120 / 2);
var TARGET_PLAQUE_TOP = PLAQUE_Y;
var TARGET_PLAQUE_HEIGHT = space[34];
Array.from({ length: duration.fast + 1 }, (_, i) => bezierAt(bezier.out, i / duration.fast));
var leaveDuration = exitDuration("fast");
Array.from({ length: leaveDuration + 1 }, (_, i) => bezierAt(bezier.in, i / leaveDuration));
/** The actual panels.ts fill rectangle; twists use their taller panel. */
function targetPlaque(level, tile, versusPrepared = !!level.kitchenIds?.length) {
	const name = tile === level.extinguisherTile ? "Extinguisher" : stationLabel(level, tile);
	const twist = level.twists?.find((t) => t.tiles?.includes(tile) && twistHasPlaque(level, t.kind, versusPrepared));
	if (name || twist) {
		const word = name || (twist?.kind === "shared-pantry" ? displayName(twist.tiles?.indexOf(tile) === 0 ? twist.ingredient ?? "" : "plates") : twist?.kind === "gold-order" ? "Gold order" : twist?.kind === "trade-across" ? "Throw across" : "Sabo hatch");
		if (x29Piece(level, tile)) return {
			top: space[5],
			height: worldTypeSize(kitchenFit(level.width, level.height, versusPrepared).scale) + space[13]
		};
		const layout = plaqueNameLayout(level, tile, word, kitchenFit(level.width, level.height, versusPrepared).scale);
		return {
			top: PLAQUE_Y + layout.top,
			height: layout.height
		};
	}
}
/** Observed sprite bounds, including the rim's transparent preparation margin. */
function targetRect(tile, width, height, _lane, versus = false, out = {
	x: 0,
	y: 0,
	width: 0,
	height: 0,
	radius: 0
}, plaque = {
	top: TARGET_PLAQUE_TOP,
	height: TARGET_PLAQUE_HEIGHT
}) {
	out.x = projectX(tile % width, width);
	out.y = (versus ? versusProjectY : projectY)(Math.floor(tile / width), height) + (plaque?.top ?? Math.floor(-COUNTER_FRONT_HEIGHT));
	out.width = 120;
	out.height = plaque?.height ?? Math.ceil(103.92);
	out.radius = plaque ? 0 : space[8];
	return out;
}
// games/tabao-rush/host/acceptance-geometry.ts
/** TR-033: station-wide cue surrounds the numbered grid, inside tile bounds. */
var acceptanceBracket = {
	x: 24,
	y: 28,
	width: 114,
	height: 57,
	arm: 8
};
// games/tabao-rush/host/x29-plaques.ts
/** TR-058 / D-497: prepared floor tags, mirrored for the shared middle counter. */
var pieces = /* @__PURE__ */ new WeakMap();
function runs(level) {
	let result = pieces.get(level);
	if (result) return result;
	result = /* @__PURE__ */ new Map();
	if (level.kitchenIds?.length) for (const twist of level.twists ?? []) {
		if (![
			"shared-pantry",
			"gold-order",
			"trade-across",
			"sabo"
		].includes(twist.kind)) continue;
		const tiles = [...twist.tiles ?? []].sort((a, b) => a - b);
		for (const tile of tiles) {
			const middle = tile % level.width === (level.width - 1) / 2;
			const run = (twist.kind !== "shared-pantry" && middle && tiles.includes(tile - level.width) ? result.get(tile - level.width) : void 0) ?? {
				first: tile,
				last: tile,
				middle,
				stock: twist.kind === "shared-pantry"
			};
			run.last = tile;
			result.set(tile, run);
		}
	}
	pieces.set(level, result);
	return result;
}
function x29Piece(level, tile) {
	return runs(level).has(tile);
}
var layouts$1 = /* @__PURE__ */ new WeakMap();
function x29Layout(level, tile, size) {
	let cache = layouts$1.get(level);
	if (!cache) {
		cache = /* @__PURE__ */ new Map();
		layouts$1.set(level, cache);
	}
	const key = String(tile) + ":" + String(size);
	let layout = cache.get(key);
	if (!layout) {
		layout = buildLayout(level, tile, size);
		cache.set(key, layout);
	}
	return layout;
}
function x29Obstacles(level) {
	return level.tiles.flatMap((entry, tile) => {
		if (entry.kind !== "station" && entry.kind !== "counter") return [];
		const x = tile % level.width * 120, y = Math.floor(tile / level.width) * 120 * DEPTH;
		const frame = targetRect(tile, level.width, level.height, 0, true, void 0, targetPlaque(level, tile, true) ?? null);
		const origin = targetRect(tile, level.width, level.height, 0, true, void 0, {
			top: 0,
			height: 0
		});
		return [
			{
				x,
				y: y - COUNTER_FRONT_HEIGHT,
				width: 120,
				height: 120 * DEPTH + COUNTER_FRONT_HEIGHT
			},
			{
				x,
				y: y + frame.y - origin.y,
				width: frame.width,
				height: frame.height
			},
			{
				x: x + acceptanceBracket.x - space[21],
				y: y + acceptanceBracket.y - space[21],
				width: acceptanceBracket.width,
				height: acceptanceBracket.height
			}
		];
	});
}
function x29Intersects(a, b, gap = space[5]) {
	return a.x < b.x + b.width + gap && a.x + a.width + gap > b.x && a.y < b.y + b.height + gap && a.y + a.height + gap > b.y;
}
/** Preparation only: search outwards on the floor, preserving run centre and reflection. */
function buildLayout(level, tile, size) {
	const run = runs(level).get(tile), width = 240 - 2 * space[5], height = size + space[13];
	const column = tile % level.width, row = Math.floor(tile / level.width);
	const right = run?.middle ? true : column > (level.width - 1) / 2;
	const centreTop = ((run ? (run.first + run.last) / 2 : tile) - tile) / level.width * 120 * DEPTH + (120 * DEPTH - height) / 2;
	const obstacles = x29Obstacles(level);
	for (const dy of run?.middle ? [0] : [
		0,
		-120 * DEPTH / 2,
		-120 * DEPTH
	]) {
		const top = centreTop + dy;
		for (let gap = space[13]; gap < level.width * 120; gap += 60) {
			const x = right ? 120 + gap : -width - gap;
			if ((run?.middle ? [x, 120 - x - width] : [x]).every((left) => {
				const box = {
					x: column * 120 + left,
					y: row * 120 * .866 + top,
					width,
					height
				};
				if (box.x < 0 || box.x + width > level.width * 120 || box.y < 0 || box.y + height > level.height * 120 * .866) return false;
				for (let r = Math.floor(box.y / 103.92); r <= Math.floor((box.y + height) / 103.92); r++) for (let c = Math.floor(box.x / 120); c <= Math.floor((box.x + width) / 120); c++) if (level.tiles[r * level.width + c]?.kind !== "floor") return false;
				return !obstacles.some((b) => x29Intersects(box, b));
			})) return {
				x: x + space[5],
				width: width - 2 * space[5],
				baseline: top + size,
				top,
				height,
				rightInset: space[5],
				singleLine: true
			};
		}
	}
	throw Error("No clear floor tag: " + level.id + " tile " + String(tile));
}
secondsToSteps(2);
secondsToSteps(3);
// games/tabao-rush/src/levels/arenas.ts
/** TR-052/TR-058: 120px tiles, identical cook scale to co-op. */
function arena(index, name, venue, interactions) {
	const width = 15, height = 6;
	const pantryIngredient = "chicken";
	const entries = [
		...[
			"rice",
			pantryIngredient,
			"cucumber"
		].map((ingredient) => ({
			kind: "crate",
			ingredient
		})),
		...Array.from({ length: 3 }, () => ({ kind: "chop" })),
		...[
			"rice",
			"plating",
			"serving",
			"return-counter",
			"sink",
			"bin"
		].map((kind) => ({ kind })),
		...Array.from({ length: 2 }, () => ({
			kind: "dish-rack",
			container: "plate"
		}))
	];
	const positions = [
		1,
		2,
		3,
		4,
		5,
		6,
		76,
		77,
		78,
		79,
		80,
		81,
		15,
		30,
		45,
		60
	];
	const mirror = (t) => Math.floor(t / width) * width + width - 1 - t % width;
	const stations = [0, 1].flatMap((team) => entries.flatMap((entry, i) => {
		if (entry.kind === "crate" && interactions.includes("shared-pantry") && entry.ingredient === pantryIngredient) return [];
		const ingredient = interactions.includes("trade-across") && entry.kind === "crate" && entry.ingredient === (team === 0 ? pantryIngredient : "cucumber") ? team === 0 ? "cucumber" : pantryIngredient : entry.ingredient;
		const left = interactions.includes("sabo") && i === 11 ? 45 : positions[i];
		if (left === void 0) throw new Error("Arena perimeter full");
		return [{
			...entry,
			...ingredient ? { ingredient } : {},
			id: `team-${String(team)}-${entry.kind}-${String(i)}`,
			tile: team === 0 ? left : mirror(left),
			kitchen: `team-${String(team)}`,
			facing: left < width ? 2 : left >= 75 ? 6 : team === 0 ? 0 : 4
		}];
	}));
	return {
		id: `arena-${String(index)}`,
		name,
		venue,
		width,
		height,
		kitchens: ["team-0", "team-1"],
		collision: Array.from({ length: 90 }, (_, t) => interactions.includes("sabo") && [66, 68].includes(t) ? "counter" : interactions.includes("sabo") && t === 67 ? "wall" : t % width === 7 ? interactions.includes("trade-across") && [
			22,
			37,
			52,
			67
		].includes(t) || interactions.includes("shared-pantry") && [22, 37].includes(t) || interactions.includes("gold-order") && t === 52 ? "counter" : "wall" : t < width || t >= 75 || t % width === 0 || t % width === 14 ? stations.some((a) => a.tile === t) ? "floor" : "wall" : "floor"),
		stations,
		spawns: [0, 1].flatMap((team) => [
			32,
			33,
			47,
			48
		].map((t) => ({
			tile: team === 0 ? t : mirror(t),
			kitchen: `team-${String(team)}`,
			facing: team === 0 ? 0 : 4
		}))),
		twists: interactions.map((kind) => kind === "shared-pantry" ? {
			kind,
			ingredient: pantryIngredient,
			tiles: [22, 37]
		} : {
			kind,
			tiles: kind === "gold-order" ? [52] : kind === "sabo" ? [66, 68] : [
				22,
				37,
				52,
				67
			]
		}),
		allowedDishes: ["chicken-rice"],
		roundSeconds: 210,
		soloThresholds: [
			200,
			400,
			600
		],
		ordinal: index,
		firesEnabled: false
	};
}
arena(1, "Hawker face-off", "hawker centre", ["shared-pantry", "gold-order"]), arena(2, "Pasar trade", "pasar malam", ["trade-across"]), arena(3, "Zi char sabo", "zi char", ["sabo", "shared-pantry"]);
// games/tabao-rush/src/levels/catalogue.ts
function kitchen(id, name, all) {
	const width = all ? 15 : 11, height = 6;
	const dishes = RECIPES.filter((r) => all || r.id === "chicken-rice");
	const ingredients = [...new Set(dishes.flatMap((r) => r.ingredients.map((p) => p.ingredient === "drink" ? "kopi" : p.ingredient)))];
	const kinds = [...new Set(dishes.flatMap((r) => r.ingredients.flatMap((p) => p.steps.map((s) => s === "spread" ? "plating" : s))))];
	const entries = [
		...ingredients.map((ingredient) => ({
			kind: "crate",
			ingredient
		})),
		...!all ? [{ kind: "chop" }] : [],
		...Array.from({ length: all ? 2 : 1 }, () => ({ kind: "chop" })),
		...kinds.map((kind) => ({ kind })),
		...!all ? [{
			kind: "dish-rack",
			container: "plate"
		}] : [],
		...[
			"plating",
			"serving",
			"return-counter",
			"sink",
			"bin"
		].filter((kind) => !kinds.includes(kind)).map((kind) => ({ kind })),
		...Array.from({ length: all ? 5 : 4 }, () => ({
			kind: "dish-rack",
			container: "plate"
		})),
		{
			kind: "dish-rack",
			container: all ? "cup" : "plate"
		},
		...all ? [{
			kind: "dish-rack",
			container: "bowl"
		}, { kind: "extinguisher" }] : []
	];
	const positions = [
		...Array.from({ length: width - 2 }, (_, x) => x + 1),
		...Array.from({ length: width - 2 }, (_, x) => 5 * width + x + 1),
		...Array.from({ length: 4 }, (_, y) => (y + 1) * width),
		...Array.from({ length: 4 }, (_, y) => (y + 1) * width + width - 1)
	];
	return {
		id,
		name,
		width,
		height,
		collision: Array.from({ length: width * height }, (_, i) => (i % width === 0 || i % width === width - 1) && (i < width || i >= width * 5) ? "wall" : !all && [positions[7], positions[17]].includes(i) ? "counter" : "floor"),
		kitchens: ["coop"],
		spawns: Array.from({ length: 8 }, (_, i) => ({
			tile: 2 * width + i + 1,
			kitchen: "coop",
			facing: 6
		})),
		stations: entries.map((entry, i) => {
			const tile = positions[i];
			if (tile === void 0) throw new Error("Kitchen perimeter full");
			return {
				...entry,
				id: `${entry.kind}-${String(i)}`,
				tile,
				facing: tile < width ? 2 : tile >= width * 5 ? 6 : tile % width === 0 ? 0 : 4,
				kitchen: "coop"
			};
		}).filter((_, i) => all || i !== 7 && i !== 17),
		twists: [],
		venue: all ? "zi char" : "kopitiam",
		allowedDishes: all ? dishes.map((r) => r.id) : ["chicken-rice"],
		roundSeconds: 210,
		soloThresholds: [
			200,
			400,
			600
		],
		ordinal: all ? 5 : 1,
		firesEnabled: all
	};
}
var FIRST_KITCHEN = {
	...kitchen("kopitiam-first-shift", "Kopitiam first shift", false),
	twists: [{ kind: "lunch-rush" }]
};
var legacyKitchen = kitchen("zi-char-test-kitchen", "Zi char test kitchen", true);
var spareRack = legacyKitchen.stations.filter((a) => a.kind === "dish-rack" && a.container === "plate").at(-1);
({ ...legacyKitchen }), legacyKitchen.stations.map((a) => a === spareRack ? {
	id: "plating-extra",
	kind: "plating",
	tile: a.tile,
	facing: a.facing,
	kitchen: a.kitchen
} : a);
/** TR-040/TR-050: cumulative menu; the test kitchen stays outside progression. */
var introduction = [
	"chicken-rice",
	"kopi-teh",
	"char-kway-teow",
	"satay",
	"laksa",
	"rojak",
	"kaya-toast"
];
function shift(ordinal, id, name, venue) {
	const width = 15, height = 6;
	const allowedDishes = introduction.slice(0, Math.min(ordinal, introduction.length));
	const dishes = RECIPES.filter((r) => allowedDishes.includes(r.id));
	const ingredients = [...new Set(dishes.flatMap((r) => r.ingredients.map((p) => p.ingredient === "drink" ? "kopi" : p.ingredient)))];
	const processes = [...new Set(dishes.flatMap((r) => r.ingredients.flatMap((p) => p.steps)))].filter((p) => p !== "chop" && p !== "spread" && p !== "mix");
	const entries = [
		...ingredients.map((ingredient) => ({
			kind: "crate",
			ingredient
		})),
		...Array.from({ length: 3 }, () => ({ kind: "chop" })),
		...processes.map((kind) => ({ kind })),
		...[
			"plating",
			"serving",
			"return-counter",
			"sink",
			"bin"
		].map((kind) => ({ kind })),
		...ordinal >= 5 ? [{ kind: "plating" }] : [],
		...Array.from({ length: 2 }, () => ({
			kind: "dish-rack",
			container: "plate"
		})),
		...[...new Set(dishes.map((r) => r.container))].filter((c) => c !== "plate").map((container) => ({
			kind: "dish-rack",
			container
		}))
	];
	const blocked = new Set({
		2: [
			33,
			34,
			48,
			49
		],
		3: [
			18,
			19,
			28,
			37,
			38,
			39,
			40,
			43,
			47,
			49,
			51,
			57,
			58,
			72,
			73
		],
		4: [
			16,
			17,
			25,
			31,
			35,
			36,
			38,
			46,
			53,
			56,
			57,
			61
		],
		5: [
			18,
			35,
			40,
			41,
			42,
			52,
			53,
			55,
			64,
			72,
			73
		],
		6: [
			21,
			38,
			46,
			47,
			51,
			52,
			53,
			61,
			62,
			63,
			64,
			70,
			71
		],
		7: [
			32,
			33,
			34,
			35,
			36,
			39,
			42,
			47,
			51,
			52,
			54,
			56,
			57
		],
		8: [
			28,
			33,
			40,
			41,
			51,
			55,
			56,
			61,
			62,
			63,
			68
		]
	}[ordinal]);
	const perimeter = [
		...Array.from({ length: 13 }, (_, i) => i + 1),
		...Array.from({ length: 13 }, (_, i) => 76 + i),
		15,
		30,
		45,
		60,
		29,
		44,
		59,
		74
	];
	const isFloor = (t) => t >= 16 && t <= 73 && t % 15 > 0 && t % 15 < 14 && !blocked.has(t);
	const path = ordinal === 4 ? [
		49,
		50,
		65,
		64
	] : ordinal === 6 ? [
		40,
		41,
		56,
		55
	] : ordinal === 8 ? [
		20,
		21,
		36,
		35
	] : [
		36,
		37,
		38,
		37
	];
	const stationFloor = (tile) => isFloor(tile) && (ordinal % 2 !== 0 || ordinal === 2 || !path.includes(tile));
	const access = (tile) => {
		for (const [delta, direction] of [
			[15, 2],
			[-15, 6],
			[1, 0],
			[-1, 4]
		]) if (stationFloor(tile + delta)) return direction;
		throw new Error(`No access at ${String(tile)}`);
	};
	const positions = [...perimeter, ...blocked].filter((t) => !(ordinal >= 5 ? [
		6,
		7,
		8
	] : [7]).includes(t) && [
		15,
		-15,
		1,
		-1
	].some((d) => stationFloor(t + d)));
	const assigned = /* @__PURE__ */ new Map();
	const available = new Set(positions);
	const assign = (index, eligible, preferIsland = false) => {
		const tile = (preferIsland ? [...blocked].find((t) => available.has(t) && eligible(t)) : void 0) ?? positions.find((t) => available.has(t) && eligible(t));
		if (tile === void 0) throw new Error("Kitchen has no safe station position");
		assigned.set(index, tile);
		available.delete(tile);
	};
	entries.forEach((entry, index) => {
		if (entry.kind === "crate" && ordinal % 2 !== 0) assign(index, (tile) => ordinal % 2 === 0 || Math.floor(tile / width) < (ordinal === 5 ? 3 : 2), true);
	});
	entries.forEach((entry, index) => {
		if (![
			"crate",
			"serving",
			"return-counter",
			"dish-rack"
		].includes(entry.kind)) assign(index, (tile) => (tile < width || tile >= 75) && (entry.kind !== "plating" || Math.floor(tile / width) > (ordinal === 5 ? 3 : 2)));
	});
	entries.forEach((entry, index) => {
		if (entry.kind === "crate" && ordinal % 2 === 0) assign(index, () => true);
	});
	entries.forEach((_, index) => {
		if (!assigned.has(index)) assign(index, () => true);
	});
	const stations = entries.map((entry, i) => {
		const tile = ordinal === 2 ? positions[i] : assigned.get(i);
		if (tile === void 0) throw new Error("Kitchen station missing");
		return {
			...entry,
			id: `${entry.kind}-${String(i)}`,
			tile,
			facing: access(tile),
			kitchen: "coop"
		};
	});
	if (ordinal >= 5) stations.push({
		id: "extinguisher",
		kind: "extinguisher",
		tile: 7,
		facing: 2,
		kitchen: "coop"
	});
	const used = new Set(stations.map((s) => s.tile));
	const collision = Array.from({ length: 90 }, (_, tile) => [
		0,
		14,
		75,
		89
	].includes(tile) ? "wall" : (blocked.has(tile) || !isFloor(tile)) && !used.has(tile) ? "counter" : "floor");
	const counterAccess = (tile) => [
		tile - width,
		tile + width,
		...tile % width ? [tile - 1] : [],
		...tile % width < 14 ? [tile + 1] : []
	].some((t) => collision[t] === "floor" && !used.has(t) && (ordinal % 2 !== 0 || ordinal === 2 || !path.includes(t)));
	const accessibleCollision = collision.map((kind, tile) => kind === "counter" && !counterAccess(tile) ? "wall" : kind);
	return {
		id,
		name,
		venue,
		width,
		height,
		kitchens: ["coop"],
		collision: accessibleCollision,
		stations,
		spawns: Array.from({ length: 90 }, (_, t) => t).filter((t) => isFloor(t) && !path.includes(t)).slice(0, 8).map((tile) => ({
			tile,
			kitchen: "coop",
			facing: 6
		})),
		allowedDishes,
		ordinal,
		firesEnabled: ordinal >= 5,
		twists: ordinal === 2 ? [{ kind: "lunch-rush" }] : ordinal % 2 ? [{
			kind: "pass-counter",
			tiles: [...blocked].filter((t) => accessibleCollision[t] === "counter")
		}] : [{
			kind: "moving-trolley",
			path
		}],
		roundSeconds: 210,
		soloThresholds: [
			200,
			400,
			600
		]
	};
}
shift(2, "kopitiam-coffee-break", "Kopitiam coffee break", "kopitiam"), shift(3, "hawker-wok-line", "Hawker wok line", "hawker centre"), shift(4, "hawker-satay-supper", "Hawker satay supper", "hawker centre"), shift(5, "pasar-laksa-lane", "Pasar laksa lane", "pasar malam"), shift(6, "pasar-rojak-night", "Pasar rojak night", "pasar malam"), shift(7, "zi-char-toast-shift", "Zi char toast shift", "zi char"), shift(8, "zi-char-full-house", "Zi char full house", "zi char");
// games/tabao-rush/src/levels/loader.ts
function compileLevel(data) {
	const anchors = new Map(data.stations.map((a) => [a.tile, a]));
	const extinguisher = data.stations.find((a) => a.kind === "extinguisher");
	return {
		id: data.id,
		name: data.name,
		venue: data.venue,
		twists: data.twists,
		kitchenIds: data.kitchens,
		width: data.width,
		height: data.height,
		allowedDishes: data.allowedDishes,
		roundSeconds: data.roundSeconds,
		soloThresholds: data.soloThresholds,
		firesEnabled: data.firesEnabled,
		...data.fireNeighbours ? { fireNeighbours: data.fireNeighbours } : {},
		...extinguisher ? { extinguisherTile: extinguisher.tile } : {},
		spawns: data.spawns.map((s) => ({
			x: s.tile % data.width + .5,
			y: Math.floor(s.tile / data.width) + .5,
			kitchen: s.kitchen,
			facing: s.facing
		})),
		tiles: data.collision.map((kind, tile) => {
			const a = anchors.get(tile);
			if (!a) return { kind };
			if (a.kind === "extinguisher") return { kind: "counter" };
			return {
				kind: "station",
				stationId: a.id,
				kitchen: a.kitchen,
				facing: a.facing,
				...a.kind === "crate" ? { ingredient: a.ingredient ?? "" } : { stationType: a.kind },
				...a.container ? { container: a.container } : {},
				...a.stock === void 0 ? {} : { stock: a.stock }
			};
		})
	};
}
compileLevel(FIRST_KITCHEN);
// games/tabao-rush/src/rules/tutorial.ts
var TUTORIAL_TARGETS = [
	9,
	11,
	43,
	30,
	11,
	42,
	41,
	41,
	14
];
Array.from({ length: 48 }, (_, tile) => {
	if (tile === 44) return {
		kind: "station",
		stationId: "tutorial-bin",
		stationType: "bin"
	};
	if (tile === 9) return {
		kind: "station",
		stationId: "satay",
		ingredient: "satay"
	};
	if (tile === 41) return {
		kind: "station",
		stationId: "tutorial-plate",
		stationType: "plating"
	};
	if (tile === 42) return {
		kind: "station",
		stationId: "tutorial-plates",
		stationType: "dish-rack",
		container: "plate"
	};
	if (tile === 43) return {
		kind: "station",
		stationId: "tutorial-grill",
		stationType: "grill"
	};
	if (tile === 30) return {
		kind: "station",
		stationId: "cucumber",
		ingredient: "cucumber",
		facing: 2,
		isolatedCrateLabel: true
	};
	if ([
		11,
		12,
		13
	].includes(tile)) return {
		kind: "station",
		stationId: `chop-${String(tile)}`,
		stationType: "chop"
	};
	if (tile === 14) return {
		kind: "station",
		stationId: "tutorial-serving",
		stationType: "serving"
	};
	return { kind: tile < 8 || tile >= 40 || tile % 8 === 0 || tile % 8 === 7 ? "wall" : "floor" };
}), Array.from({ length: 8 }, (_, index) => ({
	x: 1.5 + index % 4,
	y: 3.5 + Math.floor(index / 4),
	facing: 6
}));
// games/tabao-rush/host/crate-label.ts
/** TR-055: only other target rings constrain a crate's ordinary label band.
* Include the full Chop group, descender extension and required ink gap.
* Ingredient rings reserve their maximum outset, including isolated crates. */
function isolatedTutorialCrate(level, tile) {
	const entry = level.tiles[tile];
	if (entry?.kind !== "station" || !entry.ingredient || !entry.isolatedCrateLabel) return false;
	const x = tile % level.width * 120, y = Math.floor(tile / level.width) * 120 * DEPTH;
	return !TUTORIAL_TARGETS.some((target, step) => {
		if (target === tile) return false;
		const chop = step === 1 || step === 4;
		return level.tiles.some((other, index) => {
			if (chop ? other.kind !== "station" || other.stationType !== "chop" : index !== target) return false;
			const margin = (other.kind === "station" && other.ingredient ? space[21] : space[8]) + space[13], bottom = other.kind === "station" && !other.ingredient ? space[13] : 0;
			const left = index % level.width * 120, top = Math.floor(index / level.width) * 120 * DEPTH;
			return left - margin <= x + 120 && left + 120 + margin >= x && top - margin <= y + 103.92 && top + 103.92 + bottom + margin >= y;
		});
	});
}
// games/tabao-rush/host/text.ts
function displayName(value) {
	return STATION_WORDS[value] ?? ingredientName(value);
}
/** D-489: station names retain full content and full-height compensated lettering. */
function nameText(ctx, value, x, y, width, _maxLines, fit = 1) {
	const layout = plaqueTypeLayout(fit);
	ctx.font = `${String(layout.size)}px ${fontStack.body}`;
	const lines = NAME_BREAKS[value] ?? nameLines(value, width, (word) => ctx.measureText(word).width);
	const pitch = layout.size + space[13];
	lines.forEach((line, index) => {
		condensedText(ctx, line, x, y - (lines.length - 1 - index) * pitch, width);
	});
}
/** NFR-A11Y / TR-030: local geometry shared by plaque painting and frame restoration.
* Two-line plaques and their target frames grow upward together.
* Restoration paints only ink covered by each prepared frame stencil.
*/
function plaqueNameLayout(level, tile, name, fit) {
	if (x29Piece(level, tile)) {
		const l = x29Layout(level, tile, plaqueTypeLayout(fit).size);
		return {
			...l,
			baseline: l.baseline - PLAQUE_Y,
			top: l.top - PLAQUE_Y
		};
	}
	const layout = plaqueTypeLayout(fit), twoLines = !!NAME_BREAKS[name] || name.includes(" ");
	let width = layout.width - (name === "Cucumber" ? space[8] : 2 * layout.inset);
	let x = layout.inset;
	let baseline = space[34] - space[13];
	const entry = level.tiles[tile];
	if (level.insetCrateLabels || entry?.kind === "station" && entry.isolatedCrateLabel) {
		const origin = labelOrigin(level, tile, entry?.kind === "counter" ? "counter" : entry?.kind === "station" && entry.ingredient ? "ingredient" : "station");
		x = origin.x;
		width = origin.width;
		baseline = origin.y - PLAQUE_Y;
	}
	const height = (!twoLines ? 1 : 2) * (layout.size + space[13]);
	const top = baseline - layout.size - (!twoLines ? 0 : layout.size + space[13]);
	return {
		x,
		width,
		baseline,
		top,
		height,
		rightInset: name === "Cucumber" ? 0 : layout.inset,
		singleLine: false
	};
}
/** Whole-word wrapping with no smaller font fallback or vertical condensation. */
function fittedText(ctx, value, x, y, size, width, display = false, _minimum, maxLines = Infinity, weight = "normal") {
	ctx.font = `${weight === "normal" ? "" : weight + " "}${String(size)}px ${display ? fontStack.display : fontStack.body}`;
	const wrapped = nameLines(value, width, (word) => ctx.measureText(word).width);
	(wrapped.length <= maxLines ? wrapped : [...wrapped.slice(0, maxLines - 1), wrapped.slice(maxLines - 1).join(" ")]).forEach((line, index) => {
		condensedText(ctx, line, x, y + index * size, width);
	});
}
/** Insets only where another labelled tile shares the row. */
function nameInset(level, tile, side) {
	const neighbour = tile + side;
	if (level.labelInset !== void 0) return Math.floor(neighbour / level.width) === Math.floor(tile / level.width) && ["station", "counter"].includes(level.tiles[neighbour]?.kind ?? "") ? level.labelInset : space[0];
	return Math.floor(neighbour / level.width) === Math.floor(tile / level.width) && (level.tiles[neighbour]?.kind === "station" || neighbour === level.extinguisherTile) ? space[5] : space[0];
}
/** Label origins shared by the floor canvas, station panels and geometry tests. */
function labelOrigin(level, tile, kind) {
	const target = level.tiles[tile], tutorialCrate = level.insetCrateLabels && target?.kind === "station" && !!target.ingredient;
	const ringAdjacent = level.insetCrateLabels && (!tutorialCrate || !isolatedTutorialCrate(level, tile));
	const left = kind === "counter" ? space[21] : ringAdjacent ? space[13] : nameInset(level, tile, -1);
	const right = kind === "counter" ? space[13] : ringAdjacent ? space[13] : nameInset(level, tile, 1);
	const ringInset = ringAdjacent ? space[8] : 0;
	const leftRing = ringInset && nameInset(level, tile, -1) ? ringInset : 0, rightRing = ringInset && nameInset(level, tile, 1) ? ringInset : 0;
	const long = !!NAME_BREAKS[stationLabel(level, tile)];
	const isolated = target?.kind === "station" && !!target.isolatedCrateLabel;
	if (level.insetCrateLabels && target?.kind === "station" && target.stationType === "dish-rack") return {
		x: space[5],
		y: -space[34],
		width: 120 - 2 * space[5],
		maxLines: 1
	};
	return {
		x: left + leftRing,
		y: long || isolated ? space[89] : ringAdjacent ? tutorialCrate ? space[55] : space[89] : kind === "station" ? 100 : space[34],
		width: 120 - left - right - leftRing - rightRing,
		maxLines: long ? 2 : kind === "station" ? 1 : 2
	};
}
space[8];
/** Drawn station pictograms: no font glyph or platform emoji dependency. */
function drawStationIcon(ctx, operation, x, y) {
	ctx.beginPath();
	if (operation === "serving") {
		ctx.moveTo(x + 5, y + 26);
		ctx.lineTo(x + 17, y + 5);
		ctx.lineTo(x + 29, y + 26);
	} else if (operation === "chop") {
		ctx.rect(x + 5, y + 21, 26, 8);
		ctx.moveTo(x + 8, y + 18);
		ctx.lineTo(x + 26, y + 5);
	} else if (operation === "grill") {
		ctx.rect(x + 5, y + 8, 26, 21);
		for (let i = 0; i < 3; i++) {
			ctx.moveTo(x + 10 + i * 8, y + 8);
			ctx.lineTo(x + 10 + i * 8, y + 29);
		}
	} else if (operation === "rice") {
		ctx.rect(x + 5, y + 13, 26, 16);
		ctx.moveTo(x + 5, y + 13);
		ctx.lineTo(x + 17, y + 5);
		ctx.lineTo(x + 31, y + 13);
		ctx.moveTo(x + 13, y + 21);
		ctx.lineTo(x + 23, y + 21);
	} else if (operation === "pot") {
		ctx.rect(x + 5, y + 13, 26, 16);
		ctx.moveTo(x + 2, y + 13);
		ctx.lineTo(x + 34, y + 13);
		ctx.moveTo(x + 13, y + 8);
		ctx.lineTo(x + 13, y + 2);
		ctx.moveTo(x + 23, y + 8);
		ctx.lineTo(x + 23, y + 2);
	} else if (operation === "wok") {
		ctx.arc(x + 17, y + 13, 13, 0, Math.PI);
		ctx.moveTo(x + 4, y + 13);
		ctx.lineTo(x + 30, y + 13);
		ctx.lineTo(x + 34, y + 5);
	} else if (operation === "drinks") {
		ctx.rect(x + 5, y + 5, 21, 26);
		ctx.rect(x + 26, y + 10, 8, 13);
	} else {
		ctx.ellipse(x + 17, y + 17, 16, 10, 0, 0, Math.PI * 2);
		ctx.ellipse(x + 17, y + 17, 10, 5, 0, 0, Math.PI * 2);
		if (operation === "mix") {
			ctx.moveTo(x + 13, y + 26);
			ctx.lineTo(x + 26, y + 5);
		}
		if (operation === "spread") {
			ctx.moveTo(x + 5, y + 29);
			ctx.lineTo(x + 29, y + 5);
			ctx.lineTo(x + 29, y + 13);
		}
	}
	ctx.stroke();
}
cardLayout();
function routeChips(dish) {
	const chips = [];
	for (const stop of DISH_ROUTES.get(dish) ?? []) {
		const last = chips.at(-1);
		if (last?.operation === stop.operation) last.word += ", " + stop.word.slice(stationLabel(stop.operation).length + 1);
		else chips.push({
			word: stop.word,
			operation: stop.operation
		});
	}
	return chips;
}
/** Preparation only: maximise retained icons, then minimise height. Chips wrap independently. */
function routeChipLayout(ctx, dish, width, maxRows = 2, maxHeight = 178) {
	ctx.font = `34px ${fontStack.body}`;
	const chips = routeChips(dish), available = width - 2 * space[8], arrowWidth = ctx.measureText("→").width + 2 * space[5];
	const measure = (value) => ctx.measureText(value).width;
	const masks = Array.from({ length: 1 << chips.length }, (_, mask) => mask).sort((a, b) => bitCount(b) - bitCount(a));
	function bitCount(mask) {
		let n = 0;
		for (; mask; mask >>= 1) n += mask & 1;
		return n;
	}
	for (const iconMask of masks) {
		let best, bestHeight = Infinity;
		const options = chips.map((stop, index) => {
			const icons = !!(iconMask & 1 << index), inset = 2 * space[5] + (icons ? 34 + space[8] : 0), words = stop.word.split(" ");
			const choices = [{
				lines: [stop.word],
				width: measure(stop.word) + inset,
				icons
			}];
			for (let split = 1; split < words.length; split++) {
				const lines = [words.slice(0, split).join(" "), words.slice(split).join(" ")];
				choices.push({
					lines,
					width: Math.max(...lines.map(measure)) + inset,
					icons
				});
			}
			return choices;
		});
		const visit = (start, rows, height) => {
			if (height > maxHeight || height >= bestHeight) return;
			if (start === chips.length) {
				best = rows;
				bestHeight = height;
				return;
			}
			if (rows.length === maxRows) return;
			const extend = (end, parts, used) => {
				if (end === chips.length) return;
				for (const part of options[end] ?? []) {
					const nextWidth = used + (parts.length ? arrowWidth : 0) + part.width;
					if (nextWidth + (end + 1 < chips.length ? arrowWidth - space[5] : 0) > available) continue;
					const next = [...parts, part], rowHeight = next.some((p) => p.lines.length === 2) ? 89 : 55;
					visit(end + 1, [...rows, {
						start,
						end: end + 1,
						parts: next,
						height: rowHeight
					}], height + rowHeight);
					extend(end + 1, next, nextWidth);
				}
			};
			extend(start, [], 0);
		};
		visit(0, [], 0);
		if (!best) continue;
		let y = 0;
		return best.flatMap((row, rowIndex) => {
			let x = space[8];
			const result = row.parts.map((part, index) => {
				const stop = chips[row.start + index];
				if (!stop) throw new Error("Missing route chip");
				const arrowX = row.start + index < chips.length - 1 ? x + part.width + space[5] : void 0;
				const placed = {
					...stop,
					...part,
					x,
					y: 34 + y,
					row: rowIndex,
					height: row.height,
					arrowX
				};
				x += part.width + arrowWidth;
				return placed;
			});
			y += row.height;
			return result;
		});
	}
	throw new Error("TR-032 route exceeds two rows: " + dish);
}
function paintOrderRoute(ctx, dish, width, height = cardLayout().height) {
	const layout = routeChipLayout(ctx, dish, width, 2, height - 89);
	ctx.fillStyle = THEMES["tabao-rush"].panel.ink;
	ctx.strokeStyle = THEMES["tabao-rush"].panel.edge.colour;
	for (const stop of layout) {
		if (stop.arrowX !== void 0) ctx.fillText("→", stop.arrowX, stop.y);
		ctx.beginPath();
		ctx.roundRect(stop.x, stop.y - 34, stop.width, stop.height, space[5]);
		ctx.stroke();
		if (stop.icons) drawStationIcon(ctx, stop.operation, stop.x + space[5], stop.y - 34);
		stop.lines.forEach((line, index) => {
			ctx.fillText(line, stop.x + space[5] + (stop.icons ? 34 + space[8] : 0), stop.y + index * 34);
		});
	}
}
// games/tabao-rush/host/view-model.ts
/** D-391: finished parts, then assembly, then the container while space remains. */
function recipeIcons(recipe) {
	const icons = recipe.ingredients.map((part) => {
		const last = part.steps.at(-1);
		const state = last === "spread" ? "spread" : last === "chop" ? "chopped" : last ? "cooked" : "raw";
		return `portion-${part.ingredient === "drink" ? "kopi" : part.ingredient}-${state}`;
	});
	icons.push(...recipe.assembly.map((step) => `step-${step}`));
	if (recipe.container !== "cup" && icons.length < 4) icons.push(`step-${recipe.container}`);
	if (icons.length > 4) throw new Error(`Too many recipe icons: ${recipe.id}`);
	return icons;
}
var RECIPE_LABELS = new Map(RECIPES.map((recipe) => [recipe.id, {
	name: recipe.name,
	icons: recipeIcons(recipe),
	steps: [...new Set(recipe.ingredients.flatMap((part) => part.steps)), ...recipe.assembly].map((step) => step.charAt(0).toUpperCase() + step.slice(1)).join(" ")
}]));
new Map(PLAYER_COLOURS.map((player) => [player.token, player.colour]));
new Map(PLAYER_COLOURS.map((player) => [player.colour, Number.parseInt(player.colour.slice(1), 16)]));
// games/tabao-rush/host/text-cards.fixture.ts
var layouts = [cardLayout(false), cardLayout(true)];
window.checkCards = async () => {
	await document.fonts.load("34px " + fontStack.body);
	await document.fonts.ready;
	const ctx = document.createElement("canvas").getContext("2d"), results = [];
	for (const label of [
		"Throw across",
		"Sabo hatch",
		"Gold order",
		"Chicken",
		"Cucumber",
		"Plates"
	]) {
		const layout = plaqueNameLayout({
			width: 15,
			tiles: []
		}, 0, label, 1);
		const words = [];
		ctx.fillText = (value, x, y, maxWidth) => {
			if (maxWidth !== void 0 || ctx.measureText(value).width * Math.hypot(ctx.getTransform().a, ctx.getTransform().b) > layout.width || y > 89 || parseFloat(ctx.font) !== 34 || ctx.getTransform().a < .8) throw Error("Piece label outside band");
			words.push(value);
		};
		nameText(ctx, label, 0, 89, layout.width, 2);
		if (words.join(" ").replace(/- /g, "") !== label || words.length > 2) throw Error("Incomplete piece label");
	}
	for (const card of layouts) for (const [dish, recipe] of RECIPE_LABELS) {
		const title = [];
		ctx.fillText = (value, x, y, maxWidth) => {
			if (!value || x < 8 || maxWidth !== void 0 || ctx.getTransform().e + (x + ctx.measureText(value).width) * ctx.getTransform().a > card.width - 8) throw Error("Title outside card");
			if (ctx.getTransform().f + y * ctx.getTransform().d !== 34 || parseFloat(ctx.font) !== 34 || ctx.getTransform().a < .8) throw Error("Title band changed");
			title.push(value);
		};
		fittedText(ctx, recipe.name, 8, 34, 34, card.width - 16, false, 34, 1);
		const route = routeChipLayout(ctx, dish, card.width, 2, card.height - 89);
		ctx.fillText = (value, x, y) => {
			if (!value || x < 8 || ctx.getTransform().e + (x + ctx.measureText(value).width) * ctx.getTransform().a > card.width - 8 || y + 8 > card.height - 89) throw Error("Route outside band");
		};
		paintOrderRoute(ctx, dish, card.width, card.height);
		results.push({
			name: recipe.name,
			title: title.join(" "),
			route: route.map((s) => s.lines.join(" ")),
			dish
		});
	}
	return results;
};

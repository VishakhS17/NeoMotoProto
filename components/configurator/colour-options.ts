// Paint options for the GT 650. Names follow the reference photo files. No three.js here, so the page can list them early.

export type ColourId =
  | "120th-anniversary" | "apex-grey" | "black-magic" | "british-racing-green" | "dr-mayhem" | "dux-deluxe"
  | "ice-queen" | "mr-clean" | "rocker-red" | "slipstream-blue" | "ventura-blue" | "ventura-storm";

export type RGB = [number, number, number];
export type Art = "lettering" | "lettering-outline" | "badge-silver" | "badge-gold";
interface Finish { rgb: RGB; metal: number; rough: number }
interface Lamp { bowl: Finish; rim: Finish }
interface Colour {
  id: ColourId;
  name: string;
  /** Picker swatch, a CSS background. */
  swatch: string;
  /** Tank graphic: centre along the bike, centre height and width, in model units. */
  mark?: { art: Art; x: number; z: number; w: number; tint?: RGB; metal?: number };
  guard: Finish;
  /** Headlight bowl and rim. Left out, it is the usual black bowl with a chrome rim. */
  lamp?: Lamp;
  /** Satin black engine and exhaust. "all" also blackens the shocks, calipers, heel plates and intake covers. */
  black?: "engine" | "all";
  /** Leaves the factory on the seven-spoke alloys. The rest come with spokes. */
  alloy?: true;
}

export const BLACK_GUARD: Finish = { rgb: [13, 13, 14], metal: 0, rough: 0.24 };
const CHROME_GUARD: Finish = { rgb: [206, 207, 210], metal: 1, rough: 0.16 };
const LAMP_CHROME: Finish = { rgb: [236, 236, 238], metal: 1, rough: 0.05 };
const LAMP_BLACK: Finish = { rgb: [12, 12, 13], metal: 0, rough: 0.16 };
export const STOCK_LAMP: Lamp = { bowl: LAMP_BLACK, rim: LAMP_CHROME };
const ALL_CHROME: Lamp = { bowl: LAMP_CHROME, rim: LAMP_CHROME };
const ALL_BLACK: Lamp = { bowl: LAMP_BLACK, rim: LAMP_BLACK };
const slash = (a: string, line: string, b: string) => `linear-gradient(110deg, ${a} 50%, ${line} 50% 58%, ${b} 58%)`;

export const DEFAULT_COLOUR: ColourId = "rocker-red";

export const COLOURS: Colour[] = [
  { id: "120th-anniversary", name: "120th Anniversary", swatch: "linear-gradient(90deg, #2b2a2b 34%, #d99a34 34% 40%, #0d0d0e 40% 60%, #d99a34 60% 66%, #2b2a2b 66%)", guard: BLACK_GUARD, lamp: ALL_BLACK, black: "all" },
  { id: "apex-grey", name: "Apex Grey", swatch: "linear-gradient(90deg, #a9abb0 32%, #b8481c 32% 40%, #f08a2a 40% 68%, #a9abb0 68%)", mark: { art: "lettering", x: -0.189, z: 0.2865, w: 0.1045, tint: [52, 55, 60] }, guard: { rgb: [150, 152, 157], metal: 0.75, rough: 0.3 }, black: "engine", alloy: true },
  { id: "black-magic", name: "Black Magic", swatch: "linear-gradient(90deg, #111113 34%, #d8b266 34% 54%, #111113 54% 60%, #d8b266 60% 66%, #111113 66%)", mark: { art: "lettering", x: -0.198, z: 0.2605, w: 0.1389 }, guard: CHROME_GUARD, lamp: ALL_CHROME },
  { id: "british-racing-green", name: "British Racing Green", swatch: "linear-gradient(110deg, #0d4434 40%, #e4e3df 40% 55%, #77777a 55% 70%, #0d4434 70%)", mark: { art: "badge-silver", x: -0.1775, z: 0.26, w: 0.0714 }, guard: BLACK_GUARD },
  { id: "dr-mayhem", name: "Dr. Mayhem", swatch: slash("#0e0e10", "#d9e02c", "#5d5f66"), mark: { art: "badge-silver", x: -0.186, z: 0.26, w: 0.0728 }, guard: BLACK_GUARD },
  { id: "dux-deluxe", name: "Dux Deluxe", swatch: slash("#e9e8e3", "#b98243", "#111113"), mark: { art: "badge-gold", x: -0.185, z: 0.26, w: 0.0723 }, guard: BLACK_GUARD },
  { id: "ice-queen", name: "Ice Queen", swatch: "linear-gradient(110deg, #eceef1 36%, #2f9fe6 36% 41%, #63656b 41% 63%, #2f9fe6 63% 68%, #eceef1 68%)", mark: { art: "badge-silver", x: -0.156, z: 0.2745, w: 0.0738 }, guard: BLACK_GUARD },
  { id: "mr-clean", name: "Mr. Clean", swatch: "linear-gradient(90deg, #f3f4f5, #8f9296 32%, #c8963f 32% 37%, #0d0d0e 37% 63%, #c8963f 63% 68%, #8f9296 68%, #f3f4f5)", mark: { art: "lettering", x: -0.201, z: 0.2475, w: 0.133, tint: [168, 112, 40], metal: 0.2 }, guard: BLACK_GUARD, lamp: ALL_CHROME },
  { id: "rocker-red", name: "Rocker Red", swatch: "linear-gradient(90deg, #b2070f 36%, #f3f2ee 36% 47%, #b2070f 47% 53%, #f3f2ee 53% 64%, #b2070f 64%)", guard: BLACK_GUARD },
  { id: "slipstream-blue", name: "Slipstream Blue", swatch: "linear-gradient(180deg, #111113 34%, #7fd0ea 34% 46%, #23a9dc 46% 60%, #1c49b0 60% 84%, #111113 84%)", mark: { art: "lettering-outline", x: -0.1975, z: 0.275, w: 0.13 }, guard: { rgb: [232, 232, 230], metal: 0, rough: 0.22 }, black: "engine", alloy: true },
  { id: "ventura-blue", name: "Ventura Blue", swatch: "linear-gradient(90deg, #0a86b8 36%, #f3f2ee 36% 47%, #0a86b8 47% 53%, #f3f2ee 53% 64%, #0a86b8 64%)", mark: { art: "lettering", x: -0.199, z: 0.2525, w: 0.1389 }, guard: CHROME_GUARD, lamp: ALL_CHROME },
  { id: "ventura-storm", name: "Ventura Storm", swatch: slash("#0a78a6", "#d9dbdd", "#111113"), mark: { art: "badge-silver", x: -0.189, z: 0.2475, w: 0.0738 }, guard: BLACK_GUARD },
];

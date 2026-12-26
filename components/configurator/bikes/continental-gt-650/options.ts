import type { BikeOptions, Choice } from "../types";
import { COLOURS, DEFAULT_COLOUR, type ColourId } from "./colour-options";

const HEADLIGHTS: Choice[] = [
  { id: "led", label: "LED", note: "7-inch LED, black rim" },
  { id: "halogen", label: "Halogen", note: "7-inch round, chrome rim" },
];

const SEATS: Choice[] = [
  { id: "single", label: "Single seat", note: "Ribbed, with a painted hump" },
  { id: "touring", label: "Touring seat", note: "Two-up, red stitching, grippy rider panel" },
];

const MIRRORS: Choice[] = [
  { id: "stock", label: "Stock mirrors", note: "Round, on stalks above the bars" },
  { id: "bar-end", label: "Bar-end mirrors", note: "Slim and round, clamped to the bar ends" },
];

const WINDSHIELDS: Choice[] = [
  { id: "none", label: "No windshield", note: "As it leaves the factory" },
  { id: "flyscreen", label: "Flyscreen", note: "Smoked screen with a brushed steel plate" },
];

const PROTECTION: Choice[] = [
  { id: "crash-satin", label: "Crash guard", note: "Bent steel tube on both sides, satin chrome" },
  { id: "crash-black", label: "Crash guard, black", note: "The same guard in black" },
  { id: "crash-chrome", label: "Crash guard, chrome", note: "The same guard, mirror-bright chrome" },
  { id: "sump-guard", label: "Sump guard", note: "Satin aluminium plate under the engine" },
  { id: "sump-black", label: "Sump guard, black", note: "Black plate with drain holes and emblem" },
];

// Made for one colour only: there it takes the place of the ordinary touring seat, and no other colour offers it.
const ANNIVERSARY: ColourId = "120th-anniversary";
const ANNIVERSARY_SEATS: Choice[] = [
  { ...SEATS[0], picture: "single-120" },
  { id: "touring", label: "Touring seat, 120th Anniversary", note: "Brown leather, only on this edition", picture: "touring-120" },
];

// All are the same size, so tyres and brakes stay as they are.
const WHEELS: Choice[] = [
  { id: "spoked", label: 'Stock 18" spokes', note: "18-inch spoked, black rims, stock" },
  { id: "spoked-silver", label: 'Silver 18" spokes', note: "18-inch spoked, brushed silver rims, black hubs" },
  { id: "alloy", label: 'OEM 18" alloys', note: "18-inch seven-spoke alloy, black, OEM" },
];
const factoryWheels = (id: string) => (COLOURS.find((c) => c.id === id)?.alloy ? "alloy" : "spoked");

const PARTS: Choice[] = [
  { id: "headlight", label: "Headlight", note: "" },
  { id: "silencers", label: "Silencers", note: "Twin upswept, stock" },
  { id: "headers", label: "Header pipes", note: "Left and right, stock" },
  { id: "wheels", label: "Wheels", note: "" },
];

const VIEWS = [
  { id: "hero", label: "Three-quarter" },
  { id: "left", label: "Left" },
  { id: "right", label: "Right" },
  { id: "front", label: "Front" },
  { id: "rear", label: "Rear" },
  { id: "cockpit", label: "Dials" },
  { id: "headlight", label: "Headlight" },
  { id: "wheel", label: "Front wheel" },
  { id: "exhaust", label: "Exhaust" },
];

export const options: BikeOptions = {
  pictures: "/configurator",
  colours: COLOURS.map(({ id, name }) => ({ id, name })),
  defaultColour: DEFAULT_COLOUR,
  factoryWheels,
  wheels: WHEELS,
  seats: (colour) => (colour === ANNIVERSARY ? ANNIVERSARY_SEATS : SEATS),
  headlights: HEADLIGHTS,
  mirrors: MIRRORS,
  windshields: WINDSHIELDS,
  protection: PROTECTION,
  parts: PARTS,
  views: VIEWS,
};

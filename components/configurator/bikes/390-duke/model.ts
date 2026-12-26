import type { BikeModel, V3 } from "../types";
import { prepareColours } from "./colours";

const FRONT_AXLE: V3 = [-0.656, -0.26, 0];
const REAR_AXLE: V3 = [0.6605, -0.25, 0];

// Made by tools/bike/390-duke/export.py. Accessories are KTM PowerParts, modelled from KTM's product pictures.
export const model: BikeModel = {
  url: "/models/duke390-parts.glb",
  shadow: { url: "/models/duke390-shadow.webp", size: [2.45, 1.2], y: -0.5475 },
  parts: {
    headlight: [{ node: "headlight", pivot: [-0.6, 0.243, 0], out: [-0.34, 0.05, 0] }],
    exhaust: ["exhaust_pipe", "silencer_cover", "acc_akrapovic", "acc_exhaust_cover"].map((node) => ({ node, out: [0, -0.02, -0.34] as V3 })),
    wheels: [
      ...["wheel_front", "wheel_front_rim", "disc_front", "acc_wave_disc", "acc_rim_stickers_front"].map((node) => ({ node, pivot: FRONT_AXLE, out: [-0.42, 0, 0] as V3 })),
      ...["wheel_rear", "wheel_rear_rim", "acc_rim_stickers_rear"].map((node) => ({ node, pivot: REAR_AXLE, out: [0.46, 0, 0] as V3 })),
    ],
  },
  headlights: { led: { node: "headlight", lamp: "led" } },
  seats: {},
  mirrors: {},
  windshields: {},
  crashGuards: {},
  sumpGuards: {},
  accessories: {
    "crash-bars-orange": { nodes: ["crash_guard"], tint: { material: "guard_crash", rgb: [255, 92, 10] } },
    "crash-bars-black": { nodes: ["crash_guard"], tint: { material: "guard_crash", rgb: [22, 22, 24] } },
    "clutch-cover": { nodes: ["acc_clutch_cover"] },
    "ignition-cover": { nodes: ["acc_ignition_cover"] },
    "radiator-grille": { nodes: ["acc_radiator_grille"] },
    "bungs-front": { nodes: ["acc_bungs_front"] },
    "bungs-rear": { nodes: ["acc_bungs_rear"] },
    "bungs-swingarm": { nodes: ["acc_bungs_swingarm"] },
    akrapovic: { nodes: ["acc_akrapovic"], replaces: ["silencer_cover"] },
    "exhaust-cover": { nodes: ["acc_exhaust_cover"] },
    "pillion-cover": { nodes: ["acc_pillion_cover"], replaces: ["seat_pillion"] },
    "ergo-seat": { nodes: ["acc_ergo_seat"], replaces: ["seat_pillion"] },
    "grab-handles": { nodes: ["acc_grab_handles"] },
    carrier: { nodes: ["acc_rack"] },
    "top-case": { nodes: ["acc_rack", "acc_top_case"] },
    "seat-bag": { nodes: ["acc_seat_bag"] },
    "tank-bag": { nodes: ["acc_tank_bag"] },
    flyscreen: { nodes: ["flyscreen"] },
    "bar-end-mirrors": { nodes: ["mirrors_bar_end"], replaces: ["mirrors_stock"] },
    "bar-ends": { nodes: ["acc_bar_ends"] },
    "orange-caps": { nodes: ["acc_orange_caps"] },
    "rim-stickers": { nodes: ["acc_rim_stickers_front", "acc_rim_stickers_rear"] },
    "wave-disc": { nodes: ["acc_wave_disc"], replaces: ["disc_front"] },
    "kit-factory": { nodes: [], kit: "kit-factory" },
    "kit-style": { nodes: [], kit: "kit-style" },
  },
  views: {
    hero: { pos: [-2.25, 0.66, 2.05], target: [0, 0.0, 0] },
    "hero-right": { pos: [-2.25, 0.66, -2.05], target: [0, 0.0, 0] },
    left: { pos: [0, 0.1, 3.3], target: [0, 0.04, 0] },
    right: { pos: [0, 0.1, -3.3], target: [0, 0.04, 0] },
    front: { pos: [-3.2, 0.3, 0.01], target: [0, 0.03, 0] },
    rear: { pos: [2.5, 0.75, -1.7], target: [0.12, 0.04, 0] },
    cockpit: { pos: [0.4, 1.1, 0.16], target: [-0.36, 0.42, 0] },
    headlight: { pos: [-1.45, 0.38, 0.42], target: [-0.58, 0.25, 0] },
    engine: { pos: [-0.35, 0.02, -1.45], target: [-0.05, -0.12, 0] },
    "engine-left": { pos: [-0.35, 0.02, 1.45], target: [-0.05, -0.12, 0] },
    exhaust: { pos: [0.85, -0.05, -1.25], target: [0.25, -0.24, -0.08] },
    tail: { pos: [1.75, 0.95, -1.05], target: [0.62, 0.36, 0] },
    wheel: { pos: [-1.5, 0.0, -1.2], target: [-0.64, -0.2, 0] },
    bars: { pos: [-1.45, 0.95, -1.05], target: [-0.32, 0.4, 0] },
  },
  aimBox: [
    [-1.0, -0.54, -0.42],
    [1.05, 0.66, 0.42],
  ],
  lamps: {
    head: [-0.6, 0.243, 0],
    lowBeam: "lower",
    tail: [0.745, 0.335, 0],
    indicators: [
      [-0.473, 0.355, 0.189],
      [-0.473, 0.355, -0.189],
      [0.903, 0.213, 0.123],
      [0.903, 0.213, -0.123],
    ],
  },
  prepareColours,
};

import type { BikeModel, V3 } from "../types";
import { prepareColours } from "./colours";

export const model: BikeModel = {
  url: "/models/gt650-parts.glb",
  shadow: { url: "/models/gt650-shadow.webp", size: [2.45, 1.2], y: -0.5475 },
  parts: {
    headlight: [
      { node: "headlight_led", pivot: [-0.559, 0.303, 0], out: [-0.34, 0.05, 0] },
      { node: "headlight", pivot: [-0.559, 0.303, 0], out: [-0.34, 0.05, 0] },
    ],
    silencers: [
      { node: "silencer_left", out: [0.2, 0.02, 0.26] },
      { node: "silencer_right", out: [0.2, 0.02, -0.26] },
    ],
    headers: [
      { node: "header_left", out: [-0.02, -0.02, 0.3] },
      { node: "header_right", out: [-0.02, -0.02, -0.3] },
    ],
    wheels: [
      // Tyre and disc, then the two centres. setWheels decides which centre shows.
      ...["wheel_front", "wheel_front_spoked", "wheel_front_alloy"].map((node) => ({ node, pivot: [-0.6833, -0.2384, 0] as V3, out: [-0.42, 0, 0] as V3 })),
      ...["wheel_rear", "wheel_rear_spoked", "wheel_rear_alloy"].map((node) => ({ node, pivot: [0.6745, -0.235, 0] as V3, out: [0.46, 0, 0] as V3 })),
    ],
  },
  headlights: {
    led: { node: "headlight_led", lamp: "led" },
    halogen: { node: "headlight", lamp: "halogen" },
  },
  // The painted hump belongs to the single seat, so it leaves with it.
  seats: { single: ["seat_stock", "cowl"], touring: ["seat_bench"] },
  mirrors: { stock: "mirrors_stock", "bar-end": "mirrors_bar_end" },
  windshields: { flyscreen: "flyscreen" },
  // The same steel guard in three finishes. Satin sits between brushed silver and full chrome.
  crashGuards: {
    "crash-black": { shade: 0.006, metal: 0, rough: 0.28, light: 1 },
    "crash-satin": { shade: 0.7, metal: 1, rough: 0.17, light: 1.08 },
    "crash-chrome": { shade: 0.9, metal: 1, rough: 0.04, light: 1.1 },
  },
  sumpGuards: {
    "sump-guard": { shade: 0.62, metal: 1, rough: 0.4, light: 1.1 },
    "sump-black": { shade: 0.03, metal: 0, rough: 0.42, light: 1.3 },
  },
  views: {
    hero: { pos: [-2.15, 0.62, 2.0], target: [0, -0.04, 0] },
    left: { pos: [0, 0.05, 3.05], target: [0, -0.02, 0] },
    right: { pos: [0, 0.05, -3.05], target: [0, -0.02, 0] },
    front: { pos: [-3.0, 0.25, 0.01], target: [0, -0.02, 0] },
    rear: { pos: [2.5, 0.55, 1.55], target: [0.1, -0.04, 0] },
    cockpit: { pos: [0.42, 0.98, 0.2], target: [-0.42, 0.36, 0] },
    headlight: { pos: [-1.27, 0.37, 0.37], target: [-0.56, 0.3, 0] },
    wheel: { pos: [-1.35, -0.05, 1.15], target: [-0.66, -0.22, 0] },
    exhaust: { pos: [1.25, 0.12, 1.35], target: [0.45, -0.2, 0.12] },
  },
  aimBox: [
    [-0.98, -0.54, -0.42],
    [0.98, 0.58, 0.42],
  ],
  lamps: {
    head: [-0.559, 0.303, 0],
    tail: [0.968, 0.215, 0],
    indicators: [
      [-0.585, 0.3, 0.205],
      [-0.585, 0.3, -0.205],
      [0.915, 0.182, 0.14],
      [0.915, 0.182, -0.14],
    ],
  },
  prepareColours,
};

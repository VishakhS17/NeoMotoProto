import type { BikeModel } from "../types";

// Made by tools/bike/390-duke/preview.mjs from the Meshy model.
export const model: BikeModel = {
  url: "/models/duke390-preview.glb",
  shadow: { url: "/models/duke390-shadow.webp", size: [2.45, 1.2], y: -0.5475 },
  parts: {},
  headlights: {},
  seats: {},
  mirrors: {},
  windshields: {},
  crashGuards: {},
  sumpGuards: {},
  views: {
    hero: { pos: [-2.2, 0.68, 2.05], target: [0, 0.02, 0] },
    left: { pos: [0, 0.1, 3.3], target: [0, 0.04, 0] },
    right: { pos: [0, 0.1, -3.3], target: [0, 0.04, 0] },
    front: { pos: [-3.2, 0.3, 0.01], target: [0, 0.03, 0] },
    rear: { pos: [2.55, 0.65, 1.6], target: [0.08, 0.02, 0] },
    cockpit: { pos: [0.42, 1.12, 0.2], target: [-0.4, 0.42, 0] },
    headlight: { pos: [-1.6, 0.42, 0.5], target: [-0.6, 0.24, 0] },
    engine: { pos: [-0.3, 0, -1.6], target: [-0.05, -0.18, 0] },
  },
  aimBox: [
    [-1.0, -0.54, -0.42],
    [1.0, 0.66, 0.42],
  ],
  lamps: { head: [-0.62, 0.24, 0], tail: [0.9, 0.3, 0], indicators: [] },
  prepareColours: async () => ({ setColour: () => {}, dispose: () => {} }),
};

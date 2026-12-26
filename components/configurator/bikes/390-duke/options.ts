import type { BikeOptions } from "../types";

// Early preview: the raw Meshy scan in one piece, so there is nothing to swap yet. Cards appear as the parts get built.
export const options: BikeOptions = {
  preview: true,
  pictures: "/configurator/390-duke",
  colours: [{ id: "orange", name: "Orange" }],
  defaultColour: "orange",
  factoryWheels: () => "",
  wheels: [],
  seats: () => [],
  headlights: [],
  mirrors: [],
  windshields: [],
  protection: [],
  parts: [],
  views: [
    { id: "hero", label: "Three-quarter" },
    { id: "left", label: "Left" },
    { id: "right", label: "Right" },
    { id: "front", label: "Front" },
    { id: "rear", label: "Rear" },
    { id: "cockpit", label: "Screen" },
    { id: "headlight", label: "Headlight" },
    { id: "engine", label: "Engine" },
  ],
};

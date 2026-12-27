import type { BikeOptions } from "../types";

const PP = (number: string) => `KTM ${number}`;

export const options: BikeOptions = {
  pictures: "/configurator/390-duke",
  colours: [
    { id: "orange", name: "Electronic Orange" },
    { id: "blue", name: "Atlantic Blue (2024)" },
    { id: "atlantic-blue", name: "Atlantic Blue (2026)" },
    { id: "liquid-carbon", name: "Liquid Carbon" },
    { id: "slate-grey", name: "Slate Grey" },
  ],
  defaultColour: "orange",
  factoryWheels: () => "",
  wheels: [],
  seats: () => [],
  headlights: [],
  mirrors: [],
  windshields: [],
  protection: [],
  brakeLight: true,
  // KTM PowerParts for the 2026 bike, numbers from KTM's own catalogue (tools/bike/390-duke/OEM-PARTS.md).
  accessories: [
    {
      id: "protection",
      title: "Protection",
      items: [
        { id: "crash-bars-orange", label: "Crash bars, orange", note: PP("96012968044EB"), slots: ["crash"], view: "hero-right" },
        { id: "crash-bars-black", label: "Crash bars, black", note: PP("96012968044C1"), slots: ["crash"], view: "hero-right" },
        { id: "clutch-cover", label: "Clutch cover protection", note: PP("96330969044"), view: "engine" },
        { id: "ignition-cover", label: "Ignition cover protection", note: PP("96330968044"), view: "engine-left" },
        { id: "radiator-grille", label: "Radiator grille", note: PP("96035936044"), view: "front" },
        { id: "bungs-front", label: "Front axle crash bungs", note: PP("94509945044"), view: "wheel" },
        { id: "bungs-rear", label: "Rear axle crash bungs", note: PP("96010945044"), view: "rear" },
        { id: "bungs-swingarm", label: "Swingarm crash bungs", note: PP("96303994044"), view: "rear" },
      ],
    },
    {
      id: "exhaust",
      title: "Exhaust",
      items: [
        { id: "akrapovic", label: "Akrapovič Slip-On", note: PP("96005979000"), slots: ["exhaust"], view: "exhaust" },
        { id: "exhaust-cover", label: "Forged carbon cover", note: PP("96305990044"), slots: ["exhaust"], view: "exhaust" },
      ],
    },
    {
      id: "seat",
      title: "Seat and tail",
      items: [
        { id: "pillion-cover", label: "Pillion seat cover", note: PP("00010000412"), slots: ["pillion"], view: "tail" },
        { id: "ergo-seat", label: "Ergo pillion seat", note: PP("96307947044C1A"), slots: ["pillion"], view: "tail" },
        { id: "grab-handles", label: "Grab handles", note: PP("96312908044"), slots: ["tail"], view: "tail" },
      ],
    },
    {
      id: "luggage",
      title: "Luggage",
      items: [
        { id: "carrier", label: "Top case carrier", note: PP("96312927044C1"), slots: ["tail"], view: "tail" },
        { id: "top-case", label: "Top case and carrier", note: PP("95812927144"), slots: ["tail"], view: "rear" },
        { id: "seat-bag", label: "Pillion seat bag", note: PP("96012973000"), slots: ["pillion", "tail"], view: "rear" },
        { id: "tank-bag", label: "Tank bag", note: PP("96012919044"), view: "hero-right" },
      ],
    },
    {
      id: "trim",
      title: "Screen, mirrors and trim",
      items: [
        { id: "flyscreen", label: "Fly screen, carbon", note: PP("6170890804449"), view: "bars" },
        { id: "bar-end-mirrors", label: "Bar-end mirrors", note: PP("00010000417"), slots: ["bar-end"], view: "hero-right" },
        { id: "bar-ends", label: "Handlebar ends, orange", note: PP("93002904144"), slots: ["bar-end"], view: "bars" },
        { id: "orange-caps", label: "Orange caps and adjusters", note: "KTM 9633092004404A, 9633590304404A, 9631098304404A", view: "engine" },
        { id: "rim-stickers", label: "Wheel rim stickers", note: PP("94309999000"), view: "right" },
        { id: "wave-disc", label: "Wave brake disc", note: PP("94509960000"), view: "wheel" },
      ],
    },
    {
      id: "graphics",
      title: "Graphics kits",
      items: [
        { id: "kit-factory", label: "Factory graphics kit", note: PP("96008999100"), slots: ["graphics"], view: "hero-right" },
        { id: "kit-style", label: "Style sticker kit", note: PP("96008999000"), slots: ["graphics"], view: "hero-right" },
      ],
    },
  ],
  parts: [
    { id: "headlight", label: "Headlight", note: "Split LED, stock" },
    { id: "exhaust", label: "Exhaust", note: "Header, clamp and silencer" },
    { id: "wheels", label: "Wheels", note: "17-inch cast, five spokes" },
  ],
  views: [
    { id: "hero", label: "Three-quarter" },
    { id: "left", label: "Left" },
    { id: "right", label: "Right" },
    { id: "front", label: "Front" },
    { id: "rear", label: "Rear" },
    { id: "cockpit", label: "Screen" },
    { id: "headlight", label: "Headlight" },
    { id: "taillight", label: "Tail light" },
    { id: "engine", label: "Engine" },
    { id: "exhaust", label: "Exhaust" },
    { id: "wheel", label: "Front wheel" },
  ],
};

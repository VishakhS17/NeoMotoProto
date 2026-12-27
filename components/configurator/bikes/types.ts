import type * as THREE from "three";

/** One choice in a card. `picture` replaces the id in the picture name, for an option that looks different on some colours. */
export interface Choice {
  id: string;
  label: string;
  note: string;
  picture?: string;
}

/** A bolt-on part. Two parts that share a slot cannot be fitted together, so the new one replaces the old. */
export interface Accessory extends Choice {
  slots?: string[];
  /** Where the camera goes to show it. */
  view: string;
}

export type V3 = [number, number, number];

/** What the options panel offers for one bike. An empty list leaves its card out. No three.js here, so the page can show it before the 3D code loads. */
export interface BikeOptions {
  /** An early look at the raw 3D scan: it says so on the page, and its lamps do not work yet. */
  preview?: true;
  /** Folder in public that holds this bike's option pictures. */
  pictures: string;
  colours: { id: string; name: string }[];
  defaultColour: string;
  factoryWheels: (colour: string) => string;
  wheels: Choice[];
  seats: (colour: string) => Choice[];
  headlights: Choice[];
  mirrors: Choice[];
  windshields: Choice[];
  protection: Choice[];
  /** Bolt-on parts, one card per group. Any number can be fitted. */
  accessories?: { id: string; title: string; items: Accessory[] }[];
  parts: Choice[];
  /** The tail lamp has separate brake cells, so the Lights card offers a brake switch. */
  brakeLight?: true;
  views: { id: string; label: string }[];
}

/** How the page recolours a bare metal part. `light` lifts finishes that would otherwise read as grey. */
export interface Finish {
  shade: number;
  metal: number;
  rough: number;
  light: number;
}

/**
 * One bike's 3D model: the file, the names of its nodes and where things sit.
 * Model space: 1 unit = 1.03 m, the bike faces -x, up is +y, its right-hand side is -z.
 */
export interface BikeModel {
  url: string;
  /** Contact shadow baked in Blender, laid on the ground under the wheels. */
  shadow: { url: string; size: [number, number]; y: number };
  /** Parts that can be hidden or pulled apart, each turning about its pivot. The beam comes from `headlight`. */
  parts: Record<string, { node: string; pivot?: V3; out: V3 }[]>;
  headlights: Record<string, { node: string; lamp: "led" | "halogen" }>;
  seats: Record<string, string[]>;
  mirrors: Record<string, string>;
  windshields: Record<string, string>;
  crashGuards: Record<string, Finish>;
  sumpGuards: Record<string, Finish>;
  /** What each accessory shows, which stock parts it takes the place of, and its paint or graphics if it has any. */
  accessories?: Record<string, { nodes: string[]; replaces?: string[]; tint?: { material: string; rgb: V3 }; kit?: string }>;
  views: Record<string, { pos: V3; target: V3 }>;
  /** The box the camera's aim must stay in: the bike and a little air. */
  aimBox: [V3, V3];
  /** `lowBeam` is the half of the lamp that low beam lights; the upper one unless it says otherwise. High beam lights both. */
  lamps: { head: V3; tail: V3; indicators: V3[]; lowBeam?: "upper" | "lower" };
  prepareColours: (bike: THREE.Object3D, anisotropy: number) => Promise<{ setColour: (id: string) => void; setKit?: (id: string | null) => void; dispose: () => void }>;
}

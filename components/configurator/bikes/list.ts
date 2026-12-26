// Every Royal Enfield and KTM on sale in India, as listed on the makers' own India sites on 26 December 2026
// (royalenfield.com/in/en/motorcycles and ktm.com/en-in/models). A bike becomes `ready` once it has a 3D model.

export type Brand = "royal-enfield" | "ktm";
export interface Bike {
  id: string;
  name: string;
  brand: Brand;
  type: string;
  /** `preview` is the raw 3D scan, before its parts are built. */
  ready?: "full" | "preview";
}

export const BRANDS: { id: Brand; name: string }[] = [
  { id: "royal-enfield", name: "Royal Enfield" },
  { id: "ktm", name: "KTM" },
];

export const DEFAULT_BIKE = "continental-gt-650";

const group = (brand: Brand, type: string, names: string[]): Bike[] =>
  names.map((name) => ({ id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"), name, brand, type }));

const READY: Record<string, Bike["ready"]> = { "continental-gt-650": "full", "390-duke": "preview" };

export const BIKES: Bike[] = [
  ...group("royal-enfield", "Pure sport", ["Continental GT 650"]),
  ...group("royal-enfield", "Roadster", ["Hunter 350", "Guerrilla 450", "Shotgun 650", "Interceptor 650"]),
  ...group("royal-enfield", "Adventure", ["Himalayan 440", "Himalayan 450", "Himalayan 750"]),
  ...group("royal-enfield", "Heritage", ["Goan Classic 350", "Classic 350", "Bullet 350", "Classic 650", "Bullet 650"]),
  ...group("royal-enfield", "Cruiser", ["Meteor 350", "Super Meteor 650"]),
  ...group("royal-enfield", "Scrambler", ["Scram 440", "Bear 650"]),
  ...group("royal-enfield", "Electric", ["Flying Flea C6"]),
  ...group("ktm", "Naked", ["160 Duke", "200 Duke", "250 Duke", "390 Duke", "390 Duke R"]),
  ...group("ktm", "Supersport", ["RC 160", "RC 200", "RC 390", "RC GP"]),
  ...group("ktm", "Adventure", ["250 Adventure", "390 Adventure", "390 Adventure X", "390 Adventure S", "390 Adventure R"]),
  ...group("ktm", "Enduro", ["390 Enduro R"]),
].map((b) => ({ ...b, ready: READY[b.id] }));

export const findBike = (id: string) => BIKES.find((b) => b.id === id);
export const brandName = (id: Brand) => BRANDS.find((b) => b.id === id)!.name;
export const bikeHref = (b: Bike) => (b.id === DEFAULT_BIKE ? "/configurator" : `/configurator/${b.id}`);

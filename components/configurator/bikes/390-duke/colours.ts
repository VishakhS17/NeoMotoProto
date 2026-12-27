import * as THREE from "three";

type RGB = [number, number, number];
/** `decal` is the three wedges on the strip under the rider seat; the bikes with a black strip have none, so theirs match it. */
/** Body paint is one drawn picture per colour (tools/bike/390-duke/art.py). These are the plain parts that change with it. */
const SCHEMES: Record<string, { trim: RGB; frame: RGB; guard: RGB; wheels: RGB; decal: RGB }> = {
  orange: { trim: [255, 122, 4], frame: [255, 92, 10], guard: [24, 24, 26], wheels: [255, 88, 8], decal: [226, 30, 8] },
  blue: { trim: [255, 104, 6], frame: [255, 92, 10], guard: [112, 119, 136], wheels: [255, 88, 8], decal: [222, 66, 0] },
  "atlantic-blue": { trim: [34, 34, 36], frame: [30, 30, 32], guard: [92, 94, 99], wheels: [26, 26, 28], decal: [34, 34, 36] },
  "liquid-carbon": { trim: [34, 34, 36], frame: [30, 30, 32], guard: [120, 122, 127], wheels: [26, 26, 28], decal: [34, 34, 36] },
  "slate-grey": { trim: [34, 34, 36], frame: [30, 30, 32], guard: [66, 67, 71], wheels: [26, 26, 28], decal: [34, 34, 36] },
};
const DEPTH = 0.8;
const PLAIN = { trim: "paint_trim", frame: "frame_paint", guard: "guard_paint", wheels: "wheel_paint", decal: "decal_strip" } as const;

/** Wires the painted panels, trim, frame, mudguard and wheels to one setter, and the graphics kits to another. */
export async function prepareColours(bike: THREE.Object3D, anisotropy: number) {
  const materials = new Map<string, THREE.MeshStandardMaterial>();
  bike.traverse((o) => {
    if (o instanceof THREE.Mesh) materials.set(o.material.name, o.material);
  });
  const panels = ["livery_gloss", "livery_matte", "livery_satin"].flatMap((name) => materials.get(name) ?? []);
  // Under the studio lights full-strength orange washes out to salmon, so painted parts are held back a little.
  for (const m of panels) {
    m.envMapIntensity = 0.8;
  }
  const blanks = new Set(panels.map((m) => m.map));
  const loader = new THREE.TextureLoader();
  const pictures = new Map<string, Promise<THREE.Texture>>();
  const picture = (name: string) => {
    let wait = pictures.get(name);
    if (!wait) {
      wait = loader.loadAsync(`/models/duke390-art/${name}.webp`).then((t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.flipY = false;
        t.anisotropy = anisotropy;
        return t;
      });
      wait.catch(() => pictures.delete(name)); // a failed download may be tried again
      pictures.set(name, wait);
    }
    return wait;
  };

  let colour = "orange";
  let kit: string | null = null;
  let disposed = false;
  /** Plain parts change together with the picture, so the bike is never half in one colour. */
  const paint = async () => {
    const [scheme, name] = [colour, kit ?? colour];
    const map = await picture(name);
    if (disposed || scheme !== colour || name !== (kit ?? colour)) return;
    for (const m of panels) {
      m.map = map;
      // The studio lights pull this orange towards pink; the photos are more golden.
      if (name === "orange" && m.name !== "livery_satin") m.color.setRGB(0.86, 1.18, 0.4);
      else m.color.setScalar(DEPTH);
      m.needsUpdate = true;
    }
    for (const [part, material] of Object.entries(PLAIN)) {
      const [r, g, b] = SCHEMES[scheme][part as keyof typeof PLAIN];
      materials.get(material)?.color.setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace).multiplyScalar(DEPTH);
    }
  };
  await paint();
  blanks.forEach((t) => t?.dispose());

  return {
    setColour: (id: string) => {
      colour = id;
      paint().catch(() => {});
    },
    setKit: (id: string | null) => {
      if (id === kit) return;
      kit = id;
      paint().catch(() => {});
    },
    dispose: () => {
      disposed = true;
      pictures.forEach((p) => void p.then((t) => t.dispose(), () => {}));
    },
  };
}

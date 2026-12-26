import * as THREE from "three";
import { BLACK_GUARD, COLOURS, STOCK_LAMP, type Art, type ColourId, type RGB } from "./colour-options";

// Draws the paint schemes. Every stripe edge below was measured on the factory side photos after scaling
// them to the model by the wheel hubs.

/** sRGB 0-255 to a linear GLSL vec3. */
const c = (...rgb: RGB) => {
  const { r, g, b } = new THREE.Color().setRGB(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255, THREE.SRGBColorSpace);
  return `vec3(${r.toFixed(5)},${g.toFixed(5)},${b.toFixed(5)})`;
};
const set = (rgb: RGB, metal: number, rough: number) => `P=vec5(${c(...rgb)},${metal.toFixed(2)},${rough.toFixed(2)});`;
const lay = (mask: string, rgb: RGB, metal: number, rough: number) =>
  `P=over(P,vec5(${c(...rgb)},${metal.toFixed(2)},${rough.toFixed(2)}),${mask});`;

const GLOSS_BLACK: [RGB, number, number] = [[7, 7, 8], 0, 0.3];
/** A tank split by one slanted line: rear colour, line, front colour. */
const split = (slope: number, from: number, to: number, line: [RGB, number, number], front: [RGB, number, number]) => `
  float u=q.x+${slope.toFixed(3)}*(q.z-.205);
  ${lay(`tank*below(${from.toFixed(4)},u)`, ...line)}
  ${lay(`tank*below(${to.toFixed(4)},u)`, ...front)}`;
const topStrip = (half: number, sides: string) => `
  ${sides}
  float h=mix(${half.toFixed(4)}+clamp(-q.x+.02,-.13,.05)*.05,.0360,cowl); float a=abs(q.y);
  ${lay("max(cowl,tank*below(h,a))", ...GLOSS_BLACK)}`;

// q = bike coordinates (x back, y right, z up). tank and cowl are 0 or 1.
const PAINT: Record<ColourId, string> = {
  "rocker-red": "",
  "ventura-blue": `float s=smoothstep(.25,.6,sampledPaint.g); ${set([0, 130, 180], 0.55, 0.22)} ${lay("s", [243, 242, 238], 0, 0.3)}`,
  "black-magic": `${set(...GLOSS_BLACK)}
    float gap=band(.2305,.2905,q.z); float g=max(band(-.2100,-.1665,q.x),band(-.2335,-.2210,q.x))*(1.-gap)*tank;
    ${lay("g", [205, 160, 78], 0.55, 0.32)}`,
  "apex-grey": `${set([152, 154, 160], 0.65, 0.22)}
    float w=(1.-band(.2620,.3120,q.z))*tank;
    ${lay("w*band(-.2325,-.1405,q.x)", [242, 134, 30], 0, 0.28)}
    ${lay("w*band(-.1720,-.1405,q.x)", [230, 106, 24], 0, 0.28)}
    ${lay("w*band(-.1580,-.1405,q.x)", [192, 66, 24], 0, 0.28)}
    ${lay("cowl", ...GLOSS_BLACK)}`,
  "british-racing-green": `${set([6, 62, 44], 0.15, 0.2)}
    float u=q.x+.385*(q.z-.205);
    ${lay("tank*band(-.2040,-.1070,u)", [226, 225, 221], 0.1, 0.28)}
    ${lay("tank*band(-.1195,-.1135,u)", [96, 95, 96], 0.2, 0.28)}
    ${lay("tank*band(-.2040,-.1600,u)", [106, 106, 109], 0.3, 0.28)}`,
  "dr-mayhem": set(...GLOSS_BLACK) + split(0.39, -0.158, -0.169, [[214, 222, 30], 0, 0.3], [[86, 88, 95], 0.65, 0.22]),
  "dux-deluxe": set([232, 231, 226], 0, 0.2) + split(0.4, -0.158, -0.167, [[186, 126, 60], 0.6, 0.3], GLOSS_BLACK),
  "ventura-storm": set([0, 116, 164], 0.55, 0.22) + split(0.385, -0.168, -0.179, [[222, 223, 225], 0.4, 0.28], GLOSS_BLACK),
  "ice-queen": `${set([236, 238, 242], 0.05, 0.2)}
    float u=q.x+.40*(q.z-.205);
    ${lay("tank*band(-.2070,-.1055,u)", [30, 142, 226], 0, 0.28)}
    ${lay("tank*band(-.1980,-.1140,u)", [64, 65, 71], 0.45, 0.32)}`,
  "mr-clean": topStrip(0.053, set([246, 247, 250], 1, 0.03)) + lay("tank*band(h-.0016,h+.0016,a)", [206, 152, 62], 0.7, 0.3),
  "120th-anniversary": topStrip(0.0425, set([106, 104, 107], 1, 0.03)) + lay("band(h-.0014,h+.0014,a)", [222, 158, 52], 0.5, 0.3),
  "slipstream-blue": `${set(...GLOSS_BLACK)}
    float v=clamp((q.z-.2000)/.0865,-1.,2.);
    float rear=band(mix(-.0570,-.0850,v),mix(.1550,.1195,v),q.x); float front=band(mix(-.3100,-.2787,v),mix(-.0862,-.1147,v),q.x);
    float in_=max(rear*edge(.2045+(.1535-q.x)*-.040,q.z),front*edge(.1960+(q.x+.0850)*.0385,q.z))*below(.2860,q.z)*tank;
    ${lay("in_", [28, 66, 176], 0.1, 0.24)}
    ${lay("in_*edge(.2430,q.z)", [28, 172, 224], 0.05, 0.24)}
    ${lay("in_*edge(.2650,q.z)", [126, 208, 236], 0.05, 0.24)}`,
};

const GLSL_HEAD = `
varying vec3 vBikePos; uniform int uPaint;
struct vec5_ { vec3 rgb; float metal; float rough; };
#define vec5 vec5_
vec5 over(vec5 a, vec5 b, float k){ return vec5(mix(a.rgb,b.rgb,k),mix(a.metal,b.metal,k),mix(a.rough,b.rough,k)); }
float edge(float at,float v){ return clamp((v-at)/max(fwidth(v),1e-6)+.5,0.,1.); }
float below(float at,float v){ return 1.-edge(at,v); }
float band(float lo,float hi,float v){ return edge(lo,v)*below(hi,v); }
`;

const branches = () =>
  COLOURS.map(({ id }, i) => (PAINT[id] ? `if(uPaint==${i}){ ${PAINT[id]} }` : "")).filter(Boolean).join("\nelse ");

/** Tints the black leather texture to the dark red-brown of the 120th Anniversary touring seat. */
const BROWN_LEATHER = [1.7, 1.02, 1];

/** Teaches the tank and cowl paint to draw any of the colour schemes. Rocker Red keeps the model's own texture. */
function addPaintSchemes(material: THREE.MeshStandardMaterial, uniform: { value: number }) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uPaint = uniform;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vBikePos;")
      .replace("#include <project_vertex>", "#include <project_vertex>\nvBikePos=(modelMatrix*vec4(transformed,1.)).xyz;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${GLSL_HEAD}`)
      .replace(
        "#include <map_fragment>",
        `#include <map_fragment>
        vec3 sampledPaint=diffuseColor.rgb; vec5 P=vec5(diffuseColor.rgb,-1.,-1.);
        { vec3 q=vec3(vBikePos.x,-vBikePos.z,vBikePos.y); float cowl=step(.38,q.x); float tank=1.-cowl; ${branches()} }
        diffuseColor.rgb=P.rgb;`,
      )
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nif(P.rough>=0.) roughnessFactor=P.rough;")
      .replace("#include <metalnessmap_fragment>", "#include <metalnessmap_fragment>\nif(P.metal>=0.) metalnessFactor=P.metal;")
      // Baked shading would leave smudges on a mirror, so chrome takes only a little of it.
      .replace("#include <color_fragment>", "#ifdef USE_COLOR_ALPHA\ndiffuseColor.rgb*=mix(vColor.rgb,vec3(1.),.7*step(.9,P.metal));\n#elif defined(USE_COLOR)\ndiffuseColor.rgb*=mix(vColor.rgb,vec3(1.),.7*step(.9,P.metal));\n#endif")
      // Deep, hard lacquer over every colour; bare chrome has none.
      .replace("#include <lights_physical_fragment>", "#include <lights_physical_fragment>\nif(metalnessFactor<.5) material.specularF90=.3; // no single-pixel glare along folds\n#ifdef USE_CLEARCOAT\nmaterial.clearcoatF0=vec3(.075); material.clearcoatF90=.5; material.clearcoat=1.-smoothstep(.85,1.,P.metal); material.clearcoatRoughness=min(.0525+geometryRoughness*1.5,.4); if(P.metal<.5) material.specularColor*=.3;\n#endif");
  };
  material.customProgramCacheKey = () => "gt650-paint";
  material.needsUpdate = true;
}

const ART_URL = "/models/gt650-art/";
// The patch on the tank that carries the lettering or round badge (centre and size, set in tools/bike/seat.py).
const PATCH = { x: -0.19, z: 0.256, w: 0.17, h: 0.116 };
const linear = ([r, g, b]: RGB) => new THREE.Color().setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace);

// Bare metal that three of the colours wear in satin black instead: which nodes, and which of their materials.
const CASTINGS = /^(polished|polished_cast|cast_silver|case_alu|alu_cast|fin_alu)$/;
const EXHAUST = /^(exhaust_steel|steel_brushed|chrome)$/;
const BLACKED: { nodes: string[]; materials: RegExp; rgb: RGB; rough: number; all?: true }[] = [
  { nodes: ["cover_left", "cover_right", "cover_sprocket", "cylinder", "engine"], materials: CASTINGS, rgb: [23, 23, 25], rough: 0.36 },
  { nodes: ["header_left", "header_right", "silencer_left", "silencer_right"], materials: EXHAUST, rgb: [25, 25, 26], rough: 0.46 },
  { nodes: ["intake"], materials: CASTINGS, rgb: [23, 23, 25], rough: 0.36, all: true },
  { nodes: ["shock_left", "shock_right"], materials: /^(alu_cast|canister_gold)$/, rgb: [21, 21, 23], rough: 0.36, all: true },
  { nodes: ["caliper_front", "caliper_rear"], materials: /^caliper_gold$/, rgb: [21, 21, 23], rough: 0.36, all: true },
  { nodes: ["controls_foot"], materials: /^(heel_alu|case_alu)$/, rgb: [23, 23, 25], rough: 0.4, all: true },
];

/** Wires paint, tank graphics, side-panel badges and mudguards to one setter. */
export async function prepareColours(bike: THREE.Object3D, anisotropy: number) {
  const uniform = { value: 0 };
  const names: Art[] = ["lettering", "lettering-outline", "badge-silver", "badge-gold"];
  const loader = new THREE.TextureLoader();
  const loaded = await Promise.all(names.map((n) => loader.loadAsync(`${ART_URL}${n}.webp`)));
  const art = Object.fromEntries(names.map((n, i) => [n, loaded[i]])) as Record<Art, THREE.Texture>;
  const painted = new Set<THREE.Material>();
  const guards = new Set<THREE.MeshStandardMaterial>();
  const lamps = new Set<THREE.MeshPhysicalMaterial>();
  bike.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const m = o.material as THREE.MeshStandardMaterial;
    if (m.name.startsWith("paint") && !painted.has(m)) {
      painted.add(m);
      addPaintSchemes(m, uniform);
    }
    if (m.name === "guard_black" || m.name === "guard_rear") guards.add(m);
    if (m.name === "lampshell" || m.name === "lamprim") lamps.add(m as THREE.MeshPhysicalMaterial);
  });
  // These parts share materials with the rest of the bike, so each group gets its own copy to recolour.
  const blacked = BLACKED.flatMap((part) => {
    const copies = new Map<THREE.Material, THREE.MeshStandardMaterial>();
    for (const name of part.nodes)
      bike.getObjectByName(name)?.traverse((o) => {
        if (!(o instanceof THREE.Mesh) || !part.materials.test(o.material.name)) return;
        const own = copies.get(o.material) ?? (o.material as THREE.MeshStandardMaterial).clone();
        copies.set(o.material, own);
        o.material = own;
      });
    return [...copies.values()].map((m) => ({ m, part, home: { color: m.color.clone(), metalness: m.metalness, roughness: m.roughness } }));
  });
  const leather = new Set<THREE.MeshStandardMaterial>();
  bike.getObjectByName("seat_stock")?.traverse((o) => {
    if (o instanceof THREE.Mesh && o.material.name === "seat_leather") leather.add(o.material);
  });
  // The touring seat has its own 120th Anniversary version: brown leather all over, brown thread and no side tag.
  const touring: THREE.Mesh[] = [];
  bike.getObjectByName("seat_bench")?.traverse((o) => { if (o instanceof THREE.Mesh) touring.push(o); });
  const seatPart = (name: string) => touring.find((o) => (o.material as THREE.Material).name === name);
  const hide = seatPart("bench_leather")?.material as THREE.MeshStandardMaterial | undefined;
  const cloth = seatPart("seat_cloth");
  const clothMaterial = cloth?.material;
  const seatTag = seatPart("seat_tag");
  const threads = ["thread_red", "thread_dark"].flatMap((name) => {
    const m = seatPart(name)?.material as THREE.MeshStandardMaterial | undefined;
    return m ? [{ m, home: m.color.clone() }] : [];
  });
  let grips: THREE.MeshStandardMaterial | undefined;
  bike.getObjectByName("controls")?.traverse((o) => { if (o instanceof THREE.Mesh && o.material.name === "grip_rubber") grips = o.material; });
  const gripHome = grips?.color.clone();
  /** The brown parts that only the 120th Anniversary has: its touring seat and its handlebar grips. */
  const setBrownParts = (anniversary: boolean) => {
    if (grips && gripHome) grips.color.copy(anniversary ? linear([62, 40, 37]) : gripHome);
    if (hide) hide.color.setRGB(...((anniversary ? BROWN_LEATHER : [1, 1, 1]) as [number, number, number]));
    if (cloth && clothMaterial) cloth.material = anniversary && hide ? hide : clothMaterial;
    if (seatTag) seatTag.visible = !anniversary;
    for (const { m, home } of threads) m.color.copy(anniversary ? linear([72, 50, 49]) : home);
  };
  const guardHome = new Map([...guards].map((m) => [m, { color: m.color.clone(), metalness: m.metalness, roughness: m.roughness }]));

  const place = (tex: THREE.Texture, u: number, v: number, w: number, h: number) => {
    const t = tex.clone();
    t.colorSpace = THREE.SRGBColorSpace;
    t.flipY = false;
    t.anisotropy = anisotropy;
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    t.repeat.set(1 / w, 1 / h);
    t.offset.set(0.5 - u / w, 0.5 - v / h);
    t.needsUpdate = true;
    return t;
  };
  const show = (name: string, visible: boolean) => {
    const o = bike.getObjectByName(name);
    if (o) o.visible = visible;
  };
  const meshOf = (name: string) => {
    let found: THREE.Mesh | undefined;
    bike.getObjectByName(name)?.traverse((o) => { if (o instanceof THREE.Mesh) found ??= o; });
    return found;
  };
  // Each side needs its own material because the same offset runs the other way on the far flank.
  const sides = (["left", "right"] as const).flatMap((side) => {
    const mesh = meshOf(`mark_${side}`);
    if (!mesh) return [];
    const material = (mesh.material as THREE.MeshPhysicalMaterial).clone();
    mesh.material = material;
    return [{ dir: side === "left" ? 1 : -1, material }];
  });
  const tag = meshOf("guard_tag");
  if (tag) {
    const m = (tag.material as THREE.MeshPhysicalMaterial).clone();
    const { width, height } = art.lettering.image as { width: number; height: number };
    m.map = place(art.lettering, 0.5, 0.5, 0.95, (0.95 * height) / width);
    m.color = linear([222, 158, 52]);
    tag.material = m;
  }

  const setColour = (id: ColourId) => {
    const index = COLOURS.findIndex((k) => k.id === id);
    const { mark, guard, lamp = STOCK_LAMP, black } = COLOURS[index];
    uniform.value = index;
    const stock = id === "rocker-red";
    const anniversary = id === "120th-anniversary";
    for (const side of ["left", "right"]) {
      show(`logo_${side}`, stock);
      show(`mark_${side}`, !!mark);
      show(`badge_${side}`, !anniversary);
      show(`panel120_${side}`, anniversary);
      show(`emblem_${side}`, anniversary);
    }
    show("crest", anniversary);
    show("guard_tag", anniversary);
    if (mark) {
      const { width, height } = art[mark.art].image as { width: number; height: number };
      const w = mark.w / PATCH.w;
      const h = (mark.w * height) / width / PATCH.h;
      for (const { dir, material } of sides) {
        material.map?.dispose();
        material.map = place(art[mark.art], 0.5 + (dir * (mark.x - PATCH.x)) / PATCH.w, 0.5 + (PATCH.z - mark.z) / PATCH.h, w, h);
        material.color = mark.tint ? linear(mark.tint) : new THREE.Color(1, 1, 1);
        material.metalness = mark.metal ?? 0;
      }
    }
    for (const { m, part, home } of blacked) {
      const on = black === "all" || (black === "engine" && !part.all);
      m.color.copy(on ? linear(part.rgb) : home.color);
      m.metalness = on ? 0 : home.metalness;
      m.roughness = on ? part.rough : home.roughness;
    }
    setBrownParts(anniversary);
    for (const m of leather) m.color.setRGB(anniversary ? 2.1 : 1, anniversary ? 1.25 : 1, anniversary ? 1.05 : 1);
    for (const m of lamps) {
      const finish = m.name === "lamprim" ? lamp.rim : lamp.bowl;
      m.color.copy(linear(finish.rgb));
      m.metalness = finish.metal;
      m.roughness = finish.rough;
      m.clearcoat = finish.metal ? 0 : 1; // chrome is bare, black is lacquered
    }
    for (const m of guards) {
      const home = guardHome.get(m)!;
      if (guard === BLACK_GUARD) {
        m.color.copy(home.color);
        m.metalness = home.metalness;
        m.roughness = home.roughness;
      } else {
        m.color.copy(linear(guard.rgb));
        m.metalness = guard.metal;
        m.roughness = guard.rough;
      }
    }
  };
  const dispose = () => Object.values(art).forEach((t) => t.dispose());
  return { setColour, dispose };
}

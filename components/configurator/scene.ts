import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { DEFAULT_COLOUR, type ColourId } from "./colour-options";
import { prepareColours } from "./colours";
import { createLights, type LightState } from "./lights";

export const MODEL_URL = "/models/gt650-parts.glb";
const SHADOW_URL = "/models/gt650-shadow.webp"; // contact shadow baked in Blender

export type PartId = "headlight" | "silencers" | "headers" | "wheels";
export type HeadlightId = "led" | "halogen";
export type SeatId = "single" | "bench" | "diamond";
export type MirrorId = "stock" | "bar-end";
export type WindshieldId = "none" | "flyscreen";
export type ProtectionId = "crash-black" | "crash-satin" | "crash-chrome" | "sump-guard" | "sump-black";
export type WheelId = "spoked" | "spoked-silver" | "alloy";
export type ViewId = "hero" | "left" | "right" | "front" | "rear" | "cockpit" | "headlight" | "wheel" | "exhaust";

type V3 = [number, number, number];

// Model space: 1 unit = 1.03 m, the bike faces -x, up is +y, its right-hand side is -z.
const PARTS: Record<PartId, { node: string; pivot?: V3; out: V3 }[]> = {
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
};

const HEADLIGHT_NODES: Record<HeadlightId, string> = { led: "headlight_led", halogen: "headlight" };

// The painted hump belongs to the single seat, so it leaves with it.
const SEAT_NODES: Record<SeatId, string[]> = { single: ["seat_stock", "cowl"], bench: ["seat_bench"], diamond: ["seat_diamond"] };

const MIRROR_NODES: Record<MirrorId, string> = { stock: "mirrors_stock", "bar-end": "mirrors_bar_end" };

interface Finish {
  shade: number;
  metal: number;
  rough: number;
  light: number;
}

/** The same steel crash guard in three finishes. Satin sits between brushed silver and full chrome. */
const CRASH_FINISHES: Partial<Record<ProtectionId, Finish>> = {
  "crash-black": { shade: 0.006, metal: 0, rough: 0.28, light: 1 },
  "crash-satin": { shade: 0.7, metal: 1, rough: 0.17, light: 1.08 },
  "crash-chrome": { shade: 0.9, metal: 1, rough: 0.04, light: 1.1 },
};

const SUMP_FINISHES: Partial<Record<ProtectionId, Finish>> = {
  "sump-guard": { shade: 0.62, metal: 1, rough: 0.4, light: 1.1 },
  "sump-black": { shade: 0.03, metal: 0, rough: 0.42, light: 1.3 },
};

const VIEWS: Record<ViewId, { pos: V3; target: V3 }> = {
  hero: { pos: [-2.15, 0.62, 2.0], target: [0, -0.04, 0] },
  left: { pos: [0, 0.05, 3.05], target: [0, -0.02, 0] },
  right: { pos: [0, 0.05, -3.05], target: [0, -0.02, 0] },
  front: { pos: [-3.0, 0.25, 0.01], target: [0, -0.02, 0] },
  rear: { pos: [2.5, 0.55, 1.55], target: [0.1, -0.04, 0] },
  cockpit: { pos: [0.42, 0.98, 0.2], target: [-0.42, 0.36, 0] },
  headlight: { pos: [-1.27, 0.37, 0.37], target: [-0.56, 0.3, 0] },
  wheel: { pos: [-1.35, -0.05, 1.15], target: [-0.66, -0.22, 0] },
  exhaust: { pos: [1.25, 0.12, 1.35], target: [0.45, -0.2, 0.12] },
};

/** The nearest the camera may come, and the box its aim must stay in: the bike and a little air. */
const CLOSEST = 0.24;
const AIM_BOX = new THREE.Box3(new THREE.Vector3(-0.98, -0.54, -0.42), new THREE.Vector3(0.98, 0.58, 0.42));

/** Photo-studio lighting: large soft boxes on a pale room, so metal has something to reflect. */
function studioEnvironment(renderer: THREE.WebGLRenderer) {
  const room = new THREE.Scene();
  const trash: { dispose(): void }[] = [];
  const box = (w: number, h: number, d: number, at: V3, value: number, side: THREE.Side = THREE.FrontSide) => {
    const geo = new THREE.BoxGeometry(w, h, d);
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(value, value, value), side });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...at);
    mesh.lookAt(0, 0, 0);
    room.add(mesh);
    trash.push(geo, mat);
  };
  const shellGeo = new THREE.SphereGeometry(12, 32, 32);
  const shellMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    vertexShader: "varying vec3 p; void main(){ p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader:
      "varying vec3 p; void main(){ float h=p.y; float v=mix(.42,.10,smoothstep(-.75,-.12,h)); v=mix(v,.07,smoothstep(-.12,-.03,h)); v=mix(v,.5,smoothstep(-.02,.22,h)); v=mix(v,.6,smoothstep(.22,.55,h)); v=mix(v,.95,smoothstep(.55,1.,h)); gl_FragColor=vec4(vec3(v)*vec3(1.,.99,.975),1.); }",
  });
  room.add(new THREE.Mesh(shellGeo, shellMat));
  trash.push(shellGeo, shellMat);
  box(9, 3.2, 0.1, [0, 8.5, 0], 6); // overhead bank
  box(9, 1.6, 0.1, [-1, 4.2, 8], 5); // side strips, one per flank
  box(9, 1.6, 0.1, [1, 4.2, -8], 5);
  box(6.5, 2.2, 0.1, [-1.5, 1.0, 9], 1.7); // low fill, so discs and engine covers do not go black
  box(6.5, 2.2, 0.1, [-1.5, 1.0, -9], 1.7);
  box(1.6, 5.5, 0.1, [-8.5, 2.4, 3.2], 5); // front and rear verticals
  box(1.6, 5.5, 0.1, [-8.5, 2.4, -3.6], 3.5);
  box(1.6, 5.5, 0.1, [8.5, 2.4, 2.8], 4.5);
  box(1.6, 5.5, 0.1, [8.5, 2.4, -2.8], 4);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const target = pmrem.fromScene(room, 0.015);
  pmrem.dispose();
  trash.forEach((t) => t.dispose());
  return target;
}

const GLOSS_ROOM = `varying vec3 p;
      // A soft box centred on \`at\`, with a slight falloff from its middle like a real diffuser.
      float lamp(vec3 d, vec3 at, vec2 halfSize){
        vec3 n=normalize(at); vec3 r=normalize(cross(abs(n.y)>.95?vec3(0.,0.,1.):vec3(0.,1.,0.),n)); vec3 u=cross(n,r);
        float k=dot(d,n); if(k<=.05) return 0.;
        vec2 q=vec2(dot(d,r),dot(d,u))/k; vec2 e=smoothstep(halfSize,halfSize-.035,abs(q));
        return e.x*e.y*(1.-.35*dot(q/halfSize,q/halfSize)*.5);
      }
      void main(){
        vec3 d=normalize(p); float h=d.y;
        float turn=atan(d.z,d.x); // dark flags between the lights give chrome its contrast
        float flags=mix(1.,.22,smoothstep(.15,.75,sin(turn*4.+.9)));
        float wall=mix(.86,.12,smoothstep(.0,.55,h))*flags;
        float ground=mix(.035,.42,smoothstep(.04,.85,-h));
        vec3 c=mix(vec3(ground)*vec3(1.03,1.,.95),vec3(wall)*vec3(.97,1.,1.04),smoothstep(-.012,.012,h));
        c+=5.5*lamp(d,vec3(0.,1.,0.),vec2(.24,.95));
        c+=4.5*lamp(d,vec3(-.1,.62,1.),vec2(.95,.13));
        c+=4.5*lamp(d,vec3(.1,.62,-1.),vec2(.95,.13));
        c+=4.*lamp(d,vec3(-1.,.35,.42),vec2(.12,.42));
        c+=3.*lamp(d,vec3(-1.,.35,-.46),vec2(.12,.42));
        c+=3.5*lamp(d,vec3(1.,.35,.4),vec2(.12,.42));
        c+=3.*lamp(d,vec3(1.,.35,-.4),vec2(.12,.42));
        gl_FragColor=vec4(c,1.);
      }`;
const LAMP_ROOM = `varying vec3 p;
      void main(){
        vec3 d=normalize(p); float h=d.y; float turn=atan(d.z,d.x);
        float bars=sin(turn*3.+sin(h*3.)*1.2+.6)*.6+sin(h*6.5+turn)*.45;
        float below=mix(.22,.92,smoothstep(-.35,.45,bars));
        float above=mix(.02,1.5,smoothstep(.22,.55,bars))+.10*smoothstep(.2,.9,h);
        vec3 c=mix(vec3(below)*vec3(.90,1.,1.08),vec3(above)*vec3(.98,1.,1.04),smoothstep(-.10,.14,h));
        c+=3.*smoothstep(.90,.97,dot(d,normalize(vec3(-.8,.55,.35))))+3.*smoothstep(.93,.98,dot(d,normalize(vec3(-.7,-.5,-.5))));
        gl_FragColor=vec4(c,1.);
      }`;

/**
 * What the paint and chrome reflect: a dark studio with a bright wall, a hard horizon and crisp soft boxes.
 * Mirror finishes only look like metal when the room has strong contrast, so they get this sharper room.
 */
function glossEnvironment(renderer: THREE.WebGLRenderer, size: number) {
  return shaderRoom(renderer, size, GLOSS_ROOM);
}

/**
 * What the mirrors inside the headlight reflect. In a real lamp they mostly reflect each other, so light and dark
 * come from every side: silver-blue from below for the upper mirrors, deep black with white flashes from above.
 */
function lampEnvironment(renderer: THREE.WebGLRenderer) {
  return shaderRoom(renderer, 256, LAMP_ROOM);
}

function shaderRoom(renderer: THREE.WebGLRenderer, size: number, fragmentShader: string) {
  const geometry = new THREE.SphereGeometry(10, 64, 48);
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    vertexShader: "varying vec3 p; void main(){ p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader,
  });
  const room = new THREE.Scene().add(new THREE.Mesh(geometry, material));
  const pmrem = new THREE.PMREMGenerator(renderer);
  const target = pmrem.fromScene(room, 0, 0.1, 100, { size });
  pmrem.dispose();
  geometry.dispose();
  material.dispose();
  return target;
}

/**
 * The tank strip with its smaller copies worked out here instead of by the graphics card. A card short of
 * memory once left them empty, which turned the red tank black from a distance.
 */
function withOwnMipmaps(map: THREE.Texture) {
  const source = map.image as CanvasImageSource & { width: number; height: number };
  const levels: { data: Uint8ClampedArray; width: number; height: number }[] = [];
  let from: CanvasImageSource = source;
  for (let w = source.width, h = source.height; ; w = Math.max(1, w >> 1), h = Math.max(1, h >> 1)) {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return map;
    ctx.drawImage(from, 0, 0, w, h);
    levels.push({ data: ctx.getImageData(0, 0, w, h).data, width: w, height: h });
    from = canvas;
    if (w === 1 && h === 1) break;
  }
  const own = new THREE.DataTexture(new Uint8Array(levels[0].data), source.width, source.height);
  own.mipmaps = levels.map(({ data, width, height }) => ({ data: new Uint8Array(data), width, height }));
  own.generateMipmaps = false;
  own.magFilter = THREE.LinearFilter;
  own.minFilter = THREE.LinearMipmapLinearFilter;
  own.colorSpace = map.colorSpace;
  own.wrapS = map.wrapS;
  own.wrapT = map.wrapT;
  own.channel = map.channel;
  own.offset.copy(map.offset);
  own.repeat.copy(map.repeat);
  own.rotation = map.rotation;
  own.needsUpdate = true;
  map.dispose();
  return own;
}

/** Bright-plated and lacquered parts, which mirror the gloss room. */
const GLOSSY = /^(paint|decal|emblem|chrome|polished|exhaust_|mirror|black_gloss|guard_|cast_lever|lampshell|lamprim|case_|alu_cast|cast_silver|fin_alu|frame_|panel_|bolt|screen_|rim_|caliper_gold|disc_steel2)/;

const LAMP_MIRROR = /^(led_reflector|led_mirror|lamp_reflector)/;

export interface BikeScene {
  setVisible(part: PartId, visible: boolean): void;
  setHeadlight(id: HeadlightId): void;
  setSeat(id: SeatId): void;
  setWheels(id: WheelId): void;
  setMirrors(id: MirrorId): void;
  setWindshield(id: WindshieldId): void;
  setProtection(fitted: ProtectionId[]): void;
  setColour(id: ColourId): void;
  setApart(amount: number): void;
  setAutoTurn(on: boolean): void;
  goTo(view: ViewId, instant?: boolean): void;
  /** Above 1 goes closer to whatever is in the middle of the picture, below 1 backs away. */
  zoom(factor: number): void;
  setLights(next: Partial<Omit<LightState, "lamp">>): void;
  dispose(): void;
}

export async function createBikeScene(
  host: HTMLElement,
  onProgress: (fraction: number) => void,
  signal: AbortSignal,
): Promise<BikeScene | null> {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const [gltf, shadowMap] = await Promise.all([
    loader.loadAsync(MODEL_URL, (e) => {
      if (e.total) onProgress(Math.min(1, e.loaded / e.total));
    }),
    new THREE.TextureLoader().loadAsync(SHADOW_URL),
  ]);
  if (signal.aborted) return null;
  shadowMap.colorSpace = THREE.SRGBColorSpace;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.domElement.style.cssText = "display:block;width:100%;height:100%;touch-action:pan-y";
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const env = studioEnvironment(renderer);
  scene.environment = env.texture;
  const gloss = glossEnvironment(renderer, window.innerWidth < 768 ? 512 : 1024);
  const lamp = lampEnvironment(renderer);
  const key = new THREE.DirectionalLight(0xfff4e6, 1.3);
  key.position.set(-2, 4, 3);
  scene.add(key);

  const bike = gltf.scene;
  scene.add(bike);
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  bike.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const m = o.material as THREE.MeshStandardMaterial;
    if (GLOSSY.test(m.name)) m.envMap = gloss.texture;
    if (LAMP_MIRROR.test(m.name)) m.envMap = lamp.texture;
    if (m.name === "chrome") m.roughness = 0.04;
    if (m.name.startsWith("paint") && m.map && !(m.map instanceof THREE.DataTexture)) m.map = withOwnMipmaps(m.map);
    if (m.map) m.map.anisotropy = Math.min(8, maxAniso);
    if (m.normalMap) m.normalMap.anisotropy = Math.min(8, maxAniso);
    if (m.name === "lamp_glass" || m.name === "led_lens" || m.name === "screen_smoke") m.depthWrite = false;
    if (m.name.startsWith("decal")) {
      m.depthWrite = false;
      m.polygonOffset = true;
      m.polygonOffsetFactor = -2;
      o.renderOrder = 1;
    }
  });

  const colours = await prepareColours(bike, Math.min(8, maxAniso));
  if (signal.aborted) {
    renderer.dispose();
    renderer.domElement.remove();
    return null;
  }
  colours.setColour(DEFAULT_COLOUR);

  const showNode = (node: string, visible: boolean) => {
    const part = bike.getObjectByName(node);
    if (part) part.visible = visible;
  };

  const setSeat = (id: SeatId) => {
    for (const [key, nodes] of Object.entries(SEAT_NODES))
      for (const node of nodes) showNode(node, key === id);
  };
  setSeat("single");

  // Bolt-on options. The bike starts as it leaves the factory.
  const setMirrors = (id: MirrorId) => {
    for (const [key, node] of Object.entries(MIRROR_NODES)) showNode(node, key === id);
  };
  const setWindshield = (id: WindshieldId) => showNode("flyscreen", id === "flyscreen");
  const finishPart = (node: string, material: string) => {
    let found: THREE.MeshStandardMaterial | undefined;
    bike.getObjectByName(node)?.traverse((o) => {
      if (o instanceof THREE.Mesh && o.material.name === material) found = o.material;
    });
    return (finish: Finish | undefined) => {
      showNode(node, !!finish);
      if (!finish || !found) return;
      found.color.setScalar(finish.shade);
      found.metalness = finish.metal;
      found.roughness = finish.rough;
      found.envMapIntensity = finish.light;
    };
  };
  const setCrashGuard = finishPart("crash_guard", "guard_crash");
  const setSumpGuard = finishPart("sump_guard", "guard_sump");
  const setProtection = (fitted: ProtectionId[]) => {
    setCrashGuard(fitted.map((id) => CRASH_FINISHES[id]).find(Boolean));
    setSumpGuard(fitted.map((id) => SUMP_FINISHES[id]).find(Boolean));
    // Only the black guard has drain holes and the engraved emblem.
    for (const node of ["sump_black_detail", "sump_black_logo"]) showNode(node, fitted.includes("sump-black"));
  };
  setMirrors("stock");
  setWindshield("none");
  setProtection([]);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(2.45, 1.2),
    new THREE.MeshBasicMaterial({ map: shadowMap, transparent: true, depthWrite: false }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.5475;
  scene.add(floor);

  // Put every swappable part in its own group (at its axle or mount), so it can move, spin or be replaced.
  const groups = {} as Record<PartId, { group: THREE.Group; home: THREE.Vector3; out: THREE.Vector3 }[]>;
  for (const id of Object.keys(PARTS) as PartId[]) {
    groups[id] = PARTS[id].flatMap(({ node, pivot, out }) => {
      const part = bike.getObjectByName(node);
      if (!part) return [];
      const group = new THREE.Group();
      if (pivot) group.position.set(...pivot);
      bike.add(group);
      group.updateMatrixWorld(true);
      group.attach(part);
      return [{ group, home: group.position.clone(), out: new THREE.Vector3(...out) }];
    });
  }

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lights = createLights({ scene, bike, renderer, lampGroup: groups.headlight[0].group, still: reduced });

  const setHeadlight = (id: HeadlightId) => {
    for (const [key, node] of Object.entries(HEADLIGHT_NODES)) {
      const lamp = bike.getObjectByName(node);
      if (lamp) lamp.visible = key === id;
    }
    lights.set({ lamp: id });
  };

  setHeadlight("led");

  // Silver spokes are the same wheels with a brushed silver rim. The hub stays black, and only the spoked wheels use rim_black.
  let rim: THREE.MeshStandardMaterial | undefined;
  bike.getObjectByName("wheel_front_spoked")?.traverse((o) => {
    if (o instanceof THREE.Mesh && o.material.name === "rim_black") rim = o.material;
  });
  const blackRim = rim && { color: rim.color.clone(), metal: rim.metalness, rough: rim.roughness };

  const setWheels = (id: WheelId) => {
    if (rim && blackRim) {
      const silver = id === "spoked-silver";
      if (silver) rim.color.setScalar(0.74);
      else rim.color.copy(blackRim.color);
      rim.metalness = silver ? 0.7 : blackRim.metal;
      rim.roughness = silver ? 0.4 : blackRim.rough;
      rim.envMapIntensity = silver ? 1.6 : 1; // a soft finish needs more light to read as silver, not grey
    }
    for (const end of ["front", "rear"])
      for (const kind of ["spoked", "alloy"] as const) {
        const centre = bike.getObjectByName(`wheel_${end}_${kind}`);
        if (centre) centre.visible = id.startsWith(kind);
      }
  };
  setWheels("spoked");

  const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 30);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.minDistance = CLOSEST;
  controls.maxPolarAngle = Math.PI * 0.53;
  controls.autoRotateSpeed = 0.9;

  const wantPos = new THREE.Vector3();
  const wantTarget = new THREE.Vector3();
  let flying = false;
  let apart = 0;
  let apartGoal = 0;
  let fit = 1;
  let room = 1; // extra distance while the parts are pulled apart

  const goTo = (view: ViewId, instant = false) => {
    const v = VIEWS[view];
    wantTarget.set(...v.target);
    wantPos.set(...v.pos).sub(wantTarget).multiplyScalar(fit * room).add(wantTarget);
    if (instant || reduced) {
      camera.position.copy(wantPos);
      controls.target.copy(wantTarget);
      flying = false;
    } else flying = true;
  };
  controls.addEventListener("start", () => (flying = false));
  controls.addEventListener("change", () => {
    // Keep the bike in the picture when it is dragged sideways: move the aim back inside, and the camera with it.
    if (flying || AIM_BOX.containsPoint(controls.target)) return;
    const inside = AIM_BOX.clampPoint(controls.target, new THREE.Vector3());
    camera.position.add(inside).sub(controls.target);
    controls.target.copy(inside);
  });

  // ---- zoom: buttons, pinch, Ctrl and wheel, or a double click on a part
  const ray = new THREE.Raycaster();
  /** What the camera sees at a point of the picture (-1 to 1 each way), hidden parts ignored. */
  const lookUp = (x: number, y: number) => {
    const shown: THREE.Mesh[] = [];
    const collect = (o: THREE.Object3D) => {
      if (!o.visible) return;
      if (o instanceof THREE.Mesh && !(o.material instanceof THREE.ShaderMaterial)) shown.push(o);
      o.children.forEach(collect);
    };
    collect(bike);
    ray.setFromCamera(new THREE.Vector2(x, y), camera);
    return ray.intersectObjects(shown, false)[0]?.point;
  };
  const longest = () => Math.max(3.4, wantPos.distanceTo(wantTarget)) * 1.05;
  const flyTo = (aim: THREE.Vector3, distance: number) => {
    const back = camera.position.clone().sub(controls.target).normalize();
    wantTarget.copy(aim);
    wantPos.copy(aim).addScaledVector(back, THREE.MathUtils.clamp(distance, CLOSEST, longest()));
    flying = true;
    if (reduced) {
      camera.position.copy(wantPos);
      controls.target.copy(wantTarget);
      flying = false;
    }
  };
  /** Turns the camera around the part it is looking at, so zooming goes to it and never through it. */
  const aimAtSurface = () => {
    const hit = lookUp(0, 0);
    if (hit) controls.target.copy(hit);
  };
  const zoom = (factor: number) => {
    if (flying) {
      // Pressed again before the last step ended: carry on from where that one was going.
      const now = wantPos.distanceTo(wantTarget);
      flyTo(wantTarget.clone(), now / factor);
      return;
    }
    if (factor > 1) aimAtSurface();
    const now = camera.position.distanceTo(controls.target);
    // Backing out, drift towards the middle of the bike so it all comes back into the picture.
    const aim = controls.target.clone();
    if (factor < 1) aim.lerp(new THREE.Vector3(0, -0.03, 0), Math.min(1, now / 2.6));
    flyTo(aim, now / factor);
  };
  const onDoubleClick = (e: MouseEvent) => {
    const box = renderer.domElement.getBoundingClientRect();
    const hit = lookUp(((e.clientX - box.left) / box.width) * 2 - 1, 1 - ((e.clientY - box.top) / box.height) * 2);
    if (hit) flyTo(hit, Math.min(0.85, camera.position.distanceTo(hit) * 0.6));
  };
  let lastWheel = 0;
  const onWheel = (e: WheelEvent) => {
    // A plain wheel scrolls the page. With Ctrl, or a trackpad pinch, it zooms.
    if (!e.ctrlKey) return e.stopImmediatePropagation();
    if (e.timeStamp - lastWheel > 400) aimAtSurface();
    lastWheel = e.timeStamp;
    controls.zoomSpeed = 3;
  };
  const touches = new Set<number>();
  const onDown = (e: PointerEvent) => {
    if (e.pointerType !== "touch") return;
    touches.add(e.pointerId);
    controls.zoomSpeed = 1;
    if (touches.size === 2) aimAtSurface();
  };
  const onUp = (e: PointerEvent) => void touches.delete(e.pointerId);
  host.addEventListener("dblclick", onDoubleClick);
  host.addEventListener("wheel", onWheel, { capture: true });
  host.addEventListener("pointerdown", onDown, { capture: true });
  window.addEventListener("pointerup", onUp);
  window.addEventListener("pointercancel", onUp);

  let currentView: ViewId = "hero";
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = host;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const next = Math.max(1, 1.45 / camera.aspect);
    if (Math.abs(next - fit) > 0.01) {
      fit = next;
      goTo(currentView, true);
    }
  };
  resize();
  goTo("hero", true);
  const ro = new ResizeObserver(resize);
  ro.observe(host);

  void lights.warmUp(camera);

  let last = performance.now();
  renderer.setAnimationLoop((now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const k = 1 - Math.exp(-dt * 5);
    if (flying) {
      camera.position.lerp(wantPos, k);
      controls.target.lerp(wantTarget, k);
      if (camera.position.distanceTo(wantPos) < 0.0004) {
        // Land exactly on the mark, or every click on a view nudges the picture again.
        camera.position.copy(wantPos);
        controls.target.copy(wantTarget);
        flying = false;
      }
    }
    apart = reduced || Math.abs(apartGoal - apart) < 0.001 ? apartGoal : apart + (apartGoal - apart) * k;
    for (const list of Object.values(groups))
      for (const { group, home, out } of list) group.position.copy(home).addScaledVector(out, apart);
    controls.maxDistance = longest();
    controls.update();
    lights.update(dt, camera);
    renderer.render(scene, camera);
  });

  return {
    setVisible: (part, visible) => groups[part].forEach(({ group }) => (group.visible = visible)),
    setHeadlight,
    setSeat,
    setWheels,
    setMirrors,
    setWindshield,
    setProtection,
    setColour: colours.setColour,
    setApart: (amount) => {
      apartGoal = amount;
      room = 1 + amount * 0.45;
      goTo(currentView);
    },
    setAutoTurn: (on) => void (controls.autoRotate = on && !reduced),
    goTo: (view, instant) => {
      currentView = view;
      goTo(view, instant);
    },
    zoom,
    setLights: lights.set,
    dispose: () => {
      host.removeEventListener("dblclick", onDoubleClick);
      host.removeEventListener("wheel", onWheel, { capture: true });
      host.removeEventListener("pointerdown", onDown, { capture: true });
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      lights.dispose();
      renderer.setAnimationLoop(null);
      ro.disconnect();
      controls.dispose();
      env.dispose();
      gloss.dispose();
      lamp.dispose();
      shadowMap.dispose();
      colours.dispose();
      scene.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        o.geometry.dispose();
        for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
          for (const v of Object.values(m)) if (v instanceof THREE.Texture) v.dispose();
          m.dispose();
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}

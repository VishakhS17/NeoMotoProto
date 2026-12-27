import * as THREE from "three";
import type { BikeModel } from "./bikes/types";

/**
 * The bike's own lights, and the night scene around it.
 *
 * Night works by turning the camera exposure down, as a photographer would, so every material dims together.
 * The lamps are divided by the exposure, which keeps them equally bright on screen by day and by night.
 */
export interface LightState {
  lit: boolean;
  high: boolean;
  /** The brake lever is pulled. Only bikes with `brakeLight` in their options offer it. */
  brake: boolean;
  indicators: boolean;
  night: boolean;
  lamp: "led" | "halogen";
}

const DAY_EXPOSURE = 1.05;
const NIGHT_EXPOSURE = 0.26;

/** Adds light to the picture without making the see-through canvas solid, which would hide the page behind it. */
const GLOW = {
  transparent: true,
  depthWrite: false,
  blending: THREE.CustomBlending,
  blendSrc: THREE.SrcAlphaFactor,
  blendDst: THREE.OneFactor,
  blendSrcAlpha: THREE.ZeroFactor,
  blendDstAlpha: THREE.OneFactor,
} as const;

// Linear colours. The halogen is warmer and dimmer than the LED.
const LAMPS = {
  led: { color: new THREE.Color(0.93, 0.97, 1.08), power: 1 },
  halogen: { color: new THREE.Color(1.0, 0.6, 0.24), power: 0.72 },
};
const RED = new THREE.Color(1, 0.018, 0.012);
const WHITE = new THREE.Color(1, 1, 1);
const AMBER = new THREE.Color(1, 0.3, 0.012);

const GROUND = /* glsl */ `
  varying vec2 vAt; uniform float uNight,uHead,uHigh,uTail,uBlink; uniform vec3 uColor;
  float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
  float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
  float spot(vec2 p,vec2 at,float k){ vec2 d=p-at; return exp(-dot(d,d)*k); }
  void main(){
    float ahead=-vAt.x-.60, side=vAt.y;
    float lowW=.20+.50*max(ahead,0.), highW=.16+.30*max(ahead,0.);
    float low=smoothstep(.05,.75,ahead)*smoothstep(3.0,1.3,ahead)*exp(-pow(abs(side)/lowW,2.4));
    float high=smoothstep(.05,.9,ahead)*exp(-max(ahead-.6,0.)*.30)*exp(-pow(abs(side)/highW,2.));
    vec3 c=vec3(.0055,.006,.0075)+uColor*uHead*mix(low*.42,high*.62+low*.20,uHigh);
    c+=vec3(1.,.02,.014)*uTail*.10*spot(vAt,vec2(1.28,0.),2.4);
    float amber=spot(vAt,vec2(-.62,.42),5.)+spot(vAt,vec2(-.62,-.42),5.)+spot(vAt,vec2(1.02,.34),5.)+spot(vAt,vec2(1.02,-.34),5.);
    c+=vec3(1.,.3,.012)*uBlink*.04*amber;
    c*=.86+.18*noise(vAt*95.)+.10*noise(vAt*7.);
    float edge=1.-smoothstep(1.5,4.3,length(vAt*vec2(.92,1.15)));
    gl_FragColor=vec4(c,edge*uNight);
    #include <colorspace_fragment>
  }`;

const BEAM = /* glsl */ `
  varying float vT; varying vec3 vN,vV; uniform vec3 uColor; uniform float uStrength;
  void main(){
    float soft=pow(abs(dot(normalize(vN),normalize(vV))),2.4);
    gl_FragColor=vec4(uColor*uStrength*soft*pow(1.-vT,1.8)*smoothstep(0.,.03,vT),1.);
  }`;

function haloTexture() {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const g = canvas.getContext("2d")!;
  const fade = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  for (const [at, a] of [[0, 1], [0.08, 0.62], [0.2, 0.26], [0.42, 0.08], [0.7, 0.018], [1, 0]]) fade.addColorStop(at, `rgba(255,255,255,${a})`);
  g.fillStyle = fade;
  g.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

export function createLights({
  scene,
  bike,
  renderer,
  lampGroup,
  lamps,
  still,
}: {
  scene: THREE.Scene;
  bike: THREE.Object3D;
  renderer: THREE.WebGLRenderer;
  /** The headlight's own group: its light leaves with it when the part is hidden or pulled away. */
  lampGroup: THREE.Object3D;
  /** Where the lamps sit on this bike: headlight centre, tail light, indicators. */
  lamps: BikeModel["lamps"];
  /** The visitor prefers no motion, so the indicators stay lit instead of flashing. */
  still: boolean;
}) {
  const lampAt = new THREE.Vector3(...lamps.head);
  const tailAt = new THREE.Vector3(...lamps.tail);
  const state: LightState = { lit: false, high: false, brake: false, indicators: true, night: false, lamp: "led" };
  const color = LAMPS.led.color.clone();
  const lampY = { value: lampAt.y };
  const guideOn = { value: 0 };
  const brakeOn = { value: 0 };
  const guideHot = { value: 0 };
  const lower = { value: 0 };
  const lowSide = { value: lamps.lowBeam === "lower" ? -1 : 1 };

  // ---- parts that glow. `level` is how bright each looks on screen.
  type Glow = { material: THREE.MeshStandardMaterial; kind: "head" | "tail" | "brake" | "blink" | "dial"; level: number };
  const glows: Glow[] = [];
  const seen = new Set<THREE.Material>();
  const add = (material: THREE.MeshStandardMaterial, kind: Glow["kind"], level: number, tint?: THREE.Color) => {
    if (tint) material.emissive.copy(tint);
    if (material.map && kind !== "head") material.emissiveMap = material.map;
    material.emissiveIntensity = 0;
    material.needsUpdate = true;
    glows.push({ material, kind, level });
  };
  /** Low beam lights one half of the reflector, high beam all of it. Facets turned to the camera are brightest. */
  const splitBeam = (material: THREE.MeshStandardMaterial) => {
    material.onBeforeCompile = (shader) => {
      shader.uniforms.uLampY = lampY;
      shader.uniforms.uLower = lower;
      shader.uniforms.uLowSide = lowSide;
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nvarying float vLampY;")
        .replace("#include <project_vertex>", "#include <project_vertex>\nvLampY=(modelMatrix*vec4(transformed,1.)).y;");
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying float vLampY; uniform float uLampY,uLower,uLowSide;")
        .replace(
          "#include <emissivemap_fragment>",
          `#include <emissivemap_fragment>
          totalEmissiveRadiance*=mix(uLower,1.,smoothstep(-.010,.010,uLowSide*(vLampY-uLampY)))*(.22+1.35*pow(clamp(dot(normal,normalize(vViewPosition)),0.,1.),5.));`,
        );
    };
    material.customProgramCacheKey = () => "gt650-beam";
  };
  /** An LED light guide: orange-hot in the middle, deep red at its edges. Lit, the pale plastic itself stops showing. */
  const guide = (material: THREE.MeshStandardMaterial, core: number, lit: { value: number }, prism: number) => {
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, { uGuideAt: { value: tailAt }, uGuideOn: lit, uGuideHot: guideHot, uGuideCore: { value: core }, uGuidePrism: { value: prism } });
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vGuide;")
        .replace("#include <project_vertex>", "#include <project_vertex>\nvGuide=(modelMatrix*vec4(transformed,1.)).xyz;");
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vGuide; uniform vec3 uGuideAt; uniform float uGuideOn,uGuideHot,uGuideCore,uGuidePrism;")
        .replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb*=1.-.9*uGuideOn;")
        .replace(
          "#include <emissivemap_fragment>",
          `#include <emissivemap_fragment>
          float guideD=length((vGuide-uGuideAt).zy/vec2(.056,.046));
          totalEmissiveRadiance*=mix(vec3(1.,.012,.004),vec3(1.,.40,.035),uGuideCore*uGuideHot*(1.-smoothstep(.15,1.15,guideD)));
          totalEmissiveRadiance*=mix(1.,.10+1.5*pow(clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.),uGuidePrism); // each facet of a prism glows differently`,
        );
    };
    material.customProgramCacheKey = () => "tail-guide";
  };
  bike.traverse((o) => {
    if (!(o instanceof THREE.Mesh) || seen.has(o.material)) return;
    const m = o.material as THREE.MeshStandardMaterial;
    seen.add(m);
    if (/^(led_reflector|lamp_reflector|led_mirror_dark)/.test(m.name)) {
      splitBeam(m);
      add(m, "head", m.name === "led_mirror_dark" ? 0.5 : m.name === "lamp_reflector" ? 1.15 : 1.25);
    } else if (/^(led_chip|led_phosphor)/.test(m.name)) add(m, "head", 3);
    else if (m.name === "lamp_bulb") add(m, "head", 5);
    else if (m.name === "led_frosted") add(m, "head", 0.16);
    else if (m.name === "drl_strip") add(m, "head", 1.3); // daytime strips, the same on low and high beam
    else if (m.name === "tail_guide") {
      guide(m, 1, guideOn, 0);
      add(m, "tail", 1.15, WHITE);
    } else if (m.name === "tail_lip") add(m, "tail", 0.75, RED); // the edge of the clear cover catches the light
    else if (m.name === "brake_cells") {
      guide(m, 0.35, brakeOn, 1);
      add(m, "brake", 1.5, WHITE);
    }
    else if (m.name.startsWith("lens_red")) add(m, "tail", 1.5, RED);
    else if (m.name === "plate") add(m, "tail", 0.34, new THREE.Color(1, 0.9, 0.78)); // the small lamp over the plate
    else if (m.name.startsWith("lens_amber")) add(m, "blink", 1.7, AMBER);
    else if (m.name.startsWith("dial_")) add(m, "dial", 1.5, new THREE.Color(0.86, 0.94, 1));
    else if (m.name === "needle") add(m, "dial", 1.3, new THREE.Color(1, 0.05, 0.02));
  });

  // ---- light the lamps throw on the bike itself
  const spot = new THREE.SpotLight(0xffffff, 0, 5, 0.62, 0.7, 2);
  const aim = new THREE.Object3D();
  const tail = new THREE.PointLight(RED, 0, 1.4, 2);
  tail.position.copy(tailAt).add(new THREE.Vector3(0.092, -0.015, 0));
  scene.add(tail);

  // ---- ground, beam and halos
  const uniforms = {
    uNight: { value: 0 },
    uHead: { value: 0 },
    uHigh: { value: 0 },
    uTail: { value: 0 },
    uBlink: { value: 0 },
    uColor: { value: color },
  };
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 10),
    new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: "varying vec2 vAt; void main(){ vec4 w=modelMatrix*vec4(position,1.); vAt=w.xz; gl_Position=projectionMatrix*viewMatrix*w; }",
      fragmentShader: GROUND,
    }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.5485;
  ground.renderOrder = -2;
  ground.visible = false;
  scene.add(ground);

  const beamShape = new THREE.CylinderGeometry(0.4, 0.078, 1, 48, 24, true).translate(0, 0.5, 0).rotateZ(Math.PI / 2); // from the glass, forwards along -x
  const beam = new THREE.Mesh(
    beamShape,
    new THREE.ShaderMaterial({
      uniforms: { uColor: { value: color }, uStrength: { value: 0 } },
      ...GLOW,
      side: THREE.DoubleSide,
      vertexShader:
        "varying float vT; varying vec3 vN,vV; void main(){ vT=-position.x; vec4 v=modelViewMatrix*vec4(position,1.); vN=normalMatrix*normal; vV=-v.xyz; gl_Position=projectionMatrix*v; }",
      fragmentShader: BEAM,
    }),
  );
  beam.renderOrder = 3;

  const haloMap = haloTexture();
  const halo = (at: THREE.Vector3, size: number, tint: THREE.Color) => {
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: haloMap, ...GLOW, color: tint, toneMapped: false, opacity: 0 }),
    );
    sprite.position.copy(at);
    sprite.scale.setScalar(size);
    sprite.renderOrder = 4;
    return sprite;
  };
  const headHalo = halo(new THREE.Vector3(), 0.95, color);
  const tailHalo = halo(tailAt.clone().add(new THREE.Vector3(0.02, 0, 0)), 0.5, RED);
  const blinkHalos = lamps.indicators.map((p) => halo(new THREE.Vector3(...p), 0.3, AMBER));
  scene.add(tailHalo, ...blinkHalos);

  // The lamp's light is carried by the lamp, so it follows it around.
  const inLamp = (o: THREE.Object3D, x: number, y = 0) => {
    lampGroup.worldToLocal(o.position.copy(lampAt).add(new THREE.Vector3(x, y, 0)));
    lampGroup.add(o);
  };
  inLamp(spot, -0.075);
  inLamp(aim, -1.4, -0.45);
  inLamp(beam, -0.06);
  inLamp(headHalo, -0.085);
  spot.target = aim;

  const now = { night: 0, lit: 0, high: 0, brake: 0, blink: 0 };
  let clock = 0;
  const lampWorld = new THREE.Vector3();
  const toCamera = new THREE.Vector3();

  /** Prepares the lit look in the background, so the first press of the switch does not stutter. */
  const warmUp = async (camera: THREE.Camera) => {
    const ready = renderer.compileAsync(scene, camera);
    spot.visible = tail.visible = false;
    await ready;
  };

  return {
    warmUp,
    set(next: Partial<LightState>) {
      if (next.lit && !state.lit) clock = 0; // the first flash comes at once
      Object.assign(state, next);
      const { color: tint } = LAMPS[state.lamp];
      color.copy(tint);
      for (const g of glows) if (g.kind === "head") g.material.emissive.copy(tint);
      spot.color.copy(tint);
    },
    /** Call once a frame. */
    update(dt: number, camera: THREE.Camera) {
      clock += dt;
      const ease = (from: number, to: number, speed: number) => (still || Math.abs(to - from) < 0.002 ? to : from + (to - from) * (1 - Math.exp(-dt * speed)));
      const filament = state.lamp === "halogen" ? 9 : 30; // a hot wire takes a moment, an LED does not
      now.night = ease(now.night, state.night ? 1 : 0, 5);
      now.lit = ease(now.lit, state.lit ? 1 : 0, filament);
      now.high = ease(now.high, state.high ? 1 : 0, filament);
      now.brake = ease(now.brake, state.lit && state.brake ? 1 : 0, 34);
      const flash = still || clock % 0.72 < 0.38;
      now.blink = ease(now.blink, state.lit && state.indicators && flash ? 1 : 0, 26);

      const { night, lit, high, brake, blink } = now;
      const exposure = DAY_EXPOSURE * Math.pow(NIGHT_EXPOSURE / DAY_EXPOSURE, night);
      renderer.toneMappingExposure = exposure;
      const power = LAMPS[state.lamp].power * (0.72 + 0.28 * high);
      const on = { head: lit * power, tail: lit * (1 + 0.55 * brake), brake, dial: lit, blink };
      for (const g of glows) g.material.emissiveIntensity = (g.level * on[g.kind]) / exposure;
      lower.value = 0.07 + 0.93 * high;
      lampGroup.getWorldPosition(lampWorld);
      lampY.value = lampWorld.y;

      const dark = 0.06 + 0.94 * night; // by day the sun drowns the light they throw
      const showing = lampGroup.visible ? 1 : 0;
      spot.intensity = (1.5 * lit * power * dark) / exposure;
      tail.intensity = (0.05 * lit * (1 + 1.2 * brake) * dark) / exposure;
      // Every light costs time on every surface, so they are only there while they shine.
      spot.visible = tail.visible = lit > 0.004;
      ground.visible = night > 0.004;
      uniforms.uNight.value = night;
      uniforms.uHead.value = lit * power * showing;
      uniforms.uHigh.value = high;
      guideOn.value = lit;
      brakeOn.value = brake;
      guideHot.value = 0.6 + 0.4 * brake;
      uniforms.uTail.value = lit * (1 + brake);
      uniforms.uBlink.value = blink;
      beam.visible = lit * night > 0.004;
      beam.material.uniforms.uStrength.value = 0.24 * lit * night * power;
      beam.scale.set(1.5 + 1.7 * high, 1, 1.25 - 0.25 * high);
      beam.rotation.z = 0.16 * (1 - high) + 0.02;

      // A lamp only dazzles when it points at you.
      toCamera.copy(camera.position).sub(lampWorld).normalize();
      const facing = Math.pow(Math.max(0, -toCamera.x), 2.2);
      headHalo.material.opacity = lit * power * (state.lamp === "led" ? 1 : 0.42) * facing * (0.25 + 0.65 * night) * (0.7 + 0.3 * high);
      toCamera.copy(camera.position).sub(tailHalo.position).normalize();
      tailHalo.material.opacity = lit * Math.max(0, toCamera.x) * (0.12 + 0.5 * night) * (1 + 0.6 * brake);
      for (const h of blinkHalos) h.material.opacity = blink * (0.16 + 0.5 * night);
      for (const o of [headHalo, tailHalo]) o.visible = o.material.opacity > 0.003;
      for (const o of blinkHalos) o.visible = blink > 0.01;
    },
    dispose() {
      haloMap.dispose();
      for (const s of [headHalo, tailHalo, ...blinkHalos]) s.material.dispose();
    },
  };
}

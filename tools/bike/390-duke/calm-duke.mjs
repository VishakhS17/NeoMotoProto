// Matt parts do not need mirror-grade surface directions: store theirs in 8 bits, so only glossy parts cost 16.
import { NodeIO } from "@gltf-transform/core"; import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
const GLOSSY = /^(livery_|frame_|paint_trim|guard_paint|wheel_paint|chrome|panel_|mirror|led_reflector|case_|carbon_|guard_crash|anodised|drl_strip|dial_)/; const [, , src, out] = process.argv;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS), d = await io.read(src); let kept = 0, small = 0; const done = new Set(), gloss = new Set();
const prims = d.getRoot().listMeshes().flatMap((m) => m.listPrimitives());
for (const p of prims) if (GLOSSY.test(p.getMaterial()?.getName() ?? "")) gloss.add(p.getAttribute("NORMAL"));
for (const p of prims) { const n = p.getAttribute("NORMAL"); if (!n || done.has(n)) continue; done.add(n); if (gloss.has(n)) { kept += n.getCount(); continue; } small += n.getCount(); n.setArray(Int8Array.from(n.getArray(), (v) => Math.round(v * 127))).setNormalized(true); }
await io.write(out, d); console.log("16-bit directions", kept, "8-bit", small);

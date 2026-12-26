// preview.mjs <meshy.glb> <place.json> <out.glb> <triangles>: a light version of the raw Meshy model, placed in the GT 650's model space.
// Run it from a folder that has gltf-transform, such as reference/3d/gt650-build/gt.
import { readFileSync } from "node:fs";
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { flatten, prune, simplify, weld } from "@gltf-transform/functions";
import { MeshoptSimplifier } from "meshoptimizer";
const [, , src, place, out, want] = process.argv;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS), d = await io.read(src), root = d.getRoot(), { scale, x, y } = JSON.parse(readFileSync(place, "utf8"));
await MeshoptSimplifier.ready;
const count = () => root.listMeshes().flatMap((m) => m.listPrimitives()).reduce((n, p) => n + p.getIndices().getCount() / 3, 0);
await d.transform(weld()); const before = count();
await d.transform(simplify({ simplifier: MeshoptSimplifier, ratio: +want / before, error: 0.004, lockBorder: false }), flatten(), prune());
for (const n of root.listNodes()) if (n.getMesh()) { const t = n.getTranslation(), s = n.getScale(); n.setName("duke").setScale(s.map((v) => v * scale)).setTranslation([t[0] * scale + x, t[1] * scale + y, t[2] * scale]); }
root.listMaterials().forEach((m) => m.setName("duke_scan"));
await io.write(out, d); console.log(before, "->", count(), "triangles;", root.listTextures().map((t) => t.getSize()?.join("x")).join(" "));

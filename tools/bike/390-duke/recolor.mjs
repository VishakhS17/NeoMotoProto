// recolor.mjs file.glb colours.json : set material colours in place
import { NodeIO } from "@gltf-transform/core"; import { ALL_EXTENSIONS } from "@gltf-transform/extensions"; import { readFileSync } from "node:fs";
const [, , f, j] = process.argv, C = JSON.parse(readFileSync(j)), io = new NodeIO().registerExtensions(ALL_EXTENSIONS), d = await io.read(f); let n = 0;
for (const m of d.getRoot().listMaterials()) { const c = C[m.getName()]; if (!c) continue; n++; m.setBaseColorFactor([...c[0].map((x) => (x / 255) ** 2.2), 1]); if (c[1] !== null) m.setMetallicFactor(c[1]).setRoughnessFactor(c[2]); }
await io.write(f, d); console.log("recoloured", n);

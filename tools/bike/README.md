# Bike model pipeline (Blender 5.3 + Python + gltf-transform)

Turns `reference/3d/bike-original.glb` (Meshy, 3.9M faces, one fused mesh) into
`public/models/gt650-parts.glb` (separate, swappable parts). Run scripts from the work folder
`reference/3d/work` (not in Git); scripts pass data to each other as files there.

| Step | Script | What it does |
|---|---|---|
| 1 | `dump.py` (Blender), `cc.py`, `slab.py` | Export raw geometry and textures; components; wheel centres |
| 2 | `cut.py`, `pipe.py`, `seg.py` | Find wheels, headlight and exhaust; label every face |
| 3 | `find.py`, `tex.py` | Clean the textures, draw the dial faces |
| 4 | `body.py`, `body2.py` (Blender) | Base scene; body and tyres at full detail |
| 5 | `simplify.mjs` (Node) | Seam-aware face reduction to `lo_*.glb` |
| 6 | `build.py` (Blender) | Model hubs, spokes, discs, chain, exhaust, headlight, dials; export `bike-parts.glb` |
| 7 | `gltf-transform webp`, then `meshopt` | Compress for the web |

For new parts only steps 6 and 7 are needed; their inputs are kept in the work folder.
`close.py` renders close-ups for checking.

Model space (glTF): 1 unit = 1.03 m (from the 1,398 mm wheelbase), bike faces -x, up is +y.
Nodes: `headlight_led` (built by `led.py`, run from `build.py`), `body`, `wheel_front`, `wheel_rear`, `headlight`, `header_left/right`, `silencer_left/right`,
`chain`, `dial_speedo`, `dial_tacho`.

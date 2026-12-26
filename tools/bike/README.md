# Bike model pipeline (Blender 5.3 + Python + gltf-transform)

Turns `reference/3d/bike-original.glb` (Meshy, 3.9M faces, one fused mesh) into
`public/models/gt650-parts.glb` (separate, swappable parts). Run scripts from the work folder
`reference/3d/gt650-build` (not in Git, holds every input a rebuild needs; run `npm ci` in its `gt` folder once, and make a Python
environment `py3d` there from `python-packages.txt`). `reference/3d/work` is an older copy. For another bike, start at `NEW-BIKE.md`.

| Step | Script | What it does |
|---|---|---|
| 1 | `dump.py` (Blender), `cc.py`, `slab.py` | Export raw geometry and textures; components; wheel centres |
| 2 | `cut.py`, `pipe.py`, `seg.py` | Find wheels, headlight and exhaust; label every face |
| 3 | `find.py`, `tex.py` | Clean the textures, draw the dial faces |
| 4 | `body.py`, `body2.py` (Blender) | Base scene; body and tyres at full detail |
| 5 | `simplify.mjs` (Node) | Seam-aware face reduction to `lo_*.glb` |
| 6 | `build.py` (Blender) | Model hubs, spokes, discs, chain, exhaust, headlight, dials; export `bike-parts.glb` |
| 7 | `gltf-transform webp`, then `meshopt` | Compress for the web |

The realism pass (from the owner's reference photos) replaced or extended some steps:

- `seg2.py` after step 2: removes wrong parts (right front caliper, shocks, melted fins, tyres) and
  splits the painted bodywork into its own mesh. `body2.py -- body|paint`, then `simplify.mjs`.
- `posbake.py`: position and normal of every texel; `tex2.py` recolours each part by its place on the
  bike (replaces `tex.py`, except its dial faces). `logo2.py`: tank lettering and stripes.
- `build.py` also runs `wheels2.py` (tyres, rims, discs), `parts2.py` (cooling fins, shocks, oil
  cooler, decals, baked shading) and `led.py`.
- `pack.sh <repo>` replaces step 7: packs the shading (`finish.mjs`), compresses, writes the shadow.

The proportions pass measured the model against a factory side photo:

- `align.py` / `zoomgrid.py`: scale a photo to the model by its two wheel hubs, with a grid in model units.
- `seg3.py` (reads the labels from `seg2.py`, kept as `v3bak/lab.npy`): drops the Meshy fork, lamps,
  clocks, bars, mirrors, mudguard, cooler and tail. Then `body2.py -- body` and `simplify.mjs` again.
- `build.py` lifts the bodywork 17 mm and runs `front.py` (whole front end), `rear.py` (tail light,
  plate, indicators, engine covers) and `bake.py`. `lens.py` draws the lens and plate textures.
- `front.py` runs `cockpit.py` (clocks, clock bracket, top yoke, ignition). `dials.py` draws the clock
  faces, ignition ring and yoke badge; it replaces the dial faces from `tex.py`.
- `DRAFT=1` skips the baked shading for a quick look.

The seat and colour pass:

- `art.py <out folder>`: straightens the round badge and the 120th crest out of the owner's photos, and draws
  the outlined lettering, the 120 side-panel graphic, the brass emblem and the leather grain.
- `seat.py` (run by `build.py` after the baked shading): splits the single seat (`seat_stock`) and its painted
  hump (`cowl`) from the body, builds the bench (`seat_bench`) from the factory side view, and adds the patches
  that carry the tank badge (`mark_*`), `emblem_*`, `crest`, `panel120_*` and `guard_tag`.
- `rect.py` / `meas.py`: scale the factory photos to the model by the wheel hubs and read stripe edges.
- Paint schemes are drawn by a shader in `components/configurator/bikes/continental-gt-650/colours.ts`; names, badges and mudguard
  finishes are in `colour-options.ts` beside it. A new colour needs an entry in each, no Blender work.

The gloss pass (mirror finishes show every ripple of the scan):

- `fair.py` (plain Python, once): fits one smooth, symmetrical, crease-keeping surface to the scanned tank and seat
  hump. Reads `raw/g_paint.npz`, `g_paint_nose.npz` and `g_cowl.npz` (vertices `v`, triangles `t`), writes `fair.npz`.
- `fairuse.py` (run by `build.py`): replaces the tank with an even mesh on that surface, with exact normals and a
  modelled bottom seam, and moves the hump onto its surface.
- `calm.mjs` (run by `pack.sh`): glossy parts keep 16-bit normals, matt parts drop to 8. Do not pack with
  `meshopt --level high`: it forces 8 bits everywhere and puts saw-teeth in the reflections.
- The room the paint and chrome reflect is `glossEnvironment` in `components/configurator/scene.ts`.

The engine pass (the scan's engine, intake, pegs and heel plates were one melted lump):

- `cut_engine()` in `build.py` removes them from the scan by place and by texture colour (silver goes, black frame stays).
- `engine.py` (run by `parts2.py`) models them again as `cylinder`, `engine`, `intake`, `front_frame` and
  `controls_foot`. The polished covers are still in `rear.py`.
- `eg.py` puts the model and the owner's side photos on one measuring grid; every position was read from it.

The handlebar pass:

- `cameras.py <folder>` works out the real cameras of four factory studio photos from points marked on them, using the
  bike's symmetry, and gives the 3D position of the bars, levers and mirrors. It writes `cams.npz` to the folder.
- `photo_view.py` renders the model through those same cameras, so model and photo can be compared like for like.
- `bars.py` (run by `front.py`) models the risers, grips, switches, levers, reservoir and mirrors from those positions.

The headlights:

- `photo_lamp.py` flattens a photo of the lamp to a square front view with a grid, to read off positions.
- `led.py` (run by `build.py`) models both lamps from those positions: the shared housing, the LED unit and the halogen.
- `lamp_test.py <folder>` renders only the lamps from the photo angles, in seconds, without building the bike.
- The clear glass would count as solid when shading is baked, so `bake.py` shades the lamp interiors by depth.

The part-by-part pass:

- `PARTS.md` is the ranked list of parts, with what is off against the photos and what each part weighs.
- `part_sheet.py` puts every part beside its photo; `cost.mjs <file.glb>` counts triangles and size per part.
- `tread.py` draws the front and rear tyre patterns (`tread_*`, `treadr_*`) in millimetres. Run it before `build.py`.
  Keep grooves at least 3 mm inside the edge of the pattern, or they smear down the sidewall.
- `wheels2.py` holds the wheels and disc; the front caliper is in `front.py`, placed by its angle around the hub.

- `photo_render.py` renders the model through the solved photo cameras; `photo_grid.py` then lays photo and model side by
  side on any flat plane with a grid in model units, so positions are read straight off the photo.
- `swing.py` (run at the end of `engine.py`): swingarm, rear caliper, chain guard, footrest hangers. `build.py` cuts the
  scanned body away behind the frame tube.
- `shock.py` (run from `parts2.py`): rear shocks and oil cooler. `seat1.py` (run from `seat.py`): the single seat, whose outline
  is ray-cast from the scan. Run `tail_tex.py` once first: it draws the tail lens and the cooler grille.
- `alloy.py` (run from `build.py`): the cast wheel centres. Each wheel is three nodes: `wheel_front` (tyre, disc) plus
  `wheel_front_spoked` or `wheel_front_alloy`, and the same at the rear. The page picks one with `setWheels`;
  `alloy: true` in `colour-options.ts` marks the colours that start on the alloy.
- `frame.py` (run from `parts2.py`): frame tubes, side panels, engine plates, tail sheet and inner mudguard. The scan is now used only
  for the outline of the single seat, so its textures are no longer in the file. The node is still called `body`.
- `extras.py` (last step): bar-end mirrors, flyscreen, crash guard and sump guard, one node each. The stock
  mirrors are their own node, `mirrors_stock`, so they can be swapped.
- The crash guard is one mesh. The page recolours its `guard_crash` material for black, satin chrome and chrome (`CRASH_FINISHES` in `scene.ts`).
  The sump guard works the same way (`guard_sump`, `SUMP_FINISHES`); `sump_black_detail` and `sump_black_logo` show only on the black one.
- `logo.py <logo.png>`: traces the round winged-R logo into `logo.json` (headlight badge) and prints the number plate. Run it after `lens.py` and before `dials.py`.
- Lights and night are done on the page, in `components/configurator/lights.ts`, by material name: `led_reflector`, `led_mirror_dark`,
  `led_chip`, `led_phosphor`, `led_frosted`, `lamp_reflector`, `lamp_bulb`, `lens_red`, `lens_amber`, `dial_*`, `needle`, `plate`. Keep these names.
- `touring.py`: rider cloth, pressed-in logo and side tag for the touring seat (node `seat_bench`). Run it after `logo.py`.
- `flyart.py`: brushed steel and the engraved name for the flyscreen plate. Run it once before `build.py`.
- `badge.py`: draws the side-panel badge. Run it once before `build.py`.
- `photo_crop.py <folder> view:x0,y0,x1,y1 ...`: renders only small crops through the photo cameras, in seconds instead of minutes.
- Engine covers are in `rear.py`: `pillow` shapes them, `shoulder` gives a flat face with rounded edges, `carve` cuts the
  bolt scoops.

For new parts only steps 6 and 7 are needed; their inputs are kept in the work folder.
`close.py` renders close-ups for checking.

Model space (glTF): 1 unit = 1.03 m (from the 1,398 mm wheelbase), bike faces -x, up is +y.
Nodes: `headlight_led` (built by `led.py`, run from `build.py`), `body`, `wheel_front`, `wheel_rear`, `headlight`, `header_left/right`, `silencer_left/right`,
`paint`, `cylinder`, `shock_left/right`, `oil_cooler`, `fuel_cap`, `logo_*`, `badge_*`,
`chain`, `dial_speedo`, `dial_tacho`.

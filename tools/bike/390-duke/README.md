# How the 390 Duke is built

Work folder: `reference/3d/duke390-build` (private, not in git). These are copies of its scripts. Run in this order:

The finished bike holds nothing of the scan. Steps 1 to 3 only prepare it as a measuring reference.

1. `seg.py` sorts the scan's 3.9 million triangles into parts by colour and place.
2. `borders.py` blurs the ragged borders and slices the surface exactly along them. This is what makes the paint edges sharp.
3. `clean.py` smooths the panels and removes sticking-out points. `slim-duke.mjs` thins each part to its own budget.
4. `art.py` draws the paint pictures, `kit.py` the graphics kits, `swatch.py <public/models/duke390-art>` adds plain paint and writes them.
5. `pack.sh` runs `export.py`, bakes shading, exports and squeezes the file. It loads, in this order:
   `base`, `helpers`, `facet` (tools for flat panels with hard folds; `solver.py` is its helper process), `wheels`, `under`, `tank`
   (tank and shrouds), `front` with `lamp` (headlight), `seat` (seats, side panels, tail), `chassis` (frame, swingarm, pegs, silencer),
   `cockpit` (bars, controls, yokes, mirrors, indicators, plate carrier), `engine` (runs `lc4c`, `engine_left`, `engine_plumb`, `pipe` with the tools in `ekit`), `internals` (runs `heel`, the brake cylinder area, and `nose`, the parts behind the radiator) (radiator, airbox, brakes; removes the
   scan), `finish` (fuel cap, paint coordinates, seat grain from `grain.py`), `acc` (KTM PowerParts).
6. `pics.py` with `PART=0` and `PART=1` renders the menu pictures, `pics_web.py` converts them.

`close.py` is a ten-second close-up render of the headlight, for checking without a full export. `tt.py` previews any set of files in 40 seconds:
`MOD=wheels.py,...,acc.py VW=fr,R EE=1`. `gridall.py` with `orthc.py` puts a measuring grid on straight-on views. `web.mjs` takes
pictures of the real page.

Lessons: fit flat things flat and ignore outliers, a curved fit bent the daytime strip like a dish. Lay stickers by measuring the
surface under them. A check that every option changes the picture found stickers buried inside the rim.

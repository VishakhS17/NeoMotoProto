# How the 390 Duke is built

Work folder: `reference/3d/duke390-build` (private, not in git). These are copies of its scripts. Run in this order:

1. `seg.py` sorts the scan's 3.9 million triangles into parts by colour and place.
2. `borders.py` blurs the ragged borders and slices the surface exactly along them. This is what makes the paint edges sharp.
3. `clean.py` smooths the panels and removes sticking-out points. `slim-duke.mjs` thins each part to its own budget.
4. `art.py` draws the paint pictures, `kit.py` the graphics kits, `swatch.py <public/models/duke390-art>` adds plain paint and writes them.
5. `pack.sh` runs `export.py` (loads `base`, `helpers`, `wheels`, `under`, `front`, `acc`; bakes shading; exports) and squeezes the file.
6. `pics.py` with `PART=0` and `PART=1` renders the menu pictures, `pics_web.py` converts them.

`close.py` is a ten-second close-up render of the headlight, for checking without a full export. `t3.py` renders test views.

Lessons: fit flat things flat and ignore outliers, a curved fit bent the daytime strip like a dish. Lay stickers by measuring the
surface under them. A check that every option changes the picture found stickers buried inside the rim.

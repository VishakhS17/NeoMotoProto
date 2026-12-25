# Flattens a photo of a headlight to a square front view with a grid, so positions can be read in glass-radius units.
# python photo_lamp.py photo out.png cx cy ux uy vx vy
#   cx cy = centre of the glass, ux uy = from there to the glass edge along the crossbar (right), vx vy = straight up the lamp
import sys, numpy as np
from PIL import Image, ImageDraw
src, out = sys.argv[1:3]; c, U, V = np.array(sys.argv[3:9], float).reshape(3, 2); Z, R = 960, 440
a, b = U / R, -V / R; o = c - a * Z / 2 - b * Z / 2
im = Image.open(src).convert("RGB").transform((Z, Z), Image.AFFINE, (a[0], b[0], o[0], a[1], b[1], o[1]), Image.BICUBIC); d = ImageDraw.Draw(im)
for q in range(-10, 11):
    p = Z / 2 + q * R / 10; col = (255, 0, 0) if q % 5 == 0 else (255, 220, 0); d.line([(p, 0), (p, Z)], fill=col); d.line([(0, p), (Z, p)], fill=col)
d.ellipse((Z / 2 - R, Z / 2 - R, Z / 2 + R, Z / 2 + R), outline=(0, 255, 255)); im.save(out)

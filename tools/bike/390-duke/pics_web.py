# pics_web.py: menu pictures to webp, colours on the card's own background
import glob,os
from PIL import Image
for f in sorted(glob.glob("pic/*.png")):
    m=Image.open(f).convert("RGBA"); n=os.path.basename(f)[:-4]; o=f"../../../public/configurator/390-duke/{n}.webp"
    if n.startswith("colour"): q=Image.new("RGBA",m.size,(246,246,244,255)); q.alpha_composite(m); q.convert("RGB").save(o,quality=86)
    else: m.save(o,quality=86)

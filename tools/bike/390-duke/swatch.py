# swatch.py: a patch of plain body colour in an unused corner of each paint picture (both halves), for rims that face away from the side; then writes the web copies
from PIL import Image; import sys
C={"orange":(255,100,4),"blue":(0,84,104),"atlantic-blue":(26,34,86),"liquid-carbon":(24,24,27),"slate-grey":(92,94,98),"kit-factory":(255,100,4),"kit-style":(24,24,27)}
for n,c in C.items():
    m=Image.open(f"tex/livery-{n}.png").convert("RGB"); w,h=m.size
    for top in(h//2,h): m.paste(c,(0,top-int(h*.032),int(w*.026),top))
    m.save(f"tex/livery-{n}.png"); m.save(f"{sys.argv[1]}/{n}.webp",quality=88,method=5)
m.save("tex/check.png")

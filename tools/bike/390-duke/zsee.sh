# zsee.sh [new]: six close-ups of the seat joints and the lamp -> zz.png
BL="/c/Program Files/Blender Foundation/Blender 5.3/blender.exe"
if [ "$1" = new ]; then rm -f stage3.blend; "$BL" -b -P full.py > full.log 2>&1; grep -q "INFO full" full.log || { grep -A14 Traceback full.log; exit 1; }; fi
for p in 0 1 2; do ONLY=z1,z2,z3,z4,z5,z6 PART=$p "$BL" -b -P slook.py 2>&1 | grep Trace & done; wait
C:/Users/visha/AppData/Local/Temp/claude/s/410059895368/scratchpad/py3d/Scripts/python.exe -c "
from PIL import Image
W=Image.new('RGB',(2100,1260))
for i in range(6): W.paste(Image.open(f'o/g_z{i+1}.png').convert('RGB').resize((700,630)),(i%3*700,i//3*630))
W.save('zz.png')"

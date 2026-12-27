# wsee.sh [new]: the cover's front corner -> wc.png
BL="/c/Program Files/Blender Foundation/Blender 5.3/blender.exe"
if [ "$1" = new ]; then rm -f stage3.blend; "$BL" -b -P full.py > full.log 2>&1; grep -q "INFO full" full.log || { grep -A14 Traceback full.log; exit 1; }; fi
for p in 0 1; do PART=$p "$BL" -b -P wlook.py 2>&1 | grep "Trace" & done; wait
C:/Users/visha/AppData/Local/Temp/claude/s/410059895368/scratchpad/py3d/Scripts/python.exe -c "
from PIL import Image
W=Image.new('RGB',(2000,900))
for i in(1,2): W.paste(Image.open(f'o/g_w{i}.png').convert('RGB'),((i-1)*1000,0))
W.save('wc.png')"

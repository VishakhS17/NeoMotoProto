# usee.sh [new]: the user's screenshot angles -> vs.png; "new" rebuilds first
BL="/c/Program Files/Blender Foundation/Blender 5.3/blender.exe"; rm -f o/g_v?.png vs.png
if [ "$1" = new ]; then rm -f stage3.blend; "$BL" -b -P full.py > full.log 2>&1; grep -q "INFO full" full.log || { grep -A14 Traceback full.log; exit 1; }; grep "INFO tank edge\|INFO subd\|INFO face" full.log; fi
for p in 0 1 2; do PART=$p "$BL" -b -P vlook.py > vl$p.log 2>&1 & done; wait; grep -h -A6 Traceback vl?.log
C:/Users/visha/AppData/Local/Temp/claude/s/410059895368/scratchpad/py3d/Scripts/python.exe -c "
from PIL import Image
W=Image.new('RGB',(2100,1260))
for i in range(6): W.paste(Image.open(f'o/g_v{i+1}.png').convert('RGB').resize((700,630)),(i%3*700,i//3*630))
W.save('vs.png')"

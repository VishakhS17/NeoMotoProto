# ssee.sh [new]: seat and tail from nine angles -> ss.png. new rebuilds the preview first
BL="/c/Program Files/Blender Foundation/Blender 5.3/blender.exe"
if [ "$1" = new ]; then rm -f stage3.blend; "$BL" -b -P full.py > full.log 2>&1; grep -q "INFO full" full.log || { grep -A14 Traceback full.log; exit 1; }; fi
for p in 0 1 2; do PART=$p "$BL" -b -P slook.py 2>&1 | grep "Trace\|Error" & done; wait
C:/Users/visha/AppData/Local/Temp/claude/s/410059895368/scratchpad/py3d/Scripts/python.exe -c "
from PIL import Image
W=Image.new('RGB',(2400,2160))
for i in range(9): W.paste(Image.open(f'o/g_s{i+1}.png').convert('RGB').resize((800,720)),(i%3*800,i//3*720))
W.save('ss.png')"

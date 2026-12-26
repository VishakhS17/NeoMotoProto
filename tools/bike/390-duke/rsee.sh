# rsee.sh [new]: close-ups of the panel edge and lid -> rim.png; "new" rebuilds first
BL="/c/Program Files/Blender Foundation/Blender 5.3/blender.exe"; rm -f o/g_r*.png rim.png
if [ "$1" = new ]; then rm -f stage3.blend; "$BL" -b -P full.py > full.log 2>&1; grep -q "INFO full" full.log || { grep -A14 Traceback full.log; exit 1; }; grep "INFO subd\|eased\|panel edge" full.log; fi
for p in 0 1; do PART=$p "$BL" -b -P rim.py > rl$p.log 2>&1 & done; wait; grep -h -A6 Traceback rl?.log
C:/Users/visha/AppData/Local/Temp/claude/s/410059895368/scratchpad/py3d/Scripts/python.exe -c "
from PIL import Image
W=Image.new('RGB',(2000,1800))
for i in range(4): W.paste(Image.open(f'o/g_r{i+1}.png').convert('RGB'),(i%2*1000,i//2*900))
W.save('rim.png')"

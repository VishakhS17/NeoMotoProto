# esee.sh [new|eq] a,b,..: engine views -> ee.png. new rebuilds the whole preview first, eq only the engine
BL="/c/Program Files/Blender Foundation/Blender 5.3/blender.exe"; F=${F:-stage3.blend}
if [ "$1" = new ]; then shift; rm -f stage3.blend; "$BL" -b -P full.py > full.log 2>&1; grep -q "INFO full" full.log || { grep -A14 Traceback full.log; exit 1; }; fi
if [ "$1" = eq ]; then shift; F=engine.blend; "$BL" -b -P eq.py > eq.log 2>&1; grep "INFO eq" eq.log || { grep -A14 Traceback eq.log; exit 1; }; fi
O=${1:-e1,e2,e3,e4,e5,e6}
for p in 0 1 2; do FILE=$F ONLY=$O PART=$p "$BL" -b -P elook.py 2>&1 | grep -A8 "Traceback" & done; wait
C:/Users/visha/AppData/Local/Temp/claude/s/410059895368/scratchpad/py3d/Scripts/python.exe -c "
from PIL import Image
import sys
N=sys.argv[1].split(','); k=min(3,len(N)); s={1:(1300,1200),2:(1100,1015),3:(850,785)}[k]; W=Image.new('RGB',(s[0]*k,s[1]*(-(-len(N)//k))))
for i,n in enumerate(N): W.paste(Image.open(f'o/g_{n}.png').convert('RGB').resize(s,Image.LANCZOS),(i%k*s[0],i//k*s[1]))
W.save('ee.png')" $O

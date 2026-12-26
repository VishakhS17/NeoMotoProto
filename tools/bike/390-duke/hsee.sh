# hsee.sh: rebuild without the bake and put the headlight beside the photos
PY=C:/Users/visha/AppData/Local/Temp/claude/s/410059895368/scratchpad/py3d/Scripts/python.exe; BL="/c/Program Files/Blender Foundation/Blender 5.3/blender.exe"; rm -f stage3.blend hsc.png hb.png hc.png o/g_h*.png
"$BL" -b -P full.py > full.log 2>&1; grep -q "INFO full" full.log || { grep -A12 Traceback full.log; exit 1; }
for p in 0 1; do PART=$p "$BL" -b -P hlook.py > see$p.log 2>&1 & PART=$p "$BL" -b -P hside.py > ses$p.log 2>&1 & done; wait; $PY hscmp.py; $PY hover.py; $PY hbig.py; grep -h "Traceback" see0.log see1.log; $PY -I hcmp.py "C:/Users/visha/Downloads/Reference/Duke 390 Gen 3"

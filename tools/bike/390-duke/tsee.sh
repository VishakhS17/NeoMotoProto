# tsee.sh: rebuild without the bake and photograph the tank -> tb.png
PY=C:/Users/visha/AppData/Local/Temp/claude/s/410059895368/scratchpad/py3d/Scripts/python.exe; BL="/c/Program Files/Blender Foundation/Blender 5.3/blender.exe"; rm -f stage3.blend tb.png o/g_t*.png
"$BL" -b -P full.py > full.log 2>&1; grep -q "INFO full" full.log || { grep -A14 Traceback full.log; exit 1; }; grep "INFO subd" full.log
for p in 0 1; do PART=$p "$BL" -b -P tlook.py > tl$p.log 2>&1 & done; wait; grep -h -A4 Traceback tl?.log; $PY tbig.py

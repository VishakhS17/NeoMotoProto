# low.sh: rebuild gap + rear pieces on the saved bike, then look with holes lit. SETS="low near" SHEET="a1 a2"
PY=C:/Users/visha/AppData/Local/Temp/claude/s/410059895368/scratchpad/py3d/Scripts/python.exe; BL="/c/Program Files/Blender Foundation/Blender 5.3/blender.exe"; rm -f o/g_*.png g3.png stage3.blend v.png
GM=gap.py,rear.py,fill.py SAVEAS=stage3.blend VW=g4 "$BL" -b -P quick_gap.py > qgap.log 2>&1; grep -E "Error|Traceback|line [0-9]" qgap.log && exit 1; [ -f stage3.blend ] || exit 1
for S in ${SETS:-low}; do for p in 0 1; do FILE=stage3.blend SET=$S PART=$p "$BL" -b -P gaps.py 2>&1 | grep -E "Error|Traceback" & done; done; wait; $PY sheet.py g3.png 2 ${SHEET:-a1 a2 a3 a4 a5 a6 a7 a8}

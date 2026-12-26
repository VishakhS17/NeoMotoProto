# see.sh: rebuild without the bake, then: ruler comparison, holes lit up, plain close-ups
PY=C:/Users/visha/AppData/Local/Temp/claude/s/410059895368/scratchpad/py3d/Scripts/python.exe; BL="/c/Program Files/Blender Foundation/Blender 5.3/blender.exe"; rm -f stage3.blend cmp.png g3.png g4.png o/g_[abz]*.png o/m_*.png
"$BL" -b -P full.py > full.log 2>&1; grep -q "INFO full" full.log || { grep -A9 Traceback full.log; exit 1; }
(for p in 0 1; do PART=$p FILE=stage3.blend "$BL" -b -P mine.py; done) > see.log 2>&1 & (for p in 0 1; do PART=$p FILE=stage3.blend SET=right "$BL" -b -P gaps.py; done) > see2.log 2>&1 & (for p in 0 1; do PART=$p FILE=stage3.blend "$BL" -b -P look.py; done) > see3.log 2>&1 & wait
grep -hE "Traceback|Error" see*.log; $PY rulcmp.py; $PY sheet.py g3.png 2 b1 b2 b3 b4 b5 b6; $PY sheet.py g4.png 2 z1 z2 z3 z4

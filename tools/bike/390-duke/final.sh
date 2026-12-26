# final.sh: bake, photograph the real page round the head, and redo the menu pictures
PY=C:/Users/visha/AppData/Local/Temp/claude/s/410059895368/scratchpad/py3d/Scripts/python.exe; BL="/c/Program Files/Blender Foundation/Blender 5.3/blender.exe"
bash pack.sh || exit 1; ls -l ../../../public/models/duke390-parts.glb; rm -f o/s_k*.png o/s_L*.png v.png
(timeout 90 node headspin.mjs k 60,0 0,-60 -130,0 330,0) & (timeout 90 node lampcheck.mjs) & wait
$PY two.py s_k0 s_k1 s_k2 s_k3 s_Lday s_Ldaylit s_Llow s_Lhigh
for p in 0 1; do PART=$p "$BL" -b duke.blend -P pics.py 2>&1 | grep Traceback & done; wait; $PY pics_web.py | tail -1

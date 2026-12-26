# tfinal.sh: bake, then photograph the tank on the real page -> v.png
PY=C:/Users/visha/AppData/Local/Temp/claude/s/410059895368/scratchpad/py3d/Scripts/python.exe; BL="/c/Program Files/Blender Foundation/Blender 5.3/blender.exe"
bash pack.sh || exit 1; ls -l ../../../public/models/duke390-parts.glb; rm -f o/s_u*.png v.png
for p in 0 1; do PART=$p "$BL" -b duke.blend -P pics.py 2>&1 | grep Traceback & done; wait; $PY pics_web.py | tail -1
rm -f o/s_k*.png; timeout 110 node tshot.mjs; $PY two.py $(cd o; ls s_k*.png | sed 's/.png//')

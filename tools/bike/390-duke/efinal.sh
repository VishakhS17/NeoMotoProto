# efinal.sh: bake, then menu pictures and page photos of the engine with accessories and in every colour
PY=C:/Users/visha/AppData/Local/Temp/claude/s/410059895368/scratchpad/py3d/Scripts/python.exe; BL="/c/Program Files/Blender Foundation/Blender 5.3/blender.exe"
bash pack.sh || exit 1; ls -l duke-web.glb; rm -f o/s_u*.png o/s_n*.png
for p in 0 1; do PART=$p "$BL" -b duke.blend -P pics.py 2>&1 | grep Traceback & done; node engshot.mjs acc; wait; $PY pics_web.py | tail -1; node engshot.mjs col; echo ALLDONE

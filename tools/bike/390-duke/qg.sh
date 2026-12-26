rm -f v.png o/t_*.png
for g in "$@"; do VW=$g "/c/Program Files/Blender Foundation/Blender 5.3/blender.exe" -b -P quick_gap.py 2>&1 | grep -E "Error|error|Traceback|line [0-9]+|INFO seam" | head -40 & done; wait

# usage: prev.sh views [more views ...]  each group of views renders in its own process; Q=1 leaves the engine out
M=wheels.py,under.py,tank.py,front.py,seat.py,chassis.py,cockpit.py; [ -n "$Q" ] && M=wheels.py,under.py,tank.py,front.py,cockpit.py; [ -z "$Q" ] && M=$M,engine.py,internals.py,gap.py,finish.py
for g in "$@"; do EE=1 ONLYNEW=0 MOD=$M VW=$g "/c/Program Files/Blender Foundation/Blender 5.3/blender.exe" -b -P tt.py 2>&1 | grep -E "Error|error|Traceback|line [0-9]+|INFO glass" | head -12 & done; wait

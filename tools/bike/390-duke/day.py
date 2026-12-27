# day.py: hunt for daylight. Background is pure magenta and lit from nowhere, so any hole round the tank joints shows as magenta. PART=0|1|2 -> o/g_y*.png
import os
src=open("hlook.py").read().split("for i,(n,az")[0]; exec(src)
r.resolution_x,r.resolution_y=1000,900; sc.cycles.samples=16
nt.links.remove(b.inputs[0].links[0]); b.inputs[0].default_value=(1,0,1,1); b.inputs[1].default_value=.8
for i,(n,az,el,T,D,L) in enumerate([("y1",155,48,(.0,.02,.29),1.1,85),("y2",-155,48,(.0,-.02,.29),1.1,85),("y3",172,34,(.03,.03,.28),.8,85),("y4",-160,30,(.04,-.05,.27),.7,85),("y5",160,30,(.04,.05,.27),.7,85),("y6",180,60,(-.08,0,.32),1.2,80)]):
    if i%3!=int(os.environ.get("PART","0")): continue
    T=V(T); a,e=math.radians(az),math.radians(el); q=V((-math.cos(a)*math.cos(e),-math.sin(a)*math.cos(e),math.sin(e))); co.location=T+q*D; co.rotation_euler=q.to_track_quat("Z","Y").to_euler(); c.lens=L; lo.rotation_euler=(co.matrix_basis.to_quaternion()@V((.4,.9,1))).to_track_quat("Z","Y").to_euler(); r.filepath=os.path.abspath(f"o/g_{n}.png"); bpy.ops.render.render(write_still=True)

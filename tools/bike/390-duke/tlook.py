# tlook.py: the tank from the angles of the reference photos. PART=0|1
import os
src=open("hlook.py").read().split("for i,(n,az")[0]; exec(src)
r.resolution_x,r.resolution_y=1000,900
# az 180 = seen from the rider's side
for i,(n,az,el,T,D,L) in enumerate([("t1",180,46,(-.17,0,.40),1.0,70),("t2",125,38,(-.20,.17,.30),1.0,85),("t3",-128,34,(.05,-.05,.26),1.0,85),("t4",90,8,(-.08,0,.28),3.0,150),("t5",-140,28,(-.10,0,.30),1.8,85),("t6",146,40,(.02,0,.27),1.5,110)]):
    if i%2!=int(os.environ.get("PART","0")): continue
    T=V(T); a,e=math.radians(az),math.radians(el); q=V((-math.cos(a)*math.cos(e),-math.sin(a)*math.cos(e),math.sin(e))); co.location=T+q*D; co.rotation_euler=q.to_track_quat("Z","Y").to_euler(); c.lens=L; lo.rotation_euler=(co.matrix_basis.to_quaternion()@V((.4,.9,1))).to_track_quat("Z","Y").to_euler(); r.filepath=os.path.abspath(f"o/g_{n}.png"); bpy.ops.render.render(write_still=True)

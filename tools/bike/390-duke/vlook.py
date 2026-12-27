# ulook.py: the tank from the user's own screenshot angles, from stage3.blend. PART=0|1|2
import os
src=open("hlook.py").read().split("for i,(n,az")[0]; exec(src)
r.resolution_x,r.resolution_y=1000,900
for i,(n,az,el,T,D,L) in enumerate([("v1",-150,48,(-.18,.03,.41),.62,85),("v2",-80,14,(-.22,.16,.34),.7,85),("v3",155,40,(-.19,0,.40),.8,85),("v4",-35,30,(-.22,.08,.36),1.0,85),("v5",-150,18,(-.05,.05,.30),1.2,85),("v6",180,75,(-.14,0,.38),1.3,80)]):
    if i%3!=int(os.environ.get("PART","0")): continue
    T=V(T); a,e=math.radians(az),math.radians(el); q=V((-math.cos(a)*math.cos(e),-math.sin(a)*math.cos(e),math.sin(e))); co.location=T+q*D; co.rotation_euler=q.to_track_quat("Z","Y").to_euler(); c.lens=L; lo.rotation_euler=(co.matrix_basis.to_quaternion()@V((.4,.9,1))).to_track_quat("Z","Y").to_euler(); r.filepath=os.path.abspath(f"o/g_{n}.png"); bpy.ops.render.render(write_still=True)

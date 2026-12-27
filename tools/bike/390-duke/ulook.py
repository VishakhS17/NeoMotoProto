# ulook.py: the tank from the user's own screenshot angles, from stage3.blend. PART=0|1|2
import os
src=open("hlook.py").read().split("for i,(n,az")[0]; exec(src)
r.resolution_x,r.resolution_y=1000,900
for i,(n,az,el,T,D,L) in enumerate([("u1",180,28,(-.08,0,.27),1.5,80),("u2",62,12,(-.12,-.10,.33),1.2,85),("u3",-68,16,(-.27,.15,.26),1.2,80),("u4",-145,10,(-.18,.17,.26),1.0,85),("u5",-160,62,(-.19,0,.38),1.2,80),("u6",-90,6,(-.15,.1,.25),3,130)]):
    if i%3!=int(os.environ.get("PART","0")): continue
    T=V(T); a,e=math.radians(az),math.radians(el); q=V((-math.cos(a)*math.cos(e),-math.sin(a)*math.cos(e),math.sin(e))); co.location=T+q*D; co.rotation_euler=q.to_track_quat("Z","Y").to_euler(); c.lens=L; lo.rotation_euler=(co.matrix_basis.to_quaternion()@V((.4,.9,1))).to_track_quat("Z","Y").to_euler(); r.filepath=os.path.abspath(f"o/g_{n}.png"); bpy.ops.render.render(write_still=True)

# slook.py: seat and tail from the angles of the user's screenshots and photos. PART=0|1|2 -> o/g_s*.png
import os
src=open("hlook.py").read().split("for i,(n,az")[0]; exec(src)
r.resolution_x,r.resolution_y=1000,900; sc.view_settings.exposure=-.7
J=[("s1",92,14,(.36,.0,.20),2.2,110),("s2",140,38,(.36,.05,.22),1.5,85),("s3",-105,14,(.36,-.05,.20),1.9,110),("s4",-162,14,(.55,0,.27),1.5,85),("s5",180,6,(.72,0,.28),1.6,110),("s6",135,30,(.50,0,.26),2.0,85),("s7",-150,24,(.45,0,.26),1.7,85),("s8",172,-4,(.74,.0,.31),.7,85),("s9",180,75,(.42,0,.3),1.9,85),("z1",92,4,(.80,0,.22),.85,85),("z2",150,22,(.84,0,.22),.75,85),("z3",168,42,(.80,0,.29),.70,85),("z4",178,12,(.78,0,.29),.62,85),("z5",92,8,(.26,-.1,.20),.95,85),("z6",-60,28,(.27,.1,.20),.95,85)]
if os.environ.get("ONLY"): J=[j for j in J if j[0] in os.environ["ONLY"].split(",")]
for i,(n,az,el,T,D,L) in enumerate(J):
    if i%3!=int(os.environ.get("PART","0")): continue
    T=V(T); a,e=math.radians(az),math.radians(el); q=V((-math.cos(a)*math.cos(e),-math.sin(a)*math.cos(e),math.sin(e))); co.location=T+q*D; co.rotation_euler=q.to_track_quat("Z","Y").to_euler(); c.lens=L; lo.rotation_euler=(co.matrix_basis.to_quaternion()@V((.4,.9,1))).to_track_quat("Z","Y").to_euler(); r.filepath=os.path.abspath(f"o/g_{n}.png"); bpy.ops.render.render(write_still=True)

# slook.py: seat and tail from the angles of the user's screenshots and photos. PART=0|1|2 -> o/g_s*.png
import os
src=open("hlook.py").read().split("for i,(n,az")[0]; exec(src)
r.resolution_x,r.resolution_y=1000,900; sc.view_settings.exposure=-.7
J=[("s1",92,14,(.36,.0,.20),2.2,110),("s2",140,38,(.36,.05,.22),1.5,85),("s3",-105,14,(.36,-.05,.20),1.9,110),("s4",-162,14,(.55,0,.27),1.5,85),("s5",180,6,(.72,0,.28),1.6,110),("s6",135,30,(.50,0,.26),2.0,85),("s7",-150,24,(.45,0,.26),1.7,85),("s8",172,-4,(.74,.0,.31),.7,85),("s9",180,75,(.42,0,.3),1.9,85),("z1",165,40,(.775,0,.368),.16,85),("z2",168,8,(.02,.17,.12),.6,85),("z3",150,20,(.71,.06,.33),.25,85),("z4",170,12,(.74,0,.33),.36,85),("z5",120,14,(.73,-.04,.32),.36,85),("z6",-100,30,(.72,.0,.34),.42,85)]
if os.environ.get("ONLY"): J=[j for j in J if j[0] in os.environ["ONLY"].split(",")]
for i,(n,az,el,T,D,L) in enumerate(J):
    if i%3!=int(os.environ.get("PART","0")): continue
    T=V(T); a,e=math.radians(az),math.radians(el); q=V((-math.cos(a)*math.cos(e),-math.sin(a)*math.cos(e),math.sin(e))); co.location=T+q*D; co.rotation_euler=q.to_track_quat("Z","Y").to_euler(); c.lens=L; lo.rotation_euler=(co.matrix_basis.to_quaternion()@V((.4,.9,1))).to_track_quat("Z","Y").to_euler(); r.filepath=os.path.abspath(f"o/g_{n}.png"); bpy.ops.render.render(write_still=True)

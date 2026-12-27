# sday.py: daylight hunt round the seat, tray and tail against magenta, plus close-ups. PART=0|1|2 -> o/g_d*.png
import os
src=open("hlook.py").read().split("for i,(n,az")[0]; exec(src)
r.resolution_x,r.resolution_y=1000,900; sc.cycles.samples=20; sc.view_settings.exposure=-.3
nt.links.remove(b.inputs[0].links[0]); b.inputs[0].default_value=(1,.25,1,1); b.inputs[1].default_value=.8
for i,(n,az,el,T,D,L) in enumerate([("d1",150,42,(.44,.10,.27),.7,85),("d2",165,50,(.12,.10,.16),.7,85),("d3",160,30,(.74,.0,.37),.7,85),("d4",-165,58,(.15,-.10,.17),.8,85),("d5",178,10,(.66,.0,.28),1.0,85),("d6",-140,35,(.44,-.10,.27),.8,85),("d7",60,55,(.42,.10,.27),.8,85),("d8",90,3,(.45,.1,.24),1.3,85),("d9",150,-12,(.55,.0,.22),1.1,85)]):
    if i%3!=int(os.environ.get("PART","0")): continue
    T=V(T); a,e=math.radians(az),math.radians(el); q=V((-math.cos(a)*math.cos(e),-math.sin(a)*math.cos(e),math.sin(e))); co.location=T+q*D; co.rotation_euler=q.to_track_quat("Z","Y").to_euler(); c.lens=L; lo.rotation_euler=(co.matrix_basis.to_quaternion()@V((.4,.9,1))).to_track_quat("Z","Y").to_euler(); r.filepath=os.path.abspath(f"o/g_{n}.png"); bpy.ops.render.render(write_still=True)

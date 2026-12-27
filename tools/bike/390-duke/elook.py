# elook.py: the engine from the angles of the user's photos. PART=0|1|2 -> o/g_e*.png, o/g_f*.png (close-ups)
import os
src=open("hlook.py").read().split("for i,(n,az")[0]; exec(src)
r.resolution_x,r.resolution_y=int(os.environ.get("W","950")),int(int(os.environ.get("W","950"))*.923); sc.cycles.samples=16; sc.view_settings.exposure=float(os.environ.get("EXP","-.4"))
J=[("e1",-90,0,(-.07,0,-.10),2.6,170),("e2",90,0,(-.07,0,-.10),2.6,170),("e3",-60,8,(-.07,0,-.10),2.2,140),("e4",-125,10,(-.05,0,-.12),2.2,140),("e5",60,8,(-.07,0,-.10),2.2,140),("e6",125,10,(-.05,0,-.12),2.2,140),
("f1",-90,4,(-.03,.13,-.18),1.5,190),("f2",-72,14,(-.16,.10,-.05),1.3,170),("f3",-70,-12,(-.14,.08,-.25),1.4,170),("f4",90,4,(-.03,-.13,-.18),1.5,180),("f5",75,14,(-.15,-.10,-.06),1.3,170),("k1",90,2,(-.20,-.10,.08),1.4,170),("k2",70,14,(-.20,-.08,.08),1.4,170),("k3",115,16,(-.20,-.08,.08),1.4,170),("k4",-90,2,(-.20,.10,.08),1.4,170),("k5",-65,14,(-.20,.08,.08),1.4,170),("k6",105,30,(-.20,-.08,.08),1.4,170),("m1",90,0,(.07,-.10,-.10),1.4,170),("m4",90,2,(-.05,-.10,.03),1.4,170),("m2",75,8,(.07,-.10,-.10),1.4,170),("m3",105,8,(.07,-.10,-.10),1.4,170),("g1",-90,2,(.20,.10,-.10),1.4,170),("g2",-62,14,(.20,.08,-.10),1.4,170),("g3",-122,16,(.20,.08,-.10),1.4,170),("g4",90,2,(.20,-.10,-.10),1.4,170),("g5",120,16,(.20,-.08,-.10),1.4,170),("g6",-100,45,(.22,.06,-.10),1.4,170),("f6",0,-4,(-.25,0,-.14),1.8,130)]
if os.environ.get("ONLY"): J=[j for j in J if j[0] in os.environ["ONLY"].split(",")]
for i,(n,az,el,T,D,L) in enumerate(J):
    if i%3!=int(os.environ.get("PART","0")): continue
    T=V(T); a,e=math.radians(az),math.radians(el); q=V((-math.cos(a)*math.cos(e),-math.sin(a)*math.cos(e),math.sin(e))); co.location=T+q*D; co.rotation_euler=q.to_track_quat("Z","Y").to_euler(); c.lens=L; lo.rotation_euler=(co.matrix_basis.to_quaternion()@V((.4,.9,1))).to_track_quat("Z","Y").to_euler(); r.filepath=os.path.abspath(f"o/g_{n}.png"); bpy.ops.render.render(write_still=True)

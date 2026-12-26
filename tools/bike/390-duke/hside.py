# hside.py: the head side-on in real materials, on the window of hr.png. PART=0 right, 1 left
src=open("hlook.py").read().split("for i,(n,az")[0]; exec(src)
import os
s=1 if os.environ.get("PART","0")=="0" else -1; r.resolution_x,r.resolution_y=958,820; lo.data.angle=1.2; lo.data.energy=3; D=6.0; w=.42; cx,cz=-.51,.28; c.sensor_width=36; c.lens=36*D/w
co.location=(0,s*D,.05); co.rotation_euler=(math.pi/2,0,math.pi if s>0 else 0); c.shift_x=((0-cx) if s>0 else cx)/w; c.shift_y=(cz-.05)/w
lo.rotation_euler=(co.matrix_basis.to_quaternion()@V((.4,.9,1))).to_track_quat("Z","Y").to_euler(); r.filepath=os.path.abspath(f"o/hs_{'r' if s>0 else 'l'}.png"); bpy.ops.render.render(write_still=True)

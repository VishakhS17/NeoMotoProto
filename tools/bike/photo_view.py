import bpy,sys,numpy as np
from mathutils import Matrix
A=sys.argv[sys.argv.index("--")+1:]; N,pre=A[:2]; views=A[2].split(",")
exec(open("close.py").read().split("for n in names:")[0].replace('sys.argv[sys.argv.index("--")+1:]','["bike2.blend","x","x"]'))
pre=A[1]
for h in("seat_bench","headlight","mark","panel120","crest","emblem","guard_tag"):
    for o in bpy.data.objects:
        if o.name.startswith(h) and not o.name.startswith("headlight_led"): o.hide_render=True
c=np.load(N+"/cams.npz"); from mathutils import Quaternion,Vector
sc.cycles.samples=10; sc.render.resolution_x=1920; sc.render.resolution_y=1080; sc.render.resolution_percentage=200; sc.render.use_border=True; sc.render.use_crop_to_border=True
BX={"28":(540,170,980,385),"33":(780,165,1310,350),"43":(745,175,1310,370),"08":(1030,150,1400,400)}
for v in views:
    q=c[v]; w=Vector(q[:3]); R=np.array(Matrix.Rotation(w.length,3,w.normalized())); C=-R.T@q[3:6]
    M=np.eye(4); M[:3,0]=R[0]; M[:3,1]=-R[1]; M[:3,2]=-R[2]; M[:3,3]=C; co.matrix_world=Matrix(M.tolist()); cam.type='PERSP'; cam.sensor_width=36; cam.lens=float(np.exp(q[6]))*36/1920; cam.clip_end=100
    x0,y0,x1,y1=BX[v]; r=sc.render; r.border_min_x=x0/1920; r.border_max_x=x1/1920; r.border_min_y=1-y1/1080; r.border_max_y=1-y0/1080; r.filepath=f"{N}/{pre}{v}.png"; bpy.ops.render.render(write_still=True)

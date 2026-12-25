import bpy,sys,numpy as np
A=sys.argv[sys.argv.index("--")+1:]; N=A[0]
src=open("D:/Vishakh/Projects/15. Neomoto/tools/bike/photo_render.py").read(); src=src[:src.index("c=np.load(")].replace('A=sys.argv[sys.argv.index("--")+1:]; N,pre=A[:2]; views=A[2].split(",")',''); src=src.replace("pre=A[1]","")
from mathutils import Matrix; exec(src); c=np.load(N+"/cams.npz"); from mathutils import Quaternion,Vector
for o in bpy.data.objects:
    if o.type=="MESH":
        n=o.name
        if n.startswith(("dial","ignition","badge","logo","yoke_badge","clamp_badge")): o.hide_render=False
        if n.startswith(("wheel_front_alloy","wheel_rear_alloy","mark","panel120","crest","emblem","guard_tag","seat_bench")) or n=="headlight": o.hide_render=True
sc.cycles.samples=20; r=sc.render; r.resolution_x=1920; r.resolution_y=1080; r.resolution_percentage=300; r.use_border=True; r.use_crop_to_border=True; r.image_settings.file_format='PNG'
for k,i in enumerate(A[1:]):
    v,b=i.split(":"); x0,y0,x1,y1=map(float,b.split(",")); q=c[v]; w=Vector(q[:3]); R=np.array(Matrix.Rotation(w.length,3,w.normalized())); C=-R.T@q[3:6]
    m=np.eye(4); m[:3,0]=R[0]; m[:3,1]=-R[1]; m[:3,2]=-R[2]; m[:3,3]=C; co.matrix_world=Matrix(m.tolist()); cam.type='PERSP'; cam.sensor_width=36; cam.lens=float(np.exp(q[6]))*36/1920; cam.clip_end=100
    r.border_min_x=x0/1920; r.border_max_x=x1/1920; r.border_min_y=1-y1/1080; r.border_max_y=1-y0/1080; r.filepath=f"{N}/k{k}.png"; bpy.ops.render.render(write_still=True)

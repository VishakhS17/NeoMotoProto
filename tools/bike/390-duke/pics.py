# pics.py: menu pictures. PART=0|1 splits the work. Opens duke.blend.
import bpy,math,os
from mathutils import Vector,Matrix
import numpy as np
sc=bpy.context.scene; col=sc.collection; pi=math.pi
src=open("base.py").read(); exec(src[src.index("LV=json.load") if 0 else src.index("SCH={"):src.index("\ndef liveryuv")] if 0 else "SCH="+src[src.index("SCH={")+4:].split("\n")[0])
exec(open("shots.py").read()); shots("zz_",{}) ; os.makedirs("pic",exist_ok=True); r=sc.render; cam=sc.camera.data; co=sc.camera; sc.cycles.samples=48
M=[o for o in bpy.data.objects if o.type=="MESH"]
def shoot(name,show,d,px,lens=85,pad=1.10,box=None):
    for o in M: o.hide_render=o.name not in show
    P=np.array(box) if box and not isinstance(box[0],str) else np.concatenate([np.array([v.co[:] for v in bpy.data.objects[n].data.vertices]) for n in (box or show)]); c=Vector((P.min(0)+P.max(0))/2); d=Vector(d).normalized(); q=d.to_track_quat('Z','Y'); R=np.array(q.to_matrix()); r.resolution_x,r.resolution_y=px; cam.sensor_width=36; cam.lens=lens; hx=18/lens; hy=hx*px[1]/px[0]
    L=(P-np.array(c))@R; dist=max((abs(L[:,0])/hx+L[:,2]).max(),(abs(L[:,1])/hy+L[:,2]).max())*pad; mid=[0,0]
    for _ in range(6): u=L[:,0]/(dist-L[:,2]); v=L[:,1]/(dist-L[:,2]); sh=np.array([(u.max()+u.min())/2,(v.max()+v.min())/2])*dist; L[:,:2]-=sh; mid=[mid[0]+sh[0],mid[1]+sh[1]]; dist=max((abs(L[:,0])/hx+L[:,2]).max(),(abs(L[:,1])/hy+L[:,2]).max())*pad
    pos=c+Vector(R[:,0])*mid[0]+Vector(R[:,1])*mid[1]+d*dist; co.matrix_world=Matrix.LocRotScale(pos,q,None); r.filepath=os.path.abspath(f"pic/{name}.png"); bpy.ops.render.render(write_still=True)
def tint(m,c): next(n for n in bpy.data.materials[m].node_tree.nodes if n.type=="BSDF_PRINCIPLED").inputs["Base Color"].default_value=(*[(x/255)**2.2 for x in c],1)
def livery(n):
    im=bpy.data.images.load(os.path.abspath(f"tex/livery-{n}.png"))
    for k in("livery_gloss","livery_satin","livery_matte"): next(q for q in bpy.data.materials[k].node_tree.nodes if q.type=="TEX_IMAGE").image=im
    for k,c in zip(("paint_trim","frame_paint","guard_paint","wheel_paint"),SCH["orange" if n.startswith("kit") else n]): tint(k,c)
STOCK=[o.name for o in M if not(o.name.startswith("acc_") or o.name in("crash_guard","flyscreen","mirrors_bar_end"))]
RF,LF,RR,RT,LS=(-1,1.1,.45),(-1,-1.1,.45),(1,1.0,.55),(-.12,1,.10),(-.1,-1,.10); half=os.environ.get("PART","0")
A={"crash-bars-orange":(["crash_guard"],RF),"clutch-cover":(["acc_clutch_cover"],(-.35,1,.25)),"ignition-cover":(["acc_ignition_cover"],(-.35,-1,.25)),"radiator-grille":(["acc_radiator_grille"],(-1,.45,.25)),"bungs-front":(["acc_bungs_front"],(-.7,1,.4)),"bungs-rear":(["acc_bungs_rear"],(.7,1,.4)),"bungs-swingarm":(["acc_bungs_swingarm"],(.7,1,.5)),"akrapovic":(["acc_akrapovic"],(.35,1,.12)),"exhaust-cover":(["acc_exhaust_cover"],(.35,1,.12)),"pillion-cover":(["acc_pillion_cover"],(.8,1,.8)),"ergo-seat":(["acc_ergo_seat"],(.8,1,.9)),"grab-handles":(["acc_grab_handles"],(.8,1,.9)),"carrier":(["acc_rack"],(.8,1,.8)),"top-case":(["acc_rack","acc_top_case"],(1,.8,.45)),"seat-bag":(["acc_seat_bag"],(1,.8,.5)),"tank-bag":(["acc_tank_bag"],(.8,1,.6)),"flyscreen":(["flyscreen"],(-1,.35,.45)),"bar-end-mirrors":(["mirrors_bar_end"],(1,.25,.12)),"bar-ends":(["acc_bar_ends"],(-.4,1,.3)),"rim-stickers":(["acc_rim_stickers_front"],(-.25,1,.12)),"wave-disc":(["acc_wave_disc"],(-.35,1,.15))}
livery("orange")
# pairs that sit a bike's width apart are shown as the near one
def near(n):
    o=bpy.data.objects[n]; q=o.copy(); q.data=o.data.copy(); q.name=n+"_near"; col.objects.link(q); import bmesh; bm=bmesh.new(); bm.from_mesh(q.data); bmesh.ops.delete(bm,geom=[f for f in bm.faces if f.calc_center_median().y<0],context='FACES'); bmesh.ops.delete(bm,geom=[v for v in bm.verts if not v.link_faces],context='VERTS'); bm.to_mesh(q.data); bm.free(); M.append(q); return q.name
for k in("bungs-front","bungs-rear","bungs-swingarm","bar-ends","bar-end-mirrors","rim-stickers"): A[k]=([near(A[k][0][0])],A[k][1])
jobs=list(A.items())
if half=="0":
    for k,(s,d) in jobs[:13]: shoot("accessory-"+k,s,d,(416,416))
    tint("guard_crash",(22,22,24)); shoot("accessory-crash-bars-black",["crash_guard"],RF,(416,416))
else:
    for k,(s,d) in jobs[13:]: shoot("accessory-"+k,s,d,(416,416))
    shoot("accessory-orange-caps",STOCK+["acc_orange_caps"],(-.12,1,.06),(416,416),box=[(-.20,.14,-.30),(0,.14,-.30),(-.20,.14,.05),(0,.14,.05)])
    for n in("kit-factory","kit-style"): livery(n); shoot("accessory-"+n,STOCK,(-.55,1,.22),(416,416),box=["headlight","seat_pillion","silencer_cover"])
    for n in("orange","blue","atlantic-blue","liquid-carbon","slate-grey"): livery(n); shoot("colour-"+n,STOCK,(-.62,1,.20),(528,352),pad=1.04)
print("INFO pics done")

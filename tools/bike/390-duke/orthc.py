# orth.py: straight-on views of the finished bike with creases visible, for measuring. env V="name,axis,u0,u1,v0,v1;..." axis R=right side, L=left, F=front, T=top, B=rear; HIDE=node prefixes to hide
import bpy,os,math,sys
from mathutils import Vector as V,Matrix as M
sc=bpy.context.scene; r=sc.render; r.engine="BLENDER_WORKBENCH"; sh=sc.display.shading; sh.light="MATCAP"; sh.color_type="SINGLE"; sh.single_color=(.8,.8,.8); sh.show_cavity=True; sh.cavity_type="BOTH"; sh.curvature_ridge_factor=2; sh.curvature_valley_factor=2; r.film_transparent=False; sc.view_settings.view_transform="Standard"
hide=tuple(os.environ.get("HIDE","acc_,crash_guard,flyscreen,mirrors_bar_end").split(","))
for o in bpy.data.objects:
    if o.type=="MESH": o.hide_render=o.name.startswith(hide)
if os.environ.get("COL"): sh.color_type="MATERIAL"; sh.light="STUDIO"
sh.color_type="OBJECT"
c=bpy.data.cameras.new("o"); co=bpy.data.objects.new("o",c); sc.collection.objects.link(co); sc.camera=co; c.type="ORTHO"; c.clip_start=float(os.environ.get("CLIP",".001")); c.clip_end=20
for s in os.environ["V"].split(";"):
    n,a,u0,u1,v0,v1=s.split(","); u0,u1,v0,v1=map(float,(u0,u1,v0,v1)); cu,cv=(u0+u1)/2,(v0+v1)/2; w,h=u1-u0,v1-v0
    X,Y,P={"R":((-1,0,0),(0,0,1),(cu,3,cv)),"L":((1,0,0),(0,0,1),(cu,-3,cv)),"F":((0,-1,0),(0,0,1),(-3,cu,cv)),"B":((0,1,0),(0,0,1),(3,cu,cv)),"T":((1,0,0),(0,1,0),(cu,cv,3))}[a]
    X,Y=V(X),V(Y); Z=X.cross(Y); m=M((X,Y,Z)).transposed().to_4x4(); m.translation=V(P); co.matrix_world=m; k=1500/max(w,h); r.resolution_x,r.resolution_y=int(w*k),int(h*k); c.ortho_scale=max(w,h); r.filepath=os.path.abspath(f"o/{n}.png"); bpy.ops.render.render(write_still=True)

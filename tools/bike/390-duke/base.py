# base.py: Blender scene helpers, materials, and the cleaned scan parts
import bpy,bmesh,math,sys,os,json,numpy as np
from mathutils import Vector,Matrix
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; col=sc.collection; pi=math.pi; V3=lambda *a:Vector(a if len(a)==3 else a[0])
def mat(name,rgb,metal,rough,**k):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value=(*[(c/255)**2.2 for c in rgb],1); b.inputs['Metallic'].default_value=metal; b.inputs['Roughness'].default_value=rough
    for a,v in k.items(): b.inputs[{'coat':'Coat Weight','coatr':'Coat Roughness','alpha':'Alpha'}[a]].default_value=v
    if 'alpha' in k: m.surface_render_method='BLENDED'
    return m
def obj(name,V,F,m,sharp=35):
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in V],[],[tuple(f) for f in F]); me.validate(); me.materials.append(m); o=bpy.data.objects.new(name,me); col.objects.link(o); me.polygons.foreach_set("use_smooth",[True]*len(me.polygons)); me.set_sharp_from_angle(angle=math.radians(sharp)); return o
M_=dict(paint=mat("livery_gloss",(255,104,8),0,.34,coat=.9,coatr=.06),stripe=mat("paint_trim",(255,104,8),0,.36,coat=.6,coatr=.10),frame=mat("frame_paint",(255,92,10),0,.36,coat=.6,coatr=.10),trim=mat("trim_black",(24,24,26),0,.46),seat=mat("seat_cover",(22,22,23),0,.72),alu=mat("case_alu",(186,188,192),.45,.44),dark=mat("case_dark",(52,53,57),.5,.45),gold=mat("fork_gold",(214,150,52),.9,.32),lens=mat("drl_lens",(236,238,240),0,.16),red=mat("lens_red",(190,14,16),0,.18),panel=mat("livery_satin",(24,24,26),0,.44),guard=mat("guard_paint",(24,24,26),0,.50),lampglass=mat("led_lens",(150,160,170),0,.03,alpha=.10),blink=mat("lens_amber_clear",(214,212,206),0,.10),tail=mat("lens_red_clear",(150,146,148),.1,.10),glass=mat("mirror",(226,229,233),1,.02),rubber=mat("rubber",(26,26,27),0,.74))
SHARP=dict(paint=24,stripe=30,frame=32,trim=34,seat=40,alu=32,dark=32,panel=30,guard=28)
for k in json.load(open("raw/meta.json")):
    v=np.fromfile(f"raw/{k}.v",np.float32).reshape(-1,3); f=np.fromfile(f"raw/{k}.o",np.uint32).reshape(-1,3); u,i=np.unique(f,return_inverse=True); len(f) and obj("scan_"+k,v[u].tolist(),i.reshape(-1,3).tolist(),M_[k],SHARP.get(k,35))

LV=json.load(open("tex/livery.json")); LIV=os.environ.get("LIVERY","orange"); SCH={"orange":((255,104,6),(255,92,10),(24,24,26),(255,88,8)),"blue":((255,104,6),(255,92,10),(112,119,136),(255,88,8)),"atlantic-blue":((34,34,36),(30,30,32),(92,94,99),(26,26,28)),"liquid-carbon":((34,34,36),(30,30,32),(120,122,127),(26,26,28)),"kit-factory":((255,104,6),(255,92,10),(24,24,26),(255,88,8)),"kit-style":((34,34,36),(255,92,10),(24,24,26),(24,24,26)),"slate-grey":((34,34,36),(30,30,32),(66,67,71),(26,26,28))}
def liveryuv(o):
    me=o.data; u=me.uv_layers.new(name="UVMap") if not me.uv_layers else me.uv_layers[0]; n=len(me.vertices); v=np.empty(n*3,np.float32); me.vertices.foreach_get("co",v); v=v.reshape(-1,3); m=len(me.loops); li=np.empty(m,np.int32); me.loops.foreach_get("vertex_index",li); fc=np.empty(len(me.polygons)*3,np.float32); me.polygons.foreach_get("center",fc); ls=np.empty(len(me.polygons),np.int32); me.polygons.foreach_get("loop_total",ls); right=np.repeat(fc.reshape(-1,3)[:,1]>0,ls); p=v[li]; t=(p[:,2]-LV["Z0"])/(LV["Z1"]-LV["Z0"]); uv=np.stack([(p[:,0]-LV["X0"])/(LV["X1"]-LV["X0"]),np.where(right,.5+.5*t,.5*t)],1); fn=np.empty(len(me.polygons)*3,np.float32); me.polygons.foreach_get("normal",fn); fn=fn.reshape(-1,3); fc_=fc.reshape(-1,3); rim=(fn[:,1]*np.sign(fc_[:,1])<.22)&(np.abs(fc_[:,1])>.115)&(fc_[:,0]<-.10)&(o.name in("scan_paint","shroud")); rl=np.repeat(rim,ls); s0=np.array([.012,.030]); uv[rl]=np.stack([np.full(int(rl.sum()),s0[0]),np.where(right[rl],.5+.5*s0[1],.5*s0[1])],1); u.data.foreach_set("uv",uv.astype(np.float32).ravel())
for k in("paint","panel"):
    liveryuv(bpy.data.objects["scan_"+k]); m=M_[k]; nt=m.node_tree; q=nt.nodes.new("ShaderNodeTexImage"); q.image=bpy.data.images.load(os.path.abspath(f"tex/livery-{LIV}.png")); nt.links.new(q.outputs[0],next(n for n in nt.nodes if n.type=="BSDF_PRINCIPLED").inputs["Base Color"])
def tint(m,c): next(n for n in m.node_tree.nodes if n.type=="BSDF_PRINCIPLED").inputs["Base Color"].default_value=(*[(x/255)**2.2 for x in c],1)
for k,c in zip(("stripe","frame","guard"),SCH[LIV]): tint(M_[k],c)

def sweep(names,test):      # drop stray scan crumbs
    for k in names:
        o=bpy.data.objects.get("scan_"+k)
        if not o: continue
        bm=bmesh.new(); bm.from_mesh(o.data); g=[f for f in bm.faces if test(f.calc_center_median())]; print("INFO swept",k,len(g)); bmesh.ops.delete(bm,geom=g,context="FACES"); bm.to_mesh(o.data); bm.free()
sweep(("alu","dark"),lambda c:abs(c.x+.345)<.055 and abs(abs(c.y)-.165)<.045 and c.z>.486)
sweep(("alu","dark","frame","stripe","gold","paint"),lambda c:-.60<c.x<-.40 and .068<abs(c.y)<.135 and .285<c.z<.355)

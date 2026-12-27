# export.py: the whole bike with baked soft shading, as one file of named nodes. Paint pictures stay outside: the page swaps them per colour.
import time; T0=time.time()
for f in("base.py","helpers.py","facet.py","wheels.py","under.py","tank.py","front.py","seat.py","chassis.py","cockpit.py","engine.py","internals.py","gap.py","rear.py","finish.py","fill.py","acc.py"): exec(open(f).read(),dict(globals()) if f in("gap.py","rear.py","fill.py") else globals())
stock=[o for o in bpy.data.objects if o.type=="MESH" and not(o.name.startswith("acc_") or o.name in("crash_guard","flyscreen","mirrors_bar_end"))]; acc=[o for o in bpy.data.objects if o.type=="MESH" and o not in stock]
# one node per job: everything that never changes becomes "body"
KEEP=("headlight","seat_pillion","mirrors_stock","silencer_cover","disc_front","wheel_front","wheel_front_rim","wheel_rear","wheel_rear_rim","exhaust_pipe","chain"); body=[o for o in stock if o.name not in KEEP]; print("INFO body from",[o.name for o in body])
for o in bpy.data.objects:
    if o.type=="MESH": bpy.context.view_layer.objects.active=o; o.select_set(True); bpy.ops.object.transform_apply(location=True,rotation=True,scale=True); o.select_set(False)
for o in body:
    if o.data.uv_layers: o.data.uv_layers[0].name="UVMap"
B_=join("body",body); stock=[B_]+[bpy.data.objects[k] for k in KEEP]
for o in stock+acc:
    bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm,geom=[v for v in bm.verts if not v.link_faces],context='VERTS'); bmesh.ops.dissolve_degenerate(bm,edges=bm.edges,dist=1e-7); bmesh.ops.triangulate(bm,faces=[f for f in bm.faces if len(f.verts)>4]); bm.to_mesh(o.data); bm.free()
    for a in[a for a in o.data.attributes if a.name=="k"]: o.data.attributes.remove(a)
    c=o.data.color_attributes.new(name="shade",type='FLOAT_COLOR',domain='POINT'); o.data.color_attributes.active_color=c; c.data.foreach_set("color",np.ones(len(o.data.vertices)*4,np.float32))
w=bpy.data.worlds.new("w"); sc.world=w; w.light_settings.distance=.22; r=sc.render; r.engine="CYCLES"; sc.cycles.samples=48; r.bake.target='VERTEX_COLORS'
try: p=bpy.context.preferences.addons["cycles"].preferences; p.compute_device_type="OPTIX"; p.get_devices(); [setattr(d,"use",True) for d in p.devices]; sc.cycles.device="GPU"
except Exception: pass
SWAP={"mirrors_bar_end":["mirrors_stock"],"acc_akrapovic":["silencer_cover"],"acc_pillion_cover":["seat_pillion"],"acc_ergo_seat":["seat_pillion"],"acc_wave_disc":["disc_front"]}
clear=[m for m in bpy.data.materials if m.name in("led_lens",)]
def bake(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o; bpy.ops.object.bake(type='AO'); n=len(o.data.vertices); a=np.empty(n*4,np.float32); c=o.data.color_attributes["shade"]; c.data.foreach_get("color",a); a=a.reshape(-1,4); v=a[:,:3].mean(1)
    e=np.empty(len(o.data.edges)*2,np.int32); o.data.edges.foreach_get("vertices",e); e=e.reshape(-1,2)      # one light smoothing pass takes the speckle out
    s=v.copy(); k=np.ones(n); np.add.at(s,e[:,0],v[e[:,1]]); np.add.at(s,e[:,1],v[e[:,0]]); np.add.at(k,e[:,0],1); np.add.at(k,e[:,1],1); v=.4*v+.6*s/k; v=.30+.70*np.clip(v,0,1)**.85; li=[k for k,m in enumerate(o.data.materials) if m and m.name in("tail_lip","tail_guide","brake_cells","tail_prism")]
    if li:      # parts behind the lamp glass are lit from inside, so the shade must not darken them
        for p in o.data.polygons:
            if p.material_index in li: v[list(p.vertices)]=np.maximum(v[list(p.vertices)],.88)
    a[:,:3]=v[:,None]; a[:,3]=1; c.data.foreach_set("color",a.ravel())
for o in acc: o.hide_render=True
for o in stock: bake(o)
print("INFO stock baked",round(time.time()-T0)); 
for o in acc:
    if o.name.startswith("acc_rim"): continue
    for q in acc: q.hide_render=q is not o
    for q in stock: q.hide_render=q.name in SWAP.get(o.name,[])
    bake(o)
print("INFO all baked",round(time.time()-T0))
blank=bpy.data.images.new("livery",8,8); blank.generated_color=(1,1,1,1); blank.pack()
for k in("paint","panel","matte"): next(n for n in M_[k].node_tree.nodes if n.type=="TEX_IMAGE").image=blank
for m in bpy.data.materials: m.use_backface_culling=m.name not in("spare",)
for m in bpy.data.materials: m.use_backface_culling=False
for o in bpy.data.objects: o.hide_render=False
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath("duke.blend"))
bpy.ops.export_scene.gltf(filepath=os.path.abspath("duke-parts.glb"),export_format='GLB',export_image_format='AUTO',export_yup=True,export_apply=True,export_cameras=False,export_lights=False,export_animations=False,export_vertex_color='ACTIVE',export_all_vertex_colors=False); print("INFO exported",round(time.time()-T0))

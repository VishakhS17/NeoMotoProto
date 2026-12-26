# fill.py: every open panel gets a black inner skin, so no gap shows the hollow back of the bodywork
LIN=M_["trim"]; SKIP=("tank_wing","tank_top","tank_cover","shroud_lip","tank_flank","fuel_cap","cockpit","mirror","screen","wheel","disc","chain","front_core","seam","vent","internals","acc_","crash_guard","flyscreen","glass"); tot=0
for o in list(bpy.data.objects):
    if o.type!="MESH" or o.name.startswith(SKIP): continue
    bm=bmesh.new(); bm.from_mesh(o.data); ok=[bool(sl.material) and not any(k in sl.material.name for k in("lens","glass","led","drl","lamp","refl","logo","text","decal","plate_","emblem")) for sl in o.material_slots]
    bmesh.ops.delete(bm,geom=[f for f in bm.faces if not(ok and ok[min(f.material_index,len(ok)-1)])],context="FACES"); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=2e-5); seen=set(); kill=[]; n=0
    for f in bm.faces:
        if f in seen: continue
        st=[f]; seen.add(f); g=[]; B=0
        while st:
            x=st.pop(); g.append(x)
            for e in x.edges:
                if len(e.link_faces)<2: B+=e.calc_length()
                for y in e.link_faces:
                    if y not in seen: seen.add(y); st.append(y)
        A=sum(x.calc_area() for x in g)
        if B<.06 or A<.0012: kill+=g
        else: n+=1
    bmesh.ops.delete(bm,geom=kill,context="FACES")
    if not bm.faces: bm.free(); continue
    bm.normal_update(); N={v:v.normal.copy() for v in bm.verts}
    P0={v:v.co.copy() for v in N}; rim=[(e.verts[0],e.verts[1],e.link_faces[0]) for e in bm.edges if len(e.link_faces)==1]; F0=bm.faces[:]
    for v,q in N.items(): v.co-=q*.0022
    bmesh.ops.reverse_faces(bm,faces=F0); W_={}
    for a_,b_,f_ in rim:      # close the edge between the panel and its skin
        for v in(a_,b_):
            if v not in W_: W_[v]=bm.verts.new(P0[v])
        l=next(l for l in f_.loops if {l.vert,l.link_loop_next.vert}=={a_,b_}); x,y=l.vert,l.link_loop_next.vert
        try: bm.faces.new((y,x,W_[x],W_[y]))
        except ValueError: pass
    if o.name=="shroud":      # keep the skin clear of the rolled lip beside the tank, all the way along
        nr={v:np.linalg.norm(LIP_LINE-np.array([v.co.x,abs(v.co.y),v.co.z]),axis=1).min()<.0085 for v in bm.verts}; bmesh.ops.delete(bm,geom=[f for f in bm.faces if any(nr[v] for v in f.verts)],context="FACES")
    me=bpy.data.meshes.new("liner_"+o.name); bm.to_mesh(me); bm.free(); me.materials.clear(); me.materials.append(LIN); me.polygons.foreach_set("material_index",[0]*len(me.polygons)); me.polygons.foreach_set("use_smooth",[True]*len(me.polygons))
    l_=bpy.data.objects.new("liner_"+o.name,me); col.objects.link(l_); tot+=len(me.polygons); print("INFO liner",o.name,n,len(me.polygons))
print("INFO liners total",tot)
# same grain as the other black trim, and the skins of parts that can come off belong to those parts
for l_ in [o for o in bpy.data.objects if o.name.startswith("liner_")]:
    me=l_.data; U=me.uv_layers.new(name="UVMap")
    for p in me.polygons:
        a=max(range(3),key=lambda i:abs(p.normal[i])); i,j=[q for q in(0,1,2) if q!=a]
        for l in p.loop_indices: c=me.vertices[me.loops[l].vertex_index].co; U.data[l].uv=(c[i]/.060,c[j]/.060)
for k in("headlight","seat_pillion","silencer_cover"):
    a,b=bpy.data.objects.get(k),bpy.data.objects.get("liner_"+k)
    if a and b:
        if a.data.uv_layers: a.data.uv_layers[0].name="UVMap"
        bpy.ops.object.select_all(action='DESELECT'); a.select_set(True); b.select_set(True); bpy.context.view_layer.objects.active=a; bpy.ops.object.join(); print("INFO skin joined",k)

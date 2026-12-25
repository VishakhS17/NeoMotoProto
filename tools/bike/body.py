import bpy,bmesh,numpy as np,time
bpy.ops.wm.open_mainfile(filepath="bike.blend"); o=[o for o in bpy.data.objects if o.type=='MESH'][0]
bpy.context.view_layer.objects.active=o; o.select_set(True); bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
lab=np.load("lab.npy"); BLACK=tuple(np.load("black.npy")); me=o.data
def sub(name,l,target):
    t=time.time(); f=np.where(lab==l)[0]
    lv=np.empty(len(me.loops),np.int32); me.loops.foreach_get("vertex_index",lv); lv=lv.reshape(-1,3)[f]
    uv=np.empty(len(me.loops)*2,np.float32); me.uv_layers[0].data.foreach_get("uv",uv); uv=uv.reshape(-1,3,2)[f]
    co=np.empty(len(me.vertices)*3,np.float32); me.vertices.foreach_get("co",co); co=co.reshape(-1,3)
    # weld by position so UV splits don't crack when decimating
    q=np.round(co/1e-5).astype(np.int64); u,first,inv=np.unique(q[lv.ravel()],axis=0,return_index=True,return_inverse=True); inv=inv.ravel()
    tri=inv.reshape(-1,3); good=(tri[:,0]!=tri[:,1])&(tri[:,1]!=tri[:,2])&(tri[:,0]!=tri[:,2]); tri=tri[good]; uv=uv[good]
    m=bpy.data.meshes.new(name); m.vertices.add(len(first)); m.vertices.foreach_set("co",co[lv.ravel()[first]].ravel())
    m.loops.add(len(tri)*3); m.loops.foreach_set("vertex_index",tri.ravel()); m.polygons.add(len(tri)); m.polygons.foreach_set("loop_start",np.arange(len(tri))*3)
    m.uv_layers.new(name="UVMap"); m.uv_layers[0].data.foreach_set("uv",uv.ravel()); m.update(calc_edges=True); m.validate(); m.materials.append(me.materials[0])
    ob=bpy.data.objects.new(name,m); bpy.context.scene.collection.objects.link(ob)
    if name=="body":
        bm=bmesh.new(); bm.from_mesh(m); E=set(e for e in bm.edges if e.is_boundary); loops=[]
        while E:
            st=[E.pop()]; L=[st[0]]
            while st:
                for v in st.pop().verts:
                    for e2 in v.link_edges:
                        if e2 in E: E.discard(e2); st.append(e2); L.append(e2)
            loops.append(L)
        ul=bm.loops.layers.uv.active; nf=0
        for L in loops:
            P=np.array([v.co[:] for e in L for v in e.verts])
            if np.ptp(P,axis=0).max()<.045:
                r=bmesh.ops.holes_fill(bm,edges=L,sides=0)['faces']; r=bmesh.ops.triangulate(bm,faces=r)['faces']; nf+=len(r)
                for f_ in r:
                    for lp in f_.loops: lp[ul].uv=BLACK
        print("INFO loops",len(loops),"fill faces",nf); bm.to_mesh(m); bm.free()
    md=ob.modifiers.new("d",'DECIMATE'); md.ratio=target/len(m.polygons); bpy.context.view_layer.objects.active=ob; bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.ops.object.modifier_apply(modifier="d")
    ob.data.polygons.foreach_set("use_smooth",np.ones(len(ob.data.polygons),bool)); print("INFO",name,len(f),"->",len(ob.data.polygons),round(time.time()-t,1),"s",flush=True)
sub("body",0,230000); sub("tyre_front",1,36000); sub("tyre_rear",2,36000)
bpy.data.objects.remove(o); bpy.ops.wm.save_as_mainfile(filepath="parts.blend",compress=False)

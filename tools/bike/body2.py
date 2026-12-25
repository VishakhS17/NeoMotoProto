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
    if name=="body":
        n_=len(m.vertices); co=np.empty(n_*3,np.float32); m.vertices.foreach_get("co",co); co=co.reshape(-1,3); no=np.empty(n_*3,np.float32); m.vertices.foreach_get("normal",no); no=no.reshape(-1,3)
        zt=np.interp(co[:,0],[-.36,-.32,-.28,-.22],[.327,.343,.351,.360]); sel=(co[:,0]>-.365)&(co[:,0]<-.222)&(np.abs(co[:,1])<.085)&(co[:,2]<zt)&(co[:,2]>zt-.05)&(no[:,2]>.2)&~((co[:,0]<-.312)&(np.abs(co[:,1])<.026))
        ed=np.empty(len(m.edges)*2,np.int32); m.edges.foreach_get("vertices",ed); ed=ed.reshape(-1,2); ed=ed[sel[ed].any(1)]; ids,inv=np.unique(ed,return_inverse=True); ed=inv.reshape(-1,2); p=co[ids].astype(np.float64); sl=sel[ids]
        import collections; ct=np.bincount(ed.ravel(),minlength=len(ids))[:,None]
        for _ in range(500):
            ac=np.stack([np.bincount(ed[:,0],p[ed[:,1],k],len(ids))+np.bincount(ed[:,1],p[ed[:,0],k],len(ids)) for k in range(3)],1); p[sl]=.4*p[sl]+.6*(ac/ct)[sl]
        co[ids]=p; m.vertices.foreach_set("co",co.ravel()); m.update(); print("INFO smoothed",sel.sum())
    if name in("paint","body"):   # relax Meshy's lumps: strongly on paint, lightly on the polished engine covers
        n_=len(m.vertices); co=np.empty(n_*3,np.float32); m.vertices.foreach_get("co",co); co=co.reshape(-1,3).astype(np.float64); ed=np.empty(len(m.edges)*2,np.int32); m.edges.foreach_get("vertices",ed); ed=ed.reshape(-1,2)
        x_,y_,z_=co.T; mv_=np.ones(n_,bool) if name=="paint" else (((x_>-.2)&(x_<.17)&(z_>-.32)&(z_<-.085)&(np.abs(y_)>.115))|((x_>.17)&(x_<.44)&(z_>-.13)&(z_<.14)&(np.abs(y_)>.08)))
        bd=np.zeros(n_,bool); bm=bmesh.new(); bm.from_mesh(m)
        for e_ in bm.edges:
            if e_.is_boundary: bd[e_.verts[0].index]=bd[e_.verts[1].index]=True
        bm.free(); mv_&=~bd; ed=ed[mv_[ed].any(1)]; ids,inv=np.unique(ed,return_inverse=True); ed=inv.reshape(-1,2); p=co[ids]; sl=mv_[ids]; ct=np.maximum(np.bincount(ed.ravel(),minlength=len(ids)),1)[:,None]
        lap=lambda p:np.stack([np.bincount(ed[:,0],p[ed[:,1],k],len(ids))+np.bincount(ed[:,1],p[ed[:,0],k],len(ids)) for k in range(3)],1)/ct-p
        for _ in range(70 if name=="paint" else 14):
            p[sl]+=(.55*lap(p))[sl]; p[sl]-=(.50*lap(p))[sl]
        co[ids]=p; m.vertices.foreach_set("co",co.astype(np.float32).ravel()); m.update(); print("INFO relaxed",name,mv_.sum())
    m.materials.clear(); ob.data.polygons.foreach_set("use_smooth",np.ones(len(m.polygons),bool)); print("INFO",name,len(m.polygons),round(time.time()-t,1),flush=True)
    bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active=ob
    bpy.ops.export_scene.gltf(filepath=bpy.path.abspath("//hi_"+name+".glb"),export_format='GLB',use_selection=True,export_materials='NONE',export_animations=False)
import sys
nm=sys.argv[-1]; sub(nm,{"body":0,"tyre_front":1,"tyre_rear":2,"paint":3}[nm],0)

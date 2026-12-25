import bpy, sys, numpy as np
src,out=sys.argv[sys.argv.index("--")+1:]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
o=[o for o in bpy.data.objects if o.type=='MESH'][0]; m=o.data
v=np.empty(len(m.vertices)*3,np.float32); m.vertices.foreach_get("co",v); v=v.reshape(-1,3)
M=np.array(o.matrix_world); v=v@M[:3,:3].T+M[:3,3]
f=np.empty(len(m.loops),np.int32); m.loops.foreach_get("vertex_index",f)
uv=np.empty(len(m.loops)*2,np.float32); m.uv_layers[0].data.foreach_get("uv",uv)
np.savez(out+"/bike.npz",v=v.astype(np.float32),f=f.reshape(-1,3),uv=uv.reshape(-1,3,2))
for i in bpy.data.images:
    n=i.name; i.filepath_raw=f"{out}/{n}.png"; i.file_format='PNG'; i.save()
bpy.ops.wm.save_as_mainfile(filepath=out+"/bike.blend",compress=False)
print("INFO done",v.shape)

import bpy,numpy as np
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath="hi_body.glb"); o=[o for o in bpy.data.objects if o.type=='MESH'][0]; sc=bpy.context.scene
p=bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type='OPTIX'; p.get_devices()
for d in p.devices: d.use=d.type=='OPTIX'
sc.render.engine='CYCLES'; sc.cycles.device='GPU'; sc.cycles.samples=1
m=bpy.data.materials.new("p"); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); g=nt.nodes.new('ShaderNodeNewGeometry'); e=nt.nodes.new('ShaderNodeEmission'); u=nt.nodes.new('ShaderNodeOutputMaterial'); t=nt.nodes.new('ShaderNodeTexImage'); nt.links.new(e.outputs[0],u.inputs[0]); nt.nodes.active=t
o.data.materials.clear(); o.data.materials.append(m); bpy.context.view_layer.objects.active=o; o.select_set(True)
for k in('Position','Normal'):
    nt.links.new(g.outputs[k],e.inputs[0]); im=bpy.data.images.new(k,4096,4096,float_buffer=True,alpha=False); im.colorspace_settings.name='Non-Color'; t.image=im
    im.generated_color=(9,9,9,1); bpy.ops.object.bake(type='EMIT',margin=6,use_clear=(k=='x')); a=np.empty(4096*4096*4,np.float32); im.pixels.foreach_get(a); np.save(k+".npy",a.reshape(4096,4096,4)[::-1,:,:3].astype(np.float16 if k=='Normal' else np.float32)); print("INFO",k,flush=True)

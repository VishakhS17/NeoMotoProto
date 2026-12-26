# look.py: plain bright clay-style close-ups of the rear shock area with real colours. FILE=blend
import bpy,os,math
from mathutils import Vector as V
bpy.ops.wm.open_mainfile(filepath=os.path.abspath(os.environ.get("FILE","duke.blend"))); sc=bpy.context.scene
for o in list(bpy.data.objects):
    if o.type!="MESH": bpy.data.objects.remove(o); continue
    o.hide_render=o.name.startswith("acc_") or o.name in("crash_guard","flyscreen","mirrors_bar_end","mirror_plugs")
W=bpy.data.worlds.new("w"); sc.world=W; W.use_nodes=True; b=W.node_tree.nodes["Background"]; b.inputs[0].default_value=(1,1,1,1); b.inputs[1].default_value=1.6
l=bpy.data.lights.new("s","SUN"); l.energy=5; l.angle=.3; lo=bpy.data.objects.new("s",l); sc.collection.objects.link(lo)
c=bpy.data.cameras.new("c"); co=bpy.data.objects.new("c",c); sc.collection.objects.link(co); sc.camera=co; c.clip_start=.01; c.lens=58; r=sc.render; r.engine="BLENDER_EEVEE"; sc.eevee.taa_render_samples=16; r.resolution_x,r.resolution_y=900,680; sc.view_settings.view_transform="Standard"; sc.view_settings.exposure=-1.3
for i,(n,az,el,T,D) in enumerate([("z1",-45,2,(.28,.05,-.02),1.15),("z2",-88,2,(.28,.05,-.02),1.15),("z3",-125,12,(.32,.05,-.02),1.2),("side",-90,3,(.0,.0,.03),6.0),("z4",45,2,(.28,-.05,-.02),1.15)]):
    if i%2!=int(os.environ.get("PART","0")): continue
    T=V(T); a,e=math.radians(az),math.radians(el); p=T+V((-math.cos(a)*math.cos(e),-math.sin(a)*math.cos(e),math.sin(e)))*D; co.location=p; co.rotation_euler=(p-T).to_track_quat("Z","Y").to_euler(); c.lens=116 if n=='side' else 58; r.resolution_x=1500 if n=='side' else 900; r.resolution_y=1000 if n=='side' else 680; lo.rotation_euler=(co.matrix_basis.to_quaternion()@V((.3,.8,1))).to_track_quat("Z","Y").to_euler(); r.filepath=os.path.abspath(f"o/g_{n}.png"); bpy.ops.render.render(write_still=True)

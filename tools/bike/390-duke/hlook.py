# hlook.py: the headlight from the angles of the reference photos. FILE=blend, PART=0|1
import bpy,os,math
from mathutils import Vector as V
bpy.ops.wm.open_mainfile(filepath=os.path.abspath(os.environ.get("FILE","stage3.blend"))); sc=bpy.context.scene
for o in list(bpy.data.objects):
    if o.type!="MESH": bpy.data.objects.remove(o); continue
    o.hide_render=o.name.startswith("acc_") or o.name in("crash_guard","flyscreen","mirrors_bar_end","mirror_plugs")
W=bpy.data.worlds.new("w"); sc.world=W; W.use_nodes=True; nt=W.node_tree; b=nt.nodes["Background"]; b.inputs[1].default_value=1.5
# bright top, dark band low, so chrome and clear plastic have something to reflect
t=nt.nodes.new("ShaderNodeTexCoord"); s=nt.nodes.new("ShaderNodeSeparateXYZ"); r_=nt.nodes.new("ShaderNodeValToRGB"); nt.links.new(t.outputs["Generated"],s.inputs[0]); nt.links.new(s.outputs[2],r_.inputs[0]); nt.links.new(r_.outputs[0],b.inputs[0]); r_.color_ramp.elements[0].color=(.10,.10,.11,1); r_.color_ramp.elements[0].position=.0; r_.color_ramp.elements[1].color=(1,1,1,1); r_.color_ramp.elements[1].position=.45
l=bpy.data.lights.new("s","SUN"); l.energy=4; l.angle=.3; lo=bpy.data.objects.new("s",l); sc.collection.objects.link(lo)
c=bpy.data.cameras.new("c"); co=bpy.data.objects.new("c",c); sc.collection.objects.link(co); sc.camera=co; c.clip_start=.01; r=sc.render; r.engine="CYCLES"; sc.cycles.samples=40; sc.cycles.use_denoising=True; r.film_transparent=False
try: p=bpy.context.preferences.addons["cycles"].preferences; p.compute_device_type="OPTIX"; p.get_devices(); [setattr(d,"use",True) for d in p.devices]; sc.cycles.device="GPU"
except Exception: pass
r.resolution_x,r.resolution_y=1000,900; sc.view_settings.view_transform="Standard"; sc.view_settings.exposure=-1.2
for i,(n,az,el,T,D,L) in enumerate([("h1",0,8,(-.55,0,.275),3.0,330),("h2",-42,12,(-.52,.0,.28),1.6,190),("h3",-22,-16,(-.55,0,.27),1.6,170),("h4",-82,14,(-.36,.05,.28),1.6,110),("h5",-48,14,(-.36,.05,.27),1.6,130),("h6",78,14,(-.36,-.05,.28),1.6,110)]):
    if i%2!=int(os.environ.get("PART","0")): continue
    T=V(T); a,e=math.radians(az),math.radians(el); q=V((-math.cos(a)*math.cos(e),-math.sin(a)*math.cos(e),math.sin(e))); co.location=T+q*D; co.rotation_euler=q.to_track_quat("Z","Y").to_euler(); c.lens=L; lo.rotation_euler=(co.matrix_basis.to_quaternion()@V((.4,.9,1))).to_track_quat("Z","Y").to_euler(); r.filepath=os.path.abspath(f"o/g_{n}.png"); bpy.ops.render.render(write_still=True)

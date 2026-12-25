# renders just the two headlights from the photo angles: blender -b -P lamp_test.py -- outfolder
import ast,sys,bpy,math,numpy as np
from mathutils import Vector,Matrix
pi=math.pi; bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; col=sc.collection; T=ast.parse(open("build.py").read()); keep=[]
for n in T.body:
    s=ast.unparse(n)
    if isinstance(n,ast.FunctionDef) or (isinstance(n,ast.Assign) and (("mat(" in s[:60] and "texmat" not in s) or s.startswith(("Hc","mv","V3")))): keep.append(s)
exec("\n".join(k for k in keep if not k.startswith(("def cut",))))
exec(open("led.py").read()); O=sys.argv[sys.argv.index("--")+1]
for n in("headlight","headlight_led"): print("INFO",n,sum(len(p.vertices)-2 for p in bpy.data.objects[n].data.polygons))
w=bpy.data.worlds.new("w"); sc.world=w; w.use_nodes=True; nt=w.node_tree; bg=next(n for n in nt.nodes if n.type=='BACKGROUND'); tc=nt.nodes.new('ShaderNodeTexCoord'); sp=nt.nodes.new('ShaderNodeSeparateXYZ'); rp=nt.nodes.new('ShaderNodeValToRGB'); mr=nt.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value=-1; nt.links.new(tc.outputs['Generated'],sp.inputs[0]); nt.links.new(sp.outputs[2],mr.inputs[0]); nt.links.new(mr.outputs[0],rp.inputs[0]); nt.links.new(rp.outputs[0],bg.inputs[0])
e=rp.color_ramp.elements; e[0].color=(.10,.09,.08,1); e[1].color=(.75,.85,1,1)
for p,c in((.44,(.18,.16,.14,1)),(.50,(.03,.03,.03,1)),(.56,(.55,.6,.65,1))): k=e.new(p); k.color=c
def aim(o,t): o.rotation_euler=(Vector(t)-o.location).to_track_quat('-Z','Y').to_euler()
for loc,en,sz in(((-1.4,-1.0,1.1),30,.5),((-1.2,1.4,.5),16,.4)):
    l=bpy.data.lights.new("a",'AREA'); l.energy=en; l.size=sz; o=bpy.data.objects.new("a",l); col.objects.link(o); o.location=loc; aim(o,Hc)
cam=bpy.data.cameras.new("c"); co=bpy.data.objects.new("c",cam); col.objects.link(co); sc.camera=co; cam.lens=85
p=bpy.context.preferences.addons['cycles'].preferences if 'cycles' in bpy.context.preferences.addons else None
sc.render.engine='CYCLES'
if p: p.compute_device_type='OPTIX'; p.get_devices(); [setattr(d,"use",d.type=='OPTIX') for d in p.devices]; sc.cycles.device='GPU'
sc.cycles.samples=48; sc.cycles.use_denoising=True; sc.render.resolution_x=sc.render.resolution_y=960
for nm,ob,az,el,d in(("front","headlight_led",0,0,.62),("p3","headlight_led",32,3,.62),("p4","headlight_led",-38,18,.62),("side","headlight_led",90,0,.66),("hfront","headlight",0,0,.62),("hq","headlight",-42,6,.62)):
    for n in("headlight","headlight_led"): bpy.data.objects[n].hide_render=n!=ob
    a,b=math.radians(az),math.radians(el); c=Vector(Hc)+Vector((.03 if az==90 else -.02,0,0)); co.location=c+Vector((-math.cos(a)*math.cos(b),math.sin(a)*math.cos(b),math.sin(b)))*d; aim(co,c); sc.render.filepath=f"{O}/lt_{nm}.png"; bpy.ops.render.render(write_still=True)

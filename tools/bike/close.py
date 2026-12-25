import bpy,sys,math
from mathutils import Vector
a=sys.argv[sys.argv.index("--")+1:]; blend,pre,names=a[0],a[1],a[2].split(",")
bpy.ops.wm.open_mainfile(filepath=blend); sc=bpy.context.scene
V={"sa":((1.9,-2.2,.9),(.45,0,.18),75),"sb":((1.5,1.6,1.1),(.47,0,.22),95),"sc":((.9,-.01,2.6),(.45,0,.2),95),"sd":((-.6,1.9,.7),(.45,0,.2),80),"pe":((1.0,.62,.72),(-.43,-.02,.41),110),"pf":((-1.5,-1.0,.55),(-.44,0,.40),85),"pa":((.10,0,1.02),(-.450,0,.40),75),"pb":((-1.45,-.35,.62),(-.50,0,.36),105),"pc":((-.55,1.5,.50),(-.46,0,.37),95),"pd":((.12,-.28,.80),(-.42,0,.37),70),"tail":((1.9,.75,.45),(.80,0,.12),95),"front3":((-1.9,.95,.45),(-.52,0,.2),75),"right":((-.1,2.4,.0),(-.02,0,-.08),75),"ledf":((-2.2,0,.287),(-.6,0,.287),200),"led34":((-1.25,-.42,.42),(-.6,0,.28),95),"lamp":((-1.5,-.45,.4),(-.6,0,.2),70),"dials":((.2,0,.95),(-.5,0,.3),75),"eng":((-.1,-2,.0),(-.05,0,-.15),70),"rearL":((.9,-1.7,.1),(.55,0,-.15),60),"frontL":((-1.3,-1.6,.0),(-.65,0,-.2),65),"tank":((-.35,-.5,1.7),(-.1,0,.25),70),"hero":((-2.6,-2.3,.75),(0,0,-.03),62),"rearR":((.9,1.7,.1),(.55,0,-.15),60)}
def aim(o,t): o.rotation_euler=(Vector(t)-o.location).to_track_quat('-Z','Y').to_euler()
w=bpy.data.worlds.new("w"); sc.world=w; w.use_nodes=True
bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=(.75,.77,.8,1); bg.inputs[1].default_value=.7
for loc,e in (((-1.5,-2,2),60),((1.5,2,2),50),((1,-2,.6),25)):
    l=bpy.data.lights.new("a",'AREA'); l.energy=e; l.size=1.2; o=bpy.data.objects.new("a",l); sc.collection.objects.link(o); o.location=loc; aim(o,(0,0,0))
cam=bpy.data.cameras.new("c"); co=bpy.data.objects.new("c",cam); sc.collection.objects.link(co); sc.camera=co
p=bpy.context.preferences.addons['cycles'].preferences; dev='CPU'
for t in ('OPTIX','CUDA','HIP'):
    try:
        p.compute_device_type=t; p.get_devices()
        if any(d.type==t for d in p.devices):
            for d in p.devices: d.use=(d.type==t)
            dev=t; break
    except Exception: pass
sc.render.engine='CYCLES'; sc.cycles.device='GPU' if dev!='CPU' else 'CPU'; sc.cycles.samples=16; sc.cycles.use_denoising=True; sc.render.use_persistent_data=True
print("INFO device",dev)
sc.render.resolution_x=1000; sc.render.resolution_y=750
for o in bpy.data.objects:   # hide_halogen: the two headlights share one mount
    if o.name=='headlight' and 'headlight_led' in bpy.data.objects: o.hide_render=True
import os
for o in bpy.data.objects:
    if any(o.name.startswith(h) for h in os.environ.get("HIDE","nothing_").split(",")): o.hide_render=True
    if o.type=="MESH" and o.name.startswith(("seat_","cowl")) and not any(o.name.startswith(h) for h in os.environ.get("HIDE","nothing_").split(",")): o.hide_render=False   # HIDE
for n in names:
    loc,t,le=V[n]; co.location=loc; aim(co,t); cam.lens=le; sc.render.filepath=f"{pre}{n}.png"; bpy.ops.render.render(write_still=True)

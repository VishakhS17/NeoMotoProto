# gaps.py: walk round the bike looking for holes. Daylight is pink, the inside of any shell is green. PART=0|1, FILE=blend, SET=round|near
import bpy,os,math
from mathutils import Vector as V
bpy.ops.wm.open_mainfile(filepath=os.path.abspath(os.environ.get("FILE","duke.blend"))); sc=bpy.context.scene
for o in list(bpy.data.objects):
    if o.type!="MESH": bpy.data.objects.remove(o); continue
    o.hide_render=o.name.startswith("acc_") or o.name in("crash_guard","flyscreen","mirrors_bar_end","mirror_plugs")
for m in bpy.data.materials:
    c=tuple(m.diffuse_color[:3]); m.use_nodes=True; b=next((n for n in m.node_tree.nodes if n.type=="BSDF_PRINCIPLED"),None); c=tuple(b.inputs["Base Color"].default_value[:3]) if b else c; t=m.node_tree; t.nodes.clear(); O=t.nodes.new("ShaderNodeOutputMaterial"); g=t.nodes.new("ShaderNodeNewGeometry"); d=t.nodes.new("ShaderNodeBsdfDiffuse"); d.inputs[0].default_value=(*[min(.8,x*.8+.05) for x in c],1); e=t.nodes.new("ShaderNodeEmission"); e.inputs[0].default_value=(0,1,.1,1); x=t.nodes.new("ShaderNodeMixShader"); t.links.new(g.outputs["Backfacing"],x.inputs[0]); t.links.new(d.outputs[0],x.inputs[1]); t.links.new(e.outputs[0],x.inputs[2]); t.links.new(x.outputs[0],O.inputs[0]); m.use_backface_culling=False; m.surface_render_method="DITHERED"
PLAIN=bpy.data.materials.new("plain"); PLAIN.use_nodes=True; next(n for n in PLAIN.node_tree.nodes if n.type=="BSDF_PRINCIPLED").inputs["Base Color"].default_value=(.05,.05,.06,1)
for o in bpy.data.objects:
    if o.type=="MESH" and o.name.startswith(("tank_wing","tank_flank","fuel_cap","mirrors")): [setattr(sl,"material",PLAIN) for sl in o.material_slots]
W=bpy.data.worlds.new("w"); sc.world=W; W.use_nodes=True; bg=W.node_tree.nodes["Background"]; bg.inputs[0].default_value=(1,.05,.8,1); bg.inputs[1].default_value=1
l=bpy.data.lights.new("s","SUN"); l.energy=3; l.use_shadow=False; lo=bpy.data.objects.new("s",l); sc.collection.objects.link(lo)
c=bpy.data.cameras.new("c"); co=bpy.data.objects.new("c",c); sc.collection.objects.link(co); sc.camera=co; c.clip_start=.01; r=sc.render; r.engine="BLENDER_EEVEE"; sc.eevee.taa_render_samples=8; r.resolution_x,r.resolution_y=900,640; sc.view_settings.view_transform="Standard"
S={"round":[("fr",-40,18),("r",-90,8),("rr",-140,18),("b",180,20),("rl",140,18),("l",90,8),("fl",40,18),("f",0,10),("fr2",-50,45),("rr2",-130,45),("rl2",130,45),("fl2",50,45),("top",-90,85),("f2",0,45),("b2",180,50),("low",-60,-15)],
 "low":[("a1",45,-8,(-.1,0,.05),2.3),("a2",-45,-8,(-.1,0,.05),2.3),("a3",65,-5,(.05,0,.05),2.0),("a4",-65,-5,(.05,0,.05),2.0),("a5",35,2,(.1,0,.05),2.2),("a6",-35,2,(.1,0,.05),2.2),("a7",55,-15,(.25,0,.05),1.6),("a8",-55,-15,(.25,0,.05),1.6)],
 "right":[("b1",-45,-8,(.18,.05,.0),1.0),("b2",-60,-3,(.2,.05,.0),1.0),("b3",-30,-3,(.2,.05,.0),1.1),("b4",-88,0,(.2,.05,.0),1.0),("b5",-50,12,(.18,.05,.0),1.0),("b6",-120,5,(.2,.05,.0),1.0)],
 "near":[("nseat",-120,35,(.28,0,.22),1.5),("nseatl",120,35,(.28,0,.22),1.5),("ntail",-150,25,(.68,0,.28),1.4),("ntaill",150,25,(.68,0,.28),1.4),("neng",-75,20,(-.05,0,-.05),1.5),("nengl",75,20,(-.05,0,-.05),1.5),("nback",175,12,(.62,0,.1),1.7),("nfront",-20,-8,(-.45,0,.1),1.6),("nshock",-100,5,(.25,0,-.02),1.5),("nshockl",100,5,(.25,0,-.02),1.5),("nshr",-30,30,(-.4,.1,.15),1.3),("nshl",30,30,(-.4,-.1,.15),1.3)]}[os.environ.get("SET","round")]
for i,v in enumerate(S):
    if i%2!=int(os.environ.get("PART","0")): continue
    n,az,el=v[:3]; T=V(v[3]) if len(v)>3 else V((0,0,.02)); D=v[4] if len(v)>4 else 3.4; a,e_=math.radians(az),math.radians(el); p=T+V((-math.cos(a)*math.cos(e_),-math.sin(a)*math.cos(e_),math.sin(e_)))*D; co.location=p; co.rotation_euler=(p-T).to_track_quat("Z","Y").to_euler(); lo.rotation_euler=co.rotation_euler; c.lens=58; r.filepath=os.path.abspath(f"o/g_{n}.png"); bpy.ops.render.render(write_still=True)

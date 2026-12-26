# mine.py: our bike on the same ruler as ruler.png, both sides, from the photo's distance. Clay colours by part
import bpy,os,math
from mathutils import Vector as V
bpy.ops.wm.open_mainfile(filepath=os.path.abspath(os.environ.get("FILE","stage3.blend"))); sc=bpy.context.scene
for o in list(bpy.data.objects):
    if o.type!="MESH": bpy.data.objects.remove(o); continue
    o.hide_render=o.name.startswith("acc_") or o.name in("crash_guard","flyscreen","mirrors_bar_end","mirror_plugs")
C={"side_panel":(.45,.45,.5),"tail_side":(.55,.5,.4),"footrests":(.2,.45,.8),"rear_fill":(.8,.2,.5),"shock":(.9,.9,.9),"wheel":(.3,.3,.3),"seat":(.35,.6,.35),"seat_strip":(1,.45,.1),"tank":(1,.5,.2),"frame":(1,.35,.1),"swingarm":(.25,.25,.35)}
for o in bpy.data.objects:
    k=max((k for k in C if o.name.startswith(k)),key=len,default=None); m=bpy.data.materials.new("c"); m.use_nodes=True; b=next(n for n in m.node_tree.nodes if n.type=="BSDF_PRINCIPLED"); b.inputs["Base Color"].default_value=(*(C[k] if k else (.12,.12,.12)),1); b.inputs["Roughness"].default_value=.7
    if o.data.materials: [o.data.materials.__setitem__(i,m) for i in range(len(o.data.materials))]
    else: o.data.materials.append(m)
W=bpy.data.worlds.new("w"); sc.world=W; W.use_nodes=True; W.node_tree.nodes["Background"].inputs[0].default_value=(1,1,1,1); W.node_tree.nodes["Background"].inputs[1].default_value=.8
l=bpy.data.lights.new("s","SUN"); l.energy=2; lo=bpy.data.objects.new("s",l); sc.collection.objects.link(lo)
c=bpy.data.cameras.new("c"); co=bpy.data.objects.new("c",c); sc.collection.objects.link(co); sc.camera=co; r=sc.render; r.engine="BLENDER_EEVEE"; sc.eevee.taa_render_samples=16; r.resolution_x,r.resolution_y=960,648; sc.view_settings.view_transform="Standard"
D=6.0; c.sensor_width=36; X=(.38,.13); hx,hz=.0,.05   # camera square on, shifted onto the window
s=1 if os.environ.get("PART","0")=="0" else -1
co.location=(hx,s*D,hz); co.rotation_euler=(math.pi/2,0,math.pi if s>0 else 0); c.lens=36*D/.80; k=(hx-X[0]) if s>0 else (X[0]-hx); c.shift_x=k/.80; c.shift_y=(X[1]-hz)/.80
lo.rotation_euler=(math.radians(55),0,co.rotation_euler.z+.4); r.filepath=os.path.abspath(f"o/m_{'r' if s>0 else 'l'}.png"); bpy.ops.render.render(write_still=True)

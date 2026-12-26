import bpy
for f in("base.py","helpers.py","wheels.py","under.py","front.py","acc.py"): exec(open(f).read())
from mathutils import Vector as Vq
for o in bpy.data.objects:
    if o.name.startswith("acc_") or o.name in("flyscreen","mirrors_bar_end","crash_guard"): o.hide_render=True
r=bpy.context.scene.render; r.engine="BLENDER_WORKBENCH"; sh=bpy.context.scene.display.shading; sh.light="STUDIO"; sh.color_type="MATERIAL"; sh.show_cavity=True
for m in bpy.data.materials:
    n=next((n for n in m.node_tree.nodes if n.type=="BSDF_PRINCIPLED"),None) if m.node_tree else None
    if n: m.diffuse_color=n.inputs["Base Color"].default_value[:]
bpy.data.materials["livery_gloss"].diffuse_color=(1,.2,0,1)
c=bpy.data.cameras.new("q"); co=bpy.data.objects.new("q",c); bpy.context.scene.collection.objects.link(co); bpy.context.scene.camera=co; c.clip_start=.01; r.resolution_x=r.resolution_y=900
for i,(p,t,l) in enumerate((((-1.45,-.42,.38),(-.5,-.095,.31),190),((-1.45,.42,.38),(-.5,.095,.31),190),((-1.6,0,.32),(-.5,0,.27),110))):
    co.location=p; co.rotation_euler=(Vq(t)-Vq(p)).to_track_quat("-Z","Y").to_euler(); c.lens=l; r.filepath=__import__("os").path.abspath(f"web/cl{i}.png"); bpy.ops.render.render(write_still=True)

import bpy,sys,math
ARG=sys.argv[sys.argv.index("--")+1:]
exec(open("close.py").read().split("for n in names:")[0].replace('sys.argv[sys.argv.index("--")+1:]','["bike2.blend","x","x"]'))
a=ARG
hide=a[1].split(",") if len(a)>1 else []
for o in bpy.data.objects:
    if any(o.name.startswith(h) for h in hide if h): o.hide_render=True
sc.cycles.samples=12; cam.type='ORTHO'; sc.render.resolution_x=2000; sc.render.resolution_y=1200; cam.ortho_scale=2.0
for n,l in(("L",(0,-4,0)),("R",(0,4,0)),("T",(0,0,4)),("F",(-4,0,0))):
    if n not in a[0]: continue
    co.location=l; aim(co,(0,0,0)); 
    if n=="T": co.rotation_euler=(0,0,0)
    sc.render.filepath=f"{a[2]}{n}.png"; bpy.ops.render.render(write_still=True)

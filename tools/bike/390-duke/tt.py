# tt.py: quick look at rebuilt panels. MOD=files, VW=views
import sys,os
for _n in os.environ.get("VW","fr,R").split(","):
    if os.path.exists(f"o/t_{_n}.png"): os.remove(f"o/t_{_n}.png")
for f in("base.py","helpers.py"): exec(open(f).read())
exec(open("facet.py").read())
for f in os.environ["MOD"].split(","): exec(open(f).read())
new=[o for o in bpy.data.objects if o.type=="MESH" and not o.name.startswith("scan_")]
for o in bpy.data.objects:
    if o.type=="MESH": o.hide_render=o not in new if os.environ.get("ONLYNEW","1")=="1" else False
for o in bpy.data.objects:
    if o.type=="MESH": m=o.active_material; c=(m.diffuse_color[:] if m else (.5,.5,.5,1)); n=m.name if m else ""; o.color=((1,.35,.02,1) if "livery_gloss" in n else (.9,.9,.88,1) if "drl" in n or "refl" in n or "chrome" in n else (.45,.45,.47,1)) if (o in new and not o.name.startswith("scan_") and "livery" in n) else ((.15,.5,.2,1) if o.name.startswith("scan_") else (.62,.62,.64,1))
r=sc.render; r.engine="BLENDER_WORKBENCH"; sh=sc.display.shading; sh.light="MATCAP"; sh.studio_light="check_rim_light.exr" if os.environ.get("CHK") else sh.studio_light; sh.color_type=os.environ.get("CT","OBJECT"); sh.single_color=(.8,.8,.8); sc.view_settings.view_transform="Standard"; sh.show_cavity=False
c=bpy.data.cameras.new("o"); co=bpy.data.objects.new("o",c); col.objects.link(co); sc.camera=co; c.clip_start=.01
VW={"g1":((-.30,.02,2.0),(-.30,0,.2),120),"g2":((-1.25,1.0,1.05),(-.32,.03,.28),95),"g3":((-1.25,-1.0,1.05),(-.32,-.03,.28),95),"g4":((-.45,1.5,.75),(-.30,.05,.25),105),"g5":((.45,.35,.95),(-.32,.03,.25),85),"k7":((-.10,.10,.62),(-.365,.075,.385),130),"k1":((.62,.0,.98),(-.30,.0,.45),58),"k2":((.12,-.28,.72),(-.31,-.20,.45),62),"k3":((.12,.28,.72),(-.31,.18,.45),62),"k4":((-1.5,.25,.62),(-.33,.0,.46),75),"k5":((-.05,.30,.62),(-.36,.02,.40),62),"k6":((-1.0,.75,.85),(-.30,.15,.47),75),"q3":((-1.75,-1.75,.45),(-.32,-.05,.15),75),"c1":((.55,.55,1.05),(-.33,.0,.42),62),"c2":((-1.2,.75,.75),(-.35,.05,.42),62),"eR":((-.25,1.7,.0),(-.09,.1,-.12),95),"eL":((-.25,-1.7,.0),(-.03,-.1,-.12),80),"L":((-.0,-3,.05),(-.0,0,.02),62),"RR":((-.0,3,.05),(-.0,0,.02),62),"tl":((1.7,.75,.55),(.68,.0,.3),110),"bk":((2.6,.35,.35),(.5,0,.1),80),"s1":((.95,1.7,.85),(.33,.1,.2),75),"s2":((1.5,.9,.95),(.45,.0,.26),75),"s3":((.25,2.2,.35),(.3,.1,.18),85),"h1":((-1.7,.0,.20),(-.5,0,.26),160),"h2":((-1.35,.75,.42),(-.5,0,.26),130),"h3":((-1.2,-.25,.75),(-.5,0,.27),130),"cl":((-1.05,1.0,.75),(-.32,.12,.2),75),"ct":((-.75,.35,1.05),(-.2,.05,.33),75),"fr":((-1.6,1.7,.75),(-.25,.0,.18),52),"R":((-.25,3,.2),(-.25,0,.2),95),"top":((-.3,.35,2.2),(-.15,0,.3),70),"rr":((1.9,1.6,.9),(.35,0,.2),52),"fc":((-2.0,.55,.55),(-.45,0,.24),75),"b":((2.2,.5,.8),(.6,0,.3),75)}
if os.environ.get("EE"):
    r.engine="BLENDER_EEVEE"; sc.view_settings.view_transform="AgX"; W=bpy.data.worlds.new("w"); sc.world=W; W.use_nodes=True; W.node_tree.nodes["Background"].inputs[0].default_value=(.75,.78,.82,1); W.node_tree.nodes["Background"].inputs[1].default_value=.55
    for p,e,s_ in(((-2,1.6,2.2),60,1.2),((-2.2,-1.4,1.2),35,.7),((1.8,1.2,2.4),60,1.2),((.0,2.6,.5),25,.5)):
        l_=bpy.data.lights.new("l","AREA"); l_.energy=e; l_.size=s_; lo=bpy.data.objects.new("l",l_); col.objects.link(lo); lo.location=p; lo.rotation_euler=(Vector(p)-Vector((-.1,0,.1))).to_track_quat("Z","Y").to_euler()
    [setattr(o,"visible_shadow",False) for o in bpy.data.objects if o.type=="MESH" and o.active_material and "glass" in o.active_material.name]
os.makedirs("o",exist_ok=True); r.resolution_x,r.resolution_y=950,700
for n in os.environ.get("VW","fr,R").split(","): p,a,l=VW[n]; co.location=p; co.rotation_euler=(Vector(p)-Vector(a)).to_track_quat("Z","Y").to_euler(); c.lens=l; r.filepath=os.path.abspath(f"o/t_{n}.png"); bpy.ops.render.render(write_still=True)
if os.environ.get("SAVEAS"): bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(os.environ["SAVEAS"]))

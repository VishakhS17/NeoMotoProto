# shots.py: quick studio renders. exec after the scene is ready; SHOTS=name,name in the environment picks some
def shots(pre,S,px=(1300,940),smp=28):
    w=bpy.data.worlds.new("w"); sc.world=w; w.use_nodes=True; nt=w.node_tree; bg=next(n for n in nt.nodes if n.type=="BACKGROUND"); tc=nt.nodes.new("ShaderNodeTexCoord"); sp=nt.nodes.new("ShaderNodeSeparateXYZ"); cr=nt.nodes.new("ShaderNodeValToRGB"); mr=nt.nodes.new("ShaderNodeMapRange"); mr.inputs[1].default_value=-1; nt.links.new(tc.outputs["Generated"],sp.inputs[0]); nt.links.new(sp.outputs["Z"],mr.inputs[0]); nt.links.new(mr.outputs[0],cr.inputs[0]); nt.links.new(cr.outputs[0],bg.inputs[0]); e=cr.color_ramp.elements; e[0].color=(.35,.35,.35,1); e[1].color=(1.1,1.1,1.1,1)
    for q,v in((.45,.5),(.52,.18),(.62,.25),(.68,1.7),(.80,1.8),(.86,.5)): k=e.new(q); k.color=(v,v,v,1)
    s=bpy.data.lights.new("s","SUN"); s.energy=1.6; so=bpy.data.objects.new("s",s); so.rotation_euler=(.6,-.3,.5); col.objects.link(so); cam=bpy.data.cameras.new("c"); co=bpy.data.objects.new("c",cam); col.objects.link(co); sc.camera=co; cam.clip_end=60; cam.clip_start=.01
    r=sc.render; r.engine="CYCLES"; sc.cycles.samples=smp; sc.cycles.use_denoising=True; r.film_transparent=True; r.resolution_x,r.resolution_y=px; sc.view_settings.view_transform="Standard"
    try: p=bpy.context.preferences.addons["cycles"].preferences; p.compute_device_type="OPTIX"; p.get_devices(); [setattr(d,"use",True) for d in p.devices]; sc.cycles.device="GPU"
    except Exception: pass
    for n,(pos,at,lens) in S.items(): v=Vector(pos); cam.sensor_width=36; cam.lens=lens; co.matrix_world=Matrix.LocRotScale(v,(v-Vector(at)).to_track_quat('Z','Y'),None); r.filepath=os.path.abspath(f"shot/{pre}{n}.png"); bpy.ops.render.render(write_still=True)
VIEWS=dict(fr=((-3.6,3.0,1.0),(0,0,.02),72),R=((0,6.5,.25),(0,0,.04),118),L=((0,-6.5,.25),(0,0,.04),118),rl=((3.4,-2.9,1.15),(0,0,.03),72),tank=((-1.5,1.9,1.0),(-.25,.05,.2),85),eng=((-.5,2.4,.05),(-.02,.05,-.14),95))

p_=bpy.context.preferences.addons['cycles'].preferences; p_.compute_device_type='OPTIX'; p_.get_devices()
for d_ in p_.devices: d_.use=d_.type=='OPTIX'
sc.render.engine='CYCLES'; sc.cycles.device='GPU'; sc.world=sc.world or bpy.data.worlds.new("w"); sc.world.light_settings.distance=.22
for o in bpy.data.objects: o.hide_render=o.type!='MESH' or o.name.startswith(("logo","badge","dial","ignition","headlight_led")) or o.name=="tmp" or o.name.endswith("_alloy")
def sel(o): bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o
FL=obj("floor",[(-1.225,-.6,-.5470),(1.225,-.6,-.5470),(1.225,.6,-.5470),(-1.225,.6,-.5470)],[(0,1,2,3)],BLK.copy(),False); FL.data.materials[0].name="floor"; L=FL.data.uv_layers.new(name="UVMap")
for l,uv_ in zip(L.data,((0,0),(1,0),(1,1),(0,1))): l.uv=uv_
def bakeimg(o,m,w,h,s,f):
    im=bpy.data.images.new("ao",w,h); im.colorspace_settings.name='Non-Color'; t=m.node_tree.nodes.new('ShaderNodeTexImage'); t.image=im
    for n_ in m.node_tree.nodes: n_.select=False
    t.select=True; m.node_tree.nodes.active=t; sc.cycles.samples=s; sel(o); bpy.ops.object.bake(type='AO',margin=5); im.filepath_raw=bpy.path.abspath("//tex/"+f); im.file_format='PNG'; im.save(); m.node_tree.nodes.remove(t); print("INFO baked",f,flush=True)
sc.world.light_settings.distance=.34; bakeimg(FL,FL.data.materials[0],1024,502,256,"floor.png"); sc.world.light_settings.distance=.22; bpy.data.objects.remove(FL)
sc.cycles.samples=48
for o in [o for o in bpy.data.objects if o.type=='MESH' and o.name.startswith(("paint","wheel","cylinder","shock","oil","fuel","header","fork","caliper","swingarm","clocks","controls","mirrors","yoke","tail_light","cover","engine","intake","front_frame","frame","panels","silencer","chain","headlight"))]:
    if o.name in("headlight","headlight_led"):      # the clear glass would count as solid in a bake, so shade the inside by depth
        a_=o.data.color_attributes.new("AO",'BYTE_COLOR','CORNER'); o.data.color_attributes.active_color=a_; o.data.color_attributes.render_color_index=0; me_=o.data; nl=len(me_.loops)
        co_=np.empty(len(me_.vertices)*3,np.float32); me_.vertices.foreach_get("co",co_); li_=np.empty(nl,np.int32); me_.loops.foreach_get("vertex_index",li_); co_=co_.reshape(-1,3)[li_]/.87
        mi_=np.empty(len(me_.polygons),np.int32); me_.polygons.foreach_get("material_index",mi_); lt_=np.empty(len(me_.polygons),np.int32); me_.polygons.foreach_get("loop_total",lt_)
        in_=np.repeat(np.isin(mi_,[i for i,m_ in enumerate(me_.materials) if m_.name.startswith(("led_reflector","led_mirror","lamp_reflector","led_board"))]),lt_)
        k_=1-(.50 if o.name=="headlight_led" else .22)*np.clip((co_[:,0]+.036)/.046,0,1)
        if o.name=="headlight_led": t_=np.clip((np.abs(co_[:,2]/.0894-.01)-.14)/.26,0,1); k_*=.50+.50*t_*t_*(3-2*t_)
        q=np.ones((nl,4),np.float32); q[in_,:3]=k_[in_,None]; a_.data.foreach_set("color",q.ravel()); continue
    for q_ in bpy.data.objects:      # each wheel centre is shaded without the other one in the way
        if q_.name.endswith(("_alloy","_spoked")): q_.hide_render=q_.name.endswith("_spoked")==o.name.endswith("_alloy")
    a_=o.data.color_attributes.new("AO",'BYTE_COLOR','CORNER'); o.data.color_attributes.active_color=a_; o.data.color_attributes.render_color_index=0; sel(o); bpy.ops.object.bake(type='AO',target='VERTEX_COLORS')
    q=np.empty(len(a_.data)*4,np.float32); a_.data.foreach_get("color",q); q=q.reshape(-1,4); q[:,:3]=.22+.78*np.clip(q[:,:3],0,1); q[:,3]=1; mi_=np.empty(len(o.data.polygons),np.int32); o.data.polygons.foreach_get('material_index',mi_); lt_=np.empty(len(o.data.polygons),np.int32); o.data.polygons.foreach_get('loop_total',lt_); ex_=[i for i,m_ in enumerate(o.data.materials) if m_ and m_.name.startswith(('polished','mirror'))]; q[np.repeat(np.isin(mi_,ex_),lt_),:3]=1; 
    if o.name=="frame": q[:,:3]=.45+.55*q[:,:3]      # black on black needs some light left to show its shape
    if o.name.startswith("paint"):      # hidden edges under the nose skin and cap must not smudge the paint
        li_=np.empty(len(o.data.loops),np.int32); o.data.loops.foreach_get("vertex_index",li_); cz_=np.empty(len(o.data.vertices)*3,np.float32); o.data.vertices.foreach_get("co",cz_); cz_=cz_.reshape(-1,3)[li_]; s_=lambda a,b_,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b_-a),0,1)); w_=(s_(.30,.335,cz_[:,2])*(1-s_(.06,.115,np.abs(cz_[:,1])))*(1-s_(-.11,-.05,cz_[:,0])))[:,None]; q[:,:3]=q[:,:3]*(1-w_)+w_; q[:,:3]=.35+.65*q[:,:3]
    if o.name in("engine","controls_foot","front_frame","frame","wheel_front","wheel_rear","wheel_front_spoked","wheel_rear_spoked","wheel_front_alloy","wheel_rear_alloy"):      # flat side plates: one even tone each, or the long triangles show as streaks
        grp={}
        for p_ in o.data.polygons:
            if abs(p_.normal.y)>.985: grp.setdefault((p_.material_index,round(p_.center.y,3),p_.normal.y>0),[]).append(p_.index)
        for ids in grp.values():
            li=np.concatenate([np.arange(o.data.polygons[i].loop_start,o.data.polygons[i].loop_start+o.data.polygons[i].loop_total) for i in ids]); wt=np.concatenate([np.full(o.data.polygons[i].loop_total,o.data.polygons[i].area) for i in ids]); q[li,:3]=(q[li,:3]*wt[:,None]).sum(0)/max(wt.sum(),1e-12)
    a_.data.foreach_set("color",q.ravel())
print("INFO vertex AO done")

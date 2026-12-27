# finish.py: fuel cap, frame foot, last scraps of the scan, paint coordinates and surface grain
fc=[]; Cc=np.array([-.1570,0,0])
nt_,cc_=CAPN,CAPC
TRN=lambda prof,m,sg=96:turned([(r*.945,h) for r,h in prof],cc_,nt_,m,sg)
# black ring, a groove, then the dished lid with its flap, as in the rider's view photos
fc+=[TRN([(.0572,-.0080),(.0572,.0022),(.0560,.0036),(.0520,.0048),(.0502,.0044),(.0490,.0026)],BLK),TRN([(.0490,.0026),(.0474,.0012),(.0462,.0012),(.0456,.0046),(.0446,.0066),(.0424,.0078),(.0400,.0076),(.0384,.0060),(.0360,.0044),(.0330,.0038),(0,.0034)],TR_)]
bc=basis(nt_); loc=lambda a,b,h:cc_+nt_*h+V3(0,1,0)*a+V3(0,1,0).cross(nt_)*b
FQ=[(-.0100,.0315),(-.0128,.0130),(-.0165,.0020),(-.0108,-.0175),(.0108,-.0175),(.0165,.0020),(.0128,.0130),(.0100,.0315)]; n_=len(FQ)
fc.append(cage("flap",[loc(a,b,.0030) for a,b in FQ]+[loc(a*.86,b*.93+.0004,.0088) for a,b in FQ],[tuple(range(n_,2*n_))]+[(i,(i+1)%n_,n_+(i+1)%n_,n_+i) for i in range(n_)],TR_,.0016,4,mirror=False))
p=loc(0,.0140,.0084); fc.append(rod(p,p+nt_*.0012,.0072,BLK,32)); p=loc(0,.0140,.0094); fc.append(rod(p,p+nt_*.0007,.0052,TR_,32))
join("fuel_cap",fc)
ff=[rod(V3(.0990,-.112,-.2820),V3(.0990,.112,-.2820),.0135,FR,32),rod(V3(.0480,-.124,-.3140),V3(.0480,.112,-.3140),.0100,FR,28)]+[drape("shoe",[(.1150,-.2680),(.0880,-.2680),(.0380,-.3000),(.0330,-.3220),(.0600,-.3280),(.1120,-.3000)],[],.0090,FR,s,lambda x,z:.1080,.0020,.006) for s in(1,-1)]; join("frame_foot",ff)
join("seat_pillion",PS)
for o in bpy.data.objects:
    if o.type!="MESH" or o.name.startswith("scan_") or not o.data.materials: continue
    ms={m.name for m in o.data.materials if m}
    if o.data.uv_layers: o.data.uv_layers[0].active_render=True; o.data.uv_layers.active_index=0
    if ms&{"livery_gloss","livery_satin","livery_matte"}:
        liveryuv(o)
        if o.name=="tank_top":      # the side panel's lettering stops at its edge: whatever runs down behind it stays in the tank's colour
            for l in o.data.loops:
                c=o.data.vertices[l.vertex_index].co; z=max(c.z,float(np.interp(c.x,[-.26,-.20,-.09,.045,.09],[.318,.304,.290,.312,.285]))+.012); T_=(z-LV["Z0"])/(LV["Z1"]-LV["Z0"]); u_=o.data.uv_layers[0].data[l.index].uv; u_[0]=(max(c.x,-.252)-LV["X0"])/(LV["X1"]-LV["X0"]); u_[1]=min(.5+.5*T_,.998) if u_[1]>.5 else min(.5*T_,.498)
        if o.name=="shroud":      # the drawing's tank colour starts at this line: the panel stays below it
            for l in o.data.loops:
                c=o.data.vertices[l.vertex_index].co
                if c.x>-.2620:
                    zz=min(c.z,float(np.interp(c.x,[-.261,-.199,-.107,-.085,.047,.085,.12],[.313,.298,.2795,.279,.302,.268,.264]))-.0040); T_=(zz-LV["Z0"])/(LV["Z1"]-LV["Z0"]); u_=o.data.uv_layers[0].data[l.index].uv; u_[1]=.5+.5*T_ if u_[1]>.5 else .5*T_
        if o.name=="side_panel":      # the tank panel's orange stops short of this part
            for l in o.data.loops:
                c=o.data.vertices[l.vertex_index].co; o.data.uv_layers[0].data[l.index].uv[0]=(max(c.x,.0160+max(0,c.z-.080)*.676)-LV["X0"])/(LV["X1"]-LV["X0"])
        if o.name=="tail_side":      # the frame cover is one plain colour: take it from the middle of its own area in the drawing
            for p in o.data.polygons:
                if o.data.materials[p.material_index].name=="livery_satin":
                    t_=(.165-LV["Z0"])/(LV["Z1"]-LV["Z0"]); [setattr(o.data.uv_layers[0].data[l],"uv",((.385-LV["X0"])/(LV["X1"]-LV["X0"]),.5+.5*t_ if p.center.y>0 else .5*t_)) for l in p.loop_indices]
        if o.name in("shroud_band","shroud_lip"): [setattr(l,"uv",(.012,.030)) for l in o.data.uv_layers[0].data]
    elif not o.data.uv_layers and ms&{"seat_cover","trim_black"}:
        k=.075 if "seat_cover" in ms else .060; U=o.data.uv_layers.new(name="UVMap"); me=o.data
        for p in me.polygons:
            a=max(range(3),key=lambda i:abs(p.normal[i])); i,j=[q for q in(0,1,2) if q!=a]
            for l in p.loop_indices: c=me.vertices[me.loops[l].vertex_index].co; U.data[l].uv=(c[i]/k,c[j]/k)
for m,f,st in((M_["seat"],"grain_seat.png",.55),):
    nt__=m.node_tree; im=nt__.nodes.new("ShaderNodeTexImage"); im.image=bpy.data.images.load(os.path.abspath("tex/"+f)); im.image.colorspace_settings.name="Non-Color"; nn__=nt__.nodes.new("ShaderNodeNormalMap"); nn__.inputs["Strength"].default_value=st; nt__.links.new(im.outputs[0],nn__.inputs["Color"]); nt__.links.new(nn__.outputs[0],next(n for n in nt__.nodes if n.type=="BSDF_PRINCIPLED").inputs["Normal"])

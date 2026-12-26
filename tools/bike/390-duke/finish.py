# finish.py: fuel cap, frame foot, last scraps of the scan, paint coordinates and surface grain
fc=[]; Cc=np.array([-.1570,0,0])
_cv=_B.FromPolygons([v.co.copy() for v in CV.data.vertices],[tuple(p.vertices) for p in CV.data.polygons]); hz=lambda x,y:_cv.ray_cast(_V((x,y,1)),_V((0,0,-1)))[0]; q0,q1,q2=hz(-.198,.004),hz(-.116,.004),hz(-.157,.040); nt_=(q1-q0).cross(q2-q0).normalized(); nt_=nt_ if nt_.z>0 else -nt_; nt_.y=0; nt_.normalize(); cc_=hz(-.157,.004); cc_.y=0
TRN=lambda prof,m,sg=72:turned([(r,h) for r,h in prof],cc_,nt_,m,sg)
fc+=[TRN([(.0500,-.0060),(.0500,.0030),(.0485,.0045),(.0440,.0050),(.0425,.0040)],TR_),TRN([(.0425,.0040),(.0415,.0030),(.0405,.0032),(.0400,.0085),(.0385,.0100),(.0330,.0104),(.0318,.0092),(0,.0092)],BLK)]
bc=basis(nt_); loc=lambda a,b,h:cc_+nt_*h+V3(0,1,0)*a+V3(0,1,0).cross(nt_)*b
for k in(0,1): sg_=1 if k else -1; T3=[loc(a,b*1.0,h) for h in(.0088,.0112) for a,b in((-.022*sg_,-.004*sg_),(.022*sg_,-.004*sg_),(0*sg_,-.027*sg_))]; fc.append(cage("cap",T3,[(3,4,5),(0,1,4,3),(1,2,5,4),(2,0,3,5)],BLK,.0010,3,mirror=False))
for k in range(6): a=k*pi/3+.3; p=loc(.0460*math.cos(a),.0460*math.sin(a),.0046); fc.append(rod(p,p+nt_*.0012,.0021,BL_,14))
join("fuel_cap",fc)
ff=[rod(V3(.0990,-.112,-.2820),V3(.0990,.112,-.2820),.0135,FR,32),rod(V3(.0480,-.124,-.3140),V3(.0480,.112,-.3140),.0100,FR,28)]+[drape("shoe",[(.1150,-.2680),(.0880,-.2680),(.0380,-.3000),(.0330,-.3220),(.0600,-.3280),(.1120,-.3000)],[],.0090,FR,s,lambda x,z:.1080,.0020,.006) for s in(1,-1)]; join("frame_foot",ff)
join("seat_pillion",PS)
for o in bpy.data.objects:
    if o.type!="MESH" or o.name.startswith("scan_") or not o.data.materials: continue
    ms={m.name for m in o.data.materials if m}
    if ms&{"livery_gloss","livery_satin"}:
        liveryuv(o)
        if o.name=="shroud":      # the thin edge that faces up carries no lettering
            for p in o.data.polygons:
                if p.normal.z>.40 and p.center.z>_zc(p.center.x)+.012 and p.center.x<-.14: [setattr(o.data.uv_layers[0].data[l],"uv",(.012,.030)) for l in p.loop_indices]
        if o.name=="shroud_band": [setattr(l,"uv",(.012,.030)) for l in o.data.uv_layers[0].data]
    elif not o.data.uv_layers and ms&{"seat_cover","trim_black"}:
        k=.075 if "seat_cover" in ms else .060; U=o.data.uv_layers.new(name="UVMap"); me=o.data
        for p in me.polygons:
            a=max(range(3),key=lambda i:abs(p.normal[i])); i,j=[q for q in(0,1,2) if q!=a]
            for l in p.loop_indices: c=me.vertices[me.loops[l].vertex_index].co; U.data[l].uv=(c[i]/k,c[j]/k)
for m,f,st in((M_["seat"],"grain_seat.png",.55),):
    nt__=m.node_tree; im=nt__.nodes.new("ShaderNodeTexImage"); im.image=bpy.data.images.load(os.path.abspath("tex/"+f)); im.image.colorspace_settings.name="Non-Color"; nn__=nt__.nodes.new("ShaderNodeNormalMap"); nn__.inputs["Strength"].default_value=st; nt__.links.new(im.outputs[0],nn__.inputs["Color"]); nt__.links.new(nn__.outputs[0],next(n for n in nt__.nodes if n.type=="BSDF_PRINCIPLED").inputs["Normal"])

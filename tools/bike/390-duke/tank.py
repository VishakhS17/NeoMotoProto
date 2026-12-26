# tank.py: tank cover and side shrouds, two separate panels with a real gap. Corners read off the measuring grid
SRC=[bpy.data.objects["scan_"+k] for k in("paint","trim","stripe","panel","seat") if "scan_"+k in bpy.data.objects]
t=Facets(SRC,h=.007); P_,K_=M_["paint"],M_["trim"]
t.pts("R",a=(.1000,.2510),b=(.0520,.2950),s1=(-.1500,.2865),c=(-.2300,.3085),d=(-.2560,.2985),e=(-.4870,.1640),e2=(-.5270,.1340),f=(-.5810,.0560),g=(-.6110,.0050),g2=(-.6010,-.0045),k=(-.3040,.0895),m=(.0760,.2370),n=(-.0230,.0790),l=(-.0080,.0850),ap=(-.1900,.2290))
t.edge("b","s1",[(-.0330,.2800),(-.0670,.2720),(-.1130,.2755)],deg=5); t.edge("s1","c",[(-.1900,.2990)]); t.edge("d","e",[(-.3000,.2715),(-.4000,.2130)],deg=4); t.edge("e2","f",[(-.5600,.0890)])
t.edge("g2","k",[(-.5000,.0270),(-.4000,.0575)]); t.edge("k","n",[(-.2670,.1090),(-.2130,.1200),(-.1670,.1220),(-.1270,.1065),(-.0730,.0840)],deg=5); t.edge("l","a",[(.0200,.1290),(.0470,.1630)],smooth=False)
t.edge("m","n",[(.0060,.1330)],smooth=False); t.edge("ap","k",[(-.2330,.1800),(-.2730,.1300)]); t.edge("ap","e2",[(-.3000,.1970),(-.4150,.1620)])
t.patch("chamfer",["a","m","n","l"],P_,ell=.01)
t.patch("side",["a","b","s1","c","d","e","e2","ap","k","n","m"],P_,ell=.010)
t.patch("plate",["ap","e2","f","g","g2","k"],P_,ell=.016)
SHR=t.build("shroud")
def on_(o,x,z,s=1,d=0): h=_B.FromPolygons([v.co.copy() for v in o.data.vertices],[tuple(p.vertices) for p in o.data.polygons]) if not isinstance(o,_B) else o; r=h.ray_cast(_V((x,s*1.5,z)),_V((0,-s,0))); return np.array(r[0]+r[1]*(d if r[1].y*s>0 else -d))
_bv=_B.FromPolygons([v.co.copy() for v in SHR.data.vertices],[tuple(p.vertices) for p in SHR.data.polygons]); VQ=[(-.3150,.1555),(-.3310,.1505),(-.3640,.0850),(-.3555,.0815)]      # the slot: dark throat, with one lit wall
_L=[np.array(VQ[0])+(np.array(VQ[3])-VQ[0])*t_ for t_ in np.linspace(0,1,9)]; _Rr=[np.array(VQ[1])+(np.array(VQ[2])-VQ[1])*t_ for t_ in np.linspace(0,1,9)]
SLOT=ribbon("vent",[[on_(_bv,*(a*(1-u)+b*u),1,.0007) for a,b in zip(_L,_Rr)] for u in(0,.36,1)],M_["case_hole"] if "case_hole" in M_ else M_["trim"])

q=Facets(SRC,h=.007); G=.0028
q.pts("R",a=(.1000,.2510+G),b=(.0520+.0015,.2950+G),s1=(-.1500,.2865+G)); q.pts("T",q3=(-.2290,.1625),c2=(-.2325,.2045))
q.P["A0"]=("T",(.0985,0,.2600)); q.P["C0"]=("T",(-.0790,0,.4100))
q.edge("a","b"); q.edge("b","s1",[(-.0330,.2800+G),(-.0670,.2720+G),(-.1130,.2755+G)],deg=5)
q.edge("A0","C0",[(.0800,0,.3010),(.0500,0,.3480),(.0100,0,.3800),(-.0400,0,.4010)],soft=True); q.edge("a","A0",[(.1000,.0300,.2585)]); q.P["q1"]=("T",(-.2130,.1455,.3530)); q.edge("C0","q1",[(-.0850,.0300,.4080),(-.1040,.0750,.3990),(-.1430,.1160,.3830)]); q.edge("q1","q3",view="T"); q.edge("q3","c2",[(-.2460,.1880)],view="T"); q.edge("s1","c2",[(-.1950,.2140)],view="T")
q.patch("top",["A0","C0","q1","q3","c2","s1","b","a"],P_,view=(0,.72,.69),ell=.011)
TK=q.build("tank_top")

# folded band along the shroud's top edge
def path(o,*k): return np.vstack([ (o.E[(a,b)]["p"] if (a,b) in o.E else o.E[(b,a)]["p"][::-1])[(1 if i else 0):] for i,(a,b) in enumerate(k)])
top_=path(t,("d","e"),("e","e2"),("e2","f")); n=len(top_); w=np.interp(np.arange(n),[0,4,n*.75,n-1],[.010,.0145,.0125,.006]); up=np.interp(np.arange(n),[0,n*.8,n-1],[.0055,.0045,.001])
i1=top_+np.stack([w*0,-w*.25,up*.45],1); i2=top_+np.stack([w*0,-w,up],1); i3=i2+(0,-.002,-.010); BAND=ribbon("shroud_band",[top_,i1,i2,i3],P_)
# black inner wing between the band and the tank
zt=lambda x,y,d=.3: (lambda r:d if r is None else r)(q.samp(frame_("T"),x,y))
_a=np.array(q.C["c2"]); _b=np.array(q.C["q1"]); inn=[(-.213,.1455,.3000),(-.3000,.1330,.262),(-.4250,.1500,.178),(-.5000,.1540,.112),(-.5650,.1560,.060)]; out=np.vstack([[t.C["s1"]+(0,-.020,-.014),t.C["c"]+(0,-.010,-.006)],i3]); inn=[(-.150,.1100,.2900)]+inn
mid=crv(out,48)*.5+crv(inn,48)*.5+(0,0,-.006); DOT=mat('insert_dots',(24,24,26),0,.50); _t=DOT.node_tree; _i=_t.nodes.new('ShaderNodeTexImage'); _i.image=teximg('dots_n.png',True); _k=_t.nodes.new('ShaderNodeNormalMap'); _k.inputs[0].default_value=.9; _t.links.new(_i.outputs[0],_k.inputs[1]); _t.links.new(_k.outputs[0],next(n for n in _t.nodes if n.type=='BSDF_PRINCIPLED').inputs['Normal']); WG=skin_("tank_wing",[out,mid,inn],DOT,48,6)
# black centre cover with a shallow raised deck, and the fuel cap
u=Facets(SRC,h=.007,lip=.006); O_=[tuple(map(float,p)) for p in q.E[("C0","q1")]["p"]]; o_=[(x-.0030,y*.975,z+.0008) for x,y,z in O_]; 
u.pts("T",f2=(-.2640,.1030),d1=(-.2520,.0960)); u.P["f0"]=("T",(-.2640,0,.3830)); u.P["d0"]=("T",(-.0960,0,.4150))
u.edge("d0","d1",[(-.1010,.0350),(-.1230,.0660),(-.1700,.0880),(-.2150,.0950)],view="T"); u.edge("f2","d1",view="T"); u.edge("f2","f0",view="T"); u.edge("f0","d0",[(-.2000,0,.4060),(-.1500,0,.4140)],soft=True); 
u.patch("deck",["d0","d1","f2","f0"],K_,view="T",ell=.03); CV=u.build("tank_cover")
_in=np.vstack([u.E[("d0","d1")]["p"],u.C["f2"][None]]); _ot=np.vstack([np.array(o_)*(1,1,1),[(-.2550,.1400,.3150),(-.3010,.1345,.2680)]]); _ot[0][1]=0; _in[0][1]=0; _a1=crv(_in,60)+(0,0,.0020); _b1=crv(_ot,60); FL=skin_("tank_flank",[_a1,_a1*.5+_b1*.5+(0,0,.004),_b1,_b1+(0,-.002,-.012)],K_,60,5,crease=(2,))
# radiator side covers
r_=Facets(SRC+[bpy.data.objects["scan_"+k] for k in("dark","guard") if "scan_"+k in bpy.data.objects],h=.008,lip=.010,fil=.0014)
r_.pts("R",a=(-.3450,.0740),b=(-.2910,-.0720),c=(-.3000,-.0800),c2=(-.3160,-.0805),d=(-.3830,-.0815),e=(-.4010,-.0700),f=(-.4980,.0260),g=(-.3700,.0680))
r_.edge("c2","g",[(-.3420,-.0050)]); r_.edge("f","g",smooth=False)
r_.patch("bevel",["a","b","c","c2","g"],K_,ell=.02); r_.patch("face",["c2","d","e","f","g"],K_,ell=.02); RC=r_.build("radiator_cover")

print("INFO cover",{n:[round(float(x),4) for x in c] for n,c in u.C.items()})
retire([SHR,TK,BAND,WG,CV,FL,RC],("paint","trim","stripe","panel","dark","guard"),.016)
for n_ in("paint","stripe"):
    o_x=bpy.data.objects["scan_"+n_]; bm=bmesh.new(); bm.from_mesh(o_x.data); K=[f for f in bm.faces if -.66<f.calc_center_median().x<.112 and f.calc_center_median().z>-.02 and (n_=="paint" or f.calc_center_median().x<.02)]; bmesh.ops.delete(bm,geom=K,context="FACES"); bm.to_mesh(o_x.data); bm.free()
# the lettered strip above the shroud's crease: the scan leaned it 45 degrees outward, the photos show about 25. Everything on that edge follows
_zc=lambda x:np.interp(x,[-.527,-.415,-.300,-.190],[.134,.162,.197,.229])
def _D(x,z,y):
    h=np.clip(z-_zc(x),0,None); e=np.clip((-.125-x)/.105,0,1); e=e*e*(3-2*e); g=np.clip((np.abs(y)-.110)/.080,0,1); g=g*g*(3-2*g); return .56*h*e*g*np.sign(y)
def lean(o):
    me=o.data; n=len(me.loops); c=np.empty(n*3,np.float32); me.corner_normals.foreach_get("vector",c); N=c.reshape(-1,3).astype(float); vi=np.empty(n,np.int32); me.loops.foreach_get("vertex_index",vi); v=np.empty(len(me.vertices)*3,np.float32); me.vertices.foreach_get("co",v); v=v.reshape(-1,3).astype(float)
    fc=np.empty(len(me.polygons)*3,np.float32); me.polygons.foreach_get("center",fc); lt=np.empty(len(me.polygons),np.int32); me.polygons.foreach_get("loop_total",lt); p=np.repeat(fc.reshape(-1,3).astype(float),lt,0); e=5e-4; f=lambda q:q[:,1]-_D(q[:,0],q[:,2],q[:,1]); d=[(f(p+np.eye(3)[k]*e)-f(p-np.eye(3)[k]*e))/(2*e) for k in range(3)]
    M=np.stack([N[:,0]-d[0]/d[1]*N[:,1],N[:,1]/d[1],N[:,2]-d[2]/d[1]*N[:,1]],1); M/=np.linalg.norm(M,axis=1,keepdims=True); v[:,1]=f(v); me.vertices.foreach_set("co",v.astype(np.float32).ravel()); me.update(); me.normals_split_custom_set(M.tolist())
for o in(SHR,TK,BAND,WG,FL): lean(o)
# the side panel's edge beside the tank and seat: one steady line instead of the scan's wobble, with a rolled lip that turns in to the tank
_e0=path(t,("c","s1"),("s1","b"),("b","a"),("a","l")).astype(float); _e0[:,1]-=_D(_e0[:,0],_e0[:,2],_e0[:,1]); _q=np.r_[0,np.cumsum(np.linalg.norm(np.diff(_e0,axis=0),axis=1))]; _T=np.linspace(0,_q[-1],260); _e=np.stack([np.interp(_T,_q,_e0[:,k]) for k in range(3)],1)
def _sm(v,s): r=int(3*s/_T[1])+1; w=np.exp(-.5*(np.arange(-r,r+1)*_T[1]/s)**2); return np.convolve(np.r_[2*v[0]-v[r:0:-1],v,2*v[-1]-v[-2:-r-2:-1]],w/w.sum(),"valid")
_s=np.stack([_sm(_e[:,0],.007),_sm(_e[:,1],.016),_sm(_e[:,2],.007)],1); _k=np.exp(-(np.linalg.norm(_e-_e[int(np.linalg.norm(_e[:,[0,2]]-(.1000,.2510),axis=1).argmin())],axis=1)/.012)**2)[:,None]; _s=_s*(1-_k)+_e*_k; print("INFO panel edge moved at most",round(1030*float(np.linalg.norm(_s-_e,axis=1).max()),1),"mm")
_c=np.empty(len(SHR.data.loops)*3,np.float32); SHR.data.corner_normals.foreach_get("vector",_c); _c=_c.reshape(-1,3).tolist()
for v in SHR.data.vertices:
    sg=1 if v.co.y>0 else -1; p=np.array([v.co.x,abs(v.co.y),v.co.z]); d=np.linalg.norm(_e-p,axis=1); i=int(d.argmin())
    if d[i]<.030: h=(1-d[i]/.030)**2*(_s[i]-_e[i]); v.co=(p[0]+h[0],sg*(p[1]+h[1]),p[2]+h[2])
SHR.data.update(); SHR.data.normals_split_custom_set(_c)
_t=np.gradient(_s,axis=0); _i=np.stack([-_t[:,2],_t[:,0]],1); _i/=np.linalg.norm(_i,axis=1,keepdims=True); _i*=np.sign(((np.array([-.06,.20])-_s[:,[0,2]])*_i).sum(1,keepdims=True)); _i=np.stack([_sm(_i[:,0],.004),0*_i[:,0],_sm(_i[:,1],.004)],1)
for v in SHR.data.vertices:      # nothing of the panel stands proud of that line
    p=np.array([v.co.x,abs(v.co.y),v.co.z]); d=np.linalg.norm(_s-p,axis=1); i=int(d.argmin())
    if d[i]<.012 and 3<i<200 and (p-_s[i])@_i[i]<-.0002: v.co=(_s[i,0],math.copysign(_s[i,1],v.co.y),_s[i,2])
SHR.data.update(); SHR.data.normals_split_custom_set(_c)
LIP_LINE=_s.copy(); _w=1+2.0*np.clip((_s[:,0]-.055)/.035,0,1)
_r=lambda a,y:_s+_i*a+np.stack([0*_w,-y*_w,0*_w],1); LIP=ribbon("shroud_lip",[_r(.0004,-.0003),_r(-.0011,.0008),_r(-.0012,.0028),_r(-.0002,.0044),_r(.0110,.0056)],P_); LIP.data.set_sharp_from_angle(angle=math.radians(70))
_m=WG.data; _u=_m.uv_layers.get("UVMap") or _m.uv_layers.new(name="UVMap")
for p in _m.polygons:      # dots laid along the insert, same size everywhere
    for l in p.loop_indices: c=_m.vertices[_m.loops[l].vertex_index].co; _u.data[l].uv=((c.x*.86-c.z*.51)/.0085,abs(c.y)*1.15/.0085)
exec(open("tank2.py").read(),globals())

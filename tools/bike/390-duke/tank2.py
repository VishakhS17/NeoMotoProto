# tank2.py: the fuel tank and its black cover as subdivision cages, measured off the side photos on the ruler (trul.py) and the rider's view photos.
# Replaces the smooth panels tank.py fitted to the scan. Lines run front to back: centre, edge of the flat top, shoulder, ridge, scoop, side panel line, tuck
def subd(name,G,m,cj={},ci={},lev=3,fit=5,close=False):      # G[j][i] points of the +y half, j=0 on the centre line. cj/ci: crease per line, 0 soft to 1 sharp
    nj,ni=len(G),len(G[0]); T=np.array(G,float); T[0,:,1]=0; P=T.copy(); V=lambda Q:[tuple(Q[j,i]) for j in range(nj) for i in range(ni)]+[(Q[j,i,0],-Q[j,i,1],Q[j,i,2]) for j in range(1,nj) for i in range(ni)]
    a=lambda j,i:j*ni+i; b=lambda j,i:i if j==0 else (nj+j-1)*ni+i
    F=[(a(j,i),a(j,i+1),a(j+1,i+1),a(j+1,i)) for j in range(nj-1) for i in range(ni-1)]+[(b(j,i),b(j+1,i),b(j+1,i+1),b(j,i+1)) for j in range(nj-1) for i in range(ni-1)]
    for k in range(fit+1):
        me=bpy.data.meshes.new(name); me.from_pydata(V(P),[],F); me.update(); at=me.attributes.new("crease_edge","FLOAT","EDGE")
        for e in me.edges:
            (j0,i0),(j1,i1)=[((v//ni,v%ni) if v<nj*ni else ((v-nj*ni)//ni+1,v%ni)) for v in e.vertices]; at.data[e.index].value=cj.get(j0,0) if j0==j1 else ci.get(i0,0) if i0==i1 else 0
        o=bpy.data.objects.new(name,me); col.objects.link(o); s=o.modifiers.new("s","SUBSURF"); s.levels=lev; s.subdivision_type="CATMULL_CLARK"; dg=bpy.context.evaluated_depsgraph_get(); dg.update(); r=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o)
        if k==fit: break
        R=np.array([r.vertices[i].co[:] for i in range(nj*ni)]).reshape(nj,ni,3); P+=(T-R)*.85; P[0,:,1]=0
    print("INFO subd",name,"off by at most",round(1030*float(np.abs(T-R).max()),2),"mm")
    for x in list(r.attributes):
        if x.name.startswith("crease"): r.attributes.remove(x)
    r.materials.clear(); r.materials.append(m); o=bpy.data.objects.new(name,r); col.objects.link(o); r.polygons.foreach_set("use_smooth",[True]*len(r.polygons))
    if sum(p.normal.z*p.area for p in r.polygons)<0: r.flip_normals()
    return o
for o_ in(TK,CV,FL): bpy.data.objects.remove(o_)
_ps=_B.FromPolygons([v.co.copy() for v in SHR.data.vertices],[tuple(p.vertices) for p in SHR.data.polygons])
def inside(p,g=.0040):      # keep a point just behind the side panel
    r=_ps.ray_cast(_V((p[0],.6,p[2])),_V((0,-1,0))); return p if r[0] is None or r[0].y<.03 else (p[0],min(p[1],r[0].y-g),p[2])
EDGE_=[(-.0940,0,.4240),(-.1020,.0450,.4205),(-.1350,.0720,.4085),(-.1830,.1060,.3880),(-.2360,.1500,.3540),(-.2560,.1580,.3260)]      # where the black cover meets the paint
J=[[EDGE_[0],(-.0750,0,.4232),(-.0450,0,.4120),(-.0050,0,.3940),(.0350,0,.3700),(.0580,0,.3410),(.0770,0,.3060),(.0905,0,.2630),(.0900,0,.2200)],
   [EDGE_[1],(-.0800,.0460,.4190),(-.0460,.0465,.4078),(-.0060,.0465,.3892),(.0330,.0460,.3645),(.0555,.0460,.3352),(.0740,.0465,.3010),(.0870,.0475,.2590),(.0860,.0470,.2150)],
   [EDGE_[2],(-.1110,.0850,.4000),(-.0660,.0850,.3885),(-.0200,.0760,.3745),(.0240,.0680,.3535),(.0470,.0640,.3240),(.0650,.0625,.2900),(.0790,.0620,.2500),(.0770,.0610,.2050)],
   [EDGE_[3],(-.1600,.1360,.3710),(-.1110,.1290,.3660),(-.0580,.1080,.3690),(-.0040,.0860,.3680),(.0320,.0745,.3420),(.0540,.0695,.3040),(.0780,.0665,.2540),(.0730,.0650,.2000)],
   [EDGE_[4],(-.2080,.1850,.3360),(-.1560,.1830,.3370),(-.0960,.1540,.3460),(-.0380,.1155,.3580),(.0040,.0920,.3420),(.0400,.0770,.3040),(.0720,.0705,.2540),(.0670,.0690,.1960)],
   [EDGE_[5],(-.2170,.1960,.3160),(-.1600,.1830,.3070),(-.1000,.1440,.3040),(-.0420,.1080,.3200),(.0010,.0895,.3180),(.0350,.0770,.2920),(.0660,.0715,.2470),(.0610,.0700,.1920)],
   [(-.2560,.1700,.3060),(-.2210,.2060,.2980),(-.1580,.1960,.2800),(-.1000,.1560,.2690),(-.0450,.1260,.2720),(-.0020,.1010,.2820),(.0280,.0850,.2720),(.0600,.0720,.2380),(.0550,.0710,.1880)],
   [(-.2540,.1680,.2860),(-.2210,.2010,.2760),(-.1580,.1900,.2540),(-.1000,.1500,.2420),(-.0460,.1200,.2440),(-.0060,.0950,.2500),(.0200,.0800,.2440),(.0520,.0690,.2180),(.0480,.0680,.1800)]]
for j in(3,4,5): J[j]=[inside(p,.0030) if i>5 else p for i,p in enumerate(J[j])]
for j in(6,7): J[j]=[inside(p,.0040+.004*(j-6)) for p in J[j]]
# the tank is painted metal with a matte finish; the DUKE side panels are gloss plastic
MT=mat("livery_matte",(255,104,8),0,.60); _q=MT.node_tree.nodes.new("ShaderNodeTexImage"); _q.image=bpy.data.images.load(os.path.abspath(f"tex/livery-{LIV}.png")); MT.node_tree.links.new(_q.outputs[0],next(n for n in MT.node_tree.nodes if n.type=="BSDF_PRINCIPLED").inputs["Base Color"]); M_["matte"]=MT
TK=subd("tank_top",J,MT,cj={1:.34,4:.16},ci={4:.14,0:1,7:.10})
# the tank never swells past the side panel: it stays a hair behind it, and eases out above the panel's edge
_nb=0; _nd=np.zeros(len(TK.data.vertices))
for v in TK.data.vertices:
    p=np.array([v.co.x,abs(v.co.y),v.co.z]); d=np.hypot(_s[:,0]-p[0],_s[:,2]-p[2]); i=int(d.argmin()); lim=9.
    if p[0]<-.20: continue
    q=_ps.ray_cast(_V((p[0],.6,p[2])),_V((0,-1,0)))[0]
    if q is not None and q.y>.03: lim=q.y-.0026
    elif d[i]<.030: lim=_s[i,1]-.0026+.9*d[i]+10*d[i]**2
    if p[1]>lim: _nd[v.index]=p[1]-lim; _nb+=1
_ed=np.array([e.vertices[:] for e in TK.data.edges]); _kn=np.bincount(_ed.ravel(),minlength=len(_nd)); _dd=_nd.copy()
for _ in range(60): _a=np.bincount(_ed[:,0],_dd[_ed[:,1]],len(_nd))+np.bincount(_ed[:,1],_dd[_ed[:,0]],len(_nd)); _dd=np.maximum(_nd,_a/_kn)      # let the push fade out so it leaves no dent
for v in TK.data.vertices:
    if abs(v.co.y)>.02: v.co.y-=math.copysign(_dd[v.index],v.co.y)
TK.data.update(); print("INFO tank points eased behind the panel",_nb)
# black cover: tucked under the paint, a rolled edge, up to a horn each side of the cap, and down again to a flat round the cap ring
cap_=lambda a,r=.0550:(-.1570+r*math.cos(math.radians(a)),r*math.sin(math.radians(a)),.4235+.18*r*math.cos(math.radians(a))-.0010); E_=EDGE_; CK=6
C0=[(x-.0010,y*.985,z-.0120) for x,y,z in E_]+[(-.2620,.1540,.2920)]; C1=[(x-.0016,y*.988,z+.0014) for x,y,z in E_]+[(-.2660,.1530,.3000)]
C2=[(-.0952,0,.4300),(-.1070,.0425,.4276),(-.1400,.0675,.4180),(-.1900,.0985,.4010),(-.2400,.1300,.3760),(-.2700,.1360,.3450),(-.2760,.1320,.3080)]
C3=[(-.0970,0,.4330),(-.1105,.0385,.4316),(-.1440,.0615,.4262),(-.1930,.0810,.4215),(-.2430,.0950,.4150),(-.2700,.1010,.3960),(-.2750,.1000,.3480)]
C4=[cap_(0),cap_(38),cap_(75),cap_(122),(-.2360,.0600,.3930),(-.2620,.0620,.3700),(-.2670,.0580,.3420)]
C5=[(-.1100,0,.4300),(-.1300,0,.4270),(-.1570,0,.4215),(-.2050,0,.4128),(-.2360,0,.3980),(-.2620,0,.3740),(-.2670,0,.3420)]
CV=subd("tank_cover",[C5,C4,C3,C2,C1,C0],K_,cj={1:.45,2:.75,3:.45,4:.9},ci={5:.55})
CAPC,CAPN=_V((-.1570,0,.4235)),_V((-.18,0,1)).normalized()
print("INFO tank2 built")

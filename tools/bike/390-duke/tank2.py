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
EDGE_=[(-.0895,0,.4238),(-.0985,.0460,.4200),(-.1330,.0745,.4080),(-.1830,.1060,.3880),(-.2360,.1500,.3540),(-.2560,.1580,.3260)]      # where the black cover meets the paint
I_=lambda x,dy=.0011,dz=-.0004:tuple(inn_at(x)-(0,dy,-dz))      # just inside the panel's folded strip
J=[[EDGE_[0],(-.0750,0,.4232),(-.0450,0,.4120),(-.0050,0,.3940),(.0350,0,.3700),(.0580,0,.3410),(.0770,0,.3060),(.0905,0,.2630),(.0900,0,.2200)],
   [EDGE_[1],(-.0800,.0460,.4190),(-.0460,.0465,.4078),(-.0060,.0465,.3892),(.0330,.0460,.3645),(.0555,.0460,.3352),(.0735,.0460,.3035),(.0875,.0445,.2600),(.0860,.0430,.2150)],
   [EDGE_[2],(-.1110,.0850,.4000),(-.0660,.0850,.3885),(-.0200,.0760,.3745),(.0240,.0680,.3535),(.0470,.0640,.3260),(.0625,.0595,.3040),(.0845,.0515,.2600),(.0830,.0500,.2100)],
   [EDGE_[3],(-.1600,.1360,.3710),(-.1110,.1290,.3660),(-.0580,.1080,.3690),(-.0040,.0860,.3680),(.0310,.0745,.3440),(.0520,.0665,.3120),(.0840,.0545,.2620),(.0830,.0535,.2060)],
   [EDGE_[4],(-.2080,.1850,.3360),(-.1560,.1830,.3370),(-.0960,.1540,.3460),(-.0380,.1155,.3580),(.0060,.0905,.3440),(.0450,.0700,.3150),(.0820,.0560,.2640),(.0815,.0550,.2020)],
   [EDGE_[5],(-.2170,.1960,.3160),(-.1600,.1830,.3080),(-.1000,.1440,.3060),(-.0420,.1090,.3180),(.0030,.0900,.3230),(.0420,.0712,.3090),I_(.0800,.0013,.0005),(.0800,.0555,.2000)],
   [(-.2575,.1645,.3070),(-.2210,.2030,.2975),I_(-.1580),I_(-.1000),I_(-.0430),I_(.0020),I_(.0410),I_(.0800,.0011),(.0790,.0555,.1990)],
   [(-.2585,.1670,.2880),(-.2210,.1980,.2760),I_(-.1580,.0160,-.0220),I_(-.1000,.0140,-.0220),I_(-.0430,.0110,-.0220),I_(.0020,.0090,-.0220),I_(.0380,.0070,-.0220),I_(.0780,.0040,-.0200),(.0770,.0540,.1900)]]
# the tank is painted metal with a matte finish; the DUKE side panels are gloss plastic
MT=mat("livery_matte",(255,104,8),0,.60); _q=MT.node_tree.nodes.new("ShaderNodeTexImage"); _q.image=bpy.data.images.load(os.path.abspath(f"tex/livery-{LIV}.png")); MT.node_tree.links.new(_q.outputs[0],next(n for n in MT.node_tree.nodes if n.type=="BSDF_PRINCIPLED").inputs["Base Color"]); M_["matte"]=MT
TK=subd("tank_top",J,MT,cj={1:.68,4:.62,6:.8},ci={0:1,4:.12,6:.25,7:.15})
# black cover: flat planes with crisp ridges. Its outline is taken from the tank's own front edge, so the joint is one even line
_ek={}
for p in TK.data.polygons:
    for ek in p.edge_keys: _ek[ek]=_ek.get(ek,0)+1
_bv2=sorted({v for ek,c in _ek.items() if c==1 for v in ek}); _bc=np.array([TK.data.vertices[v].co[:] for v in _bv2]); _pl=crv(EDGE_,80); _k=(np.linalg.norm(_bc[:,None]-_pl[None],axis=2).min(1)<.010)&(_bc[:,1]>-1e-5); _bc=_bc[_k]; _bc=_bc[np.argsort(_bc[:,1]-(_bc[:,2]-.424)*.6)]; _bc[0][1]=0; _bc=_bc[_bc[:,2]>.336]
E_=crv([tuple(p) for p in _bc[::3]]+[(-.2550,.1575,.3270),(-.2590,.1650,.3070),(-.2600,.1685,.2860)],64); print("INFO tank edge points",len(_bc))
_tg=np.gradient(E_,axis=0); _in=np.stack([-_tg[:,1],_tg[:,0],0*_tg[:,0]],1); _in/=np.linalg.norm(_in,axis=1,keepdims=True); _in*=np.sign((_in*(np.array([-.170,0,0])-E_*(1,1,0))).sum(1,keepdims=True)); _in[0]=(-1,0,0)
cap_=lambda a,r,h=0:(-.1600+r*math.cos(math.radians(a)),r*math.sin(math.radians(a)),.4235+.18*r*math.cos(math.radians(a))+h)
UPZ=np.array([0,0,1.]); fade=np.linspace(0,1,65)[:,None]
_lo=np.clip((.350-E_[:,2:3])/.018,0,1); _in=_in*(1-1.0*_lo); E_=E_+_lo*np.array([.0022,.0026,0])      # down the front corner the cover laps over the tank's edge
_lw=E_[E_[:,2]<.345][::-1]
for v in TK.data.vertices:      # the tank's hidden edge stays short of, and under, that lap
    if v.co.z<.340 and v.co.x<-.2380:
        xe=float(np.interp(v.co.z,_lw[:,2],_lw[:,0])); ye=float(np.interp(v.co.z,_lw[:,2],_lw[:,1])); g=min(1,max(0,(xe+.0040-v.co.x)/.0040)); v.co.x=max(v.co.x,xe-.0012); y_=min(abs(v.co.y),ye-.0016) if g>=1 else abs(v.co.y)-(max(0,abs(v.co.y)-(ye-.0016)))*g; v.co.y=math.copysign(y_,v.co.y)
TK.data.update()
R0=E_+_in*.0016-UPZ*.0100; R1=E_+_in*.0016+UPZ*.0018; R2=E_+_in*.0044+UPZ*.0036
RDG=crv([cap_(a,.0605,.0004) for a in(0,20,40,60,80,98)]+[(-.2050,.0705,.4190),(-.2400,.0840,.4175),(-.2700,.0975,.4085)],64); RNG=crv([cap_(a,.0565,-.0014) for a in(0,20,40,60,80,100,118)]+[(-.2060,.0570,.4040),(-.2380,.0660,.3900),(-.2660,.0740,.3760)],64)
CEN=crv([(-.1000,0,.4300),(-.1570,0,.4180),(-.2100,0,.4050),(-.2660,0,.3765)],64); RDG[0][1]=RNG[0][1]=0
DWN=np.array([-.0050,.0010,-.0520]); ROW=[R0,R1,R2,RDG,RNG,CEN]; mids=[(R2*.5+RDG*.5+UPZ*0)]; ROW=[R0,R1,R2,mids[0],RDG,RNG,CEN]; SH={1:1,2:.7,4:1,5:.6}; nr_,nc_=len(ROW),65
def cover_(name):
    Vv=[];Ff=[];idx={}
    def vid(r,c,s):
        k=(r,c,s if ROW2[r][c][1]>1e-6 else 1)
        if k not in idx: idx[k]=len(Vv); p=ROW2[r][c]; Vv.append((p[0],p[1]*k[2] if p[1]>1e-6 else 0,p[2]))
        return idx[k]
    ROW2=[np.vstack([R,[(R[-1][0]*.4-.2640*.6,R[-1][1],min(.2990,R[-1][2]-.0030))]]) for R in ROW]
    for s in(1,-1):
        for r in range(nr_-1):
            for c in range(nc_):
                q=[vid(r,c,s),vid(r,c+1,s),vid(r+1,c+1,s),vid(r+1,c,s)]; q=[v for i,v in enumerate(q) if v not in q[:i]]
                if len(q)>2: Ff.append(q if s>0 else q[::-1])
    bm=bmesh.new(); vs=[bm.verts.new(v) for v in Vv]; bm.verts.ensure_lookup_table()
    for f in Ff:
        try: bm.faces.new([vs[i] for i in f])
        except ValueError: pass
    bw=bm.edges.layers.float.new("bevel_weight_edge"); inv={v:k for k,v in idx.items()}
    for e in bm.edges:
        a,b=(inv[v.index] if v.index in inv else None for v in e.verts)
        if a and b:
            if a[0]==b[0] and a[1]<nc_ and b[1]<nc_: e[bw]=SH.get(a[0],0)
            if a[1]==b[1]==nc_-1: e[bw]=1
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces); me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    if sum(p.normal.z*p.area for p in me.polygons)<0: me.flip_normals()
    me.materials.append(K_); o=bpy.data.objects.new(name,me); col.objects.link(o); m=o.modifiers.new("b","BEVEL"); m.limit_method="WEIGHT"; m.width=.0010; m.segments=2; m.use_clamp_overlap=True; me.polygons.foreach_set("use_smooth",[True]*len(me.polygons)); w=o.modifiers.new("w","WEIGHTED_NORMAL"); w.keep_sharp=False; w.weight=60
    dg=bpy.context.evaluated_depsgraph_get(); dg.update(); r=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o); o=bpy.data.objects.new(name,r); col.objects.link(o)
    for a in[a for a in r.attributes if a.name.startswith("bevel")]: r.attributes.remove(a)
    return o
CV=cover_("tank_cover")
CAPC,CAPN=_V((-.1600,0,.4238)),_V((-.18,0,1)).normalized()
print("INFO tank2 built")

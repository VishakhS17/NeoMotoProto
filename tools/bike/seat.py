# ---------- seat options and colour-option decals. Runs after the shading bake, so the body bake is unchanged.
def mirror_uv(o,fn):
    L=o.data.uv_layers.new(name="UVMap")
    for l in o.data.loops: L.data[l.index].uv=fn(o.data.vertices[l.vertex_index].co)
def split(src,name,f):      # move the faces chosen by f(centre) into a new object
    import bmesh; a=bpy.data.objects[src]; b=a.copy(); b.data=a.data.copy(); b.name=name; b.data.name=name; col.objects.link(b); k=len(a.data.polygons); ce=np.empty(k*3,np.float32); a.data.polygons.foreach_get("center",ce); pick=f(*ce.reshape(-1,3).T); nn=np.empty(len(a.data.loops)*3,np.float32); a.data.corner_normals.foreach_get("vector",nn); nn=nn.reshape(-1,3)
    ls=np.repeat(pick,3)
    for o,keep in((a,~pick),(b,pick)):
        bm=bmesh.new(); bm.from_mesh(o.data); bm.faces.ensure_lookup_table(); bmesh.ops.delete(bm,geom=[bm.faces[i] for i in np.where(~keep)[0]],context='FACES'); bm.to_mesh(o.data); bm.free(); o.data.normals_split_custom_set(nn[np.repeat(keep,3)])
    print("INFO split",name,int(pick.sum())); return b
split("body","seat_stock",lambda x,y,z:(x>.140)&(x<.625)&(z>.187)&((np.abs(y)<.1035)|(z>.2005)))
bpy.data.objects.remove(bpy.data.objects["body"])
split("paint","cowl",lambda x,y,z:x>.40)
SC_=bpy.data.objects['seat_stock']; SC_.name='seat_scan'
# ---------- one-piece bench seat, traced from the factory side view
LTH=texmat("bench_leather","leather.png",.52,0,"leather_n.png",.55); THR=mat("bench_thread",(128,128,130),0,.7); SBASE=mat("bench_base",(15,15,16),0,.6)
_i=lambda x,P:np.interp(x,[p[0] for p in P],[p[1] for p in P]); from numpy import convolve
def smooth(P,w=.010):
    X=np.linspace(P[0][0],P[-1][0],900); Y=_i(X,P); r=int(w/(X[1]-X[0])); k=np.hanning(2*r+3)[1:-1]; k/=k.sum(); Yp=np.r_[2*Y[0]-Y[r:0:-1],Y,2*Y[-1]-Y[-2:-r-2:-1]]; return lambda x:np.interp(x,X,convolve(Yp,k,'valid'))
TOP=smooth([(.140,.2475),(.165,.2495),(.20,.252),(.24,.255),(.30,.260),(.36,.2645),(.40,.268),(.42,.271),(.44,.276),(.46,.283),(.48,.2915),(.497,.2985),(.52,.2992),(.55,.299),(.60,.297),(.66,.2925),(.70,.287),(.72,.2815),(.74,.274),(.76,.262),(.78,.243),(.795,.220),(.803,.206)],.006)
SEAM=smooth([(.140,.2355),(.25,.2340),(.35,.2325),(.40,.2350),(.43,.2385),(.45,.2440),(.47,.2520),(.49,.2610),(.51,.2645),(.60,.2640),(.68,.2625),(.72,.258),(.75,.248),(.775,.232),(.795,.212),(.803,.204)],.008)
BOT=smooth([(.140,.1765),(.20,.1770),(.35,.1810),(.50,.1850),(.60,.1885),(.70,.1935),(.75,.1965),(.803,.2030)],.02)
def HW(x):
    w=np.interp(x,[.140,.25,.40,.55,.70,.803],[.1010,.1080,.1155,.1175,.1165,.1130]); t=np.clip((x-.690)/(.8035-.690),0,1); return w*(1-t**2.5)**(1/2.2)
nS,nC=13,16
def sect(x):       # half section: bottom edge, side wall, seam, crown to the centre line
    w,b,s,t=float(HW(x)),float(BOT(x)),float(SEAM(x)),float(TOP(x)); s=min(s,t-.0004); b=min(b,s-.0005); q=min(1,w/.09); ws=w-.0125*q; P=[(w-.010*q,b-.004*q),(w-.0025*q,b-.0025*q)]
    for u in np.linspace(0,1,nS): P.append((w+(ws-w)*u**2.4+.0022*math.sin(pi*u)*q,b+(s-b)*u))
    for u in np.linspace(0,1,nC+1)[1:]: y=ws*math.cos(u*pi/2)**.92 if u<1 else 0; P.append((y,s+(t-s)*(1-(y/max(ws,1e-6))**2.5)))
    return P
xs=np.r_[np.linspace(.140,.40,36),np.linspace(.40,.56,44)[1:],np.linspace(.56,.70,20)[1:],.70+(.8033-.70)*np.sin(np.linspace(0,pi/2,30))[1:]]; V=[];F=[];UVs=[]; iS=2+nS-1
for x in xs:
    P=sect(x); full=[(-y,z) for y,z in P]+[(y,z) for y,z in P[-2::-1]]; n=len(full); g=np.r_[0,np.cumsum(np.hypot(*np.diff(np.array(full),axis=0).T))]; g-=g[n//2]
    for k,(y,z) in enumerate(full):
        V.append((float(x),y,z)); UVs.append((float(x)/.085,float(g[k])/.085))
for i in range(len(xs)-1): F+=[(i*n+j,(i+1)*n+j,(i+1)*n+j+1,i*n+j+1) for j in range(n-1)]
F+=[tuple(range(n)),tuple(range((len(xs)-1)*n,len(xs)*n))[::-1]]; F+=[(i*n,i*n+n-1,(i+1)*n+n-1,(i+1)*n) for i in range(len(xs)-1)]
sk=obj("skin",V,F,LTH,sharp=62); U=sk.data.uv_layers.new(name="UVMap")
for l in sk.data.loops: U.data[l.index].uv=UVs[l.vertex_index]
bn=[fixn(sk)]; Vn=np.array(V).reshape(len(xs),n,3)
def on(x,k,off):      # point on the skin: k counts section points from the seam towards the centre, off lifts it
    f=np.interp(x,xs,range(len(xs))); i=min(int(f),len(xs)-2); t=f-i; g=lambda j:Vector(Vn[i,j]*(1-t)+Vn[i+1,j]*t)
    j0=iS+int(math.floor(k)); r=k-math.floor(k); p=g(j0).lerp(g(j0+1),r); tx=(Vector(Vn[i+1,j0])-Vector(Vn[i,j0])); ty=g(j0+1)-g(j0); nn_=ty.cross(tx); nn_=nn_.normalized() if nn_.length>1e-12 else Vector((0,0,1)); 
    c=Vector((x,0,.21)); nn_=nn_ if nn_.dot(p-c)>0 else -nn_; return p+nn_*off
def flip(P,s): return [Vector((p.x,p.y*s,p.z)) for p in P]
def arclen(P): return np.r_[0,np.cumsum([(P[i+1]-P[i]).length for i in range(len(P)-1)])]
def stitches(P,pitch=.0046,ln=.0030,r=.00042):
    a=arclen(P); A=np.array(P); m_=int(a[-1]/pitch); V=[];F=[]
    for i in range(m_):
        s0=i*pitch+.0008; q=[Vector([np.interp(s0+d,a,A[:,c]) for c in range(3)]) for d in(0,ln/2,ln)]; d=(q[2]-q[0]).normalized(); u=d.orthogonal().normalized(); w=d.cross(u); b=len(V)
        for p,k in((q[0],.5),(q[1],1),(q[2],.5)): V+=[p+(u*math.cos(2*pi*j/4)+w*math.sin(2*pi*j/4))*r*k for j in range(4)]
        F+=[(b+4*c+j,b+4*c+(j+1)%4,b+4*c+4+(j+1)%4,b+4*c+4+j) for c in(0,1) for j in range(4)]
    return fixn(obj("st",V,F,THR,sharp=180))
X=np.linspace(.142,.7900,230)
for s in(1,-1):
    bn.append(tube("welt",flip([on(x,0,.0004) for x in X],s),.0013,LTH,8)); bn.append(stitches(flip([on(x,.0,.0004)+(on(x,1.4,.0002)-on(x,0,0)).normalized()*.0042 for x in X],s))); bn.append(stitches(flip([on(x,0,.0003)+(on(x,-1,.0)-on(x,0,0)).normalized()*.0042 for x in X],s)))
    p=Vector((.555,float(HW(.555))+.0008,.2150)); bn.append(tube("plug",flip([p+Vector((0,d,0)) for d in(-.004,.0006,.0012,.0012)],s),[.0088,.0088,.0075,.0045],SBASE,28)); bn.append(tube("plug2",flip([p+Vector((0,d,0)) for d in(-.004,.0004,.0004)],s),[.0036,.0036,.0010],BLK,16))
bnD=[]
for o in bn[1:]: c_=o.copy(); c_.data=o.data.copy(); col.objects.link(c_); bnD.append(c_)      # the quilted seat shares the seams and plugs
# seam across the crest between rider and passenger
for x0,mt in((.4935,0),(.4892,1),(.4978,1)):
    P=[on(x0,k,.0003) for k in np.linspace(0,nC-.001,40)]; P=[Vector((p.x,-abs(p.y),p.z)) for p in P]+[Vector((p.x,abs(p.y),p.z)) for p in P[::-1]]; P=[p for i,p in enumerate(P) if i==0 or (p-P[i-1]).length>1e-6]; bn.append(stitches(P) if mt else tube("welt",P,.0012,LTH,8))
# moulded base the cushion sits on
rx=np.linspace(.146,.794,70); q=[(float(x),-float(HW(x))*.965) for x in rx]; q=q+[(x,-y) for x,y in q[::-1]]; V=[(x,y,float(BOT(x))+dz) for dz in(-.0085,.002) for x,y in q]; m_=len(q); bn.append(fixn(obj("base",V,[tuple(range(m_))[::-1],tuple(range(m_,2*m_))]+[(i,(i+1)%m_,m_+(i+1)%m_,m_+i) for i in range(m_)],SBASE,sharp=40)))
o=bn[-1]; c_=o.copy(); c_.data=o.data.copy(); col.objects.link(c_); bnD.append(c_)
if any(o.data.color_attributes for o in bpy.data.objects if o.type=='MESH'):
    pass
SB=join("seat_bench",bn)
exec(open("diamond.py").read())
exec(open("seat1.py").read())
# ---------- decal patches for the colour options (textures are swapped in by the page)
MK=texmat("decal_mark","lettering.png",.3,0,alpha=True,ext='EXTEND',coat=1); P12=texmat("decal_panel","panel-120.png",.35,.3,alpha=True,ext='EXTEND'); CRE=texmat("decal_crest","crest-120.png",.3,.4,alpha=True,ext='EXTEND',coat=1); EMB=texmat("emblem_brass","emblem.png",.30,.9)
decal("paint","mark",MK,(-.190,.2560),.1700,.1160,.07); decal("panels","panel120",P12,(.2850,.0800),.1330,.0944,.12,.0006); join("body",[bpy.data.objects["frame"],bpy.data.objects["panels"]])
me=bpy.data.objects["paint"].data; T_=[bpy.data.objects["paint"]]*2; from mathutils.bvhtree import BVHTree; dg=bpy.context.evaluated_depsgraph_get(); bv=BVHTree.FromObject(T_[0],dg)
gx=np.linspace(-.0854,.0754,60); gy=np.linspace(-.0498,.0498,38); V=[];ok_=True
for x in gx:
    for y in gy: h=bv.ray_cast(Vector((x,y,.6)),Vector((0,0,-1))); V.append(h[0]+h[1]*.0006)
F=[(i*38+j,(i+1)*38+j,(i+1)*38+j+1,i*38+j+1) for i in range(59) for j in range(37)]; o=obj("crest",V,F,CRE,sharp=180); o.data.polygons[0].normal.z<0 and o.data.flip_normals(); mirror_uv(o,lambda v:(v.y/.0996+.5,(.0754-v.x)/.1608))
V=[(-.6833+.3396*math.cos(a)-.0*y,y,-.2384+(.3396-.0250*(abs(y)/.0635)**2.4)*math.sin(a)) for a in np.radians(np.linspace(96.4,103.6,14)) for y in np.linspace(-.021,.021,16)]; F=[(i*16+j,(i+1)*16+j,(i+1)*16+j+1,i*16+j+1) for i in range(13) for j in range(15)]; o=obj("guard_tag",V,F,MK,sharp=180); o.data.polygons[0].normal.z<0 and o.data.flip_normals(); mirror_uv(o,lambda v:(.5-v.y/.042,1-(math.degrees(math.atan2(v.z+.2384,v.x+.6833))-96.4)/7.2))
for n_ in('mark_left','mark_right','logo_left','logo_right','crest'): fair_apply(bpy.data.objects[n_],'tank',move=False,z0=.1,z1=.11)
for s,sd in((-1,"left"),(1,"right")):
    h=bv.ray_cast(Vector((-.198,s*.5,.2490)),Vector((0,-s,0))); n_=h[1] if h[1].y*s>0 else -h[1]; pp=[bv.ray_cast(Vector((-.198+.030*a,s*.5,.2490+.030*b)),Vector((0,-s,0)))[0] for a,b in((-1,0),(1,0),(0,-1),(0,1))]; n_=(pp[1]-pp[0]).cross(pp[3]-pp[2]).normalized(); n_=n_ if n_.y*s>0 else -n_; c=h[0]+n_*.0012
    rm=turned([(.0370,-.0060),(.0385,-.0045),(.0388,.0012),(.0378,.0026),(.0362,.0030)],c,n_,mat("emblem_rim",(204,158,84),1,.26) if s<0 else bpy.data.materials["emblem_rim"],72); fd_=face_disc("ef","emblem.png",c+n_*.0028,n_,(0,0,1),.0365); fd_.data.materials.clear(); fd_.data.materials.append(EMB); join("emblem_"+sd,[rm,fd_])
import bmesh      # the painted hump: close the scan's pinholes, smooth its pits away, then thin it (it was far denser than it looks)
cw_=bpy.data.objects["cowl"]; me_=cw_.data; bpy.ops.object.select_all(action='DESELECT'); cw_.select_set(True); bpy.context.view_layer.objects.active=cw_
nv_=np.zeros((len(me_.vertices),3)); lv_=np.empty(len(me_.loops),np.int32); me_.loops.foreach_get('vertex_index',lv_); ln_=np.empty(len(me_.loops)*3,np.float32); me_.corner_normals.foreach_get('vector',ln_); np.add.at(nv_,lv_,ln_.reshape(-1,3)); nv_/=np.maximum(np.linalg.norm(nv_,axis=1),1e-9)[:,None]
from mathutils.kdtree import KDTree
kd_=KDTree(len(nv_)); [kd_.insert(v.co,v.index) for v in me_.vertices]; kd_.balance()
if me_.has_custom_normals: bpy.ops.mesh.customdata_custom_splitnormals_clear()
bm=bmesh.new(); bm.from_mesh(me_); bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=.0002); seen=set(); isl=[]
for f0 in bm.faces:
    if f0 in seen: continue
    st=[f0]; seen.add(f0); g_=[]
    while st:
        q=st.pop(); g_.append(q)
        for e in q.edges:
            for h in e.link_faces:
                if h not in seen: seen.add(h); st.append(h)
    isl.append(g_)
isl.sort(key=len); print("INFO hump islands",[len(i) for i in isl][-6:]); bmesh.ops.delete(bm,geom=[f for i in isl[:-1] if len(i)<300 for f in i],context='FACES')
bmesh.ops.holes_fill(bm,edges=[e for e in bm.edges if e.is_boundary],sides=24); bmesh.ops.triangulate(bm,faces=[f for f in bm.faces if len(f.verts)>3]); inn=[v for v in bm.verts if not v.is_boundary]
for _ in range(5): bmesh.ops.smooth_vert(bm,verts=inn,factor=.5,use_axis_x=True,use_axis_y=True,use_axis_z=True)
for f in bm.faces: f.smooth=True
for e in bm.edges: e.smooth=True
bm.to_mesh(me_); bm.free(); m1=cw_.modifiers.new("d",'DECIMATE'); m1.ratio=.33; bpy.ops.object.modifier_apply(modifier="d")
NN=[]
for v in me_.vertices:      # the fitted normals of the dense hump, averaged over 7 mm so its pits drop out
    h=kd_.find_range(v.co,.007) or [kd_.find(v.co)]; q=nv_[[i for _,i,_ in h]]; w=np.exp(-(np.array([d for *_,d in h])/.0035)**2); own=np.array(v.normal); k=q@own>.80
    if not k.any(): NN.append(tuple(own)); continue
    m_=(q[k]*w[k,None]).sum(0); m_/=np.linalg.norm(m_); g=k&(q@m_>.985); m_=(q[g]*w[g,None]).sum(0) if g.any() else m_; NN.append(tuple(m_/np.linalg.norm(m_)))
me_.normals_split_custom_set_from_vertices(NN)
for c_ in me_.color_attributes:      # even out the shading the pits had baked in
    q=np.empty(len(c_.data)*4,np.float32); c_.data.foreach_get("color",q); q=q.reshape(-1,4); q[:,:3]=np.maximum(q[:,:3],.80); q[:,3]=1; c_.data.foreach_set("color",q.ravel())
if not DRAFT:      # soft shading for the new parts, each with the seat it belongs to
    hid=lambda ns,v:[setattr(bpy.data.objects[k],"hide_render",v) for k in ns]; hid(("seat_stock","cowl","mark_left","mark_right","panel120_left","panel120_right","crest","guard_tag","emblem_left","emblem_right"),True); hid(("seat_bench",),False)
    for SB,h_,v_ in((SB,("seat_stock","cowl","seat_diamond"),("seat_bench",)),(SD,("seat_stock","cowl","seat_bench"),("seat_diamond",)),(S1,("seat_bench","seat_diamond"),("seat_stock","cowl"))):
     hid(h_,True); hid(v_,False)
     a_=SB.data.color_attributes.new("AO",'BYTE_COLOR','CORNER'); SB.data.color_attributes.active_color=a_; SB.data.color_attributes.render_color_index=0; sel(SB); bpy.ops.object.bake(type='AO',target='VERTEX_COLORS'); q=np.empty(len(a_.data)*4,np.float32); a_.data.foreach_get("color",q); q=q.reshape(-1,4); q[:,:3]=.30+.70*np.clip(q[:,:3],0,1); q[:,3]=1; a_.data.foreach_set("color",q.ravel()); print("INFO bench AO")

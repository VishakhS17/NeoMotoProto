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
# ---------- touring seat (node seat_bench): outline traced from the factory side view, panels and stitching from the owner's photos
LTH=texmat("bench_leather","leather.png",.52,0,"leather_n.png",.55); THR=mat("bench_thread",(128,128,130),0,.7); SBASE=mat("bench_base",(15,15,16),0,.6)
_i=lambda x,P:np.interp(x,[p[0] for p in P],[p[1] for p in P]); from numpy import convolve
def smooth(P,w=.010):
    X=np.linspace(P[0][0],P[-1][0],900); Y=_i(X,P); r=int(w/(X[1]-X[0])); k=np.hanning(2*r+3)[1:-1]; k/=k.sum(); Yp=np.r_[2*Y[0]-Y[r:0:-1],Y,2*Y[-1]-Y[-2:-r-2:-1]]; return lambda x:np.interp(x,X,convolve(Yp,k,'valid'))
# The cushion is one smooth pillow: every cross-section rolls from the side over the top without an edge. Panels and seams are laid on it.
TOP=smooth([(.140,.2475),(.165,.2495),(.20,.252),(.24,.255),(.30,.260),(.36,.2645),(.40,.268),(.42,.271),(.44,.276),(.46,.283),(.48,.2910),(.500,.2975),(.525,.2995),(.56,.2990),(.60,.2968),(.64,.2930),(.68,.2875),(.71,.2820),(.74,.2745),(.76,.2670),(.775,.2585),(.787,.2470),(.796,.2330),(.8035,.2150)],.006)
BOT=smooth([(.140,.1765),(.20,.1770),(.35,.1810),(.50,.1850),(.60,.1880),(.70,.1920),(.803,.1970)],.02)
_s=lambda a,b,x:(lambda k:k*k*(3-2*k))(np.clip((x-a)/(b-a),0,1))
def HW(x):      # half width at the fattest height: slim at the tank, full at the step, round at the tail
    w=np.interp(x,[.140,.20,.28,.36,.44,.52,.60,.8035],[.0930,.0975,.1040,.1105,.1160,.1185,.1190,.1190]); k=np.clip((x-.585)/(.8040-.585),0,1); return w*(1-k**2.45)**(1/2.2)
EX=lambda x:3.1-.62*_s(.43,.55,x)      # how square the shoulders are: firmer under the rider, rounder behind
ZB=lambda x:float(BOT(x))+.30*(float(TOP(x))-float(BOT(x)))
def topz(x,y): w=float(HW(x)); p=float(EX(x)); return ZB(x)+(float(TOP(x))-ZB(x))*max(0,1-min(1,abs(y)/max(w,1e-6))**p)**(1/p)
nLo,nUp=7,30
def sect(x):
    w,b,zb,t_=float(HW(x)),float(BOT(x)),ZB(x),float(TOP(x)); p=float(EX(x)); P=[]
    for u in np.linspace(0,1,nLo,endpoint=False): P.append((w*(1-.075*(1-u)**2.2),b+(zb-b)*u))
    for a in np.linspace(0,pi/2,nUp+1): P.append((w*max(0,math.cos(a))**(2/p) if a<pi/2-1e-9 else 0,zb+(t_-zb)*math.sin(a)**(2/p)))
    return P
xs=np.r_[np.linspace(.140,.40,34),np.linspace(.40,.56,40)[1:],np.linspace(.56,.70,22)[1:],.70+(.80396-.70)*np.sin(np.linspace(0,pi/2,40))[1:]]; V=[];UVs=[]
for x in xs:
    h_=sect(float(x)); full=[(float(x),-y,z) for y,z in h_]+[(float(x),y,z) for y,z in h_[-2::-1]]; n=len(full); g=np.r_[0,np.cumsum(np.hypot(*np.diff(np.array(full)[:,1:],axis=0).T))]; g-=g[n//2]; V+=full; UVs+=[(float(x)/.062,float(k)/.062) for k in g]
F=[(i*n+j_,(i+1)*n+j_,(i+1)*n+j_+1,i*n+j_+1) for i in range(len(xs)-1) for j_ in range(n-1)]
F+=[tuple(range(n)),tuple(range((len(xs)-1)*n,len(xs)*n))[::-1]]; F+=[(i*n,i*n+n-1,(i+1)*n+n-1,(i+1)*n) for i in range(len(xs)-1)]
sk=obj("skin",V,F,LTH,sharp=70); U=sk.data.uv_layers.new(name="UVMap")
for l in sk.data.loops: U.data[l.index].uv=UVs[l.vertex_index]
bn=[fixn(sk)]; from mathutils.bvhtree import BVHTree as BVt; bvs=BVt.FromPolygons([Vector(v) for v in V],F)
def even(P,st): a=np.r_[0,np.cumsum([(P[i+1]-P[i]).length for i in range(len(P)-1)])]; A=np.array(P); e=np.linspace(0,a[-1],max(3,int(a[-1]/st))); return [Vector([np.interp(q,a,A[:,c]) for c in range(3)]) for q in e]
def drape(P,side,lift):      # move a line sideways along the skin and lay it back down on it
    Q=[]; out=lambda p,m:m if m.dot(p-Vector((min(p.x,.72),0,.215)))>0 else -m
    for i,p in enumerate(P):
        h=bvs.find_nearest(p); t_=(P[min(i+1,len(P)-1)]-P[max(i-1,0)]).normalized(); nn_=out(h[0],h[1]); q=bvs.find_nearest(p+t_.cross(nn_)*side); Q.append(q[0]+out(q[0],q[1])*lift)
    return Q
def stitches(P,m=THR,pitch=.0046,ln=.0031,r=.00046):
    a=np.r_[0,np.cumsum([(P[i+1]-P[i]).length for i in range(len(P)-1)])]; A=np.array(P); V=[];F=[]
    for i in range(int(a[-1]/pitch)):
        s0=i*pitch+.0008; q=[Vector([np.interp(s0+d,a,A[:,c]) for c in range(3)]) for d in(0,ln/2,ln)]; d=(q[2]-q[0]).normalized(); u=d.orthogonal().normalized(); w=d.cross(u); b=len(V)
        for p,k in((q[0],.5),(q[1],1),(q[2],.5)): V+=[p+(u*math.cos(2*pi*j/4)+w*math.sin(2*pi*j/4))*r*k for j in range(4)]
        F+=[(b+4*c+j,b+4*c+(j+1)%4,b+4*c+4+(j+1)%4,b+4*c+4+j) for c in(0,1) for j in range(4)]
    return fixn(obj("st",V,F,m,sharp=180))
# rider's panel: its side seams start on the shoulder at the tank, sink down the flanks, then sweep up into the step in one wide curve
XW,XC=.400,.500; yf=lambda x:float(np.interp(x,[.140,.20,.28,.34,XW],[.900,.915,.945,.962,.970])); ysm=smooth([(float(x),yf(float(x))*float(HW(float(x)))) for x in np.linspace(.140,XW,40)]+[(.56,.970*float(HW(XW))+.0035)],.03); ys=lambda x:min(float(ysm(x)),.985*float(HW(x)))
xB=lambda u:XW+(XC-XW)*max(0,1-abs(u)**2.35)**(1/2.35); on2=lambda x,y:Vector((x,y,topz(x,y)))
CLO=texmat("seat_cloth","cloth.png",.93,0,"cloth_n.png",.8); us=np.sin(np.linspace(-pi/2,pi/2,61)); vs=np.r_[np.linspace(0,.72,40),np.linspace(.72,1,34)[1:]]; Pv=[];Pu=[]
for v_ in vs:
    for u_ in us:
        x=.1405+(xB(u_)-.1405)*v_; y=u_*ys(x); p=on2(x,y); q=bvs.find_nearest(p); m=q[1] if q[1].dot(p-Vector((p.x,0,.215)))>0 else -q[1]; e_=min(1,(1-abs(u_))/.05,(1-v_)/.02 if v_>.5 else 1); Pv.append(q[0]+m*(.0002+.0007*max(0,e_)**.5)); Pu.append((x/.085,y/.085))
pc_=obj("cloth",Pv,[(i*61+j,(i+1)*61+j,(i+1)*61+j+1,i*61+j+1) for i in range(len(vs)-1) for j in range(60)],CLO,sharp=180); pc_.data.polygons[1500].normal.z<0 and pc_.data.flip_normals(); U=pc_.data.uv_layers.new(name="UVMap")
for l in pc_.data.loops: U.data[l.index].uv=Pu[l.vertex_index]
bn.append(pc_)
REDT=mat("thread_red",(206,38,46),0,.62); DKT=mat("thread_dark",(62,62,64),0,.65)
def calm(P,w=9,k=2):      # iron the kinks out of a seam, keep its ends, lay it back on the skin
    ker=np.hanning(2*w+3)[1:-1]; ker/=ker.sum()
    for _ in range(k):
        A=np.array(P); E=np.r_[2*A[0]-A[w:0:-1],A,2*A[-1]-A[-2:-w-2:-1]]; A=np.stack([np.convolve(E[:,c],ker,"valid") for c in range(3)],1); P=[Vector(p) for p in A]
        P=[bvs.find_nearest(p)[0] for p in P]
    return P
side_=[on2(float(x),ys(float(x))) for x in np.linspace(.1415,XW,70)]; arc=[on2(xB(u_),u_*ys(xB(u_))) for u_ in np.cos(np.linspace(0,pi,160))]; mir=lambda P:[Vector((p.x,-p.y,p.z)) for p in P]
ride=calm(even(side_+arc[1:-1]+mir(side_)[::-1],.0025),5)
# passenger's panel: branches off the rider's curve and makes one smooth U, set well in from the edge
YJ,YM,XT,XE=.0850,.0935,.575,.7690; J=min((p for p in arc if p.y>0),key=lambda p:abs(p.y-YJ)); pw=[J]+[on2(float(x),YJ+(YM-YJ)*float(_s(J.x-.03,XT,x))) for x in np.linspace(J.x+.004,XT,36)]
for a in np.linspace(0,pi/2,80)[1:]: pw.append(on2(XT+(XE-XT)*math.sin(a)**(2/2.25),YM*max(0,math.cos(a))**(2/2.25)))
back=calm(even(pw+mir(pw)[-2::-1],.0025),10,2)
def row(P,d): return calm(drape(even(P,.0025),d,0),6,1)
def lifted(P,l): return drape(P,0,l)
for P,m,cut in((ride,REDT,0),(back,DKT,4)):
    bn.append(tube("welt",lifted(P,-.0002),.0015,LTH,8)); P_=P[cut:len(P)-cut] if cut else P
    for sd_ in(.0047,-.0047): bn.append(stitches(lifted(row(P_,sd_),.0004 if m==REDT else .0006),m,.0050,.0036,.00064 if m==REDT else .00055))
for s in(1,-1):
    c=Vector((.5280,float(HW(.528))*.995,.2130)); y_=Vector((0,s,0)); bn.append(turned([(0,.0034),(.0040,.0034),(.0040,.0060),(.0110,.0060),(.0126,.0050),(.0128,.0036),(.0128,-.0040)],c-y_*.0014,y_,SBASE,48)); bn.append(rod(c+y_*.0018,c+y_*.0022,.0040,BLK,6))
    TAG=texmat("seat_tag","touring-tag.png",.75,0) if s>0 else TAG; seg=even([p for p in back if p.y*s>0 and .6400<p.x<.6860],.0012); seg=seg if seg[0].x<seg[-1].x else seg[::-1]; seg=[seg[round(k*(len(seg)-1)/8)] for k in range(9)]; low=lambda d:sum(p.z for p in drape(seg,d,0)); sg_=1 if low(.012)<low(-.012) else -1; G=[]
    for b in np.linspace(0,1,5): G+=drape(seg,sg_*(.0022+.0165*b),.0009+.0014*math.sin(b*2.2))
    f_=[(i*9+j,i*9+j+1,i*9+10+j,i*9+9+j) for i in range(4) for j in range(8)]; o=obj("tag",G,f_,TAG,sharp=180); U=o.data.uv_layers.new(name="UVMap")
    if o.data.polygons[0].normal.y*s<0: o.data.flip_normals()
    for l in o.data.loops: i,j=divmod(l.vertex_index,9); U.data[l.index].uv=(j/8 if s<0 else 1-j/8,1-i/4)
    bn.append(o)
# the logo pressed into the back
c0=Vector((.8,0,.2200)); h=bvs.ray_cast(Vector((1,0,.2200)),Vector((-1,0,0))); c0=h[0]; nz=h[1] if h[1].x>0 else -h[1]; up_=(Vector((0,0,1))-nz*nz.z).normalized(); rt=up_.cross(nz); PRS=texmat("decal_seat","seat-logo.png",.5,0,alpha=True,ext='EXTEND'); G=[]
for b in np.linspace(-1,1,13):
    for a in np.linspace(-1,1,13): p=c0+rt*(a*.0200)+up_*(b*.0200); h=bvs.ray_cast(p+nz*.05,-nz); G.append((h[0]+nz*.0005) if h[0] else p)
o=obj("press",G,[(i*13+j,i*13+j+1,i*13+14+j,i*13+13+j) for i in range(12) for j in range(12)],PRS,sharp=180); U=o.data.uv_layers.new(name="UVMap")
if o.data.polygons[70].normal.dot(nz)<0: o.data.flip_normals()
for l in o.data.loops: i,j=divmod(l.vertex_index,13); U.data[l.index].uv=(j/12,i/12)
bn.append(o)
# moulded base the cushion sits on
rx=np.r_[np.linspace(.146,.70,50),.70+.1032*np.sin(np.linspace(0,pi/2,48))[1:]]; q=[(.45+(float(x)-.45)*.985,-float(HW(x))*.90) for x in rx]; q=q+[(x,-y) for x,y in q[::-1]]; V=[(x,y,float(BOT(x))+dz) for dz in(-.0050,.002) for x,y in q]; m_=len(q); bn.append(fixn(obj("base",V,[tuple(range(m_))[::-1],tuple(range(m_,2*m_))]+[(i,(i+1)%m_,m_+(i+1)%m_,m_+i) for i in range(m_)],SBASE,sharp=40)))
if any(o.data.color_attributes for o in bpy.data.objects if o.type=='MESH'):
    pass
SB=join("seat_bench",bn)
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
    for SB,h_,v_ in((SB,("seat_stock","cowl"),("seat_bench",)),(S1,("seat_bench",),("seat_stock","cowl"))):
     hid(h_,True); hid(v_,False)
     a_=SB.data.color_attributes.new("AO",'BYTE_COLOR','CORNER'); SB.data.color_attributes.active_color=a_; SB.data.color_attributes.render_color_index=0; sel(SB); bpy.ops.object.bake(type='AO',target='VERTEX_COLORS'); q=np.empty(len(a_.data)*4,np.float32); a_.data.foreach_get("color",q); q=q.reshape(-1,4); q[:,:3]=.30+.70*np.clip(q[:,:3],0,1); q[:,3]=1
     if h_[0]=="seat_stock":      # the side tag comes off on the 120th Anniversary, so it must not leave its shade on the leather
         li_=np.empty(len(SB.data.loops),np.int32); SB.data.loops.foreach_get("vertex_index",li_); co_=np.empty(len(SB.data.vertices)*3,np.float32); SB.data.vertices.foreach_get("co",co_); p_=co_.reshape(-1,3)[li_]; bx=lambda a,b:(p_[:,0]>a)&(p_[:,0]<b)&(abs(p_[:,1])>.060)&(p_[:,2]>.225)&(p_[:,2]<.290); in_=bx(.615,.705); q[in_,:3]=np.maximum(q[in_,:3],np.percentile(q[(bx(.56,.610)|bx(.710,.735)),0],60))
     a_.data.foreach_set("color",q.ravel()); print("INFO bench AO")

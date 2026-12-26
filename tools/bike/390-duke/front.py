# front.py: headlight cells behind the glass, the wing strips, the screen, fork legs, rear indicators
from mathutils.bvhtree import BVHTree as BVT
REFL=mat("led_reflector",(236,238,242),1,.10); LDARK=mat("led_house",(10,10,12),0,.22); CHIP=mat("led_chip",(240,240,232),0,.3); CHR=mat("chrome",(236,236,238),1,.07); TRIM=M_["trim"]
def bvh(n): o=bpy.data.objects[n]; return BVT.FromPolygons([v.co.copy() for v in o.data.vertices],[tuple(p.vertices) for p in o.data.polygons])
def cutout(P,m,name,d=1,src="scan_trim",depth=.012,lim=None,inset=None):
    """cut a convex (y,z) outline out of the bodywork, looking along x (d=1 from the front, -1 from behind); the piece becomes its own object"""
    so=bpy.data.objects[src]; tr=bvh(src); P=[Vector(p) for p in P]; ar=sum(a.x*b.y-b.x*a.y for a,b in zip(P,P[1:]+P[:1])); P=P if ar>0 else P[::-1]; bm=bmesh.new(); bm.from_mesh(so.data); lay_=bm.faces.layers.int.get("k") or bm.faces.layers.int.new("k"); lo=[min(p[i] for p in P)-.002 for i in(0,1)]; hi=[max(p[i] for p in P)+.002 for i in(0,1)]
    def first(x,y,z): h=tr.ray_cast(V3(-2*d,y,z),V3(d,0,0)); return h[0] and abs(h[0].x-x)<depth
    F=[f for f in bm.faces if any(lo[0]<v.co.y<hi[0] and lo[1]<v.co.z<hi[1] for v in f.verts) and (lim is None or lim[0]<f.calc_center_median().x<lim[1]) and first(*f.calc_center_median())]; keep=set(F)
    for a,b in zip(P,P[1:]+P[:1]):
        e=b-a
        if e.length<1e-6: continue
        no=V3(0,-e.y,e.x).normalized(); FF=[f for f in keep if f.is_valid]; g=list({v for f in FF for v in f.verts})+list({x_ for f in FF for x_ in f.edges})+FF;
        FF=[f for f in FF if f.is_valid]
        for f in FF: f[lay_]=1
        g=list({v for f in FF for v in f.verts})+list({x_ for f in FF for x_ in f.edges})+FF; bmesh.ops.bisect_plane(bm,geom=g,plane_co=(0,a.x,a.y),plane_no=no,dist=1e-6); keep={f for f in bm.faces if f[lay_]==1 and (f.calc_center_median()-V3(0,a.x,a.y)).dot(no)>-1e-6}
        for f in bm.faces: f[lay_]=0
    V={};VV=[];FO=[]
    for f in keep: FO.append([V.setdefault(v,len(V)) for v in f.verts])
    VV=[v.co.copy() for v in V]; bmesh.ops.delete(bm,geom=list(keep),context='FACES'); ng=[f for f in bm.faces if len(f.verts)>4]; bmesh.ops.triangulate(bm,faces=ng); bm.to_mesh(so.data); bm.free(); so.data.set_sharp_from_angle(angle=math.radians(34))
    o=obj(name,VV,FO,m,60); 
    if inset: [setattr(v,"co",v.co+n_*inset) for v,n_ in zip(o.data.vertices,[v.normal.copy() for v in o.data.vertices])]
    print("INFO cut",name,len(FO)); return o
GH=[(0,.166),(.040,.172),(.060,.192),(.0665,.225),(.0640,.262),(.0540,.300),(.0400,.322),(.0215,.312),(0,.280)]
GL_=[cutout([(s*a,b) for a,b in GH],M_["lampglass"],"scan_lampglass",1,depth=.010) for s in(1,-1)]; join("scan_lampglass",GL_); bmx=bmesh.new(); bmx.from_mesh(GL_[0].data); bmesh.ops.remove_doubles(bmx,verts=bmx.verts,dist=1e-5); bmx.to_mesh(GL_[0].data); bmx.free()
glass=bvh("scan_lampglass")
S_=[(p.center.copy(),p.area) for p in bpy.data.objects["scan_lampglass"].data.polygons]; YZ=np.array([(abs(c.y),c.z-.24) for c,_ in S_]); XX=np.array([c.x for c,_ in S_]); WW=np.array([a for _,a in S_])
def terms(y,z): y=np.abs(y); return np.stack([np.ones_like(y),y,y*y,z,z*z,z**3,y*z,y*y*z,y*z*z],-1)
w_=np.sqrt(WW)
for _ in range(6): co_=np.linalg.lstsq(terms(YZ[:,0],YZ[:,1])*w_[:,None],XX*w_,rcond=None)[0]; e_=XX-terms(YZ[:,0],YZ[:,1])@co_; w_=np.sqrt(WW)/np.maximum(1,abs(e_)/.002)
print("INFO glass fit",float(np.median(abs(e_)))); GX=lambda y,z:float(terms(np.array(float(y)),np.array(float(z)-.24))@co_)-.0012
gx=GX
hl=[]
# dark tub behind the glass: follows it, deepest in the middle
GLP=GH
def sd(y,z):      # distance inside the glass outline
    y=abs(y); P=[Vector(p) for p in GLP]; q=Vector((y,z)); d=9; c=False
    for a,b in zip(P,P[1:]+P[:1]):
        if a.x==0 and b.x==0: 
            if (a.y>z)!=(b.y>z) : c=not c if y<0 else c
            continue
        e=b-a; t=max(0,min(1,(q-a).dot(e)/e.length_squared)); d=min(d,(q-a-e*t).length)
        if (a.y>z)!=(b.y>z) and y<a.x+(z-a.y)/(b.y-a.y)*(b.x-a.x): c=not c
    return d if c else -d
def rr_(P,r,n=5):      # round the corners of an outline
    P=[Vector(p) for p in P]; out=[]
    for i,p in enumerate(P):
        a,b=P[i-1]-p,P[(i+1)%len(P)]-p; k=min(r,a.length*.45,b.length*.45); a=p+a.normalized()*k; b=p+b.normalized()*k
        out+=[((1-t)**2*a+2*t*(1-t)*p+t*t*b)[:] for t in [j/(n-1) for j in range(n)]]
    return out
def fan(P,h):      # triangulated outline, cut small, as a flat (y,z) mesh
    bm=bmesh.new(); vs=[bm.verts.new((0,a,b)) for a,b in P]; fc=bm.faces.new(vs); lo=[min(p[i] for p in P) for i in(0,1)]; hi=[max(p[i] for p in P) for i in(0,1)]
    for i in(0,1):
        n_=int((hi[i]-lo[i])/h)
        for k in range(1,n_+1): no=[0,0,0]; no[i+1]=1; co=[0,0,0]; co[i+1]=lo[i]+k*(hi[i]-lo[i])/(n_+1); bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=co,plane_no=no)
    bmesh.ops.triangulate(bm,faces=bm.faces); return bm
GF=GLP[:-1]+[(-a,b) for a,b in GLP[1:-1][::-1]]; GF=[(0,.284) if False else p for p in GF]; GF=GLP+[(-a,b) for a,b in GLP[1:-1][::-1]]
bm=fan(GF,.0030)
for v in bm.verts: d=max(0,sd(v.co.y,v.co.z)); v.co.x=gx(v.co.y,v.co.z)+.0012+.036*min(1,d/.012)**.6
me=bpy.data.meshes.new("tub"); bm.to_mesh(me); bm.free(); me.materials.append(LDARK); tub=bpy.data.objects.new("tub",me); col.objects.link(tub); fixn(tub)
if sum(p.normal.x for p in me.polygons)>0: me.flip_normals()
hl.append(tub)
so=bpy.data.objects["scan_trim"]; bm=bmesh.new(); bm.from_mesh(so.data); bad=[p for p in bm.faces if abs(p.calc_center_median().y)<.068 and .164<p.calc_center_median().z<.324 and (lambda c:sd(c.y,c.z)>.0015 and c.x<GX(c.y,c.z)+.055)(p.calc_center_median())]; print("INFO lamp leftovers",len(bad)); bmesh.ops.delete(bm,geom=bad,context='FACES'); bm.to_mesh(so.data); bm.free()
def cell(yc,zc,w,h,lean,k):      # one LED cell: a ribbed bowl with a chip under a hood
    x0=gx(yc,zc)+.0085; g=[]; V=[];F=[]; N,M=17,33; sg=1 if yc>0 else -1
    for i in range(N):
        t=i/(N-1); 
        for j in range(M):
            u=-1+2*j/(M-1); r_=1-.50*t**1.3; a=u*w*r_; b=(1-2*0)*0; q=u*abs(u)**.0; rib=.0011*abs(math.sin(u*pi*4.5))*t*(1-t)*4; V.append((x0+.0185*math.sin(t*pi/2)+rib+zc*0,yc+a,zc+h*(1-1.55*t*(1-.10*u*u))-lean*0))
    F=[(i*M+j,i*M+j+1,(i+1)*M+j+1,(i+1)*M+j) for i in range(N-1) for j in range(M-1)]; o=obj("bowl",V,F,REFL,25); o.data.polygons[40].normal.x>0 and o.data.flip_normals(); g.append(o)
    g.append(rb((x0+.0160,yc,zc-h*.60),(.010,w*1.05,h*.30),.0012,LDARK)); g.append(rb((x0+.0118,yc,zc-h*.52),(.0022,w*.44,.0042),.0004,CHIP)); g.append(rb((x0+.001,yc,zc-h-.0006),(.0070,w*2,.0018),.0005,CHR))
    for o in g:
        for v in o.data.vertices: v.co.x=max(v.co.x,GX(v.co.y,v.co.z)+.0030)
    return g
for s in(1,-1): hl+=cell(s*.0335,.2700,.0215,.0215,0,0)+cell(s*.0310,.2140,.0190,.0200,0,1)
SP=[(z,gx(0,z)) for z in np.linspace(.172,.300,14)]; V=[]      # the black spine down the middle, just under the glass
for z,x in SP: V+=[(x+.0020,-.0062,z),(x-.0012,-.0040,z),(x-.0012,.0040,z),(x+.0020,.0062,z),(x+.030,.0062,z),(x+.030,-.0062,z)]
hl.append(fixn(obj("spine",V,[(i*6+j,i*6+(j+1)%6,(i+1)*6+(j+1)%6,(i+1)*6+j) for i in range(len(SP)-1) for j in range(6)],LDARK,30)))
o=bpy.data.objects["scan_lampglass"]; bpy.data.objects.remove(o)
for s in(1,-1):      # two clear shells, each with a lip that runs back into the housing
    HP=[(a+(.0062 if a==0 else 0),b) for a,b in GH]; bm=fan(rr_([(s*a,b) for a,b in HP],.004,4),.0040)
    for v in bm.verts: v.co.x=GX(v.co.y,v.co.z)
    ed=[e_ for e_ in bm.edges if e_.is_boundary]; g_=bmesh.ops.extrude_edge_only(bm,edges=ed)["geom"]; [setattr(v.co,"x",v.co.x+.020) for v in g_ if isinstance(v,bmesh.types.BMVert)]
    me=bpy.data.meshes.new("gl"); bm.to_mesh(me); bm.free(); me.materials.append(M_["lampglass"]); o=bpy.data.objects.new("gl",me); col.objects.link(o); fixn(o); me.polygons.foreach_set("use_smooth",[True]*len(me.polygons)); me.set_sharp_from_angle(angle=.7); hl.append(o)
BODY=[bvh(n) for n in("scan_trim","scan_panel")]
def decal(P,m,off,d=1,h=.004,r=.003,xmin=None,name="decal"):      # a crisp outline laid on the bodywork, looking along x
    bm=fan(rr_(P,r),h); X=[]
    for v in bm.verts:
        hs=[t.ray_cast(V3(-2*d,v.co.y,v.co.z),V3(d,0,0)) for t in BODY]; hs=[w for w in hs if w[0]]; X.append(min(hs,key=lambda w:w[3])[0].x if hs else None)
    med=sorted(x for x in X if x is not None)[len([x for x in X if x is not None])//2]
    for v,x in zip(list(bm.verts),X): v.co.x=x if x is not None and abs(x-med)<.075 else med
    for _ in range(5): bmesh.ops.smooth_vert(bm,verts=bm.verts,factor=.5,use_axis_x=True,use_axis_y=False,use_axis_z=False)
    me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    if sum(p.normal.x*p.area for p in me.polygons)*d>0: me.flip_normals()
    N_=[v.normal.copy() for v in me.vertices]
    for v,n_ in zip(me.vertices,N_): v.co+=n_*off
    me.materials.append(m); o=bpy.data.objects.new(name,me); col.objects.link(o); me.polygons.foreach_set("use_smooth",[True]*len(me.polygons)); return o
DRL=mat("drl_strip",(240,241,240),0,.18); UP=[(.0735,.3350),(.0965,.3045),(.1215,.3060),(.1225,.3140),(.1060,.3310),(.0885,.3380)]; LOW=[(.0785,.2125),(.0830,.2055),(.0955,.2055),(.1090,.2270),(.1210,.2770),(.1065,.2765)]
UP=[(.0735,.3350),(.0965,.3035),(.1215,.3050),(.1225,.3140),(.1060,.3310),(.0885,.3385)]
def smooth_patch(cut,P,m,ax,s,lift,lip,c0,deg=2):      # a clean lens through the points of the pieces that were cut out; ax: 0 faces x, 1 faces y
    W=np.array([v.co[:] for o in cut for v in o.data.vertices]); o_=1-ax; T=lambda a,b:np.stack([np.ones_like(a),a,b]+([a*a,a*b,b*b] if deg>1 else []),-1); A_=T(W[:,o_]-c0[0],W[:,2]-c0[1]); h=W[:,ax]; k_=np.ones(len(W))
    for _ in range(10): cf=np.linalg.lstsq(A_*k_[:,None],h*k_,rcond=None)[0]; e_=h-A_@cf; k_=1/np.maximum(1,abs(e_)/.0012)
    if deg==1:      # flat: the plane that most points agree on, so a few deep ones cannot bend it
        rg=np.random.default_rng(3); best=0
        for _ in range(600):
            i_=rg.choice(len(W),3,replace=False)
            try: c_=np.linalg.solve(A_[i_],h[i_])
            except np.linalg.LinAlgError: continue
            n_=(abs(h-A_@c_)<.0012).sum()
            if n_>best: best=n_; ok_=abs(h-A_@c_)<.0012
        cf=np.linalg.lstsq(A_[ok_],h[ok_],rcond=None)[0]; print("INFO plane",best,"of",len(W),"slopes",cf.round(3))
    H_=lambda a,b:float(T(np.array(a-c0[0]),np.array(b-c0[1]))@cf); bm=fan(P,.005)
    for v in bm.verts: a,b=v.co.y,v.co.z; h_=H_(a,b)+s*lift; v.co=V3(h_,a,b) if ax==0 else V3(a,h_,b)
    g_=bmesh.ops.extrude_edge_only(bm,edges=[e for e in bm.edges if e.is_boundary])["geom"]
    for v in g_:
        if isinstance(v,bmesh.types.BMVert): v.co[ax]-=s*lip
    me=bpy.data.meshes.new("sp"); bm.to_mesh(me); bm.free(); me.materials.append(m); o=bpy.data.objects.new("sp",me); col.objects.link(o); fixn(o)
    if sum(p.normal[ax]*p.area for p in me.polygons)*s<0: me.flip_normals()
    me.polygons.foreach_set("use_smooth",[True]*len(me.polygons)); me.set_sharp_from_angle(angle=.6); [bpy.data.objects.remove(c) for c in cut]; return o
UP=[(.0735,.3350),(.0965,.3035),(.1200,.3050),(.1205,.3130),(.1050,.3310),(.0885,.3385)]
for P in(UP,LOW):
    R0=rr_(P,.0025,4); cut=[cutout([(s*a,b) for a,b in R0],DRL,"strip",1,lim=(-.66,-.42)) for s in(1,-1)]
    for v in cut[1].data.vertices: v.co.y*=-1      # both sides together give a steadier surface
    for _ in range(3):      # clear the layers behind, or they poke through
        for s in(1,-1): bpy.data.objects.remove(cutout([(s*a,b) for a,b in R0],DRL,"spare",1,lim=(-.66,-.40),depth=.030))
    o=smooth_patch(cut,R0,DRL,0,-1,.0026 if P is UP else .0018,.012,(.095,sum(b for _,b in P)/len(P)),1 if P is UP else 2); o2=o.copy(); o2.data=o.data.copy(); col.objects.link(o2); o2.data.transform(Matrix.Diagonal((1,-1,1,1))); o2.data.flip_normals()
    for w_ in(o,o2):      # black tray behind, so nothing shows through the cut
        t_=w_.copy(); t_.data=w_.data.copy(); col.objects.link(t_); t_.data.materials.clear(); t_.data.materials.append(M_["trim"]); cc_=sum((v.co for v in t_.data.vertices),Vector())/len(t_.data.vertices)
        for v in t_.data.vertices: v.co=cc_+(v.co-cc_)*1.10+Vector((.0042,0,0))
        hl.append(t_)
    if P is UP:      # the scanned bodywork bulges over the strip's edge: press it back behind
        for w_ in(o,o2):
            c_=sum((v.co for v in w_.data.vertices),Vector())/len(w_.data.vertices); front_=[p for p in w_.data.polygons if abs(p.normal.x)>.3 and p.area>0]; g_=BVHTree.FromPolygons([c_+(v.co-c_)*1.28 for v in w_.data.vertices],[tuple(p.vertices) for p in front_]) if "BVHTree" in globals() else BVT.FromPolygons([c_+(v.co-c_)*1.28 for v in w_.data.vertices],[tuple(p.vertices) for p in front_]); n_=0
            for v in bpy.data.objects["scan_trim"].data.vertices:
                if -.62<v.co.x<-.40 and .055<abs(v.co.y)<.140 and .280<v.co.z<.355 and v.co.y*c_.y>0:
                    h=g_.ray_cast(Vector((-1,v.co.y,v.co.z)),Vector((1,0,0)))
                    if h[0] and v.co.x<h[0].x+.0022 and v.co.x>h[0].x-.03: v.co.x=h[0].x+.0022; n_+=1
            print("INFO pressed",n_)
    hl+=[o,o2]
join("headlight",hl)
fi_=[]; IL=mat("lens_amber_clear",(222,216,204),0,.08); LEAF=lambda c,w,h,s:[(s*(c[0]+w*math.cos(a)*(1 if math.cos(a)<0 else 1.15)),c[1]+h*math.sin(a)) for a in [2*pi*i/22 for i in range(22)]]
for s in(1,-1): fi_.append(cutout(LEAF((.199,.3548),.0215,.0088,s),IL,"il",1,lim=(-.52,-.42)))
join("front_indicators",fi_)
# screen: fit the plane of the scanned face, lay a flat panel on it
o=bpy.data.objects["scan_trim"]; P=[(p.center.copy(),p.normal.copy(),p.area) for p in o.data.polygons if p.center.x>-.37 and p.center.x<-.27 and abs(p.center.y)<.052 and .452<p.center.z<.522 and p.normal.x>.55]
nn=sum((n*a for c,n,a in P),Vector()).normalized(); nn.y=0; nn.normalize(); cc=sum((c*a for c,n,a in P),Vector())/sum(a for *_,a in P); off=sorted((c-cc).dot(nn) for c,*_ in P)[int(len(P)*.97)]; upv=(V3(0,0,1)-nn*nn.z).normalized(); rt=V3(0,1,0); zz=[(c-cc).dot(upv) for c,*_ in P]; print("INFO screen normal",tuple(round(q,3) for q in nn),"centre",tuple(round(q,3) for q in cc),"span",round(min(zz),3),round(max(zz),3))
c0=cc+nn*(off+.0010)+upv*(min(zz)+max(zz))/2; c0.y=0; SCR=mat("dial_screen",(255,255,255),0,.16); nt=SCR.node_tree; q=nt.nodes.new("ShaderNodeTexImage"); q.image=bpy.data.images.load(os.path.abspath("tex/dial_screen.png")); nt.links.new(q.outputs[0],next(n for n in nt.nodes if n.type=="BSDF_PRINCIPLED").inputs["Base Color"])
hw,hh=.0560,.0316; face=[c0+rt*a*hw+upv*b*hh for a,b in((-1,-1),(1,-1),(1,1),(-1,1))]; o=obj("screen",[p+nn*.0008 for p in face],[(0,1,2,3)],SCR); U=o.data.uv_layers.new(name="UVMap")
if o.data.polygons[0].normal.dot(nn)<0: o.data.flip_normals()
for l in o.data.loops: a,b=((0,0),(1,0),(1,1),(0,1))[l.vertex_index]; U.data[l.index].uv=(a,b)
bz=rb((0,0,0),(.0040,.1300,.0800),.0018,mat("screen_bezel",(9,9,11),0,.16)); bz.data.transform(Matrix.Translation(c0-nn*.0020)@basis(nn).to_4x4()); join("screen",[o,bz])
# fork legs with their dust seals
fk=[]; fa=lambda z:-.565-.46*(-.055-z); FYL=.0775
for s in(1,-1):
    p=lambda z:V3(fa(z),s*FYL,z); fk+=[tube("leg",[p(-.020),p(-.215)],.0170,CHR,40),tube("seal",[p(-.0300),p(-.0310),p(-.0470),p(-.0480)],[.0215,.0230,.0230,.0215],REDA,40),tube("seal2",[p(-.0480),p(-.0550)],[.0205,.0190],BLK,36),tube("oring",[p(-.1390),p(-.1425)],.0182,REDA,36)]
join("fork_legs",fk)
rl=[]      # rear indicators
for s in(1,-1): rl.append(cutout(LEAF((.1395,.2130),.0150,.0092,s),IL,"il",-1,lim=(.84,.95)))
join("rear_indicators",rl)

# tail light: the clear wedge on each side under the seat, cut out looking along y, and the red reflector
SW=Matrix(((0,1,0,0),(1,0,0,0),(0,0,1,0),(0,0,0,1)))
def cutside(P,m,name,s,src,depth=.03,**k):
    so=bpy.data.objects[src]; so.data.transform(SW); o=cutout(P,m,name,-s,src,depth,**k); so.data.transform(SW); o.data.transform(SW); so.data.update(); o.data.update(); return o
TLQ=[(.7830,.3690),(.7450,.3680),(.7120,.3500),(.6770,.2890),(.6940,.2870),(.7600,.3420)]; TL=mat("lens_red_tail",(188,176,178),0,.07); tl=[]
for s in(1,-1):
    for src in("scan_panel","scan_trim"): tl.append(cutside(rr_(TLQ,.002,3),TL,"tl",s,src))
new=[]
for s in(1,-1):      # one smooth lens on each side, through the points that were cut out
    W=np.array([v.co[:] for o in tl for v in o.data.vertices if v.co.y*s>0]); A_=np.c_[np.ones(len(W)),W[:,0]-.73,W[:,2]-.33]; k_=np.ones(len(W))
    for _ in range(8): cf=np.linalg.lstsq(A_*k_[:,None],abs(W[:,1])*k_,rcond=None)[0]; e_=abs(W[:,1])-A_@cf; k_=np.where(e_>0,1,.15)/np.maximum(1,abs(e_)/.004)
    bm=fan(rr_(TLQ,.003,4),.006); Y_=lambda x,z:float(cf@[1,x-.73,z-.33])+.0012
    for v in bm.verts: x,z=v.co.y,v.co.z; v.co=V3(x,s*Y_(x,z),z)
    g_=bmesh.ops.extrude_edge_only(bm,edges=[e for e in bm.edges if e.is_boundary])["geom"]; [setattr(v.co,"y",v.co.y-s*.010) for v in g_ if isinstance(v,bmesh.types.BMVert)]
    me=bpy.data.meshes.new("tl"); bm.to_mesh(me); bm.free(); me.materials.append(TL); o=bpy.data.objects.new("tl",me); col.objects.link(o); fixn(o); me.polygons.foreach_set("use_smooth",[True]*len(me.polygons)); me.set_sharp_from_angle(angle=.6); new.append(o)
for o in tl: bpy.data.objects.remove(o)
join("tail_light",new)
if "scan_red" in bpy.data.objects: bpy.data.objects.remove(bpy.data.objects["scan_red"])
rf_=[rb((.9490,0,.1745),(.0080,.0880,.0350),.0030,BLK),rb((.9535,0,.1745),(.0050,.0800,.0280),.0020,mat("reflector_red",(196,16,18),0,.2))]; join("rear_reflector",rf_)
# engine covers, rebuilt over the soft scanned ones (positions read off the side photos)
COV=mat("case_cover",(30,30,32),.2,.40); COVR=mat("case_cover_ring",(62,63,67),.5,.32); OR=mat("anodised_orange",(255,96,12),.55,.30); ec=[]
def ydisc(prof,c,m,s,seg=96): o=lathe("yd",[(r,s*h) for r,h in prof],m,seg); mv(o,0,c[0],c[1]); return o
c=(-.0270,-.1490); ec+=[ydisc([(.0750,.1380),(.0750,.1600),(.0735,.1625),(.0700,.1690)],c,COV,1),ydisc([(.0700,.1690),(.0612,.1712),(.0600,.1700)],c,COVR,1),ydisc([(.0600,.1700),(.0590,.1685),(0,.1685)],c,COV,1)]
bar=[(-.0425,-.0830),(-.0125,-.0830),(-.0125,-.1420),(-.0155,-.1500),(-.0120,-.1580),(-.0120,-.2030),(-.0420,-.2030),(-.0420,-.1600),(-.0375,-.1520),(-.0425,-.1430)]; ec.append(mv(plate("bar",[bar[::-1]],.0090,COV,.0012),.1705))
def text(body,c,u,v,n,size,m,h=.0004):
    cu=bpy.data.curves.new("t",'FONT'); cu.body=body; cu.font=bpy.data.fonts.load("C:/Windows/Fonts/bahnschrift.ttf"); cu.size=size; cu.align_x='CENTER'; cu.align_y='CENTER'; cu.resolution_u=2; ob=bpy.data.objects.new("t",cu); col.objects.link(ob); me=bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(ob); return lay_on(me,c,u,v,n,h,m)
def lay_on(me,c,u,v,n,h,m):
    c,u,v,n=[Vector(q) for q in(c,u,v,n)]
    for w in me.vertices: w.co=c+u*w.co.x+v*w.co.y+n*h
    me.update(); me.materials.clear(); me.materials.append(m)
    if len(me.polygons) and sum((p.normal*p.area for p in me.polygons),Vector()).dot(n)<0: me.flip_normals()
    ob=bpy.data.objects.new("t",me); col.objects.link(ob); return ob
GLY=json.load(open("glyph.json"))
def glyph(k,c,u,v,n,w,m,h=.0005):      # KTM or DUKE, w wide, lying on the plane at c
    cu=bpy.data.curves.new("g",'CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'
    for L in GLY[k]:
        s=cu.splines.new('POLY'); s.points.add(len(L)-1); s.use_cyclic_u=True
        for p,(x,y) in zip(s.points,L): p.co=(x*w,y*w,0,1)
    ob=bpy.data.objects.new("g",cu); col.objects.link(ob); me=bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(ob); return lay_on(me,c,u,v,n,h,m)
WHT=mat("logo_white",(238,238,238),0,.4)
ec.append(text("LC4c",(-.0230,.1712,-.2090),(-1,0,-.05),(.20,0,1),(0,1,0),.0150,mat("text_orange",(255,140,30),0,.4)))
oc=(-.1010,-.2350); ec+=[ydisc([(.0210,.1050),(.0210,.1500),(.0195,.1520),(.0165,.1520),(.0160,.1500),(0,.1500)],oc,COV,1,48),rb((oc[0],.1530,oc[1]),(.0300,.0100,.0075),.002,COV)]
c=(-.1160,-.2160); ec+=[ydisc([(.0610,.1250),(.0610,.1530),(.0590,.1560),(.0480,.1585),(.0450,.1570)],c,COV,-1),ydisc([(.0450,.1570),(.0430,.1545),(.0250,.1545),(.0240,.1575),(.0215,.1590)],c,COVR,-1),ydisc([(.0215,.1590),(.0150,.1590),(.0145,.1570),(0,.1570)],c,COV,-1)]
for x,z,s in((.0350,-.0890,1),(.0590,-.1600,1),(.0350,-.2250,1),(-.0190,-.3080,1),(-.0870,-.2990,1),(-.1340,-.1690,1),(-.0990,-.0990,1),(-.0460,-.0880,-1),(-.0760,-.2560,-1),(.0080,-.1210,-1),(.0050,-.2410,-1),(-.0360,-.2020,-1)):
    h=[t.ray_cast(V3(x,s*.5,z),V3(0,-s,0))[0] for t in(bvh("scan_trim"),bvh("scan_alu"),bvh("scan_dark"))] if 0 else None
join("engine_covers",ec)

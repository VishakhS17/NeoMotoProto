# acc.py: KTM PowerParts for the 390 Duke, modelled from KTM's own product pictures. Every part is one node called acc_<name>.
SOL=[bvh(o.name) for o in bpy.data.objects if o.type=="MESH" and o.name.startswith("scan_") and o.name not in("scan_glass",)]
def hit(p,d,far=9):
    b=[t.ray_cast(Vector(p),Vector(d)) for t in SOL]; b=[q for q in b if q[0]]; return min(b,key=lambda q:q[3]) if b else None
side=lambda x,z,s=1,dflt=.1: (lambda h:abs(h[0].y) if h else dflt)(hit((x,s*.6,z),(0,-s,0)))
SAT=mat("acc_black",(22,22,24),0,.42); GLO=mat("panel_gloss_black",(12,12,13),0,.14); TEX=mat("acc_textured",(26,26,28),0,.66); ORP=mat("frame_orange_acc",(255,92,10),0,.30); PIP=mat("piping_orange",(255,104,16),0,.45); CLO=mat("bag_cloth",(24,24,26),0,.86); SEATM=mat("acc_seat",(22,22,24),0,.70); TIT=mat("case_titanium",(176,164,148),1,.28); ZN=mat("bolt",(190,190,194),1,.34) if "BOLT" not in globals() else BOLT
CARB=texmat("carbon_weave","carbon.png",.30); FORG=texmat("carbon_forged","forged.png",.24); CRB=mat("guard_crash",(255,92,10),0,.30)
def boxuv(o,k):      # flat texture from whichever side a face looks to
    me=o.data; U=me.uv_layers.new(name="UVMap") if not me.uv_layers else me.uv_layers[0]
    for p in me.polygons:
        n=p.normal; a=max(range(3),key=lambda i:abs(n[i])); i,j=[q for q in(0,1,2) if q!=a]
        for l in p.loop_indices: c=me.vertices[me.loops[l].vertex_index].co; U.data[l].uv=(c[i]/k,c[j]/k)
    return o
def pipe(P,r,m,R=.030,seg=20,n=8):      # straight runs with bent corners, like a bent tube
    P=[Vector(p) for p in P]; Q=[P[0]]
    for a,p,b in zip(P,P[1:],P[2:]):
        u,w=a-p,b-p; k=min(R,u.length*.48,w.length*.48); s,e=p+u.normalized()*k,p+w.normalized()*k; Q+=[(1-t)**2*s+2*t*(1-t)*p+t*t*e for t in[i/n for i in range(n+1)]]
    return tube("pipe",Q+[P[-1]],r,m,seg)
def solid(o,t): 
    k=o.modifiers.new("s",'SOLIDIFY'); k.thickness=t; k.offset=0; bpy.context.view_layer.objects.active=o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.object.modifier_apply(modifier="s"); return o
def sheet(P,f,m,t=.0025,h=.006,r=.004,sharp=30):      # an outline bent over the surface f(a,b)
    bm=fan(rr_(P,r) if r else P,h); [setattr(v,"co",Vector(f(v.co.y,v.co.z))) for v in bm.verts]; me=bpy.data.meshes.new("sh"); bm.to_mesh(me); bm.free(); me.materials.append(m); o=bpy.data.objects.new("sh",me); col.objects.link(o); solid(o,t); fixn(o); o.data.polygons.foreach_set("use_smooth",[True]*len(o.data.polygons)); o.data.set_sharp_from_angle(angle=math.radians(sharp)); return o
def stack(L,m,seg=64,sharp=35,M=None):      # soft box built up in slices: (x, y, z, half length, half width, squareness, taper to the back)
    V=[]
    for x,y,z,a,b,e,tp in L:
        for j in range(seg): g=2*pi*j/seg; c,s=math.cos(g),math.sin(g); u=abs(c)**(2/e)*(1 if c>0 else -1); w=abs(s)**(2/e)*(1 if s>0 else -1); V.append((x+a*u,y+b*w*(1-tp*(u+1)/2),z))
    n=len(L); F=[(i*seg+j,i*seg+(j+1)%seg,(i+1)*seg+(j+1)%seg,(i+1)*seg+j) for i in range(n-1) for j in range(seg)]+[tuple(range(seg))[::-1],tuple(range((n-1)*seg,n*seg))]; o=fixn(obj("stack",V,F,m,sharp)); M and o.data.transform(M); return o
def ring_at(l,r,m,seg=96,M=None):
    x,y,z,a,b,e,tp=l; P=[]
    for j in range(seg+1): g=2*pi*j/seg; c,s=math.cos(g),math.sin(g); u=abs(c)**(2/e)*(1 if c>0 else -1); w=abs(s)**(2/e)*(1 if s>0 else -1); P.append(V3(x+a*u,y+b*w*(1-tp*(u+1)/2),z))
    o=tube("ring",P,r,m,8,cap=False); M and o.data.transform(M); return o
def bolt_(c,n,r=.0062,m=None):
    c,n=Vector(c),Vector(n).normalized(); return [tube("bh",[c,c+n*.0030,c+n*.0040],[r,r,r*.82],m or BOLT,24),rod(c+n*.0038,c+n*.0042,r*.48,BLK,6)]
def take(src,pred,name):      # move the faces that pass into a part of their own
    so=bpy.data.objects[src]; bm=bmesh.new(); bm.from_mesh(so.data); F=[f for f in bm.faces if pred(f.calc_center_median())]; me=so.data.copy(); b2=bmesh.new(); b2.from_mesh(me); b2.faces.ensure_lookup_table(); ids={f.index for f in F}; bmesh.ops.delete(b2,geom=[f for f in b2.faces if f.index not in ids],context='FACES'); b2.to_mesh(me); b2.free(); bmesh.ops.delete(bm,geom=F,context='FACES'); bm.to_mesh(so.data); bm.free(); o=bpy.data.objects.new(name,me); col.objects.link(o); print("INFO take",name,len(ids)); return o
def inpoly(P):
    def f(x,z):
        c=False
        for (a,b),(e,g) in zip(P,P[1:]+P[:1]):
            if (b>z)!=(g>z) and x<a+(z-b)/(g-b)*(e-a): c=not c
        return c
    return f
MIR=lambda o:(lambda c:(col.objects.link(c),c.data.transform(Matrix.Diagonal((1,-1,1,1))),c.data.flip_normals(),c)[-1])((lambda c:(setattr(c,"data",o.data.copy()),c)[-1])(o.copy()))
# ---- KTM logos on the radiator covers
lg=[]
al=take("scan_alu",lambda c:abs(c.y)>.10 and -.50<c.x<-.33 and -.03<c.z<.07,"alu_cover"); al.data.materials.clear(); al.data.materials.append(M_["panel"]); [setattr(al.data.uv_layers[0].data[l.index],"uv",(.5,.02)) for l in al.data.loops] if al.data.uv_layers else al.data.uv_layers.new(name="UVMap"); [setattr(al.data.uv_layers[0].data[l.index],"uv",(.27,.62)) for l in al.data.loops]; join("scan_panel",[bpy.data.objects["scan_panel"],al])
# ---- front mudguard, rebuilt from the side photo: a crowned blade over the tyre and a plate down each fork leg
bpy.data.objects.remove(bpy.data.objects["scan_guard"]); GM=M_["guard"]; X_=[-.770,-.758,-.740,-.700,-.660,-.620,-.580,-.540,-.500,-.488]; ZT=[.0250,.0300,.0355,.0440,.0475,.0450,.0370,.0215,-.0010,-.0090]; ZL=[.0225,.0170,.0110,-.0060,-.0240,-.0300,-.0300,-.0330,-.0400,-.0440]; WD=[.0080,.0270,.0430,.0600,.0660,.0670,.0660,.0640,.0600,.0560]; V=[]; m_=31; xs=np.linspace(X_[0],X_[-1],60)
for x in xs:
    zt,zl,w=[float(np.interp(x,X_,k)) for k in(ZT,ZL,WD)]
    for j in range(m_): g=pi*j/(m_-1); c,s_=math.cos(g),math.sin(g); y=-w*abs(c)**(2/2.9)*(1 if c>0 else -1); z=zl+(zt-zl)*abs(s_)**(2/2.3); z+=.0030*math.exp(-((abs(y)-w*.55)/.006)**2)*min(1,(x+.770)/.04); V.append((x,y,z))
o=obj("gt",V,[(i*m_+j,i*m_+j+1,(i+1)*m_+j+1,(i+1)*m_+j) for i in range(len(xs)-1) for j in range(m_-1)],GM,40); solid(o,.0034); fixn(o); gu=[o]; GP=[(-.6180,.0060),(-.5960,-.0140),(-.6010,-.0320),(-.6280,-.1000),(-.6400,-.1500),(-.6650,-.1900),(-.7270,-.2220),(-.7180,-.1400),(-.7120,-.0660),(-.6820,-.0460),(-.6640,-.0300),(-.6560,-.0020)]
def gy(x,z): k=min(1,max(0,(-.004-z)/.050)); k=k*k*(3-2*k); ax_=-.660-.24*(-.1-z); return .0655+.0290*k+.0055*k*max(0,1-abs(x-ax_)/.040)
for s in(1,-1):
    gu.append(sheet(GP,lambda a,b,s=s:V3(a,s*gy(a,b),b),GM,.0040,.0075,.006,24))
    for x,z in((-.6610,-.1170),(-.6890,-.1870)): gu+=[tube("gb",[V3(x,s*(gy(x,z)+.0010),z),V3(x,s*(gy(x,z)+.0036),z),V3(x,s*(gy(x,z)+.0046),z)],[.0092,.0092,.0080],BLK,32),rod(V3(x,s*(gy(x,z)+.0044),z),V3(x,s*(gy(x,z)+.0048),z),.0040,STEEL,6)]
join("front_guard",gu)
for s,c,u in((1,(-.4270,.0230),(-1,-.44)),(-1,(-.4290,.0240),(1,.42))):
    y=[side(c[0]+u[0]*d,c[1]+u[1]*d,s) for d in(-.024,.024)]; d_=V3(u[0]*.048,s*(y[1]-y[0]),u[1]*.048).normalized(); y0=side(*c,s); w=[side(c[0],c[1]+q,s) for q in(-.007,.007)]; vv=V3(0,s*(w[1]-w[0]),.014).normalized(); nn=d_.cross(vv).normalized(); nn=nn if nn.y*s>0 else -nn; lg.append(glyph("ktm",(c[0],s*(y0+.0012),c[1]),d_,(vv-d_*d_.dot(vv)).normalized(),nn,.0640,WHT))
for o in lg:
    bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.triangulate(bm,faces=bm.faces); [bmesh.ops.subdivide_edges(bm,edges=[e for e in bm.edges if e.calc_length()>.006],cuts=1) for _ in range(3)]; bmesh.ops.triangulate(bm,faces=bm.faces)
    for v in bm.verts: s=1 if v.co.y>0 else -1; v.co.y=s*(side(v.co.x,v.co.z,s)+.0010)
    bm.to_mesh(o.data); bm.free(); (sum(p.normal.y for p in o.data.polygons)*(1 if o.data.vertices[0].co.y>0 else -1))<0 and o.data.flip_normals()
join("logos",lg)
# ---- things that come off when a part replaces them
mir=take("scan_trim",lambda c:c.x<-.18 and ((abs(c.y)>.105 and c.z>.5000) or (c.z>.4840 and abs(c.x+.341)<.030 and abs(abs(c.y)-.162)<.034)),"mirrors_stock"); MV=[v.co.copy() for v in mir.data.vertices]; stub=[]
for s in(1,-1):
    w=[v for v in MV if v.y*s>0 and v.z<.4900 and abs(v.x+.341)<.024]; e=sum(w,Vector())/len(w); r=max((v-e).length for v in w); print("INFO stem",s,tuple(round(c,3) for c in e),round(r,4)); stub.append(tube("stub",[e-V3(0,0,.012),e+V3(0,0,.0010),e+V3(0,0,.0040),e+V3(0,0,.0052)],[min(r,.012)+.0012,min(r,.012)+.0012,min(r,.012),min(r,.012)*.7],BLK,28))
bm=bmesh.new(); bm.from_mesh(bpy.data.objects["scan_trim"].data); seen=set(); gone=[]      # crumbs of the cut mirror stems, left floating
for f in bm.faces:
    if f in seen: continue
    st_=[f]; seen.add(f); isl=[f]
    while st_:
        for e_ in st_.pop().edges:
            for g_ in e_.link_faces:
                if g_ not in seen: seen.add(g_); isl.append(g_); st_.append(g_)
    if len(isl)<1500:
        cs=[g_.calc_center_median() for g_ in isl]
        if all(abs(p.x+.341)<.07 and abs(abs(p.y)-.162)<.06 and p.z>.462 for p in cs): gone+=isl
print("INFO crumbs",len(gone)); bmesh.ops.delete(bm,geom=gone,context="FACES"); bm.to_mesh(bpy.data.objects["scan_trim"].data); bm.free()
join("mirror_plugs",stub); g=bpy.data.objects["scan_glass"]; join("mirrors_stock",[mir,g])
pil=[take("scan_seat",lambda c:c.x>.440 and c.z>.300,"seat_pillion")]; join("seat_pillion",pil)
SIL=[(.168,-.372),(.205,-.345),(.280,-.262),(.318,-.240),(.345,-.246),(.470,-.292),(.452,-.335),(.395,-.366)]; ins=inpoly(SIL); silo=take("scan_trim",lambda c:c.y>(.098 if c.x<.300 else .030) and ins(c.x,c.z),"silencer_cover")
# ---- crash bars (96012968044)
cbars=[]
for s in(1,-1):
    A=lambda x,y,z:V3(x,s*y,z); cbars+=[pipe([A(.0660,.166,-.1700),A(.0480,.186,-.1880),A(.0060,.1990,-.2270),A(-.1310,.1990,-.2400),A(-.1650,.1800,-.2120),A(-.2320,.0980,-.2000)],.0122,CRB,.026),pipe([A(-.1350,.1990,-.2380),A(-.1060,.2060,-.1200),A(-.1520,.1700,-.0200),A(-.1840,.1220,.0140),A(-.2160,.1060,.0180)],.0122,CRB,.034)]
    cbars+=[tube("fl",[A(.0720,.1560,-.1600),A(.0720,.1580,-.1600),A(.0700,.1720,-.1620),A(.0695,.1735,-.1625)],[.0170,.0185,.0185,.0170],CRB,32),rb(A(.0860,.1570,-.1420),(.0300,.0060,.0240),.0025,CRB),tube("m1",[A(-.2320,.1040,-.2000),A(-.2320,.0820,-.2000)],.0150,CRB,28),rb(A(-.2200,.1000,.0180),(.0300,.0065,.0220),.0025,CRB)]
    cbars+=bolt_(A(.0880,.1600,-.1370),(0,s,0),.0070)+bolt_(A(-.2320,.1040,-.2000),(0,s,0),.0080)+bolt_(A(-.2240,.1030,.0180),(0,s,0),.0070)
join("crash_guard",cbars)
# ---- clutch cover and ignition cover protection (96330969044, 96330968044)
c=(-.0270,-.1490); cg=[ydisc([(.0800,.1500),(.0800,.1680),(.0785,.1710),(.0700,.1810),(.0670,.1830),(.0600,.1835),(.0588,.1815),(0,.1815)],c,TEX,1)]
for a in(40,140,200,340): a=math.radians(a); p=(c[0]+.0850*math.cos(a),c[1]+.0850*math.sin(a)); cg+=[tube("ear",[V3(p[0],.1480,p[1]),V3(p[0],.1690,p[1]),V3(p[0],.1700,p[1])],[.0105,.0105,.0095],TEX,28)]+bolt_((p[0],.1695,p[1]),(0,1,0),.0068)
for k in range(6): a=2*pi*k/6+.2; cg.append(mv(plate("nt",[[(r*math.cos(a+d)+c[0],r*math.sin(a+d)+c[1]) for r,d in((.0555,-.16),(.0598,-.16),(.0598,.16),(.0555,.16))]],.0030,TEX,.0004),.1825))
cg.append(glyph("ktm",(c[0],.1816,c[1]+.018),(-1,0,0),(0,0,1),(0,1,0),.0440,GLO,.0009)); join("acc_clutch_cover",cg)
c=(-.1160,-.2160); R=.0640; pts=[(R*math.cos(a)+c[0],R*math.sin(a)+c[1]) for a in np.linspace(math.radians(130),math.radians(395),70)]+[(c[0]+.012,c[1]+.012)]; ig=[mv(plate("ig",[pts[::-1]],.0120,TEX,.0025),-.1640)]
for a in(135,205,270,345,30): a=math.radians(a); p=(c[0]+.0665*math.cos(a),c[1]+.0665*math.sin(a)); ig+=[tube("ear",[V3(p[0],-.1380,p[1]),V3(p[0],-.1700,p[1]),V3(p[0],-.1712,p[1])],[.0098,.0098,.0088],TEX,28)]+bolt_((p[0],-.1708,p[1]),(0,-1,0),.0064)
ig.append(glyph("ktm",(c[0]+.002,-.1702,c[1]-.026),(1,0,0),(0,0,1),(0,-1,0),.0400,GLO,.0008)); join("acc_ignition_cover",ig)
# ---- fly screen (6170890804449)
fx=lambda y,z:V3(-.4990+.560*(z-.357)+.32*max(0,z-.44)**1.3-.0080*math.exp(-(y/.016)**2)+.55*max(0,abs(y)-.036)-.05*max(0,.036-abs(y)),y,z)
FP=[(0,.360),(.030,.362),(.044,.374),(.090,.440),(.0985,.472),(.0800,.522),(.0700,.518),(.0480,.488),(0,.480)]; o=boxuv(sheet(FP+[(-a,b) for a,b in FP[1:-1][::-1]],lambda y,z:fx(y,z),CARB,.0030,.0050,.004,28),.060); fs=[o]
for y,z in((.052,.462),(-.052,.462),(0,.408)): p=fx(y,z); n=(fx(y+.002,z)-fx(y-.002,z)).cross(fx(y,z+.002)-fx(y,z-.002)).normalized(); n=n if n.x<0 else -n; fs+=[tube("st",[p-n*.018,p+n*.0020],.0060,BLK,18)]+bolt_(p+n*.0014,n,.0068,BLK)
p=fx(0,.376); n=V3(-.87,0,.49); fs.append(glyph("ktm",p+n*.0068,(0,-1,0),n.cross(V3(0,-1,0)).normalized()*(1 if n.cross(V3(0,-1,0)).z>0 else -1),n,.0260,WHT)); join("flyscreen",fs)
# ---- bar-end mirrors (00010000417) and handlebar ends (93002904144)
GE=lambda s,o=0:V3(-.2500,s*(.3760+o),.4290); bm_=[]; he=[]
HX=[(-.056,.004),(-.044,.036),(-.012,.047),(.036,.043),(.058,.020),(.050,-.018),(.014,-.043),(-.030,-.036)]
for s in(1,-1):
    e=GE(s); Y=V3(0,s,0); bm_+=[tube("cl",[e+Y*.001,e+Y*.013],.0205,SAT,36),tube("pl",[e+Y*.013,e+Y*.0170,e+Y*.0180],[.0150,.0150,.0130],SAT,32),rb(e+V3(-.004,s*.007,.024),(.020,.011,.020),.003,SAT),pipe([e+V3(-.004,s*.007,.026),e+V3(-.010,s*.016,.052),e+V3(-.016,s*.022,.088)],[.0066]*1 and .0066,SAT,.02)]
    H=e+V3(-.0200,s*.0200,.1000); n=V3(1,-s*.10,-.04).normalized(); B=basis(n).to_4x4(); D=[(s*a,b) for a,b in HX]
    for th,k,m,dx in(((.0,1),.0,SAT,0),):
        rgs=[(-.0150,.62),(-.0120,.80),(-.0050,.97),(.0020,1.0),(.0050,1.0),(.0058,.975)]; Q=rr_(D,.010,6); V=[V3(x,a*q,b*q) for x,q in rgs for a,b in Q]; N_=len(Q); F=[(i*N_+j,i*N_+(j+1)%N_,(i+1)*N_+(j+1)%N_,(i+1)*N_+j) for i in range(len(rgs)-1) for j in range(N_)]+[tuple(range(N_)),tuple(range((len(rgs)-1)*N_,len(rgs)*N_))]; o=fixn(obj("mh",V,F,SAT,30)); o.data.transform(Matrix.Translation(H)@B); bm_.append(o)
        g=obj("mg",[V3(.0063,a*.94,b*.94) for a,b in Q],[tuple(range(N_))],M_["glass"]); g.data.polygons[0].normal.x<0 and g.data.flip_normals(); g.data.transform(Matrix.Translation(H)@B); bm_.append(g)
    bm_+=[tube("op",[H-n*.0145,H-n*.0200,H-n*.0210],[.0095,.0095,.0080],OR,32)]
    he+=[tube("he",[e-Y*.001,e+Y*.0002,e+Y*.0110,e+Y*.0130],[.0185,.0200,.0200,.0180],OR,64),tube("hc",[e+Y*.0128,e+Y*.0133],.0088,BLK,32)]+bolt_(e+Y*.0125,Y,.0055)+[glyph("ktm",e+V3(0,s*.0131,-.0128),(-s,0,0),(0,0,1),(0,s,0),.0125,WHT,.0002)]
join("mirrors_bar_end",bm_); join("acc_bar_ends",he)
# ---- Akrapovic slip-on (96005979000): titanium can with a carbon end piece, and the exhaust cover (96305990044)
ak=[loft("can",[((.1200,.070,-.3310),(1,0,0),.0300,.0265,3),((.1500,.074,-.3240),(1,0,0),.0380,.0310,3.2),((.1800,.078,-.3130),(1,0,0),.0520,.0400,3.6),((.2300,.080,-.3050),(1,0,0),.0560,.0440,3.8),((.3150,.080,-.3020),(1,0,0),.0560,.0400,3.8),((.3400,.080,-.3020),(1,0,0),.0480,.0320,3.4)],TIT,56)]
AK=[(.1620,-.3560),(.1700,-.3000),(.1960,-.2640),(.2560,-.2500),(.3340,-.2620),(.3860,-.2960),(.3740,-.3180),(.3300,-.3500),(.2900,-.3580)]; OUT=[(.3180,-.3230),(.3000,-.3060),(.3080,-.2860),(.3400,-.2840),(.3570,-.2990),(.3440,-.3210)]
yy=lambda x,z:.1520-.35*max(0,x-.300)-.6*max(0,abs(z+.306)-.036); o=mv(plate("ak",[rr_(AK,.008,4),rr_(OUT,.006,4)[::-1]],.0200,CARB,.0030),0)
for v in o.data.vertices: v.co.y+=yy(v.co.x,v.co.z)
o.data.update(); ak.append(boxuv(o,.060)); q=rr_(OUT,.006,4); cx,cz=np.mean([p[0] for p in q]),np.mean([p[1] for p in q]); N_=len(q)
V=[V3(cx+(x-cx)*k,yy(x,z)+d,cz+(z-cz)*k) for k,d in((1.02,.0060),(1.04,.0135),(.98,.0145),(.90,.0110),(.84,-.012),(.80,-.040)) for x,z in q]; ak.append(fixn(obj("tip",V,[(i*N_+j,i*N_+(j+1)%N_,(i+1)*N_+(j+1)%N_,(i+1)*N_+j) for i in range(5) for j in range(N_)],TIT,40))); ak.append(obj("dark",[V3(cx+(x-cx)*.81,yy(x,z)-.036,cz+(z-cz)*.81) for x,z in q],[tuple(range(N_))],BLK)); ak[-1].data.polygons[0].normal.y<0 and ak[-1].data.flip_normals()
ak.append(text("AKRAPOVIC",(.2300,yy(.23,-.300)+.0102,-.3020),(-1,0,0),(0,0,1),(0,1,0),.0100,WHT)); ak.append(rb((.2720,yy(.27,-.302)+.0103,-.3020),(.0070,.0006,.0070),.0002,mat("akra_red",(214,22,34),0,.4)))
for x,z in((.2050,-.2760),(.1950,-.3360),(.2850,-.3400)): ak+=bolt_((x,yy(x,z)+.0100,z),(0,1,0),.0058)
join("acc_akrapovic",ak)
so=bpy.data.objects["silencer_cover"]; ec_=so.copy(); ec_.data=so.data.copy(); col.objects.link(ec_); ec_.data.materials.clear(); ec_.data.materials.append(FORG); ec_.data.materials.append(TIT)
for v,n in zip(ec_.data.vertices,[v.normal.copy() for v in ec_.data.vertices]): v.co+=n*.0024
bm=bmesh.new(); bm.from_mesh(ec_.data)      # straight cuts: the front edge, then where carbon meets titanium
bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(.2150,0,-.300),plane_no=V3(-1,0,.35).normalized(),clear_outer=True); nl=V3(1,0,-.35).normalized(); pc=V3(.322,0,-.300); bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=pc,plane_no=nl)
for q_ in bm.faces: q_.material_index=1 if (q_.calc_center_median()-pc).dot(nl)>0 else 0
bm.to_mesh(ec_.data); bm.free(); print("INFO cover x",min(v.co.x for v in so.data.vertices),max(v.co.x for v in so.data.vertices))
boxuv(ec_,.10); ec_.name="acc_exhaust_cover"
# ---- pillion seat cover (00010000412) and ergo pillion seat (96307947044)
def cowl(S,m,sec,sharp):
    V=[];n=len(sec)*2
    for x,w,z0,z1 in S: half=[(w*a,z0+(z1-z0)*b) for a,b in sec]; V+=[V3(x,a,b) for a,b in half]+[V3(x,-a,b) for a,b in half[::-1]]
    N_=len(S); F=[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(N_-1) for j in range(n)]+[tuple(range(n))[::-1],tuple(range((N_-1)*n,N_*n))]; return fixn(obj("cowl",V,F,m,sharp))
SB=[(.4420,.0800,.3080,.3300),(.4540,.0960,.3110,.3720),(.5000,.1050,.3180,.3960),(.5800,.1050,.3330,.4130),(.6600,.0960,.3480,.4190),(.7200,.0770,.3590,.4150),(.7620,.0530,.3670,.4030),(.7700,.0470,.3700,.3860)]
o=cowl(SB,GLO,[(1,.0),(1.02,.10),(1.0,.34),(.62,.86),(.40,.90),(.34,1.0)],14); pc=[o]; RD=[(.4700,.0270,.3930,.3985),(.5200,.0330,.4030,.4080),(.6000,.0290,.4160,.4210),(.6800,.0190,.4190,.4232),(.7300,.0080,.4130,.4170)]; pc.append(cowl(RD,SAT,[(1,0),(1,.6),(.86,1)],25)); join("acc_pillion_cover",pc)
sup=[(1,0),(1.03,.18),(1.02,.45),(.95,.70),(.80,.88),(.55,.97),(.25,1)]; SE=[(.4400,.0820,.3080,.3400),(.4480,.0940,.3090,.3620),(.4640,.1010,.3120,.3830),(.4950,.1060,.3170,.3980),(.5500,.1070,.3270,.4040),(.6100,.1040,.3390,.4070),(.6700,.0950,.3500,.4100),(.7200,.0790,.3590,.4090),(.7520,.0600,.3650,.4040),(.7660,.0480,.3680,.3930)]; es=[cowl(SE,SEATM,sup,50)]
for s in(1,-1): es.append(tube("pp",[V3(x,s*w*1.012,z0+.0050) for x,w,z0,z1 in SE],.0030,PIP,10)); es.append(tube("st",spl([(.4580,s*.060,.3720),(.4900,s*.078,.3905),(.5600,s*.060,.4040),(.6050,s*.026,.4070),(.6120,0,.4073)],8),.0009,PIP,6))
es.append(glyph("ktm",(.5250,0,.4025),(0,1,0),(-.995,0,-.09),(-.09,0,1),.0620,TEX,.0010)); join("acc_ergo_seat",es)
# ---- radiator grille (96035936044)
rxz=lambda z:float(np.interp(z,[-.085,-.06,-.02,.02,.06,.075],[-.322,-.338,-.366,-.391,-.417,-.427]))-.0070; gr=[]; rp=lambda y,z:V3(rxz(z)-.010*(1-(y/.12)**2),y,z)
for z in np.linspace(-.080,.066,11): gr.append(tube("sl",[rp(y,z) for y in np.linspace(-.120,.120,13)],.0019 if -.079<z<.065 else .0034,SAT,8))
for y in(-.120,-.044,.044,.120): gr.append(tube("up",[rp(y,z) for z in np.linspace(-.080,.066,9)],.0034 if abs(y)>.1 else .0026,SAT,8))
for s in(1,-1):
    for z in(-.062,.050): gr.append(tube("ey",[rp(s*.128,z)-V3(.002,0,0),rp(s*.128,z)+V3(.002,0,0)],.0085,SAT,24))
join("acc_radiator_grille",gr)
# ---- crash bungs: front axle (94509945044), rear axle (96010945044), swingarm (96303994044)
def bung(c,s,r=.0250,L=.0400):
    Y=V3(0,s,0); c=Vector(c); o=[tube("b",[c,c+Y*.003,c+Y*(L*.45),c+Y*(L-.007),c+Y*L],[r*.80,r*.94,r,r*.93,r*.78],TEX,48),tube("d",[c+Y*(L-.0010),c+Y*(L+.0016),c+Y*(L+.0024)],[r*.66,r*.66,r*.60],OR,40)]+bolt_(c+Y*(L+.0018),Y,.0056); o.append(glyph("ktm",c+Y*(L+.0025)+V3(0,0,-r*.42),(-s,0,0),(0,0,1),Y,r*.62,WHT,.0002)); return o
fb=[]; rbg=[]
for s in(1,-1): fb+=bung((-.6560,s*(side(-.6560,-.2600,s)-.004),-.2600),s); y=max(.112,min(.145,side(.6605,-.2500,s,.125))); rbg+=bung((.6605,s*(y-.002),-.2500),s)
join("acc_bungs_front",fb); join("acc_bungs_rear",rbg); sw_=[]
for s in(1,-1):
    P=[(.4300,-.2060),(.5450,-.2280),(.5400,-.2520),(.4250,-.2440)]; y=max(side(.48,-.225,s),side(.53,-.238,s)); sw_.append(mv(plate("sw",[rr_(P,.004,4)],.0200,TEX,.0035),s*(y+.008))); sw_+=bolt_((.4500,s*(y+.0175),-.2260),(0,s,0),.0058)
join("acc_bungs_swingarm",sw_)
# ---- grab handles (96312908044)
gh=[]
for s in(1,-1):
    A=lambda x,y,z:V3(x,s*y,z)
    def bar_(P,W,H): P=spl(P,8); n=len(P); return loft("gh",[(p,(P[min(i+1,n-1)]-P[max(i-1,0)]),float(np.interp(i/(n-1),np.linspace(0,1,len(W)),W)),float(np.interp(i/(n-1),np.linspace(0,1,len(H)),H)),3.4) for i,p in enumerate(P)],SAT,22)
    gh+=[bar_([A(.4900,.1090,.3020),A(.5600,.1330,.3300),A(.6600,.1370,.3640),A(.7500,.1160,.3930),A(.8050,.0840,.4080)],[.0060,.0095,.0105,.0095,.0060],[.0110,.0150,.0120,.0110,.0060]),bar_([A(.5700,.1040,.3080),A(.6200,.1210,.3260),A(.6900,.1270,.3560),A(.7300,.1220,.3820)],[.0055,.0075,.0075,.0060],[.0100,.0110,.0100,.0080])]
join("acc_grab_handles",gh)
# ---- top case carrier (96312927044C1) and top case (95812927144)
rk=[]
for s in(1,-1):
    A=lambda x,y,z:V3(x,s*y,z); rk+=[pipe([A(.4600,.1130,.2700),A(.5000,.1220,.2950),A(.7350,.1080,.4000),A(.8000,.0800,.4180)],.0078,SAT,.03),pipe([A(.6050,.1130,.2920),A(.6500,.1200,.3300),A(.7350,.1080,.3985)],.0066,SAT,.02),tube("en",[A(.4600,.1050,.2700),A(.4600,.1220,.2700)],.0115,SAT,24)]+bolt_(A(.4600,.1218,.2700),(0,s,0),.0068)
PL=[(.7450,.0480),(.7700,.0760),(.8350,.0960),(.8750,.0780),(.9050,.0880),(.9350,.0560)]; PLm=PL+[(a,-b) for a,b in PL[::-1]]; HL=[rr_([(.7800,.0220),(.8250,.0420),(.8700,.0220),(.8700,-.0220),(.8250,-.0420),(.7800,-.0220)],.006,4)]+[rr_([(.8450,s*.052),(.8550,s*.066),(.8950,s*.058),(.8880,s*.046)][::s],.003,3) for s in(1,-1)]
o=plate("rp",[rr_(PLm,.008,4)]+[h[::-1] for h in HL],.0040,SAT,.0008); o.data.transform(Matrix.Translation((0,0,.4240))@Matrix.Rotation(-pi/2,4,'X')); rk.append(fixn(o)); join("acc_rack",rk)
TC=[(.8600,0,.4290,.1050,.1050,4,.0),(.8600,0,.4320,.1130,.1130,4,.0),(.8620,0,.4700,.1300,.1330,4,.0),(.8640,0,.5080,.1420,.1480,4,.02),(.8640,0,.5110,.1400,.1460,4,.02),(.8640,0,.5270,.1400,.1460,4,.02),(.8640,0,.5300,.1430,.1490,4,.02),(.8620,0,.5520,.1360,.1420,3.8,.03),(.8590,0,.5820,.1130,.1180,3.6,.05),(.8570,0,.5950,.0980,.1020,3.4,.05),(.8570,0,.5990,.0880,.0920,3.4,.05)]
tc=[stack(TC,TEX,72,22),ring_at((.8640,0,.5325,.1428,.1488,4,.02),.0026,PIP),ring_at((.8640,0,.5190,.1402,.1462,4,.02),.0016,ZN)]
tcb=BVT.FromPolygons([v.co.copy() for v in tc[0].data.vertices],[tuple(p.vertices) for p in tc[0].data.polygons])
for a,b in((1,1),(1,-1),(-1,1),(-1,-1)): tc.append(tube("rib",[V3(x,y,tcb.ray_cast(V3(x,y,1),V3(0,0,-1))[0].z-.0012) for x,y in[(.8570+a*k*.125,b*k*.130) for k in np.linspace(.26,.93,16)]],[.0030]+[.0052]*14+[.0030],TEX,12))
tc+=[rb((.8570,0,.5998),(.0300,.0640,.0040),.0012,SAT),glyph("ktm",(.8570,0,.6019),(0,1,0),(-1,0,0),(0,0,1),.0500,WHT),pipe([(1.0000,-.045,.4900),(1.0220,-.038,.4920),(1.0220,.038,.4920),(1.0000,.045,.4900)],.0058,SAT,.012)]; join("acc_top_case",tc)
# ---- pillion seat bag (96012973000)
T_=Matrix.Translation((.6000,0,.3960))@Matrix.Rotation(-.105,4,'Y'); SG=[(0,0,-.0140,.1430,.0960,3.4,.34),(0,0,-.0100,.1500,.1020,3.4,.34),(.002,0,.0200,.1620,.1120,3.4,.34),(.004,0,.0360,.1660,.1150,3.4,.34),(.004,0,.0400,.1650,.1140,3.4,.34),(.006,0,.0620,.1500,.0980,3.2,.36),(.004,0,.0850,.1180,.0720,3.0,.40),(-.002,0,.0980,.0860,.0480,2.8,.42),(-.004,0,.1020,.0660,.0350,2.8,.42)]
sg=[stack(SG,TEX,72,24,T_),ring_at((.004,0,.0385,.1662,.1152,3.4,.34),.0026,PIP,96,T_),ring_at((.003,0,.0270,.1645,.1138,3.4,.34),.0015,ZN,96,T_)]; o=glyph("ktm",(-.130,0,.0740),(0,1,0),(.60,0,.80),(-.80,0,.60),.0300,WHT); o.data.transform(T_); sg.append(o); join("acc_seat_bag",sg)
# ---- tank bag (96012919044)
T_=Matrix.Translation((-.1250,0,.4260))@Matrix.Rotation(.10,4,'Y'); TB=[(0,0,.0000,.0780,.0560,3,.0),(0,0,.0030,.0860,.0640,3.2,.0),(.0,0,.0450,.1020,.0780,3.2,.04),(.0,0,.0480,.1000,.0760,3.2,.04),(0,0,.0530,.1000,.0760,3.2,.04),(0,0,.0560,.1040,.0800,3.2,.04),(.0,0,.0900,.1120,.0860,3.2,.06),(.0,0,.0930,.1125,.0865,3.2,.06),(.002,0,.1120,.1040,.0780,3.0,.08),(.004,0,.1330,.0800,.0580,2.8,.10),(.004,0,.1410,.0600,.0420,2.8,.10)]
tb=[stack(TB[:8],CLO,72,30,T_),stack(TB[7:],TEX,72,24,T_),ring_at((0,0,.0925,.1130,.0868,3.2,.06),.0026,PIP,96,T_),ring_at((0,0,.0505,.1004,.0764,3.2,.04),.0016,ZN,96,T_),ring_at((0,0,.0790,.1106,.0846,3.2,.05),.0015,ZN,96,T_)]; o=pipe([(-.062,-.030,.128),(-.076,-.030,.146),(-.076,.030,.146),(-.062,.030,.128)],.0052,SAT,.014); o.data.transform(T_); tb.append(o); o=glyph("ktm",(.004,0,.1412),(0,1,0),(-1,0,0),(0,0,1),.0440,WHT); o.data.transform(T_); tb+=[o,tube("tr",[V3(-.1250,0,.4180),V3(-.1250,0,.4290)],.0560,SAT,48)]; join("acc_tank_bag",tb)
# ---- orange caps: oil plug 9633092004404A, coolant cover 9633590304404A, chain adjusters 9631098304404A
oc=(-.1010,-.2350); op=[ydisc([(.0200,.1500),(.0200,.1560),(.0185,.1580),(.0150,.1580),(.0145,.1560),(0,.1560)],oc,OR,1,56),rb((oc[0],.1590,oc[1]),(.0290,.0090,.0070),.002,OR)]; cx,cz=-.1050,.0180; y=side(cx,cz,1); op+=[ydisc([(.0135,y-.004),(.0135,y+.0100),(.0120,y+.0120),(0,y+.0120)],(cx,cz),OR,1,48)]
for s in(1,-1): y=side(.7000,-.2620,s,.125); op.append(rb((.7060,s*(y-.002),-.2640),(.0220,.0160,.0400),.003,OR)); op+=bolt_((.7060,s*(y+.0058),-.2560),(0,s,0),.0045)
join("acc_orange_caps",op)
# ---- wheel rim stickers (94309999000)
RST=texmat("rim_sticker","rim_sticker.png",.38)
for w,cc_ in(("wheel_front_rim",FC),("wheel_rear_rim",RC_)):
    rs=[]
    H_=.0410 if "front" in w else .0545
    for s in(1,-1):
        for a0 in(0,pi):
            N_=56; V=[];UV=[]; rr0=[float(q) for q in np.linspace(.2050,.2185,6)]; RB=bvh(w)
            for i in range(N_+1):
                a=a0+.35+(2.35*i/N_)*(1 if s<0 else -1); 
                for j_,r in enumerate(rr0): x_,z_=cc_.x+r*math.cos(a),cc_.z+r*math.sin(a); h_=RB.ray_cast(V3(x_,s,z_),V3(0,-s,0))[0]; V.append(V3(x_,h_.y+s*.0007,z_)); UV.append((i/N_,1-j_/5))
            o=obj("rs",V,[(6*i+j_,6*i+j_+1,6*i+j_+7,6*i+j_+6) for i in range(N_) for j_ in range(5)],RST); U=o.data.uv_layers.new(name="UVMap"); [setattr(U.data[l.index],"uv",UV[l.vertex_index]) for l in o.data.loops]; sum(p.normal.y for p in o.data.polygons)*s<0 and o.data.flip_normals(); rs.append(o)
    join("acc_rim_stickers_"+("front" if "front" in w else "rear"),rs)
# ---- wave brake disc (94509960000): stands in for the round front disc
N_=600; ou=[((.1540+.0024*math.cos(20*2*pi*i/N_))*math.cos(2*pi*i/N_),(.1540+.0024*math.cos(20*2*pi*i/N_))*math.sin(2*pi*i/N_)) for i in range(N_)]; inn=[]
for i in range(N_): a=2*pi*i/N_; d=((a-PF+pi/5)%(2*pi/5))-pi/5; r=.1240+.0022*math.cos(20*a); r-=(r-.0975)*math.exp(-(d*.123/.0105)**4); inn.append((r*math.cos(a),r*math.sin(a)))
H=[inn[::-1]]+[circ(.0030,10,r*math.cos(a),r*math.sin(a))[::-1] for i in range(60) for a,r in [(2*pi*i/60+.03,(.1315,.1390,.1465)[i%3])]]; wv=[mv(plate("wd",[ou]+H,.0046,DSC,.0004),.0530)]
for k in range(5): a=PF+2*pi*k/5; c=V3(.1060*math.cos(a),.0530,.1060*math.sin(a)); wv+=[tube("rv",[c-V3(0,.0040,0),c+V3(0,.0045,0),c+V3(0,.0053,0)],[.0072,.0072,.0060],BOLT,24),tube("boss",[c-V3(0,.0023,0),c-V3(0,.0260,0)],[.0095,.0125],WHL,20)]
o=join("acc_wave_disc",wv); mv(o,0,FC.x,FC.z)

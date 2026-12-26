# lamp.py: the whole headlight, outlines read off the straight-on, three-quarter and night photos (hlook.py, hcmp.py puts ours beside them)
DRL=mat("drl_strip",(240,241,240),0,.18); EDGE=mat("lens_edge",(214,220,226),0,.10); RCHIP=mat("led_reflector_chip",(240,240,232),0,.3); GLOSS=mat("lamp_black",(7,7,9),0,.14); hl=[]; LT=M_["trim"]; SHELL=[]
_gz=np.polyfit([.14,.17,.19,.22,.24,.26,.28,.30,.32,.345,.37,.39],[-.6350,-.6340,-.6310,-.6230,-.6160,-.6050,-.5900,-.5710,-.5460,-.5100,-.4720,-.4400],5); GX=lambda y,z:float(np.polyval(_gz,z))+.22*abs(y)+2.8*y*y
gx=GX
def offs(P,d):      # move a (y,z) outline inwards by d (outwards if negative), corners kept sharp
    P=[Vector(p) for p in P]; ar=sum(a.x*b.y-b.x*a.y for a,b in zip(P,P[1:]+P[:1])); sg=1 if ar>0 else -1; out=[]
    for i,p in enumerate(P):
        a=(p-P[i-1]).normalized(); b=(P[(i+1)%len(P)]-p).normalized(); na=Vector((-a.y,a.x))*sg; nb=Vector((-b.y,b.x))*sg; m=(na+nb).normalized(); out.append((p+m*(d/max(.45,m.dot(na))))[:])
    return out
def dens(P,h=.006):      # extra points along an outline, so it follows the curved glass
    out=[]
    for a,b in zip(P,P[1:]+P[:1]):
        n=max(1,int(math.dist(a,b)/h)); out+=[(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n) for i in range(n)]
    return out
def ring(rows,m,s,ang=40):      # skin between outlines: each row is (outline, depth behind the glass)
    n=len(rows[0][0]); V=[(GX(y,z)+(d[i] if isinstance(d,list) else d),s*y,z) for P,d in rows for i,(y,z) in enumerate(P)]; F=[(r*n+i,r*n+(i+1)%n,(r+1)*n+(i+1)%n,(r+1)*n+i) for r in range(len(rows)-1) for i in range(n)]; return fixn(obj("ring",V,F,m,ang))
# ---- the two arms: a flat upper and a flat lower face that fold at the elbow
def plane(a,b,c): n=(V3(*b)-V3(*a)).cross(V3(*c)-V3(*a)); return lambda y,z:a[0]-(n.y*(y-a[1])+n.z*(z-a[2]))/n.x
T_,O_,E_=(-.4760,.0675,.3690),(-.5100,.1345,.3160),(-.5690,.0920,.2960); R1=(-.5640,.1070,.2970); UP=plane(T_,O_,R1); O2=(-.5220,.1340,.2975); R2=(-.6090,.0690,.1900); LOW=plane(R1,O2,R2)
# each arm folds twice: at the elbow, and along a ridge just inside the light strip, so side-on the strip sits right behind the leading edge
E0=(-.5150,.0680,.3420); B1=(LOW(.0935,.2000),.0935,.2000); B2=(-.6140,.0540,.1810)
fr=[T_,O_,O2,B1,R2,B2,E_,E0]; dl=((.024,0,-.004),(.034,-.018,-.004),(.036,-.018,-.004),(.024,-.014,.002),(.030,-.004,.006),(.030,.006,.008),(.040,-.002,0),(.034,-.002,0)); bk=[tuple(a+b for a,b in zip(p,d)) for p,d in zip(fr,dl)]; n=8
SHELL.append(cage("arm",fr+[R1]+bk,[(0,1,8),(1,2,8),(7,0,8,6),(8,2,3,4),(6,8,4,5)]+[(i,(i+1)%n,9+(i+1)%n,9+i) for i in range(n)]+[(9,10,11,15,16),(15,11,12,13,14)],LT,.0030,4))
def pane(P,H):      # flat light pane in a thin gloss frame, set into the arm
    P_=[(H(y,z),y,z) for y,z in P]; Q_=[(H(y,z),y,z) for y,z in offs(P,-.0014)]; no=(V3(*P_[1])-V3(*P_[0])).cross(V3(*P_[2])-V3(*P_[0])).normalized(); no=no if no.x<0 else -no; k=len(P); g=[]
    for W_,lo_,hi_,m_,b_ in((Q_,-.003,.0003,GLOSS,.0002),(P_,-.003,.0010,DRL,.0004)): g.append(cage("pane",[V3(*p)+no*lo_ for p in W_]+[V3(*p)+no*hi_ for p in W_],[tuple(range(k,2*k))]+[(i,(i+1)%k,k+(i+1)%k,k+i) for i in range(k)],m_,b_,2))
    return g
hl+=pane([(.0905,.3465),(.0855,.3350),(.1020,.3030),(.1255,.3145)],UP); hl+=pane([(.1235,.2915),(.1070,.2835),(.0715,.2005),(.0865,.2060)],LOW)
# ---- glass outline, one half: spine side, tip, lower corner, widest point, top corner, under the cowl
GP=[(.0100,.1805),(.0460,.1990),(.0765,.2830),(.0550,.3370),(.0160,.3250),(.0110,.3000)]
def corners(P,r,k=9):      # a soft line: wide rounds at the corners, a short straight run between them
    P=[Vector(p) for p in P]; out=[P[0][:]]
    for a,b,c in zip(P,P[1:],P[2:]):
        u,v=b+(a-b).normalized()*r,b+(c-b).normalized()*r; out+=[((1-t)**2*u+2*t*(1-t)*b+t*t*v)[:] for t in[i/k for i in range(k+1)]]
    return out+[P[-1][:]]
# top reflector: rounded all the way, the shoulder just a little more angled than a plain arc
ARC=corners([(.0160,.3182),(.0405,.3166),(.0640,.2930),(.0630,.2565)],.0130); LOWR=[(.0400,.2580),(.0160,.2585)]; UPS=ARC+LOWR; UPC=[ARC[i] for i in(0,1,4,7,10,13,17,20,21)]+LOWR; LOC=[(.0165,.2350),(.0545,.2350),(.0535,.2265),(.0460,.2135),(.0310,.2055),(.0165,.2015)]
def span(P,z):
    X=[]
    for a,b in zip(P,P[1:]+P[:1]):
        if min(a[1],b[1])-1e-9<=z<=max(a[1],b[1])+1e-9 and abs(a[1]-b[1])>1e-9: X.append(a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1]))
    return min(X),max(X)
vspan=lambda P,y:span([(b,a) for a,b in P],y)
CH=lambda z:float(np.interp(z,[.176,.189,.200,.218,.240,.270,.300],[.0030,.0045,.0058,.0075,.0090,.0100,.0105]))
YIN=lambda z:float(np.interp(z,[.1805,.3000,.3250],[.0100,.0110,.0160]))
dp_=lambda y,z:GX(y,z)+.0100
def cell2(P,nc,s,depth):      # a mirror bowl of upright facets, each tilted its own way, under a dark hood with the light source
    z1,z0=max(p[1] for p in P),min(p[1] for p in P); ya,yb=min(p[0] for p in P)+.0006,max(p[0] for p in P)-.0002; g=[]; V=[];F=[]; R=26; S=6; rg=np.random.default_rng(7+nc)
    for c in range(nc):
        o=len(V); tl=rg.uniform(-.0022,.0022); bl=rg.uniform(-.0016,.0016)
        for i in range(R+1):
            v=i/R; br=.0016*max(0,1-abs(v-.42)/.16)
            for j in range(S+1):
                u=(c+j/S)/nc; y=ya+(yb-ya)*u; zb,zt=vspan(P,y); z=zt+(zb-zt)*(.002+.996*v); e=.7*(1-min(1,(min(u,1-u)*9))**2); q=math.sin(math.pi*min(1,v*1.02))**.28 if 0<v<1 else 0; dep=depth*q*(1-.55*e); fl=.0032*math.sin(math.pi*j/S)*math.sin(math.pi*v); V.append((dp_(y,z)+dep-fl+(tl*(j/S-.5)+bl*v+br)*q,s*y,z))
        W=S+1; F+=[(o+i*W+j,o+i*W+j+1,o+(i+1)*W+j+1,o+(i+1)*W+j) for i in range(R) for j in range(S)]
    o=mesh_("bowl",V,F,REFL)
    if sum(p.normal.x for p in o.data.polygons)>0: o.data.flip_normals()
    g.append(o); zz=z1-.0045; a,b=span(P,zz); m_=a+(b-a)*.42; w=(b-a)*.30; x=dp_(m_,zz)
    if P is not UPS: g+=[rb((x+.0130,s*m_,zz+.0010),(.0180,2*w,.0052),.0010,LDARK),rb((x+.0130,s*m_,zz-.0024),(.0075,w*.9,.0014),.0004,RCHIP)]
    D_=dens(P); g.append(ring([(D_,.0094),(D_,.0086),(offs(D_,-.0006),.0082),(offs(D_,-.0006),.0100)],GLOSS,s)); A=ARC if P is UPS else []
    if A:      # bright line over the arc
        N_=[Vector((A[min(i+1,len(A)-1)][1]-A[max(i-1,0)][1],A[max(i-1,0)][0]-A[min(i+1,len(A)-1)][0])).normalized() for i in range(len(A))]
        q=[(GX(y,z)+d,s*y,z) for d,o_ in((.0078,-.0022),(.0066,-.0008),(.0076,.0006)) for y,z in [(p[0]+o_*n_.x,p[1]+o_*n_.y) for p,n_ in zip(A,N_)]]; k=len(A); g.append(fixn(obj('arc',q,[(r*k+i,r*k+i+1,(r+1)*k+i+1,(r+1)*k+i) for r in range(2) for i in range(k-1)],CHR,40)))
    return g
for s in(1,-1):
    hl+=cell2(UPS,8,s,.030)+cell2(LOC,8,s,.024); D=dens(GP)
    # clear lens, its bright returned edge, and the stepped black frame round it
    bm=fan(rr_([(s*a,b) for a,b in GP],.0025,4),.0045)
    for v in bm.verts: v.co.x=GX(v.co.y,v.co.z)
    me=bpy.data.meshes.new("gl"); bm.to_mesh(me); bm.free(); me.materials.append(M_["lampglass"]); o=bpy.data.objects.new("gl",me); col.objects.link(o); fixn(o); me.polygons.foreach_set("use_smooth",[True]*len(me.polygons))
    if sum(p.normal.x for p in me.polygons)>0: me.flip_normals()
    hl.append(o)
    hl.append(ring([(offs(D,.0030),.0030),(offs(D,.0026),.0007),(offs(D,.0004),-.0006),(D,.0010),(D,.0068)],EDGE,s))
    hl.append(ring([(offs(D,.0062),.0092),(offs(D,.0034),.0050),(offs(D,.0030),.0060)],GLOSS,s))
    FR=[p for p in GP]; Fd=dens(FR); lift=lambda Q:[(y,max(z,.1775+.36*max(0,y-.012))) for y,z in Q]; mid_=lambda y,z:y<YIN(z)+.0002 and z>.1780; gap_=lambda Q:[(YIN(z)+.0002,z) if mid_(y,z) else (y,z) for y,z in Q]; dep_=lambda Q,d:[max(d,.0066) if mid_(y,z) else d for y,z in Q]; hl.append(ring([(gap_(Q),dep_(Q,d)) for Q,d in [(Fd,.0062),(offs(Fd,-.0012),.0010),(offs(Fd,-.0030),.0014),(offs(Fd,-.0034),.0060),(lift(offs(Fd,-.0062)),.0072),(lift(offs(Fd,-.0066)),.0120),(offs(Fd,.0040),.0300),(offs(Fd,.0120),.0500)]],LT,s,30))
    # hooded band between the two mirrors, with the slanted rib that runs into the spine
    hl.append(cage("brow",[(GX(y,z)+d,s*y,z) for y,z,d in((.0150,.2582,.0090),(.0400,.2577,.0090),(.0635,.2560,.0100),(.0600,.2450,.0050),(.0380,.2470,.0045),(.0150,.2480,.0045),(.0560,.2352,.0110),(.0380,.2352,.0110),(.0150,.2352,.0110))],[(0,1,4,5),(1,2,3,4),(5,4,7,8),(4,3,6,7)],LDARK,.0010,2,mirror=False))
    hl.append(cage("rib",[(GX(y,z)+d,s*y,z) for d in(.0030,.0110) for y,z in((.0135,.2290),(.0135,.2215),(.0420,.2560),(.0355,.2560))],[(0,1,2,3),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],LDARK,.0006,2,mirror=False))
# mask behind the glass with the four openings
b_=Facets([],h=.006,lip=.004,fil=.0006); BO=offs(GP,.0032)
for k_,P,d in(("o",BO,.0100),("u",UPC,.0098),("l",LOC,.0098)):
    for i,(y,z) in enumerate(P): b_.P[f"{k_}{i}"]=("F",(GX(y,z)+d,y,z))
    for i in range(len(P)): (y0,z0),(y1,z1)=P[i],P[(i+1)%len(P)]; b_.edge(f"{k_}{i}",f"{k_}{(i+1)%len(P)}",[(GX(y0+(y1-y0)*t,z0+(z1-z0)*t)+d,y0+(y1-y0)*t,z0+(z1-z0)*t) for t in(.33,.67)],view="F")
b_.patch("bezel",[f"o{i}" for i in range(len(BO))],LDARK,view="F",holes=[[f"u{i}" for i in range(len(UPC))],[f"l{i}" for i in range(len(LOC))]],data=False,ell=.02); hl.append(b_.build("bezel"))
# ---- spine from the cowl's tongue to the tip, silver in its lower third
Zs=[.3000,.2700,.2400,.2180,.2000,.1890,.1800,.1770]; Ws=[.0100,.0096,.0090,.0086,.0082,.0079,.0074,.0040]; V=[];F=[]
for z,w in zip(Zs,Ws): w=max(w,.0104) if z>.1785 else w; V+=[(GX(0,z)+CH(z)-.0012,0,z),(GX(w*.45,z)+CH(z)-.0008,w*.45,z),(GX(w*.62,z)+CH(z)+.0010,w*.62,z),(GX(w,z)+CH(z)+.0014,w,z)]
F=[(i*4+j,i*4+j+1,(i+1)*4+j+1,(i+1)*4+j) for i in range(len(Zs)-1) for j in range(3)]; SHELL.append(cage("spine",V,F,LT,.0006,2))
V=[]; Zi=[.2180,.2050,.1925,.1820]
for z,w in zip(Zi,(.0043,.0042,.0040,.0037)): V+=[(GX(0,z)+CH(z)-.0022,0,z),(GX(w,z)+CH(z)-.0018,w,z),(GX(w,z)+CH(z)+.0006,w,z)]
hl.append(cage("spine_in",V,[(i*3+j,i*3+j+1,i*3+j+4,i*3+j+3) for i in range(3) for j in range(2)]+[(0,1,2),(9,10,11)],EDGE,.0004,2))
# solid back, so nothing behind shows through
V=[]
for z,w_ in((.1920,.020),(.2060,.040),(.2830,.076),(.3380,.056)): V+=[(GX(0,z)+.055,0,z),(GX(w_,z)+.045,w_,z),(GX(w_,z)+.008,w_,z)]
hl.append(cage("back",V,[(3*i+j,3*i+j+1,3*i+j+4,3*i+j+3) for i in range(3) for j in range(2)],LDARK,0))
# ---- cowl: two raised blocks either side of a channel, slanted ears, and a tongue that points down between the lenses
c_=lambda y,z,d=0:(GX(0,z)+.16*abs(y)+d,y,z)
V=[c_(.0070,.3880,.006),c_(.0070,.3660,-.008),c_(.0042,.3000,.0030),c_(0,.2985,.0034),c_(0,.2888,.0050),c_(.0052,.2888,.0048),c_(.0145,.3215,-.0050),c_(.0250,.3520,-.0070),c_(.0205,.3690,-.0080),c_(.0450,.3745,-.0095),c_(.0420,.3855,.0070),c_(.0545,.3450,-.0030),c_(.0550,.3380,-.0035),
   c_(.0070,.3865,.018),c_(.0066,.3660,.006),c_(.0040,.3000,.0080),c_(0,.2990,.0080), c_(.0420,.3835,.050),c_(.0500,.3740,.040),c_(.0540,.3440,.034),c_(.0545,.3390,.020),c_(.0140,.3240,.012),c_(.0050,.2896,.0110),c_(0,.2896,.0110),c_(.0222,.3655,-.0005),c_(.0458,.3700,.0010),c_(.0272,.3515,-.0005),c_(.0076,.2920,.0042),c_(.0074,.2925,.0110)]
F=[(0,10,9,8,1),(1,8,7,6,27,5,2),(2,5,4,3),(8,9,25,24),(8,24,26,7),(7,26,6),(24,25,11,26),(26,11,12,6),(0,1,14,13),(1,2,15,14),(2,3,16,15),(10,17,18,9),(9,18,19,11,25),(11,19,20,12),(12,20,21,6),(6,21,28,27),(27,28,22,5),(5,22,23,4),(0,13,17,10)]; SHELL.append(cage("cowl",V,F,LT,.0012,3))
V=[]
for z,d_ in((.3880,.015),(.3780,.008),(.3600,.003),(.3300,.003),(.2970,.0074)): V+=[c_(0,z,d_),c_(.0072,z,d_)]
SHELL.append(cage("floor",V,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(4)],LDARK,0))
hl.append(rb((GX(0,.3660)-.0010,0,.3660),(.0070,.0088,.0088),.0030,GLOSS)); hl.append(rb((GX(0,.3660)-.0046,0,.3660),(.0010,.0036,.0036),.0004,LDARK))
# ---- chin: a slim black lip that follows the point of the lens, closed underneath
Cp=[(0,.1755),(.0100,.1785),(.0480,.1965)]; V=[]
for y,z in Cp: x=GX(y,z+.008); V+=[(x+.0010,y,z+.0040),(x+.0020,y,z+.0008),(x+.0240,y*.95,z+.0110),(x+.0500,y*1.10,.2090+.10*y)]
SHELL.append(cage("chin",V,[(i*4+j,i*4+j+1,i*4+j+5,i*4+j+4) for i in range(2) for j in range(3)],EDGE,.0010,3))
def hull(P,m,bev=.003,seg=3):
    bm=bmesh.new(); [bm.verts.new(p) for p in P]; r=bmesh.ops.convex_hull(bm,input=bm.verts); bmesh.ops.delete(bm,geom=[v for v in bm.verts if not v.link_faces],context="VERTS"); bmesh.ops.dissolve_limit(bm,angle_limit=.03,verts=bm.verts,edges=bm.edges); bm.normal_update(); bm.verts.index_update(); V=[tuple(v.co) for v in bm.verts]; F=[tuple(v.index for v in f.verts) for f in bm.faces]; bm.free(); return cage("hull",V,F,m,bev,seg,mirror=False)
# ---- the body behind the lens: a deep black housing that runs back to the forks, with a mounting panel on each side
HB=[(-.4560,.0560,.3500),(-.4400,.0600,.3440),(-.4560,.0680,.3000),(-.4960,.0620,.1770),(-.5450,.0560,.1830),(-.5540,.0580,.2020),(-.5000,.0760,.2900)]
SHELL.append(hull([(x,s*y,z) for x,y,z in HB for s in(1,-1)],LT,.0080,5))
SY=lambda x,z:float(np.interp(z,[.170,.185,.210,.250,.300,.330,.352],[.0640,.0730,.0830,.0930,.0980,.0920,.0800]))-3.2*max(0,x+.500)**2-3.0*max(0,-.530-x)**2-.05*(x+.510)
for s in(1,-1):
    SP=[(-.4720,.3520),(-.4340,.3440),(-.4410,.3000),(-.4600,.2350),(-.4820,.1710),(-.5230,.1700),(-.5580,.1770),(-.5580,.1980),(-.5420,.2500),(-.5200,.3080)]
    SHELL.append(drape("side",SP,[],.0060,LT,s,SY,.0022,.005))
    ZIG=[(-.4650,.3060),(-.4710,.2920),(-.4785,.2750),(-.4970,.2765),(-.5165,.2525),(-.5030,.2410),(-.5150,.2270)]
    for a,b in zip(ZIG,ZIG[1:]): SHELL.append(tube("zig",[V3(x,s*(SY(x,z)+.0066),z) for x,z in(a,((a[0]+b[0])/2,(a[1]+b[1])/2),b)],.0021,LT,10))
    SHELL.append(drape("side_up",[(-.4740,.3420),(-.4560,.3380),(-.4640,.3020),(-.4760,.2960),(-.4900,.3100),(-.4960,.3240)],[],.0040,LT,s,lambda x,z:SY(x,z)+.0028,.0012,.004))
    SHELL.append(drape("side_low",[(-.4900,.2560),(-.4760,.2520),(-.4860,.2120),(-.4960,.1800),(-.5290,.1790),(-.5480,.1860),(-.5470,.2060),(-.5290,.2170),(-.5060,.2150),(-.5000,.2340)],[],.0040,LT,s,lambda x,z:SY(x,z)+.0026,.0012,.004))
    y_=SY(-.5130,.2005); SHELL.append(tube("boss",[V3(-.5130,s*y_,.2005),V3(-.5130,s*(y_+.0085),.2005)],.0105,LT,24)); hl.append(tube("boss_in",[V3(-.5130,s*y_,.2005),V3(-.5130,s*(y_+.0092),.2005)],.0052,GLOSS,18))
hl+=SHELL
# clear away the scanned head
bm=bmesh.new()
for n_ in("scan_trim","scan_panel","scan_lampglass","scan_dark"):
    if n_ not in bpy.data.objects: continue
    o=bpy.data.objects[n_]; bm=bmesh.new(); bm.from_mesh(o.data); K=[]
    for f in bm.faces:
        c=f.calc_center_median(); y=abs(c.y); lim=(-.445-(.30-c.z)*.60) if c.z<.30 else (-.445+(c.z-.30)*.62)
        if .134<c.z<.395 and y<.137 and c.x<lim and not(y>.108 and .330<c.z<.385): K.append(f)
    bmesh.ops.delete(bm,geom=K,context="FACES"); bm.to_mesh(o.data); bm.free()
join("headlight",hl)

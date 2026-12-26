# lamp.py: the whole headlight, outlines read off the straight-on, three-quarter and night photos (hlook.py, hcmp.py puts ours beside them)
DRL=mat("drl_strip",(240,241,240),0,.18); EDGE=mat("lens_edge",(214,220,226),0,.10); RCHIP=mat("led_reflector_chip",(240,240,232),0,.3); GLOSS=mat("lamp_black",(7,7,9),0,.14); hl=[]; LT=M_["trim"]; SHELL=[]
_gz=np.polyfit([.14,.17,.20,.24,.28,.30,.32,.345,.39],[-.648,-.6410,-.6310,-.6080,-.5720,-.5490,-.5240,-.4920,-.4360],5); GX=lambda y,z:float(np.polyval(_gz,z))+.22*abs(y)+2.8*y*y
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
    n=len(rows[0][0]); V=[(GX(y,z)+d,s*y,z) for P,d in rows for y,z in P]; F=[(r*n+i,r*n+(i+1)%n,(r+1)*n+(i+1)%n,(r+1)*n+i) for r in range(len(rows)-1) for i in range(n)]; return fixn(obj("ring",V,F,m,ang))
# ---- the two arms: a flat upper and a flat lower face that fold at the elbow
def plane(a,b,c): n=(V3(*b)-V3(*a)).cross(V3(*c)-V3(*a)); return lambda y,z:a[0]-(n.y*(y-a[1])+n.z*(z-a[2]))/n.x
T_,O_,E_=(-.4620,.0675,.3720),(-.5080,.1345,.3230),(-.5560,.0920,.3020); UP=plane(T_,O_,E_); O2=(UP(.1340,.3030),.1340,.3030); LOW=plane(E_,O2,(-.6140,.0540,.1780))
E0=(UP(.0680,.3450),.0680,.3450); B1=(LOW(.0945,.1990),.0945,.1990); B2=(LOW(.0540,.1780),.0540,.1780)
fr=[T_,O_,O2,B1,B2,E_,E0]; bk=[(x+.026,y-(.007 if y>.09 and i!=5 else -.004 if i in(5,6,4) else 0),z-(.003 if i==0 else 0)) for i,(x,y,z) in enumerate(fr)]; n=7
SHELL.append(cage("arm",fr+bk,[(0,1,2,5,6),(5,2,3,4)]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+[(7,8,9,12,13),(12,9,10,11)],LT,.0022,4))
def pane(P,H):      # flat light pane in a thin gloss frame, set into the arm
    P_=[(H(y,z),y,z) for y,z in P]; Q_=[(H(y,z),y,z) for y,z in offs(P,-.0014)]; no=(V3(*P_[1])-V3(*P_[0])).cross(V3(*P_[2])-V3(*P_[0])).normalized(); no=no if no.x<0 else -no; k=len(P); g=[]
    for W_,lo_,hi_,m_,b_ in((Q_,-.003,.0003,GLOSS,.0002),(P_,-.003,.0010,DRL,.0004)): g.append(cage("pane",[V3(*p)+no*lo_ for p in W_]+[V3(*p)+no*hi_ for p in W_],[tuple(range(k,2*k))]+[(i,(i+1)%k,k+(i+1)%k,k+i) for i in range(k)],m_,b_,2))
    return g
hl+=pane([(.0935,.3510),(.0875,.3375),(.1055,.3100),(.1255,.3225)],UP); hl+=pane([(.1255,.2960),(.1110,.2905),(.0740,.2010),(.0885,.2075)],LOW)
# ---- glass outline, one half: spine side, tip, lower corner, widest point, top corner, under the cowl
GP=[(.0100,.1705),(.0460,.1930),(.0765,.2830),(.0550,.3370),(.0160,.3250),(.0110,.3000)]
UPC=[(.0165,.3120),(.0240,.3118),(.0320,.3095),(.0400,.3050),(.0470,.2985),(.0527,.2900),(.0572,.2800),(.0603,.2690),(.0620,.2570),(.0400,.2590),(.0160,.2595)]; LOC=[(.0165,.2320),(.0560,.2320),(.0525,.2130),(.0440,.2030),(.0160,.1930)]
def span(P,z):
    X=[]
    for a,b in zip(P,P[1:]+P[:1]):
        if min(a[1],b[1])-1e-9<=z<=max(a[1],b[1])+1e-9 and abs(a[1]-b[1])>1e-9: X.append(a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1]))
    return min(X),max(X)
dp_=lambda y,z:GX(y,z)+.0100
def cell2(P,nc,s,depth):      # a mirror bowl of upright facets, each tilted its own way, under a dark hood with the light source
    z1,z0=max(p[1] for p in P),min(p[1] for p in P); g=[]; V=[];F=[]; R=26; S=5; rg=np.random.default_rng(7+nc)
    for c in range(nc):
        o=len(V); tl=rg.uniform(-.0022,.0022); bl=rg.uniform(-.0016,.0016)
        for i in range(R+1):
            v=i/R; z=z1+(z0-z1)*(.001+.998*v); a,b=span(P,z); br=.0016*max(0,1-abs(v-.42)/.16)
            for j in range(S+1):
                u=(c+j/S)/nc; y=a+(b-a)*u; e=1-min(1,(min(u,1-u)*6))**2; q=math.sin(math.pi*min(1,v*1.02))**.55 if 0<v<1 else 0; dep=depth*q*(1-.55*e); fl=.0026*math.sin(math.pi*j/S)*math.sin(math.pi*v); V.append((dp_(y,z)+dep-fl+(tl*(j/S-.5)+bl*v+br)*q,s*y,z))
        W=S+1; F+=[(o+i*W+j,o+i*W+j+1,o+(i+1)*W+j+1,o+(i+1)*W+j) for i in range(R) for j in range(S)]
    o=mesh_("bowl",V,F,REFL)
    if sum(p.normal.x for p in o.data.polygons)>0: o.data.flip_normals()
    g.append(o); zz=z1-.0045; a,b=span(P,zz); m_=a+(b-a)*.42; w=(b-a)*.30; x=dp_(m_,zz)
    g+=[rb((x+.0130,s*m_,zz+.0010),(.0180,2*w,.0052),.0010,LDARK),rb((x+.0130,s*m_,zz-.0024),(.0075,w*.9,.0014),.0004,RCHIP)]
    D_=dens(P); g.append(ring([(D_,.0094),(D_,.0086),(offs(D_,-.0013),.0082),(offs(D_,-.0013),.0100)],GLOSS,s)); A=[p for p in P if p[1]>.2565 and P is UPC and p[1]!=.2590 and p[1]!=.2595]
    if A:      # bright line over the arc
        q=[(GX(y,z)+d,s*y,z) for d,o_ in((.0074,-.0016),(.0068,-.0008),(.0074,0)) for y,z in [(p[0]+o_*n_[0],p[1]+o_*n_[1]) for p,n_ in zip(A,[(0,-1),(-.2,-1),(-.45,-.9),(-.6,-.8),(-.72,-.7),(-.85,-.5),(-.93,-.35),(-.98,-.2),(-1,-.1)])]]; k=len(A); g.append(fixn(obj('arc',q,[(r*k+i,r*k+i+1,(r+1)*k+i+1,(r+1)*k+i) for r in range(2) for i in range(k-1)],CHR,40)))
    return g
for s in(1,-1):
    hl+=cell2(UPC,9,s,.030)+cell2(LOC,7,s,.024); D=dens(GP)
    # clear lens, its bright returned edge, and the stepped black frame round it
    bm=fan(rr_([(s*a,b) for a,b in GP],.0025,4),.0045)
    for v in bm.verts: v.co.x=GX(v.co.y,v.co.z)
    me=bpy.data.meshes.new("gl"); bm.to_mesh(me); bm.free(); me.materials.append(M_["lampglass"]); o=bpy.data.objects.new("gl",me); col.objects.link(o); fixn(o); me.polygons.foreach_set("use_smooth",[True]*len(me.polygons))
    if sum(p.normal.x for p in me.polygons)>0: me.flip_normals()
    hl.append(o)
    hl.append(ring([(offs(D,.0030),.0030),(offs(D,.0026),.0007),(offs(D,.0004),-.0006),(D,.0010),(D,.0060)],EDGE,s))
    hl.append(ring([(offs(D,.0062),.0092),(offs(D,.0034),.0050),(offs(D,.0030),.0060)],GLOSS,s))
    FR=[p for p in GP]; Fd=dens(FR); hl.append(ring([(Fd,.0062),(offs(Fd,-.0012),.0010),(offs(Fd,-.0030),.0014),(offs(Fd,-.0034),.0060),(offs(Fd,-.0062),.0072),(offs(Fd,-.0068),.0130),(offs(Fd,-.0060),.0480)],LT,s,30))
    # hooded band between the two mirrors, with the slanted rib that runs into the spine
    hl.append(cage("brow",[(GX(y,z)+d,s*y,z) for y,z,d in((.0150,.2590,.0090),(.0400,.2585,.0090),(.0630,.2555,.0100),(.0600,.2440,.0050),(.0380,.2470,.0045),(.0150,.2480,.0045),(.0565,.2325,.0110),(.0380,.2325,.0110),(.0150,.2325,.0110))],[(0,1,4,5),(1,2,3,4),(5,4,7,8),(4,3,6,7)],LDARK,.0010,2,mirror=False))
    hl.append(cage("rib",[(GX(y,z)+d,s*y,z) for d in(.0030,.0110) for y,z in((.0135,.2290),(.0135,.2215),(.0420,.2560),(.0355,.2560))],[(0,1,2,3),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],LDARK,.0006,2,mirror=False))
# mask behind the glass with the four openings
b_=Facets([],h=.006,lip=.004,fil=.0006); BO=offs(GP,.0032)
for k_,P,d in(("o",BO,.0100),("u",UPC,.0098),("l",LOC,.0098)):
    for i,(y,z) in enumerate(P): b_.P[f"{k_}{i}"]=("F",(GX(y,z)+d,y,z))
    for i in range(len(P)): (y0,z0),(y1,z1)=P[i],P[(i+1)%len(P)]; b_.edge(f"{k_}{i}",f"{k_}{(i+1)%len(P)}",[(GX(y0+(y1-y0)*t,z0+(z1-z0)*t)+d,y0+(y1-y0)*t,z0+(z1-z0)*t) for t in(.33,.67)],view="F")
b_.patch("bezel",[f"o{i}" for i in range(len(BO))],LDARK,view="F",holes=[[f"u{i}" for i in range(len(UPC))],[f"l{i}" for i in range(len(LOC))]],data=False,ell=.02); hl.append(b_.build("bezel"))
# ---- spine from the cowl's tongue to the tip, silver in its lower third
Zs=[.3000,.2700,.2400,.2180,.2000,.1850,.1690,.1660]; Ws=[.0100,.0096,.0090,.0086,.0082,.0079,.0074,.0040]; V=[];F=[]
for z,w in zip(Zs,Ws): V+=[(GX(0,z)-.0030,0,z),(GX(w*.55,z)-.0026,w*.55,z),(GX(w,z)+.0005,w,z),(GX(w,z)+.0120,w,z)]
F=[(i*4+j,i*4+j+1,(i+1)*4+j+1,(i+1)*4+j) for i in range(len(Zs)-1) for j in range(3)]; SHELL.append(cage("spine",V,F,LT,.0006,2))
V=[]; Zi=[.2180,.2000,.1850,.1715]
for z,w in zip(Zi,(.0046,.0044,.0042,.0038)): V+=[(GX(0,z)-.0044,0,z),(GX(w,z)-.0040,w,z),(GX(w,z)-.0015,w,z)]
hl.append(cage("spine_in",V,[(i*3+j,i*3+j+1,i*3+j+4,i*3+j+3) for i in range(3) for j in range(2)]+[(0,1,2),(9,10,11)],EDGE,.0004,2))
# solid back, so nothing behind shows through
V=[]
for z,w_ in((.1720,.020),(.2000,.050),(.2830,.076),(.3380,.056)): V+=[(GX(0,z)+.055,0,z),(GX(w_,z)+.045,w_,z),(GX(w_,z)+.008,w_,z)]
hl.append(cage("back",V,[(3*i+j,3*i+j+1,3*i+j+4,3*i+j+3) for i in range(3) for j in range(2)],LDARK,0))
# ---- cowl: two raised blocks either side of a channel, slanted ears, and a tongue that points down between the lenses
c_=lambda y,z,d=0:(GX(0,z)+.16*abs(y)+d,y,z)
V=[c_(.0070,.3975,-.006),c_(.0070,.3660,-.008),c_(.0052,.3080,-.010),c_(0,.3040,-.010),c_(0,.2905,-.0080),c_(.0070,.2940,-.0085),c_(.0145,.3215,-.0085),c_(.0250,.3520,-.0070),c_(.0205,.3690,-.0080),c_(.0450,.3745,-.0095),c_(.0420,.3950,-.0050),c_(.0545,.3450,-.0030),c_(.0550,.3380,-.0035),
   c_(.0070,.3960,.006),c_(.0066,.3660,.006),c_(.0050,.3080,.004),c_(0,.3045,.004), c_(.0420,.3930,.040),c_(.0500,.3740,.040),c_(.0540,.3440,.034),c_(.0545,.3390,.020),c_(.0140,.3240,.012),c_(.0070,.2950,.006),c_(0,.2915,.006),c_(.0222,.3655,-.0005),c_(.0458,.3700,.0010),c_(.0272,.3515,-.0005)]
F=[(0,10,9,8,1),(1,8,7,6,5,2),(2,5,4,3),(8,9,25,24),(8,24,26,7),(7,26,6),(24,25,11,26),(26,11,12,6),(0,1,14,13),(1,2,15,14),(2,3,16,15),(10,17,18,9),(9,18,19,11,25),(11,19,20,12),(12,20,21,6),(6,21,22,5),(5,22,23,4),(0,13,17,10)]; SHELL.append(cage("cowl",V,F,LT,.0012,3))
V=[]
for z in(.3975,.3800,.3600,.3300,.3030): V+=[c_(0,z,.003),c_(.0072,z,.003)]
SHELL.append(cage("floor",V,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(4)],LDARK,0))
hl.append(rb((GX(0,.3660)-.0010,0,.3660),(.0070,.0088,.0088),.0030,GLOSS)); hl.append(rb((GX(0,.3660)-.0046,0,.3660),(.0010,.0036,.0036),.0004,LDARK))
# ---- chin: a slim black lip that follows the point of the lens, closed underneath
Cp=[(0,.1590),(.0100,.1628),(.0480,.1860)]; V=[]
for y,z in Cp: x=GX(y,z+.008); V+=[(x+.0010,y,z+.0050),(x+.0020,y,z-.0020),(x+.0280,y*.95,z-.0060),(x+.0480,y*.92,z+.0060)]
SHELL.append(cage("chin",V,[(i*4+j,i*4+j+1,i*4+j+5,i*4+j+4) for i in range(2) for j in range(3)],LT,.0012,3))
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

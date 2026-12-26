# lamp.py: the whole headlight, built from scratch off KTM's straight-on photo: two folded arms with flat light strips, twin cowl blocks, four faceted cells, clear lenses
DRL=mat("drl_strip",(240,241,240),0,.18); hl=[]; LT=M_["trim"]; SHELL=[]
_gz=np.polyfit([.14,.17,.20,.24,.28,.30,.32,.345,.39],[-.648,-.6410,-.6310,-.6080,-.5720,-.5490,-.5240,-.4920,-.4360],5); GX=lambda y,z:float(np.polyval(_gz,z))+.10*abs(y)+4.0*y*y
gx=GX
# arms: rows inner edge at the glass, inner ridge, outer ridge, outer back, shell back
AR=[[(-.462,.0500,.3440),(-.478,.0610,.3520),(-.452,.0830,.3680),(-.412,.0900,.3630),(-.360,.0800,.3500)],
    [(GX(.0745,.288)+.004,.0745,.2880),(-.5460,.0985,.3010),(-.5210,.1300,.3135),(-.4560,.1335,.3060),(-.4200,.1050,.3000)],
    [(GX(.0580,.188)+.004,.0585,.1880),(-.6050,.0700,.1960),(-.5830,.0990,.1890),(-.5180,.1010,.1840),(-.4850,.0800,.1850)],
    [(GX(.0550,.176)+.004,.0555,.1765),(-.6120,.0600,.1775),(-.5700,.0905,.1730),(-.5180,.0930,.1740),(-.4850,.0750,.1750)]]
V=[p for r in AR for p in r]; F=[(i*5+j,i*5+j+1,(i+1)*5+j+1,(i+1)*5+j) for i in range(3) for j in range(4)]+[(4,3,2,1,0),(15,16,17,18,19)]; SHELL.append(cage("arm",V,F,LT,.0022,4))
def strip(q,u0,u1,v0,v1,lift=.0009,skew=0):
    n=np.cross(np.array(q[1])-q[0],np.array(q[3])-np.array(q[0])); n/=np.linalg.norm(n); n=n if n[0]<0 else -n
    C=[bil(q,u,v) for u,v in((u0,v0),(u1,v0+skew),(u1,v1+skew),(u0,v1))]; fr=[bil(q,u,v)+n*.0004 for u,v in((u0-.05,v0-.022),(u1+.05,v0+skew-.022),(u1+.05,v1+skew+.022),(u0-.05,v1+.022))]
    g=[cage("st",[p-n*.003 for p in C]+[p+n*lift for p in C],[(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],DRL,.0005,2),cage("sf",[p-n*.002 for p in fr]+fr,[(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],BLK if "BLK" in globals() else LDARK,.0003,1)]; return g
hl+=strip([AR[1][1],AR[1][2],AR[2][2],AR[2][1]],.16,.84,.075,.86); hl+=strip([AR[1][1],AR[1][2],AR[0][2],AR[0][1]],.30,.80,.10,.66)
# twin cowl blocks above the lens, with the channel between them
c_=lambda y,z,d=0:(GX(0,z)+.05*abs(y)+d,y,z)
V=[c_(.0125,.3890),c_(.0160,.3895),c_(.0490,.3880,.004),(-.402,.0600,.3800), c_(.0125,.3560,.002),c_(.0165,.3560,-.004),c_(.0510,.3560,.002),(-.440,.0640,.3560), c_(.0110,.3400,.002),c_(.0160,.3385,-.0045),c_(.0530,.3420,.001),(-.462,.0640,.3420), c_(.0105,.3340,.010),c_(.0160,.3320,.007),c_(.0535,.3350,.012),(-.465,.0640,.3340), c_(.0125,.3880,.018),c_(.0125,.3560,.018),c_(.0110,.3340,.018),(-.395,.0125,.3820),(-.390,.0560,.3760)]
F=[(0,1,5,4),(1,2,6,5),(2,3,7,6),(4,5,9,8),(5,6,10,9),(6,7,11,10),(8,9,13,12),(9,10,14,13),(10,11,15,14),(0,4,17,16),(4,8,18,17),(8,12,18),(1,0,16,19),(1,19,20,2),(2,20,3)]; SHELL.append(cage("cowl",V,F,LT,.0014,3))
# channel floor and the two rails that run down between the lenses and meet at the bottom
Zc=[.3900,.3560,.3300,.2900,.2400,.2050,.1900,.1720]; V=[];F=[]
for z in Zc: d=.014 if z>.2 else .008; V+=[(GX(0,z)+d,0,z),(GX(0,z)+d,.0125,z)]
F=[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(Zc)-1)]; SHELL.append(cage("floor",V,F,LDARK,0))
Zr=[.3340,.3000,.2600,.2200,.1960,.1820]; Wi=[.0100,.0088,.0076,.0064,.0052,.0010]; Wo=[.0185,.0172,.0158,.0144,.0130,.0110]; V=[];F=[]
for z,a,b in zip(Zr,Wi,Wo): V+=[(GX(a,z)+.015,a,z),(GX(a,z)-.0016,a,z),(GX(b,z)-.0004,b,z),(GX(b,z)+.015,b,z)]
F=[(i*4+j,i*4+j+1,(i+1)*4+j+1,(i+1)*4+j) for i in range(5) for j in range(3)]+[(20,21,22,23)]; SHELL.append(cage("rail",V,F,LDARK,.0009,3))
V=[];F=[]      # solid back, so nothing behind shows through
for z in(.3400,.2900,.2300,.1720): w_=float(np.interp(z,[.172,.23,.29,.34],[.054,.064,.071,.050])); V+=[(GX(0,z)+.050,0,z),(GX(w_,z)+.045,w_,z),(GX(w_,z)+.004,w_,z)]
hl.append(cage("back",V,[(3*i+j,3*i+j+1,3*i+j+4,3*i+j+3) for i in range(3) for j in range(2)],LDARK,0))
# cells
UPC=[(.0190,.3280),(.0400,.3280),(.0610,.3000),(.0650,.2820),(.0625,.2660),(.0190,.2660)]; LOC=[(.0175,.2560),(.0590,.2560),(.0600,.2480),(.0505,.2030),(.0455,.1960),(.0150,.1960)]
def span(P,z):
    X=[]
    for a,b in zip(P,P[1:]+P[:1]):
        if min(a[1],b[1])-1e-9<=z<=max(a[1],b[1])+1e-9 and abs(a[1]-b[1])>1e-9: X.append(a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1]))
    return min(X),max(X)
dp_=lambda y,z:GX(y,z)+.0085
def cell2(P,nc,s,up):      # a fluted mirror bowl with a hooded light source at the top
    z1,z0=max(p[1] for p in P),min(p[1] for p in P); g=[]; V=[];F=[]; R=26; S=5
    for c in range(nc):
        o=len(V)
        for i in range(R+1):
            v=i/R; z=z1+(z0-z1)*(.001+.998*v); a,b=span(P,z); 
            for j in range(S+1):
                u=(c+j/S)/nc; y=a+(b-a)*u; e=1-min(1,(min(u,1-u)*6))**2; dep=.030*(math.sin(math.pi*min(1,v*1.02+.0))**.55 if 0<v<1 else 0)*(1-.55*e); fl=.0016*math.sin(math.pi*j/S)*math.sin(math.pi*v); V.append((dp_(y,z)+dep-fl,s*y,z))
        W=S+1; F+=[(o+i*W+j,o+i*W+j+1,o+(i+1)*W+j+1,o+(i+1)*W+j) for i in range(R) for j in range(S)]
    o=mesh_("bowl",V,F,REFL); 
    if sum(p.normal.x for p in o.data.polygons)>0: o.data.flip_normals()
    g.append(o); a,b=span(P,z1-.004); m_=(a+b)/2; w=(b-a)*.40; zz=z1-.0045; x=dp_(m_,zz)
    g+=[rb((x+.0130,s*m_,zz+.0010),(.0180,2*w,.0052),.0010,LDARK),rb((x+.0130,s*m_,zz-.0024),(.0075,w*.9,.0014),.0004,CHIP)]
    n=len(P); q=[Vector(p) for p in P]; cen=sum(q,Vector((0,0)))/n; big=[cen+(p-cen)*(1+.0011/ (p-cen).length) for p in q]      # bright rim line
    g.append(cage("rim",[(dp_(p.x,p.y)-.0006,s*p.x,p.y) for p in q]+[(dp_(p.x,p.y)-.0012,s*p.x,p.y) for p in big],[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)],CHR,0,mirror=False)); return g
for s in(1,-1): hl+=cell2(UPC,8,s,1)+cell2(LOC,7,s,0)
# bezel: black plate with the four openings
b_=Facets([],h=.006,lip=.010,fil=.0006); BO=[(.0150,.3320),(.0480,.3320),(.0725,.2870),(.0655,.2300),(.0545,.1810),(.0100,.1770)]
for k_,P,d in(("o",BO,.0088),("u",UPC,.0085),("l",LOC,.0085)):
    for i,(y,z) in enumerate(P): b_.P[f"{k_}{i}"]=("F",(GX(y,z)+d,y,z))
    for i in range(len(P)): (y0,z0),(y1,z1)=P[i],P[(i+1)%len(P)]; b_.edge(f"{k_}{i}",f"{k_}{(i+1)%len(P)}",[(GX(y0+(y1-y0)*t,z0+(z1-z0)*t)+d,y0+(y1-y0)*t,z0+(z1-z0)*t) for t in(.33,.67)],view="F")
b_.patch("bezel",[f"o{i}" for i in range(6)],LDARK,view="F",holes=[[f"u{i}" for i in range(6)],[f"l{i}" for i in range(6)]],data=False,ell=.02); hl.append(b_.build("bezel"))
# clear lenses with a returned edge, and the bright lip along the bottom
GP=[(.0165,.1800),(.0545,.1800),(.0660,.2280),(.0735,.2870),(.0495,.3345),(.0180,.3345)]
for s in(1,-1):
    bm=fan(rr_([(s*a,b) for a,b in GP],.003,4),.0045)
    for v in bm.verts: v.co.x=GX(v.co.y,v.co.z)
    g_=bmesh.ops.extrude_edge_only(bm,edges=[e for e in bm.edges if e.is_boundary])["geom"]; [setattr(v.co,"x",v.co.x+.012) for v in g_ if isinstance(v,bmesh.types.BMVert)]
    me=bpy.data.meshes.new("gl"); bm.to_mesh(me); bm.free(); me.materials.append(M_["lampglass"]); o=bpy.data.objects.new("gl",me); col.objects.link(o); fixn(o); me.polygons.foreach_set("use_smooth",[True]*len(me.polygons)); me.set_sharp_from_angle(angle=.6); hl.append(o)
B0=[(0,.1680),(.0300,.1705),(.0555,.1745)]; V=[];F=[]
for y,z in B0: x=GX(y,z); V+=[(x+.020,y,z+.012),(x+.0010,y,z+.0085),(x-.0015,y,z+.0035),(x-.0005,y,z)]
F=[(i*4+j,i*4+j+1,i*4+j+5,i*4+j+4) for i in range(2) for j in range(3)]; hl.append(cage("sill",V,F,LDARK,.0005,2)); hl.append(cage("lip",[p for y,z in B0 for p in((GX(y,z)-.0022,y,z+.0036),(GX(y,z)-.0026,y,z+.0018),(GX(y,z)-.0010,y,z+.0004))],[(i*3+j,i*3+j+1,i*3+j+4,i*3+j+3) for i in range(2) for j in range(2)],CHR,0))
# chin and shell underside
V=[(-.6420,0,.1680),(-.6120,.0555,.1745),(-.5700,.0905,.1735), (-.6250,0,.1500),(-.6000,.0500,.1530),(-.5600,.0800,.1580), (-.5650,0,.1380),(-.5500,.0480,.1420),(-.5300,.0720,.1480), (-.4900,0,.1450),(-.4900,.0750,.1550)]
SHELL.append(cage("chin",V,[(0,1,4,3),(1,2,5,4),(3,4,7,6),(4,5,8,7),(6,7,8,10,9)],LT,.0020,3))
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

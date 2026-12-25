# ---------- frame, side panels, engine plates and tail sheet, measured on the factory side photos. Replaces the last of the scan.
FRM=bpy.data.materials.get("frame_black") or mat("frame_black",(14,14,15),0,.3); PNL=mat("panel_black",(40,40,42),0,.26); INR=mat("inner_black",(11,11,12),0,.75); PLT=mat("plate_black",(46,46,48),0,.42); CAPB=mat("cap_black",(30,30,32),0,.5)
fr=[]
for s in(1,-1):
    fr.append(tube("rail",spl([(-.050,s*.050,.184),(.020,s*.082,.172),(.090,s*.098,.1665),(.20,s*.1000,.1670),(.35,s*.1005,.1680),(.50,s*.1015,.1700),(.65,s*.1000,.1735),(.76,s*.0970,.1770),(.838,s*.0930,.1800)],6),.0145,FRM,24))
    # the V: one tube, down behind the engine, round the bottom and up to the rail
    fr.append(tube("vee",spl([(.124,s*.1000,.1660),(.155,s*.1045,.1000),(.190,s*.1120,.0300),(.212,s*.1175,-.0200),(.232,s*.1195,-.0700),(.251,s*.1200,-.1150),(.265,s*.1190,-.1420),(.284,s*.1185,-.1550),(.303,s*.1190,-.1460),(.322,s*.1200,-.1180),(.351,s*.1205,-.0600),(.380,s*.1175,.0000),(.408,s*.1130,.0500),(.436,s*.1070,.1050),(.463,s*.1010,.1660)],6),.0132,FRM,24))
    # flat infill behind the panel, and the plate below it
    fr.append(mv(plate("infill",[[(.135,.160),(.452,.160),(.292,-.150),(.276,-.150)]],.005,PLT,.0010),s*.1055))
    # shock mount gusset
    fr.append(mv(plate("gusset",[[(.452,.160),(.580,.160),(.548,.142),(.530,.106),(.506,.098),(.478,.108),(.440,.100)]],.006,FRM,.0012),s*.0970))
    # engine plate with its two capped bolts
    ol=cr([(.236,-.028),(.214,-.040),(.196,-.045),(.178,-.052),(.169,-.070),(.176,-.090),(.196,-.102),(.211,-.122),(.212,-.146),(.205,-.168),(.206,-.196),(.218,-.216),(.223,-.240),(.226,-.262),(.262,-.268),(.300,-.262),(.312,-.225),(.316,-.186),(.306,-.160),(.284,-.156),(.262,-.140),(.250,-.100)],5)
    fr.append(mv(plate("eplate",[[tuple(p) for p in ol]],.012,PLT,.0025),s*.0885))
    for x,z,r in((.1965,-.0730,.0178),(.2375,-.1850,.0205)):
        c=V3(x,s*.0940,z); fr.append(turned([(r+.0095,-.004),(r+.0095,.0025),(r+.0082,.0040),(r+.0022,.0045),(r+.0016,.0030),(r+.0010,.0030)],c,(0,s,0),PLT,40)); fr.append(turned([(r+.0004,.000),(r+.0004,.0085),(r-.0016,.0108),(r*.5,.0114),(0,.0116)],c,(0,s,0),CAPB,40))
    # airbox side between the V and the intake, with its moulded ribs
    fr.append(mv(plate("airbox",[[(.112,.150),(.170,.150),(.222,-.010),(.212,-.036),(.176,-.036),(.158,-.010)]],.012,INR,.003),s*.0800))
    for d in(.012,.024,.036): fr.append(tube("rib",[(.112+d,s*.0850,.142),(.160+d*.8,s*.0850,-.008)],.0022,INR,8))
    for x,dz in((.690,.0),(.740,.0)): fr.append(rb((x,s*.0985,.1585+(x-.69)*.04),(.013,.012,.007),.002,CAPB))
for x,z in((.1965,-.0730),(.2375,-.1850)): fr.append(tube("cross",[(x,-.086,z),(x,.086,z)],.0130,FRM,18))
fr.append(tube("cross",[(.815,-.094,.1790),(.815,.094,.1790)],.0080,FRM,16))
fr.append(mv(plate("box",[[(.150,.166),(.446,.166),(.398,.050),(.352,-.030),(.226,-.030),(.182,.050)]],.176,INR,.004),0))
fr.append(rb((.300,0,.1720),(.330,.186,.006),.002,INR))
def sheet(name,X,sec,n,m,t=.0022):      # thin pressed sheet: sec(x,u) -> point, u from -1 to 1 across
    V=[Vector(sec(x,2*j/n-1))-Vector((0,0,t*k)) for k in range(2) for x in X for j in range(n+1)]; k=len(X)*(n+1); F=[]
    for i in range(len(X)-1):
        for j in range(n): a=i*(n+1)+j; F+=[(a,a+1,a+n+2,a+n+1),(k+a,k+a+n+1,k+a+n+2,k+a+1)]
        for j in(0,n): a=i*(n+1)+j; F.append((a,a+n+1,k+a+n+1,k+a))
    for i in(0,len(X)-1): F+=[(i*(n+1)+j,i*(n+1)+j+1,k+i*(n+1)+j+1,k+i*(n+1)+j) for j in range(n)]
    return fixn(obj(name,V,F,m,sharp=50))
zt=lambda x:float(np.interp(x,[.45,.55,.62,.70,.76,.82,.85],[.187,.194,.204,.2125,.2075,.2000,.1965])); hw=lambda x:float(np.interp(x,[.45,.70,.80,.85],[.0985,.0985,.0940,.0880])); ez=lambda x:.1810+.012*max(0,(x-.45)/.40)
fr.append(sheet("tailtop",np.linspace(.45,.85,34),lambda x,u:(x,u*hw(x),ez(x)+(zt(x)-ez(x))*(1-abs(u)**2.6)),20,FRM))
fr.append(sheet("inner",[.680+.330*math.cos(math.radians(a)) for a in np.linspace(58,152,40)],lambda x,u:(x,u*.084,-.172+math.sqrt(max(0,.330**2-(x-.680)**2))-.010*abs(u)**3),10,INR))
join("frame",fr); print("INFO frame parts",len(fr))
# the raised side panel: a rounded four-sided plateau with ruled slopes
def rq(Q,r,ns=9,nc=7):      # four-sided outline with rounded corners, evenly numbered so two of them can be joined
    Q=[np.array(q,float) for q in Q]; P=[]
    for i in range(4):
        p,c,n=Q[i-1],Q[i],Q[(i+1)%4]; a=(p-c)/np.linalg.norm(p-c); b=(n-c)/np.linalg.norm(n-c); A,B_=c+a*r,c+b*r
        P+=[(1-t)**2*A+2*t*(1-t)*c+t*t*B_ for t in np.linspace(0,1,nc)]; n2=(Q[i]-n)/np.linalg.norm(Q[i]-n); E=n+n2*r; P+=[B_+(E-B_)*t for t in np.linspace(0,1,ns+2)[1:-1]]
    return np.array(P)
OUT=rq([(.4400,.1455),(.1610,.1435),(.2440,-.0350),(.3650,-.0205)],.0110); INN=rq([(.4020,.1190),(.2050,.1175),(.2620,-.0060),(.3440,.0010)],.0150); CEN=INN.mean(0)
yp_=lambda x,z:.1425+.0105*np.clip((.119-z)/.119,0,1.1); yr_=lambda x,z:.1205+.0110*np.clip((.03-z)/.05,0,1)
def gg(t,a=.80,b=1.20): return t if t<a else (1.0 if t>b else t-(t-a)**2/(2*(b-a)))
pn=[]
for s in(1,-1):
    R=[(OUT,yr_(OUT[:,0],OUT[:,1])*0+.1060),(OUT,yr_(OUT[:,0],OUT[:,1])-.0016)]
    for t in(.012,.03,.06,.30,.55,.76,.82,.87,.92,.96,1.0): q=OUT+(INN-OUT)*t; e=.0016*max(0,1-t/.06)**2; R.append((q,yr_(q[:,0],q[:,1])+(yp_(q[:,0],q[:,1])-yr_(q[:,0],q[:,1]))*gg(t)-e))
    for t,k in((1.05,.970),(1.10,.935),(1.16,.89),(1.21,.84),(1.3,.65),(1.3,.42),(1.3,.18)): q=CEN+(INN-CEN)*k; R.append((q,yr_(q[:,0],q[:,1])+(yp_(q[:,0],q[:,1])-yr_(q[:,0],q[:,1]))*gg(t)+.0015*(1-k)))
    n=len(OUT); V=[(q[j,0],s*float(y[j]),q[j,1]) for q,y in R for j in range(n)]; V.append((CEN[0],s*(float(yp_(CEN[0],CEN[1]))+.0015),CEN[1])); F=[]
    for i in range(len(R)-1):
        for j in range(n): a,b=i*n+j,i*n+(j+1)%n; F+=[(a,b,b+n),(a,b+n,a+n)]
    F+=[((len(R)-1)*n+j,(len(R)-1)*n+(j+1)%n,len(V)-1) for j in range(n)]; pn.append(fixn(obj("panel",V,F,PNL,sharp=60)))
    # hidden fixings show as two small screws under the lower edge; the key lock is on the right side only
    if s>0: c=V3(.2950,.1080,-.0630); lk_=[turned([(.0170,.000),(.0170,.0022),(.0158,.0034),(.0150,.0034)],c,(0,1,0),CAPB,40),turned([(.0148,.001),(.0148,.0040),(.0138,.0052),(.0060,.0056),(.0056,.0050),(0,.0050)],c,(0,1,0),STEEL,40),rb(c+V3(0,.0052,0),(.0075,.0010,.0016),.0003,BLK)]
join("panels",pn); fr=[bpy.data.objects["frame"]]+lk_; join("frame",fr)
import bmesh      # of the scan only the seat is still needed: seat.py takes its outline
me_=bpy.data.objects["body"].data; bm=bmesh.new(); bm.from_mesh(me_); bmesh.ops.delete(bm,geom=[f for f in bm.faces if not(.140<f.calc_center_median().x<.625 and f.calc_center_median().z>.187)],context='FACES'); bm.to_mesh(me_); bm.free()

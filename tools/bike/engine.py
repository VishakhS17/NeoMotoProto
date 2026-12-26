# ---------- engine, controls and heel plates, modelled from the side photos (positions read on eg.py's grid)
CASE=mat("case_alu",(176,177,180),.86,.46); FRM=mat("frame_black",(15,15,16),0,.27); HEEL=mat("heel_alu",(206,206,207),1,.28); POL2=mat("polished_cast",(214,214,214),1,.16); HOSE=mat("hose_black",(17,17,18),0,.5)
sh=lambda x,z:(z+(x-cx)*TL)                     # the whole engine top leans with the cylinders
def ribout(hx,hy,notch,n=216,e=3.4):            # one fin seen from above: a rounded rectangle, open where the spark plugs sit
    P=[]
    for i in range(n):
        a=2*pi*i/n; c,s=math.cos(a),math.sin(a); X=hx*math.copysign(abs(c)**(2/e),c); Y=hy*math.copysign(abs(s)**(2/e),s)
        if notch: k=min(1,max(0,(abs(X)-.0315)/.0065)); k=k*k*(3-2*k); Y=math.copysign(min(abs(Y),notch+(hy-notch)*k),Y)
        P.append((X,Y))
    return P
def fin(w,hx,hy,t,m,notch=None,name="fin"):
    V=[];F=[];n=216
    for dz,ins in((-t/2,.0012),(-t/2+.0009,0),(t/2-.0009,0),(t/2,.0012)):
        for X,Y in ribout(hx-ins,hy-ins,notch and notch-ins): V.append((cx+X,Y,w+dz+X*TL))
    F=[(k*n+i,k*n+(i+1)%n,(k+1)*n+(i+1)%n,(k+1)*n+i) for k in range(3) for i in range(n)]+[tuple(range(n))[::-1],tuple(range(3*n,4*n))]; return fixn(obj(name,V,F,m,sharp=40))
fn=[slab(-.086,.078,.106,.050,FBLK),slab(-.030,.088,.122,.078,FBLK),slab(.046,.0925,.112,.080,CASE)]
for i in range(8): fn.append(fin(.0860-.0110*i,.1035+.0004*i,.1500+.0010*i,.0052,FALU,.108 if i<5 else None))
for i in range(8): k=(i/7)**1.8; fn.append(fin(-.0025-i*.0093,.1070-.030*k,.150-.024*k,.0042,FBLK))
for s in(1,-1):
    for X in(-.0475,.0475): fn.append(rb((cx+X,s*.1400,sh(cx+X,.0460)),(.0052,.016,.0860),.0016,FALU,Matrix.Rotation(-math.atan(TL),3,'Y')))      # strut that ties the fins together
    fn.append(rb((cx,s*.112,sh(cx,.0600)),(.058,.030,.040),.004,FBLK)); fn+=[rb((cx+u_,s*.1210,sh(cx+u_,.0780)),(.0050,.030,.0740),.0016,FBLK if abs(u_)<.02 else CASE,Matrix.Rotation(-math.atan(TL),3,'Y')) for u_ in(-.0300,-.0165,.0165,.0300)]; fn.append(tube("plug",[(cx,s*.121,.046),(cx,s*.121,.056),(cx,s*.121,.092),(cx,s*.119,.112),(cx,s*.119,.114)],[.0125,.0135,.0120,.0100,.0070],HOSE,24))
    fn.append(tube("lead",spl([(cx,s*.119,.108),(cx+.002,s*.118,.132),(cx+.006,s*.098,.152),(cx+.020,s*.060,.162)],8),.0042,HOSE,14))
def dome(X0,X1,m,H=.069,b=.141,inner=None,drop=0,r=.011):     # rocker cover: rear and front chrome humps, darker saddle between
    nx,ny=34,56; V=[];F=[]; us=[(1-math.cos(pi*i/(nx-1)))/2 for i in range(nx)]; vs=[-math.cos(pi*j/(ny-1)) for j in range(ny)]
    for u in us:
        X=X0+(X1-X0)*u
        for v in vs:
            q_=abs(X/.0990); Y=b*v*max(1e-4,1-q_**4.5)**(1/4.5); h=(.018+(H-.018)*max(0,1-q_**2.5)**.62)*max(0,1-abs(v)**9)**.5*max(0,1-q_**16)**.5-drop
            for x_ in inner or (): e=abs(X-x_); h-= r-math.sqrt(max(0,r*r-(r-e)**2)) if e<r else 0
            V.append((cx+X,Y,.0800+max(h,0)+X*TL))
    n0=len(V); V+=[(v_[0],v_[1],.0700+(v_[0]-cx)*TL) for v_ in V]
    F=[(i*ny+j,i*ny+j+1,(i+1)*ny+j+1,(i+1)*ny+j) for i in range(nx-1) for j in range(ny-1)]
    rim=[j for j in range(ny)]+[i*ny+ny-1 for i in range(1,nx)]+[(nx-1)*ny+j for j in range(ny-2,-1,-1)]+[i*ny for i in range(nx-2,0,-1)]
    F+=[(rim[k],rim[(k+1)%len(rim)],n0+rim[(k+1)%len(rim)],n0+rim[k]) for k in range(len(rim))]; return fixn(obj("dome",V,F,m,sharp=48))
fn+=[dome(-.0980,-.0290,POL2,inner=(-.0290,)),dome(.0290,.0980,POL2,inner=(.0290,)),dome(-.0290,.0290,FBLK,b=.112,drop=.012)]
for X in(-.0600,.0600):
    for Y in(-.066,0,.066): h=.0800+.018+.051*(1-abs(X/.0990)**2.5)**.62+X*TL; fn.append(tube('nut',[(cx+X,Y,h-.006),(cx+X,Y,h+.0052),(cx+X,Y,h+.0066)],[.0056,.0056,.0044],BOLT,14))
join("cylinder",fn)
# ---- crankcase
E=[]
core=cr([(.152,-.098),(.120,-.082),(.060,-.080),(.000,-.092),(-.080,-.104),(-.150,-.112),(-.186,-.140),(-.196,-.190),(-.190,-.250),(-.170,-.296),(-.130,-.312),(-.040,-.316),(.060,-.316),(.118,-.312),(.150,-.290),(.166,-.230),(.168,-.140)])
fat=lambda name,out,y0,y1,m,b=.004:mv(plate(name,[[tuple(p) for p in out]],abs(y1-y0),m,b),(y0+y1)/2)
grow=lambda out,k:(out-out.mean(0))*k+out.mean(0)
E.append(fat("core",core,-.100,.098,CASE,.010))
E.append(fat("rside",grow(ell,.975),.110,.1720,CASE,.004)); E.append(fat("rlip",grow(ell,1.020),.150,.1680,FBLK,.003))
E.append(fat("lside",grow(oa,.99),-.1260,-.098,CASE,.004)); E.append(fat("lside2",grow(ob_,.99),-.1090,-.088,CASE,.004))
# front left of the case: bosses, ribs and hose unions seen under the cover
for x,z,r_ in((-.1580,-.2440,.0125),(-.1730,-.2040,.0105),(-.1420,-.2830,.0105),(-.1000,-.2930,.0085)): E+=[tube("bo",[(x,-.100,z),(x,-.1230,z),(x,-.1245,z)],[r_,r_,r_-.0015],CASE,24),rod((x,-.124,z),(x,-.1300,z),r_*.60,BOLT,6)]
for i in range(9): E.append(rb((.112-i*.029,.139,-.3045),(.0050,.030,.0230),.0014,CASE)); E.append(rb((.112-i*.029,-.119,-.3045),(.0050,.030,.0230),.0014,CASE))      # sump ribs
E.append(rb((-.006,.137,-.3165),(.262,.036,.0070),.0025,CASE)); E.append(rb((-.006,-.119,-.3165),(.262,.036,.0070),.0025,CASE)); E.append(rb((-.006,0,-.3180),(.262,.220,.0100),.004,CASE))
for x in(.098,.040,-.018,-.076,-.126): E.append(rod((x,.146,-.3215),(x,.146,-.3265),.0055,BOLT,6)); E.append(rod((x,-.128,-.3215),(x,-.128,-.3265),.0055,BOLT,6))
for y0,y1 in((.050,.150),(-.132,-.050)): s=1 if y0>0 else -1; o_=y1 if s>0 else y0; E.append(tube("lug",[(-.1470,y0,-.3030),(-.1470,y1,-.3030)],.0165,CASE,32)); E.append(tube("lugb",[(-.147,o_-s*.002,-.303),(-.147,o_+s*.0055,-.303)],.0092,BOLT,6))
for i in range(5): E.append(rb((-.190+.006*abs(i-1.5),0,-.150-i*.028),(.016,.190,.0045),.0016,CASE))      # front ribs
# starter, breather and top of the gearbox
E.append(tube("starter",[(.150,.072,-.050),(.148,.072,-.050),(.052,.072,-.050),(.050,.072,-.050)],[.0190,.0205,.0205,.0190],CASE,40)); E.append(tube("startcap",[(.050,.072,-.050),(.040,.072,-.050),(.037,.072,-.050)],[.0160,.0160,.0120],FBLK,32))
E.append(tube("sensor",[(.024,.070,-.080),(.024,.070,-.052),(.024,.070,-.044),(.024,.070,-.040)],[.0300,.0300,.0230,.0080],FBLK,40))
E.append(rb((.120,-.070,-.0550),(.092,.090,.0560),.007,CASE)); E.append(rb((.122,-.070,-.0210),(.074,.078,.0200),.006,CASE)); E.append(rb((.122,-.070,-.0330),(.086,.088,.0050),.002,CASE))
for x in(.090,.154):
    for y in(-.106,-.034): E.append(tube("gb",[(x,y,-.036),(x,y,-.024)],.0062,CASE,16)); E.append(rod((x,y,-.024),(x,y,-.0200),.0048,BOLT,6))
E.append(tube("breather",spl([(.142,.082,.0080),(.120,.083,.0070),(.096,.085,.0040),(.0870,.086,-.0080),(.0860,.087,-.0300),(.0860,.088,-.0420)],8),.0068,HOSE,18))
for p,q in(((.146,.082,.008),(.136,.082,.008)),((.086,.0875,-.040),(.086,.088,-.028))): E.append(tube("clip",[p,q],.0086,BOLT,18))
E.append(rb((.004,.150,-.0640),(.0560,.007,.0070),.002,BOLT)); E.append(tube("cl",[(.004,.146,-.090),(.004,.146,-.058)],.0060,BOLT,16)); E.append(tube("cable",spl([(-.024,.150,-.064),(-.080,.146,-.066),(-.150,.120,-.066),(-.215,.070,-.040),(-.262,.050,.040),(-.300,.045,.150)],8),.0030,HOSE,10))
# oil filter and cooler hoses at the front
E.append(tube("filter",[(-.182,-.048,-.250),(-.196,-.048,-.2515),(-.232,-.048,-.2560),(-.2400,-.048,-.2570),(-.2435,-.048,-.2574)],[.0330,.0335,.0335,.0290,.0180],GLOSS,40))
for s in(1,-1):
    P=spl([(-.2795,s*.0740,-.1760),(-.2758,s*.0733,-.1880),(-.2620,s*.0690,-.2010),(-.2360,s*.0600,-.2050),(-.2120,s*.0520,-.2050),(-.1920,s*.0470,-.2050)],10); E.append(tube("oil",P,.0078,ALU,18))
    for a,b in((len(P)-15,len(P)-6),): E.append(tube("nut",[P[a],P[b]],.0112,BOLT,6))
# exhaust clamps: finned collars at the head
for s in(1,-1):
    a=Vector((-.1935,s*.107,.0035)); d=Vector((-1,s*.045,-.13)).normalized(); u=d.orthogonal().normalized(); w=d.cross(u)
    E.append(tube("stub",[a-d*.016,a+d*.004],.0290,FBLK,36)); E.append(tube("ring",[a+d*.003,a+d*.004,a+d*.026,a+d*.027],[.0262,.0275,.0275,.0262],POL2,40))
    for i in range(14): t=2*pi*i/14; r_=(u*math.cos(t)+w*math.sin(t)); E.append(rb(a+d*.015+r_*.0300,(.0220,.0042,.0095),.0010,POL2,Matrix((d,r_.cross(d),r_)).transposed()))
join("engine",E)
# ---- intake: silver throttle covers, rubber boots, air box
I=[]; Rt=Matrix.Rotation(math.radians(-12),3,'Y')
for s in(1,-1):
    c=Vector((.0375,s*.114,.0840)); I.append(rb(c-Vector((0,s*.008,0)),(.0490,.068,.0990),.0125,POL2,Rt,6)); I.append(rb(c+Vector((0,-s*.034,0)),(.0535,.020,.1030),.0060,FBLK,Rt))
    for dz in(.027,-.027): q=c+Rt@Vector((0,s*.0255,dz)); I.append(tube("ws",[q,q+Vector((0,s*.0014,0)),q+Vector((0,s*.0020,0))],[.0085,.0085,.0075],BOLT,28)); I.append(rod(q,q+Vector((0,s*.0044,0)),.0046,BOLT,6))
    I.append(tube("boot",[(-.010,s*.078,.062),(.010,s*.078,.070),(.0500,s*.078,.082),(.085,s*.076,.086),(.088,s*.076,.0862),(.094,s*.076,.0865),(.097,s*.076,.0868),(.135,s*.072,.088),(.165,s*.070,.089)],[.0270,.0270,.0270,.0270,.0300,.0300,.0275,.0290,.0330],HOSE,36))
    I.append(tube("rail",[(.170,s*.082,.158),(-.050,s*.062,.160),(-.300,s*.034,.168)],.0140,BLK,24))
I.append(rb((.158,0,.080),(.060,.150,.120),.012,HOSE))
join("intake",I)
# ---- front frame tubes and engine brackets, horn
G_=[]
for s in(1,-1):
    G_.append(tube("down",spl([(-.336,s*.028,.185),(-.300,s*.031,.090),(-.258,s*.038,-.015),(-.2330,s*.049,-.085),(-.2235,s*.074,-.145),(-.2215,s*.0935,-.195),(-.2205,s*.096,-.245)]+[(-.1625-.0560*math.cos(q),s*.096,-.2845-.0560*math.sin(q)) for q in np.linspace(.12,pi/2,7)]+[(-.080,s*.096,-.3405),(.030,s*.096,-.3405),(.130,s*.096,-.3405),(.180,s*.098,-.3300),(.215,s*.100,-.3000),(.235,s*.102,-.2600)],3),.0145,FRM,20))      # the cradle: down past the oil filter and back under the engine
    G_.append(mv(plate("mount",[[tuple(v) for v in cr([(-.232,-.070),(-.205,-.078),(-.176,-.112),(-.168,-.150),(-.184,-.185),(-.216,-.180),(-.236,-.130)])]],.0060,FRM,.0012),s*.060))
    for x,z in((-.2000,-.105),(-.1900,-.160)): G_.append(tube("bw",[(x,s*.062,z),(x,s*.0650,z)],.0090,BOLT,24)); G_.append(rod((x,s*.064,z),(x,s*.0700,z),.0062,BOLT,6))
G_.append(tube("cross",[(-.258,-.036,-.015),(-.258,.036,-.015)],.0110,BLK,20)); G_.append(tube("neck",[(-.352,0,.250),(-.318,0,.140)],.0300,BLK,32))
HORN=mat("horn_grey",(98,98,101),.40,.36); hd=Vector((-1,-.40,-.08)).normalized(); hc=Vector((-.2640,-.1020,.0980)); G_.append(tube("horn",[hc-hd*.026,hc-hd*.022,hc-hd*.006,hc-hd*.002,hc+hd*.004,hc+hd*.0055],[.0180,.0270,.0330,.0440,.0440,.0415],HORN,56))
for q_ in((-.2950,-.0560,.0780),(-.2860,-.0560,.0530)): q_=Vector(q_); n_=Vector((-.45,-1,0)).normalized(); G_+=[tube("hw",[q_-n_*.006,q_+n_*.0015,q_+n_*.0022],[.0100,.0100,.0090],BOLT,28),rod(q_,q_+n_*.0070,.0062,BOLT,6)]
G_.append(tube("hr",[hc+hd*(.0040+h) for h in(.0012,.0034,.0040,.0034,.0008,.0004,.0008,.0042,.0050,.0044,.0020,.0018,.0052,.0060,.0060)],[.0405,.0390,.0370,.0350,.0335,.0305,.0275,.0255,.0225,.0200,.0185,.0135,.0120,.0095,.0010],HORN,56)); G_.append(rod(hc+hd*.0095,hc+hd*.0135,.0045,BOLT,6))
G_.append(tube("harm",[hc-hd*.020,Vector((-.288,-.040,.064))],.0060,BLK,12)); join("front_frame",G_)
# ---- heel plates, pegs, pedal, gear lever
K_=[]
heel=cr([(.4300,-.1080),(.4240,-.0980),(.3920,-.0860),(.3700,-.0818),(.3530,-.0870),(.3420,-.1040),(.3250,-.1440),(.3125,-.1740),(.3110,-.1880),(.3210,-.1980),(.3450,-.1990),(.3630,-.1890),(.3900,-.1600),(.4200,-.1270)])
pivp=cr([(.168,-.052),(.196,-.050),(.216,-.070),(.236,-.120),(.262,-.156),(.300,-.166),(.324,-.196),(.330,-.236),(.318,-.270),(.262,-.284),(.222,-.292),(.202,-.308),(.180,-.318),(.158,-.306),(.156,-.270),(.170,-.226),(.176,-.170),(.170,-.110)])
hang=cr([(.402,-.098),(.372,-.092),(.350,-.108),(.322,-.170),(.318,-.206),(.338,-.210),(.366,-.182),(.398,-.140)])
for s in(1,-1):
    K_.append(mv(plate("pivot",[[tuple(p) for p in pivp]],.0100,FRM,.0022),s*.1330)); K_.append(mv(plate("hang",[[tuple(p) for p in hang]],.0120,CASTB,.003),s*.1400)); K_.append(mv(plate("heel",[[tuple(p) for p in heel]],.0052,HEEL,.0014),s*.1495))
    for x,z in((.3700,-.1050),(.3350,-.1780)):
        K_.append(tube("cup",[(x,s*.151,z),(x,s*.1532,z),(x,s*.1538,z)],[.0108,.0108,.0098],BOLT,32)); K_.append(tube("cap",[(x,s*.153,z),(x,s*.1566,z),(x,s*.1580,z)],[.0066,.0066,.0050],BOLT,24))
    for x,z,r_ in((.2250,-.1800,.0205),(.1880,-.0750,.0170)): K_.append(tube("boss",[(x,s*.136,z),(x,s*.1440,z),(x,s*.1465,z)],[r_,r_,r_-.0025],GLOSS,48))
    x,z=.1840,-.3010; K_.append(tube("low",[(x,s*.120,z),(x,s*.1440,z),(x,s*.1450,z)],[.0150,.0150,.0140],CASE,32)); K_.append(rod((x,s*.144,z),(x,s*.1510,z),.0090,BOLT,6))
    p0=Vector((.300,s*.140,-.2330)); K_.append(rb(p0+Vector((0,s*.010,0)),(.030,.026,.030),.004,CASE)); K_.append(rod(p0+Vector((0,s*.011,-.021)),p0+Vector((0,s*.011,.019)),.0052,BOLT,20)); K_.append(tube("pegc",[p0+Vector((0,s*y,0)) for y in(.018,.030,.040)],[.0095,.0095,.0085],CASE,24))
    ys=[];rs=[]
    for i in range(14): a=.036+i*.0081; ys+=[a,a+.0010,a+.0052,a+.0062]; rs+=[.0112,.0126,.0126,.0112]
    K_.append(tube("peg",[p0+Vector((0,s*y,0)) for y in ys],rs,RUB,28)); K_.append(tube("pegend",[p0+Vector((0,s*y,0)) for y in(.1480,.1500,.1535,.1550)],[.0120,.0135,.0135,.0115],CASTB,28))
ped=cr([(.3270,-.2440),(.3100,-.2300),(.2850,-.2330),(.2550,-.2345),(.2350,-.2350),(.2120,-.2470),(.1880,-.2680),(.1600,-.2795),(.1470,-.2870),(.1480,-.2980),(.1620,-.3015),(.1860,-.2920),(.2100,-.2770),(.2300,-.2660),(.2500,-.2640),(.2780,-.2730),(.3080,-.2710),(.3260,-.2590)])
K_.append(mv(plate("pedal",[[tuple(p) for p in ped]],.0090,HEEL,.0026),.1620)); K_.append(tube("tip",[(.1590,.158,-.2900),(.1590,.176,-.2900),(.1590,.1980,-.2900),(.1590,.1995,-.2900)],[.0085,.0085,.0085,.0072],CASE,28))
K_.append(tube("pb",[(.3000,.150,-.2500),(.3000,.1690,-.2500),(.3000,.1700,-.2500)],[.0130,.0130,.0118],BOLT,32)); K_.append(tube("push",[(.3180,.158,-.2480),(.3420,.153,-.2160),(.3580,.146,-.1950)],.0045,BOLT,14)); K_.append(tube("mc",[(.3420,.128,-.2140),(.3900,.128,-.1450)],.0120,CASTB,24))
lev=cr([(0.0302,-0.2839),(0.0486,-0.2803),(0.0900,-0.2737),(0.1360,-0.2627),(0.1680,-0.2540),(0.1800,-0.2570),(0.1790,-0.2680),(0.1636,-0.2713),(0.1245,-0.2817),(0.0842,-0.2922),(0.0462,-0.3025),(0.0290,-0.2980)])
K_.append(mv(plate("lever",[[tuple(p) for p in lev]],.0085,HEEL,.0024),-.1660)); K_.append(tube("lb",[(.0410,-.100,-.2920),(.0410,-.1720,-.2920),(.0410,-.1735,-.2920)],[.0120,.0120,.0105],CASE,28)); K_.append(rod((.041,-.172,-.292),(.041,-.1770,-.292),.0060,BOLT,6))
ys=[];rs=[]
for i in range(6): a=.170+i*.0072; ys+=[a,a+.001,a+.0046,a+.0056]; rs+=[.0088,.0102,.0102,.0088]
K_.append(tube("toe",[(.1700,-y,-.2620) for y in ys],rs,RUB,24))
join("controls_foot",K_)
cr_open=lambda P:[tuple(p)[:3:2] if len(p)>2 else tuple(p) for p in spl([(x,0,z) for x,z in P],6)]
exec(open("swing.py").read())

# ---------- clip-ons, grips, switches, levers, mirrors. Positions were solved in 3D from three factory studio
# photos at once (see README); local frame on each bar: d outwards along it, fw forwards, up_ upwards.
def swp(P,sec,up,m,seg=28,e=2.6,cap=True,mod=None):      # sweep a flattened round section: sec[i]=(half width, half height)
    P=[Vector(p) for p in P]; n=len(P); V=[]; F=[]; up=Vector(up)
    for i,p in enumerate(P):
        T=(P[min(i+1,n-1)]-P[max(i-1,0)]).normalized(); U=(up-T*up.dot(T)).normalized(); B=T.cross(U); a,b=sec[i][:2]
        for j in range(seg):
            c,s_=math.cos(2*pi*j/seg),math.sin(2*pi*j/seg); k=mod(i,2*pi*j/seg) if mod else 1
            V.append(p+B*(k*a*math.copysign(abs(c)**(2/e),c))+U*(k*b*math.copysign(abs(s_)**(2/e),s_)))
    F=[(i*seg+j,i*seg+(j+1)%seg,(i+1)*seg+(j+1)%seg,(i+1)*seg+j) for i in range(n-1) for j in range(seg)]
    if cap: F+=[tuple(range(seg))[::-1],tuple(range((n-1)*seg,n*seg))]
    return fixn(obj("swp",V,F,m,sharp=42))
def lerps(K,n):      # K=[(s,values...)] sampled evenly with a smooth curve through the values
    K=np.array(K,float); s=np.linspace(K[0,0],K[-1,0],n); from_=[np.interp(s,K[:,0],K[:,j]) for j in range(1,K.shape[1])]
    ker=np.array([1,2,3,2,1.])/9; return s,np.stack([np.convolve(np.pad(v,2,mode="edge"),ker,"valid") for v in from_],1)
GREYC=mat("cable_grey",(120,120,122),0,.45); GRIP=mat("grip_rubber",(24,24,25),0,.68); LEV=mat("cast_lever",(202,202,203),1,.26); hb=[]; mst=[]
for s in(1,-1):
    C=V3(-.3825,s*.1384,.4430); b=V3(-.2790,s*.3600,.3715); d=(b-C).normalized(); L0=(b-C).length
    up_=(V3(0,0,1)-d*d.z).normalized(); fw=d.cross(up_); fw=fw if fw.x<0 else -fw; on=lambda k:C+d*k; loc=lambda t,f,u:C+d*t+fw*f+up_*u
    RL=Matrix((up_,d,fw)).transposed(); RB=Matrix((d,fw,up_)).transposed(); RB=RB if RB.determinant()>0 else Matrix((-d,fw,up_)).transposed()
    # riser: collar on the fork under the yoke, then one slim arm that turns up and runs parallel to the fork
    hb.append(tube("collar",[fp(z,s) for z in(.3715,.3705,.3390,.3375)],[.0262,.0280,.0280,.0262],CAST,48))
    hb.append(rb(fp(.3560,s,-.0270)+V3(0,-s*.010,0),(.0180,.0260,.0240),.0045,CAST,Rf)); hb.append(tube("pinch",[fp(.3560,s,-.0300)+V3(0,s*.0030,0),fp(.3560,s,-.0300)+V3(0,s*.0062,0)],.0066,CAST,24)); hb.append(rod(fp(.3560,s,-.0300)+V3(0,s*.0062,0),fp(.3560,s,-.0300)+V3(0,s*.0082,0),.0044,BOLT,6))
    Fo=lambda y,z:V3(fx(z),s*y,z); arm=spl([Fo(.1100,.3500),Fo(.1235,.3440),Fo(.1335,.3500),Fo(.1378,.3640),Fo(.1386,.3850),Fo(.1386,.4100),C-up_*.004],8); n=len(arm)
    hb.append(swp(arm,[(.0118-.0022*math.sin(pi*min(1,i/(n-1)))**.8,.0098-.0024*math.sin(pi*min(1,i/(n-1)))**.8) for i in range(n)],(0,s,.02),CAST,32,2.5))
    hb.append(tube("clamp",[on(-.0195),on(-.0180),on(.0175),on(.0190)],[.0145,.0162,.0162,.0148],CAST,48)); top=(up_*.93-fw*.36).normalized(); RT=Matrix((d,top.cross(d),top)).transposed()
    hb.append(rb(C+top*.0105,(.0350,.0330,.0145),.0034,CAST,RT)); hb.append(rb(C+top*.0028,(.0356,.0336,.0010),.0004,BLK,RT))
    for k in(-.0090,.0090): hb.append(tube("cb",[C+d*k+top*.0172,C+d*k+top*.0192,C+d*k+top*.0198],[.0052,.0052,.0044],BOLT,24)); hb.append(rod(C+d*k+top*.0197,C+d*k+top*.0200,.0026,BLK,6))
    hb.append(tube("bar",[on(-.016),on(L0-.012)],.0110,STEEL,28))
    # grip: bell mouth at the switches, slim waist, end ring, then the bright bar-end weight
    G=[(.1100,.0236),(.1125,.0236),(.1150,.0222),(.1190,.0199),(.1240,.0183),(.1300,.0174),(.1370,.0170)]+[(.1380+i*.0009,.0170+.0004*math.sin(pi*i/88)-(.00032 if i%2 else 0)) for i in range(89)]+[(.2185,.0163),(.2205,.0168),(.2225,.0186),(.2245,.0193),(.2280,.0193),(.2300,.0186),(.2312,.0150)]
    flute=lambda i,a:1-(.030 if 7<=i<96 and min(abs((a-a0+pi)%(2*pi)-pi) for a0 in(.55,pi-.55,pi+.55,-.55))<.055 else 0)
    hb.append(swp([on(t) for t,_ in G],[(r,r) for _,r in G],up_,GRIP,72,2,True,flute))
    hb.append(tube("ring",[on(.2305),on(.2310),on(.2385),on(.2390)],[.0134,.0142,.0142,.0134],CASTB,40)); hb.append(tube("end",[on(t) for t in(.2388,.2392,.2412,.2490,.2520,.2540,.2548)],[.0140,.0152,.0160,.0160,.0150,.0118,.0060],STEEL,48)); hb.append(rod(on(.2546),on(.2553),.0052,BLK,6))
    # switch housing: a barrel that swells towards the bar clamp, split by a seam
    H=[(.0590,.0150,.0150,0,0),(.0600,.0190,.0190,0,.001),(.0640,.0225,.0225,0,.002),(.0720,.0245,.0250,0,.0020),(.0850,.0250,.0258,0,.0015),(.0980,.0246,.0250,0,.0005),(.1060,.0240,.0240,0,0),(.1078,.0240,.0240,0,0)]
    hb.append(swp([loc(t,f,u) for t,_,_,f,u in H],[(a_,b_) for _,a_,b_,_,_ in H],up_,CASTB,56,3.0)); hb.append(tube("seam",[on(.1076),on(.1078),on(.1090),on(.1092)],[.0236,.0246,.0246,.0236],STEEL,56)); hb.append(tube("sc",[loc(.0985,.0225,-.004),loc(.0985,.0256,-.004)],.0030,BOLT,16))
    if s<0:
        hb.append(rb(loc(.0835,-.0020,-.0240),(.0440,.0400,.0340),.0055,CASTB,RB)); hb.append(rb(loc(.0835,-.0060,-.0060),(.0440,.0410,.0340),.0065,CASTB,RB))
        hb.append(rb(loc(.0830,.0020,.0262),(.0290,.0190,.0080),.0035,RUB,RB)); hb.append(rb(loc(.0760,.0010,.0310),(.0130,.0140,.0060),.0020,RUB,RB))
        hb.append(rb(loc(.0835,-.0262,-.0030),(.0260,.0030,.0190),.0012,BLK,RB)); hb.append(rb(loc(.0835,-.0290,-.0030),(.0110,.0090,.0130),.0025,RUB,RB)); hb.append(rb(loc(.0850,-.0225,-.0275),(.0200,.0040,.0100),.0012,BLK,RB)); hb.append(rb(loc(.0880,-.0250,-.0275),(.0090,.0060,.0085),.0020,RUB,RB))
    else:
        hb.append(rb(loc(.0785,-.0150,.0250),(.0240,.0190,.0140),.0060,REDB,RB@Matrix.Rotation(-.65,3,'X'))); hb.append(rb(loc(.0800,-.0135,.0170),(.0240,.0200,.0100),.0035,BLK,RB@Matrix.Rotation(-.65,3,'X')))
        hb.append(tube("start",[loc(.0800,-.0220,-.0090),loc(.0800,-.0280,-.0100)],.0062,RUB,24)); hb.append(rb(loc(.0850,.0040,-.0245),(.0380,.0300,.0160),.0050,CASTB,RB))
    # lever bracket: clamp round the bar, two plates that hold the lever, pivot bolt, cable adjuster or brake cylinder
    BM=CAST; hb.append(tube("perch",[on(.0290),on(.0300),on(.0520),on(.0530)],[.0158,.0172,.0172,.0158],BM if s<0 else CASTB,40))
    br=cr([(.010,.030),(.030,.027),(.052,.018),(.068,.014),(.074,.028),(.073,.044),(.060,.058),(.036,.063),(.010,.059)],5)
    for u,th in((-.0110,.0044),(-.0282,.0044)): hb.append(slab_n(br,th,.0014,BM,loc(0,0,u),RL))
    hb.append(rb(loc(.0410,.0230,-.0170),(.0230,.0260,.0190),.0040,BM,RB)); PV=loc(.0400,.0600,0)
    hb.append(tube("pv",[PV-up_*.0325,PV-up_*.0085],.0052,BOLT,24)); hb.append(tube("pvh",[PV-up_*.0092,PV-up_*.0068,PV-up_*.0060],[.0072,.0072,.0060],BOLT,28)); hb.append(rod(PV-up_*.0061,PV-up_*.0058,.0036,BLK,6)); hb.append(rod(PV-up_*.0305,PV-up_*.0345,.0064,BOLT,6))
    # lever: a tall flat blade, straight past the switches, then bending forward and down to the ball
    ax=spl([loc(.0130,.0670,-.0192),loc(.0400,.0715,-.0198),loc(.0660,.0715,-.0210),loc(.0980,.0690,-.0232),loc(.1280,.0705,-.0270),loc(.1540,.0785,-.0308),loc(.1800,.0920,-.0342),loc(.2085,.1070,-.0365)],10); n=len(ax)
    _,ls=lerps([(0,.0062,.0052),(.10,.0098,.0058),(.24,.0088,.0068),(.42,.0066,.0086),(.62,.0058,.0088),(.80,.0054,.0072),(.94,.0046,.0050),(1,.0042,.0044)],n); hb.append(swp(ax,ls,up_,LEV,28,3.2))
    q=(ax[-1]-ax[-3]).normalized(); hb.append(turned([(.0046,-.0092),(.0060,-.0072),(.0080,-.0040),(.0089,0),(.0080,.0040),(.0055,.0070),(.0028,.0085),(0,.0089)],loc(.2144,.1103,-.0367),q,LEV,36))
    kn=loc(.0690,.0715,-.0212); hb.append(tube("knob",[kn+fw*.004,kn+fw*.0110,kn+fw*.0125],[.0070,.0070,.0056],RUB,28))
    if s<0:
        ad=[loc(t,.0660,-.0190) for t in(.012,.002,.0015,-.006,-.0065,-.0120,-.0200)]; hb.append(tube("adj",ad,[.0052,.0052,.0084,.0084,.0056,.0056,.0040],BOLT,24)); hb.append(cable([ad[-1],loc(-.0330,.0665,-.0160),(-.4640,-.0920,.4270),(-.4680,-.0720,.4050),(-.4600,-.0560,.3600),(-.4380,-.0450,.3000),(-.3850,-.0450,.1900)],.0030,GREYC))
        hb.append(cable([loc(.0660,.0080,-.0360),loc(.0400,.0200,-.0520),(-.4420,-.1350,.3720),(-.4550,-.0750,.3350),(-.4050,-.0400,.2900),(-.3700,-.0350,.2500)],.0048))
    else:
        cy=[loc(t,.0540,-.0190) for t in(.0300,.0290,-.0300,-.0310,-.0440,-.0450)]; hb.append(tube("mcyl",cy,[.0092,.0104,.0104,.0088,.0088,.0076],CASTB,32)); bj=loc(-.0520,.0550,-.0180); hb.append(tube("bj",[loc(-.0440,.0545,-.0190),loc(-.0490,.0545,-.0190),bj-d*.004],[.0066,.0082,.0082],BOLT,24)); hb.append(rod(bj-d*.004,bj-d*.0095,.0066,BOLT,6))
        hb.append(cable([bj+V3(-.004,0,-.006),(-.4720,.0980,.4100),(-.4800,.0860,.3550),(-.4700,.0550,.2600),(-.4550,.0200,.2150),(-.4450,-.0500,.2000)],.0036))
        for k in(0,1): f0=loc(.0760+.012*k,.0060,-.0310); f1=loc(.0560+.010*k,.0200,-.0420); hb.append(tube("slv",[f0,f0.lerp(f1,.2),f0.lerp(f1,.9),f1],[.0044,.0056,.0056,.0040],RUB,16)); hb.append(cable([f1,(-.4330,.1500,.3820-.008*k),(-.4560,.1050,.3500-.008*k),(-.4530,.0600,.3000),(-.4050,.0400,.2500)],.0028))
        # reservoir: rounded-square pot with a lid, level with the ground
        rc=V3(-.4300,.1700,0); oct_=np.array([(.0250*math.copysign(abs(math.cos(a))**.72,math.cos(a)),.0275*math.copysign(abs(math.sin(a))**.72,math.sin(a))) for a in np.linspace(0,2*pi,64,endpoint=False)]); RZ=Matrix(((0,0,1),(0,1,0),(1,0,0))).transposed(); RZ=Matrix((V3(0,0,1),V3(0,1,0),V3(1,0,0))).transposed(); tilt=Matrix.Rotation(math.radians(-6),3,'X')
        for z,th,k,bv in((.4452,.0412,.985,.0012),(.4300,.0200,.985,.0050),(.4716,.0110,1.0,.0016)): hb.append(slab_n(oct_*k,th,bv,CASTB,rc+V3(0,0,z),tilt@RZ))
        for a in(-1,1): hb.append(rod(rc+tilt@V3(a*.0140,a*.0160,0)+V3(0,0,.4768),rc+tilt@V3(a*.0140,a*.0160,0)+V3(0,0,.4780),.0034,BOLT,16))
        hb.append(rb(loc(.0080,.0545,-.0080),(.0320,.0220,.0140),.0040,CASTB,RB))
    # mirror: thin bent stem on a boss, round shallow shell, stem joining it inboard of the middle
    hd_=V3(-.2580,s*.3490,.5220); nm=Vector((.915,-s*.40,-.02)).normalized(); inn=Vector((-.40,-s*.915,0)).normalized(); bs=hd_-nm*.0290+inn*.0210
    S0=loc(.0410,-.0040,.0120); S1=V3(-.3582,s*.1761,.4547); S2=V3(-.3484,s*.1997,.4931); w=(bs-S2).normalized()
    hb.append(rb(loc(.0410,-.0020,.0130),(.0180,.0200,.0150),.0040,BM if s<0 else CASTB,RB)); ups=V3(.12,s*.10,1).normalized(); mst.append(tube("nut",[S0,S0+ups*.0090],.0086,BLK,6)); mst.append(tube("bt",[S0+ups*.008,S0+ups*.012,S0+ups*.026,S0+ups*.028],[.0072,.0078,.0062,.0048],CASTB,24))
    q0,qk,q1=S0+ups*.0240,S2-w*.0100,S2+w*.0260; st=spl([S0+ups*.010]+[q0*(1-k)**2+qk*2*k*(1-k)+q1*k*k for k in np.linspace(0,1,9)]+[S2+w*.080,bs-w*.022,bs],4); mst.append(tube("stem",st,.0046,CASTB,20)); mst.append(tube("sock",[bs-w*.026,bs-w*.024,bs-w*.006,bs],[.0050,.0060,.0088,.0100],CASTB,28)); mst.append(turned([(0,-.0105),(.0060,-.0088),(.0098,-.0040),(.0105,0),(.0105,.012)],bs,nm,CASTB,32))
    prof=[(.0555*math.sin(a),-.0365*math.cos(a)**1.25) for a in np.linspace(0,pi/2*.985,26)]; mst.append(turned(prof+[(.0555,.0010),(.0552,.0030),(.0540,.0040),(.0528,.0034)],hd_,nm,CASTB,96)); mst.append(turned([(.0530,.0032),(.03,.0036),(0,.0038)],hd_,nm,MIR,96))
join("mirrors_stock",mst); join("controls",hb)
for s in(1,-1): C=V3(-.3825,s*.1384,.4430); d=(V3(-.2790,s*.3600,.3715)-C).normalized(); face_disc("clamp_badge","yoke_badge.png",C-d*.0198,-d,(0,0,1),.0118)

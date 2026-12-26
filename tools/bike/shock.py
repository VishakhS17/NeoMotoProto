# ---------- rear shocks, oil cooler: positions read off the owner's photos 28 and 08 (run from parts2.py)
def selo(name,st,m,U=None,V=None,seg=40,cap=True,sharp=40):      # loft of superellipses: (centre, half-width along U, half-width along V, squareness)
    Vs=[];F=[];n=len(st)
    for c,hu,hv,e in st:
        for i in range(seg):
            a=2*pi*(i+.5)/seg; x,y=math.cos(a),math.sin(a); Vs.append(Vector(c)+U*(hu*math.copysign(abs(x)**(2/e),x))+V*(hv*math.copysign(abs(y)**(2/e),y)))
    for i in range(n-1): F+=[(i*seg+j,i*seg+(j+1)%seg,(i+1)*seg+(j+1)%seg,(i+1)*seg+j) for j in range(seg)]
    if cap: F+=[tuple(range(seg))[::-1],tuple(range((n-1)*seg,n*seg))]
    return fixn(obj(name,Vs,F,m,sharp=sharp))
CROD=CHROME
for s,T_ in((1,"right"),(-1,"left")):
    T0=Vector((.500,s*.133,.124)); B0=Vector((.652,s*.152,-.187)); d=(B0-T0).normalized(); Lh=(B0-T0).length; at=lambda t:T0+d*t; Y=Vector((0,1,0)); pv=Vector((-d.z,0,d.x)); pv=(pv-d*pv.dot(d)).normalized(); pv=pv if pv.x>0 else -pv; yy=d.cross(pv).normalized(); g=[]
    for c,r_ in((T0,.0205),(B0,.0165)):
        g+=[tube("eye",[c-Y*.0125,c-Y*.0110,c+Y*.0110,c+Y*.0125],[r_-.0015,r_,r_,r_-.0015],ALU,40),tube("bush",[c-Y*.0140,c+Y*.0140],.0122,BLK,28),tube("washer",[c+Y*s*.0135,c+Y*s*.0155,c+Y*s*.0160],[.0108,.0108,.0098],BOLT,28),tube("bolt",[c+Y*s*.0155,c+Y*s*.0205,c+Y*s*.0212],[.0066,.0066,.0056],BOLT,6)]
    g.append(selo("head",[(at(-.004),.0190,.0105,3),(at(.012),.0205,.0115,3),(at(.024),.0215,.0165,3),(at(.034),.0226,.0215,2.6),(at(.044),.0230,.0228,2.1),(at(.060),.0230,.0230,2),(at(.061),.0218,.0218,2)],ALU,pv,yy,44))
    g.append(tube("adj",[at(.0605),at(.0612),at(.0680),at(.0687)],[.0232,.0246,.0246,.0232],ALU,44)); g.append(tube("adj2",[at(.0687),at(.0745),at(.0752)],[.0225,.0225,.0214],ALU,44))
    for i in range(6): a=2*pi*i/6; q=(pv*math.cos(a)+yy*math.sin(a)); g.append(rb(at(.0645)+q*.0242,(.0040,.0062,.0052),.0006,BLK,Matrix((q,d.cross(q),d)).transposed()))
    g.append(tube("seat",[at(.0752),at(.0757),at(.0790),at(.0795)],[.0238,.0250,.0250,.0238],BLK,44))
    g.append(tube("damper",[at(.070),at(.1790),at(.1810)],[.0163,.0163,.0145],ALU,36)); g.append(tube("gland",[at(.1805),at(.1812),at(.1850),at(.1858)],[.0130,.0138,.0138,.0095],BLK,32))
    g.append(tube("rod",[at(.180),at(.2620)],.0062,CROD,20)); g.append(tube("bump",[at(.2280),at(.2295),at(.2380),at(.2400),at(.2480),at(.2550)],[.0085,.0100,.0106,.0092,.0112,.0120],BLK,24))
    n=10.6; t0,t1=.0815,.2525; N=int(n*18); tt=np.linspace(0,1,N+1); dens=np.interp(tt,[0,.05,.12,.55,.88,.95,1],[2.6,1.7,.92,.96,1.22,1.8,2.6]); ph=np.r_[0,np.cumsum((dens[1:]+dens[:-1])/2)]; ph*=2*pi*n/ph[-1]
    g.append(tube("spring",[at(t0+(t1-t0)*float(u))+(pv*math.cos(p)+yy*math.sin(p))*.0218 for u,p in zip(tt,ph)],.0036,SPR,8))
    g.append(tube("perch",[at(.2550),at(.2557),at(.2620),at(.2627)],[.0238,.0250,.0250,.0238],ALU,44))
    g.append(selo("foot",[(at(.2620),.0190,.0190,2),(at(.2760),.0185,.0180,2.2),(at(.2950),.0150,.0130,2.6),(at(.3200),.0135,.0108,3),(at(Lh-.004),.0140,.0105,3)],ALU,pv,yy,36))
    c0=T0+d*.052+pv*.0727; hp=lambda t,p:T0+d*t+pv*p      # reservoir hangs beside the spring, its cast neck sweeping off the head
    g.append(selo("neck",[(hp(.0400,.008),.0165,.0150,3),(hp(.0385,.022),.0130,.0118,2.8),(hp(.0390,.036),.0095,.0108,2.6),(hp(.0430,.050),.0082,.0135,2.6),(hp(.0500,.062),.0080,.0175,2.4),(hp(.0545,.0720),.0070,.0195,2.2),(hp(.0570,.0860),.0050,.0150,2)],ALU,d,yy,32,sharp=60))
    g.append(tube("cap",[c0,c0+d*.0012,c0+d*.0040,c0+d*.0085,c0+d*.0150],[.0120,.0175,.0208,.0224,.0226],ALU,48)); e=c0+d*.0150
    g.append(tube("can",[e,e+d*.0006,e+d*.0998,e+d*.1010,e+d*.1008,e+d*.0975],[.0216,.0224,.0224,.0214,.0200,.0198],GOLD,48,cap=False)); g.append(tube("base",[e+d*.0970,e+d*.0975],[.0200,.0198],BLK,40)); g.append(tube("valve",[e+d*.0970,e+d*.1000,e+d*.1005],[.0068,.0068,.0058],BOLT,6))
    join("shock_"+T_,g)
# ---------- oil cooler: grille in a grey frame, a finned hose guard down each side, hex unions below
BRAID=mat("hose_braid",(166,163,156),.6,.42); SLEEVE=mat("hose_sleeve",(66,60,54),0,.45); GUARD=mat("guard_coil",(20,20,22),0,.30); CFR=mat("cooler_frame",(128,129,132),.35,.42); MESH=texmat("cooler_mesh","grille.png",.50,.10); top=Vector((-.3790,0,.1470)); bot=Vector((-.3270,0,-.0460)); ax_=(bot-top); e=ax_.normalized(); nrm=Vector((ax_.z,0,-ax_.x)).normalized(); nrm=nrm if nrm.x<0 else -nrm
def boxq(hw,a,b,d0,d1,m,name):
    V=[p+nrm*dd+Vector((0,yy,0)) for dd in(d0,d1) for p,yy in((a,-hw),(a,hw),(b,hw),(b,-hw))]; return fixn(obj(name,V,[(0,1,2,3),(4,7,6,5),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)],m,False))
co_=[boxq(.0640,top+e*.002,bot-e*.002,-.0160,.0040,BLK,"core")]; Bn=basis(nrm); L_=ax_.length; mid=(top+bot)/2
fr=boxq(.0600,top+e*.010,bot-e*.010,.0040,.0062,MESH,"mesh"); uv_=fr.data.uv_layers.new(name="UVMap")
for l in fr.data.loops: v_=fr.data.vertices[l.vertex_index].co; uv_.data[l.index].uv=(v_.y/.0150,(v_-top).dot(e)/.0092)
co_.append(fr)
for sd in(-1,1): co_.append(rb(mid+nrm*.0040+Vector((0,sd*.0632,0)),(.0110,.0088,L_),.0022,CFR,Bn))
for q in(top+e*.0052,bot-e*.0052): co_.append(rb(q+nrm*.0040,(.0110,.1270,.0104),.0022,CFR,Bn))
co_.append(rb(top-nrm*.006-e*.002,(.020,.110,.010),.003,BLK,Bn))
for sd in(-1,1):
    a=top+Vector((0,sd*.0815,0))-nrm*.0090+e*.002; b=bot+Vector((0,sd*.0815,0))-nrm*.0090-e*.004; k=21; P=[];R_=[]
    for i in range(k):
        for f,r_ in((.0,.0095),(.22,.0128),(.42,.0140),(.62,.0128),(.84,.0095)): P.append(a.lerp(b,(i+f)/k)); R_.append(r_)
    co_.append(tube("guard",P,R_,GUARD,16)); co_[-1].data.set_sharp_from_angle(angle=math.radians(75)); co_.append(tube("tank",[mid+Vector((0,sd*.060,0))-nrm*.006+e*z for z in(-L_/2+.004,L_/2-.004)],.0080,BLK,12))
    u0=b+e*.001; u1=Vector((-.2795,sd*.0740,-.1760)); w=(u1-u0).normalized()
    co_.append(tube("nut",[u0,u0+w*.0008,u0+w*.0125,u0+w*.0133],[.0118,.0132,.0132,.0118],BOLT,6)); co_.append(tube("col",[u0+w*.0130,u0+w*.0185],.0104,ALU,24)); co_.append(tube("nut2",[u0+w*.0185,u0+w*.0192,u0+w*.0290,u0+w*.0298],[.0106,.0119,.0119,.0106],BOLT,6))
    # braided hose with a sleeve at each end, down to the collar of the pipe that enters the engine
    h0=u0+w*.0290; hl=(u1-h0).length; n_h=int(hl/.0040)*2; co_.append(tube("hose",[h0+w*(hl*i/n_h) for i in range(n_h+1)],[.0080 if i%2 else .0074 for i in range(n_h+1)],BRAID,12)); co_[-1].data.set_sharp_from_angle(angle=math.radians(80))
    for p,q in((0,.016),(hl-.018,hl-.004)): co_.append(tube("sleeve",[h0+w*p,h0+w*(p+.0006),h0+w*(q-.0006),h0+w*q],[.0082,.0090,.0090,.0082],SLEEVE,20))
    co_.append(tube("ferrule",[u1-w*.0045,u1-w*.0040,u1+w*.0060,u1+w*.0066],[.0084,.0094,.0094,.0082],ALU,24))
join("oil_cooler",co_)

# wheels.py: tyres, five-spoke cast wheels, discs, ABS rings, sprocket and chain. Wheel plane is xz, right-hand side of the bike is +y.
TYRE=texmat("tyre","tread_c.png",.66,0,"tread_n.png",1.0); TYRER=texmat("tyre_rear","treadr_c.png",.66,0,"treadr_n.png",1.0); TXT=mat("tyre_text",(74,74,76),0,.44); WHL=mat("wheel_paint",(255,88,8),0,.30); DSC=mat("disc_steel",(206,206,209),1,.30); BOLT=mat("bolt",(190,190,194),1,.34); STEEL=mat("steel_brushed",(205,206,210),1,.3); CHN=mat("chain",(150,148,142),1,.36); SPK=mat("sprocket_black",(24,24,26),.2,.40); ABSR=mat("abs_ring",(30,30,32),.3,.42)
FC=V3(-.6560,0,-.2600); RC_=V3(.6605,0,-.2500)
def tyre(R,hw,rh,rep,tm,crown):
    pr=[(.2130,-(rh-.006)),(.2205,-(rh-.0005)),(.2290,-hw*.86),(.2400,-hw*.965),(R-.040,-hw)]; n=len(pr); arc=[(R-crown*abs(t)**2.15,hw*.985*t) for t in np.linspace(-1,1,29)]; pr=[p for p in pr if p[0]<arc[0][0]-.004]+arc; pr+=[(r,-h) for r,h in pr[:len(pr)-29][::-1]]
    p=np.array(pr); s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]; seg=176; k=len(p); i0=[i for i in range(k) if p[i,0]>=arc[0][0]-1e-9]; v=np.clip(.03+.94*(s-s[i0[0]])/(s[i0[-1]]-s[i0[0]]),.010,.990); V=[];F=[];UV=[]
    for i in range(seg+1): a=2*pi*i/seg; V+=[(r*math.cos(a),h,r*math.sin(a)) for r,h in p]
    for i in range(seg):
        for q in range(k-1): F.append((i*k+q,i*k+q+1,(i+1)*k+q+1,(i+1)*k+q)); UV+=[(rep*i/seg,v[q]),(rep*i/seg,v[q+1]),(rep*(i+1)/seg,v[q+1]),(rep*(i+1)/seg,v[q])]
    o=obj("tyre",V,F,tm,60); o.data.uv_layers.new(name="UVMap").data.foreach_set("uv",np.array(UV,np.float32).ravel())
    if o.data.polygons[k//2].normal.dot(Vector(o.data.polygons[k//2].center).normalized())<0: o.data.flip_normals()
    hh=lambda r:float(np.interp(r,p[:6,0],-p[:6,1])); out=[o]
    for r in(.2250,.2262): out+=[lathe("rib",[(r-.0007,sd*(hh(r)-.0004)),(r,sd*(hh(r)+.0005)),(r+.0007,sd*(hh(r)-.0003))],TXT,96) for sd in(-1,1)]
    for sd in(-1,1):      # size and maker-neutral markings, raised on the wall
        for w_,a0,sz,rt in(("RADIAL TUBELESS",-1.15,.0066,.2385),("110/70 R17" if R<.29 else "150/60 R17",.55,.0092,.2385),("RADIAL TUBELESS",2.35,.0066,.2385)):
            c=bpy.data.curves.new("t",'FONT'); c.body=w_; c.font=bpy.data.fonts.load("C:/Windows/Fonts/arialbd.ttf"); c.size=sz; c.align_x='CENTER'; c.align_y='CENTER'; c.resolution_u=1; c.space_character=1.15; ob=bpy.data.objects.new("t",c); col.objects.link(ob); me=bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(ob)
            for q in me.vertices: r=rt+q.co.y; a=a0-q.co.x/rt; q.co=(r*math.cos(a)*(1 if sd<0 else -1),sd*(hh(r)+.0008),r*math.sin(a))
            me.materials.clear(); me.materials.append(TXT); ob=bpy.data.objects.new("t",me); col.objects.link(ob); me.update(); sum(f.normal.y*f.area for f in me.polygons)*sd<0 and me.flip_normals(); out.append(ob)
        bars=[]      # shoulder ticks beside the rim, a quarter of the way round on each side
        for a in np.linspace(2.55,3.75,26): r0,r1=.2475,.2575; w=.0024; bars.append([(r*math.cos(a+e/r),sd*(hh(r)+.0004),r*math.sin(a+e/r)) for r,e in((r0,-w),(r0,w),(r1,w),(r1,-w))])
        o=obj("ticks",[p_ for b in bars for p_ in b],[tuple(range(4*i,4*i+4)) for i in range(len(bars))],TXT); sum(f.normal.y for f in o.data.polygons)*sd<0 and o.data.flip_normals(); out.append(o)
    return out
def wheel(rh,ph,d_hub,y0,name):      # rh: rim half width; ph: angle of the first spoke; the rim, five horn-shaped spokes and a star hub
    H=rh; rim=lathe("rim",[(.2215,-H),(.2235,-H+.0016),(.2235,-H+.0044),(.2190,-H+.0062),(.2140,-H+.0110),(.2075,-H+.0190),(.2065,0),(.2075,H-.0190),(.2140,H-.0110),(.2190,H-.0062),(.2235,H-.0044),(.2235,H-.0016),(.2215,H),(.2165,H-.0022),(.2105,H-.0085),(.2035,H-.0180),(.2015,H-.0240),(.2015,-H+.0240),(.2035,-H+.0180),(.2105,-H+.0085),(.2165,-H+.0022)],WHL,160,closed=True); out=[rim]
    for k in range(5):
        a=ph+2*pi*k/5; e=V3(math.cos(a),0,math.sin(a)); t=V3(-math.sin(a),0,math.cos(a)); V=[];F=[]; rs=np.r_[np.linspace(.030,.17,16),np.linspace(.17,.2035,14)[1:]]; m=28
        for r in rs:
            u=(r-.030)/.1735; q=max(0,(r-.158)/.0455); lead=.0205*(1-u)**2.2+.0088+.030*q**2.6; trail=.0205*(1-u)**2.2+.0088+.017*q**2.9; dy=d_hub*(1-u)+.0150*u+.004*q**2; y_=y0*(1-u)**1.2
            for j in range(m):
                g=2*pi*j/m; cx,cy=math.cos(g),math.sin(g); w=lead if cx>0 else trail; sx=abs(cx)**(2/3.4)*(1 if cx>0 else -1); sy=abs(cy)**(2/2.6)*(1 if cy>0 else -1); groove=.0030*math.exp(-(cx*w/.0050)**2)*(1-q)*min(1,max(0,(r-.055)/.03)); V.append(e*r+t*(w*sx)+V3(0,y_+sy*(dy-groove),0))
        n_=len(rs); F=[(i*m+j,i*m+(j+1)%m,(i+1)*m+(j+1)%m,(i+1)*m+j) for i in range(n_-1) for j in range(m)]+[tuple(range(m))[::-1],tuple(range((n_-1)*m,n_*m))]; out.append(fixn(obj("sp",V,F,WHL,40)))
        b=a+pi/5; c=V3(.0365*math.cos(b),0,.0365*math.sin(b))      # dark pockets between the spokes of the star
        for sd in(1,-1): out.append(tube("pk",[c+V3(0,y0+sd*(d_hub+.0006),0),c+V3(0,y0+sd*(d_hub-.0010),0)],.0062,BLK,16))
    hb=d_hub+.0050; out.append(mv(lathe("hub",[(.0330,-hb+.004),(.0355,-hb+.008),(.0355,hb-.008),(.0330,hb-.004),(.0300,hb),(.0170,hb),(.0165,hb-.004),(.0165,-hb+.004),(.0170,-hb),(.0300,-hb)],WHL,72,closed=True),y0)); a=ph-.42*pi+pi/5; e=V3(math.cos(a),0,math.sin(a)); out.append(tube("valve",[e*.2020,e*.1880,e*.1865,e*.1780],[.0038,.0038,.0030,.0030],M_["rubber"],14)); out.append(tube("vcap",[e*.1785,e*.1715],.0036,BLK,8)); return out
def disc(ro,ri,y,t,ph,tab,holes):      # one-piece disc bolted to the spokes at five tabs
    N=360; I=[]
    for i in range(N): a=2*pi*i/N; d=((a-ph+pi/5)%(2*pi/5))-pi/5; I.append(((ri-(ri-tab+.0085)*math.exp(-(d*ri/.0125)**4))*math.cos(a),(ri-(ri-tab+.0085)*math.exp(-(d*ri/.0125)**4))*math.sin(a)))
    H=[I[::-1]]
    for i in range(holes): a=2*pi*i/holes+.05; r=ri+(ro-ri)*(.30+.42*(i%3)/2) if ro>.13 else ri+(ro-ri)*(.28+.44*(i%3)/2); H.append(circ(.0031,12,r*math.cos(a),r*math.sin(a))[::-1])
    o=mv(plate("disc",[circ(ro,N)]+H,t,DSC,.0005),y); out=[o]
    for k in range(5):
        a=ph+2*pi*k/5; c=V3(tab*math.cos(a),y,tab*math.sin(a)); s=1 if y>0 else -1; out+=[tube("rv",[c-V3(0,s*t,0),c+V3(0,s*(t/2+.0022),0),c+V3(0,s*(t/2+.0030),0)],[.0072,.0072,.0060],BOLT,24),rod(c+V3(0,s*(t/2+.0028),0),c+V3(0,s*(t/2+.0033),0),.0030,BLK,6),tube("boss",[c-V3(0,s*t/2,0),c-V3(0,s*.026,0)],[.0095,.0125],WHL,20)]
    return out
def absring(y,r0,r1,n):
    H=[]; w=.36*2*pi/n
    for i in range(n): a=2*pi*i/n; H.append([(r*math.cos(a+d),r*math.sin(a+d)) for r,d in((r0+.0032,w/2),(r1-.0030,w/2),(r1-.0030,-w/2),(r0+.0032,-w/2))])
    return mv(plate("abs",[circ(r1,n*2),circ(r0,96)[::-1]]+H,.0022,ABSR,.0002),y)
PF,PR=math.radians(14),math.radians(27)
wd=join("disc_front",disc(.1553,.1230,.0530,.0046,PF,.1060,45)); mv(wd,0,FC.x,FC.z); wf=tyre(.2870,.0535,.0385,13,TYRE,.0300)+[absring(.0400,.0400,.0520,48)]; wc=wheel(.0410,PF,.0165,0,"f")+[tube("axf",[(0,-.060,0),(0,.060,0)],.0120,STEEL,28)]
o=join("wheel_front",wf); mv(o,0,FC.x,FC.z); o=join("wheel_front_rim",wc); mv(o,0,FC.x,FC.z)
def sprocket(y):
    T=44; r=15.875/1030/(2*math.sin(pi/T)); P=[]
    for i in range(T):
        for d,q in((-.5,-.0052),(-.30,-.0040),(-.12,.0044),(.12,.0044),(.30,-.0040)): a=2*pi*(i+d)/T; P.append(((r+q)*math.cos(a),(r+q)*math.sin(a)))
    H=[circ(.0330,60)[::-1]]
    for i in range(10): a=2*pi*i/10+PR; H.append([( (.083+.0085*math.sin(b))*math.cos(a+.170*math.cos(b)),(.083+.0085*math.sin(b))*math.sin(a+.170*math.cos(b))) for b in np.linspace(0,2*pi,22,endpoint=False)[::-1]])
    for i in range(5): a=2*pi*i/5+PR+pi/5; H.append([((.057+.0085*math.sin(b))*math.cos(a+.24*math.cos(b)),(.057+.0085*math.sin(b))*math.sin(a+.24*math.cos(b))) for b in np.linspace(0,2*pi,20,endpoint=False)[::-1]])
    o=[mv(plate("spk",[P]+H,.0058,SPK,.0006),y)]
    for i in range(5): a=2*pi*i/5+PR; c=V3(.0560*math.cos(a),y-.0029,.0560*math.sin(a)); o+=[tube("n",[c,c-V3(0,.0055,0)],.0078,BOLT,6),tube("s",[c-V3(0,.005,0),c-V3(0,.0085,0)],.0036,BOLT,12)]
    return o,r
CY=-.0985; sp,rS=sprocket(CY); wr=tyre(.2970,.0735,.0520,11,TYRER,.0420)+disc(.1165,.0880,.0660,.0042,PR,.0755,32)+[absring(.0530,.0380,.0500,48)]+sp+[tube("cush",[(0,-.040,0),(0,-.078,0),(0,-.086,0)],[.0640,.0640,.0580],WHL,60)]; wc=wheel(.0545,PR,.0190,0,"r")+[tube("axr",[(0,-.080,0),(0,.085,0)],.0130,STEEL,28)]
o=join("wheel_rear",wr); mv(o,0,RC_.x,RC_.z); o=join("wheel_rear_rim",wc); mv(o,0,RC_.x,RC_.z)
# chain: 520 pitch round both sprockets, sagging a little below
c1,c2=np.array([.0880,-.1850]),np.array([RC_.x,RC_.z]); r1=15.875/1030/(2*math.sin(pi/15)); dv=c2-c1; Lc=np.hypot(*dv); th=math.atan2(dv[1],dv[0]); be=math.acos((r1-rS)/Lc); pt=lambda c,r,a:(c[0]+r*math.cos(a),c[1]+r*math.sin(a)); path=[pt(c1,r1,a) for a in np.linspace(th+be,th+2*pi-be,24)]; A,B_=pt(c1,r1,th-be),pt(c2,rS,th-be); path+=[(A[0]+(B_[0]-A[0])*u,A[1]+(B_[1]-A[1])*u-.012*4*u*(1-u)) for u in np.linspace(0,1,40)[1:-1]]; path+=[pt(c2,rS,a) for a in np.linspace(th-be,th+be,50)]
P=np.array(path+[path[0]]); s=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]; n=int(round(s[-1]/(15.875/1030)/2)*2); Q=np.stack([np.interp(np.linspace(0,s[-1],n,endpoint=False),s,P[:,c]) for c in(0,1)],1); ch=[]; ow=[]
def link(p,q,y,t,k,m):
    d=(q-p)/np.linalg.norm(q-p); nn=np.array([-d[1],d[0]]); L_=np.linalg.norm(q-p); o=[]
    for u in np.linspace(-pi/2,pi/2,7): o.append(q+k*(d*math.cos(u)+nn*math.sin(u)))
    o.append((p+q)/2+nn*k*.80)
    for u in np.linspace(pi/2,3*pi/2,7): o.append(p+k*(d*math.cos(u)+nn*math.sin(u)))
    o.append((p+q)/2-nn*k*.80); V=[(a[0],y-t/2,a[1]) for a in o]+[(a[0],y+t/2,a[1]) for a in o]; m_=len(o); return V,[tuple(range(m_)),tuple(range(m_,2*m_))[::-1]]+[(i,m_+i,m_+(i+1)%m_,(i+1)%m_) for i in range(m_)]
V=[];F=[]
def add(v,f): b=len(V); V.extend(v); F.extend([tuple(i+b for i in g) for g in f])
for i in range(n):
    p,q=Q[i],Q[(i+1)%n]; off=.0072 if i%2 else .0050
    for sd in(1,-1): add(*link(p,q,CY+sd*off,.0018,.0066,CHN))
    cyl=lambda r,y0,y1,m:([(p[0]+r*math.cos(2*pi*j/m),y0,p[1]+r*math.sin(2*pi*j/m)) for j in range(m)]+[(p[0]+r*math.cos(2*pi*j/m),y1,p[1]+r*math.sin(2*pi*j/m)) for j in range(m)],[tuple(range(m)),tuple(range(m,2*m))[::-1]]+[(j,m+j,m+(j+1)%m,(j+1)%m) for j in range(m)]); add(*cyl(.0049,CY-.0044,CY+.0044,10)); add(*cyl(.0026,CY-.0090,CY+.0090,8))
fixn(obj("chain",V,F,CHN,30))

tint(WHL,SCH[LIV][3])

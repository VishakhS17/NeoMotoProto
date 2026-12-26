# ---------- bolt-on options: bar-end mirrors, flyscreen, crash guard, sump guard. Each is its own node, hidden until chosen.
f01=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))      # smooth step from a to b
PWD=mat("guard_tube",(17,17,18),0,.34); SMOKE=mat("screen_smoke",(24,24,27),0,.05,alpha=.50); SLOT=mat("slot_dark",(6,6,7),0,.8)
# bar-end mirrors: a clamp on the bar end, a flat arm, a ball joint and a slim round mirror
mb=[]
for s in(1,-1):
    C=V3(-.3825,s*.1384,.4430); d=(V3(-.2790,s*.3600,.3715)-C).normalized(); up_=(V3(0,0,1)-d*d.z).normalized(); fw=d.cross(up_); fw=fw if fw.x<0 else -fw; on=lambda k:C+d*k; E=on(.2352)
    mb.append(tube("clamp",[on(t) for t in(.2302,.2308,.2392,.2398)],[.0162,.0176,.0176,.0162],CASTB,44)); q=E+fw*.0175; mb.append(rod(q-up_*.0085,q+up_*.0085,.0052,CASTB,20)); mb.append(rod(q+up_*.0080,q+up_*.0112,.0040,BOLT,6))
    hd=E+V3(-.004,s*.017,.1000); nm=Vector((.93,-s*.34,.07)).normalized(); j=hd-nm*.0250
    arm=spl([E+up_*.0130,E+V3(-.007,s*.004,.034),E+V3(-.021,s*.010,.062),j-V3(0,0,.012),j+V3(.001,0,.004)],8); n=len(arm); mb.append(swp(arm,[(.0098-.0034*math.sin(pi*i/(n-1)*.62),.0030) for i in range(n)],d,CASTB,28,3.4))
    for a,b in((.24,.44),(.52,.70)):      # two milled slots, cut through to the back
        P=arm[int(a*n):int(b*n)]; mb.append(swp(P,[(.0024*math.sin(pi*min(1,.12+.76*i/(len(P)-1)))**.5,.0032) for i in range(len(P))],d,SLOT,12,2.4))
    mb.append(tube("ball",[j-nm*.0050,j-nm*.0045,j+nm*.0040,j+nm*.0055],[.0072,.0082,.0082,.0060],CASTB,28)); mb.append(tube("stud",[j+nm*.004,j+nm*.017],.0040,STEEL,20)); mb.append(rod(j-nm*.0052,j-nm*.0066,.0044,BOLT,6))
    mb.append(turned([(0,-.0125),(.0110,-.0125),(.0125,-.0112),(.0130,-.0092),(.0330,-.0088),(.0415,-.0076),(.0450,-.0050),(.0458,-.0020),(.0458,.0010),(.0450,.0024),(.0438,.0026),(.0430,.0018)],hd,nm,CASTB,96)); mb.append(turned([(.0432,.0017),(.025,.0021),(0,.0023)],hd,nm,MIR,96))
    p0=C+d*.0410-fw*0+up_*.0200; mb.append(tube("plug",[p0,p0+up_*.0030,p0+up_*.0042],[.0070,.0070,.0055],RUB,24))      # blanking plug where the stock stem screwed in
join("mirrors_bar_end",mb)
# flyscreen: a smoked sheet behind a brushed steel plate that arches over the lamp, on two black brackets from the lamp bolts
SMOKE.node_tree.nodes["Principled BSDF"].inputs["Alpha"].default_value=.42; FST=texmat("fly_steel","brushed.png",.30,1); FNM=texmat("decal_fly","fly-name.png",.45,.6,alpha=True,ext='EXTEND'); LZ=.303
fxc=lambda z:-.6012+.25*(z-.400)+.6*max(0,z-.433)**2; sx=lambda y,z,o=0:fxc(z)+.0170*(abs(y)/.106)**2+o
def even2(P,n): P=np.array(P,float); l=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]; e=np.linspace(0,l[-1],n); return np.stack([np.interp(e,l,P[:,c]) for c in(0,1)],1)
sm2=lambda L,k=8:np.array([list(p) for p in spl([V3(0,y,z) for y,z in L],k)])[:,1:]
def bentsheet(I,O,off,th,m,nm,n=64,mS=14,uv=None):      # fills the space between an inner and an outer edge (half outlines, centre first), mirrored
    I,O=even2(I,n),even2(O,n); I=np.r_[I[:0:-1]*[-1,1],I]; O=np.r_[O[:0:-1]*[-1,1],O]; n=len(I); g=np.stack([I*(1-t_)+O*t_ for t_ in np.linspace(0,1,mS)]); P=np.stack([np.vectorize(sx)(g[...,0],g[...,1],off),g[...,0],g[...,1]],-1)
    Nn=np.cross(np.gradient(P,axis=0),np.gradient(P,axis=1)); Nn/=np.maximum(np.linalg.norm(Nn,axis=2),1e-9)[...,None]; Nn*=np.where(Nn[...,:1]>0,-1,1); V=np.r_[(P+Nn*th/2).reshape(-1,3),(P-Nn*th/2).reshape(-1,3)]; k=mS*n; F=[]
    for i in range(mS-1):
        for j in range(n-1): q=(i*n+j,(i+1)*n+j,(i+1)*n+j+1,i*n+j+1); F+=[q,tuple(a+k for a in q[::-1])]
    for j in range(n-1):
        for i in(0,mS-1): F.append((i*n+j,i*n+j+1,k+i*n+j+1,k+i*n+j))
    o=fixn(obj(nm,V,F,m,sharp=50))
    if uv:
        U=o.data.uv_layers.new(name="UVMap")
        for l in o.data.loops: v=o.data.vertices[l.vertex_index].co; U.data[l.index].uv=(v.y/uv+.5,v.z/uv)
    return o
arch=[(.0995*math.sin(a),LZ+.0995*math.cos(a)) for a in np.linspace(0,math.radians(48.5),40)]
tip=sm2([arch[-1],(.0800,.3650),(.0865,.3645),(.0930,.3690)]); outer=np.r_[[(y,.4335) for y in np.linspace(0,.0990,30)],sm2([(.0990,.4335),(.1030,.4322),(.1048,.4285),(.1068,.4150),(.1062,.3980),(.1015,.3810),(.0930,.3690)])[1:]]
fs=[bentsheet(np.r_[arch,tip[1:]],outer,0,.0022,FST,"plate",72,12,.09)]
fs.append(bentsheet([(y,.4080) for y in np.linspace(0,.0960,20)],np.r_[sm2([(0,.5340),(.030,.5334),(.0570,.5292),(.0775,.5180),(.0905,.4990),(.0975,.4750),(.1012,.4480),(.1020,.4280),(.1005,.4150)]),[(.0960,.4080)]],.0032,.0026,SMOKE,"sheet",64,14))
def fnor(y,z): e=.002; ty=V3(sx(y+e,z)-sx(y-e,z),2*e,0); tz=V3(sx(y,z+e)-sx(y,z-e),0,2*e); m=ty.cross(tz).normalized(); return m if m.x<0 else -m
NW=.0640; NH=NW/6.3210; G=[]
for b in np.linspace(-1,1,5):
    for a in np.linspace(-1,1,25): y,z=a*NW/2,.4175+b*NH/2; m=fnor(y,z); G.append(V3(sx(y,z),y,z)+m*.0015)
o=obj("name",G,[(i*25+j,i*25+j+1,i*25+26+j,i*25+25+j) for i in range(4) for j in range(24)],FNM,sharp=180); U=o.data.uv_layers.new(name="UVMap")
if o.data.polygons[40].normal.x>0: o.data.flip_normals()
for l in o.data.loops: i_,j_=divmod(l.vertex_index,25); U.data[l.index].uv=(1-j_/24,i_/4)
fs.append(o)
BY=.1058; bk=cr([(-.5760,.4235),(-.5590,.4205),(-.5430,.4150),(-.5310,.4085),(-.5180,.3930),(-.5070,.3745),(-.5025,.3520),(-.5080,.3270),(-.5230,.3110),(-.5380,.3000),(-.5480,.2915),(-.5590,.2935),(-.5625,.3030),(-.5560,.3130),(-.5440,.3230),(-.5355,.3370),(-.5325,.3530),(-.5350,.3690),(-.5430,.3800),(-.5530,.3830),(-.5780,.3830),(-.5815,.4020)],5)
for s in(1,-1):
    for y,z in((.0945,.4185),(.0968,.3915)):
        m=fnor(y,z); m=V3(m.x,m.y*s,m.z); c=V3(sx(y,z),s*y,z)+m*.0011; fs.append(tube("wsh",[c-m*.0004,c+m*.0008,c+m*.0011],[.0064,.0064,.0058],STEEL,28)); fs.append(turned([(.0050,0),(.0050,.0008),(.0045,.0022),(.0033,.0031),(.0022,.0034),(.0022,.0014),(0,.0014)],c+m*.0010,m,STEEL,28)); fs.append(rod(c+m*.0022,c+m*.0024,.0020,BLK,6)); fs.append(tube("post",[c-m*.0015,c-m*.0060,V3(c.x+.0070,s*(BY-.150*(z-.3150)),z)],.0042,CASTB,14))
    pl=plate("bk",[bk]+[[(hx+r_*math.cos(q),hz+r_*math.sin(q)) for q in np.linspace(0,2*pi,n_,endpoint=False)[::-1]+ph] for hx,hz,r_,n_,ph in((-.5330,.3960,.0062,3,.5),(-.5215,.3745,.0056,4,.4),(-.5185,.3500,.0056,6,0),(-.5280,.3260,.0046,20,0))],.0030,CASTB,.0007); [setattr(v_.co,'y',v_.co.y+BY-.150*max(0,v_.co.z-.3150)) for v_ in pl.data.vertices]; fs.append(pl) if s>0 else (pl.data.transform(Matrix.Scale(-1,4,(0,1,0))),fs.append(fixn(pl)))
    b=V3(-.5505,s*(BY+.0015),.3015); w=V3(0,s,0); fs.append(tube("bw",[b,b+w*.0016],.0100,STEEL,28)); fs.append(rod(b+w*.0014,b+w*.0072,.0066,BOLT,6))
join("flyscreen",fs)
rim_=min((bpy.data.objects["headlight_led"].matrix_world@v.co).x for v in bpy.data.objects["headlight_led"].data.vertices if math.hypot(v.co.y,v.co.z)>.0850); print("INFO flyscreen flush: rim front",round(rim_,4),"plate front",round(fxc(LZ+.0995)-.0011,4))
dg_=bpy.context.evaluated_depsgraph_get()
from mathutils.bvhtree import BVHTree as BVf; fb_=BVf.FromObject(bpy.data.objects["flyscreen"],dg_)
for n_ in("clocks","headlight_led","controls","yoke"): o_=bpy.data.objects[n_]; print("INFO flyscreen air",n_,min((round(fb_.find_nearest(o_.matrix_world@v.co)[3],4),tuple(round(q,3) for q in o_.matrix_world@v.co)) for v in list(o_.data.vertices)[::2]))
# crash guard: one bent tube a side. It leaves the frame bracket behind the header, sweeps back over the engine cover to an elbow and
# returns to the lower engine mount. The page recolours guard_crash for the black, silver and chrome finishes.
CRT=mat("guard_crash",(17,17,18),0,.30); cg=[]; rG=.0121
def bent(P,rad,n=12):      # straight runs joined by true round bends, like a tube bender makes
    P=[Vector(p) for p in P]; out=[P[0]]
    for a,b,c,r in zip(P,P[1:],P[2:],rad):
        u=(a-b).normalized(); w=(c-b).normalized(); th=u.angle(w); t=r/math.tan(th/2); o=b+(u+w).normalized()*(r/math.sin(th/2)); p0=b+u*t-o; p1=b+w*t-o; an=p0.angle(p1)
        out+=[o+(p0*math.sin((1-k)*an)+p1*math.sin(k*an))/math.sin(an) for k in np.linspace(0,1,n)]
    return out+[P[-1]]
from mathutils.bvhtree import BVHTree as BV3; dg_=bpy.context.evaluated_depsgraph_get(); near_={s_:[BV3.FromObject(bpy.data.objects[n_],dg_) for n_ in("cover_"+T_,"cylinder","header_"+T_,"engine")] for s_,T_ in((1,"right"),(-1,"left"))}
air=lambda s,P,k:min(b_.find_nearest(p)[3] for p in P for b_ in near_[s][k])-rG
def guard_path(s,e):      # e: how far out the elbow sits
    m=lambda P:[V3(x,s*y,z) for x,y,z in P]; return bent(m([(-.2060,.0700,-.0860),(-.2000,e-.0420,-.0790),(-.1020,e+.0040,-.1800),(-.1570,e-.0300,-.2830),(-.1600,.1060,-.2830)]),(.076,.055,.062),18)
for s in(1,-1):
    m_=lambda P:[V3(x,s*y,z) for x,y,z in P]
    e_=next(e for e in np.arange(.2000,.2900,.0010) if air(s,guard_path(s,e),slice(0,1))>=.0110 and air(s,guard_path(s,e)[6:-12],slice(1,3))>=.0040); pth=guard_path(s,e_); cg.append(tube("loop",pth,rG,CRT,32)); print("INFO guard side",s,"elbow",round(float(e_),3),"air to cover",round(air(s,pth,slice(0,1)),4),"cylinder",round(air(s,pth,slice(1,2)),4),"header",round(air(s,pth,slice(2,3)),4))
    for y,(x0,z0),(x1,z1) in((.0700,(-.2060,-.0860),(-.2090,-.1300)),(.1060,(-.1600,-.2830),(-.1500,-.3180))):      # flat tabs with a bolt hole
        a=math.atan2(z1-z0,x1-x0); L=[(x0+.0162*math.cos(a+pi/2+q),z0+.0162*math.sin(a+pi/2+q)) for q in np.linspace(0,pi,18)]+[(x1+.0128*math.cos(a-pi/2+q),z1+.0128*math.sin(a-pi/2+q)) for q in np.linspace(0,pi,18)]
        cg.append(mv(plate("tab",[L],.0052,CRT,.0009),s*(y-.0020))); d_=(pth[1]-pth[0]).normalized() if y<.1 else (pth[-2]-pth[-1]).normalized(); c=pth[0] if y<.1 else pth[-1]
        cg.append(tube("weld",[c-d_*.0004,c+d_*.0012,c+d_*.0034,c+d_*.0046],[rG+.0030,rG+.0027,rG+.0010,rG],CRT,32))
        b=V3(x1,s*(y+.0006),z1); o_=V3(0,s,0); cg.append(tube("washer",[b,b+o_*.0020],.0098,STEEL,32)); cg.append(tube("head",[b+o_*.0018,b+o_*.0070,b+o_*.0080],[.0066,.0066,.0056],BOLT,28)); cg.append(rod(b+o_*.0079,b+o_*.0082,.0034,BLK,6)); cg.append(rod(b,V3(x1,s*(y-.0120),z1),.0060,BOLT,14))
join("crash_guard",cg)
# sump guard: one sheet with a wide bend, soft corners and two button bolts sunk in round dimples. The page recolours guard_sump, and
# shows sump_black_detail (drain holes and engraved emblem) only with the black finish.
SMP=mat("guard_sump",(206,205,201),1,.40); HOLE=mat("sump_hole",(2,2,2),0,.9); SLG=texmat("decal_sump","sump-logo.png",.5,0,alpha=True,ext='EXTEND')
pf=np.array([[p.x,p.z] for p in bent([V3(-.2950,0,-.2220),V3(-.2360,0,-.3835),V3(-.0150,0,-.3820)],[.072],40)]); l=np.r_[0,np.cumsum(np.hypot(*np.diff(pf,axis=0).T))]; Ls=l[-1]
e=np.r_[.024*(1-np.cos(np.linspace(0,pi/2,9)))[:-1],np.linspace(.024,.100,33)[:-1],np.linspace(.100,.270,26)[:-1],np.linspace(.270,Ls-.020,7)[:-1],Ls-.020*(1-np.sin(np.linspace(0,pi/2,7)))]
fine=np.linspace(0,Ls,800); g_=np.exp(-.5*(np.arange(-60,61)/22)**2); g_/=g_.sum(); sm=lambda y:np.convolve(np.pad(y,60,mode="edge"),g_,"valid")
P2=lambda s:np.stack([np.interp(s,l,pf[:,c]) for c in(0,1)],-1); D2=lambda s:(P2(np.minimum(s+.002,Ls))-P2(np.maximum(s-.002,0))); hwf=sm(np.interp(fine,[0,.050,.110,.170,.240,Ls],[.080,.093,.110,.122,.124,.114]))
def cor(t,r): return r-np.sqrt(np.maximum(0,r*r-np.maximum(0,r-t)**2))
hwid=lambda s:np.interp(s,fine,hwf)-cor(s,.024)-cor(Ls-s,.020); SB_,YB=.064,.0350
def inward(s): d=D2(s); d=d/np.linalg.norm(d,axis=-1,keepdims=True); n=np.stack([-d[...,1],d[...,0]],-1); return n*np.where(n[...,:1]*.6+n[...,1:]>0,1,-1)
def lift(s,y):      # how far the sheet sits in from its flat profile
    hh=np.interp(s,fine,hwf); fr=1-f01(.12,.24,s); o=(.004+.010*fr)*np.clip(np.abs(y)/hh,0,1)**4+.0030*(1-fr)*(1-f01(.046,.058,np.abs(y)))
    for q in(1,-1): r=np.hypot(s-SB_,y-q*YB); o=o+.0066*(1-f01(.0118,.0225,r))
    return o
def onS(s,y,off=0.): s=np.asarray(s,float); y=np.asarray(y,float); p=P2(s)+inward(s)*(lift(s,y)+off)[...,None]; return np.stack([p[...,0],y,p[...,1]],-1)
ty=np.r_[np.linspace(0,.13,3)[:-1],np.linspace(.13,.62,22)[:-1],1-(1-.62)*(1-np.sin(np.linspace(0,pi/2,9)))]; ty=np.r_[-ty[:0:-1],ty]; nY=len(ty); S2,Y2=np.meshgrid(e,ty,indexing="ij"); Y2=hwid(e)[:,None]*ty[None]; m_=len(e); k=m_*nY
V=np.r_[onS(S2,Y2,-.0016).reshape(-1,3),onS(S2,Y2,.0016).reshape(-1,3)]; F=[]
for i in range(m_-1):
    for j in range(nY-1): q=(i*nY+j,(i+1)*nY+j,(i+1)*nY+j+1,i*nY+j+1); F+=[q,tuple(a+k for a in q[::-1])]
    for j in(0,nY-1): F.append((i*nY+j,(i+1)*nY+j,k+(i+1)*nY+j,k+i*nY+j))
for j in range(nY-1):
    for i in(0,m_-1): F.append((i*nY+j,i*nY+j+1,k+i*nY+j+1,k+i*nY+j))
sg=[fixn(obj("sheet",V,F,SMP,sharp=50))]
for q in(1,-1):
    c=Vector(onS(SB_,q*YB,-.0016)); nb=inward(np.array(SB_)); nb=V3(nb[0],0,nb[1])      # washer, domed head, socket
    sg.append(tube("w",[c+nb*.0004,c-nb*.0012,c-nb*.0015],[.0122,.0122,.0115],STEEL,36)); sg.append(turned([(.0098,0),(.0098,.0012),(.0091,.0032),(.0071,.0049),(.0049,.0056),(.0042,.0056),(.0042,.0024),(0,.0024)],c-nb*.0014,-nb,STEEL,36)); sg.append(rod(c-nb*.0040,c-nb*.0042,.0040,BLK,6))
    m0=c+nb*.0020; m1=V3(-.252,q*YB,c.z+.004); m2=V3(-.236,q*YB*1.1,c.z+.016); sg.append(tube("arm",[m0,m0.lerp(m1,.5),m1,m2],.0062,CASTB,18)); sg.append(tube("bush",[c+nb*.0030,c+nb*.0036,c+nb*.0120,c+nb*.0126],[.0120,.0132,.0132,.0120],RUB,28))
    b=Vector(onS(Ls-.052,q*.072,.0016)); sg.append(tube("rw",[b,b+V3(0,0,.0020),b+V3(0,0,.0060),b+V3(0,0,.0064)],[.0150,.0150,.0130,.0110],RUB,28)); sg.append(rod(b+V3(0,0,.0062),b+V3(0,0,.0130),.0078,BOLT,6)); sg.append(rod(b+V3(0,0,.0128),b+V3(0,0,.0190),.0036,STEEL,14)); sg.append(rb(b+V3(.014,q*.004,.0065),(.034,.022,.0024),.0008,CASTB)); sg.append(rb(b+V3(.030,q*.004,.0180),(.0024,.022,.026),.0008,CASTB))
join("sump_guard",sg)
for n_ in("header_left","header_right","engine","front_frame","body","wheel_front","swingarm","controls_foot"):
    b_=BV3.FromObject(bpy.data.objects[n_],dg_); w_=bpy.data.objects[n_].matrix_world; wi=w_.inverted(); print("INFO sump clears",n_,min((round(b_.find_nearest(wi@Vector(p))[3],4),tuple(round(float(c),3) for c in p)) for p in V[k::3]))
sd=[]
for r_,(s0,n0,w0) in enumerate(((.0970,4,.0225),(.1110,4,.0225),(.1250,4,.0225))):      # three rows of drain holes under the bolts
    for a in range(n0):
        y=(a-(n0-1)/2)*w0+(.0056 if r_==1 else -.0056 if r_==2 else 0); an=np.linspace(0,2*pi,24,endpoint=False); ring=lambda r,o:[Vector(p) for p in onS(s0+r*np.cos(an),y+r*np.sin(an),o)]
        A,B_=ring(.0055,-.00175),ring(.0049,-.00185); C_=ring(.0001,-.00185); sd.append(obj("hole",A+B_+C_,[(i,(i+1)%24,24+(i+1)%24,24+i) for i in range(24)]+[(24+i,24+(i+1)%24,48+(i+1)%24,48+i) for i in range(24)],HOLE,False))
        if sd[-1].data.polygons[30].normal.x>0: sd[-1].data.flip_normals()
gs_=np.linspace(.0150,.0410,14); gy_=np.linspace(-.0130,.0130,14); SS,YY=np.meshgrid(gs_,gy_,indexing="ij"); o=obj("emb",onS(SS,YY,-.0018).reshape(-1,3),[(i*14+j,(i+1)*14+j,(i+1)*14+j+1,i*14+j+1) for i in range(13) for j in range(13)],SLG,sharp=180); U=o.data.uv_layers.new(name="UVMap")
if o.data.polygons[0].normal.x>0: o.data.flip_normals()
for lp_ in o.data.loops: i,j=divmod(lp_.vertex_index,14); U.data[lp_.index].uv=(1-j/13,1-i/13)
join("sump_black_detail",sd); o.name="sump_black_logo"
NEW_=("mirrors_bar_end","flyscreen","crash_guard","sump_guard")
if not DRAFT:
    for n_ in NEW_+("sump_black_detail","sump_black_logo"): bpy.data.objects[n_].hide_render=True
    for n_ in NEW_:
        o=bpy.data.objects[n_]; o.hide_render=False; bpy.data.objects["mirrors_stock"].hide_render=n_=="mirrors_bar_end"
        sc.cycles.samples=400 if n_=="sump_guard" else 64; a_=o.data.color_attributes.new("AO",'BYTE_COLOR','CORNER'); o.data.color_attributes.active_color=a_; o.data.color_attributes.render_color_index=0; sel(o); bpy.ops.object.bake(type='AO',target='VERTEX_COLORS'); q=np.empty(len(a_.data)*4,np.float32); a_.data.foreach_get("color",q); q=q.reshape(-1,4); lo_={"crash_guard":.62,"sump_guard":.60}.get(n_,.35); q[:,:3]=lo_+(1-lo_)*np.clip(q[:,:3],0,1); q[:,3]=1
        mi_=np.empty(len(o.data.polygons),np.int32); o.data.polygons.foreach_get('material_index',mi_); lt_=np.empty(len(o.data.polygons),np.int32); o.data.polygons.foreach_get('loop_total',lt_); q[np.repeat(np.isin(mi_,[i for i,m in enumerate(o.data.materials) if m.name.startswith(("mirror","screen"))]),lt_),:3]=1; a_.data.foreach_set("color",q.ravel()); o.hide_render=True
    bpy.data.objects["mirrors_stock"].hide_render=False

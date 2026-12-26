# ---------- bolt-on options: bar-end mirrors, flyscreen, crash guard, sump guard. Each is its own node, hidden until chosen.
PWD=mat("guard_tube",(17,17,18),0,.34); SMOKE=mat("screen_smoke",(24,24,27),0,.05,alpha=.50); SUMP=mat("sump_alu",(214,215,218),1,.36); SLOT=mat("slot_dark",(6,6,7),0,.8)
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
# flyscreen: one smoked sheet, cut round the lamp and wrapped back at the sides
sx=lambda y,z:-.6120+.4100*(z-.4050)+.0100*(abs(y)/.06)**2.5
R0_=.1015; a0,a1=pi/2,math.radians(20); inn=[(R0_*math.cos(a),.303+R0_*math.sin(a)) for a in np.linspace(a0,a1,40)]; tip=[(.1000,.3300),(.1050,.3255)]
I=np.array([list(p) for p in spl([V3(0,y,z) for y,z in inn[::3]+tip],6)])[:,1:]; O=np.array([list(p) for p in spl([V3(0,y,z) for y,z in((0,.5230),(.024,.5205),(.046,.5120),(.0660,.4960),(.0830,.4710),(.0965,.4380),(.1070,.4040),(.1150,.3700),(.1185,.3440),(.1165,.3300),(.1105,.3248),(.1050,.3255))],8)])[:,1:]
def even(P,n): l=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]; e=np.linspace(0,l[-1],n); return np.stack([np.interp(e,l,P[:,c]) for c in(0,1)],1)
I,O=even(I,56),even(O,56); I=np.r_[I[:0:-1]*[-1,1],I]; O=np.r_[O[:0:-1]*[-1,1],O]; mS=16; n=len(I); V=[]
g=np.stack([I*(1-t)+O*t for t in np.linspace(0,1,mS)]); P=np.stack([sx(g[...,0],g[...,1]),g[...,0],g[...,1]],-1); Nn=np.cross(np.gradient(P,axis=0),np.gradient(P,axis=1)); Nn/=np.maximum(np.linalg.norm(Nn,axis=2),1e-9)[...,None]; Nn*=np.where(Nn[...,:1]>0,-1,1)      # forwards
V=np.r_[(P+Nn*.0012).reshape(-1,3),(P-Nn*.0012).reshape(-1,3)]; k=mS*n; F=[]
for i in range(mS-1):
    for j in range(n-1): q=(i*n+j,(i+1)*n+j,(i+1)*n+j+1,i*n+j+1); F+=[q,tuple(a+k for a in q[::-1])]
for j in range(n-1):
    for i in(0,mS-1): F.append((i*n+j,i*n+j+1,k+i*n+j+1,k+i*n+j))
fs=[fixn(obj("sheet",V,F,SMOKE,sharp=50))]
for s in(1,-1):
    for y,z in((.1085,.3820),(.1090,.3480)):
        c=V3(sx(y,z),s*y,z); e=.002; ty=V3(sx(y+e,z)-sx(y-e,z),s*2*e,0); tz=V3(sx(y,z+e)-sx(y,z-e),0,2*e); nn=ty.cross(tz).normalized(); nn=nn if nn.y*s>0 else -nn
        fs.append(tube("w",[c+nn*.0010,c+nn*.0024,c+nn*.0028],[.0078,.0078,.0066],RUB,28)); fs.append(tube("b",[c+nn*.0026,c+nn*.0048,c+nn*.0060],[.0058,.0054,.0034],STEEL,28)); fs.append(rod(c+nn*.0061,c+nn*.0062,.0026,BLK,6)); fs.append(rod(c-nn*.0010,V3(c.x+.010,s*.1040,c.z-.002),.0042,BLK,14))
    pl=plate("bk",[cr([(-.590,.330),(-.592,.386),(-.578,.396),(-.548,.388),(-.516,.362),(-.494,.334),(-.490,.312),(-.506,.304),(-.532,.310),(-.560,.322)],5)]+[circ(r,20,x,z)[::-1] for r,x,z in((.0070,-.553,.364),(.0060,-.531,.347),(.0050,-.513,.329))],.0040,CASTB,.0008); fs.append(mv(pl,s*.1030)); fs.append(rod(V3(-.500,s*.1000,.3160),V3(-.500,s*.1110,.3160),.0062,BOLT,6))
join("flyscreen",fs)
# crash guard: one bent tube a side. It leaves the frame bracket behind the header, sweeps back over the engine cover to an elbow and
# returns to the lower engine mount. The page recolours guard_crash for the black, silver and chrome finishes.
CRT=mat("guard_crash",(17,17,18),0,.30); cg=[]; rG=.0121
def bent(P,rad,n=12):      # straight runs joined by true round bends, like a tube bender makes
    P=[Vector(p) for p in P]; out=[P[0]]
    for a,b,c,r in zip(P,P[1:],P[2:],rad):
        u=(a-b).normalized(); w=(c-b).normalized(); th=u.angle(w); t=r/math.tan(th/2); o=b+(u+w).normalized()*(r/math.sin(th/2)); p0=b+u*t-o; p1=b+w*t-o; an=p0.angle(p1)
        out+=[o+(p0*math.sin((1-k)*an)+p1*math.sin(k*an))/math.sin(an) for k in np.linspace(0,1,n)]
    return out+[P[-1]]
for s in(1,-1):
    m_=lambda P:[V3(x,s*y,z) for x,y,z in P]
    pth=bent(m_([(-.2060,.0700,-.0860),(-.2010,.2300,-.0760),(-.1000,.2740,-.1800),(-.1580,.2560,-.2830),(-.1600,.1060,-.2830)]),(.046,.060,.036),14); cg.append(tube("loop",pth,rG,CRT,32))
    for y,(x0,z0),(x1,z1) in((.0700,(-.2060,-.0860),(-.2090,-.1300)),(.1060,(-.1600,-.2830),(-.1500,-.3180))):      # flat tabs with a bolt hole
        a=math.atan2(z1-z0,x1-x0); L=[(x0+.0162*math.cos(a+pi/2+q),z0+.0162*math.sin(a+pi/2+q)) for q in np.linspace(0,pi,18)]+[(x1+.0128*math.cos(a-pi/2+q),z1+.0128*math.sin(a-pi/2+q)) for q in np.linspace(0,pi,18)]
        cg.append(mv(plate("tab",[L],.0052,CRT,.0009),s*(y-.0020))); d_=(pth[1]-pth[0]).normalized() if y<.1 else (pth[-2]-pth[-1]).normalized(); c=pth[0] if y<.1 else pth[-1]
        cg.append(tube("weld",[c-d_*.0004,c+d_*.0012,c+d_*.0034,c+d_*.0046],[rG+.0030,rG+.0027,rG+.0010,rG],CRT,32))
        b=V3(x1,s*(y+.0006),z1); o_=V3(0,s,0); cg.append(tube("washer",[b,b+o_*.0020],.0098,STEEL,32)); cg.append(tube("head",[b+o_*.0018,b+o_*.0070,b+o_*.0080],[.0066,.0066,.0056],BOLT,28)); cg.append(rod(b+o_*.0079,b+o_*.0082,.0034,BLK,6)); cg.append(rod(b,V3(x1,s*(y-.0120),z1),.0060,BOLT,14))
join("crash_guard",cg)
from mathutils.bvhtree import BVHTree as BV3; dg_=bpy.context.evaluated_depsgraph_get()
for n_ in("header_left","header_right","cover_left","cover_right","cylinder","controls_foot"):      # how much air the tube has round it
    b_=BV3.FromObject(bpy.data.objects[n_],dg_); print("INFO guard clears",n_,round(min(b_.find_nearest(V3(p.x,q*abs(p.y),p.z))[3] for p in pth for q in(1,-1))-rG,4))
# sump guard: a bent aluminium plate, turned up in front of the engine and flat below it
pr=np.array([list(p) for p in spl([V3(x,0,z) for x,z in((-.3270,-.1960),(-.3230,-.2320),(-.3080,-.2860),(-.2820,-.3390),(-.2470,-.3740),(-.2050,-.3880),(-.1400,-.3890),(-.0400,-.3830))],8)])[:,[0,2]]; l=np.r_[0,np.cumsum(np.hypot(*np.diff(pr,axis=0).T))]; e=np.r_[np.linspace(0,.016,10)[:-1],np.linspace(.016,l[-1]-.016,46),l[-1]-np.linspace(.016,0,10)[1:]]; pr=np.stack([np.interp(e,l,pr[:,c]) for c in(0,1)],1)
T_=np.gradient(pr,axis=0); T_/=np.linalg.norm(T_,axis=1)[:,None]; NB=np.stack([-T_[:,1],T_[:,0]],1); NB*=np.where(NB[:,:1]*.6+NB[:,1:]>0,1,-1)      # towards the engine
rr=.016; hw=np.interp(e,[0,.06,.14,.20,l[-1]],[.088,.108,.118,.110,.106]); cor=lambda t:rr-np.sqrt(np.maximum(0,rr*rr-np.maximum(0,rr-t)**2)); hw=hw-cor(e)-cor(l[-1]-e); nY=41; tt=np.linspace(-1,1,nY); V=[]; DM=[(.042,.052),(.042,-.052),(.118,.070),(.118,-.070),(.300,.062),(.300,-.062)]
def sk_(off):
    R=[]
    for i in range(len(e)):
        y=hw[i]*tt; ba=.020*np.clip((np.abs(y)-.074)/.044,0,1)**1.6+sum(.0052*np.exp(-((e[i]-a)**2+(y-b)**2)/(2*.0088**2)) for a,b in DM); o=ba+off; R+=[(pr[i,0]+NB[i,0]*q,yy,pr[i,1]+NB[i,1]*q) for yy,q in zip(y,o)]
    return R
V=sk_(-.0016)+sk_(.0016); k=len(e)*nY; F=[]
for i in range(len(e)-1):
    for j in range(nY-1): q=(i*nY+j,(i+1)*nY+j,(i+1)*nY+j+1,i*nY+j+1); F+=[q,tuple(a+k for a in q[::-1])]
    for j in(0,nY-1): F.append((i*nY+j,(i+1)*nY+j,k+(i+1)*nY+j,k+i*nY+j))
for j in range(nY-1):
    for i in(0,len(e)-1): F.append((i*nY+j,i*nY+j+1,k+i*nY+j+1,k+i*nY+j))
sg=[fixn(obj("sheet",V,F,SUMP,sharp=50))]
for a,b in DM:
    i=int(np.argmin(abs(e-a))); nb=V3(NB[i,0],0,NB[i,1]); c=V3(pr[i,0],b,pr[i,1])+nb*.0018; sg.append(tube("sb",[c+nb*.001,c-nb*.0022,c-nb*.0034],[.0068,.0068,.0056],STEEL,28)); sg.append(rod(c-nb*.0033,c-nb*.0036,.0032,BLK,6))
    if a<.2: t=V3(-.235,b*.8,c.z+.012); sg.append(rod(c+nb*.001,t,.0052,PWD,14))
join("sump_guard",sg)
NEW_=("mirrors_bar_end","flyscreen","crash_guard","sump_guard")
if not DRAFT:
    for n_ in NEW_: bpy.data.objects[n_].hide_render=True
    for n_ in NEW_:
        o=bpy.data.objects[n_]; o.hide_render=False; bpy.data.objects["mirrors_stock"].hide_render=n_=="mirrors_bar_end"
        a_=o.data.color_attributes.new("AO",'BYTE_COLOR','CORNER'); o.data.color_attributes.active_color=a_; o.data.color_attributes.render_color_index=0; sel(o); bpy.ops.object.bake(type='AO',target='VERTEX_COLORS'); q=np.empty(len(a_.data)*4,np.float32); a_.data.foreach_get("color",q); q=q.reshape(-1,4); lo_=.62 if n_=="crash_guard" else .35; q[:,:3]=lo_+(1-lo_)*np.clip(q[:,:3],0,1); q[:,3]=1
        mi_=np.empty(len(o.data.polygons),np.int32); o.data.polygons.foreach_get('material_index',mi_); lt_=np.empty(len(o.data.polygons),np.int32); o.data.polygons.foreach_get('loop_total',lt_); q[np.repeat(np.isin(mi_,[i for i,m in enumerate(o.data.materials) if m.name.startswith(("mirror","screen"))]),lt_),:3]=1; a_.data.foreach_set("color",q.ravel()); o.hide_render=True
    bpy.data.objects["mirrors_stock"].hide_render=False

# tail3.py: seats, orange tray, side panels, tail frame and tail lamp, drawn from corner points read off the side photos (pg.png). exec'd at the end of seat.py
_GN=mat("seat_cover_grip",(21,21,22),0,.62); TRM_=M_["trim"]
def _nt(m,f,st): nt=m.node_tree; im=nt.nodes.new("ShaderNodeTexImage"); im.image=bpy.data.images.load(os.path.abspath("tex/"+f)); im.image.colorspace_settings.name="Non-Color"; nn=nt.nodes.new("ShaderNodeNormalMap"); nn.inputs["Strength"].default_value=st; nt.links.new(im.outputs[0],nn.inputs["Color"]); nt.links.new(nn.outputs[0],next(n for n in nt.nodes if n.type=="BSDF_PRINCIPLED").inputs["Normal"])
_nt(_GN,"grip_n.png",.8)
def suv(o,k,slant=False,L=None):      # surface grain: along the bike, and across it on one slanted direction so the pattern has no seams
    me=o.data; U=me.uv_layers.new(name="UVMap") if not me.uv_layers else me.uv_layers[0]
    if L is not None: L=np.array(L); arc=np.r_[0,np.cumsum(np.linalg.norm(np.diff(L,axis=0),axis=1))]      # measured along the cover, so it does not smear where the seat turns down
    for l in me.loops: c=me.vertices[l.vertex_index].co; U.data[l.index].uv=((arc[l.vertex_index%len(arc)] if L is not None else c.x)/k,((c.z-abs(c.y))*.7071 if slant else c.y)/k)
    return o
def tps(P,lam=2e-5):      # smooth sideways position through measured points
    P=np.array(P,float); n=len(P); ph=lambda r:np.where(r>1e-9,r*r*np.log(np.maximum(r,1e-9)),0); K=ph(np.hypot(P[:,None,0]-P[None,:,0],P[:,None,1]-P[None,:,1]))+lam*np.eye(n); T=np.c_[np.ones(n),P[:,:2]]; A=np.block([[K,T],[T.T,np.zeros((3,3))]]); w=np.linalg.solve(A,np.r_[P[:,2],0,0,0])
    return lambda x,z:float(ph(np.hypot(x-P[:,0],z-P[:,1]))@w[:n]+w[n]+w[n+1]*x+w[n+2]*z)
def _dn(L,h):
    out=[]; L=[np.array(p,float) for p in L]
    for a,b in zip(L,L[1:]+L[:1]): k=max(1,int(np.ceil(np.linalg.norm(b-a)/h))); out+=[a+(b-a)*t/k for t in range(k)]
    return np.array(out)
def _area(L): x,y=L[:,0],L[:,1]; return .5*float(np.sum(x*np.roll(y,-1)-np.roll(x,-1)*y))
def _in(P,L):
    a,b=L,np.roll(L,-1,0); c=np.zeros(len(P),bool)
    for (x0,y0),(x1,y1) in zip(a,b):
        if y0!=y1: k=(y0>P[:,1])!=(y1>P[:,1]); c^=k&(P[:,0]<x0+(P[:,1]-y0)/(y1-y0)*(x1-x0))
    return c
def sheet(name,out,holes,Y,m,lines=(),h=.008,r=.0011,depth=.008,rad=.0030,off=0):      # one clean panel: face, rounded edge, turned-in wall. Both sides
    LL=[]
    for i,L in enumerate([out]+list(holes)):
        L=_dn(rr_(L,rad,5) if rad else L,h*.8); L=L if (_area(L)>0)==(i==0) else L[::-1]; LL.append(L)
    def inset(L,d): t=np.roll(L,-1,0)-np.roll(L,1,0); t/=np.maximum(np.linalg.norm(t,axis=1,keepdims=True),1e-12); return L+np.stack([-t[:,1],t[:,0]],1)*d
    F3=[inset(L,r) for L in LL]; pts=[tuple(p) for L in F3 for p in L]; ed=[]; o=0
    for L in F3: n=len(L); ed+=[(o+i,o+(i+1)%n) for i in range(n)]; o+=n
    nb=len(pts); BP=np.array(pts)
    for C in lines:
        C=[np.array(p,float) for p in C]; ia,ib=[int(np.argmin(np.linalg.norm(BP-q,axis=1))) for q in(C[0],C[-1])]; C[0],C[-1]=BP[ia],BP[ib]; Q=[]
        for a,b in zip(C,C[1:]): k=max(1,int(np.linalg.norm(b-a)/h)); Q+=[a+(b-a)*t/k for t in range(k)]
        ids=[ia]+list(range(len(pts),len(pts)+len(Q)-1))+[ib]; pts+=[tuple(q) for q in Q[1:]]; ed+=list(zip(ids,ids[1:]))
    A=np.array(pts); lo,hi=A.min(0),A.max(0); G=np.array([(x+(j%2)*h/2,z) for j,z in enumerate(np.arange(lo[1],hi[1],h*.866)) for x in np.arange(lo[0],hi[0],h)]); k=_in(G,F3[0])
    for H in F3[1:]: k&=~_in(G,H)
    G=G[k]; S=np.array([(A[a]*(1-t)+A[b]*t) for a,b in ed for t in(0,.5)]); G=G[np.array([np.min(np.linalg.norm(S-g,axis=1)) for g in G])>h*.45]; pts+=[tuple(g) for g in G]
    v,e,f,ov,oe,of=_cdt([_V(p) for p in pts],ed,[],0,1e-7); A=np.array([p[:] for p in v]); cen=np.array([A[list(q)].mean(0) for q in f]); k=_in(cen,F3[0])
    for H in F3[1:]: k&=~_in(cen,H)
    f=[q for q,b in zip(f,k) if b]; idx={}
    for i,q in enumerate(ov):
        for j in q: idx[j]=i
    V=[(x,Y(x,z)+off,z) for x,z in A]; F=[tuple(q) for q in f]; b0=0
    for L in LL:
        n=len(L); prev=[idx[b0+i] for i in range(n)]; b0+=n
        for d,dp in((.29*r,.29*r),(0,r),(0,depth)):
            R=inset(L,d); cur=list(range(len(V),len(V)+n)); V+=[(x,Y(x,z)+off-dp,z) for x,z in R]; F+=[(prev[i],prev[(i+1)%n],cur[(i+1)%n],cur[i]) for i in range(n)]; prev=cur
    used=sorted({i for q in F for i in q}); mp={a:i for i,a in enumerate(used)}; V=[V[i] for i in used]; F=[tuple(mp[i] for i in q) for q in F]
    W,F=_mir(V,F); o_=normals_(mesh_(name,W,F,m)); s_=sum(p.normal.y*(1 if p.center.y>0 else -1)*p.area for p in o_.data.polygons); s_<0 and o_.data.flip_normals(); o_.data.set_sharp_from_angle(angle=math.radians(21)); return o_
def stitch(C,obs,m,off,L=.0036,gap=.0022,r=.00042,up=.00042):      # thread pressed into the cover: every point sits on the surface itself
    bv=_B.FromPolygons(*(lambda P:([v for o in P for v in [w.co.copy() for w in o.data.vertices]],[tuple(i+s for i in p.vertices) for o,s in zip(P,np.cumsum([0]+[len(o.data.vertices) for o in P[:-1]]).tolist()) for p in o.data.polygons]))(obs))
    C=np.array(C); q=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]; at=lambda d:np.array([np.interp(d,q,C[:,k]) for k in range(3)]); V=[];F=[]; d=.004
    while d+L<q[-1]-.004:
        o=len(V); a,b=at(d),at(d+L); t_=(b-a)/np.linalg.norm(b-a)
        for u,w in((0,0),(.22,1),(.78,1),(1,0)):
            p,n,_i,_d=bv.find_nearest(_V(a+(b-a)*u)); n=np.array(n); n=n if n[2]>0 or n[1]*p[1]>0 else -n; s_=np.cross(t_,n); s_/=np.linalg.norm(s_); p,n,_i,_d=bv.find_nearest(_V(np.array(p)+s_*off)); n=np.array(n); n=n if n[2]>0 or n[1]*p[1]>0 else -n; p=np.array(p); V+=[p-s_*r+n*.00002,p+n*(up*w+.00004),p+s_*r+n*.00002]
        F+=[(o+i*3+j,o+i*3+j+1,o+i*3+j+4,o+i*3+j+3) for i in range(3) for j in range(2)]; d+=L+gap
    V,F=_mir(V,F); return normals_(mesh_("stitch",V,F,m))
# ---- rider seat: centre, seam, textured side, lower edge, tuck
A0=[(.0840,0,.2200),(.0930,0,.2500),(.1080,0,.2600),(.138,0,.2560),(.198,0,.2535),(.25,0,.2620),(.337,0,.2765),(.376,0,.2815),(.3880,0,.2800),(.3915,0,.2690)]
A1=[(.0830,.030,.2170),(.0915,.030,.2470),(.1060,.033,.2570),(.138,.037,.2545),(.198,.042,.2525),(.25,.047,.2610),(.337,.056,.2765),(.380,.060,.2820),(.3925,.060,.2800),(.3955,.060,.2680)]
A2=[(.0780,.0480,.2080),(.0850,.0510,.2360),(.0990,.0580,.2450),(.138,.0665,.2425),(.198,.0765,.2410),(.25,.0855,.2480),(.31,.0940,.2605),(.363,.1015,.2705),(.3990,.1070,.2765),(.4110,.1095,.2745),(.4140,.1100,.2640)]
A4=[(.0400,.0850,.1580),(.0480,.0866,.1675),(.090,.0895,.1735),(.138,.0935,.1810),(.2375,.1050,.2025),(.337,.1225,.2270),(.390,.1315,.2410),(.4180,.1330,.2560),(.4270,.1310,.2640),(.4275,.1290,.2570)]
_c2,_c4=crv(A2,90),crv(A4,90); A3=_c2*.48+_c4*.52+np.array([0,.0040,.0010])*np.sin(np.linspace(.15,np.pi-.15,91))[:,None]; A5=_c4+(0,-.010,-.006)
RS=[skin_("seat_top",[A0,A1,A2],S_,90,9),skin_("seat_side",[_c2,A3,_c4,A5],_GN,90,9,crease=(2,))]; suv(RS[0],.075,L=crv(A1,90)); suv(RS[1],.018,True,_c4); RS+=[stitch(_c2[9:-9],RS[:2],THR,.0026),stitch(_c2[9:-9],RS[:2],THR,-.0026)]
# ---- pillion seat: smooth centre, seam, textured flank, crisp widest edge, steep lower side, underside
B0=[(.4030,0,.2905),(.4110,0,.3130),(.426,0,.3370),(.4455,0,.3545),(.4625,0,.3640),(.4955,0,.3715),(.60,0,.3835),(.70,0,.3945),(.734,0,.3985),(.7470,0,.3960),(.7500,0,.3895),(.7470,0,.3790)]
B1=[(.4035,.030,.2905),(.4125,.030,.3125),(.427,.032,.3355),(.4465,.034,.3532),(.4635,.036,.3626),(.4960,.038,.3700),(.60,.037,.3825),(.70,.029,.3938),(.7335,.026,.3978),(.7465,.025,.3953),(.7495,.025,.3890),(.7465,.025,.3785)]
B2=[(.4060,.0560,.2905),(.4155,.0600,.3110),(.4300,.0650,.3305),(.4500,.0700,.3475),(.4700,.0740,.3570),(.4980,.0770,.3640),(.55,.0770,.3705),(.62,.0700,.3785),(.70,.0540,.3890),(.731,.0470,.3930),(.7440,.0440,.3905),(.7470,.0435,.3850),(.7440,.0430,.3760)]
B3=[(.4120,.0840,.2900),(.4330,.1010,.2950),(.4660,.1165,.3060),(.5000,.1250,.3240),(.5350,.1280,.3385),(.5750,.1245,.3495),(.6400,.1080,.3640),(.7000,.0860,.3765),(.7290,.0700,.3830),(.7400,.0590,.3825),(.7415,.0560,.3760)]
B4=[(.4125,.0810,.2880),(.4400,.0975,.2905),(.4690,.1115,.2980),(.509,.1190,.3075),(.55,.1185,.3190),(.575,.1155,.3265),(.64,.1005,.3450),(.707,.0770,.3635),(.7350,.0610,.3700),(.7390,.0540,.3720)]
B5=[(x-.002,y*.90,z-.0015) for x,y,z in B4]; B6=[(x-.004,0,z+.001) for x,y,z in B4]
PS=[skin_("pil_top",[B0,B1,B2],S_,110,9),skin_("pil_side",[B2,B3,B4],_GN,110,9,crease=(1,)),skin_("pil_under",[B4,B5,B6],TRM_,60,3)]; suv(PS[0],.075,L=crv(B1,110)); suv(PS[1],.018,True,crv(B3,110)); suv(PS[2],.06); _b2=crv(B2,110); PS+=[stitch(_b2[8:-12],PS[:2],THR,.0026),stitch(_b2[8:-12],PS[:2],THR,-.0026)]
_pb=_B.FromPolygons([v.co.copy() for o in PS[:2] for v in o.data.vertices],[tuple(i+s for i in p.vertices) for o,s in zip(PS[:2],(0,len(PS[0].data.vertices))) for p in o.data.polygons])      # grab strap, lying on the cover
def _stp(dx,up):
    R=[]
    for y in np.r_[np.linspace(0,.116,22)]:
        x=.5560+dx+.010*(y/.12)**2; h=_pb.ray_cast(_V((x,max(y,.0030),.6)),_V((0,0,-1))); R.append((np.array(h[0])+np.array(h[1] if h[1].z>0 else -h[1])*up)*(1,0 if y==0 else 1,1))
    x=.5760+dx*.9; e=np.array(crv(B3,200)); i=np.argmin(abs(e[:,0]-(.5680+dx))); b=np.array(crv(B4,200)); j=np.argmin(abs(b[:,0]-x)); R+= [e[i]+(0,up,up*.4),e[i]*.45+b[j]*.55+(0,up,0),b[j]+(0,up*.6,-.0010),b[j]+(0,-.012,-.0020)]; return np.array(R)
PS.append(suv(ribbon("strap",[_stp(-.0125,.0002),_stp(-.0118,.0022),_stp(.0118,.0022),_stp(.0125,.0002)],TRM_),.06))
# ---- orange tray under the rider seat: face, fold, turned-in lower edge
Tt=[(.0400,.0860,.1590),(.049,.0880,.1660),(.138,.0950,.1795),(.2375,.1065,.2010),(.337,.1240,.2255),(.392,.1335,.2400),(.4205,.1350,.2565),(.4275,.1325,.2650)]
Tb=[(.0180,.0985,.1310),(.026,.0985,.1340),(.138,.1070,.1520),(.264,.1225,.1825),(.363,.1375,.2075),(.403,.1440,.2175),(.4425,.1480,.2340),(.462,.1470,.2505),(.4735,.1410,.2735)]
_tt,_tb=crv(Tt,80),crv(Tb,80); _tm=_tt*.30+_tb*.70+(0,.0016,.0006); SP_=skin_("seat_strip",[_tt+(0,-.007,.003),_tt,_tm,_tb+(0,-.0005,0),_tb+(0,-.0090,.0010)],ST,80,3,crease=(1,2,3))
_hr,_tp=np.array(_tt[-1]),np.array(_tb[-1]); BD=skin_("seat_band",[[(.3860,0,.2700),(.3900,.058,.2700),(.4060,.1050,.2660),_hr],[(.3960,0,.2795),(.4000,.058,.2795),(.4300,.1010,.2785),(.4540,.1250,.2770),_tp],[(.4060,0,.2885),(.4120,.060,.2890),(.4400,.0920,.2945),(.4600,.1080,.2990),(.4740,.1180,.3020)],[(.4400,0,.2890),(.4500,.060,.2890),(.4700,.0850,.2940),(.4800,.1000,.2980),(.4860,.1100,.3010)]],ST,50,4,crease=(1,2))
# three wedges along the strip's lower fold, slanted in front, pointed behind (left side photo on the model grid)
DCL=mat("decal_strip",(214,34,10),0,.30); _sb=_B.FromPolygons([v.co.copy() for v in SP_.data.vertices],[tuple(p.vertices) for p in SP_.data.polygons]); _zb=lambda x:float(np.interp(x,_tb[:,0],_tb[:,2])); _zt=lambda x:float(np.interp(x,_tt[:,0],_tt[:,2]))
for W_ in([(.1404,.03),(.1540,.40),(.2377,.46),(.2210,.03)],[(.2635,.03),(.2730,.42),(.3480,.46),(.3310,.03)],[(.3646,.03),(.3750,.38),(.4340,.20),(.4240,.03)]):
    n_,m_=48,12; V=[]
    for j in range(m_+1):
        for i in range(n_+1):
            x,t=bil(W_[:1]+W_[3:]+W_[2:3]+W_[1:2],i/n_,j/m_); z=_zb(x)+t*(_zt(x)-_zb(x)); h=_sb.ray_cast(_V((x,.30,z)),_V((0,-1,0))); assert h[0] is not None,(x,z); q=h[1] if h[1].y>0 else -h[1]; V.append(tuple(h[0]+q*.0006))
    F=[(j*(n_+1)+i,j*(n_+1)+i+1,(j+1)*(n_+1)+i+1,(j+1)*(n_+1)+i) for j in range(m_) for i in range(n_)]; V,F=_mir(np.array(V),F); normals_(mesh_("seat_decal",V,F,DCL))
join("strip_decal",[o for o in bpy.data.objects if o.name.startswith("seat_decal")])
ribbon("seat_corner",[crv([_tp,(.4740,.1180,.3020)],8),crv([(.4770,.1385,.2690),(.4900,.1290,.3000)],8)],ST)
_md=_tm[-1]; ribbon("seat_joint",[np.array([_hr,_md,_tp]),np.array([_hr,(_hr*.3+_tp*.7),_tp])+(.0004,-.0004,.0003)],ST); ribbon("seat_joint",[np.array([_hr,_md,_tp]),np.array([_hr,_md,_tp])+(.0010,-.0060,.0002)],ST)
suv(skin_("seat_pan",[_tt+(0,-.006,-.001),_tt*(1,.6,1)+(0,0,-.006),_tt*(1,0,1)+(0,0,-.006)],TRM_,40,3),.06)
# ---- side panel: two flat fields that meet in one crisp line
CR=[(-.0300,.0800),(.100,.0640),(.2000,.0590),(.2800,.0890),(.3200,.1140),(.3485,.1370),(.40,.17)]; zc=lambda x:float(np.interp(x,*zip(*CR)))
_YA=tps([(0,.12,.1200),(0,.10,.1215),(.022,.13,.1100),(.04,.12,.1100),(.04,.10,.1200),(.04,.08,.1280),(.08,.14,.1020),(.08,.12,.1165),(.08,.10,.1270),(.08,.08,.1360),(.08,.06,.1440),(.12,.14,.1090),(.12,.10,.1340),(.12,.06,.1535),(.16,.14,.1200),(.16,.10,.1420),(.16,.06,.1600),(.20,.14,.1310),(.20,.10,.1510),(.20,.06,.1670),(.24,.14,.1420),(.24,.10,.1610),(.24,.076,.1700),(.28,.16,.1450),(.28,.14,.1550),(.28,.12,.1640),(.28,.09,.1725),(.32,.14,.1650),(.32,.115,.1740),(.3485,.137,.1755)],2e-4)
YA=lambda x,z:_YA(x,z) if z>=zc(x) else _YA(x,zc(x))-.34*(zc(x)-z)
AT=[(-.0105,.0885),(.0215,.1300),(.1315,.1445),(.1580,.1385),(.1845,.1390),(.2970,.1580),(.3165,.1595),(.3485,.1355),(.3465,.1155)]
SDP=sheet("side_panel",AT+[(.3070,.0290),(.2770,.0425),(.2240,.0625),(.1315,.0745),(.0600,.0800)],[],YA,PN,[[(.2170,.0640),(.2800,.0890),(.3200,.1140),(.3485,.1360)]],h=.007)
_L=sheet("side_panel_l",AT+[(.3000,.0140),(.2770,.0000),(.2000,-.0340),(.1620,-.0560),(.1220,-.0530),(.1080,-.0440),(.0880,-.0180),(.0600,.0640)],[],YA,PN,[[(.0620,.0687),(.1000,.0640),(.2000,.0590),(.2800,.0890),(.3200,.1140),(.3485,.1360)]],h=.007)
for o_,s_ in((SDP,1),(_L,-1)):      # the left one runs on down behind the frame, the right one stops above the shock
    bm=bmesh.new(); bm.from_mesh(o_.data); bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.y*s_<0],context="VERTS"); bm.to_mesh(o_.data); bm.free()
SDP=join("side_panel",[SDP,_L])
_at=crv([(x,YA(x,z)-.0050,z-.0025) for x,z in AT[:6]],60); _tq=crv([p for p in _tb if p[0]<.312],60); suv(ribbon("tail_seal",[_tq+(0,-.0080,.0014),(_tq*.5+_at*.5)*(1,1,1)+(0,-.0075,0),_at],TRM_),.06)      # black seal between tray and side panel
# ---- tail frame: one continuous cover with its ribs, over a dark recess
Yt=tps([(.70,.345,.0730),(.712,.340,.0705),(.65,.335,.0900),(.60,.318,.1100),(.544,.305,.1290),(.53,.292,.1360),(.502,.294,.1390),(.476,.268,.1405),(.485,.25,.1490),(.462,.251,.1420),(.4425,.2345,.1435),(.45,.215,.1600),(.42,.17,.1720),(.40,.18,.1710),(.403,.218,.1395),(.363,.208,.1335),(.36,.18,.1590),(.36,.14,.1755),(.264,.183,.1185),(.15,.155,.1035),(.297,.1665,.1420),(.319,.1675,.1500),(.354,.139,.1740),(.3515,.115,.1730),(.39,.128,.1700),(.36,.08,.1580),(.3115,.0245,.1470),(.676,.282,.0640),(.64,.262,.0760),(.568,.206,.0980),(.494,.153,.1220),(.406,.088,.1460),(.367,.064,.1510)],2e-4)
BTOP=[(.1500,.1580),(.2640,.1870),(.3630,.2125),(.4030,.2225),(.4400,.2380),(.4600,.2560),(.4745,.2700),(.5020,.2960),(.5220,.3050),(.5440,.3095),(.6830,.3425),(.7110,.3480)]
BREAR=[(.7100,.3400),(.6680,.2850),(.6280,.2600),(.6010,.2405),(.5485,.1940),(.4560,.1150),(.3765,.0555),(.3235,.0290)]
HO_=[[(.5190,.2960),(.4850,.2350),(.6070,.2735),(.6120,.2950),(.6500,.3245),(.5450,.2995)],[(.4790,.2262),(.4465,.1880),(.5050,.1770),(.5130,.1775),(.5990,.2515),(.6160,.2680)],[(.4410,.1765),(.4085,.1370),(.4300,.1115),(.4970,.1665)],[(.4000,.1290),(.3725,.0800),(.3830,.0755),(.4215,.1045)]]
TF=[sheet("tail_side",BTOP+BREAR+[(.3115,.0245),(.3515,.1150),(.3540,.1390),(.3190,.1675),(.2970,.1663),(.1500,.1520)],HO_,Yt,PN,h=.008,depth=.0125,r=.0013),suv(sheet("tail_back",BTOP+BREAR+[(.2980,.0300),(.3360,.1120),(.3400,.1300),(.3100,.1500),(.2970,.1500),(.1500,.1400)],[],Yt,TRM_,h=.014,depth=.002,r=.0004,rad=0,off=-.0125),.06)]
yb=lambda x,z,d=0:Yt(x,z)-d
_u=crv([(x,yb(x,z,.0100),z+.0030) for x,z in[(.7000,.3150),(.6750,.2880),(.6280,.2625),(.6010,.2430),(.5485,.1965),(.4560,.1175),(.3765,.0580),(.3180,.0290)]],60); TF.append(suv(skin_("tail_under",[_u,_u*(1,.62,1)+(-.004,0,.010),_u*(1,0,1)+(-.004,0,.012)],TRM_,60,3),.06))
# deck that closes the space between the frame and the pillion seat
_p0=crv([(x,yb(x,z,.0030),z-.0016) for x,z in BTOP[5:]]+[(.7300,.0620,.3600)],60); _bw=crv(B4,200); _p1=np.array([(max(p[0],.4300),np.interp(p[0],_bw[:,0],_bw[:,1])-.0140,np.interp(p[0],_bw[:,0],_bw[:,2])-.0012) for p in _p0]); _p1[:,1]=np.minimum(_p1[:,1],_p0[:,1]-.004)
TF.append(suv(skin_("tail_deck",[_p0,_p1,_p1*(1,0,1)],TRM_,60,3,crease=(1,)),.06))
# grab rail with its two bolts, and the seat lock on the left
for s in(1,-1):
    P=[(.5250,.3020),(.5440,.3060),(.6830,.3395),(.7000,.3425)]; TF.append(suv(tube("tail_rail",[V3(x,s*(Yt(x,z)+.0030),z) for x,z in P],[.0030,.0044,.0044,.0030],TRM_,18),.06))
    for x,z in((.5440,.3055),(.6830,.3390)): y=s*(Yt(x,z)+.0010); TF+=[suv(rod(V3(x,y,z),V3(x,y+s*.0085,z),.0085,TRM_,32),.06),rod(V3(x,y+s*.0084,z),V3(x,y+s*.0094,z),.0048,SEAM,6)]
y=Yt(.4775,.1985)-.0125; TF+=[suv(rod(V3(.4775,-y+.001,.1985),V3(.4775,-y-.0050,.1985),.0100,TRM_,36),.06),rod(V3(.4775,-y-.0048,.1985),V3(.4775,-y-.0062,.1985),.0078,M_["alu"],36)]
# ---- tail lamp: clear faceted cover, frosted T light guide, prism cells either side, black pointed rim (from the lamp photos)
if "tail_light" in bpy.data.objects: bpy.data.objects.remove(bpy.data.objects["tail_light"])
TGL=mat("tail_guide",(214,216,220),0,.36); CEL=mat("brake_cells",(216,218,222),.9,.20); GLS=mat("tail_glass",(176,178,182),0,.03,alpha=.14); TL_=[]
c0,c1=np.array([.7815,0,.3655]),np.array([.6835,0,.2868]); fn_=np.array([.0787,0,-.0980]); fn_/=np.linalg.norm(fn_); fp=lambda u,v,d=0:c0+(c1-c0)*v+np.array([0,u*(.0490+(.0390-.0490)*v),0])-fn_*d
EAR,FRT,LOW=(.7350,.0645,.3625),(.7105,.0700,.3400),(.6700,.0615,.2850)
TL_.append(cage("tl_glass",[fp(0,-.03),fp(1,0),fp(1,1),fp(0,1.0),EAR,FRT,LOW],[(0,1,2,3),(1,4,5,6,2)],GLS,.0009,3))
TH=[(0,.015),(.79,.025),(.90,.065),(.91,.27),(.41,.45),(.26,.93),(0,.93)]; n=len(TH)
TL_.append(cage("tl_t",[fp(u,v,.0036) for u,v in TH]+[fp(u,v,.0060) for u,v in TH],[tuple(range(n))]+[(i,i+1,n+i+1,n+i) for i in range(n-1)],TGL,.0016,4))
V=[];F=[]; q=[(.97,.33),(.48,.495),(.33,.95),(.97,.95)]; NU,NV=9,9
for i in range(NU):
    for j in range(NV):
        P=[bil([(*a,0) for a in q],(i+a)/NU,(j+b)/NV) for a,b in((0,0),(1,0),(1,1),(0,1),(.5,.5))]; o=len(V); V+=[fp(p[0],p[1],.0115) for p in P[:4]]+[fp(P[4][0],P[4][1],.0092)]; F+=[(o+k,o+(k+1)%4,o+4) for k in range(4)]
V,F=_mir(V,F); o=normals_(mesh_("tl_cells",V,F,CEL,False)); TL_.append(o)
sd=[np.array(p,float) for p in(fp(1,0),EAR,FRT,LOW,fp(1,1))]; sc_=sum(sd)/5; inn=[fp(.99,.15,.0118)]+[sc_+(p-sc_)*.96-(0,.0090,0) for p in sd[1:4]]+[fp(.99,.98,.0118)]      # its inner edge lies behind the T, so it never covers the arm
TL_.append(suv(cage("tl_house",[fp(0,.14,.0120),fp(1.0,.14,.0120),fp(1.0,1,.0120),fp(0,1,.0120)]+inn,[(0,1,2,3),(4,5,6,7,8)],BLK,0),.06))
V=[];F=[]; qs=[sc_+(p-sc_)*.55-(0,.0050,0) for p in(sd[1],sd[2],sd[3],(sd[4]+sd[0])/2)]
for i in range(6):
    for j in range(8):
        P=[bil(qs,(i+a)/6,(j+b)/8) for a,b in((0,0),(1,0),(1,1),(0,1),(.5,.5))]; P[4]=P[4]+(0,.0020,0); o=len(V); V+=P; F+=[(o+k,o+(k+1)%4,o+4) for k in range(4)]
V,F=_mir(V,F); TL_.append(normals_(mesh_("tl_side",V,F,mat("tail_prism",(170,172,176),.9,.24),False)))
_r=[np.array(p,float) for p in((.7865,0,.3672),(.7825,.0500,.3662),(.7355,.0660,.3632),(.7095,.0718,.3412))]
_ri=[fp(0,.02,.0030),fp(.985,.02,.0030),np.array(EAR)+(-.0010,-.0040,-.0040),np.array(FRT)+(-.0005,-.0050,-.0030)]; _t1=np.array([np.array(p,float) for p in((.7450,0,.3695),(.7430,.0380,.3690),(.7120,.0500,.3610),(.6950,.0590,.3500))]); _t2=[np.array(p,float) for p in((.6900,0,.3560),(.6900,.0300,.3560),(.6850,.0450,.3500),(.6800,.0550,.3450))]
LIP=mat("tail_lip",(206,210,214),0,.10,alpha=.42); _in=[p*(1,.90,1)+(-.0110,0,.0006) for p in _r]; _up=np.array((0,0,.0026))
RM_=[ribbon("tl_rim",[_ri,_r,[p+_up for p in _r],[p+_up for p in _in]],LIP),      # the clear cover ends in a thin lip; behind it a dark recess runs in under the seat
 suv(ribbon("tl_well",[_in,[p*(1,.98,1)+(-.0035,0,-.0030) for p in _in],_t1*np.array((1,1,1))-(0,0,.0045),_t2],BLK),.06),suv(cage("tl_foot",[fp(0,.985,-.0012),fp(1.04,.985,-.0012),fp(1.04,1.05,-.0012),fp(0,1.05,-.0012),fp(0,.985,.014),fp(1.04,.985,.014),fp(1.04,1.05,.014),fp(0,1.05,.014)],[(0,1,2,3),(4,7,6,5),(0,4,5,1),(1,5,6,2),(2,6,7,3)],BLK,.0008,2),.06)]
for o in list(bpy.data.objects):      # each half is joined to its own mirror image along the middle
    if o.type=="MESH" and o.name.startswith(("seat_top","seat_pan","seat_band","pil_","strap","tail_under","tail_deck","tl_rim")):
        bm=bmesh.new(); bm.from_mesh(o.data); bm.verts.ensure_lookup_table(); k=len(bm.verts)//2; bmesh.ops.weld_verts(bm,targetmap={bm.verts[i+k]:bm.verts[i] for i in range(k) if abs(bm.verts[i].co.y)<1e-6}); bm.to_mesh(o.data); bm.free()
join("tail_light",TL_); join("tail_rim",RM_); join("tail_side",TF)
exec(open("holder.py").read())
print("INFO tail3 built")

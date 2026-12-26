# seat.py: rider seat, pillion seat, the orange strip, side panels and the tail frame
S_,ST=M_["seat"],M_["stripe"]; PN=M_["panel"]; SRC2=[bpy.data.objects["scan_"+k] for k in("trim","panel","seat","stripe","paint") if "scan_"+k in bpy.data.objects]
def dashes(C,m,L=.0042,gap=.0030,r=.00050,up=.0004):      # stitching along a line
    C=np.array(C); q=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]; at=lambda d:np.array([np.interp(d,q,C[:,k]) for k in range(3)]); V=[];F=[]; d=.004
    while d+L<q[-1]-.004:
        a,b=at(d),at(d+L); t_=(b-a)/np.linalg.norm(b-a); s_=np.cross(t_,(0,0,1)); s_/=max(np.linalg.norm(s_),1e-9); n_=np.cross(s_,t_); o=len(V)
        for p,h in((a,0),(a*.75+b*.25,1),(a*.25+b*.75,1),(b,0)): V+=[p-s_*r,p+n_*(up+r)*h*1.3,p+s_*r]
        F+=[(o+i*3+j,o+i*3+j+1,o+i*3+j+4,o+i*3+j+3) for i in range(3) for j in range(2)]; d+=L+gap
    V,F=_mir(V,F); return normals_(mesh_("stitch",V,F,m))
THR=mat("seat_thread",(58,58,62),0,.7)
# rider seat: centre, seam, side, lower edge, tuck
A0=[(.0860,0,.2180),(.0915,0,.2570),(.1150,0,.2625),(.20,0,.2495),(.28,0,.2602),(.36,0,.2735),(.383,0,.2768),(.389,0,.272),(.390,0,.262)]
A1=[(.0850,.030,.2150),(.0900,.030,.2535),(.1130,.034,.2585),(.20,.040,.2475),(.28,.046,.2590),(.36,.052,.2730),(.385,.052,.2765),(.391,.052,.271),(.392,.052,.260)]
A2=[(.0790,.046,.2050),(.0850,.049,.2400),(.1080,.0600,.2435),(.20,.0735,.2345),(.28,.0870,.2465),(.36,.0960,.2670),(.394,.0960,.2745),(.400,.0960,.269),(.401,.095,.258)]
A3=[(.0600,.070,.1750),(.0660,.0755,.2050),(.1000,.0830,.2040),(.20,.0985,.2030),(.28,.1125,.2220),(.36,.1230,.2460),(.408,.1200,.2675),(.414,.1190,.262),(.415,.118,.253)]
A4=[(.0420,.0840,.1480),(.0480,.0885,.1640),(.120,.0935,.1665),(.20,.1035,.1835),(.28,.1165,.2045),(.36,.1310,.2225),(.401,.1355,.2465),(.426,.1290,.2650),(.427,.128,.262)]
A5=[(x,y-.010,z-.006) for x,y,z in A4]
RS=[skin_("seat_top",[A0,A1,A2],S_,90,7),skin_("seat_side",[A2,A3,A4,A5],S_,90,7,crease=(2,))]
c2=crv(A2,90); RS+=[dashes(c2[8:-8]+(0,-.0032,.0010),THR),dashes(c2[8:-8]+(0,.0022,-.0012),THR)]
# pillion seat
B0=[(.391,0,.284),(.404,0,.311),(.430,0,.344),(.460,0,.3615),(.500,0,.3670),(.600,0,.3768),(.715,0,.3895),(.741,0,.3905),(.7480,0,.3850),(.7440,0,.3720)]
B1=[(.395,.045,.283),(.408,.042,.306),(.432,.045,.333),(.461,.050,.3545),(.500,.055,.3630),(.600,.058,.3740),(.715,.042,.3885),(.741,.034,.3895),(.7480,.033,.3840),(.7440,.033,.3715)]
B2=[(.402,.080,.2835),(.424,.092,.2960),(.457,.1165,.3130),(.5175,.1300,.3375),(.568,.1262,.3490),(.650,.1065,.3645),(.715,.0790,.3795),(.739,.0600,.3850),(.7455,.0545,.3815),(.7420,.0540,.3710)]
B3=[(.4030,.086,.2800),(.4430,.1090,.2850),(.480,.1235,.2950),(.550,.1225,.3155),(.620,.1040,.3360),(.700,.0765,.3610),(.7300,.0590,.3695),(.7380,.0530,.3705),(.7395,.0525,.3700),(.7400,.0520,.3695)]
B4=[(x,y*.90,z-.007) for x,y,z in B3]
PS=[skin_("pil_top",[B0,B1,B2],S_,96,8),skin_("pil_side",[B2,B3,B4],S_,96,7,crease=(1,))]; b2=crv(B2,96); PS+=[dashes(b2[9:-12]+(0,-.0030,.0009),THR)]
V=[];F=[]; prof=[(0,.3737),(.030,.3730),(.058,.3712),(.095,.3625),(.1255,.3505),(.1285,.3470),(.1235,.3190),(.110,.3140)]
for x_ in(-.0145,.0145): V+=[(.570+x_-(z<.33)*.004+(y>.12)*(-.003),y*1.004,z+.0022+x_*.10) for y,z in prof]
n=len(prof); PS.append(cage("strap",V+[(x,y*.985,z-.004) for x,y,z in V],[(i,i+1,n+i+1,n+i) for i in range(n-1)]+[(i+2*n,i+1+2*n,i+1,i) for i in range(n-1)]+[(n+i,n+i+1,3*n+i+1,3*n+i) for i in range(n-1)],M_["trim"],.0008,2,ang=.6))
# orange strip under the rider seat, and the band that wraps behind it
f_=Facets(SRC2,h=.007,lip=.006); f_.pts("R",a=(.0225,.1325),b=(.0500,.1625),c=(.0600,.1560),d=(.4270,.2590),e=(.4760,.2690))
f_.edge("a","b"); f_.edge("c","d",[(.1380,.1640),(.2170,.1845),(.3220,.2105),(.3670,.2190),(.4010,.2400)],deg=5); f_.edge("d","e"); f_.edge("e","a",[(.4570,.2450),(.4200,.2235),(.3640,.2000),(.2670,.1815),(.1430,.1515),(.0600,.1370)],deg=5)
f_.patch("strip",["a","b","c","d","e"],ST,ell=.012); SP_=f_.build("seat_strip")
_d,_e=f_.C["d"],f_.C["e"]; BD=skin_("seat_band",[[_d+(0,-.004,-.012),(.4080,.1000,.2620),(.3960,.0500,.2660),(.3930,0,.2670)],[_d+(0,-.001,.0),(.4100,.1010,.2770),(.3980,.0500,.2810),(.3950,0,.2820)],[_e+(0,-.001,0),(.4500,.1060,.2850),(.4300,.0500,.2860),(.4250,0,.2860)]],ST,40,4,crease=(1,))
# side panels
g_=Facets(SRC2,h=.008,lip=.008); g_.pts("R",a=(-.0015,.1290),b=(.0195,.1295),c=(.4720,.2620),r1=(.4570,.2115),r2=(.4200,.1650),r5=(.3250,.0300),r6=(.2870,.0030),b2=(.2326,.0340),b3=(.1590,.0655),k3=(-.0010,.0840),k2=(.2220,.0730))
g_.edge("b","c",[(.0600,.1340),(.1430,.1480),(.2670,.1775),(.3640,.1960),(.4200,.2195)],deg=5); g_.edge("r2","r5",[(.3950,.1250),(.3620,.0780)]); g_.edge("r2","k2",[(.3700,.1440),(.3000,.1090)]); g_.edge("k2","k3",[(.1000,.0775)]); g_.edge("b3","k3",[(.0800,.0765)])
g_.patch("upper",["a","b","c","r1","r2","k2","k3"],PN,ell=.014); g_.patch("lower",["r2","r5","r6","b2","b3","k3","k2"],PN,ell=.016); SDP=g_.build("side_panel")
_sb=_B.FromPolygons([v.co.copy() for v in SDP.data.vertices],[tuple(p.vertices) for p in SDP.data.polygons]); G=crv([(.170,0,.1395),(.259,0,.1535),(.305,0,.1630),(.335,0,.1580),(.352,0,.1380),(.347,0,.1100),(.318,0,.0400)],70)
def seam(C,w,bv,m,up=.00025):
    C=np.array(C)[:,[0,2]]; t_=np.gradient(C,axis=0); t_/=np.linalg.norm(t_,axis=1)[:,None]; nn=np.stack([-t_[:,1],t_[:,0]],1); hit=lambda q:on_h(bv,q[0],q[1],up); A_=[hit(p+n*w) for p,n in zip(C,nn)]; B_=[hit(p-n*w) for p,n in zip(C,nn)]; k=[i for i in range(len(C)) if A_[i] is not None and B_[i] is not None]; return ribbon("seam",[[A_[i] for i in k],[B_[i] for i in k]],m)
def on_h(bv,x,z,d): r=bv.ray_cast(_V((x,1.5,z)),_V((0,-1,0))); return None if r[0] is None else np.array(r[0]+r[1]*(d if r[1].y>0 else -d))
SEAM=mat("panel_gap",(5,5,6),0,.8); SG=seam(G,.0008,_sb,SEAM)
# tail frame: a cut-out side plate that follows the bodywork, dark mesh behind
_P=np.array([(.70,.345,.066),(.65,.335,.085),(.60,.318,.106),(.53,.292,.134),(.485,.25,.154),(.45,.215,.163),(.42,.17,.172),(.39,.128,.166),(.36,.08,.156),(.676,.282,.064),(.64,.262,.076),(.568,.206,.098),(.494,.153,.122),(.406,.088,.146),(.367,.064,.150)]); _q=lambda x,z:np.stack([np.ones_like(x),x,z,x*x,x*z,z*z],-1); _cy=np.linalg.lstsq(_q(_P[:,0]-.5,_P[:,1]-.2),_P[:,2],rcond=None)[0]; Yt=lambda x,z:float(_q(np.array(x-.5),np.array(z-.2))@_cy)
print("INFO tail fit",np.abs(_q(_P[:,0]-.5,_P[:,1]-.2)@_cy-_P[:,2]).max())
OUTL=[(.7140,.3515),(.5270,.2965),(.4804,.2590),(.4550,.2130),(.4180,.1660),(.3930,.1260),(.3600,.0600),(.3680,.0600),(.4060,.0818),(.4940,.1470),(.5680,.2000),(.6425,.2580),(.6900,.2860)]
HOL=[[(.6080,.2920),(.5290,.2700),(.5060,.2440),(.4760,.2260),(.5930,.2520),(.6160,.2650)],[(.5920,.2420),(.4700,.2140),(.4430,.1800),(.4960,.1715)],[(.4820,.1610),(.4350,.1710),(.4040,.1280),(.4130,.1080)],[(.4020,.0990),(.3930,.1170),(.3740,.0790)]]
TF=[]
for s in(1,-1):
    dens=lambda L:[tuple(np.array(L[i])+(np.array(L[(i+1)%len(L)])-L[i])*t_) for i in range(len(L)) for t_ in np.linspace(0,1,max(2,int(np.hypot(*(np.array(L[(i+1)%len(L)])-L[i]))/.012)),endpoint=False)]
    o=plate("tail_side",[dens(rr_(OUTL,.004,4))]+[dens(rr_(h_,.004,4)) for h_ in HOL],.012,PN,.0014); bk=plate("tail_back",[dens(OUTL)],.002,M_["trim"],.0002)
    for q_,off in((o,-.0055),(bk,-.017)):
        for v in q_.data.vertices: x,y,z=v.co; v.co.y=s*(Yt(x,z)+off)+y
        TF.append(q_)
SEATS=[RS,PS,SP_,BD,SDP,SG,TF]
old_=[o for g in(RS,[SP_,BD,SDP],TF,PS) for o in g]; retire(old_,("trim","panel","seat","stripe","paint"),.013,box=((-.02,.80),(0,.3),(-.01,.42)))
# dark filler in the gap between strip and side panel
_s1=f_.E[("e","a")]["p"][::-1]; _s2=np.vstack([g_.E[("a","b")]["p"] if ("a","b") in g_.E else g_.E[("b","a")]["p"],g_.E[("b","c")]["p"][1:]]); _s1=crv(_s1,60)+(0,-.0035,.002); _s2=crv(_s2,60)+(0,-.0045,-.002); FG=skin_("strip_gap",[_s1,_s2],M_["trim"],60,1)
# tail end: clear the scanned scraps, then a closed tray between the two sides and a proper lamp housing
for n_ in("trim","panel","seat","stripe","dark"):
    o_=bpy.data.objects.get("scan_"+n_)
    if not o_: continue
    bm=bmesh.new(); bm.from_mesh(o_.data); K=[]
    for f in bm.faces:
        c=f.calc_center_median(); lo_=.0660+(c.x-.367)*.72      # just above the tail's lower edge
        if .44<c.x<.80 and lo_+.012<c.z<.395 and c.z>.17: K.append(f)
    bmesh.ops.delete(bm,geom=K,context="FACES"); bm.to_mesh(o_.data); bm.free()
if "tail_light" in bpy.data.objects: bpy.data.objects.remove(bpy.data.objects["tail_light"])
yt=lambda x,z,d=0:Yt(min(x,.70),min(z,.345))+d
Q=[(.7830,.3660),(.7440,.3700),(.7080,.3500),(.6720,.2860),(.6930,.2830),(.7580,.3390)]; TLM=mat("lens_red_tail",(188,176,178),0,.07); W0=lambda x:float(np.interp(x,[.67,.71,.745,.785],[.0720,.0690,.0580,.0440]))
V=[(x,W0(x),z) for x,z in Q]+[(x,W0(x)-.020,z) for x,z in Q]; hs_=cage("tail_house",V,[(0,1,2,3,4,5),(6,7,8,9,10,11)]+[(i,(i+1)%6,6+(i+1)%6,6+i) for i in range(6)],M_["trim"],.0014,3)
c_x=sum(x for x,_ in Q)/6; c_z=sum(z for _,z in Q)/6; Qi=[(c_x+(x-c_x)*.80,c_z+(z-c_z)*.80) for x,z in Q]; V=[(x,W0(x)+.0016,z) for x,z in Qi]+[(x,W0(x)-.003,z) for x,z in Qi]; tl_=cage("tail_lens",V,[(0,1,2,3,4,5)]+[(i,(i+1)%6,6+(i+1)%6,6+i) for i in range(6)],TLM,.0008,3); join("tail_light",[tl_])
V=[(.7480,0,.3650),(.7480,.0500,.3650),(.6000,.0960,.3130),(.5000,.1300,.2800),(.5000,0,.2800),(.7830,0,.3600),(.7800,.0400,.3600),(.6930,0,.2840),(.6930,.0600,.2840),(.5680,.0850,.2050),(.5680,0,.2050)]
TR=cage("tail_tray",V,[(0,1,2,3,4),(5,6,1,0),(5,7,8,6),(7,10,9,8)],M_["trim"],.0015,2)
